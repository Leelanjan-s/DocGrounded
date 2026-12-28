from unittest.mock import patch

from app.main import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_health_check():
    """Test health check endpoint."""
    response = client.get("/health")
    assert response.status_code in [200, 503]
    data = response.json()
    assert "status" in data
    assert "components" in data


def test_login_success():
    """Test successful user login with seeded credentials."""
    response = client.post(
        "/auth/login", json={"email": "test@acme.com", "password": "test1234"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["user"]["email"] == "test@acme.com"


def test_login_invalid_credentials():
    """Test login with bad credentials returns unauthorized."""
    response = client.post(
        "/auth/login",
        json={"email": "nonexistent@acme.com", "password": "wrongpassword"},
    )
    assert response.status_code == 401


def test_refresh_token_missing():
    """Test token refresh fails without credentials."""
    client.cookies.clear()
    response = client.post("/auth/refresh", json={})
    assert response.status_code == 401


def test_document_list_unauthorized():
    """Test protected endpoints return 401 for anonymous users."""
    response = client.get("/documents")
    assert response.status_code == 401


def test_document_list_authorized():
    """Test listing documents with a valid JWT token."""
    # 1. Login to get token
    login_response = client.post(
        "/auth/login", json={"email": "test@acme.com", "password": "test1234"}
    )
    token = login_response.json()["access_token"]

    # 2. Get documents
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get("/documents", headers=headers)
    assert response.status_code == 200
    assert isinstance(response.json(), list)


@patch("app.api.documents.storage.upload_file_bytes")
def test_document_upload_authorized(mock_upload):
    """Test document upload with valid token."""
    mock_upload.return_value = None  # mock s3 upload

    # 1. Login
    login_response = client.post(
        "/auth/login", json={"email": "test@acme.com", "password": "test1234"}
    )
    token = login_response.json()["access_token"]

    # 2. Upload file
    headers = {"Authorization": f"Bearer {token}"}
    response = client.post(
        "/documents/upload",
        headers=headers,
        files={"file": ("invoice.pdf", b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\n", "application/pdf")},
        data={"doc_type_id": "11111111-1111-1111-1111-111111111111"},
    )
    assert response.status_code == 201
    data = response.json()
    assert "document_id" in data
    assert data["name"] == "invoice.pdf"
    assert data["status"] == "uploaded"


def test_metrics_unauthorized():
    """Test metrics access is blocked for unauthenticated requests."""
    response = client.get("/metrics/workflows")
    assert response.status_code == 401


def test_export_json_and_csv():
    """Test exporting extracted document data as JSON and CSV."""
    import asyncio
    import uuid

    import app.db.database as db_module
    from app.models.models import Document, ExtractedData

    doc_id = uuid.uuid4()
    user_id = uuid.UUID("77777777-7777-7777-7777-777777777777")

    async def _seed():
        async with db_module.async_session_maker() as session:
            session.add(
                Document(
                    id=doc_id,
                    user_id=user_id,
                    name="export_invoice.pdf",
                    storage_path=f"raw/{user_id}/{doc_id}.pdf",
                    status="completed",
                    file_size=100,
                    mime_type="application/pdf",
                    confidence_score=0.95,
                )
            )
            session.add(
                ExtractedData(
                    document_id=doc_id,
                    data={"invoice_number": "INV-100", "amount": 50.0},
                    confidence_scores={"invoice_number": 0.95, "amount": 0.95},
                )
            )
            await session.commit()

    asyncio.new_event_loop().run_until_complete(_seed())

    login_response = client.post(
        "/auth/login", json={"email": "test@acme.com", "password": "test1234"}
    )
    token = login_response.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    res_json = client.get(f"/documents/{doc_id}/export?format=json", headers=headers)
    assert res_json.status_code == 200
    assert res_json.json()["extracted_data"]["invoice_number"] == "INV-100"

    res_csv = client.get(f"/documents/{doc_id}/export?format=csv", headers=headers)
    assert res_csv.status_code == 200
    assert "text/csv" in res_csv.headers["content-type"]
    assert "invoice_number,INV-100,0.95" in res_csv.text


def test_unsupported_doc_type_returns_other_and_review_needed():
    """Unsupported document types must classify as 'other' and route to 'review_needed'."""
    import asyncio
    import uuid

    import app.db.database as db_module
    from app.models.models import Document, WorkflowRun
    from app.tests.test_rag import _make_store
    from app.workflows.orchestrator import workflow_graph

    doc_id = uuid.uuid4()
    user_id = uuid.UUID("77777777-7777-7777-7777-777777777777")

    async def _seed():
        async with db_module.async_session_maker() as session:
            session.add(
                Document(
                    id=doc_id,
                    user_id=user_id,
                    name="medical_lab_report.pdf",
                    storage_path=f"raw/{user_id}/{doc_id}.pdf",
                    status="processing",
                    file_size=100,
                    mime_type="application/pdf",
                )
            )
            session.add(WorkflowRun(document_id=doc_id, status="running"))
            await session.commit()

        state = {
            "document_id": str(doc_id),
            "user_id": str(user_id),
            "raw_text": "",
            "classification": "",
            "chunks": [],
            "retrieved_context": {},
            "field_citations": {},
            "retrieval_failed": False,
            "retrieval_error": None,
            "extracted_data": {},
            "validation_results": {},
            "confidence_score": 0.0,
            "confidence_rationale": "",
            "errors": [],
            "status": "processing",
        }
        store = _make_store()
        with (
            patch("app.agents.nodes.rag_service", store),
            patch(
                "app.agents.nodes.storage.download_file_bytes",
                return_value=b"%PDF-1.4\n...",
            ),
            patch(
                "app.agents.nodes.extract_text_from_bytes",
                return_value={
                    "text": "METROPOLITAN CLINIC\nPatient Report\nDiagnosis: Mild Influenza",
                    "pages": [{"page": 1, "text": "METROPOLITAN CLINIC\nPatient Report", "method": "pypdf"}],
                    "ocr_quality": 1.0,
                    "engine": "pypdf",
                },
            ),
        ):
            return await workflow_graph.ainvoke(state)

    final_state = asyncio.new_event_loop().run_until_complete(_seed())
    assert final_state["classification"] == "other"
    assert final_state["status"] == "review_needed"
    assert final_state["extracted_data"] == {}
