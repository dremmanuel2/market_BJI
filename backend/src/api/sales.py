"""
Sales Center (销售中心) API endpoints.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/sales", tags=["Sales"])


# --- DM Aggregation (私信聚合) ---

class DMConversationResponse(BaseModel):
    id: str
    platform: str
    account_id: str
    customer_name: str
    customer_avatar: Optional[str]
    messages: List[dict]
    expire_at: Optional[datetime]
    status: str


@router.get("/dm-conversations", response_model=List[DMConversationResponse])
async def get_dm_conversations(
    platform: Optional[str] = None,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get DM conversations."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, platform, "accountId", "customerName", "customerAvatar",
               messages, "expireAt", status
        FROM "DMAggregation"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if platform:
        query += f" AND platform = ${len(params)}"
        params.append(platform)

    if status:
        query += f" AND status = ${len(params)}"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    conversations = await db.fetch(query, *params)
    return [DMConversationResponse(**dict(r)) for r in conversations]


# --- Wechat Assistant (微助手) ---

class AIEmployeeResponse(BaseModel):
    id: str
    type: str
    name: str
    wechat_account_id: Optional[str]
    status: str


@router.get("/ai-employees", response_model=List[AIEmployeeResponse])
async def get_ai_employees(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get AI employees."""
    company_id = user_data.get("company_id")

    employees = await db.fetch(
        """
        SELECT id, type, name, "wechatAccountId", status
        FROM "AIEmployee"
        WHERE "companyId" = $1
        ORDER BY "createdAt" DESC
        """,
        company_id
    )

    return [AIEmployeeResponse(**dict(r)) for r in employees]


@router.get("/ai-employees/{employee_id}/conversations")
async def get_ai_conversations(
    employee_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get AI employee conversations."""
    conversations = await db.fetch(
        """
        SELECT id, "customerName", "customerAvatar", channel, messages, "lastMessageAt"
        FROM "AIConversation"
        WHERE "aiEmployeeId" = $1
        ORDER BY "lastMessageAt" DESC
        """,
        employee_id
    )

    return [dict(r) for r in conversations]


# --- Sales Scripts (销售话术) ---

class SalesScriptResponse(BaseModel):
    id: str
    category: str
    title: str
    content: str
    usage_count: int
    effect_score: float


@router.get("/sales-scripts", response_model=List[SalesScriptResponse])
async def get_sales_scripts(
    category: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get sales scripts."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, category, title, content, "usageCount", "effectScore"
        FROM "SalesScript"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if category:
        query += f" AND category = ${len(params)}"
        params.append(category)

    query += " ORDER BY \"effectScore\" DESC"

    scripts = await db.fetch(query, *params)
    return [SalesScriptResponse(**dict(r)) for r in scripts]


# --- Quick Replies (快捷回复) ---

class QuickReplyResponse(BaseModel):
    id: str
    keyword: str
    content: str
    category: Optional[str]


@router.get("/quick-replies", response_model=List[QuickReplyResponse])
async def get_quick_replies(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get quick replies."""
    company_id = user_data.get("company_id")

    replies = await db.fetch(
        """
        SELECT id, keyword, content, category
        FROM "QuickReply"
        WHERE "companyId" = $1
        ORDER BY "createdAt" DESC
        """,
        company_id
    )

    return [QuickReplyResponse(**dict(r)) for r in replies]


# --- Sales Funnel (销售漏斗) ---

class SalesFunnelResponse(BaseModel):
    id: str
    stage: str
    count: int
    conversion_rate: float


@router.get("/sales-funnel", response_model=List[SalesFunnelResponse])
async def get_sales_funnel(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get sales funnel data."""
    company_id = user_data.get("company_id")

    funnel = await db.fetch(
        """
        SELECT id, stage, count, "conversionRate"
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

    return [SalesFunnelResponse(**dict(r)) for r in funnel]


# --- AI Reply Rules (AI配置) ---

class AIReplyRuleResponse(BaseModel):
    id: str
    ai_employee_id: str
    keywords: List[str]
    reply_template: str
    priority: int


@router.get("/ai-rules", response_model=List[AIReplyRuleResponse])
async def get_ai_rules(
    ai_employee_id: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get AI reply rules."""
    company_id = user_data.get("company_id")

    query = """
        SELECT r.id, r."aiEmployeeId", r.keywords, r."replyTemplate", r.priority
        FROM "AIReplyRule" r
        JOIN "AIEmployee" e ON r."aiEmployeeId" = e.id
        WHERE e."companyId" = $1
    """
    params = [company_id]

    if ai_employee_id:
        query += f" AND r.\"aiEmployeeId\" = ${len(params)}"
        params.append(ai_employee_id)

    rules = await db.fetch(query, *params)
    return [AIReplyRuleResponse(**dict(r)) for r in rules]
