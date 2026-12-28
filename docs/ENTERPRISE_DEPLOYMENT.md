# Enterprise Deployment Models

AI Document Intelligence supports three deployment models (with Managed Cloud and Customer-Controlled VPC/On-Premises currently **Planned**):

## 1. Community Self-Hosted (`Available`)
- **Stack:** `docker-compose.yml` running `postgres` (`pgvector/pgvector:pg16`), `redis` (`redis:7-alpine`), `app` (FastAPI + LangGraph + Tesseract), optional `seaweedfs` (`s3` profile), and the Next.js `frontend/`.
- **Configuration:** Environment variables in `.env` (`SECRET_KEY`, `DATABASE_URL`, `REDIS_URL`, `USE_LOCAL_STORAGE`, optional LLM keys).

## 2. Pace Wisdom Managed Cloud (`Planned`)
- **Scope:** Managed FastAPI, Next.js, PostgreSQL + `pgvector`, Redis, background workers, object storage, monitoring, automated backups, disaster recovery, and upgrades operated by Pace Wisdom Solutions.

## 3. Customer-Controlled AWS / Private Cloud / On-Premises (`Planned`)
- **Scope:** Deployment inside the customer's own AWS VPC, private cloud, or on-premises data center with private networking, KMS encryption, secret management, and customer-controlled storage.
- **Commercial Terms:** Evaluated and quoted separately based on infrastructure and support requirements.
