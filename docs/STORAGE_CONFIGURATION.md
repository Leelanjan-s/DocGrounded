# Storage Configuration

Based on inspection of `backend/app/utils/s3.py` and `docker-compose.yml`:

## 1. Local Filesystem (`Available` — Default)
- **Setting:** `USE_LOCAL_STORAGE=true` (default in `.env.example` and `docker-compose.yml`).
- **Behavior:** Files are stored under `backend/local_storage/` with `os.path.realpath` path-traversal protection (`_safe_local_path`).

## 2. S3-Compatible Object Storage — MinIO / SeaweedFS (`Partially Available`)
- **Setting:** `USE_LOCAL_STORAGE=false`, `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET`.
- **Docker Compose:** Includes a `seaweedfs` service under the `s3` profile (`chrislusf/seaweedfs:3.80` on port `8333`).
- **Implementation Note:** `backend/app/utils/s3.py` creates a `boto3.client("s3", ...)` using `signature_version="s3v4"` and `region_name="us-east-1"`, prepending `http://` if `S3_ENDPOINT` has no scheme. If the S3 endpoint is unreachable on startup, `ensure_bucket_exists()` logs a warning and falls back to local storage. Automated tests currently mock `upload_file_bytes`; live MinIO/SeaweedFS integration should be verified in your target environment.

## 3. Native AWS S3 (`Planned`)
- **Gap Identified:** `S3Storage` currently hardcodes `region_name="us-east-1"` and relies on static access/secret keys rather than AWS IAM roles (IRSA / EC2 instance profiles), configurable regions, or SSE-KMS bucket policies.
- **Roadmap:** Native AWS S3 IAM role auth, configurable `AWS_REGION`, and KMS encryption are planned for Enterprise hosting.
