"""
Content Planner (内容策划官) API endpoints.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/content-planner", tags=["Content Planner"])


# --- Hot Trends (热点追踪) ---

class HotTrendResponse(BaseModel):
    id: str
    platform: str
    topic: str
    heat_score: int
    trending: bool
    published_at: Optional[datetime]


@router.get("/hot-trends", response_model=List[HotTrendResponse])
async def get_hot_trends(
    platform: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get hot trends list."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, platform, topic, "heatScore", trending, "publishedAt"
        FROM "HotTrend"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if platform:
        query += " AND platform = $2"
        params.append(platform)

    query += " ORDER BY \"heatScore\" DESC LIMIT 50"

    trends = await db.fetch(query, *params)
    return [HotTrendResponse(**dict(r)) for r in trends]


# --- Topics (选题规划) ---

class TopicResponse(BaseModel):
    id: str
    title: str
    status: str
    category: Optional[str]
    tags: List[str]
    assigned_to: Optional[str]
    due_date: Optional[datetime]


class TopicCreate(BaseModel):
    title: str
    category: Optional[str] = None
    tags: List[str] = []
    assigned_to: Optional[str] = None
    due_date: Optional[datetime] = None


@router.get("/topics", response_model=List[TopicResponse])
async def get_topics(
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get content topics list."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, title, status, category, tags, "assignedTo", "dueDate"
        FROM "ContentTopic"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if status:
        query += " AND status = $2"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    topics = await db.fetch(query, *params)
    return [TopicResponse(**dict(r)) for r in topics]


@router.post("/topics", response_model=TopicResponse)
async def create_topic(
    topic: TopicCreate,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new content topic."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "ContentTopic" (title, status, category, tags, "assignedTo", "dueDate", "companyId")
        VALUES ($1, 'DRAFT', $2, $3, $4, $5, $6)
        RETURNING id, title, status, category, tags, "assignedTo", "dueDate"
        """,
        topic.title, topic.category, topic.tags, topic.assigned_to, topic.due_date, company_id
    )

    return TopicResponse(**dict(result))


# --- Marketing Strategy (营销策略) ---

class StrategyResponse(BaseModel):
    id: str
    name: str
    objective: Optional[str]
    channels: List[str]
    budget: Optional[float]
    timeline: Optional[str]
    status: str


@router.get("/strategies", response_model=List[StrategyResponse])
async def get_strategies(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get marketing strategies list."""
    company_id = user_data.get("company_id")

    strategies = await db.fetch(
        """
        SELECT id, name, objective, channels, budget, timeline, status
        FROM "MarketingStrategy"
        WHERE "companyId" = $1
        ORDER BY "createdAt" DESC
        """,
        company_id
    )

    return [StrategyResponse(**dict(r)) for r in strategies]


# --- Script Templates (脚本模板) ---

class ScriptTemplateResponse(BaseModel):
    id: str
    name: str
    type: str
    content: str
    usage: int


@router.get("/scripts/templates", response_model=List[ScriptTemplateResponse])
async def get_script_templates(
    script_type: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get script templates list."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, name, type, content, usage
        FROM "ScriptTemplate"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if script_type:
        query += " AND type = $2"
        params.append(script_type)

    templates = await db.fetch(query, *params)
    return [ScriptTemplateResponse(**dict(r)) for r in templates]
