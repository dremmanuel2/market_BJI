"""
小红书数据采集 API endpoints
"""
import asyncio
from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import asyncpg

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


@router.get("/collection-tasks", response_model=List[CollectionTaskResponse])
async def list_collection_tasks(
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取采集任务列表
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    query = '''
        SELECT id, keyword, sort, note_type, note_time, status, progress,
               total_notes, collected_notes, collected_comments, error_msg, created_at
        FROM "XHSCollectionTask"
        WHERE user_id = $1 AND company_id = $2
    '''
    params = [user_id, company_id]

    if status:
        query += " AND status = $3"
        params.append(status)

    query += " ORDER BY created_at DESC LIMIT 50"

    tasks = await db.fetch(query, *params)
    return [CollectionTaskResponse(**dict(t)) for t in tasks]


@router.get("/collection-tasks/{task_id}", response_model=CollectionTaskResponse)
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
        SELECT id, keyword, sort, note_type, note_time, status, progress,
               total_notes, collected_notes, collected_comments, error_msg, created_at
        FROM "XHSCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    return CollectionTaskResponse(**dict(result))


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

@router.get("/collection-tasks/{task_id}/notes", response_model=List[CollectedNoteResponse])
async def get_collected_notes(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的笔记列表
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

    notes = await db.fetch(
        """
        SELECT id, title, description, type, liked_count, collected_count,
               comments_count, shared_count, timestamp, user_nickname,
               user_red_id, user_avatar, collected_at
        FROM "XHSNote"
        WHERE task_id = $1
        ORDER BY collected_at DESC
        """,
        task_id,
    )

    return [CollectedNoteResponse(**dict(n)) for n in notes]


@router.get("/collection-tasks/{task_id}/comments", response_model=List[CollectedCommentResponse])
async def get_collected_comments(
    task_id: str,
    note_id: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的评论列表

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

    query = '''
        SELECT id, note_id, parent_comment_id, content, like_count, sub_comment_count,
               comment_type, time, status, hidden, user_nickname, user_red_id,
               user_avatar, target_user_nickname, target_user_red_id, collected_at
        FROM "XHSComment"
        WHERE task_id = $1
    '''
    params = [task_id]

    if note_id:
        query += " AND note_id = $2"
        params.append(note_id)

    query += " ORDER BY collected_at DESC LIMIT 500"

    comments = await db.fetch(query, *params)
    return [CollectedCommentResponse(**dict(c)) for c in comments]


@router.get("/collection-tasks/{task_id}/users", response_model=List[CollectedUserResponse])
async def get_collected_users(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的用户列表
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

    users = await db.fetch(
        """
        SELECT DISTINCT u.userid, u.nickname, u.red_id, u.avatar, u.gender,
               u.desc, u.location, u.ip_location, u.follows, u.fans,
               u.liked, u.collected, u.ndiscovery, u.red_official_verified, u.collected_at
        FROM "XHSUser" u
        INNER JOIN "XHSNote" n ON n.user_id = u.userid
        WHERE n.task_id = $1
        ORDER BY u.collected_at DESC
        """,
        task_id,
    )

    return [CollectedUserResponse(**dict(u)) for u in users]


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