"""
Effect Tracking API endpoints.
Based on available database fields for accurate metrics calculation.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/effect-tracking", tags=["Effect Tracking"])


class TrendItem(BaseModel):
    date: str
    sent: int
    failed: int
    replied: int
    converted: int


class SendDistItem(BaseModel):
    name: str
    value: float


class ReplyDistItem(BaseModel):
    name: str
    value: float


class ConversionDistItem(BaseModel):
    name: str
    count: int
    color: str


class EffectMetrics(BaseModel):
    reply_rate: float
    conversion_rate: float


class EffectTrackingStatsResponse(BaseModel):
    total_reach: int
    reply_rate: float
    converted_count: int
    trends: List[TrendItem]
    send_distribution: List[SendDistItem]
    reply_distribution: List[ReplyDistItem]
    conversion_distribution: List[ConversionDistItem]
    effect_metrics: EffectMetrics


def get_date_range(time_range: str) -> tuple:
    """Calculate date range based on time_range string."""
    now = datetime.now()
    if time_range == '7d':
        start_date = now - timedelta(days=7)
    elif time_range == '30d':
        start_date = now - timedelta(days=30)
    elif time_range == '90d':
        start_date = now - timedelta(days=90)
    else:
        start_date = now - timedelta(days=7)
    return start_date, now


@router.get("/stats", response_model=EffectTrackingStatsResponse)
async def get_effect_tracking_stats(
    time_range: str = '7d',
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get effect tracking statistics based on available database fields."""
    company_id = user_data.get("company_id")
    start_date, end_date = get_date_range(time_range)

    basic_stats = await db.fetchrow("""
        SELECT
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'SENT') as sent,
            COUNT(*) FILTER (WHERE status = 'FAILED') as failed
        FROM "BatchSendRecord"
        WHERE "companyId" = $1 AND "sendTime" >= $2
    """, company_id, start_date)

    total = basic_stats['total'] or 0
    sent = basic_stats['sent'] or 0
    failed = basic_stats['failed'] or 0

    replied_count = await db.fetchval("""
        SELECT COUNT(DISTINCT bsr."leadId")
        FROM "BatchSendRecord" bsr
        WHERE bsr."companyId" = $1 AND bsr."sendTime" >= $2
        AND EXISTS (
            SELECT 1 FROM "DYMessage" m
            JOIN "DYContact" c ON m."contactId" = c.id
            WHERE c."dyOpenId" = bsr."leadId"
            AND m."companyId" = $1
            AND m."direction" = 'RECEIVE'
            AND m."createdAt" >= bsr."sendTime"
        )
    """, company_id, start_date) or 0

    reply_rate = (replied_count / total * 100) if total > 0 else 0

    converted_count = await db.fetchval("""
        SELECT COUNT(*)
        FROM "Lead"
        WHERE "companyId" = $1 AND status = 'CONVERTED' AND "updatedAt" >= $2
    """, company_id, start_date) or 0

    conversion_rate = (converted_count / total * 100) if total > 0 else 0

    trends_raw = await db.fetch("""
        SELECT
            DATE("sendTime") as date,
            COUNT(*) FILTER (WHERE status = 'SENT') as sent,
            COUNT(*) FILTER (WHERE status = 'FAILED') as failed
        FROM "BatchSendRecord"
        WHERE "companyId" = $1 AND "sendTime" >= $2
        GROUP BY DATE("sendTime")
        ORDER BY date
    """, company_id, start_date)

    trend_map = {str(row['date']): {'sent': row['sent'], 'failed': row['failed']} for row in trends_raw}

    converted_by_date = await db.fetch("""
        SELECT DATE("updatedAt") as date, COUNT(*) as converted
        FROM "Lead"
        WHERE "companyId" = $1 AND status = 'CONVERTED' AND "updatedAt" >= $2
        GROUP BY DATE("updatedAt")
    """, company_id, start_date)

    converted_map = {str(row['date']): row['converted'] for row in converted_by_date}

    replied_by_date = await db.fetch("""
        SELECT DATE(m."createdAt") as date, COUNT(DISTINCT bsr."leadId") as replied
        FROM "BatchSendRecord" bsr
        JOIN "DYContact" c ON c."dyOpenId" = bsr."leadId"
        JOIN "DYMessage" m ON m."contactId" = c.id AND m."direction" = 'RECEIVE' AND m."createdAt" >= bsr."sendTime"
        WHERE bsr."companyId" = $1 AND bsr."sendTime" >= $2
        GROUP BY DATE(m."createdAt")
    """, company_id, start_date)

    replied_map = {str(row['date']): row['replied'] for row in replied_by_date}

    all_dates = sorted(set(list(trend_map.keys()) + list(converted_map.keys()) + list(replied_map.keys())))
    trends = []
    for date_str in all_dates:
        trend_data = trend_map.get(date_str, {'sent': 0, 'failed': 0})
        converted = converted_map.get(date_str, 0)
        replied = replied_map.get(date_str, 0)
        trends.append(TrendItem(
            date=date_str,
            sent=trend_data['sent'],
            failed=trend_data['failed'],
            replied=replied,
            converted=converted
        ))

    send_distribution = [
        SendDistItem(name='发送成功', value=round(sent / total * 100, 1) if total > 0 else 0),
        SendDistItem(name='发送失败', value=round(failed / total * 100, 1) if total > 0 else 0)
    ]

    not_replied = total - replied_count
    total_reply = replied_count + not_replied
    reply_distribution = [
        ReplyDistItem(name='已回复', value=round(replied_count / total_reply * 100, 1) if total_reply > 0 else 0),
        ReplyDistItem(name='未回复', value=round(not_replied / total_reply * 100, 1) if total_reply > 0 else 0)
    ]

    conversion_dist_raw = await db.fetch("""
        SELECT
            status,
            COUNT(*) as count
        FROM "Lead"
        WHERE "companyId" = $1
        GROUP BY status
    """, company_id)

    status_to_intention = {
        'CONVERTED': '高意向',
        'CONTACTED': '中意向',
        'NEW': '低意向',
        'LOST': '无意向'
    }

    intention_colors = {
        '高意向': '#10B981',
        '中意向': '#3B82F6',
        '低意向': '#F59E0B',
        '无意向': '#6B7280'
    }

    conversion_distribution = []
    for row in conversion_dist_raw:
        status = row['status'] if row['status'] else 'NEW'
        intention = status_to_intention.get(status, '无意向')
        color = intention_colors.get(intention, '#6B7280')
        conversion_distribution.append(ConversionDistItem(
            name=intention,
            count=row['count'],
            color=color
        ))

    effect_metrics = EffectMetrics(
        reply_rate=round(reply_rate, 1),
        conversion_rate=round(conversion_rate, 1)
    )

    return EffectTrackingStatsResponse(
        total_reach=total,
        reply_rate=round(reply_rate, 1),
        converted_count=converted_count,
        trends=trends,
        send_distribution=send_distribution,
        reply_distribution=reply_distribution,
        conversion_distribution=conversion_distribution,
        effect_metrics=effect_metrics
    )