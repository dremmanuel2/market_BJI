"""
小红书数据采集 API endpoints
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
from ..services.xhs_service import run_collection_task, stop_collection_task

router = APIRouter(prefix="/xhs", tags=["小红书数据采集"])


# ============================================
# Request/Response Models
# ============================================

class CreateCollectionTaskRequest(BaseModel):
    keyword: str
    sort: str = "general"  # general/popularity_descending/time_descending/comment_descending/collect_descending
    note_type: str = "_0"  # _0=全部, _1=视频, _2=图文
    note_time: Optional[str] = None  # Within one day/Within a week/Within half a year


class CollectionTaskResponse(BaseModel):
    id: str
    keyword: str
    sort: str
    note_type: str
    note_time: Optional[str]
    status: str
    progress: int
    total_notes: int
    collected_notes: int
    collected_comments: int
    error_msg: Optional[str]
    created_at: datetime


class CollectionTaskStatusResponse(BaseModel):
    id: str
    status: str
    progress: int
    total_notes: int
    collected_notes: int
    collected_comments: int
    error_msg: Optional[str]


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
    # 用户信息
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

    # 帖子信息
    note_id: Optional[str]
    note_title: Optional[str]
    note_content: Optional[str]
    note_content_full: Optional[str]  # 完整帖子内容，用于鼠标悬停显示
    note_link: Optional[str]

    # 评论信息
    comment_id: Optional[str]
    comment_content: Optional[str]
    comment_like_count: Optional[int]
    comment_time: Optional[int]
    parent_comment_id: Optional[str]
    parent_comment_content: Optional[str]

    # 联系方式（待提取，暂用空字符串）
    phone: Optional[str]
    wechat: Optional[str]
    email: Optional[str]

    # 采集时间
    collected_at: Optional[datetime]

    # 来源平台
    platform: str = "小红书"


class PaginatedUsersResponse(BaseModel):
    items: List[CollectedUserDetailResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class CollectionStatsResponse(BaseModel):
    total_tasks: int           # 采集任务总数
    total_users: int           # 采集用户数（去重后的小红书账户数量）
    new_collected_today: int   # 今日新增采集（评论数）
    pending_count: int          # 待处理数量（采集中+等待中的任务数）
    tasks_trend: int           # 任务数趋势（相比昨日）
    users_trend: int           # 用户数趋势（相比昨日）
    new_trend: int             # 新增趋势（相比昨日）
    pending_trend: int          # 待处理趋势（相比昨日）


# ============================================
# API Endpoints
# ============================================

@router.post("/collection-tasks", response_model=CollectionTaskResponse)
async def create_collection_task(
    req: CreateCollectionTaskRequest,
    background_tasks: BackgroundTasks,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    创建小红书数据采集任务

    任务将后台执行，可通过 polling 方式获取进度
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # API token 从 .env 配置中读取（JUSTONE_TOKEN）

    # 创建任务记录
    result = await db.fetchrow(
        """
        INSERT INTO "XHSCollectionTask" (id, keyword, sort, note_type, note_time, user_id, company_id, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, now(), now())
        RETURNING id, keyword, sort, note_type, note_time, status, progress,
                  total_notes, collected_notes, collected_comments, error_msg, created_at
        """,
        req.keyword,
        req.sort,
        req.note_type,
        req.note_time,
        user_id,
        company_id,
    )

    task = dict(result)

    # 启动后台采集任务（token从.env配置读取）
    db_pool = await get_pool()
    background_tasks.add_task(
        run_collection_task,
        db_pool,
        task["id"],
        req.keyword,
        req.sort,
        req.note_type,
        req.note_time,
    )

    return CollectionTaskResponse(**task)


class PaginatedTasksResponse(BaseModel):
    items: List[CollectionTaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/collection-tasks", response_model=PaginatedTasksResponse)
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
    count_query = f'SELECT COUNT(*) as total FROM "XHSCollectionTask" {where_clause}'
    total = await db.fetchval(count_query, *params)

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(50, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 获取分页数据
    query = f'''
        SELECT id, keyword, sort, note_type, note_time, status, progress,
               total_notes, collected_notes, collected_comments, error_msg, created_at
        FROM "XHSCollectionTask"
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


@router.get("/collection-tasks/{task_id}", response_model=CollectionTaskResponse)
async def get_collection_task(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取指定任务详情
    collected_notes 和 collected_comments 为实时统计数据（查 XHSNote / XHSComment 表）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, keyword, sort, note_type, note_time, status, progress,
               total_notes, error_msg, created_at
        FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 实时查询 XHSNote / XHSComment 表获取实际采集数量
    collected_notes = await db.fetchval(
        'SELECT COUNT(*) FROM "XHSNote" WHERE task_id = $1',
        task_id,
    )
    collected_comments = await db.fetchval(
        'SELECT COUNT(*) FROM "XHSComment" WHERE task_id = $1',
        task_id,
    )

    return CollectionTaskResponse(
        **dict(result),
        collected_notes=collected_notes,
        collected_comments=collected_comments,
    )


@router.get("/collection-tasks/{task_id}/status", response_model=CollectionTaskStatusResponse)
async def get_collection_task_status(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集状态（用于 polling）

    返回当前进度、已采集数量等信息
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, status, progress, total_notes, collected_notes, collected_comments, error_msg
        FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    return CollectionTaskStatusResponse(**dict(result))


@router.post("/collection-tasks/{task_id}/stop")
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
        SELECT id, status FROM "XHSCollectionTask"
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
    stop_collection_task(task_id)

    await db.execute(
        """
        UPDATE "XHSCollectionTask"
        SET status = 'STOPPED', updated_at = NOW()
        WHERE id = $1
        """,
        task_id,
    )

    return {"message": "任务已停止"}


@router.delete("/collection-tasks/{task_id}")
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
        SELECT id FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 删除关联数据
    await db.execute('DELETE FROM "XHSComment" WHERE task_id = $1', task_id)
    await db.execute('DELETE FROM "XHSNote" WHERE task_id = $1', task_id)
    await db.execute('DELETE FROM "XHSCollectionTask" WHERE id = $1', task_id)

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


@router.get("/collection-tasks/{task_id}/notes", response_model=PaginatedNotesResponse)
async def get_collected_notes(
    task_id: str,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的笔记列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id FROM "XHSCollectionTask"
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
        'SELECT COUNT(*) FROM "XHSNote" WHERE task_id = $1',
        task_id,
    )

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    notes = await db.fetch(
        """
        SELECT id, title, description, type, liked_count, collected_count,
               comments_count, shared_count, timestamp, user_nickname,
               user_red_id, user_avatar, collected_at
        FROM "XHSNote"
        WHERE task_id = $1
        ORDER BY collected_at DESC
        LIMIT $2 OFFSET $3
        """,
        task_id,
        page_size,
        offset,
    )

    return PaginatedNotesResponse(
        items=[CollectedNoteResponse(**dict(n)) for n in notes],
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


@router.get("/collection-tasks/{task_id}/comments", response_model=PaginatedCommentsResponse)
async def get_collected_comments(
    task_id: str,
    note_id: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的评论列表（分页）

    如果指定 note_id，则只返回该笔记的评论
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 构建查询
    where_clause = "WHERE task_id = $1"
    params: List[Any] = [task_id]

    if note_id:
        where_clause += " AND note_id = $2"
        params.append(note_id)

    # 获取总数
    count_query = f'SELECT COUNT(*) FROM "XHSComment" {where_clause}'
    total = await db.fetchval(count_query, *params)

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 构建带分页的查询
    limit_offset = len(params) + 1
    query = f'''
        SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
               comment_type, time, status, hidden, user_nickname, user_red_id,
               user_avatar, target_user_nickname, target_user_red_id, collected_at
        FROM "XHSComment"
        {where_clause}
        ORDER BY collected_at DESC
        LIMIT ${limit_offset} OFFSET ${limit_offset + 1}
    '''
    params.extend([page_size, offset])

    comments = await db.fetch(query, *params)
    return PaginatedCommentsResponse(
        items=[CollectedCommentResponse(**dict(c)) for c in comments],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/collection-tasks/{task_id}/users", response_model=PaginatedUsersResponse)
async def get_collected_users(
    task_id: str,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的用户列表（分页）

    返回包含用户信息、帖子信息、评论信息、联系方式的完整采集结果
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 获取总数（按评论用户去重）
    total = await db.fetchval(
        """
        SELECT COUNT(*) FROM (
            SELECT DISTINCT c.user_nickname, c.user_red_id
            FROM "XHSComment" c
            WHERE c.task_id = $1
        ) AS sub
        """,
        task_id,
    )

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 查询采集结果：用户 + 帖子 + 评论 + 父级评论
    results = await db.fetch(
        """
        SELECT
            -- 用户信息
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
            -- 帖子信息
            n.id as note_id,
            n.title as note_title,
            COALESCE(LEFT(n.description, 8), '') || '...' as note_content,
            'https://www.xiaohongshu.com/discovery/item/' || n.id as note_link,
            n.description as note_content_full,
            -- 评论信息
            c.id as comment_id,
            c.content as comment_content,
            c.like_count as comment_like_count,
            c.time as comment_time,
            c.parent_comment_id,
            pc.content as parent_comment_content,
            -- 联系方式（改为显示父级评论内容）
            COALESCE(pc.content, '') as phone,
            COALESCE(pc.content, '') as wechat,
            COALESCE(pc.content, '') as email,
            -- 采集时间
            c.collected_at,
            -- 来源平台
            '小红书' as platform
        FROM "XHSComment" c
        INNER JOIN "XHSNote" n ON n.id = c.note_id
        LEFT JOIN "XHSUser" u ON u.red_id = c.user_red_id
        LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
        WHERE c.task_id = $1
        ORDER BY c.collected_at DESC
        LIMIT $2 OFFSET $3
        """,
        task_id,
        page_size,
        offset,
    )

    # 转换结果
    items = []
    for r in results:
        row = dict(r)
        # 处理父级评论为空的情况，返回空字符串
        if row.get('parent_comment_content') is None:
            row['parent_comment_content'] = ''
        # 处理用户信息为空的情况
        if row.get('userid') is None:
            row['userid'] = row.get('user_nickname', '')
        if row.get('red_official_verified') is None:
            row['red_official_verified'] = False
        # 处理帖子内容为空的情况
        if row.get('note_link') is None:
            row['note_link'] = ''
        items.append(CollectedUserDetailResponse(**row))

    return PaginatedUsersResponse(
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

    按创建时间倒序找到第一个有采集结果的任務（COMPLETED状态或collected_notes > 0）
    返回任务信息及最新的采集笔记分页数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 查找最新一个有采集结果的任务
    task = await db.fetchrow(
        """
        SELECT id, keyword, sort, note_type, note_time, status, progress,
               total_notes, collected_notes, collected_comments, error_msg, created_at
        FROM "XHSCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND (status = 'COMPLETED' OR collected_notes > 0)
        ORDER BY created_at DESC
        LIMIT 1
        """,
        user_id,
        company_id,
    )

    if not task:
        return {"task": None, "notes": None, "summary": {"total_notes": 0, "total_comments": 0, "total_users": 0}}

    task_id = task["id"]

    # 获取笔记总数
    total_notes = await db.fetchval('SELECT COUNT(*) FROM "XHSNote" WHERE task_id = $1', task_id)
    total_comments = await db.fetchval('SELECT COUNT(*) FROM "XHSComment" WHERE task_id = $1', task_id)

    # 获取用户总数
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
        "notes": None,  # 前端按需加载
        "summary": {
            "total_notes": total_notes,
            "total_comments": total_comments,
            "total_users": total_users,
        },
    }


@router.get("/collection-stats", response_model=CollectionStatsResponse)
async def get_collection_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取顶部统计卡片数据

    - total_tasks: 该公司下所有采集任务数
    - total_users: 去重后的小红书账户数量（通过评论表关联用户）
    - new_collected_today: 今日新增采集的评论数
    - pending_count: 待处理任务数（RUNNING + PENDING）
    - trends: 各项指标相比昨日的变化量
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 1. 总任务数
    total_tasks = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "XHSCollectionTask"
        WHERE user_id = $1 AND company_id = $2
        ''',
        user_id,
        company_id,
    )

    # 2. 去重后的用户数（通过 XHSComment 表获取评论用户，再通过 XHSUser 获取去重用户）
    # 关联 XHSComment 和 XHSUser 表获取唯一用户
    total_users = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT u.userid)
        FROM "XHSUser" u
        INNER JOIN "XHSComment" c ON c.user_nickname = u.nickname AND c.user_red_id = u.red_id
        INNER JOIN "XHSCollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
        ''',
        user_id,
        company_id,
    )

    # 3. 今日新增采集（评论数，采集时间在今天）
    new_collected_today = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "XHSComment" c
        INNER JOIN "XHSCollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND c.collected_at >= CURRENT_DATE
        ''',
        user_id,
        company_id,
    )

    # 4. 待处理任务数（RUNNING + PENDING）
    pending_count = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "XHSCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND status IN ('RUNNING', 'PENDING')
        ''',
        user_id,
        company_id,
    )

    # ===== 趋势计算（与昨日相比） =====

    # 昨日任务数
    yesterday_tasks = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "XHSCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND created_at >= CURRENT_DATE - INTERVAL '1 day'
          AND created_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    tasks_trend = total_tasks - yesterday_tasks

    # 昨日用户数（基于 created_at 在昨日的 XHSUser）
    yesterday_users = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT u.userid)
        FROM "XHSUser" u
        INNER JOIN "XHSComment" c ON c.user_nickname = u.nickname AND c.user_red_id = u.red_id
        INNER JOIN "XHSCollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND u.collected_at >= CURRENT_DATE - INTERVAL '1 day'
          AND u.collected_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    users_trend = total_users - yesterday_users

    # 昨日新增采集
    yesterday_new = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "XHSComment" c
        INNER JOIN "XHSCollectionTask" t ON t.id = c.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND c.collected_at >= CURRENT_DATE - INTERVAL '1 day'
          AND c.collected_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    new_trend = new_collected_today - yesterday_new

    # 昨日待处理（当时 RUNNING/PENDING 的任务，今天可能已变化，故用昨日新建的 RUNNING/PENDING 任务估算）
    yesterday_pending = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "XHSCollectionTask"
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
        total_users=total_users or 0,
        new_collected_today=new_collected_today or 0,
        pending_count=pending_count or 0,
        tasks_trend=tasks_trend or 0,
        users_trend=users_trend or 0,
        new_trend=new_trend or 0,
        pending_trend=pending_trend or 0,
    )


@router.get("/collection-tasks/{task_id}/data")
async def get_collection_data(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的完整数据（笔记+评论+用户）

    一次性返回所有采集的数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id, keyword, status, progress, total_notes,
               collected_notes, collected_comments, error_msg, created_at
        FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 获取笔记
    notes = await db.fetch(
        """
        SELECT id, title, description, type, liked_count, collected_count,
               comments_count, shared_count, timestamp, user_nickname,
               user_red_id, user_avatar, images_list, tag_info, collected_at
        FROM "XHSNote"
        WHERE task_id = $1
        ORDER BY collected_at DESC
        """,
        task_id,
    )

    # 获取评论
    comments = await db.fetch(
        """
        SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
               comment_type, time, status, hidden, user_nickname, user_red_id,
               user_avatar, target_user_nickname, target_user_red_id, collected_at
        FROM "XHSComment"
        WHERE task_id = $1
        ORDER BY time ASC
        """,
        task_id,
    )

    # 获取用户
    users = await db.fetch(
        """
        SELECT DISTINCT u.userid, u.nickname, u.red_id, u.avatar, u.gender,
               u.desc, u.location, u.ip_location, u.follows, u.fans,
               u.liked, u.collected, u.ndiscovery, u.red_official_verified,
               u.red_club, u.red_club_level, u.tags, u.interactions, u.collected_at
        FROM "XHSUser" u
        INNER JOIN "XHSNote" n ON n.user_id = u.userid
        WHERE n.task_id = $1
        ORDER BY u.collected_at DESC
        """,
        task_id,
    )

    return {
        "task": dict(task),
        "notes": [dict(n) for n in notes],
        "comments": [dict(c) for c in comments],
        "users": [dict(u) for u in users],
        "summary": {
            "total_notes": len(notes),
            "total_comments": len(comments),
            "total_users": len(users),
        },
    }


# ============================================
# 采集结果筛选与导出
# ============================================

class CollectionResultFilterRequest(BaseModel):
    """筛选请求模型"""
    task_id: str
    keyword: Optional[str] = None  # 关键词筛选
    filter_type: Optional[str] = "all"  # all/notes/comments  帖子/评论/两者
    start_date: Optional[str] = None  # 开始时间 YYYY-MM-DD
    end_date: Optional[str] = None  # 结束时间 YYYY-MM-DD
    page: int = 1
    page_size: int = 20


class CollectionResultItem(BaseModel):
    """采集结果条目"""
    id: str
    type: str  # note/comment
    # 笔记字段
    note_id: Optional[str] = None
    note_title: Optional[str] = None
    note_content: Optional[str] = None
    note_liked_count: Optional[int] = 0
    note_collected_count: Optional[int] = 0
    note_comments_count: Optional[int] = 0
    note_user_nickname: Optional[str] = None
    note_user_red_id: Optional[str] = None
    note_link: Optional[str] = None
    note_timestamp: Optional[int] = None
    # 评论字段
    comment_id: Optional[str] = None
    comment_content: Optional[str] = None
    comment_like_count: Optional[int] = 0
    comment_time: Optional[int] = None
    comment_user_nickname: Optional[str] = None
    comment_user_red_id: Optional[str] = None
    parent_comment_content: Optional[str] = None
    # 通用字段
    collected_at: Optional[datetime] = None


class PaginatedCollectionResultsResponse(BaseModel):
    items: List[CollectionResultItem]
    total: int
    page: int
    page_size: int
    total_pages: int


@router.get("/collection-results/filter", response_model=PaginatedCollectionResultsResponse)
async def filter_collection_results(
    task_id: str,
    keyword: Optional[str] = None,
    filter_type: Optional[str] = "all",  # all/notes/comments
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    筛选采集结果列表

    - keyword: 关键词筛选（搜索笔记标题/描述或评论内容）
    - filter_type: 筛选类型 all=全部 notes=仅帖子 comments=仅评论
    - start_date: 开始日期 YYYY-MM-DD
    - end_date: 结束日期 YYYY-MM-DD
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    items: List[Dict[str, Any]] = []
    total = 0

    # 构建日期过滤条件
    date_filter = ""
    date_params: List[Any] = [task_id]
    if start_date:
        date_filter += " AND c.collected_at >= $2"
        date_params.append(datetime.strptime(start_date, "%Y-%m-%d").date())
    if end_date:
        # 结束日期需要加1天以包含当天
        date_filter += " AND c.collected_at < ($3::date + INTERVAL '1 day')"
        date_params.append(datetime.strptime(end_date, "%Y-%m-%d").date())

    # 关键词过滤条件
    keyword_filter = ""
    if keyword:
        keyword_filter = f" AND (n.title ILIKE ${len(date_params) + 1} OR n.description ILIKE ${len(date_params) + 1} OR c.content ILIKE ${len(date_params) + 1})"
        date_params.append(f"%{keyword}%")

    param_idx = len(date_params) + 1

    # 仅帖子
    if filter_type == "notes":
        # 获取笔记结果
        notes_query = f'''
            SELECT COUNT(*) as total
            FROM "XHSNote" n
            WHERE n.task_id = $1
            {date_filter.replace('c.collected_at', 'n.collected_at')}
            {"AND (n.title ILIKE $" + str(param_idx) + " OR n.description ILIKE $" + str(param_idx) + ")" if keyword else ""}
        '''
        note_params = date_params.copy()
        if keyword:
            note_params.append(f"%{keyword}%")

        total = await db.fetchval(notes_query, *note_params)

        # 分页
        page = max(1, page)
        page_size = max(1, min(100, page_size))
        offset = (page - 1) * page_size
        total_pages = (total + page_size - 1) // page_size if total > 0 else 1

        offset_idx = len(note_params) + 1
        limit_idx = offset_idx + 1

        notes_query = f'''
            SELECT
                n.id,
                'note' as type,
                n.id as note_id,
                n.title as note_title,
                n.description as note_content,
                n.liked_count as note_liked_count,
                n.collected_count as note_collected_count,
                n.comments_count as note_comments_count,
                n.user_nickname as note_user_nickname,
                n.user_red_id as note_user_red_id,
                'https://www.xiaohongshu.com/discovery/item/' || n.id as note_link,
                n.timestamp as note_timestamp,
                n.collected_at
            FROM "XHSNote" n
            WHERE n.task_id = $1
            {date_filter.replace('c.collected_at', 'n.collected_at')}
            {"AND (n.title ILIKE $" + str(param_idx) + " OR n.description ILIKE $" + str(param_idx) + ")" if keyword else ""}
            ORDER BY n.collected_at DESC
            LIMIT ${limit_idx} OFFSET ${offset_idx}
        '''
        note_params.extend([page_size, offset])
        notes = await db.fetch(notes_query, *note_params)
        items = [dict(n) for n in notes]

    # 仅评论
    elif filter_type == "comments":
        comments_query = f'''
            SELECT COUNT(*) as total
            FROM "XHSComment" c
            LEFT JOIN "XHSNote" n ON n.id = c.note_id
            LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
            WHERE c.task_id = $1
            {date_filter}
            {keyword_filter}
        '''
        total = await db.fetchval(comments_query, *date_params)

        page = max(1, page)
        page_size = max(1, min(100, page_size))
        offset = (page - 1) * page_size
        total_pages = (total + page_size - 1) // page_size if total > 0 else 1

        limit_idx = len(date_params) + 1
        offset_idx = limit_idx + 1

        comments_query = f'''
            SELECT
                c.id,
                'comment' as type,
                c.note_id,
                n.title as note_title,
                c.content as comment_content,
                c.like_count as comment_like_count,
                c.time as comment_time,
                c.user_nickname as comment_user_nickname,
                c.user_red_id as comment_user_red_id,
                pc.content as parent_comment_content,
                'https://www.xiaohongshu.com/discovery/item/' || c.note_id as note_link,
                c.collected_at
            FROM "XHSComment" c
            LEFT JOIN "XHSNote" n ON n.id = c.note_id
            LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
            WHERE c.task_id = $1
            {date_filter}
            {keyword_filter}
            ORDER BY c.collected_at DESC
            LIMIT ${limit_idx} OFFSET ${offset_idx}
        '''
        date_params.extend([page_size, offset])
        comments = await db.fetch(comments_query, *date_params)
        items = [dict(c) for c in comments]

    # 全部（帖子+评论）
    else:
        # 分别统计
        notes_count_query = f'''
            SELECT COUNT(*) FROM "XHSNote" n
            WHERE n.task_id = $1
            {date_filter.replace('c.collected_at', 'n.collected_at')}
            {"AND (n.title ILIKE $" + str(param_idx) + " OR n.description ILIKE $" + str(param_idx) + ")" if keyword else ""}
        '''
        note_params = date_params.copy()
        if keyword:
            note_params.append(f"%{keyword}%")
        notes_total = await db.fetchval(notes_count_query, *note_params)

        comments_count_query = f'''
            SELECT COUNT(*) FROM "XHSComment" c
            LEFT JOIN "XHSNote" n ON n.id = c.note_id
            LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
            WHERE c.task_id = $1
            {date_filter}
            {keyword_filter}
        '''
        comments_total = await db.fetchval(comments_count_query, *date_params)
        total = notes_total + comments_total

        page = max(1, page)
        page_size = max(1, min(100, page_size))
        offset = (page - 1) * page_size
        total_pages = (total + page_size - 1) // page_size if total > 0 else 1

        # 合并查询：UNION ALL 帖子和评论
        keyword_param_idx = len(date_params) + 1
        union_query = f'''
            SELECT * FROM (
                SELECT
                    n.id,
                    'note' as type,
                    n.id as note_id,
                    n.title as note_title,
                    n.description as note_content,
                    n.liked_count as note_liked_count,
                    n.collected_count as note_collected_count,
                    n.comments_count as note_comments_count,
                    n.user_nickname as note_user_nickname,
                    n.user_red_id as note_user_red_id,
                    'https://www.xiaohongshu.com/discovery/item/' || n.id as note_link,
                    n.timestamp as note_timestamp,
                    NULL as comment_id,
                    NULL as comment_content,
                    NULL as comment_like_count,
                    NULL as comment_time,
                    NULL as comment_user_nickname,
                    NULL as comment_user_red_id,
                    NULL as parent_comment_content,
                    n.collected_at
                FROM "XHSNote" n
                WHERE n.task_id = $1
                {date_filter.replace('c.collected_at', 'n.collected_at')}
                {"AND (n.title ILIKE $" + str(keyword_param_idx) + " OR n.description ILIKE $" + str(keyword_param_idx) + ")" if keyword else ""}

                UNION ALL

                SELECT
                    c.id,
                    'comment' as type,
                    c.note_id,
                    n.title as note_title,
                    NULL as note_content,
                    NULL as note_liked_count,
                    NULL as note_collected_count,
                    NULL as note_comments_count,
                    NULL as note_user_nickname,
                    NULL as note_user_red_id,
                    'https://www.xiaohongshu.com/discovery/item/' || c.note_id as note_link,
                    NULL as note_timestamp,
                    c.id as comment_id,
                    c.content as comment_content,
                    c.like_count as comment_like_count,
                    c.time as comment_time,
                    c.user_nickname as comment_user_nickname,
                    c.user_red_id as comment_user_red_id,
                    pc.content as parent_comment_content,
                    c.collected_at
                FROM "XHSComment" c
                LEFT JOIN "XHSNote" n ON n.id = c.note_id
                LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
                WHERE c.task_id = $1
                {date_filter}
                {keyword_filter}
            ) combined
            ORDER BY collected_at DESC
            LIMIT ${keyword_param_idx + 1} OFFSET ${keyword_param_idx + 2}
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


@router.get("/collection-results/export")
async def export_collection_results(
    task_id: str,
    keyword: Optional[str] = None,
    filter_type: Optional[str] = "all",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    导出采集结果为CSV文件

    - task_id: 任务ID
    - keyword: 关键词筛选
    - filter_type: 筛选类型 all/notes/comments
    - start_date: 开始日期
    - end_date: 结束日期
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id, keyword FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 构建查询条件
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

    # 构建CSV内容
    output = io.StringIO()
    writer = csv.writer(output)

    # 写入表头
    if filter_type == "notes":
        writer.writerow([
            "帖子ID", "帖子标题", "帖子内容", "点赞数", "收藏数", "评论数",
            "用户昵称", "小红书ID", "帖子链接", "发布时间", "采集时间"
        ])

        query = f'''
            SELECT
                n.id, n.title, n.description, n.liked_count, n.collected_count,
                n.comments_count, n.user_nickname, n.user_red_id,
                'https://www.xiaohongshu.com/discovery/item/' || n.id as note_link,
                n.timestamp, n.collected_at
            FROM "XHSNote" n
            WHERE n.task_id = $1
            {date_filter}
            {"AND (n.title ILIKE $" + str(len(date_params) + 1) + " OR n.description ILIKE $" + str(len(date_params) + 1) + ")" if keyword else ""}
            ORDER BY n.collected_at DESC
        '''
        rows = await db.fetch(query, *date_params)
        for r in rows:
            writer.writerow([
                r["id"], r["title"], r["description"], r["liked_count"],
                r["collected_count"], r["comments_count"], r["user_nickname"],
                r["user_red_id"], r["note_link"], r["timestamp"], r["collected_at"]
            ])

    elif filter_type == "comments":
        writer.writerow([
            "评论ID", "帖子ID", "帖子标题", "评论内容", "点赞数", "评论时间",
            "用户昵称", "小红书ID", "父评论内容", "帖子链接", "采集时间"
        ])

        comments_query = f'''
            SELECT
                c.id, c.note_id, n.title, c.content, c.like_count, c.time,
                c.user_nickname, c.user_red_id, pc.content as parent_content,
                'https://www.xiaohongshu.com/discovery/item/' || c.note_id as note_link,
                c.collected_at
            FROM "XHSComment" c
            LEFT JOIN "XHSNote" n ON n.id = c.note_id
            LEFT JOIN "XHSComment" pc ON pc.id = c.parent_comment_id
            WHERE c.task_id = $1
            {date_filter}
            {keyword_filter}
            ORDER BY c.collected_at DESC
        '''
        rows = await db.fetch(comments_query, *date_params)
        for r in rows:
            writer.writerow([
                r["id"], r["note_id"], r["title"], r["content"], r["like_count"],
                r["time"], r["user_nickname"], r["user_red_id"], r["parent_content"],
                r["note_link"], r["collected_at"]
            ])

    else:  # all
        writer.writerow([
            "类型", "ID", "帖子ID", "帖子标题", "内容", "点赞数", "收藏/评论数",
            "用户昵称", "小红书ID", "链接", "发布时间", "采集时间"
        ])

        keyword_param_idx = len(date_params) + 1
        union_query = f'''
            SELECT * FROM (
                SELECT
                    '帖子' as type,
                    n.id, n.id as note_id, n.title,
                    n.description as content,
                    n.liked_count, n.collected_count as count,
                    n.user_nickname, n.user_red_id,
                    'https://www.xiaohongshu.com/discovery/item/' || n.id as link,
                    n.timestamp, n.collected_at
                FROM "XHSNote" n
                WHERE n.task_id = $1
                {date_filter}
                {"AND (n.title ILIKE $" + str(keyword_param_idx) + " OR n.description ILIKE $" + str(keyword_param_idx) + ")" if keyword else ""}

                UNION ALL

                SELECT
                    '评论' as type,
                    c.id, c.note_id, n.title,
                    c.content,
                    c.like_count, c.sub_comment_count as count,
                    c.user_nickname, c.user_red_id,
                    'https://www.xiaohongshu.com/discovery/item/' || c.note_id as link,
                    c.time, c.collected_at
                FROM "XHSComment" c
                LEFT JOIN "XHSNote" n ON n.id = c.note_id
                WHERE c.task_id = $1
                {date_filter}
                {keyword_filter}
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
                r["liked_count"], r["count"], r["user_nickname"], r["user_red_id"],
                r["link"], r["timestamp"], r["collected_at"]
            ])

    # 生成CSV文件
    output.seek(0)
    csv_content = output.getvalue()
    output.close()

    # 生成文件名
    task_keyword = task.get("keyword", "unknown")
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    filename = f"xhs_采集结果_{task_keyword}_{timestamp}.csv"

    return Response(
        content=csv_content.encode("utf-8-sig"),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"
        }
    )