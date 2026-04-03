"""
Promoter (推广专员) API endpoints.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/promoter", tags=["Promoter"])


# --- Social Accounts (账号绑定) ---

class SocialAccountResponse(BaseModel):
    id: str
    platform: str
    account_name: str
    account_id: str
    avatar: Optional[str]
    status: str
    assignee_id: Optional[str]


@router.get("/accounts", response_model=List[SocialAccountResponse])
async def get_social_accounts(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get social media accounts."""
    company_id = user_data.get("company_id")

    accounts = await db.fetch(
        """
        SELECT id, platform, "accountName", "accountId", avatar, status, "assigneeId"
        FROM "SocialAccount"
        WHERE "companyId" = $1
        ORDER BY "createdAt" DESC
        """,
        company_id
    )

    return [SocialAccountResponse(**dict(r)) for r in accounts]


# --- Publish Tasks (智能发布) ---

class PublishTaskResponse(BaseModel):
    id: str
    video_id: Optional[str]
    platforms: List[str]
    scheduled_at: Optional[datetime]
    poi_address: Optional[str]
    status: str
    publish_results: dict


@router.get("/publish-tasks", response_model=List[PublishTaskResponse])
async def get_publish_tasks(
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get publish tasks list."""
    user_id = user_data.get("sub")

    query = """
        SELECT id, "videoId", platforms, "scheduledAt", "poiAddress", status, "publishResults"
        FROM "PublishTask"
        WHERE "userId" = $1
    """
    params = [user_id]

    if status:
        query += " AND status = $2"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    tasks = await db.fetch(query, *params)
    return [PublishTaskResponse(**dict(r)) for r in tasks]


@router.post("/publish-tasks", response_model=PublishTaskResponse)
async def create_publish_task(
    video_id: str,
    platforms: List[str],
    scheduled_at: Optional[datetime] = None,
    poi_address: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new publish task."""
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "PublishTask" ("videoId", platforms, "scheduledAt", "poiAddress", "userId", "companyId")
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, "videoId", platforms, "scheduledAt", "poiAddress", status, "publishResults"
        """,
        video_id, platforms, scheduled_at, poi_address, user_id, company_id
    )

    return PublishTaskResponse(**dict(result))


# --- Scheduled Tasks (定时任务) ---

class ScheduledTaskResponse(BaseModel):
    id: str
    type: str
    config: dict
    schedule: str
    status: str


@router.get("/scheduled-tasks", response_model=List[ScheduledTaskResponse])
async def get_scheduled_tasks(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get scheduled tasks list."""
    company_id = user_data.get("company_id")

    tasks = await db.fetch(
        """
        SELECT id, type, config, schedule, status
        FROM "ScheduledTask"
        WHERE "companyId" = $1
        ORDER BY "createdAt" DESC
        """,
        company_id
    )

    return [ScheduledTaskResponse(**dict(r)) for r in tasks]


@router.post("/scheduled-tasks", response_model=ScheduledTaskResponse)
async def create_scheduled_task(
    task_type: str,
    config: dict,
    schedule: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new scheduled task."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "ScheduledTask" (type, config, schedule, "companyId")
        VALUES ($1, $2, $3, $4)
        RETURNING id, type, config, schedule, status
        """,
        task_type, config, schedule, company_id
    )

    return ScheduledTaskResponse(**dict(result))


# --- Analytics (投放分析) ---

class AnalyticsOverview(BaseModel):
    total_published: int
    total_views: int
    total_likes: int
    total_comments: int
    total_follows: int


@router.get("/analytics/overview", response_model=AnalyticsOverview)
async def get_analytics_overview(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get analytics overview."""
    company_id = user_data.get("company_id")

    stats = await db.fetchrow(
        """
        SELECT
            COUNT(*) as total_published,
            COALESCE(SUM((publish_results->>'views')::int), 0) as total_views,
            COALESCE(SUM((publish_results->>'likes')::int), 0) as total_likes,
            COALESCE(SUM((publish_results->>'comments')::int), 0) as total_comments,
            COALESCE(SUM((publish_results->>'follows')::int), 0) as total_follows
        FROM "PublishTask"
        WHERE "companyId" = $1 AND status = 'PUBLISHED'
        """,
        company_id
    )

    return AnalyticsOverview(**dict(stats))
