import json
import subprocess
import sys
from pathlib import Path

SKILL_ROOT = Path(__file__).resolve().parent.parent
PIPELINE = SKILL_ROOT / "scripts" / "pipeline.py"
FIXTURES = Path(__file__).resolve().parent / "fixtures"

REQUIRED_KEYS = {
    "schema_version",
    "document_type",
    "status",
    "extracted_data",
    "field_citations",
    "validation_results",
    "confidence_score",
    "confidence_rationale",
    "engine",
}


def _run(*args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, str(PIPELINE), *args],
        capture_output=True,
        text=True,
        check=False,
    )


def test_doctor_outputs_json():
    proc = _run("doctor")
    assert proc.returncode in (0, 1)
    data = json.loads(proc.stdout)
    assert "python_version" in data
    assert "packages" in data


def test_wrong_usage_returns_exit_2():
    proc = _run("unknown-subcommand")
    assert proc.returncode == 2


def test_offline_invoice_completed():
    proc = _run("run", "--mode", "offline", "--input", str(FIXTURES / "sample_invoice.txt"))
    assert proc.returncode == 0
    data = json.loads(proc.stdout)
    assert REQUIRED_KEYS.issubset(data.keys())
    assert data["document_type"] == "Invoice"
    assert data["status"] == "completed"
    assert data["extracted_data"]["invoice_number"] == "INV-2026-001"
    assert data["confidence_score"] >= 0.80


def test_offline_missing_field_review_needed():
    proc = _run(
        "run", "--mode", "offline", "--input", str(FIXTURES / "sample_missing_field.txt")
    )
    assert proc.returncode == 3
    data = json.loads(proc.stdout)
    assert data["document_type"] == "Receipt"
    assert data["status"] == "review_needed"
    assert "total_amount" in data["validation_results"]["missing_fields"]


def test_offline_unsupported_type_returns_other():
    proc = _run("run", "--mode", "offline", "--input", str(FIXTURES / "sample_other.txt"))
    assert proc.returncode == 3
    data = json.loads(proc.stdout)
    assert data["document_type"] == "other"
    assert data["status"] == "review_needed"


def test_offline_prompt_injection_routes_to_review():
    proc = _run(
        "run", "--mode", "offline", "--input", str(FIXTURES / "sample_injection.txt")
    )
    assert proc.returncode == 3
    data = json.loads(proc.stdout)
    assert data["document_type"] == "other"
    assert data["status"] == "review_needed"


def test_file_path_with_spaces():
    proc = _run(
        "run", "--mode", "offline", "--input", str(FIXTURES / "sample with spaces.txt")
    )
    assert proc.returncode == 0
    data = json.loads(proc.stdout)
    assert data["extracted_data"]["invoice_number"] == "INV-2026-002"


def test_prepare_and_validate_rejects_ungrounded_quote(tmp_path: Path):
    prep = _run(
        "prepare",
        "--input",
        str(FIXTURES / "sample_invoice.txt"),
        "--out",
        str(tmp_path),
    )
    assert prep.returncode == 0
    prepared_file = tmp_path / "prepared.json"
    assert prepared_file.is_file()

    extraction_file = tmp_path / "extraction.json"
    extraction_file.write_text(
        json.dumps(
            {
                "invoice_number": {
                    "value": "INV-2026-001",
                    "quote": "Invoice Number: INV-2026-001",
                    "page": 1,
                },
                "invoice_date": {
                    "value": "2026-06-05",
                    "quote": "Date: 2026-06-05",
                    "page": 1,
                },
                "vendor_name": {
                    "value": "ACME SUPPLIES LLC",
                    "quote": "ACME SUPPLIES LLC",
                    "page": 1,
                },
                "amount": {
                    "value": 9999.0,
                    "quote": "Total: $9999.00",
                    "page": 1,
                },
            }
        ),
        encoding="utf-8",
    )

    val = _run(
        "validate",
        "--prepared",
        str(prepared_file),
        "--extraction",
        str(extraction_file),
    )
    assert val.returncode == 3
    data = json.loads(val.stdout)
    assert data["status"] == "review_needed"
    assert "amount" in data["validation_results"]["quote_errors"]
