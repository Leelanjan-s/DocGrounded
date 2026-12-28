import asyncio
import os
from typing import Optional

import boto3
from app.core.config import settings
from botocore.config import Config
from botocore.exceptions import ClientError
from loguru import logger


class S3Storage:
    def __init__(self) -> None:
        self.use_local: bool = settings.USE_LOCAL_STORAGE
        self.bucket_name: str = settings.S3_BUCKET
        self.local_dir: Optional[str] = None
        self.s3_client = None

        if not self.use_local:
            endpoint_url = (
                f"http://{settings.S3_ENDPOINT}"
                if not settings.S3_ENDPOINT.startswith(("http://", "https://"))
                else settings.S3_ENDPOINT
            )
            self.s3_client = boto3.client(
                "s3",
                endpoint_url=endpoint_url,
                aws_access_key_id=settings.S3_ACCESS_KEY,
                aws_secret_access_key=settings.S3_SECRET_KEY,
                config=Config(
                    signature_version="s3v4",
                    connect_timeout=2,
                    read_timeout=5,
                ),
                region_name="us-east-1",
            )
        else:
            self._ensure_local_dir()

    def _ensure_local_dir(self) -> str:
        if not self.local_dir:
            self.local_dir = os.path.realpath(
                os.path.join(os.path.dirname(__file__), "..", "..", "local_storage")
            )
        os.makedirs(self.local_dir, exist_ok=True)
        return self.local_dir

    def _safe_local_path(self, object_name: str) -> str:
        base_dir = self._ensure_local_dir()
        target = os.path.realpath(os.path.join(base_dir, object_name))
        if target != base_dir and not target.startswith(base_dir + os.sep):
            raise ValueError("Invalid storage path: path traversal detected.")
        return target

    def ensure_bucket_exists(self) -> None:
        """Initialize local storage or S3 bucket if configured."""
        if self.use_local or self.s3_client is None:
            self._ensure_local_dir()
            logger.info("Local disk storage initialized.")
            return
        try:
            self.s3_client.head_bucket(Bucket=self.bucket_name)
        except ClientError as e:
            code = e.response.get("Error", {}).get("Code")
            if code in ("404", "NoSuchBucket"):
                self.s3_client.create_bucket(Bucket=self.bucket_name)
            else:
                logger.warning(f"S3 check failed ({e}); falling back to local storage.")
                self.use_local = True
                self._ensure_local_dir()
        except Exception as e:
            logger.warning(f"S3 unreachable ({e}); falling back to local storage.")
            self.use_local = True
            self._ensure_local_dir()

    @staticmethod
    def _write_local_file(path: str, data: bytes) -> None:
        with open(path, "wb") as f:
            f.write(data)

    @staticmethod
    def _read_local_file(path: str) -> bytes:
        with open(path, "rb") as f:
            return f.read()

    async def upload_file_bytes(
        self, object_name: str, data: bytes, content_type: str
    ) -> None:
        if self.use_local or self.s3_client is None:
            file_path = self._safe_local_path(object_name)
            os.makedirs(os.path.dirname(file_path), exist_ok=True)
            await asyncio.to_thread(self._write_local_file, file_path, data)
            return

        await asyncio.to_thread(
            self.s3_client.put_object,
            Bucket=self.bucket_name,
            Key=object_name,
            Body=data,
            ContentType=content_type,
        )

    async def download_file_bytes(self, object_name: str) -> bytes:
        if self.use_local or self.s3_client is None:
            file_path = self._safe_local_path(object_name)
            return await asyncio.to_thread(self._read_local_file, file_path)

        resp = await asyncio.to_thread(
            self.s3_client.get_object, Bucket=self.bucket_name, Key=object_name
        )
        return resp["Body"].read()

    async def delete_file(self, object_name: str) -> None:
        if self.use_local or self.s3_client is None:
            file_path = self._safe_local_path(object_name)
            if os.path.exists(file_path):
                await asyncio.to_thread(os.remove, file_path)
            return

        await asyncio.to_thread(
            self.s3_client.delete_object, Bucket=self.bucket_name, Key=object_name
        )


storage = S3Storage()
