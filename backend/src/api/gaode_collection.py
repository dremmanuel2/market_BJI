"""
地图获客 (Gaode Collection) API endpoints
用于B2B精准获客场景中的高德地图商家信息采集
"""
import asyncio
from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime, date
import asyncpg
import io
import csv
from urllib.parse import quote

from .base import get_current_user, get_db
from ..db.database import get_pool
from ..services.gaode_service import GaodeService, get_category_typecode

router = APIRouter(prefix="/gaode-collection", tags=["地图获客"])


# ============================================
# Request/Response Models
# ============================================

class CreateCollectionTaskRequest(BaseModel):
    """创建采集任务请求"""
    keywords: Optional[str] = None  # 搜索关键词
    category: str = "全部"  # 商家分类
    city: Optional[str] = None  # 搜索城市
    citylimit: bool = True  # 是否限定城市
    radius: int = 1000  # 周边搜索半径（米）
    search_type: str = "keyword"  # keyword=关键词搜索, around=周边搜索
    longitude: Optional[float] = None  # 周边搜索经度
    latitude: Optional[float] = None  # 周边搜索纬度


class CollectionTaskResponse(BaseModel):
    """采集任务响应"""
    id: str
    keywords: Optional[str]
    category: str
    city: Optional[str]
    search_type: str
    status: str
    progress: int
    total_merchants: int
    collected_merchants: int
    error_msg: Optional[str]
    created_at: datetime


class CollectionTaskStatusResponse(BaseModel):
    """任务状态响应"""
    id: str
    status: str
    progress: int
    total_merchants: int
    collected_merchants: int
    error_msg: Optional[str]


class CollectedMerchantResponse(BaseModel):
    """采集商家响应"""
    id: str
    name: str
    location: Optional[str]
    longitude: Optional[str] = None
    latitude: Optional[str] = None
    address: Optional[str]
    type: Optional[str]
    typecode: Optional[str]
    phone: Optional[str]
    cityname: Optional[str]
    adname: Optional[str]
    pname: Optional[str]
    distance: Optional[str] = None
    business_area: Optional[str] = None
    tag: Optional[str] = None
    collected_at: datetime


class MerchantDetailResponse(BaseModel):
    """商家详情响应（包含联系方式和完整信息）"""
    # 商家基本信息
    id: str
    name: Optional[str]
    location: Optional[str]
    longitude: Optional[str] = None
    latitude: Optional[str] = None
    address: Optional[str]
    type: Optional[str]
    typecode: Optional[str]
    phone: Optional[str]
    cityname: Optional[str]
    adname: Optional[str]
    pname: Optional[str]
    business_area: Optional[str] = None
    tag: Optional[str] = None

    # 详细信息
    pcode: Optional[str] = None
    postcode: Optional[str] = None
    website: Optional[str] = None
    email: Optional[str] = None
    alias: Optional[str] = None

    # 联系方式
    contact_phone: Optional[str] = None
    contact_wechat: Optional[str] = None
    contact_email: Optional[str] = None

    # 来源信息
    platform: str = "高德地图"
    task_id: Optional[str] = None

    # 采集时间
    collected_at: Optional[datetime] = None


class PaginatedMerchantsResponse(BaseModel):
    """分页商家列表响应"""
    items: List[MerchantDetailResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class CollectionStatsResponse(BaseModel):
    """统计卡片响应"""
    total_tasks: int  # 采集任务总数
    total_merchants: int  # 采集商家数（去重后的商家数量）
    new_collected_today: int  # 今日新增采集商家数
    pending_count: int  # 待处理数量（采集中+等待中的任务数）
    high_intent_count: int  # 高意向商家数（有联系方式的商家数量）
    tasks_trend: int  # 任务数趋势（相比昨日）
    merchants_trend: int  # 商家数趋势（相比昨日）
    new_trend: int  # 新增趋势（相比昨日）
    pending_trend: int  # 待处理趋势（相比昨日）


# ============================================
# 辅助函数
# ============================================

async def run_gaode_collection_task(
    pool: asyncpg.Pool,
    task_id: str,
    keywords: Optional[str],
    category: str,
    city: Optional[str],
    citylimit: bool,
    search_type: str,
    longitude: Optional[float],
    latitude: Optional[float],
    radius: int
):
    """
    执行高德地图商家采集任务（后台运行）

    Args:
        pool: 数据库连接池
        task_id: 任务ID
        keywords: 搜索关键词
        category: 商家分类
        city: 搜索城市
        citylimit: 是否限定城市
        search_type: 搜索类型
        longitude: 经度
        latitude: 纬度
        radius: 搜索半径
    """
    import logging
    logger = logging.getLogger(__name__)

    async def is_task_running(conn: asyncpg.Connection, task_id: str) -> bool:
        """
        检查任务是否仍在运行中

        Args:
            conn: 数据库连接
            task_id: 任务ID

        Returns:
            True if task is still running, False if stopped/failed/completed
        """
        try:
            status = await conn.fetchval(
                'SELECT status FROM "GaodeCollectionTask" WHERE id = $1',
                task_id
            )
            if status == 'STOPPED':
                logger.info(f"[GaodeCollection] Task {task_id} was stopped by user")
                return False
            elif status in ['FAILED', 'COMPLETED']:
                logger.info(f"[GaodeCollection] Task {task_id} already {status}, skipping")
                return False
            return True
        except Exception as e:
            logger.error(f"[GaodeCollection] Check task status failed: {e}")
            return False

    async def save_merchants(conn: asyncpg.Connection, pois: List[Dict], task_id: str) -> int:
        """
        存储商家数据到数据库

        Args:
            conn: 数据库连接
            pois: POI列表
            task_id: 任务ID

        Returns:
            成功存储的商家数量
        """
        saved_count = 0
        for poi in pois:
            try:
                # 解析经纬度
                longitude_val = None
                latitude_val = None
                location = poi.get("location", "")
                if location:
                    loc_parts = location.split(",")
                    if len(loc_parts) == 2:
                        longitude_val = loc_parts[0]
                        latitude_val = loc_parts[1]

                await conn.execute(
                    '''
                    INSERT INTO "GaodeMerchant" (
                        id, name, location, longitude, latitude, address,
                        type, typecode, phone, cityname, adname, pname,
                        distance, business_area, tag, task_id, company_id,
                        collected_at, updated_at
                    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW(), NOW())
                    ON CONFLICT (id) DO UPDATE SET
                        name = EXCLUDED.name,
                        location = EXCLUDED.location,
                        longitude = EXCLUDED.longitude,
                        latitude = EXCLUDED.latitude,
                        address = EXCLUDED.address,
                        phone = EXCLUDED.phone,
                        updated_at = NOW()
                    ''',
                    poi.get("id"),
                    poi.get("name"),
                    poi.get("location"),
                    longitude_val,
                    latitude_val,
                    poi.get("address"),
                    poi.get("type"),
                    poi.get("typecode"),
                    poi.get("phone"),
                    poi.get("cityname"),
                    poi.get("adname"),
                    poi.get("pname"),
                    poi.get("distance"),
                    poi.get("business_area"),
                    poi.get("tag"),
                    task_id,
                    None  # company_id 会在路由层获取
                )
                saved_count += 1
            except Exception as e:
                logger.error(f"[GaodeCollection] Failed to save merchant {poi.get('id')}: {e}")
        return saved_count

    async with pool.acquire() as conn:
        try:
            # 更新任务状态为运行中
            await conn.execute(
                '''UPDATE "GaodeCollectionTask" SET status = 'RUNNING', updated_at = NOW() WHERE id = $1''',
                task_id
            )

            gaode_service = GaodeService()
            total_collected = 0  # 累计采集数量
            page = 1
            page_size = 25
            max_pages = 100  # 限制最大页数，防止无限采集
            max_concurrent_cities = 3  # 并发城市数

            # 获取分类类型编码
            types = get_category_typecode(category) if category != "全部" else None

            async def search_city_page(keyword: str, city_name: str, page_num: int) -> List[Dict]:
                """搜索单个城市单个页面的POI"""
                try:
                    result = await gaode_service.search_place_text(
                        keywords=keyword,
                        types=types if not keyword else None,
                        city=city_name,
                        citylimit=True,
                        offset=page_size,
                        page=page_num,
                        extensions="base"
                    )
                    if result.get("status") == "1":
                        return result.get("pois", [])
                except Exception as e:
                    logger.error(f"[GaodeCollection] Search city {city_name} page {page_num} failed: {e}")
                return []

            async def search_city_all_pages(city_name: str) -> List[Dict]:
                """搜索单个城市所有页面，每页即时存储"""
                city_pois = []
                for p in range(1, max_pages + 1):
                    pois = await search_city_page(keywords, city_name, p)
                    if not pois:
                        break
                    # 每页搜索完成后即时存储
                    await save_merchants(conn, pois, task_id)
                    city_pois.extend(pois)
                    await asyncio.sleep(0.5)
                return city_pois

            async def search_all_cities_concurrent(cities: List[str]) -> int:
                """并发搜索多个城市，每页即时存储"""
                semaphore = asyncio.Semaphore(max_concurrent_cities)

                async def search_with_semaphore(city_name: str) -> int:
                    async with semaphore:
                        pois = await search_city_all_pages(city_name)
                        return len(pois)

                tasks = [search_with_semaphore(city_name) for city_name in cities]
                results = await asyncio.gather(*tasks)
                return sum(results)

            # 检查任务是否仍在运行中
            if not await is_task_running(conn, task_id):
                return

            try:
                if search_type == "around" and longitude and latitude:
                    # 周边搜索
                    location = f"{longitude},{latitude}"
                    result = await gaode_service.search_around(
                        location=location,
                        keywords=keywords,
                        types=types,
                        radius=radius,
                        offset=page_size,
                        page=page,
                        extensions="base"
                    )

                    if result.get("status") != "1":
                        logger.warning(f"[GaodeCollection] API returned status: {result.get('status')}")
                        return

                    pois = result.get("pois", [])
                    if pois:
                        saved = await save_merchants(conn, pois, task_id)
                        total_collected += saved

                    # 更新进度
                    total = int(result.get("count", 0))
                    progress = 100
                    await conn.execute(
                        '''UPDATE "GaodeCollectionTask" SET progress = $1, total_merchants = $2, collected_merchants = $3, updated_at = NOW() WHERE id = $4''',
                        progress, total, total_collected, task_id
                    )

                elif not city and not citylimit:
                    # 全国模式: 先获取城市建议，再并发搜索
                    logger.info(f"[GaodeCollection] 全国模式: 先获取城市建议")
                    suggestion_result = await gaode_service.search_place_text(
                        keywords=keywords if keywords else None,
                        types=types,
                        citylimit=False,
                        offset=1,
                        page=1,
                        extensions="base"
                    )

                    # 解析城市建议
                    suggested_cities = []
                    suggestion_data = suggestion_result.get("suggestion", {})
                    if suggestion_data and suggestion_data.get("cities"):
                        for city_info in suggestion_data["cities"]:
                            if isinstance(city_info, dict) and city_info.get("name"):
                                suggested_cities.append(city_info["name"])
                        # 去重
                        suggested_cities = list(dict.fromkeys(suggested_cities))

                    logger.info(f"[GaodeCollection] 获取到 {len(suggested_cities)} 个城市建议: {suggested_cities[:10]}...")

                    if not suggested_cities:
                        logger.warning(f"[GaodeCollection] 未获取到城市建议，任务结束")
                        return

                    # 并发搜索所有城市（每页即时存储）
                    total_collected = await search_all_cities_concurrent(suggested_cities)
                    logger.info(f"[GaodeCollection] 全国模式搜索完成，共获取 {total_collected} 条POI")

                    # 更新进度
                    await conn.execute(
                        '''UPDATE "GaodeCollectionTask" SET progress = 100, total_merchants = $1, collected_merchants = $2, updated_at = NOW() WHERE id = $3''',
                        total_collected, total_collected, task_id
                    )

                else:
                    # 关键词搜索 - 指定城市
                    if not city:
                        logger.warning(f"[GaodeCollection] 关键词搜索必须指定城市，已跳过")
                        return

                    while page <= max_pages:
                        # 检查任务是否仍在运行中
                        if not await is_task_running(conn, task_id):
                            break

                        result = await gaode_service.search_place_text(
                            keywords=keywords if keywords else None,
                            types=types if not keywords else None,
                            city=city,
                            citylimit=citylimit,
                            offset=page_size,
                            page=page,
                            extensions="base"
                        )

                        if result.get("status") != "1":
                            logger.warning(f"[GaodeCollection] API returned status: {result.get('status')}")
                            break

                        pois = result.get("pois", [])
                        if not pois:
                            break

                        # 每页搜索完成后即时存储
                        saved = await save_merchants(conn, pois, task_id)
                        total_collected += saved

                        # 更新进度
                        total = int(result.get("count", 0))
                        progress = min(int((page / max_pages) * 100), 99)
                        await conn.execute(
                            '''UPDATE "GaodeCollectionTask" SET progress = $1, total_merchants = $2, collected_merchants = $3, updated_at = NOW() WHERE id = $4''',
                            progress, total, total_collected, task_id
                        )

                        page += 1
                        await asyncio.sleep(0.5)  # 避免请求过快

                # 更新任务完成状态
                await conn.execute(
                    '''UPDATE "GaodeCollectionTask" SET status = 'COMPLETED', progress = 100, collected_merchants = $1, updated_at = NOW() WHERE id = $2''',
                    total_collected, task_id
                )

                logger.info(f"[GaodeCollection] Task {task_id} completed. Collected {total_collected} merchants")

            except Exception as e:
                logger.error(f"[GaodeCollection] Task {task_id} failed: {e}")
                await conn.execute(
                    '''UPDATE "GaodeCollectionTask" SET status = 'FAILED', error_msg = $1, updated_at = NOW() WHERE id = $2''',
                    str(e), task_id
                )

        except Exception as e:
            logger.error(f"[GaodeCollection] Task {task_id} failed: {e}")
            await conn.execute(
                '''UPDATE "GaodeCollectionTask" SET status = 'FAILED', error_msg = $1, updated_at = NOW() WHERE id = $2''',
                str(e), task_id
            )


def stop_gaode_collection_task(task_id: str):
    """停止采集任务（设置标志位）"""
    # 在实际实现中，可以通过 Redis 或数据库标志位来通知任务停止
    pass


# ============================================
# API Endpoints
# ============================================

@router.post("/tasks", response_model=CollectionTaskResponse)
async def create_collection_task(
    req: CreateCollectionTaskRequest,
    background_tasks: BackgroundTasks,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    创建高德地图商家采集任务

    任务将后台执行，可通过 polling 方式获取进度
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 创建任务记录
    result = await db.fetchrow(
        """
        INSERT INTO "GaodeCollectionTask" (id, keywords, category, city, citylimit, search_type, longitude, latitude, radius, user_id, company_id, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now(), now())
        RETURNING id, keywords, category, city, search_type, status, progress,
                  total_merchants, collected_merchants, error_msg, created_at
        """,
        req.keywords,
        req.category,
        req.city,
        req.citylimit,
        req.search_type,
        req.longitude,
        req.latitude,
        req.radius,
        user_id,
        company_id,
    )

    task = dict(result)

    # 启动后台采集任务
    db_pool = await get_pool()
    background_tasks.add_task(
        run_gaode_collection_task,
        db_pool,
        task["id"],
        req.keywords,
        req.category,
        req.city,
        req.citylimit,
        req.search_type,
        req.longitude,
        req.latitude,
        req.radius,
    )

    return CollectionTaskResponse(**task)


class PaginatedTasksResponse(BaseModel):
    """分页任务列表响应"""
    items: List[CollectionTaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/tasks", response_model=PaginatedTasksResponse)
async def list_collection_tasks(
    page: int = 1,
    page_size: int = 10,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取采集任务列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 构建 WHERE 条件
    where_clause = "WHERE user_id = $1 AND company_id = $2"
    params = [user_id, company_id]
    param_idx = 3

    if status:
        where_clause += f" AND status = ${param_idx}"
        params.append(status)
        param_idx += 1

    # 获取总数
    count_query = f'SELECT COUNT(*) as total FROM "GaodeCollectionTask" {where_clause}'
    total = await db.fetchval(count_query, *params)

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(50, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 获取分页数据
    query = f'''
        SELECT id, keywords, category, city, search_type, status, progress,
               total_merchants, collected_merchants, error_msg, created_at
        FROM "GaodeCollectionTask"
        {where_clause}
        ORDER BY created_at DESC
        LIMIT ${param_idx} OFFSET ${param_idx + 1}
    '''
    params.extend([page_size, offset])

    tasks = await db.fetch(query, *params)
    return PaginatedTasksResponse(
        items=[CollectionTaskResponse(**dict(t)) for t in tasks],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/tasks/{task_id}", response_model=CollectionTaskResponse)
async def get_collection_task(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取指定任务详情
    collected_merchants 为实时统计数据（查 GaodeMerchant 表）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, keywords, category, city, search_type, status, progress,
               total_merchants, error_msg, created_at
        FROM "GaodeCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 实时查询 GaodeMerchant 表获取实际采集数量
    collected_merchants = await db.fetchval(
        'SELECT COUNT(*) FROM "GaodeMerchant" WHERE task_id = $1',
        task_id,
    )

    return CollectionTaskResponse(
        **dict(result),
        collected_merchants=collected_merchants,
    )


@router.get("/tasks/{task_id}/status", response_model=CollectionTaskStatusResponse)
async def get_collection_task_status(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集状态（用于 polling）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, status, progress, total_merchants, collected_merchants, error_msg
        FROM "GaodeCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    return CollectionTaskStatusResponse(**dict(result))


@router.post("/tasks/{task_id}/stop")
async def stop_collection(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    停止采集任务
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    result = await db.fetchrow(
        """
        SELECT id, status FROM "GaodeCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    if result["status"] in ["COMPLETED", "FAILED", "STOPPED"]:
        raise HTTPException(status_code=400, detail="任务已结束，无法停止")

    # 更新状态
    stop_gaode_collection_task(task_id)

    await db.execute(
        """
        UPDATE "GaodeCollectionTask"
        SET status = 'STOPPED', updated_at = NOW()
        WHERE id = $1
        """,
        task_id,
    )

    return {"message": "任务已停止"}


@router.delete("/tasks/{task_id}")
async def delete_collection_task(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    删除采集任务及其关联数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    result = await db.fetchrow(
        """
        SELECT id FROM "GaodeCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 删除关联数据
    await db.execute('DELETE FROM "GaodeMerchant" WHERE task_id = $1', task_id)
    await db.execute('DELETE FROM "GaodeCollectionTask" WHERE id = $1', task_id)

    return {"message": "任务已删除"}


# ============================================
# 数据查询接口
# ============================================

@router.get("/tasks/{task_id}/merchants", response_model=PaginatedMerchantsResponse)
async def get_collected_merchants(
    task_id: str,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的商家列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id FROM "GaodeCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 获取总数
    total = await db.fetchval(
        'SELECT COUNT(*) FROM "GaodeMerchant" WHERE task_id = $1',
        task_id,
    )

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    merchants = await db.fetch(
        """
        SELECT id, name, location, longitude, latitude, address, type, typecode,
               phone, cityname, adname, pname, distance, business_area, tag,
               phone as contact_phone, NULL as contact_wechat, NULL as contact_email,
               '高德地图' as platform, task_id, collected_at
        FROM "GaodeMerchant"
        WHERE task_id = $1
        ORDER BY collected_at DESC
        LIMIT $2 OFFSET $3
        """,
        task_id,
        page_size,
        offset,
    )

    items = []
    for m in merchants:
        row = dict(m)
        items.append(MerchantDetailResponse(**row))

    return PaginatedMerchantsResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/latest-task-with-results")
async def get_latest_task_with_results(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取最新一个有采集结果的任务及其数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 查找最新一个有采集结果的任务
    task = await db.fetchrow(
        """
        SELECT id, keywords, category, city, search_type, status, progress,
               total_merchants, collected_merchants, error_msg, created_at
        FROM "GaodeCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND (status = 'COMPLETED' OR collected_merchants > 0)
        ORDER BY created_at DESC
        LIMIT 1
        """,
        user_id,
        company_id,
    )

    if not task:
        return {"task": None, "summary": {"total_merchants": 0}}

    task_id = task["id"]

    # 获取商家总数
    total_merchants = await db.fetchval(
        'SELECT COUNT(*) FROM "GaodeMerchant" WHERE task_id = $1',
        task_id,
    )

    return {
        "task": CollectionTaskResponse(**dict(task)),
        "summary": {
            "total_merchants": total_merchants,
        },
    }


@router.get("/stats", response_model=CollectionStatsResponse)
async def get_collection_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取顶部统计卡片数据

    - total_tasks: 该公司下所有采集任务数
    - total_merchants: 去重后的商家数量
    - new_collected_today: 今日新增采集商家数
    - pending_count: 待处理任务数（RUNNING + PENDING）
    - trends: 各项指标相比昨日的变化量
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 1. 总任务数
    total_tasks = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "GaodeCollectionTask"
        WHERE user_id = $1 AND company_id = $2
        ''',
        user_id,
        company_id,
    )

    # 2. 去重后的商家数
    total_merchants = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT m.id)
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
        ''',
        user_id,
        company_id,
    )

    # 3. 今日新增采集商家数
    new_collected_today = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND m.collected_at >= CURRENT_DATE
        ''',
        user_id,
        company_id,
    )

    # 4. 待处理任务数（RUNNING + PENDING）
    pending_count = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "GaodeCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND status IN ('RUNNING', 'PENDING')
        ''',
        user_id,
        company_id,
    )

    # 5. 高意向商家数（有联系方式的商家数量）
    high_intent_count = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT m.id)
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND (m.contact_phone IS NOT NULL OR m.contact_wechat IS NOT NULL OR m.contact_email IS NOT NULL)
        ''',
        user_id,
        company_id,
    )

    # ===== 趋势计算（与昨日相比） =====

    # 昨日任务数
    yesterday_tasks = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "GaodeCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND created_at >= CURRENT_DATE - INTERVAL '1 day'
          AND created_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    tasks_trend = total_tasks - yesterday_tasks

    # 昨日商家数
    yesterday_merchants = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT m.id)
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND m.collected_at >= CURRENT_DATE - INTERVAL '1 day'
          AND m.collected_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    merchants_trend = total_merchants - yesterday_merchants

    # 昨日新增
    yesterday_new = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND m.collected_at >= CURRENT_DATE - INTERVAL '1 day'
          AND m.collected_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    new_trend = new_collected_today - yesterday_new

    # 昨日待处理
    yesterday_pending = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "GaodeCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND status IN ('RUNNING', 'PENDING')
          AND created_at >= CURRENT_DATE - INTERVAL '1 day'
          AND created_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    pending_trend = pending_count - yesterday_pending

    return CollectionStatsResponse(
        total_tasks=total_tasks or 0,
        total_merchants=total_merchants or 0,
        new_collected_today=new_collected_today or 0,
        pending_count=pending_count or 0,
        high_intent_count=high_intent_count or 0,
        tasks_trend=tasks_trend or 0,
        merchants_trend=merchants_trend or 0,
        new_trend=new_trend or 0,
        pending_trend=pending_trend or 0,
    )


@router.get("/tasks/{task_id}/data")
async def get_collection_data(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的完整数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id, keywords, category, city, status, progress, total_merchants,
               collected_merchants, error_msg, created_at
        FROM "GaodeCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 获取商家列表
    merchants = await db.fetch(
        """
        SELECT id, name, location, longitude, latitude, address, type, typecode,
               phone, cityname, adname, pname, distance, business_area, tag, collected_at
        FROM "GaodeMerchant"
        WHERE task_id = $1
        ORDER BY collected_at DESC
        """,
        task_id,
    )

    return {
        "task": dict(task),
        "merchants": [dict(m) for m in merchants],
        "summary": {
            "total_merchants": len(merchants),
        },
    }


# ============================================
# 采集结果筛选与导出
# ============================================

class MerchantFilterRequest(BaseModel):
    """商家筛选请求模型"""
    task_id: Optional[str] = None  # 任务ID筛选
    keyword: Optional[str] = None  # 关键词筛选
    category: Optional[str] = None  # 分类筛选
    city: Optional[str] = None  # 城市筛选
    start_date: Optional[str] = None  # 开始时间 YYYY-MM-DD
    end_date: Optional[str] = None  # 结束时间 YYYY-MM-DD
    page: int = 1
    page_size: int = 20


class MerchantResultItem(BaseModel):
    """商家结果条目"""
    id: str
    name: Optional[str]
    location: Optional[str]
    longitude: Optional[str] = None
    latitude: Optional[str] = None
    address: Optional[str]
    type: Optional[str]
    typecode: Optional[str]
    phone: Optional[str]
    cityname: Optional[str]
    adname: Optional[str]
    pname: Optional[str]
    business_area: Optional[str] = None
    tag: Optional[str] = None
    task_id: Optional[str] = None
    collected_at: Optional[datetime] = None


class PaginatedMerchantResultsResponse(BaseModel):
    """分页商家筛选结果响应"""
    items: List[MerchantResultItem]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/merchants/filter", response_model=PaginatedMerchantResultsResponse)
async def filter_merchants(
    task_id: Optional[str] = None,
    keyword: Optional[str] = None,
    category: Optional[str] = None,
    city: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    筛选商家列表

    - task_id: 按任务ID筛选
    - keyword: 关键词筛选（搜索商家名称、地址）
    - category: 分类筛选
    - city: 城市筛选
    - start_date: 开始日期 YYYY-MM-DD
    - end_date: 结束日期 YYYY-MM-DD
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 构建 WHERE 条件
    where_clauses = ['t.user_id = $1', 't.company_id = $2']
    params: List[Any] = [user_id, company_id]
    param_idx = 3

    if task_id:
        where_clauses.append(f"m.task_id = ${param_idx}")
        params.append(task_id)
        param_idx += 1

    # 关键词过滤
    if keyword:
        where_clauses.append(f"(m.name ILIKE ${param_idx} OR m.address ILIKE ${param_idx} OR m.type ILIKE ${param_idx})")
        params.append(f"%{keyword}%")
        param_idx += 1

    # 分类过滤
    if category and category != "全部":
        where_clauses.append(f"t.category = ${param_idx}")
        params.append(category)
        param_idx += 1

    # 城市过滤
    if city:
        where_clauses.append(f"m.cityname = ${param_idx}")
        params.append(city)
        param_idx += 1

    # 日期过滤
    if start_date:
        where_clauses.append(f"m.collected_at >= ${param_idx}")
        params.append(datetime.strptime(start_date, "%Y-%m-%d").date())
        param_idx += 1
    if end_date:
        where_clauses.append(f"m.collected_at < (${param_idx}::date + INTERVAL '1 day')")
        params.append(datetime.strptime(end_date, "%Y-%m-%d").date())
        param_idx += 1

    where_clause = " AND ".join(where_clauses)

    # 获取总数
    count_query = f'''
        SELECT COUNT(DISTINCT m.id)
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE {where_clause}
    '''
    total = await db.fetchval(count_query, *params)

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 获取分页数据
    query = f'''
        SELECT DISTINCT ON (m.id)
            m.id, m.name, m.location, m.longitude, m.latitude, m.address,
            m.type, m.typecode, m.phone, m.cityname, m.adname, m.pname,
            m.business_area, m.tag, m.task_id, m.collected_at
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE {where_clause}
        ORDER BY m.id, m.collected_at DESC
        LIMIT ${param_idx} OFFSET ${param_idx + 1}
    '''
    params.extend([page_size, offset])

    merchants = await db.fetch(query, *params)

    return PaginatedMerchantResultsResponse(
        items=[MerchantResultItem(**dict(m)) for m in merchants],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/merchants/export")
async def export_merchants(
    task_id: Optional[str] = None,
    keyword: Optional[str] = None,
    category: Optional[str] = None,
    city: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    导出商家数据为CSV文件

    - task_id: 按任务ID筛选
    - keyword: 关键词筛选
    - category: 分类筛选
    - city: 城市筛选
    - start_date: 开始日期
    - end_date: 结束日期
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 构建 WHERE 条件
    where_clauses = ['t.user_id = $1', 't.company_id = $2']
    params: List[Any] = [user_id, company_id]
    param_idx = 3

    if task_id:
        where_clauses.append(f"m.task_id = ${param_idx}")
        params.append(task_id)
        param_idx += 1

    if keyword:
        where_clauses.append(f"(m.name ILIKE ${param_idx} OR m.address ILIKE ${param_idx})")
        params.append(f"%{keyword}%")
        param_idx += 1

    if category and category != "全部":
        where_clauses.append(f"t.category = ${param_idx}")
        params.append(category)
        param_idx += 1

    if city:
        where_clauses.append(f"m.cityname = ${param_idx}")
        params.append(city)
        param_idx += 1

    if start_date:
        where_clauses.append(f"m.collected_at >= ${param_idx}")
        params.append(datetime.strptime(start_date, "%Y-%m-%d").date())
        param_idx += 1
    if end_date:
        where_clauses.append(f"m.collected_at < (${param_idx}::date + INTERVAL '1 day')")
        params.append(datetime.strptime(end_date, "%Y-%m-%d").date())
        param_idx += 1

    where_clause = " AND ".join(where_clauses)

    # 构建CSV内容
    output = io.StringIO()
    writer = csv.writer(output)

    # 写入表头
    writer.writerow([
        "商家ID", "商家名称", "经纬度", "地址", "类型", "类型编码",
        "电话", "省份", "城市", "区域", "商圈", "标签",
        "任务ID", "采集时间"
    ])

    # 查询数据
    query = f'''
        SELECT DISTINCT ON (m.id)
            m.id, m.name, m.location, m.address, m.type, m.typecode,
            m.phone, m.pname, m.cityname, m.adname, m.business_area,
            m.tag, m.task_id, m.collected_at
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE {where_clause}
        ORDER BY m.id, m.collected_at DESC
    '''
    rows = await db.fetch(query, *params)

    for r in rows:
        writer.writerow([
            r["id"],
            r["name"],
            r["location"],
            r["address"],
            r["type"],
            r["typecode"],
            r["phone"],
            r["pname"],
            r["cityname"],
            r["adname"],
            r["business_area"],
            r["tag"],
            r["task_id"],
            r["collected_at"]
        ])

    # 生成CSV文件
    output.seek(0)
    csv_content = output.getvalue()
    output.close()

    # 生成文件名
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    filename = f"地图商家采集结果_{timestamp}.csv"

    return Response(
        content=csv_content.encode("utf-8-sig"),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"
        }
    )


@router.get("/all-merchants", response_model=PaginatedMerchantResultsResponse)
async def get_all_merchants(
    page: int = 1,
    page_size: int = 20,
    keyword: Optional[str] = None,
    category: Optional[str] = None,
    city: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取当前用户所有采集的商家列表（分页、筛选）

    这是商家列表的主接口，支持：
    - 分页
    - 关键词搜索（商家名称、地址）
    - 分类筛选
    - 城市筛选
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 构建 WHERE 条件
    where_clauses = ['t.user_id = $1', 't.company_id = $2']
    params: List[Any] = [user_id, company_id]
    param_idx = 3

    if keyword:
        where_clauses.append(f"(m.name ILIKE ${param_idx} OR m.address ILIKE ${param_idx})")
        params.append(f"%{keyword}%")
        param_idx += 1

    if category and category != "全部":
        where_clauses.append(f"t.category = ${param_idx}")
        params.append(category)
        param_idx += 1

    if city:
        where_clauses.append(f"m.cityname = ${param_idx}")
        params.append(city)
        param_idx += 1

    where_clause = " AND ".join(where_clauses)

    # 获取总数
    count_query = f'''
        SELECT COUNT(DISTINCT m.id)
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE {where_clause}
    '''
    total = await db.fetchval(count_query, *params)

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 获取分页数据
    query = f'''
        SELECT DISTINCT ON (m.id)
            m.id, m.name, m.location, m.longitude, m.latitude, m.address,
            m.type, m.typecode, m.phone, m.cityname, m.adname, m.pname,
            m.business_area, m.tag, m.task_id, m.collected_at
        FROM "GaodeMerchant" m
        INNER JOIN "GaodeCollectionTask" t ON t.id = m.task_id
        WHERE {where_clause}
        ORDER BY m.id, m.collected_at DESC
        LIMIT ${param_idx} OFFSET ${param_idx + 1}
    '''
    params.extend([page_size, offset])

    merchants = await db.fetch(query, *params)

    return PaginatedMerchantResultsResponse(
        items=[MerchantResultItem(**dict(m)) for m in merchants],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )