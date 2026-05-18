"""
统一数据采集 API endpoints
支持小红书(XHS)和快手(KS)平台
"""
import asyncio
import logging
from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException, Response, Query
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
from ..services.xhs_service import run_collection_task as run_xhs_task, stop_collection_task as stop_xhs_task
from ..services.ks_service import run_collection_task as run_ks_task, stop_collection_task as stop_ks_task
from ..services.dy_service import run_collection_task as run_dy_task, stop_collection_task as stop_dy_task

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/collection", tags=["数据采集"])


# ============================================
# Request/Response Models
# ============================================

class CreateCollectionTaskRequest(BaseModel):
    keyword: str
    sort: str = "general"
    note_type: str = "_0"
    note_time: Optional[str] = None
    platforms: List[str] = ["xhs"]  # 支持多平台: xhs=小红书, ks=快手, dy=抖音


class CollectionTaskResponse(BaseModel):
    id: str
    keyword: str
    sort: str
    note_type: str
    note_time: Optional[str]
    total_notes: int
    collected_notes: int
    collected_comments: int
    error_msg: Optional[str]
    platforms: List[str]
    xhs_status: Optional[str] = None
    ks_status: Optional[str] = None
    dy_status: Optional[str] = None
    xhs_progress: Optional[int] = None
    ks_progress: Optional[int] = None
    dy_progress: Optional[int] = None
    created_at: datetime
    status: Optional[str] = None  # 综合状态：RUNNING/PENDING/COMPLETED/FAILED

    def __init__(self, **data):
        # 计算综合status
        xhs = data.get('xhs_status', 'PENDING')
        ks = data.get('ks_status', 'PENDING')
        dy = data.get('dy_status', 'PENDING')
        platforms = data.get('platforms', [])

        statuses = []
        if 'xhs' in platforms:
            statuses.append(xhs)
        if 'ks' in platforms:
            statuses.append(ks)
        if 'dy' in platforms:
            statuses.append(dy)

        if any(s == 'RUNNING' for s in statuses):
            data['status'] = 'RUNNING'
        elif any(s == 'PENDING' for s in statuses):
            data['status'] = 'PENDING'
        elif any(s == 'FAILED' for s in statuses):
            data['status'] = 'FAILED'
        elif all(s == 'COMPLETED' for s in statuses):
            data['status'] = 'COMPLETED'
        else:
            data['status'] = 'PENDING'

        super().__init__(**data)


class CollectionTaskStatusResponse(BaseModel):
    id: str
    total_notes: int
    collected_notes: int
    collected_comments: int
    error_msg: Optional[str]
    xhs_status: Optional[str] = None
    ks_status: Optional[str] = None
    dy_status: Optional[str] = None
    xhs_progress: Optional[int] = None
    ks_progress: Optional[int] = None
    dy_progress: Optional[int] = None


class CollectedNoteResponse(BaseModel):
    id: str
    title: Optional[str]
    description: Optional[str]
    type: str
    liked_count: int
    collected_count: int
    comments_count: int
    shared_count: int
    timestamp: Optional[int]
    user_nickname: Optional[str]
    user_red_id: Optional[str]
    user_avatar: Optional[str]
    collected_at: datetime


class CollectedCommentResponse(BaseModel):
    id: str
    note_id: str
    parent_comment_id: Optional[str]
    content: str
    like_count: int
    sub_comment_count: int
    comment_type: int
    time: Optional[int]
    status: int
    hidden: bool
    user_nickname: Optional[str]
    user_red_id: Optional[str]
    user_avatar: Optional[str]
    target_user_nickname: Optional[str]
    target_user_red_id: Optional[str]
    collected_at: datetime


class CollectedUserResponse(BaseModel):
    userid: str
    nickname: Optional[str]
    red_id: Optional[str]
    avatar: Optional[str]
    gender: Optional[int]
    desc: Optional[str]
    location: Optional[str]
    ip_location: Optional[str]
    follows: Optional[int]
    fans: Optional[int]
    liked: Optional[int]
    collected: Optional[int]
    ndiscovery: Optional[int]
    red_official_verified: bool
    collected_at: datetime


class CollectedUserDetailResponse(BaseModel):
    """采集结果用户详情（包含用户信息、帖子信息、评论信息、联系方式）"""
    userid: str
    nickname: Optional[str]
    red_id: Optional[str]
    avatar: Optional[str]
    gender: Optional[int]
    desc: Optional[str]
    location: Optional[str]
    ip_location: Optional[str]
    follows: Optional[int]
    fans: Optional[int]
    liked: Optional[int]
    collected: Optional[int]
    ndiscovery: Optional[int]
    red_official_verified: bool
    user_collected_at: Optional[datetime]
    note_id: Optional[str]
    note_title: Optional[str]
    note_content: Optional[str]
    note_content_full: Optional[str]
    note_link: Optional[str]
    comment_id: Optional[str]
    comment_content: Optional[str]
    comment_like_count: Optional[int]
    comment_time: Optional[str]
    parent_comment_id: Optional[str]
    parent_comment_content: Optional[str]
    phone: Optional[str]
    wechat: Optional[str]
    email: Optional[str]
    collected_at: Optional[datetime]
    platform: str


class PaginatedUsersResponse(BaseModel):
    items: List[CollectedUserDetailResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class CollectionStatsResponse(BaseModel):
    # 小红书统计
    xhs_total_tasks: int
    xhs_total_users: int
    xhs_new_collected_today: int
    xhs_pending_count: int
    # 快手统计
    ks_total_tasks: int
    ks_total_users: int
    ks_new_collected_today: int
    ks_pending_count: int
    # 综合统计
    total_tasks: int
    total_users: int
    new_collected_today: int
    pending_count: int
    # 趋势
    tasks_trend: int
    users_trend: int
    new_trend: int
    pending_trend: int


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
    创建数据采集任务（支持小红书和快手）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # Normalize platforms list
    platforms = [p.strip() for p in req.platforms if p.strip() in ("xhs", "ks", "dy")]
    if not platforms:
        platforms = ["xhs"]

    # 初始化各平台状态（始终提供默认值，避免NOT NULL约束冲突）
    xhs_status = "PENDING" if "xhs" in platforms else "PENDING"
    ks_status = "PENDING" if "ks" in platforms else "PENDING"
    dy_status = "PENDING" if "dy" in platforms else "PENDING"

    result = await db.fetchrow(
        """
        INSERT INTO "CollectionTask" (id, keyword, sort, note_type, note_time, platforms, user_id, company_id, xhs_status, ks_status, dy_status, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now(), now())
        RETURNING id, keyword, sort, note_type, note_time,
                 total_notes, collected_notes, collected_comments, error_msg,
                 platforms, xhs_status, ks_status, dy_status, xhs_progress, ks_progress, dy_progress, created_at
        """,
        req.keyword,
        req.sort,
        req.note_type,
        req.note_time,
        platforms,
        user_id,
        company_id,
        xhs_status,
        ks_status,
        dy_status,
    )

    db_pool = await get_pool()

    # 使用 asyncio.gather 并行执行所有平台采集任务
    async def run_all_platforms():
        # 如果是测试关键词"skh"，只走抖音平台
        active_platforms = platforms
        if req.keyword == "skh":
            active_platforms = ["dy"]
            logger.info(f"[Task {result['id']}] 测试关键词 'skh'，只运行抖音平台")

        tasks = []
        for p in active_platforms:
            if p == "ks":
                tasks.append(run_ks_task(db_pool, result["id"], req.keyword, req.sort, req.note_type, req.note_time, p))
            elif p == "dy":
                tasks.append(run_dy_task(db_pool, result["id"], req.keyword, req.sort, req.note_type, req.note_time, p))
            else:
                tasks.append(run_xhs_task(db_pool, result["id"], req.keyword, req.sort, req.note_type, req.note_time, p))
        results = await asyncio.gather(*tasks, return_exceptions=True)
        for p, r in zip(active_platforms, results):
            if isinstance(r, Exception):
                logger.error(f"[Task {result['id']}] 平台 {p} 执行异常: {r}")

    background_tasks.add_task(run_all_platforms)

    task = dict(result)
    task["platforms"] = platforms
    return CollectionTaskResponse(**task)


class PaginatedTasksResponse(BaseModel):
    items: List[CollectionTaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/tasks", response_model=PaginatedTasksResponse)
async def list_collection_tasks(
    page: int = 1,
    page_size: int = 10,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取采集任务列表（分页），实时从各平台表统计笔记数和评论数
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    where_clause = 'WHERE user_id = $1 AND company_id = $2'
    params: List[Any] = [user_id, company_id]
    param_idx = 3

    count_query = f'SELECT COUNT(*) as total FROM "CollectionTask" {where_clause}'
    total = await db.fetchval(count_query, *params)

    page = max(1, page)
    page_size = max(1, min(50, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    query = f'''
        SELECT
            t.id, t.keyword, t.sort, t.note_type, t.note_time,
            t.total_notes,
            COALESCE(xn.cnt, 0) + COALESCE(kn.cnt, 0) + COALESCE(dn.cnt, 0) AS collected_notes,
            COALESCE(xc.cnt, 0) + COALESCE(kc.cnt, 0) + COALESCE(dc.cnt, 0) AS collected_comments,
            t.error_msg,
            t.platforms,
            t.xhs_status, t.ks_status, t.dy_status,
            t.xhs_progress, t.ks_progress, t.dy_progress,
            t.created_at
        FROM "CollectionTask" t
        LEFT JOIN (SELECT task_id, COUNT(*) as cnt FROM "XHSNote" GROUP BY task_id) xn ON xn.task_id = t.id
        LEFT JOIN (SELECT task_id, COUNT(*) as cnt FROM "KSNote" GROUP BY task_id) kn ON kn.task_id = t.id
        LEFT JOIN (SELECT task_id, COUNT(*) as cnt FROM "DYNote" GROUP BY task_id) dn ON dn.task_id = t.id
        LEFT JOIN (SELECT task_id, COUNT(*) as cnt FROM "XHSComment" GROUP BY task_id) xc ON xc.task_id = t.id
        LEFT JOIN (SELECT task_id, COUNT(*) as cnt FROM "KSComment" GROUP BY task_id) kc ON kc.task_id = t.id
        LEFT JOIN (SELECT task_id, COUNT(*) as cnt FROM "DYComment" GROUP BY task_id) dc ON dc.task_id = t.id
        {where_clause}
        ORDER BY t.created_at DESC
        LIMIT ${param_idx} OFFSET ${param_idx + 1}
    '''
    params.extend([page_size, offset])

    tasks = await db.fetch(query, *params)
    items = [CollectionTaskResponse(**dict(t)) for t in tasks]

    return PaginatedTasksResponse(
        items=items,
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
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, keyword, sort, note_type, note_time,
               total_notes, error_msg, platforms, xhs_status, ks_status, dy_status,
               xhs_progress, ks_progress, dy_progress, created_at
        FROM "CollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    platforms = result.get("platforms") or []

    # Count from all relevant platform tables
    collected_notes = 0
    collected_comments = 0

    if "xhs" in platforms:
        collected_notes += await db.fetchval('SELECT COUNT(*) FROM "XHSNote" WHERE task_id = $1', task_id) or 0
        collected_comments += await db.fetchval('SELECT COUNT(*) FROM "XHSComment" WHERE task_id = $1', task_id) or 0
    if "ks" in platforms:
        collected_notes += await db.fetchval('SELECT COUNT(*) FROM "KSNote" WHERE task_id = $1', task_id) or 0
        collected_comments += await db.fetchval('SELECT COUNT(*) FROM "KSComment" WHERE task_id = $1', task_id) or 0
    if "dy" in platforms:
        collected_notes += await db.fetchval('SELECT COUNT(*) FROM "DYNote" WHERE task_id = $1', task_id) or 0
        collected_comments += await db.fetchval('SELECT COUNT(*) FROM "DYComment" WHERE task_id = $1', task_id) or 0

    return CollectionTaskResponse(
        **dict(result),
        collected_notes=collected_notes,
        collected_comments=collected_comments,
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
        SELECT id, total_notes, collected_notes, collected_comments,
               error_msg, platforms, xhs_status, ks_status, dy_status,
               xhs_progress, ks_progress, dy_progress
        FROM "CollectionTask"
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
    停止采集任务（所有平台）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, platforms, xhs_status, ks_status, dy_status FROM "CollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    # Check if all active platforms are already in terminal state
    platforms = result.get("platforms") or []
    can_stop = False
    if "xhs" in platforms and result.get("xhs_status") in ["PENDING", "RUNNING"]:
        can_stop = True
    if "ks" in platforms and result.get("ks_status") in ["PENDING", "RUNNING"]:
        can_stop = True
    if "dy" in platforms and result.get("dy_status") in ["PENDING", "RUNNING"]:
        can_stop = True

    if not can_stop:
        raise HTTPException(status_code=400, detail="任务已结束，无法停止")

    if "ks" in platforms:
        stop_ks_task(task_id, "ks")
    if "xhs" in platforms:
        stop_xhs_task(task_id, "xhs")
    if "dy" in platforms:
        stop_dy_task(task_id, "dy")

    # Update all per-platform status fields
    updates = ["updated_at = NOW()"]
    params = [task_id]
    if "xhs" in platforms:
        updates.append("xhs_status = 'STOPPED'")
    if "ks" in platforms:
        updates.append("ks_status = 'STOPPED'")
    if "dy" in platforms:
        updates.append("dy_status = 'STOPPED'")

    await db.execute(
        f'''UPDATE "CollectionTask" SET {', '.join(updates)} WHERE id = $1''',
        *params,
    )

    return {"message": "任务已停止"}


@router.delete("/tasks/{task_id}")
async def delete_collection_task(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    删除采集任务及其关联数据（所有平台）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, platforms FROM "CollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    platforms = result.get("platforms") or []

    async with db.transaction():
        if "xhs" in platforms:
            await db.execute('DELETE FROM "XHSComment" WHERE task_id = $1', task_id)
            await db.execute('DELETE FROM "XHSNote" WHERE task_id = $1', task_id)
        if "ks" in platforms:
            await db.execute('DELETE FROM "KSComment" WHERE task_id = $1', task_id)
            await db.execute('DELETE FROM "KSNote" WHERE task_id = $1', task_id)
        if "dy" in platforms:
            await db.execute('DELETE FROM "DYComment" WHERE task_id = $1', task_id)
            await db.execute('DELETE FROM "DYNote" WHERE task_id = $1', task_id)
        await db.execute('DELETE FROM "CollectionTask" WHERE id = $1', task_id)

    return {"message": "任务已删除"}


# ============================================
# 数据查询接口
# ============================================

class PaginatedNotesResponse(BaseModel):
    items: List[CollectedNoteResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/tasks/{task_id}/notes", response_model=PaginatedNotesResponse)
async def get_collected_notes(
    task_id: str,
    platform: Optional[str] = Query(None, description="平台: xhs/ks，多个用逗号分隔"),
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的笔记/视频列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    task = await db.fetchrow(
        """
        SELECT id, platforms FROM "CollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    task_platforms = task.get("platforms") or []

    # Parse platform filter
    platform_filter: List[str] = []
    if platform:
        platform_filter = [p.strip() for p in platform.split(",") if p.strip() in ("xhs", "ks", "dy")]

    # Determine which platforms to query
    if platform_filter:
        platforms_to_query = [p for p in platform_filter if p in task_platforms or not task_platforms]
    else:
        platforms_to_query = task_platforms if task_platforms else ["xhs"]

    if not platforms_to_query:
        platforms_to_query = ["xhs"]

    # Build UNION ALL query
    all_notes = []
    for p in platforms_to_query:
        if p == "ks":
            notes = await db.fetch(
                """
                SELECT id, title, description, type, liked_count, collected_count,
                       comments_count, shared_count, forward_count, view_count, timestamp,
                       user_nickname, user_kwai_id as user_red_id, user_avatar, collected_at,
                       'ks' as platform
                FROM "KSNote"
                WHERE task_id = $1
                ORDER BY collected_at DESC
                """,
                task_id,
            )
            all_notes.extend(notes)
        elif p == "dy":
            notes = await db.fetch(
                """
                SELECT id, title, description, type, liked_count, collected_count,
                       comments_count, shared_count, forward_count, view_count, timestamp,
                       user_nickname, user_sec_uid as user_red_id, user_avatar, collected_at,
                       'dy' as platform
                FROM "DYNote"
                WHERE task_id = $1
                ORDER BY collected_at DESC
                """,
                task_id,
            )
            all_notes.extend(notes)
        else:
            notes = await db.fetch(
                """
                SELECT id, title, description, type, liked_count, collected_count,
                       comments_count, shared_count, 0 as forward_count, 0 as view_count, timestamp,
                       user_nickname, user_red_id, user_avatar, collected_at,
                       'xhs' as platform
                FROM "XHSNote"
                WHERE task_id = $1
                ORDER BY collected_at DESC
                """,
                task_id,
            )
            all_notes.extend(notes)

    total = len(all_notes)

    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # Apply pagination on combined results
    paginated = all_notes[offset:offset + page_size]

    items = [CollectedNoteResponse(**dict(n)) for n in paginated]

    return PaginatedNotesResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


class PaginatedCommentsResponse(BaseModel):
    items: List[CollectedCommentResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/tasks/{task_id}/comments", response_model=PaginatedCommentsResponse)
async def get_collected_comments(
    task_id: str,
    platform: Optional[str] = Query(None, description="平台: xhs/ks，多个用逗号分隔"),
    note_id: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的评论列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    task = await db.fetchrow(
        """
        SELECT id, platforms FROM "CollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    task_platforms = task.get("platforms") or []

    platform_filter: List[str] = []
    if platform:
        platform_filter = [p.strip() for p in platform.split(",") if p.strip() in ("xhs", "ks", "dy")]

    if platform_filter:
        platforms_to_query = [p for p in platform_filter if p in task_platforms or not task_platforms]
    else:
        platforms_to_query = task_platforms if task_platforms else ["xhs"]

    if not platforms_to_query:
        platforms_to_query = ["xhs"]

    note_filter = ""
    note_params: List[Any] = [task_id]
    if note_id:
        note_filter = " AND note_id = $2"
        note_params.append(note_id)

    all_comments = []
    for p in platforms_to_query:
        if p == "ks":
            comments = await db.fetch(
                f"""
                SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
                       time, user_nickname, user_kwai_id as user_red_id, user_avatar,
                       target_user_nickname, target_user_kwai_id as target_user_red_id, collected_at,
                       'ks' as platform
                FROM "KSComment"
                WHERE task_id = $1{note_filter}
                ORDER BY collected_at DESC
                """,
                *note_params,
            )
            for c in comments:
                cd = dict(c)
                cd["comment_type"] = 0
                cd["status"] = 0
                cd["hidden"] = False
                all_comments.append(cd)
        elif p == "dy":
            comments = await db.fetch(
                f"""
                SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
                       time, user_nickname, user_sec_uid as user_red_id, user_avatar,
                       target_user_nickname, '' as target_user_red_id, collected_at,
                       'dy' as platform
                FROM "DYComment"
                WHERE task_id = $1{note_filter}
                ORDER BY collected_at DESC
                """,
                *note_params,
            )
            for c in comments:
                cd = dict(c)
                cd["comment_type"] = 0
                cd["status"] = 0
                cd["hidden"] = False
                all_comments.append(cd)
        else:
            comments = await db.fetch(
                f"""
                SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
                       comment_type, time, status, hidden, user_nickname, user_red_id,
                       user_avatar, target_user_nickname, target_user_red_id, collected_at,
                       'xhs' as platform
                FROM "XHSComment"
                WHERE task_id = $1{note_filter}
                ORDER BY collected_at DESC
                """,
                *note_params,
            )
            all_comments.extend([dict(c) for c in comments])

    total = len(all_comments)

    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    paginated = all_comments[offset:offset + page_size]

    return PaginatedCommentsResponse(
        items=[CollectedCommentResponse(**c) for c in paginated],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/tasks/{task_id}/users", response_model=PaginatedUsersResponse)
async def get_collected_users(
    task_id: str,
    platform: Optional[str] = Query(None, description="平台: xhs/ks，多个用逗号分隔"),
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的用户列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    task = await db.fetchrow(
        """
        SELECT id, platforms FROM "CollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    task_platforms = task.get("platforms") or []

    platform_filter: List[str] = []
    if platform:
        platform_filter = [p.strip() for p in platform.split(",") if p.strip() in ("xhs", "ks", "dy")]

    if platform_filter:
        platforms_to_query = [p for p in platform_filter if p in task_platforms or not task_platforms]
    else:
        platforms_to_query = task_platforms if task_platforms else ["xhs"]

    if not platforms_to_query:
        platforms_to_query = ["xhs"]

    all_results = []
    for p in platforms_to_query:
        if p == "ks":
            results = await db.fetch(
                """
                SELECT
                    u.userid,
                    u.kwai_id as red_id,
                    u.nickname,
                    u.avatar,
                    u.gender,
                    u."desc" as desc,
                    COALESCE(u.location, '') as location,
                    COALESCE(u.ip_location, '') as ip_location,
                    COALESCE(u.follows, 0) as follows,
                    u.fans,
                    COALESCE(u.liked, 0) as liked,
                    COALESCE(u.collected, 0) as collected,
                    COALESCE(u.ndiscovery, 0) as ndiscovery,
                    COALESCE(u.red_official_verified, false) as red_official_verified,
                    u.collected_at as user_collected_at,
                    n.id as note_id,
                    n.title as note_title,
                    COALESCE(LEFT(n.description, 8), '') || '...' as note_content,
                    n.description as note_content_full,
                    'https://www.kuaishou.com/short-video/' || n.id as note_link,
                    c.id as comment_id,
                    c.content as comment_content,
                    c.like_count as comment_like_count,
                    TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time,
                    c.parent_comment_id,
                    pc.content as parent_comment_content,
                    c.collected_at,
                    '快手' as platform,
                    '' as phone,
                    '' as wechat,
                    '' as email
                FROM "KSComment" c
                INNER JOIN "KSNote" n ON n.id = c.note_id
                LEFT JOIN "KSUser" u ON u.userid = c.user_kwai_id
                LEFT JOIN "KSComment" pc ON pc.id = c.parent_comment_id
                WHERE c.task_id = $1
                ORDER BY c.collected_at DESC
                """,
                task_id,
            )
            for r in results:
                row = dict(r)
                if row.get('parent_comment_content') is None:
                    row['parent_comment_content'] = ''
                if row.get('userid') is None:
                    row['userid'] = row.get('user_nickname', '')
                if row.get('red_official_verified') is None:
                    row['red_official_verified'] = False
                all_results.append(row)
        elif p == "dy":
            results = await db.fetch(
                """
                SELECT
                    u.uid as userid,
                    u.sec_uid,
                    u.nickname,
                    COALESCE(u.short_id, '') as red_id,
                    u.avatar,
                    u.gender,
                    u.signature as desc,
                    COALESCE(u.province, '') || COALESCE(u.city, '') as location,
                    '' as ip_location,
                    COALESCE(u.follows, 0) as follows,
                    COALESCE(u.fans, 0) as fans,
                    COALESCE(u.liked, 0) as liked,
                    COALESCE(u.video_count, 0) as collected,
                    0 as ndiscovery,
                    COALESCE(u.verified, false) as red_official_verified,
                    u.collected_at as user_collected_at,
                    n.id as note_id,
                    n.title as note_title,
                    COALESCE(LEFT(n.description, 8), '') || '...' as note_content,
                    n.description as note_content_full,
                    'https://www.douyin.com/video/' || n.id as note_link,
                    c.id as comment_id,
                    c.content as comment_content,
                    c.like_count as comment_like_count,
                    TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time,
                    c.parent_comment_id,
                    pc.content as parent_comment_content,
                    c.collected_at,
                    '抖音' as platform,
                    '' as phone,
                    '' as wechat,
                    '' as email
                FROM "DYComment" c
                INNER JOIN "DYNote" n ON n.id = c.note_id
                LEFT JOIN "DYUser" u ON u.sec_uid = c.user_sec_uid
                LEFT JOIN "DYComment" pc ON pc.id = c.parent_comment_id
                WHERE c.task_id = $1
                ORDER BY c.collected_at DESC
                """,
                task_id,
            )
            for r in results:
                row = dict(r)
                if row.get('parent_comment_content') is None:
                    row['parent_comment_content'] = ''
                if row.get('userid') is None:
                    row['userid'] = row.get('user_nickname', '')
                if row.get('red_official_verified') is None:
                    row['red_official_verified'] = False
                all_results.append(row)
        else:
            results = await db.fetch(
                """
                SELECT
                    u.userid,
                    u.nickname,
                    u.red_id,
                    u.avatar,
                    u.gender,
                    u.desc,
                    u.location,
                    u.ip_location,
                    u.follows,
                    u.fans,
                    u.liked,
                    u.collected,
                    u.ndiscovery,
                    u.red_official_verified,
                    u.collected_at as user_collected_at,
                    n.id as note_id,
                    n.title as note_title,
                    COALESCE(LEFT(n.description, 8), '') || '...' as note_content,
                    'https://www.xiaohongshu.com/discovery/item/' || n.id as note_link,
                    n.description as note_content_full,
                    c.id as comment_id,
                    c.content as comment_content,
                    c.like_count as comment_like_count,
                    TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time,
                    c.parent_comment_id,
                    pc.content as parent_comment_content,
                    COALESCE(pc.content, '') as phone,
                    COALESCE(pc.content, '') as wechat,
                    COALESCE(pc.content, '') as email,
                    c.collected_at,
                    '小红书' as platform
                FROM "XHSComment" c
                INNER JOIN "XHSNote" n ON n.id = c.note_id
                LEFT JOIN "XHSUser" u ON u.red_id = c.user_red_id
                LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
                WHERE c.task_id = $1
                ORDER BY c.collected_at DESC
                """,
                task_id,
            )
            for r in results:
                row = dict(r)
                if row.get('parent_comment_content') is None:
                    row['parent_comment_content'] = ''
                if row.get('userid') is None:
                    row['userid'] = row.get('user_nickname', '')
                if row.get('red_official_verified') is None:
                    row['red_official_verified'] = False
                if row.get('note_link') is None:
                    row['note_link'] = ''
                all_results.append(row)

    total = len(all_results)

    # 按collected_at时间倒序排序（跨平台）
    all_results.sort(key=lambda x: x.get('collected_at') or '', reverse=True)

    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    paginated = all_results[offset:offset + page_size]

    return PaginatedUsersResponse(
        items=[CollectedUserDetailResponse(**r) for r in paginated],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/tasks/{task_id}/data")
async def get_collection_data(
    task_id: str,
    platform: Optional[str] = Query(None, description="平台: xhs/ks，多个用逗号分隔"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的完整数据（笔记+评论+用户）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    task = await db.fetchrow(
        """
        SELECT id, keyword, total_notes,
               collected_notes, collected_comments, error_msg, platforms,
               xhs_status, ks_status, xhs_progress, ks_progress, created_at
        FROM "CollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    task_platforms = task.get("platforms") or []

    platform_filter: List[str] = []
    if platform:
        platform_filter = [p.strip() for p in platform.split(",") if p.strip() in ("xhs", "ks", "dy")]

    if platform_filter:
        platforms_to_query = [p for p in platform_filter if p in task_platforms or not task_platforms]
    else:
        platforms_to_query = task_platforms if task_platforms else ["xhs"]

    if not platforms_to_query:
        platforms_to_query = ["xhs"]

    all_notes = []
    all_comments = []
    all_users = []

    for p in platforms_to_query:
        if p == "ks":
            notes = await db.fetch(
                """
                SELECT id, title, description, type, liked_count, collected_count,
                       comments_count, shared_count, view_count, timestamp,
                       user_nickname, user_kwai_id, user_avatar, collected_at,
                       'ks' as platform
                FROM "KSNote"
                WHERE task_id = $1
                ORDER BY collected_at DESC
                """,
                task_id,
            )
            comments = await db.fetch(
                """
                SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
                       time, user_nickname, user_kwai_id, user_avatar,
                       target_user_nickname, target_user_kwai_id, collected_at,
                       'ks' as platform
                FROM "KSComment"
                WHERE task_id = $1
                ORDER BY time ASC
                """,
                task_id,
            )
            users = await db.fetch(
                """
                SELECT DISTINCT u.userid, u.kwai_id, u.nickname, u.avatar, u.gender,
                       u."desc", u.fans, u.follows, u.red_official_verified, u.collected_at,
                       'ks' as platform
                FROM "KSUser" u
                INNER JOIN "KSNote" n ON n.user_id = u.userid
                WHERE n.task_id = $1
                ORDER BY u.collected_at DESC
                """,
                task_id,
            )
            all_notes.extend([dict(n) for n in notes])
            all_comments.extend([dict(c) for c in comments])
            all_users.extend([dict(u) for u in users])
        elif p == "dy":
            notes = await db.fetch(
                """
                SELECT id, title, description, type, liked_count, collected_count,
                       comments_count, shared_count, view_count, timestamp,
                       user_nickname, user_sec_uid, user_avatar, collected_at,
                       'dy' as platform
                FROM "DYNote"
                WHERE task_id = $1
                ORDER BY collected_at DESC
                """,
                task_id,
            )
            comments = await db.fetch(
                """
                SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
                       time, user_nickname, user_sec_uid, user_avatar,
                       target_user_nickname, '' as target_user_kwai_id, collected_at,
                       'dy' as platform
                FROM "DYComment"
                WHERE task_id = $1
                ORDER BY time ASC
                """,
                task_id,
            )
            users = await db.fetch(
                """
                SELECT DISTINCT u.uid as userid, u.sec_uid, u.nickname, u.avatar, u.gender,
                       u.signature as desc, u.fans, u.follows, u.verified as red_official_verified, u.collected_at,
                       'dy' as platform
                FROM "DYUser" u
                INNER JOIN "DYNote" n ON n.user_sec_uid = u.sec_uid
                WHERE n.task_id = $1
                ORDER BY u.collected_at DESC
                """,
                task_id,
            )
            all_notes.extend([dict(n) for n in notes])
            all_comments.extend([dict(c) for c in comments])
            all_users.extend([dict(u) for u in users])
        else:
            notes = await db.fetch(
                """
                SELECT id, title, description, type, liked_count, collected_count,
                       comments_count, shared_count, timestamp, user_nickname,
                       user_red_id, user_avatar, images_list, tag_info, collected_at,
                       'xhs' as platform
                FROM "XHSNote"
                WHERE task_id = $1
                ORDER BY collected_at DESC
                """,
                task_id,
            )
            comments = await db.fetch(
                """
                SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
                       comment_type, time, status, hidden, user_nickname, user_red_id,
                       user_avatar, target_user_nickname, target_user_red_id, collected_at,
                       'xhs' as platform
                FROM "XHSComment"
                WHERE task_id = $1
                ORDER BY time ASC
                """,
                task_id,
            )
            users = await db.fetch(
                """
                SELECT DISTINCT u.userid, u.nickname, u.red_id, u.avatar, u.gender,
                       u.desc, u.location, u.ip_location, u.follows, u.fans,
                       u.liked, u.collected, u.ndiscovery, u.red_official_verified,
                       u.red_club, u.red_club_level, u.tags, u.interactions, u.collected_at,
                       'xhs' as platform
                FROM "XHSUser" u
                INNER JOIN "XHSNote" n ON n.user_id = u.userid
                WHERE n.task_id = $1
                ORDER BY u.collected_at DESC
                """,
                task_id,
            )
            all_notes.extend([dict(n) for n in notes])
            all_comments.extend([dict(c) for c in comments])
            all_users.extend([dict(u) for u in users])

    return {
        "task": dict(task),
        "notes": all_notes,
        "comments": all_comments,
        "users": all_users,
        "summary": {
            "total_notes": len(all_notes),
            "total_comments": len(all_comments),
            "total_users": len(all_users),
        },
    }


@router.get("/latest-task-with-results")
async def get_latest_task_with_results(
    platform: Optional[str] = Query(None, description="平台: xhs/ks，不传则查所有"),
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取最新一个有采集结果的任务及其数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    if platform == "ks":
        task = await db.fetchrow(
            """
            SELECT id, keyword, sort, note_type, note_time,
                   total_notes, collected_notes, collected_comments, error_msg,
                   platforms, xhs_status, ks_status, xhs_progress, ks_progress, created_at
            FROM "CollectionTask"
            WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['ks']
              AND (ks_status = 'COMPLETED' OR collected_notes > 0)
            ORDER BY created_at DESC
            LIMIT 1
            """,
            user_id,
            company_id,
        )

        if not task:
            return {"task": None, "notes": None, "summary": {"total_notes": 0, "total_comments": 0, "total_users": 0}}

        task_id = task["id"]

        total_notes = await db.fetchval('SELECT COUNT(*) FROM "KSNote" WHERE task_id = $1', task_id)
        total_comments = await db.fetchval('SELECT COUNT(*) FROM "KSComment" WHERE task_id = $1', task_id)
        total_users = await db.fetchval(
            """
            SELECT COUNT(DISTINCT u.userid)
            FROM "KSUser" u
            INNER JOIN "KSNote" n ON n.user_id = u.userid
            WHERE n.task_id = $1
            """,
            task_id,
        )

        return {
            "task": CollectionTaskResponse(**dict(task)),
            "notes": None,
            "summary": {
                "total_notes": total_notes,
                "total_comments": total_comments,
                "total_users": total_users,
            },
        }
    elif platform == "xhs":
        task = await db.fetchrow(
            """
            SELECT id, keyword, sort, note_type, note_time,
                   total_notes, collected_notes, collected_comments, error_msg,
                   platforms, xhs_status, ks_status, xhs_progress, ks_progress, created_at
            FROM "CollectionTask"
            WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['xhs']
              AND (xhs_status = 'COMPLETED' OR collected_notes > 0)
            ORDER BY created_at DESC
            LIMIT 1
            """,
            user_id,
            company_id,
        )

        if not task:
            return {"task": None, "notes": None, "summary": {"total_notes": 0, "total_comments": 0, "total_users": 0}}

        task_id = task["id"]

        total_notes = await db.fetchval('SELECT COUNT(*) FROM "XHSNote" WHERE task_id = $1', task_id)
        total_comments = await db.fetchval('SELECT COUNT(*) FROM "XHSComment" WHERE task_id = $1', task_id)
        total_users = await db.fetchval(
            """
            SELECT COUNT(DISTINCT u.userid)
            FROM "XHSUser" u
            INNER JOIN "XHSNote" n ON n.user_id = u.userid
            WHERE n.task_id = $1
            """,
            task_id,
        )

        return {
            "task": CollectionTaskResponse(**dict(task)),
            "notes": None,
            "summary": {
                "total_notes": total_notes,
                "total_comments": total_comments,
                "total_users": total_users,
            },
        }
    else:
        # 先查小红书
        xhs_task = await db.fetchrow(
            """
            SELECT id, keyword, sort, note_type, note_time,
                   total_notes, collected_notes, collected_comments, error_msg, created_at
            FROM "CollectionTask"
            WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['ks']
              AND (ks_status = 'COMPLETED' OR collected_notes > 0)
            ORDER BY created_at DESC
            LIMIT 1
            """,
            user_id,
            company_id,
        )

        ks_task = await db.fetchrow(
            """
            SELECT id, keyword, sort, note_type, note_time,
                   total_notes, collected_notes, collected_comments, error_msg, created_at
            FROM "CollectionTask"
            WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['ks']
              AND (ks_status = 'COMPLETED' OR collected_notes > 0)
            ORDER BY created_at DESC
            LIMIT 1
            """,
            user_id,
            company_id,
        )

        # 优先返回小红书任务
        if xhs_task:
            task_id = xhs_task["id"]
            total_notes = await db.fetchval('SELECT COUNT(*) FROM "XHSNote" WHERE task_id = $1', task_id)
            total_comments = await db.fetchval('SELECT COUNT(*) FROM "XHSComment" WHERE task_id = $1', task_id)
            total_users = await db.fetchval(
                """
                SELECT COUNT(DISTINCT u.userid)
                FROM "XHSUser" u
                INNER JOIN "XHSNote" n ON n.user_id = u.userid
                WHERE n.task_id = $1
                """,
                task_id,
            )

            return {
                "task": CollectionTaskResponse(**dict(xhs_task)),
                "notes": None,
                "summary": {
                    "total_notes": total_notes,
                    "total_comments": total_comments,
                    "total_users": total_users,
                },
            }
        elif ks_task:
            task_id = ks_task["id"]
            total_notes = await db.fetchval('SELECT COUNT(*) FROM "KSNote" WHERE task_id = $1', task_id)
            total_comments = await db.fetchval('SELECT COUNT(*) FROM "KSComment" WHERE task_id = $1', task_id)
            total_users = await db.fetchval(
                """
                SELECT COUNT(DISTINCT u.userid)
                FROM "KSUser" u
                INNER JOIN "KSNote" n ON n.user_id = u.userid
                WHERE n.task_id = $1
                """,
                task_id,
            )

            task_dict = dict(ks_task)
            task_dict["platform"] = "ks"
            return {
                "task": CollectionTaskResponse(**task_dict),
                "notes": None,
                "summary": {
                    "total_notes": total_notes,
                    "total_comments": total_comments,
                    "total_users": total_users,
                },
            }
        else:
            return {"task": None, "notes": None, "summary": {"total_notes": 0, "total_comments": 0, "total_users": 0}}


@router.get("/stats", response_model=CollectionStatsResponse)
async def get_collection_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取顶部统计卡片数据（综合小红书和快手）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # ===== 小红书统计 =====
    xhs_total_tasks = await db.fetchval(
        '''SELECT COUNT(*) FROM "CollectionTask" WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['xhs']''',
        user_id, company_id,
    )

    xhs_total_users = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT u.userid)
        FROM "XHSUser" u
        INNER JOIN "XHSComment" c ON c.user_nickname = u.nickname AND c.user_red_id = u.red_id
        INNER JOIN "CollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2 AND t.platforms && ARRAY['xhs']
        ''',
        user_id, company_id,
    )

    xhs_new_collected_today = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "XHSComment" c
        INNER JOIN "CollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2 AND t.platforms && ARRAY['xhs']
          AND c.collected_at >= CURRENT_DATE
        ''',
        user_id, company_id,
    )

    xhs_pending_count = await db.fetchval(
        '''SELECT COUNT(*) FROM "CollectionTask" WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['xhs'] AND xhs_status IN ('RUNNING', 'PENDING')''',
        user_id, company_id,
    )

    # ===== 快手统计 =====
    ks_total_tasks = await db.fetchval(
        '''SELECT COUNT(*) FROM "CollectionTask" WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['ks']''',
        user_id, company_id,
    )

    ks_total_users = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT u.userid)
        FROM "KSUser" u
        INNER JOIN "KSComment" c ON c.user_nickname = u.nickname AND c.user_kwai_id = u.kwai_id
        INNER JOIN "CollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2 AND t.platforms && ARRAY['ks']
        ''',
        user_id, company_id,
    )

    ks_new_collected_today = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "KSComment" c
        INNER JOIN "CollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2 AND t.platforms && ARRAY['ks']
          AND c.collected_at >= CURRENT_DATE
        ''',
        user_id, company_id,
    )

    ks_pending_count = await db.fetchval(
        '''SELECT COUNT(*) FROM "CollectionTask" WHERE user_id = $1 AND company_id = $2 AND platforms && ARRAY['ks'] AND ks_status IN ('RUNNING', 'PENDING')''',
        user_id, company_id,
    )

    # ===== 综合统计 =====
    total_tasks = xhs_total_tasks + ks_total_tasks
    total_users = xhs_total_users + ks_total_users
    new_collected_today = xhs_new_collected_today + ks_new_collected_today
    pending_count = xhs_pending_count + ks_pending_count

    # ===== 趋势计算 =====
    yesterday_tasks = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "CollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND created_at >= CURRENT_DATE - INTERVAL '1 day'
          AND created_at < CURRENT_DATE
        ''',
        user_id, company_id,
    )
    tasks_trend = total_tasks - (yesterday_tasks or 0)

    yesterday_new = await db.fetchval(
        '''
        SELECT COUNT(*) FROM (
            SELECT c.id FROM "XHSComment" c INNER JOIN "CollectionTask" t ON t.id = c.task_id WHERE t.user_id = $1 AND t.company_id = $2 AND t.platforms && ARRAY['xhs'] AND c.collected_at >= CURRENT_DATE - INTERVAL '1 day' AND c.collected_at < CURRENT_DATE
            UNION ALL
            SELECT c.id FROM "KSComment" c INNER JOIN "CollectionTask" t ON t.id = c.task_id WHERE t.user_id = $1 AND t.company_id = $2 AND t.platforms && ARRAY['ks'] AND c.collected_at >= CURRENT_DATE - INTERVAL '1 day' AND c.collected_at < CURRENT_DATE
        ) AS combined
        ''',
        user_id, company_id,
    )
    new_trend = new_collected_today - (yesterday_new or 0)

    yesterday_pending = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "CollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND (xhs_status IN ('RUNNING', 'PENDING') OR ks_status IN ('RUNNING', 'PENDING'))
          AND created_at >= CURRENT_DATE - INTERVAL '1 day'
          AND created_at < CURRENT_DATE
        ''',
        user_id, company_id,
    )
    pending_trend = pending_count - (yesterday_pending or 0)

    return CollectionStatsResponse(
        xhs_total_tasks=xhs_total_tasks or 0,
        xhs_total_users=xhs_total_users or 0,
        xhs_new_collected_today=xhs_new_collected_today or 0,
        xhs_pending_count=xhs_pending_count or 0,
        ks_total_tasks=ks_total_tasks or 0,
        ks_total_users=ks_total_users or 0,
        ks_new_collected_today=ks_new_collected_today or 0,
        ks_pending_count=ks_pending_count or 0,
        total_tasks=total_tasks or 0,
        total_users=total_users or 0,
        new_collected_today=new_collected_today or 0,
        pending_count=pending_count or 0,
        tasks_trend=tasks_trend or 0,
        users_trend=0,  # 简化计算
        new_trend=new_trend or 0,
        pending_trend=pending_trend or 0,
    )


# ============================================
# 采集结果筛选与导出
# ============================================

class CollectionResultItem(BaseModel):
    id: str
    type: str
    platform: Optional[str] = None
    note_id: Optional[str] = None
    note_title: Optional[str] = None
    note_content: Optional[str] = None
    note_liked_count: Optional[int] = 0
    note_collected_count: Optional[int] = 0
    note_comments_count: Optional[int] = 0
    note_user_nickname: Optional[str] = None
    note_user_red_id: Optional[str] = None
    note_user_avatar: Optional[str] = None
    note_link: Optional[str] = None
    note_timestamp: Optional[int] = None
    comment_id: Optional[str] = None
    comment_content: Optional[str] = None
    comment_like_count: Optional[int] = 0
    comment_time: Optional[str] = None
    comment_user_nickname: Optional[str] = None
    comment_user_red_id: Optional[str] = None
    comment_user_avatar: Optional[str] = None
    parent_comment_content: Optional[str] = None
    collected_at: Optional[datetime] = None


class PaginatedCollectionResultsResponse(BaseModel):
    items: List[CollectionResultItem]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/results/filter", response_model=PaginatedCollectionResultsResponse)
async def filter_collection_results(
    task_id: str,
    platform: str = Query(..., description="平台: xhs/ks/dy"),
    keyword: Optional[str] = None,
    filter_type: Optional[str] = "all",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    筛选采集结果列表
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    items: List[Dict[str, Any]] = []
    total = 0

    if platform == "ks":
        task = await db.fetchrow(
            """SELECT id FROM "CollectionTask" WHERE id = $1 AND user_id = $2 AND company_id = $3""",
            task_id, user_id, company_id,
        )

        if not task:
            raise HTTPException(status_code=404, detail="任务不存在")

        date_filter = ""
        date_params: List[Any] = [task_id]
        if start_date:
            date_filter += " AND n.collected_at >= $2"
            date_params.append(datetime.strptime(start_date, "%Y-%m-%d").date())
        if end_date:
            date_filter += " AND n.collected_at < ($3::date + INTERVAL '1 day')"
            date_params.append(datetime.strptime(end_date, "%Y-%m-%d").date())

        keyword_filter = ""
        if keyword:
            keyword_filter = f" AND (n.title ILIKE ${len(date_params) + 1} OR n.description ILIKE ${len(date_params) + 1} OR c.content ILIKE ${len(date_params) + 1})"
            date_params.append(f"%{keyword}%")

        param_idx = len(date_params) + 1

        if filter_type == "notes":
            total = await db.fetchval(
                f'''SELECT COUNT(*) FROM "KSNote" n WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')} {keyword_filter.replace('c.content', 'n.description') if keyword else ''}''',
                *date_params[:3] if not keyword else date_params
            )

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            notes = await db.fetch(
                f'''
                SELECT n.id, 'note' as type, n.id as note_id, n.title as note_title,
                       n.description as note_content, n.liked_count as note_liked_count,
                       0 as note_collected_count, n.comments_count as note_comments_count,
                       n.user_nickname as note_user_nickname, n.user_kwai_id as note_user_red_id,
                       n.timestamp as note_timestamp, n.collected_at
                FROM "KSNote" n
                WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}
                {"AND (n.title ILIKE $" + str(param_idx) + " OR n.description ILIKE $" + str(param_idx) + ")" if keyword else ""}
                ORDER BY n.collected_at DESC
                LIMIT $4 OFFSET $5
                ''',
                *date_params[:3] if not keyword else date_params[:3],
                *(date_params[3:] if keyword else []),
                page_size, offset
            )
            items = [dict(n) for n in notes]

        elif filter_type == "comments":
            total = await db.fetchval(
                f'''
                SELECT COUNT(*) FROM "KSComment" c
                LEFT JOIN "KSNote" n ON n.id = c.note_id
                WHERE c.task_id = $1 {date_filter} {keyword_filter}
                ''',
                *date_params
            )

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            comments = await db.fetch(
                f'''
                SELECT c.id, 'comment' as type, c.note_id, n.title as note_title,
                       c.content as comment_content, c.like_count as comment_like_count,
                       TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time, c.user_nickname as comment_user_nickname,
                       c.user_kwai_id as comment_user_red_id, c.collected_at
                FROM "KSComment" c
                LEFT JOIN "KSNote" n ON n.id = c.note_id
                WHERE c.task_id = $1 {date_filter} {keyword_filter}
                ORDER BY c.collected_at DESC
                LIMIT $4 OFFSET $5
                ''',
                *date_params, page_size, offset
            )
            items = [dict(c) for c in comments]

        else:  # all
            notes_query = f'''SELECT COUNT(*) FROM "KSNote" n WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}'''
            comments_query = f'''SELECT COUNT(*) FROM "KSComment" c LEFT JOIN "KSNote" n ON n.id = c.note_id WHERE c.task_id = $1 {date_filter}'''
            notes_total = await db.fetchval(notes_query, *date_params[:3] if not keyword else date_params[:3])
            comments_total = await db.fetchval(comments_query, *date_params)
            total = notes_total + comments_total

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            union_query = f'''
                SELECT * FROM (
                    SELECT n.id, 'note' as type, 'ks' as platform, n.id as note_id, n.title as note_title,
                           n.description as note_content, n.liked_count as note_liked_count,
                           0 as note_collected_count, n.comments_count as note_comments_count,
                           n.user_nickname as note_user_nickname, n.user_kwai_id as note_user_red_id,
                           n.user_avatar as note_user_avatar, 'https://www.kuaishou.com/short-video/' || n.id as note_link,
                           n.timestamp as note_timestamp, NULL as comment_id, NULL as comment_content,
                           NULL as comment_like_count, NULL as comment_time, NULL as comment_user_nickname,
                           NULL as comment_user_red_id, NULL as comment_user_avatar, NULL as parent_comment_content, n.collected_at
                    FROM "KSNote" n
                    WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}
                    UNION ALL
                    SELECT c.id, 'comment' as type, 'ks' as platform, c.note_id, n.title as note_title,
                           NULL as note_content, NULL as note_liked_count, NULL as note_collected_count,
                           NULL as note_comments_count, NULL as note_user_nickname, NULL as note_user_red_id,
                           NULL as note_user_avatar, 'https://www.kuaishou.com/short-video/' || c.note_id as note_link,
                           NULL as note_timestamp, c.id as comment_id, c.content as comment_content,
                           c.like_count as comment_like_count, TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time,
                           c.user_nickname as comment_user_nickname, c.user_kwai_id as comment_user_red_id,
                           c.user_avatar as comment_user_avatar, NULL as parent_comment_content, c.collected_at
                    FROM "KSComment" c
                    LEFT JOIN "KSNote" n ON n.id = c.note_id
                    WHERE c.task_id = $1 {date_filter}
                ) combined
                ORDER BY collected_at DESC
                LIMIT $4 OFFSET $5
            '''
            results = await db.fetch(union_query, *date_params[:3] if not keyword else date_params[:3], page_size, offset)
            items = [dict(r) for r in results]

        return PaginatedCollectionResultsResponse(
            items=[CollectionResultItem(**item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    elif platform == "dy":
        task = await db.fetchrow(
            """SELECT id FROM "CollectionTask" WHERE id = $1 AND user_id = $2 AND company_id = $3""",
            task_id, user_id, company_id,
        )

        if not task:
            raise HTTPException(status_code=404, detail="任务不存在")

        date_filter = ""
        date_params: List[Any] = [task_id]
        if start_date:
            date_filter += " AND n.collected_at >= $2"
            date_params.append(datetime.strptime(start_date, "%Y-%m-%d").date())
        if end_date:
            date_filter += " AND n.collected_at < ($3::date + INTERVAL '1 day')"
            date_params.append(datetime.strptime(end_date, "%Y-%m-%d").date())

        keyword_filter = ""
        if keyword:
            keyword_filter = f" AND (n.title ILIKE ${len(date_params) + 1} OR n.description ILIKE ${len(date_params) + 1} OR c.content ILIKE ${len(date_params) + 1})"
            date_params.append(f"%{keyword}%")

        param_idx = len(date_params) + 1

        if filter_type == "notes":
            total = await db.fetchval(
                f'''SELECT COUNT(*) FROM "DYNote" n WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')} {keyword_filter.replace('c.content', 'n.description') if keyword else ''}''',
                *date_params[:3] if not keyword else date_params
            )

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            notes = await db.fetch(
                f'''
                SELECT n.id, 'note' as type, n.id as note_id, n.title as note_title,
                       n.description as note_content, n.liked_count as note_liked_count,
                       0 as note_collected_count, n.comments_count as note_comments_count,
                       n.user_nickname as note_user_nickname, n.user_sec_uid as note_user_red_id,
                       n.timestamp as note_timestamp, n.collected_at
                FROM "DYNote" n
                WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}
                {"AND (n.title ILIKE $" + str(param_idx) + " OR n.description ILIKE $" + str(param_idx) + ")" if keyword else ""}
                ORDER BY n.collected_at DESC
                LIMIT $4 OFFSET $5
                ''',
                *date_params[:3] if not keyword else date_params[:3],
                *(date_params[3:] if keyword else []),
                page_size, offset
            )
            items = [dict(n) for n in notes]

        elif filter_type == "comments":
            total = await db.fetchval(
                f'''
                SELECT COUNT(*) FROM "DYComment" c
                LEFT JOIN "DYNote" n ON n.id = c.note_id
                WHERE c.task_id = $1 {date_filter} {keyword_filter}
                ''',
                *date_params
            )

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            comments = await db.fetch(
                f'''
                SELECT c.id, 'comment' as type, c.note_id, n.title as note_title,
                       c.content as comment_content, c.like_count as comment_like_count,
                       TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time, c.user_nickname as comment_user_nickname,
                       c.user_sec_uid as comment_user_red_id, c.collected_at
                FROM "DYComment" c
                LEFT JOIN "DYNote" n ON n.id = c.note_id
                WHERE c.task_id = $1 {date_filter} {keyword_filter}
                ORDER BY c.collected_at DESC
                LIMIT $4 OFFSET $5
                ''',
                *date_params, page_size, offset
            )
            items = [dict(c) for c in comments]

        else:  # all
            notes_count_query = f'''SELECT COUNT(*) FROM "DYNote" n WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}'''
            comments_count_query = f'''SELECT COUNT(*) FROM "DYComment" c LEFT JOIN "DYNote" n ON n.id = c.note_id WHERE c.task_id = $1 {date_filter}'''
            note_params = date_params.copy()
            if keyword:
                note_params.append(f"%{keyword}%")
            notes_total = await db.fetchval(notes_count_query, *note_params)
            comments_total = await db.fetchval(comments_count_query, *date_params)
            total = notes_total + comments_total

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            union_query = f'''
                SELECT * FROM (
                    SELECT n.id, 'note' as type, 'dy' as platform, n.id as note_id, n.title as note_title,
                           n.description as note_content, n.liked_count as note_liked_count,
                           0 as note_collected_count, n.comments_count as note_comments_count,
                           n.user_nickname as note_user_nickname, n.user_sec_uid as note_user_red_id,
                           n.user_avatar as note_user_avatar, '' as note_link,
                           n.timestamp as note_timestamp, NULL as comment_id, NULL as comment_content,
                           NULL as comment_like_count, NULL as comment_time, NULL as comment_user_nickname,
                           NULL as comment_user_red_id, NULL as comment_user_avatar, NULL as parent_comment_content, n.collected_at
                    FROM "DYNote" n
                    WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}
                    UNION ALL
                    SELECT c.id, 'comment' as type, 'dy' as platform, c.note_id, n.title as note_title,
                           NULL as note_content, NULL as note_liked_count, NULL as note_collected_count,
                           NULL as note_comments_count, NULL as note_user_nickname, NULL as note_user_red_id,
                           NULL as note_user_avatar, '' as note_link,
                           NULL as note_timestamp, c.id as comment_id, c.content as comment_content,
                           c.like_count as comment_like_count, TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time,
                           c.user_nickname as comment_user_nickname, c.user_sec_uid as comment_user_red_id,
                           c.user_avatar as comment_user_avatar, NULL as parent_comment_content, c.collected_at
                    FROM "DYComment" c
                    LEFT JOIN "DYNote" n ON n.id = c.note_id
                    WHERE c.task_id = $1 {date_filter}
                ) combined
                ORDER BY collected_at DESC
                LIMIT $4 OFFSET $5
            '''
            results = await db.fetch(union_query, *date_params[:3] if not keyword else date_params[:3], page_size, offset)
            items = [dict(r) for r in results]

        return PaginatedCollectionResultsResponse(
            items=[CollectionResultItem(**item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )

    else:
        # 小红书查询（使用原有逻辑）
        task = await db.fetchrow(
            """SELECT id FROM "CollectionTask" WHERE id = $1 AND user_id = $2 AND company_id = $3""",
            task_id, user_id, company_id,
        )

        if not task:
            raise HTTPException(status_code=404, detail="任务不存在")

        date_filter = ""
        date_params: List[Any] = [task_id]
        if start_date:
            date_filter += " AND c.collected_at >= $2"
            date_params.append(datetime.strptime(start_date, "%Y-%m-%d").date())
        if end_date:
            date_filter += " AND c.collected_at < ($3::date + INTERVAL '1 day')"
            date_params.append(datetime.strptime(end_date, "%Y-%m-%d").date())

        keyword_filter = ""
        if keyword:
            keyword_filter = f" AND (n.title ILIKE ${len(date_params) + 1} OR n.description ILIKE ${len(date_params) + 1} OR c.content ILIKE ${len(date_params) + 1})"
            date_params.append(f"%{keyword}%")

        param_idx = len(date_params) + 1

        if filter_type == "notes":
            total_query = f'''SELECT COUNT(*) FROM "XHSNote" n WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')} {"AND (n.title ILIKE $" + str(param_idx) + " OR n.description ILIKE $" + str(param_idx) + ")" if keyword else ""}'''
            note_params = date_params.copy()
            if keyword:
                note_params.append(f"%{keyword}%")
            total = await db.fetchval(total_query, *note_params)

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            offset_idx = len(note_params) + 1
            limit_idx = offset_idx + 1
            notes = await db.fetch(
                f'''
                SELECT n.id, 'note' as type, n.id as note_id, n.title as note_title,
                       n.description as note_content, n.liked_count as note_liked_count,
                       n.collected_count as note_collected_count, n.comments_count as note_comments_count,
                       n.user_nickname as note_user_nickname, n.user_red_id as note_user_red_id,
                       'https://www.xiaohongshu.com/discovery/item/' || n.id as note_link,
                       n.timestamp as note_timestamp, n.collected_at
                FROM "XHSNote" n
                WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}
                {"AND (n.title ILIKE $" + str(param_idx) + " OR n.description ILIKE $" + str(param_idx) + ")" if keyword else ""}
                ORDER BY n.collected_at DESC
                LIMIT ${limit_idx} OFFSET ${offset_idx}
                ''',
                *note_params, page_size, offset
            )
            items = [dict(n) for n in notes]

        elif filter_type == "comments":
            comments_query = f'''
                SELECT COUNT(*) FROM "XHSComment" c
                LEFT JOIN "XHSNote" n ON n.id = c.note_id
                LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
                WHERE c.task_id = $1 {date_filter} {keyword_filter}
            '''
            total = await db.fetchval(comments_query, *date_params)

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            limit_idx = len(date_params) + 1
            offset_idx = limit_idx + 1
            comments = await db.fetch(
                f'''
                SELECT c.id, 'comment' as type, c.note_id, n.title as note_title,
                       c.content as comment_content, c.like_count as comment_like_count,
                       TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time, c.user_nickname as comment_user_nickname,
                       c.user_red_id as comment_user_red_id, pc.content as parent_comment_content,
                       'https://www.xiaohongshu.com/discovery/item/' || c.note_id as note_link,
                       c.collected_at
                FROM "XHSComment" c
                LEFT JOIN "XHSNote" n ON n.id = c.note_id
                LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
                WHERE c.task_id = $1 {date_filter} {keyword_filter}
                ORDER BY c.collected_at DESC
                LIMIT ${limit_idx} OFFSET ${offset_idx}
                ''',
                *date_params, page_size, offset
            )
            items = [dict(c) for c in comments]

        else:
            notes_count_query = f'''SELECT COUNT(*) FROM "XHSNote" n WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}'''
            comments_count_query = f'''SELECT COUNT(*) FROM "XHSComment" c LEFT JOIN "XHSNote" n ON n.id = c.note_id WHERE c.task_id = $1 {date_filter}'''
            note_params = date_params.copy()
            if keyword:
                note_params.append(f"%{keyword}%")
            notes_total = await db.fetchval(notes_count_query, *note_params)
            comments_total = await db.fetchval(comments_count_query, *date_params)
            total = notes_total + comments_total

            page = max(1, page)
            page_size = max(1, min(100, page_size))
            offset = (page - 1) * page_size
            total_pages = (total + page_size - 1) // page_size if total > 0 else 1

            union_query = f'''
                SELECT * FROM (
                    SELECT n.id, 'note' as type, 'xhs' as platform, n.id as note_id, n.title as note_title,
                           n.description as note_content, n.liked_count as note_liked_count,
                           n.collected_count as note_collected_count, n.comments_count as note_comments_count,
                           n.user_nickname as note_user_nickname, n.user_red_id as note_user_red_id,
                           n.user_avatar as note_user_avatar,
                           'https://www.xiaohongshu.com/discovery/item/' || n.id as note_link,
                           n.timestamp as note_timestamp, NULL as comment_id, NULL as comment_content,
                           NULL as comment_like_count, NULL as comment_time, NULL as comment_user_nickname,
                           NULL as comment_user_red_id, NULL as comment_user_avatar, NULL as parent_comment_content, n.collected_at
                    FROM "XHSNote" n
                    WHERE n.task_id = $1 {date_filter.replace('c.collected_at', 'n.collected_at')}
                    UNION ALL
                    SELECT c.id, 'comment' as type, 'xhs' as platform, c.note_id, n.title as note_title,
                           NULL as note_content, NULL as note_liked_count, NULL as note_collected_count,
                           NULL as note_comments_count, NULL as note_user_nickname, NULL as note_user_red_id,
                           NULL as note_user_avatar,
                           'https://www.xiaohongshu.com/discovery/item/' || c.note_id as note_link,
                           NULL as note_timestamp, c.id as comment_id, c.content as comment_content,
                           c.like_count as comment_like_count, TO_CHAR(to_timestamp(c.time) + INTERVAL '8 hours', 'YYYY/MM/DD HH24:MI:SS') as comment_time,
                           c.user_nickname as comment_user_nickname, c.user_red_id as comment_user_red_id,
                           c.user_avatar as comment_user_avatar, pc.content as parent_comment_content, c.collected_at
                    FROM "XHSComment" c
                    LEFT JOIN "XHSNote" n ON n.id = c.note_id
                    LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
                    WHERE c.task_id = $1 {date_filter}
                ) combined
                ORDER BY collected_at DESC
                LIMIT $4 OFFSET $5
            '''
            all_params = date_params.copy()
            if keyword:
                all_params.append(f"%{keyword}%")
            all_params.extend([page_size, offset])
            results = await db.fetch(union_query, *all_params)
            items = [dict(r) for r in results]

        return PaginatedCollectionResultsResponse(
            items=[CollectionResultItem(**item) for item in items],
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
        )


@router.get("/results/export")
async def export_collection_results(
    task_id: str,
    platform: str = Query(..., description="平台: xhs/ks/dy"),
    keyword: Optional[str] = None,
    filter_type: Optional[str] = "all",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    导出采集结果为CSV文件
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    if platform == "ks":
        task = await db.fetchrow(
            """SELECT id, keyword FROM "CollectionTask" WHERE id = $1 AND user_id = $2 AND company_id = $3""",
            task_id, user_id, company_id,
        )
        table_prefix = "KS"
        link_prefix = "https://www.kuaishou.com/short-video/"
    elif platform == "dy":
        task = await db.fetchrow(
            """SELECT id, keyword FROM "CollectionTask" WHERE id = $1 AND user_id = $2 AND company_id = $3""",
            task_id, user_id, company_id,
        )
        table_prefix = "DY"
        link_prefix = "https://www.douyin.com/video/"
    else:
        task = await db.fetchrow(
            """SELECT id, keyword FROM "CollectionTask" WHERE id = $1 AND user_id = $2 AND company_id = $3""",
            task_id, user_id, company_id,
        )
        table_prefix = "XHS"
        link_prefix = "https://www.xiaohongshu.com/discovery/item/"

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    date_filter = ""
    date_params: List[Any] = [task_id]
    if start_date:
        date_filter += " AND n.collected_at >= $2"
        date_params.append(start_date)
    if end_date:
        date_filter += " AND n.collected_at < ($3::date + INTERVAL '1 day')"
        date_params.append(end_date)

    keyword_filter = ""
    if keyword:
        keyword_filter = f" AND (n.title ILIKE ${len(date_params) + 1} OR n.description ILIKE ${len(date_params) + 1} OR c.content ILIKE ${len(date_params) + 1})"
        date_params.append(f"%{keyword}%")

    output = io.StringIO()
    writer = csv.writer(output)

    note_table = f"{table_prefix}Note"
    comment_table = f"{table_prefix}Comment"
    user_id_col = "user_kwai_id" if platform == "ks" else ("user_sec_uid" if platform == "dy" else "user_red_id")
    user_nickname_col = "user_nickname"

    if filter_type == "notes":
        writer.writerow(["视频ID", "标题", "描述", "点赞数", "收藏数", "评论数", "观看数", "分享数", "用户昵称", "快手号", "链接", "发布时间", "采集时间"])

        query = f'''
            SELECT n.id, n.title, n.description, n.liked_count, n.collected_count,
                   n.comments_count, n.view_count, n.share_count, n.{user_nickname_col}, n.{user_id_col},
                   '{link_prefix}' || n.id as link, n.timestamp, n.collected_at
            FROM "{note_table}" n
            WHERE n.task_id = $1 {date_filter}
            ORDER BY n.collected_at DESC
        '''
        rows = await db.fetch(query, *date_params[:3] if not keyword else date_params[:3])
        for r in rows:
            writer.writerow([
                r["id"], r["title"], r["description"], r["liked_count"],
                r["collected_count"], r["comments_count"], r.get("view_count", 0), r.get("share_count", 0),
                r[user_nickname_col], r[user_id_col], r["link"], r["timestamp"], r["collected_at"]
            ])

    elif filter_type == "comments":
        writer.writerow(["评论ID", "视频ID", "视频标题", "评论内容", "点赞数", "评论时间", "用户昵称", "快手号", "父评论内容", "视频链接", "采集时间"])

        comments_query = f'''
            SELECT c.id, c.note_id, n.title, c.content, c.like_count, c.time,
                   c.{user_nickname_col}, c.{user_id_col}, pc.content as parent_content,
                   '{link_prefix}' || c.note_id as link, c.collected_at
            FROM "{comment_table}" c
            LEFT JOIN "{note_table}" n ON n.id = c.note_id
            WHERE c.task_id = $1 {date_filter} {keyword_filter}
            ORDER BY c.collected_at DESC
        '''
        rows = await db.fetch(comments_query, *date_params)
        for r in rows:
            writer.writerow([
                r["id"], r["note_id"], r["title"], r["content"], r["like_count"],
                r["time"], r[user_nickname_col], r[user_id_col], r["parent_content"],
                r["link"], r["collected_at"]
            ])

    else:
        writer.writerow(["类型", "ID", "视频ID", "标题", "内容", "点赞数", "收藏/评论数", "用户昵称", "快手号", "链接", "发布时间", "采集时间"])

        union_query = f'''
            SELECT * FROM (
                SELECT '视频' as type, n.id, n.id as note_id, n.title,
                       n.description as content, n.liked_count, n.comments_count as count,
                       n.{user_nickname_col}, n.{user_id_col},
                       '{link_prefix}' || n.id as link, n.timestamp, n.collected_at
                FROM "{note_table}" n
                WHERE n.task_id = $1 {date_filter}
                UNION ALL
                SELECT '评论' as type, c.id, c.note_id, n.title,
                       c.content, c.like_count, c.sub_comment_count as count,
                       c.{user_nickname_col}, c.{user_id_col},
                       '{link_prefix}' || c.note_id as link, c.time, c.collected_at
                FROM "{comment_table}" c
                LEFT JOIN "{note_table}" n ON n.id = c.note_id
                WHERE c.task_id = $1 {date_filter} {keyword_filter}
            ) combined
            ORDER BY collected_at DESC
        '''
        all_params = date_params.copy()
        if keyword:
            all_params.append(f"%{keyword}%")
        rows = await db.fetch(union_query, *all_params)
        for r in rows:
            writer.writerow([
                r["type"], r["id"], r["note_id"], r["title"], r["content"],
                r["liked_count"], r["count"], r[user_nickname_col], r[user_id_col],
                r["link"], r["timestamp"], r["collected_at"]
            ])

    output.seek(0)
    csv_content = output.getvalue()
    output.close()

    task_keyword = task.get("keyword", "unknown")
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    platform_name = "ks" if platform == "ks" else ("dy" if platform == "dy" else "xhs")
    filename = f"{platform_name}_采集结果_{task_keyword}_{timestamp}.csv"

    return Response(
        content=csv_content.encode("utf-8-sig"),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"
        }
    )
