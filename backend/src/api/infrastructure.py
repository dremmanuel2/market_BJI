"""
Infrastructure (基础设施) API endpoints.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/infrastructure", tags=["Infrastructure"])


# --- Workflows (工作流自动化) ---

class WorkflowResponse(BaseModel):
    id: str
    name: str
    trigger_type: str
    trigger_config: dict
    actions: List[dict]
    status: str


@router.get("/workflows", response_model=List[WorkflowResponse])
async def get_workflows(
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get workflows."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, name, "triggerType", "triggerConfig", actions, status
        FROM "Workflow"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if status:
        query += f" AND status = ${len(params)}"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    workflows = await db.fetch(query, *params)
    return [WorkflowResponse(**dict(r)) for r in workflows]


@router.post("/workflows", response_model=WorkflowResponse)
async def create_workflow(
    name: str,
    trigger_type: str,
    trigger_config: dict,
    actions: List[dict],
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new workflow."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "Workflow" (name, "triggerType", "triggerConfig", actions, "companyId")
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, "triggerType", "triggerConfig", actions, status
        """,
        name, trigger_type, trigger_config, actions, company_id
    )

    return WorkflowResponse(**dict(result))


# --- Workflow Executions (工作流执行记录) ---

class WorkflowExecutionResponse(BaseModel):
    id: str
    workflow_id: str
    started_at: datetime
    completed_at: Optional[datetime]
    status: str
    logs: List[dict]


@router.get("/workflows/{workflow_id}/executions", response_model=List[WorkflowExecutionResponse])
async def get_workflow_executions(
    workflow_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get workflow execution history."""
    executions = await db.fetch(
        """
        SELECT id, "workflowId", "startedAt", "completedAt", status, logs
        FROM "WorkflowExecution"
        WHERE "workflowId" = $1
        ORDER BY "startedAt" DESC
        LIMIT 50
        """,
        workflow_id
    )

    return [WorkflowExecutionResponse(**dict(r)) for r in executions]


# --- Tasks (任务中心) ---

class TaskResponse(BaseModel):
    id: str
    type: str
    role: Optional[str]
    title: str
    config: dict
    status: str
    assignee_id: Optional[str]
    created_at: datetime
    completed_at: Optional[datetime]


@router.get("/tasks", response_model=List[TaskResponse])
async def get_tasks(
    task_type: Optional[str] = None,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get tasks."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, type, role, title, config, status, "assigneeId", "createdAt", "completedAt"
        FROM "Task"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if task_type:
        query += f" AND type = ${len(params) + 1}"
        params.append(task_type)

    if status:
        query += f" AND status = ${len(params) + 1}"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    tasks = await db.fetch(query, *params)
    return [TaskResponse(**dict(r)) for r in tasks]


@router.post("/tasks", response_model=TaskResponse)
async def create_task(
    task_type: str,
    title: str,
    role: Optional[str] = None,
    config: dict = {},
    assignee_id: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new task."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "Task" (type, role, title, config, "assigneeId", "companyId")
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, type, role, title, config, status, "assigneeId", "createdAt", "completedAt"
        """,
        task_type, role, title, config, assignee_id, company_id
    )

    return TaskResponse(**dict(result))
