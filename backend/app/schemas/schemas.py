import uuid
from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


# Authentication
class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: EmailStr
    created_at: datetime


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


class TokenRefreshRequest(BaseModel):
    refresh_token: Optional[str] = None


# Document Types
class DocumentTypeOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    description: Optional[str] = None
    schema_definition: Dict[str, Any]


# Documents
class DocumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    storage_path: str
    status: str
    mime_type: str
    file_size: int
    confidence_score: Optional[float] = None
    doc_type_id: Optional[uuid.UUID] = None
    document_type: Optional[DocumentTypeOut] = None
    created_at: datetime
    updated_at: datetime


class DocumentUploadResponse(BaseModel):
    document_id: uuid.UUID
    name: str
    status: str
    message: str


# Extracted Data
class ExtractedDataOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    document_id: uuid.UUID
    data: Dict[str, Any]
    confidence_scores: Optional[Dict[str, Any]] = None
    field_citations: Optional[Dict[str, Any]] = None
    updated_at: datetime


# Human Review
class DocumentReviewSubmit(BaseModel):
    action: str = Field(..., description="accepted, rejected, or edited")
    comments: Optional[str] = None
    data: Optional[Dict[str, Any]] = Field(
        None, description="Updated structured JSON data if action is 'edited'"
    )


# Metrics (basic counts)
class WorkflowRunMetric(BaseModel):
    total_runs: int
    completed_runs: int
    failed_runs: int
    review_needed_runs: int
    average_latency_ms: float
