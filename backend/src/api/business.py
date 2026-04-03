"""
Business Intelligence (市场情报官) API endpoints.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/business", tags=["Business Intelligence"])


# --- Lead Tasks (获客任务) ---

class LeadTaskResponse(BaseModel):
    id: str
    type: str
    keyword: Optional[str]
    filters: dict
    status: str
    result_count: int


@router.get("/lead-tasks", response_model=List[LeadTaskResponse])
async def get_lead_tasks(
    task_type: Optional[str] = None,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get lead generation tasks."""
    user_id = user_data.get("sub")

    query = """
        SELECT id, type, keyword, filters, status, "resultCount"
        FROM "LeadTask"
        WHERE "userId" = $1
    """
    params = [user_id]

    if task_type:
        query += " AND type = $2"
        params.append(task_type)

    if status:
        query += f" AND ${len(params)} = '{status}'"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    tasks = await db.fetch(query, *params)
    return [LeadTaskResponse(**dict(r)) for r in tasks]


@router.post("/lead-tasks", response_model=LeadTaskResponse)
async def create_lead_task(
    task_type: str,
    keyword: Optional[str] = None,
    filters: dict = {},
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new lead generation task."""
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "LeadTask" (type, keyword, filters, "userId", "companyId")
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, type, keyword, filters, status, "resultCount"
        """,
        task_type, keyword, filters, user_id, company_id
    )

    return LeadTaskResponse(**dict(result))


# --- Leads (客户列表) ---

class LeadResponse(BaseModel):
    id: str
    name: Optional[str]
    phone: Optional[str]
    email: Optional[str]
    company: Optional[str]
    address: Optional[str]
    platform: Optional[str]
    profile_url: Optional[str]
    source: Optional[str]
    status: str
    tags: List[str]


@router.get("/leads", response_model=List[LeadResponse])
async def get_leads(
    status: Optional[str] = None,
    platform: Optional[str] = None,
    tag: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get leads list."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, name, phone, email, company, address, platform, "profileUrl", source, status, tags
        FROM "Lead"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if status:
        query += f" AND status = ${len(params)}"
        params.append(status)

    if platform:
        query += f" AND platform = ${len(params)}"
        params.append(platform)

    query += " ORDER BY \"createdAt\" DESC LIMIT 100"

    leads = await db.fetch(query, *params)
    return [LeadResponse(**dict(r)) for r in leads]


@router.get("/leads/stats", response_model=dict)
async def get_leads_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get leads statistics."""
    company_id = user_data.get("company_id")

    stats = await db.fetchrow(
        """
        SELECT
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'NEW') as new_count,
            COUNT(*) FILTER (WHERE status = 'CONTACTED') as contacted_count,
            COUNT(*) FILTER (WHERE status = 'CONVERTED') as converted_count,
            COUNT(*) FILTER (WHERE status = 'LOST') as lost_count
        FROM "Lead"
        WHERE "companyId" = $1
        """,
        company_id
    )

    return dict(stats)


# --- Customer Tags (客户标签) ---

class CustomerTagResponse(BaseModel):
    id: str
    name: str
    color: Optional[str]
    type: Optional[str]


@router.get("/tags", response_model=List[CustomerTagResponse])
async def get_customer_tags(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get customer tags."""
    company_id = user_data.get("company_id")

    tags = await db.fetch(
        """
        SELECT id, name, color, type
        FROM "CustomerTag"
        WHERE "companyId" = $1
        ORDER BY "createdAt" DESC
        """,
        company_id
    )

    return [CustomerTagResponse(**dict(r)) for r in tags]


@router.post("/tags", response_model=CustomerTagResponse)
async def create_customer_tag(
    name: str,
    color: Optional[str] = None,
    tag_type: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new customer tag."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "CustomerTag" (name, color, type, "companyId")
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, color, type
        """,
        name, color, tag_type, company_id
    )

    return CustomerTagResponse(**dict(result))


# --- Batch Reach (批量触达) ---

class BatchReachRequest(BaseModel):
    lead_ids: List[str]
    message_template: str


class BatchReachResponse(BaseModel):
    success_count: int
    failed_count: int
