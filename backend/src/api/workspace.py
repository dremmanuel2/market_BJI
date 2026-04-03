"""
Workspace (工作台) API endpoints - Dashboard data.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/workspace", tags=["Workspace"])


class DashboardStats(BaseModel):
    total_exposure: int = 0
    new_leads: int = 0
    content_created: int = 0
    conversion_amount: float = 0.0


class PlatformStats(BaseModel):
    platform: str
    likes: int = 0
    follows: int = 0
    comments: int = 0
    shares: int = 0
    published: int = 0


class RoleTaskStats(BaseModel):
    role: str
    today_completed: int = 0
    today_total: int = 0


class FunnelData(BaseModel):
    stage: str
    count: int
    conversion_rate: float


@router.get("/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get dashboard statistics for current user."""
    company_id = user_data.get("company_id")

    # Get lead counts
    leads_count = await db.fetchval(
        """
        SELECT COUNT(*) FROM "Lead"
        WHERE "companyId" = $1 AND status = 'NEW'
        """,
        company_id
    )

    # Get content counts (video projects)
    content_count = await db.fetchval(
        """
        SELECT COUNT(*) FROM "VideoProject"
        WHERE "companyId" = $1 AND status = 'COMPLETED'
        """,
        company_id
    )

    return DashboardStats(
        total_exposure=0,  # Would be calculated from analytics
        new_leads=leads_count or 0,
        content_created=content_count or 0,
        conversion_amount=0.0  # Would be calculated from orders
    )


@router.get("/platform-stats", response_model=List[PlatformStats])
async def get_platform_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get platform-specific statistics."""
    company_id = user_data.get("company_id")

    stats = await db.fetch(
        """
        SELECT
            platform,
            COALESCE(SUM((publish_results->>'likes')::int), 0) as likes,
            COALESCE(SUM((publish_results->>'follows')::int), 0) as follows,
            COALESCE(SUM((publish_results->>'comments')::int), 0) as comments,
            COALESCE(SUM((publish_results->>'shares')::int), 0) as shares,
            COUNT(*) as published
        FROM "PublishTask"
        WHERE "companyId" = $1 AND status = 'PUBLISHED'
        GROUP BY platform
        """,
        company_id
    )

    return [PlatformStats(platform=r["platform"], **dict(r)) for r in stats]


@router.get("/funnel", response_model=List[FunnelData])
async def get_conversion_funnel(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get sales conversion funnel data."""
    company_id = user_data.get("company_id")

    funnel = await db.fetch(
        """
        SELECT stage, count, "conversionRate" as conversion_rate
        FROM "SalesFunnel"
        WHERE "companyId" = $1
        ORDER BY
            CASE stage
                WHEN 'LEAD' THEN 1
                WHEN 'INTERESTED' THEN 2
                WHEN 'NEGOTIATING' THEN 3
                WHEN 'ORDER' THEN 4
                WHEN 'CONVERTED' THEN 5
            END
        """,
        company_id
    )

    return [FunnelData(**dict(r)) for r in funnel]
