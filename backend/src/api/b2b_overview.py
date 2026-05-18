"""
B2B精准获客 - 数据总览 API endpoints
提供B2B获客数据的统计、趋势分析、行业分布、地区分布、意向分析等接口
"""
import logging
import asyncio
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import asyncpg

from .base import get_current_user, get_db

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/b2b", tags=["B2B精准获客"])


class B2BStatsItem(BaseModel):
    label: str
    value: str
    icon: str
    color: str
    trend: str
    trend_direction: str


class B2BTrendItem(BaseModel):
    date: str
    enterprise_count: int
    merchant_count: int


class B2BIndustryItem(BaseModel):
    name: str
    value: int
    percentage: float
    color: str


class B2BRegionItem(BaseModel):
    region: str
    count: int
    percentage: float
    color: str


class B2BIntentionItem(BaseModel):
    level: str
    count: int
    percentage: float
    color: str


class B2BOverviewResponse(BaseModel):
    stats: List[B2BStatsItem]
    trend: List[B2BTrendItem]
    industry: List[B2BIndustryItem]
    region: List[B2BRegionItem]
    intention: List[B2BIntentionItem]


class ReachLogCreate(BaseModel):
    target_type: str
    target_id: str
    reach_method: str
    success: bool = False
    response_time: Optional[int] = None
    error_msg: Optional[str] = None


class ReachLogResponse(BaseModel):
    id: str
    success: bool
    message: str


def _get_date_range(time_range: str) -> tuple:
    end_date = datetime.now()
    days = int(time_range.replace('d', ''))
    start_date = end_date - timedelta(days=days)
    return start_date, end_date


def _calculate_trend_direction(current: float, previous: float) -> tuple:
    if previous == 0:
        return "0%", "neutral"

    change = ((current - previous) / previous) * 100
    trend = f"{'+' if change >= 0 else ''}{change:.1f}%"

    if change > 0:
        direction = "up"
    elif change < 0:
        direction = "down"
    else:
        direction = "neutral"

    return trend, direction


@router.get("/overview/stats", response_model=List[B2BStatsItem])
async def get_b2b_stats(
    time_range: str = Query(default="7d"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    company_id = user_data.get("company_id")
    start_date, end_date = _get_date_range(time_range)
    prev_start_date = start_date - timedelta(days=int(time_range.replace('d', '')))

    stats = []

    this_week_query = """
        SELECT COUNT(*)::int as count
        FROM "Lead"
        WHERE "companyId" = $1 AND "createdAt" >= $2 AND "createdAt" <= $3
    """
    this_week_row = await db.fetchrow(this_week_query, company_id, start_date, end_date)
    this_week_count = this_week_row['count'] if this_week_row else 0

    prev_week_row = await db.fetchrow(this_week_query, company_id, prev_start_date, start_date)
    prev_week_count = prev_week_row['count'] if prev_week_row else 0

    trend, direction = _calculate_trend_direction(this_week_count, prev_week_count)
    stats.append(B2BStatsItem(
        label="本周新增线索",
        value=f"{this_week_count:,}",
        icon="Users",
        color="#10B981",
        trend=trend,
        trend_direction=direction
    ))

    total_query = """
        SELECT COUNT(*)::int as count FROM "Lead" WHERE "companyId" = $1
    """
    total_row = await db.fetchrow(total_query, company_id)
    total_count = total_row['count'] if total_row else 0

    month_start = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    prev_month_start = (month_start - timedelta(days=1)).replace(day=1)

    this_month_row = await db.fetchrow(this_month_query := """
        SELECT COUNT(*)::int as count FROM "Lead" WHERE "companyId" = $1 AND "createdAt" >= $2
    """, company_id, month_start)
    this_month_count = this_month_row['count'] if this_month_row else 0

    prev_month_row = await db.fetchrow(this_month_query, company_id, prev_month_start)
    prev_month_count = prev_month_row['count'] if prev_month_row else 0

    trend, direction = _calculate_trend_direction(this_month_count, prev_month_count)
    stats.append(B2BStatsItem(
        label="累计B端线索",
        value=f"{total_count:,}",
        icon="Building2",
        color="#3B82F6",
        trend=trend,
        trend_direction=direction
    ))

    reach_query = """
        SELECT
            COUNT(*)::int as total,
            COUNT(*) FILTER (WHERE success = TRUE)::int as success_count
        FROM "B2BReachLog"
        WHERE company_id = $1 AND reach_time >= $2 AND reach_time <= $3
    """
    reach_row = await db.fetchrow(reach_query, company_id, start_date, end_date)
    total_reach = reach_row['total'] if reach_row else 0
    success_reach = reach_row['success_count'] if reach_row else 0

    success_rate = (success_reach / total_reach * 100) if total_reach > 0 else 0

    prev_reach_row = await db.fetchrow(reach_query, company_id, prev_start_date, start_date)
    prev_total_reach = prev_reach_row['total'] if prev_reach_row else 0
    prev_success_reach = prev_reach_row['success_count'] if prev_reach_row else 0
    prev_success_rate = (prev_success_reach / prev_total_reach * 100) if prev_total_reach > 0 else 0

    trend, direction = _calculate_trend_direction(success_rate, prev_success_rate)
    stats.append(B2BStatsItem(
        label="触达成功率",
        value=f"{success_rate:.1f}%",
        icon="CheckCircle2",
        color="#8B5CF6",
        trend=trend,
        trend_direction=direction
    ))

    response_query = """
        SELECT AVG(response_time)::float as avg_response
        FROM "B2BReachLog"
        WHERE company_id = $1 AND response_time IS NOT NULL AND reach_time >= $2 AND reach_time <= $3
    """
    response_row = await db.fetchrow(response_query, company_id, start_date, end_date)
    avg_response = response_row['avg_response'] if response_row and response_row['avg_response'] else 0

    prev_response_row = await db.fetchrow(response_query, company_id, prev_start_date, start_date)
    prev_avg_response = prev_response_row['avg_response'] if prev_response_row and prev_response_row['avg_response'] else 0

    trend, direction = _calculate_trend_direction(prev_avg_response, avg_response)
    if direction == "up":
        direction = "down"
    elif direction == "down":
        direction = "up"

    stats.append(B2BStatsItem(
        label="平均响应时间",
        value=f"{avg_response:.1f}h" if avg_response else "0h",
        icon="Clock",
        color="#F59E0B",
        trend=trend,
        trend_direction=direction
    ))

    return stats


@router.get("/overview/trend", response_model=List[B2BTrendItem])
async def get_b2b_trend(
    time_range: str = Query(default="7d"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    company_id = user_data.get("company_id")
    start_date, end_date = _get_date_range(time_range)

    query = """
        WITH date_range AS (
            SELECT generate_series($2::date, $3::date, '1 day'::interval)::date AS date
        ),
        enterprise_stats AS (
            SELECT DATE(t."createdAt") as date, COUNT(DISTINCT t.id) as enterprise_count
            FROM "LeadTask" t
            WHERE t."companyId" = $1 AND t.type = 'ENTERPRISE' AND t."createdAt" >= $2 AND t."createdAt" <= $3
            GROUP BY DATE(t."createdAt")
        ),
        merchant_stats AS (
            SELECT DATE(g."created_at") as date, COALESCE(SUM(g.collected_merchants), 0)::int as merchant_count
            FROM "GaodeCollectionTask" g
            WHERE g."company_id" = $1 AND g."created_at" >= $2 AND g."created_at" <= $3
            GROUP BY DATE(g."created_at")
        )
        SELECT dr.date, COALESCE(e.enterprise_count, 0) as enterprise_count, COALESCE(m.merchant_count, 0) as merchant_count
        FROM date_range dr
        LEFT JOIN enterprise_stats e ON dr.date = e.date
        LEFT JOIN merchant_stats m ON dr.date = m.date
        ORDER BY dr.date
    """

    rows = await db.fetch(query, company_id, start_date, end_date)

    return [
        B2BTrendItem(
            date=row['date'].strftime('%m-%d'),
            enterprise_count=row['enterprise_count'],
            merchant_count=row['merchant_count']
        )
        for row in rows
    ]


@router.get("/overview/industry", response_model=List[B2BIndustryItem])
async def get_b2b_industry(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    company_id = user_data.get("company_id")

    query = """
        WITH industry_stats AS (
            SELECT
                CASE
                    WHEN m.typecode LIKE '100%' THEN '餐饮服务'
                    WHEN m.typecode LIKE '060%' THEN '购物零售'
                    WHEN m.typecode LIKE '070%' THEN '丽人服务'
                    WHEN m.typecode LIKE '080%' THEN '酒店住宿'
                    WHEN m.typecode LIKE '050%' THEN '汽车服务'
                    WHEN m.typecode LIKE '110%' THEN '医疗健康'
                    WHEN m.typecode LIKE '090%' THEN '教育培训'
                    WHEN m.typecode LIKE '170%' THEN '休闲娱乐'
                    WHEN m.typecode LIKE '020%' THEN '金融理财'
                    WHEN m.typecode LIKE '030%' THEN '房产家居'
                    WHEN m.typecode LIKE '040%' THEN '制造业'
                    WHEN m.typecode LIKE '150%' THEN '企业服务'
                    WHEN m.typecode LIKE '180%' THEN '生活服务'
                    ELSE '其他'
                END as industry_name,
                COUNT(*)::int as count
            FROM "GaodeMerchant" m
            WHERE m."company_id" = $1 AND m.typecode IS NOT NULL
            GROUP BY industry_name
        )
        SELECT industry_name, count, ROUND(count * 100.0 / NULLIF(SUM(count) OVER (), 0), 1) as percentage
        FROM industry_stats
        ORDER BY count DESC
    """

    rows = await db.fetch(query, company_id)

    colors = {
        '餐饮服务': '#10B981',
        '购物零售': '#3B82F6',
        '丽人服务': '#8B5CF6',
        '酒店住宿': '#F59E0B',
        '汽车服务': '#6366F1',
        '医疗健康': '#EC4899',
        '教育培训': '#14B8A6',
        '休闲娱乐': '#F97316',
        '金融理财': '#8B5CF6',
        '房产家居': '#84CC16',
        '制造业': '#06BEB6',
        '企业服务': '#06BEB6',
        '生活服务': '#9CA3AF',
        '其他': '#6B7280'
    }

    return [
        B2BIndustryItem(
            name=row['industry_name'],
            value=row['count'],
            percentage=float(row['percentage']),
            color=colors.get(row['industry_name'], '#6B7280')
        )
        for row in rows
    ]


@router.get("/overview/region", response_model=List[B2BRegionItem])
async def get_b2b_region(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    company_id = user_data.get("company_id")

    query = """
        WITH region_stats AS (
            SELECT
                CASE
                    WHEN m.pname IN ('北京市', '天津市', '河北省', '山西省', '内蒙古自治区', '内蒙古') THEN '华北地区'
                    WHEN m.pname IN ('上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省') THEN '华东地区'
                    WHEN m.pname IN ('广东省', '广西壮族自治区', '广西', '海南省') THEN '华南地区'
                    WHEN m.pname IN ('四川省', '重庆市', '贵州省', '云南省', '西藏自治区', '西藏') THEN '西南地区'
                    WHEN m.pname IN ('陕西省', '甘肃省', '青海省', '宁夏回族自治区', '宁夏', '新疆维吾尔自治区', '新疆') THEN '西北地区'
                    WHEN m.pname IN ('辽宁省', '吉林省', '黑龙江省') THEN '东北地区'
                    WHEN m.pname IN ('香港特别行政区', '香港', '澳门特别行政区', '澳门', '台湾省', '台湾') THEN '港澳台地区'
                    ELSE '其他地区'
                END as region_name,
                COUNT(*)::int as count
            FROM "GaodeMerchant" m
            WHERE m."company_id" = $1 AND m.pname IS NOT NULL
            GROUP BY region_name
        )
        SELECT region_name, count, ROUND(count * 100.0 / NULLIF(SUM(count) OVER (), 0), 1) as percentage
        FROM region_stats
        ORDER BY count DESC
    """

    rows = await db.fetch(query, company_id)

    colors = {
        '华北地区': '#10B981',
        '华东地区': '#3B82F6',
        '华南地区': '#8B5CF6',
        '西南地区': '#F59E0B',
        '西北地区': '#EF4444',
        '东北地区': '#6366F1',
        '港澳台地区': '#EC4899',
        '其他地区': '#6B7280'
    }

    return [
        B2BRegionItem(
            region=row['region_name'],
            count=row['count'],
            percentage=float(row['percentage']),
            color=colors.get(row['region_name'], '#6B7280')
        )
        for row in rows
    ]


@router.get("/overview/intention", response_model=List[B2BIntentionItem])
async def get_b2b_intention(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    company_id = user_data.get("company_id")

    query = """
        WITH merchant_intention AS (
            SELECT
                CASE
                    WHEN m.typecode LIKE '100%' THEN '高意向'
                    WHEN m.typecode LIKE '090%' THEN '高意向'
                    WHEN m.typecode LIKE '110%' THEN '高意向'
                    WHEN m.typecode LIKE '050%' THEN '高意向'
                    WHEN m.typecode LIKE '170%' THEN '中意向'
                    WHEN m.typecode LIKE '080%' THEN '中意向'
                    WHEN m.typecode LIKE '020%' THEN '中意向'
                    WHEN m.typecode LIKE '030%' THEN '中意向'
                    WHEN m.typecode LIKE '150%' THEN '中意向'
                    WHEN m.typecode LIKE '060%' THEN '低意向'
                    WHEN m.typecode LIKE '070%' THEN '低意向'
                    WHEN m.typecode LIKE '180%' THEN '低意向'
                    WHEN m.typecode LIKE '040%' THEN '低意向'
                    ELSE '无意向'
                END as intention_level,
                COUNT(*)::int as count
            FROM "GaodeMerchant" m
            WHERE m."company_id" = $1 AND m.typecode IS NOT NULL
            GROUP BY intention_level
        )
        SELECT intention_level, count, ROUND(count * 100.0 / NULLIF(SUM(count) OVER (), 0), 1) as percentage
        FROM merchant_intention
        ORDER BY CASE intention_level WHEN '高意向' THEN 1 WHEN '中意向' THEN 2 WHEN '低意向' THEN 3 WHEN '无意向' THEN 4 END
    """

    rows = await db.fetch(query, company_id)

    colors = {
        '高意向': '#10B981',
        '中意向': '#3B82F6',
        '低意向': '#F59E0B',
        '无意向': '#6B7280'
    }

    return [
        B2BIntentionItem(
            level=row['intention_level'],
            count=row['count'],
            percentage=float(row['percentage']),
            color=colors.get(row['intention_level'], '#6B7280')
        )
        for row in rows
    ]


@router.post("/reach-logs", response_model=ReachLogResponse)
async def create_reach_log(
    log_data: ReachLogCreate,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    company_id = user_data.get("company_id")

    query = """
        INSERT INTO "B2BReachLog" (company_id, target_type, target_id, reach_method, success, response_time, error_msg)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING id
    """

    try:
        result = await db.fetchrow(
            query,
            company_id,
            log_data.target_type,
            log_data.target_id,
            log_data.reach_method,
            log_data.success,
            log_data.response_time,
            log_data.error_msg
        )

        return ReachLogResponse(
            id=str(result['id']),
            success=True,
            message="触达记录创建成功"
        )
    except Exception as e:
        logger.error(f"创建触达记录失败: {e}")
        return ReachLogResponse(id="", success=False, message=f"创建失败: {str(e)}")


@router.get("/overview", response_model=B2BOverviewResponse)
async def get_b2b_overview(
    time_range: str = Query(default="7d"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    stats = await get_b2b_stats(time_range, user_data, db)
    trend = await get_b2b_trend(time_range, user_data, db)
    industry = await get_b2b_industry(user_data, db)
    region = await get_b2b_region(user_data, db)
    intention = await get_b2b_intention(user_data, db)

    return B2BOverviewResponse(
        stats=stats,
        trend=trend,
        industry=industry,
        region=region,
        intention=intention
    )