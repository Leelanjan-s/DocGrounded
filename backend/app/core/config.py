import os
import sys

from loguru import logger
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Configure Loguru
logger.remove()
logger.add(
    sys.stdout,
    format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level:5s}</level> | <cyan>{name}</cyan>:<cyan>{line}</cyan> - <level>{message}</level>",
    level="INFO",
)


class Settings(BaseSettings):
    APP_NAME: str = "AI Document Intelligence Platform"
    DEBUG: bool = True

    # Database
    POSTGRES_USER: str = "postgres"
    POSTGRES_PASSWORD: str = "postgres"
    POSTGRES_DB: str = "ai_docs"
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/ai_docs"

    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"

    # MinIO / S3
    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_ACCESS_KEY: str = "minioadmin"
    MINIO_SECRET_KEY: str = "minioadmin"
    MINIO_SECURE: bool = False
    MINIO_BUCKET: str = "documents"

    # JWT
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # LLM Keys
    OPENAI_API_KEY: str = ""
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
    def validate_rag_settings(self) -> "Settings":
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
