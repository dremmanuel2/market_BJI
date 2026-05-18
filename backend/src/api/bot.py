"""
AI Bot 配置 API endpoints
提供 AI 托管的开启/关闭和状态查询
"""
from datetime import datetime
from typing import Optional
import uuid

from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException

from .base import get_current_user
from ..db.database import get_db_connection
from ..services.bot_worker import bot_worker

router = APIRouter(prefix="/dy/bot", tags=["AI 托管"])


class BotStatusResponse(BaseModel):
    enabled: bool
    model: str
    updated_at: Optional[datetime] = None


class ToggleBotRequest(BaseModel):
    enabled: bool


class ToggleBotResponse(BaseModel):
    enabled: bool
    model: str
    updated_at: datetime


@router.get("/status", response_model=BotStatusResponse)
async def get_bot_status(
    user_data: dict = Depends(get_current_user)
):
    """
    获取 AI 托管状态

    返回当前企业的 AI 托管开关状态
    """
    company_id = user_data.get("company_id")

    async with get_db_connection() as conn:
        row = await conn.fetchrow(
            'SELECT enabled, model, "updatedAt" FROM "BotConfig" WHERE "companyId" = $1',
            company_id
        )

        if row:
            return BotStatusResponse(
                enabled=row['enabled'],
                model=row['model'],
                updated_at=row['updatedAt']
            )
        else:
            now = datetime.now()
            await conn.execute(
                'INSERT INTO "BotConfig" (id, "companyId", enabled, model, "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $6)',
                str(uuid.uuid4()), company_id, False, "minimax", now, now
            )
            return BotStatusResponse(
                enabled=False,
                model="minimax",
                updated_at=None
            )


@router.post("/toggle", response_model=ToggleBotResponse)
async def toggle_bot(
    request: ToggleBotRequest,
    user_data: dict = Depends(get_current_user)
):
    """
    开启或关闭 AI 托管

    - **enabled**: true 开启，false 关闭
    """
    company_id = user_data.get("company_id")

    async with get_db_connection() as conn:
        now = datetime.now()

        existing = await conn.fetchrow(
            'SELECT id FROM "BotConfig" WHERE "companyId" = $1',
            company_id
        )

        if existing:
            await conn.execute("""
                UPDATE "BotConfig"
                SET enabled = $1, "updatedAt" = $2
                WHERE "companyId" = $3
            """, request.enabled, now, company_id)
        else:
            await conn.execute("""
                INSERT INTO "BotConfig" (id, "companyId", enabled, model, "createdAt", "updatedAt")
                VALUES ($1, $2, $3, $4, $5, $6)
            """, str(uuid.uuid4()), company_id, request.enabled, "minimax", now, now)

        return ToggleBotResponse(
            enabled=request.enabled,
            model="minimax",
            updated_at=now
        )