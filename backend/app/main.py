import time
from contextlib import asynccontextmanager

import redis
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from loguru import logger

from app.api import auth, documents, metrics
from app.core.config import settings
from app.db.database import init_db
from app.utils.s3 import storage


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Handle startup and shutdown lifecycles."""
    logger.info("Initializing system services on startup...")
    try:
        await init_db()
        logger.info("Database initialized successfully.")
    except Exception as e:
        logger.critical(f"Failed to initialize database: {e}")

    try:
        storage.ensure_bucket_exists()
    except Exception as e:
        logger.critical(f"Failed to initialize storage: {e}")

    yield
    logger.info("Shutting down system services...")


app = FastAPI(
    title=settings.APP_NAME,
    description="Open-source self-hosted OCR and structured document extraction",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.middleware("http")
async def limit_request_size(request: Request, call_next):
    max_size = 15 * 1024 * 1024
    content_length = request.headers.get("content-length")
    if content_length and int(content_length) > max_size:
        return JSONResponse(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            content={"detail": "Request body size exceeds the 15MB ceiling."},
        )
    return await call_next(request)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    duration = time.time() - start_time
    logger.info(
        f"API {request.method} {request.url.path} - {response.status_code} (Duration: {duration:.4f}s)"
    )
    return response


app.include_router(auth.router)
app.include_router(documents.router)
app.include_router(metrics.router)


@app.get("/health", tags=["Health Check"])
async def health_check():
    """Verify connectivity of database, Redis, and storage."""
    db_healthy = True
    storage_healthy = True
    redis_healthy = True

    if not storage.use_local and storage.s3_client is not None:
        try:
            storage.s3_client.list_buckets()
        except Exception as e:
            logger.error(f"Health check failed for S3 storage: {e}")
            storage_healthy = False

    try:
        r_client = redis.from_url(settings.REDIS_URL, socket_timeout=0.2)
        r_client.ping()
    except Exception:
        redis_healthy = False

    overall_status = (
        "healthy" if db_healthy and storage_healthy and redis_healthy else "degraded"
    )
    status_code = (
        status.HTTP_200_OK
        if db_healthy and storage_healthy
        else status.HTTP_503_SERVICE_UNAVAILABLE
    )
    return JSONResponse(
        status_code=status_code,
        content={
            "status": overall_status,
            "components": {
                "database": "up" if db_healthy else "down",
                "storage": "up" if storage_healthy else "down",
                "redis": "up" if redis_healthy else "down",
            },
        },
    )
