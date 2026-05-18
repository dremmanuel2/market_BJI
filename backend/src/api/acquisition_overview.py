"""
公域流量获客数据总览 API endpoints
提供获客数据的统计、趋势分析、来源分布、转化漏斗等接口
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

router = APIRouter(prefix="/collection", tags=["获客数据总览"])


# ============================================
# Response Models
# ============================================

class AcquisitionTrendItem(BaseModel):
    """获客趋势数据项"""
    date: str
    acquisition_count: int  # 获客数（去重用户数）
    exposure_count: int     # 曝光数
    inquiry_count: int      # 咨询数（评论数）
    conversion_count: int   # 转化数


class AcquisitionSourceItem(BaseModel):
    """获客来源分布项"""
    name: str
    value: int
    percentage: float
    color: str


class AcquisitionFunnelItem(BaseModel):
    """获客漏斗项"""
    stage: str
    count: int
    rate: float
    color: str


class IntentionLevelItem(BaseModel):
    """意向等级分布项"""
    level: str
    count: int
    percentage: float
    color: str


class AcquisitionOverviewResponse(BaseModel):
    """获客总览数据响应"""
    trend: List[AcquisitionTrendItem]
    source_distribution: List[AcquisitionSourceItem]
    funnel: List[AcquisitionFunnelItem]
    intention_distribution: List[IntentionLevelItem]


# ============================================
# Helper Functions
# ============================================

def _get_date_range(time_range: str) -> tuple[datetime, datetime]:
    """
    根据时间范围计算起始和结束日期
    
    Args:
        time_range: 时间范围 (7d, 30d, 90d)
    
    Returns:
        (start_date, end_date) 元组
    """
    end_date = datetime.now()
    days = int(time_range.replace('d', ''))
    start_date = end_date - timedelta(days=days)
    return start_date, end_date


def _get_platform_condition(platforms: List[str]) -> str:
    """
    生成平台筛选条件
    
    Args:
        platforms: 平台列表 ['xhs', 'ks', 'dy']
    
    Returns:
        SQL 条件字符串
    """
    if not platforms or 'all' in platforms:
        return ""
    
    conditions = []
    for p in platforms:
        if p == 'xhs':
            conditions.append("platforms && ARRAY['xhs']")
        elif p == 'ks':
            conditions.append("platforms && ARRAY['ks']")
        elif p == 'dy':
            conditions.append("platforms && ARRAY['dy']")
    
    if conditions:
        return " AND (" + " OR ".join(conditions) + ")"
    return ""


# ============================================
# API Endpoints
# ============================================

@router.get("/acquisition-trend", response_model=List[AcquisitionTrendItem])
async def get_acquisition_trend(
    time_range: str = Query(default="7d", description="时间范围：7d, 30d, 90d"),
    platform: str = Query(default="all", description="平台：all, xhs, ks, dy"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """
    获取获客趋势数据
    
    返回指定时间范围内的获客数、曝光数、咨询数、转化数的趋势
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")
    
    start_date, end_date = _get_date_range(time_range)
    
    # 平台条件
    platform_condition = ""
    if platform != 'all':
        platform_condition = f" AND t.platforms && ARRAY['{platform}']"
    
    # 按日期统计获客数据
    # 注意：XHSUser/KSUser/DYUser 通过 CollectionTask 的 task_id 关联，而不是通过 collected_at 时间
    query = f"""
        WITH date_range AS (
            SELECT generate_series(
                $1::date,
                $2::date,
                '1 day'::interval
            )::date AS date
        ),
        daily_stats AS (
            SELECT 
                DATE(t.created_at) AS date,
                -- 获客数：从 CollectionTask 关联的笔记作者（XHSUser/KSUser/DYUser）去重
                COUNT(DISTINCT CASE WHEN n.user_id IS NOT NULL THEN n.user_id END) AS xhs_acquisition,
                COUNT(DISTINCT CASE WHEN ks.user_id IS NOT NULL THEN ks.user_id END) AS ks_acquisition,
                COUNT(DISTINCT CASE WHEN dn.user_sec_uid IS NOT NULL THEN dn.user_sec_uid END) AS dy_acquisition,
                -- 曝光数：笔记互动总量
                COALESCE(SUM(n.liked_count + n.collected_count + n.comments_count), 0)::int AS xhs_exposure,
                COALESCE(SUM(ks.liked_count + ks.collected_count + ks.comments_count), 0)::int AS ks_exposure,
                COALESCE(SUM(dn.liked_count + dn.collected_count + dn.comments_count), 0)::int AS dy_exposure,
                -- 咨询数：评论数
                COUNT(DISTINCT c.id) AS xhs_inquiry,
                COUNT(DISTINCT kc.id) AS ks_inquiry,
                COUNT(DISTINCT dc.id) AS dy_inquiry
            FROM "CollectionTask" t
            LEFT JOIN "XHSNote" n ON n.task_id = t.id
            LEFT JOIN "KSNote" ks ON ks.task_id = t.id
            LEFT JOIN "DYNote" dn ON dn.task_id = t.id
            LEFT JOIN "XHSComment" c ON c.task_id = t.id
            LEFT JOIN "KSComment" kc ON kc.task_id = t.id
            LEFT JOIN "DYComment" dc ON dc.task_id = t.id
            WHERE t.user_id = $3 
              AND t.company_id = $4
              AND t.created_at >= $1
              AND t.created_at <= $2
              {platform_condition}
            GROUP BY DATE(t.created_at)
        )
        SELECT 
            dr.date,
            COALESCE(ds.xhs_acquisition, 0) + COALESCE(ds.ks_acquisition, 0) + COALESCE(ds.dy_acquisition, 0) AS acquisition_count,
            COALESCE(ds.xhs_exposure, 0) + COALESCE(ds.ks_exposure, 0) + COALESCE(ds.dy_exposure, 0) AS exposure_count,
            COALESCE(ds.xhs_inquiry, 0) + COALESCE(ds.ks_inquiry, 0) + COALESCE(ds.dy_inquiry, 0) AS inquiry_count,
            0 AS conversion_count
        FROM date_range dr
        LEFT JOIN daily_stats ds ON dr.date = ds.date
        ORDER BY dr.date
    """
    
    rows = await db.fetch(
        query,
        start_date,
        end_date,
        user_id,
        company_id
    )
    
    return [
        AcquisitionTrendItem(
            date=row['date'].strftime('%Y-%m-%d'),
            acquisition_count=row['acquisition_count'],
            exposure_count=row['exposure_count'],
            inquiry_count=row['inquiry_count'],
            conversion_count=row['conversion_count']
        )
        for row in rows
    ]


@router.get("/acquisition-source", response_model=List[AcquisitionSourceItem])
async def get_acquisition_source(
    time_range: str = Query(default="7d", description="时间范围：7d, 30d, 90d"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """
    获取获客来源分布数据
    
    按任务类型/渠道统计获客来源占比
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")
    
    start_date, end_date = _get_date_range(time_range)
    
    # 按 sort 字段统计来源分布
    # 注意：通过 CollectionTask 的 task_id 关联 XHSUser/KSUser/DYUser，而不是通过 collected_at
    query = """
        WITH source_stats AS (
            SELECT 
                CASE 
                    WHEN t.sort = 'latest' THEN '短视频评论'
                    WHEN t.sort = 'hot' THEN '热门内容'
                    WHEN t.note_type = '_0' THEN '图文笔记'
                    WHEN t.note_type = '_1' THEN '视频笔记'
                    ELSE '其他'
                END AS source_name,
                -- 分别统计各平台用户数后取并集（去重）
                COUNT(DISTINCT x.userid) + 
                COUNT(DISTINCT ks.userid) + 
                COUNT(DISTINCT dy.sec_uid) -
                COUNT(DISTINCT CASE WHEN x.userid IS NOT NULL THEN x.userid END) AS total_users
            FROM "CollectionTask" t
            LEFT JOIN "XHSNote" n ON n.task_id = t.id
            LEFT JOIN "KSNote" ksn ON ksn.task_id = t.id
            LEFT JOIN "DYNote" dn ON dn.task_id = t.id
            LEFT JOIN "XHSUser" x ON x.userid = n.user_id
            LEFT JOIN "KSUser" ks ON ks.userid = ksn.user_id
            LEFT JOIN "DYUser" dy ON dy.sec_uid = dn.user_sec_uid
            WHERE t.user_id = $1 
              AND t.company_id = $2
              AND t.created_at >= $3
              AND t.created_at <= $4
            GROUP BY 
                CASE 
                    WHEN t.sort = 'latest' THEN '短视频评论'
                    WHEN t.sort = 'hot' THEN '热门内容'
                    WHEN t.note_type = '_0' THEN '图文笔记'
                    WHEN t.note_type = '_1' THEN '视频笔记'
                    ELSE '其他'
                END
        )
        SELECT 
            source_name,
            total_users AS user_count,
            ROUND(total_users * 100.0 / SUM(total_users) OVER (), 2) AS percentage
        FROM source_stats
        WHERE total_users > 0
        ORDER BY user_count DESC
    """
    
    rows = await db.fetch(
        query,
        user_id,
        company_id,
        start_date,
        end_date
    )
    
    # 颜色配置
    colors = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#6B7280']
    
    total = sum(row['user_count'] for row in rows)
    
    return [
        AcquisitionSourceItem(
            name=row['source_name'],
            value=row['user_count'],
            percentage=float(row['percentage']),
            color=colors[i % len(colors)]
        )
        for i, row in enumerate(rows)
    ]


@router.get("/acquisition-funnel", response_model=List[AcquisitionFunnelItem])
async def get_acquisition_funnel(
    time_range: str = Query(default="7d", description="时间范围：7d, 30d, 90d"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """
    获取获客漏斗数据
    
    展示从曝光到成交的完整转化路径
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")
    
    start_date, end_date = _get_date_range(time_range)
    
    # 计算漏斗各阶段数据
    # 注意：通过 CollectionTask 的 task_id 正确关联各平台用户
    query = """
        WITH funnel_data AS (
            SELECT
                -- 曝光数：所有笔记的互动总量（三个平台）
                (
                    SELECT COALESCE(SUM(liked_count + collected_count + comments_count), 0)
                    FROM "XHSNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) + 
                (
                    SELECT COALESCE(SUM(liked_count + collected_count + comments_count), 0)
                    FROM "KSNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) +
                (
                    SELECT COALESCE(SUM(liked_count + collected_count + comments_count), 0)
                    FROM "DYNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) AS exposure_count,
                
                -- 点击数：有互动的笔记数（三个平台）
                (
                    SELECT COUNT(DISTINCT n.id)
                    FROM "XHSNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                      AND (n.liked_count > 0 OR n.collected_count > 0 OR n.comments_count > 0)
                ) + 
                (
                    SELECT COUNT(DISTINCT n.id)
                    FROM "KSNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                      AND (n.liked_count > 0 OR n.collected_count > 0 OR n.comments_count > 0)
                ) +
                (
                    SELECT COUNT(DISTINCT n.id)
                    FROM "DYNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                      AND (n.liked_count > 0 OR n.collected_count > 0 OR n.comments_count > 0)
                ) AS click_count,
                
                -- 咨询数：评论数（三个平台）
                (
                    SELECT COUNT(DISTINCT c.id)
                    FROM "XHSComment" c
                    JOIN "CollectionTask" t ON c.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) + 
                (
                    SELECT COUNT(DISTINCT c.id)
                    FROM "KSComment" c
                    JOIN "CollectionTask" t ON c.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) +
                (
                    SELECT COUNT(DISTINCT c.id)
                    FROM "DYComment" c
                    JOIN "CollectionTask" t ON c.task_id = t.id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) AS inquiry_count,
                
                -- 意向数：采集的唯一用户数（通过 task_id 关联）
                (
                    SELECT COUNT(DISTINCT x.userid)
                    FROM "XHSNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    JOIN "XHSUser" x ON x.userid = n.user_id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) + 
                (
                    SELECT COUNT(DISTINCT ks.userid)
                    FROM "KSNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    JOIN "KSUser" ks ON ks.userid = n.user_id
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) +
                (
                    SELECT COUNT(DISTINCT dy.sec_uid)
                    FROM "DYNote" n
                    JOIN "CollectionTask" t ON n.task_id = t.id
                    JOIN "DYUser" dy ON dy.sec_uid = n.user_sec_uid
                    WHERE t.user_id = $1 AND t.company_id = $2
                      AND t.created_at >= $3 AND t.created_at <= $4
                ) AS intention_count,
                
                -- 成交数：转化的线索数
                (
                    SELECT COUNT(*)
                    FROM "Lead" l
                    WHERE l."companyId" = $2
                      AND l.status = 'CONVERTED'
                      AND l."createdAt" >= $3 AND l."createdAt" <= $4
                ) AS conversion_count
        )
        SELECT * FROM funnel_data
    """
    
    row = await db.fetchrow(
        query,
        user_id,
        company_id,
        start_date,
        end_date
    )
    
    exposure = row['exposure_count'] or 0
    click = row['click_count'] or 0
    inquiry = row['inquiry_count'] or 0
    intention = row['intention_count'] or 0
    conversion = row['conversion_count'] or 0
    
    # 计算转化率
    def calc_rate(count, total):
        if total == 0:
            return 0.0
        return round(count * 100.0 / total, 1)
    
    funnel_data = [
        AcquisitionFunnelItem(
            stage="曝光",
            count=exposure,
            rate=100.0,
            color="#10B981"
        ),
        AcquisitionFunnelItem(
            stage="点击",
            count=click,
            rate=calc_rate(click, exposure),
            color="#34D399"
        ),
        AcquisitionFunnelItem(
            stage="咨询",
            count=inquiry,
            rate=calc_rate(inquiry, exposure),
            color="#6EE7B7"
        ),
        AcquisitionFunnelItem(
            stage="意向",
            count=intention,
            rate=calc_rate(intention, exposure),
            color="#FBBF24"
        ),
        AcquisitionFunnelItem(
            stage="成交",
            count=conversion,
            rate=calc_rate(conversion, exposure),
            color="#8B5CF6"
        )
    ]
    
    return funnel_data


@router.get("/intention-distribution", response_model=List[IntentionLevelItem])
async def get_intention_distribution(
    time_range: str = Query(default="7d", description="时间范围：7d, 30d, 90d"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """
    获取意向客户分布数据
    
    根据用户数据自动分级：
    - 高意向：粉丝数>1000 或 互动数>500
    - 中意向：粉丝数 100-1000 或 互动数 100-500
    - 低意向：粉丝数<100 或 互动数<100
    - 无意向：无互动数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")
    
    start_date, end_date = _get_date_range(time_range)
    
    # 根据用户数据计算意向等级
    # 注意：通过 CollectionTask -> Note -> User 的正确关联路径
    query = """
        WITH user_intention AS (
            -- 小红书用户意向
            SELECT 
                x.userid,
                x.follows,
                x.fans,
                x.liked,
                x.collected,
                COALESCE(x.fans, 0) + COALESCE(x.liked, 0) + COALESCE(x.collected, 0) AS total_interaction,
                CASE 
                    WHEN COALESCE(x.fans, 0) > 1000 OR COALESCE(x.liked, 0) > 500 THEN '高意向'
                    WHEN COALESCE(x.fans, 0) > 100 OR COALESCE(x.liked, 0) > 100 THEN '中意向'
                    WHEN COALESCE(x.fans, 0) > 0 OR COALESCE(x.liked, 0) > 0 THEN '低意向'
                    ELSE '无意向'
                END AS intention_level
            FROM "XHSNote" n
            JOIN "CollectionTask" t ON n.task_id = t.id
            JOIN "XHSUser" x ON x.userid = n.user_id
            WHERE t.user_id = $1 
              AND t.company_id = $2
              AND t.created_at >= $3 
              AND t.created_at <= $4
            UNION ALL
            -- 快手用户意向
            SELECT 
                ks.userid,
                ks.follows,
                ks.fans,
                ks.liked,
                ks.collected,
                COALESCE(ks.fans, 0) + COALESCE(ks.liked, 0) + COALESCE(ks.collected, 0) AS total_interaction,
                CASE 
                    WHEN COALESCE(ks.fans, 0) > 1000 OR COALESCE(ks.liked, 0) > 500 THEN '高意向'
                    WHEN COALESCE(ks.fans, 0) > 100 OR COALESCE(ks.liked, 0) > 100 THEN '中意向'
                    WHEN COALESCE(ks.fans, 0) > 0 OR COALESCE(ks.liked, 0) > 0 THEN '低意向'
                    ELSE '无意向'
                END AS intention_level
            FROM "KSNote" n
            JOIN "CollectionTask" t ON n.task_id = t.id
            JOIN "KSUser" ks ON ks.userid = n.user_id
            WHERE t.user_id = $1 
              AND t.company_id = $2
              AND t.created_at >= $3 
              AND t.created_at <= $4
            UNION ALL
            -- 抖音用户意向
            SELECT 
                dy.sec_uid,
                dy.follows,
                dy.fans,
                dy.liked,
                0 AS collected,
                COALESCE(dy.fans, 0) + COALESCE(dy.liked, 0) AS total_interaction,
                CASE 
                    WHEN COALESCE(dy.fans, 0) > 1000 OR COALESCE(dy.liked, 0) > 500 THEN '高意向'
                    WHEN COALESCE(dy.fans, 0) > 100 OR COALESCE(dy.liked, 0) > 100 THEN '中意向'
                    WHEN COALESCE(dy.fans, 0) > 0 OR COALESCE(dy.liked, 0) > 0 THEN '低意向'
                    ELSE '无意向'
                END AS intention_level
            FROM "DYNote" n
            JOIN "CollectionTask" t ON n.task_id = t.id
            JOIN "DYUser" dy ON dy.sec_uid = n.user_sec_uid
            WHERE t.user_id = $1 
              AND t.company_id = $2
              AND t.created_at >= $3 
              AND t.created_at <= $4
        )
        SELECT 
            intention_level,
            COUNT(*) AS count
        FROM user_intention
        GROUP BY intention_level
        ORDER BY 
            CASE intention_level
                WHEN '高意向' THEN 1
                WHEN '中意向' THEN 2
                WHEN '低意向' THEN 3
                WHEN '无意向' THEN 4
            END
    """
    
    rows = await db.fetch(
        query,
        user_id,
        company_id,
        start_date,
        end_date
    )
    
    # 颜色配置
    colors = {
        '高意向': '#10B981',
        '中意向': '#3B82F6',
        '低意向': '#F59E0B',
        '无意向': '#6B7280'
    }
    
    total = sum(row['count'] for row in rows)
    
    return [
        IntentionLevelItem(
            level=row['intention_level'],
            count=row['count'],
            percentage=round(row['count'] * 100.0 / total, 1) if total > 0 else 0.0,
            color=colors.get(row['intention_level'], '#6B7280')
        )
        for row in rows
    ]


@router.get("/overview", response_model=AcquisitionOverviewResponse)
async def get_acquisition_overview(
    time_range: str = Query(default="7d", description="时间范围：7d, 30d, 90d"),
    platform: str = Query(default="all", description="平台：all, xhs, ks, dy"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """
    获取获客总览数据（聚合接口）
    
    一次性返回趋势、来源分布、漏斗、意向分布等所有数据
    """
    # 串行获取所有数据（避免同一个连接上并行查询）
    trend = await get_acquisition_trend(time_range, platform, user_data, db)
    source = await get_acquisition_source(time_range, user_data, db)
    funnel = await get_acquisition_funnel(time_range, user_data, db)
    intention = await get_intention_distribution(time_range, user_data, db)
    
    return AcquisitionOverviewResponse(
        trend=trend,
        source_distribution=source,
        funnel=funnel,
        intention_distribution=intention
    )
import asyncio