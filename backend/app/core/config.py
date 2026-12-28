import os
import sys
from typing import List, Optional

from loguru import logger
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

logger.remove()
logger.add(
    sys.stdout,
    format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level:5s}</level> | <cyan>{name}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
    level="INFO",
)


class Settings(BaseSettings):
    APP_NAME: str = "DocGrounded"
    DEBUG: bool = False

    # CORS
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # Database
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres"
    POSTGRES_DB: str = "docgrounded"
    DATABASE_URL: str = (
        "postgresql+asyncpg://postgres:postgres@localhost:5432/docgrounded"
    )

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # Storage (local disk by default; S3-compatible optional)
    USE_LOCAL_STORAGE: bool = True
    S3_ENDPOINT: str = "localhost:8333"
    S3_ACCESS_KEY: str = ""
    S3_SECRET_KEY: str = ""
    S3_SECURE: bool = False
    S3_BUCKET: str = "documents"

    # OCR
    TESSERACT_CMD: Optional[str] = None
    MAX_UPLOAD_BYTES: int = 10 * 1024 * 1024
    MAX_PDF_PAGES: int = 50
    MAX_IMAGE_PIXELS: int = 25_000_000

    # Rate limits (per minute per client IP)
    RATE_LIMIT_LOGIN_PER_MIN: int = 20
    RATE_LIMIT_UPLOAD_PER_MIN: int = 30

    # JWT (SECRET_KEY is required — no default)
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # LLM Keys (optional; leave empty for offline mode)
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"
    ANTHROPIC_API_KEY: str = ""
    PREFERRED_LLM_PROVIDER: str = "openai"

    # pgvector & RAG
    EMBEDDING_MODEL: str = "all-MiniLM-L6-v2"
    RAG_EMBEDDING_DIM: int = 384
    RAG_MAX_TOKENS_PER_CHUNK: int = 256
    RAG_CHUNK_SIZE: int = 200
    RAG_CHUNK_OVERLAP: int = 40
    RAG_TOP_K: int = 3

    @model_validator(mode="after")
    def validate_settings(self) -> "Settings":
        if not self.SECRET_KEY or len(self.SECRET_KEY.strip()) < 16:
            raise ValueError(
                "SECRET_KEY must be set and at least 16 characters long."
            )
        if (
            self.RAG_CHUNK_SIZE < 1
            or self.RAG_CHUNK_SIZE > self.RAG_MAX_TOKENS_PER_CHUNK
        ):
            raise ValueError(
                f"RAG_CHUNK_SIZE ({self.RAG_CHUNK_SIZE}) must be between 1 and {self.RAG_MAX_TOKENS_PER_CHUNK} tokens."
            )
        if self.RAG_CHUNK_OVERLAP < 0 or self.RAG_CHUNK_OVERLAP >= self.RAG_CHUNK_SIZE:
            raise ValueError(
                f"RAG_CHUNK_OVERLAP ({self.RAG_CHUNK_OVERLAP}) must be >= 0 and < RAG_CHUNK_SIZE ({self.RAG_CHUNK_SIZE})."
            )
        if self.RAG_TOP_K < 1:
            raise ValueError("RAG_TOP_K must be >= 1.")
        return self

    model_config = SettingsConfigDict(
        env_file=os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"
        ),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()
