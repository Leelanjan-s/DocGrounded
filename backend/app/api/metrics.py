from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db.database import get_db
from app.models.models import AgentExecution, Document, User, WorkflowRun
from app.schemas.schemas import WorkflowRunMetric

router = APIRouter(prefix="/metrics", tags=["Metrics"])


@router.get("/workflows", response_model=WorkflowRunMetric)
async def get_workflow_metrics(
    db: AsyncSession = Depends(get_db), current_user: User = Depends(get_current_user)
):
    """Retrieve basic document processing counts and average latency for the current user."""
    wf_stmt = (
        select(WorkflowRun.status, func.count(WorkflowRun.id).label("count"))
        .join(Document, Document.id == WorkflowRun.document_id)
        .where(Document.user_id == current_user.id)
        .group_by(WorkflowRun.status)
    )

    wf_res = await db.execute(wf_stmt)
    wf_rows = wf_res.all()

    status_counts = {"running": 0, "completed": 0, "failed": 0, "review_needed": 0}
    total_runs = 0

    for r in wf_rows:
        status_counts[r.status] = int(r.count or 0)
        total_runs += int(r.count or 0)

    latency_stmt = (
        select(func.avg(AgentExecution.latency_ms).label("avg_latency"))
        .join(WorkflowRun, WorkflowRun.id == AgentExecution.workflow_run_id)
        .join(Document, Document.id == WorkflowRun.document_id)
        .where(
            Document.user_id == current_user.id,
            AgentExecution.status == "success",
        )
    )

    lat_res = await db.execute(latency_stmt)
    avg_latency = lat_res.scalar() or 0.0

    return WorkflowRunMetric(
        total_runs=total_runs,
        completed_runs=status_counts.get("completed", 0),
        failed_runs=status_counts.get("failed", 0),
        review_needed_runs=status_counts.get("review_needed", 0),
        average_latency_ms=round(float(avg_latency), 2),
    )
