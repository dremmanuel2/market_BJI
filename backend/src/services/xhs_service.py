"""
小红书数据采集服务
调用第三方小红书API进行数据采集
"""
import httpx
import json
import asyncio
import logging
from typing import Optional, Dict, Any, List
from datetime import datetime

from ..core.config import get_settings

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')


class XHSService:
    """小红书API服务"""

    def __init__(self, token: str = None):
        """
        初始化XHS服务

        Args:
            token: 第三方小红书API访问令牌（如果不传则从配置读取）
        """
        settings = get_settings()
        self.token = token or settings.third_party.justone_token
        self.base_url = settings.third_party.justone_base_url
        logger.info(f"[XHSService] init: token={'***' + self.token[-4:] if self.token else 'EMPTY'}, base_url={self.base_url}")
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Accept": "application/json",
        }

    async def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """发送GET请求"""
        url = f"{self.base_url}{path}"
        params["token"] = self.token

        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.get(url, params=params, headers=self.headers)
            response.raise_for_status()
            return response.json()

    async def search_notes(
        self,
        keyword: str,
        page: int = 1,
        sort: str = "general",
        note_type: str = "_0",
        note_time: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        搜索小红书笔记

        Args:
            keyword: 搜索关键词
            page: 页码
            sort: 排序方式 (general/popularity_descending/time_descending/comment_descending/collect_descending)
            note_type: 笔记类型 (_0=全部, _1=视频, _2=图文)
            note_time: 时间筛选

        Returns:
            搜索结果
        """
        params = {
            "name": "description",
            "keyword": keyword,
            "page": str(page),
            "sort": sort,
            "noteType": note_type,
        }
        if note_time:
            params["noteTime"] = note_time

        return await self._get("/api/xiaohongshu/search-note/v2", params)

    async def get_note_comments(
        self,
        note_id: str,
        cursor: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        获取笔记的一级评论

        Args:
            note_id: 笔记ID
            cursor: 分页游标

        Returns:
            评论列表数据
        """
        params = {
            "name": "description",
            "noteId": note_id,
        }
        if cursor:
            params["cursor"] = cursor

        return await self._get("/api/xiaohongshu/get-note-comment/v4", params)

    async def get_note_sub_comments(
        self,
        note_id: str,
        comment_id: str,
        last_cursor: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        获取笔记的二级评论（回复）

        Args:
            note_id: 笔记ID
            comment_id: 父评论ID
            last_cursor: 分页游标

        Returns:
            子评论列表数据
        """
        params = {
            "name": "description",
            "noteId": note_id,
            "commentId": comment_id,
        }
        if last_cursor:
            params["lastCursor"] = last_cursor

        return await self._get("/api/xiaohongshu/get-note-sub-comment/v2", params)

    async def get_user_info(self, user_id: str) -> Dict[str, Any]:
        """
        获取用户详情

        Args:
            user_id: 用户ID

        Returns:
            用户信息数据
        """
        params = {
            "name": "description",
            "userId": user_id,
        }

        return await self._get("/api/xiaohongshu/get-user/v3", params)

    async def get_note_detail(self, note_id: str) -> Dict[str, Any]:
        """
        获取笔记详情

        Args:
            note_id: 笔记ID

        Returns:
            笔记详情数据
        """
        params = {
            "name": "description",
            "noteId": note_id,
        }

        return await self._get("/api/xiaohongshu/get-note-detail/v1", params)


class XHSCollectionProcessor:
    """小红书数据采集处理器"""

    def __init__(self, db_pool, task_id: str):
        self.xhs_service = XHSService()  # token从配置读取
        self.db_pool = db_pool
        self.task_id = task_id

    async def update_task_status(
        self,
        status: str,
        progress: int = None,
        total_notes: int = None,
        collected_notes: int = None,
        collected_comments: int = None,
        error_msg: str = None,
    ):
        """更新任务状态"""
        updates = ["status = $2", "updated_at = NOW()"]
        params = [self.task_id, status]
        param_idx = 3

        if progress is not None:
            updates.append(f"progress = ${param_idx}")
            params.append(progress)
            param_idx += 1

        if total_notes is not None:
            updates.append(f"total_notes = ${param_idx}")
            params.append(total_notes)
            param_idx += 1

        if collected_notes is not None:
            updates.append(f"collected_notes = ${param_idx}")
            params.append(collected_notes)
            param_idx += 1

        if collected_comments is not None:
            updates.append(f"collected_comments = ${param_idx}")
            params.append(collected_comments)
            param_idx += 1

        if error_msg is not None:
            updates.append(f"error_msg = ${param_idx}")
            params.append(error_msg)
            param_idx += 1

        query = f'''
            UPDATE "XHSCollectionTask"
            SET {', '.join(updates)}
            WHERE id = $1
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(query, *params)

    async def save_note(self, note_data: Dict[str, Any], task_id: str) -> str:
        """保存笔记到数据库"""
        note_id = note_data.get("id", "")
        note = note_data.get("note", {})
        user = note.get("user", {})

        logger.info(f"[Task {task_id}] 保存笔记数据: id={note_id}, title={note.get('title', '')[:30]}, liked={note.get('liked_count', 0)}, collected={note.get('collected_count', 0)}")

        query = '''
            INSERT INTO "XHSNote" (
                id, task_id, title, description, type,
                liked_count, collected_count, comments_count, shared_count,
                timestamp, user_id, user_nickname, user_red_id, user_avatar,
                user_followed, user_verified, images_list, tag_info,
                geo_info, interaction_area, xsec_token, corner_tag_info, raw_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)
            ON CONFLICT (id) DO UPDATE SET
                liked_count = EXCLUDED.liked_count,
                collected_count = EXCLUDED.collected_count,
                comments_count = EXCLUDED.comments_count,
                raw_data = EXCLUDED.raw_data
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(
                query,
                note_id,
                task_id,
                note.get("title"),
                note.get("desc"),
                note.get("type", "normal"),
                note.get("liked_count", 0),
                note.get("collected_count", 0),
                note.get("comments_count", 0),
                note.get("shared_count", 0),
                note.get("timestamp"),
                user.get("userid"),
                user.get("nickname"),
                user.get("red_id"),
                user.get("images"),
                user.get("followed"),
                user.get("red_official_verified"),
                json.dumps(note.get("images_list", [])),
                json.dumps(note.get("tag_info")),
                json.dumps(note.get("geo_info")),
                json.dumps(note.get("interaction_area")),
                note.get("xsec_token"),
                json.dumps(note.get("corner_tag_info")),
                json.dumps(note_data),
            )

        return note_id

    async def save_comment(self, comment_data: Dict[str, Any], task_id: str, note_id: str, parent_comment_id: str = None):
        """保存评论到数据库"""
        comment_id = comment_data.get("id", "")
        user = comment_data.get("user", {})
        target_comment = comment_data.get("target_comment", {})
        content = comment_data.get("content", "")[:50]

        logger.info(f"[Task {task_id}] 保存评论: id={comment_id}, note={note_id}, user={user.get('nickname', '匿名')}, content={content}")

        # 获取被回复用户信息
        target_user = target_comment.get("user", {}) if target_comment else {}

        query = '''
            INSERT INTO "XHSComment" (
                id, task_id, note_id, parent_comment_id, content,
                like_count, sub_comment_count, comment_type, time,
                status, hidden, downvoted, liked, collected,
                pictures, at_users, show_tags, show_tags_v2,
                biz_label, translation_strategy, share_strategy,
                score, friend_liked_msg, media_source_type,
                user_nickname, user_red_id, user_avatar, user_level_image,
                user_ai_agent, target_user_nickname, target_user_red_id, raw_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33)
            ON CONFLICT (id) DO UPDATE SET
                like_count = EXCLUDED.like_count,
                sub_comment_count = EXCLUDED.sub_comment_count
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(
                query,
                comment_id,
                task_id,
                note_id,
                parent_comment_id,
                comment_data.get("content"),
                comment_data.get("like_count", 0),
                comment_data.get("sub_comment_count", 0),
                comment_data.get("comment_type", 0),
                comment_data.get("time"),
                comment_data.get("status", 0),
                comment_data.get("hidden", False),
                comment_data.get("downvoted", False),
                comment_data.get("liked", False),
                comment_data.get("collected", False),
                json.dumps(comment_data.get("pictures", [])),
                json.dumps(comment_data.get("at_users", [])),
                json.dumps(comment_data.get("show_tags", [])),
                json.dumps(comment_data.get("show_tags_v2", [])),
                json.dumps(comment_data.get("biz_label")),
                comment_data.get("translation_strategy", 10),
                comment_data.get("share_strategy", 0),
                comment_data.get("score", 0),
                comment_data.get("friend_liked_msg"),
                comment_data.get("media_source_type"),
                user.get("nickname"),
                user.get("red_id"),
                user.get("images"),
                user.get("level", {}).get("image"),
                user.get("ai_agent", False),
                target_user.get("nickname"),
                target_user.get("red_id"),
                json.dumps(comment_data),
            )

    async def save_user(self, user_data: Dict[str, Any]):
        """保存用户信息到数据库"""
        userid = user_data.get("userid", "")
        logger.info(f"[User] 保存用户: id={userid}, nickname={user_data.get('nickname', '')}, fans={user_data.get('fans', 0)}, follows={user_data.get('follows', 0)}")

        query = '''
            INSERT INTO "XHSUser" (
                userid, nickname, red_id, avatar, avatar_large,
                gender, desc, location, ip_location,
                follows, fans, liked, collected, ndiscovery, nboards,
                red_official_verified, red_official_verify_type, red_official_verify_content,
                red_club, red_club_level, level_number, level_image_link,
                tags, interactions, banner_info, tab_visible, tab_public,
                hula_tabs, seller_info, note_num_stat, share_info, share_link,
                is_login_user_pro_account, collected_notes_num, collected_product_num,
                collected_tags_num, collected_book_num, collected_brand_num,
                collected_movie_num, collected_poi_num, user_desc_info
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41)
            ON CONFLICT (userid) DO UPDATE SET
                nickname = EXCLUDED.nickname,
                fans = EXCLUDED.fans,
                follows = EXCLUDED.follows,
                liked = EXCLUDED.liked,
                collected = EXCLUDED.collected,
                ndiscovery = EXCLUDED.ndiscovery,
                collected_notes_num = EXCLUDED.collected_notes_num
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(
                query,
                userid,
                user_data.get("nickname"),
                user_data.get("red_id"),
                user_data.get("images"),
                user_data.get("imageb"),
                user_data.get("gender"),
                user_data.get("desc"),
                user_data.get("location"),
                user_data.get("ip_location"),
                user_data.get("follows"),
                user_data.get("fans"),
                user_data.get("liked"),
                user_data.get("collected"),
                user_data.get("ndiscovery"),
                user_data.get("nboards"),
                user_data.get("red_official_verified", False),
                user_data.get("red_official_verify_type"),
                user_data.get("red_official_verify_content"),
                user_data.get("red_club_info", {}).get("red_club", False) if isinstance(user_data.get("red_club_info"), dict) else False,
                user_data.get("red_club_info", {}).get("red_club_level", 0) if isinstance(user_data.get("red_club_info"), dict) else 0,
                user_data.get("level", {}).get("number"),
                user_data.get("level", {}).get("image_link"),
                json.dumps(user_data.get("tags", [])),
                json.dumps(user_data.get("interactions", [])),
                json.dumps(user_data.get("banner_info")),
                json.dumps(user_data.get("tab_visible")),
                json.dumps(user_data.get("tab_public")),
                json.dumps(user_data.get("hula_tabs")),
                json.dumps(user_data.get("seller_info")),
                json.dumps(user_data.get("note_num_stat")),
                json.dumps(user_data.get("share_info")),
                user_data.get("share_link"),
                user_data.get("is_login_user_pro_account", False),
                user_data.get("collected_notes_num"),
                user_data.get("collected_product_num"),
                user_data.get("collected_tags_num"),
                user_data.get("collected_book_num"),
                user_data.get("collected_brand_num"),
                user_data.get("collected_movie_num"),
                user_data.get("collected_poi_num"),
                json.dumps(user_data.get("user_desc_info")),
            )

    async def collect_comments_for_note(
        self,
        task_id: str,
        note_id: str,
        collected_comments_count: int = 0,
    ) -> int:
        """采集单个笔记的所有评论"""
        cursor = None
        has_more = True

        while has_more:
            try:
                result = await self.xhs_service.get_note_comments(note_id, cursor)

                if result.get("code") != 0:
                    break

                data = result.get("data", {})
                comments = data.get("comments", [])

                for comment in comments:
                    await self.save_comment(comment, task_id, note_id)
                    collected_comments_count += 1

                    # 如果有子评论，采集子评论
                    sub_count = comment.get("sub_comment_count", 0)
                    if sub_count > 0:
                        collected_comments_count = await self.collect_sub_comments(
                            task_id, note_id, comment.get("id"), collected_comments_count
                        )

                has_more = data.get("has_more", False)
                cursor = data.get("cursor")

            except Exception as e:
                logger.warning(f"[Task {task_id}] 采集笔记 {note_id} 评论出错: {e}")
                break

        return collected_comments_count

    async def collect_sub_comments(
        self,
        task_id: str,
        note_id: str,
        comment_id: str,
        collected_comments_count: int = 0,
    ) -> int:
        """采集二级评论（回复）"""
        cursor = None
        has_more = True

        try:
            while has_more:
                result = await self.xhs_service.get_note_sub_comments(note_id, comment_id, cursor)

                if result.get("code") != 0:
                    break

                data = result.get("data", {})
                comments = data.get("comments", [])

                for comment in comments:
                    await self.save_comment(comment, task_id, note_id, comment_id)
                    collected_comments_count += 1

                has_more = data.get("has_more", False)
                cursor = data.get("cursor")

        except Exception as e:
            logger.warning(f"[Task {task_id}] 采集笔记 {note_id} 子评论出错: {e}")

        return collected_comments_count

    async def run(self, keyword: str, sort: str, note_type: str, note_time: str = None):
        """
        执行采集任务

        Args:
            keyword: 搜索关键词
            sort: 排序方式
            note_type: 笔记类型
            note_time: 时间筛选
        """
        logger.info(f"[Task {self.task_id}] 开始采集任务: keyword={keyword}, sort={sort}, note_type={note_type}, note_time={note_time}")
        await self.update_task_status("RUNNING", progress=0)

        try:
            # 第一步：搜索笔记
            page = 1
            total_notes = 0
            collected_notes = 0
            collected_comments = 0
            all_notes = []

            while True:
                logger.info(f"[Task {self.task_id}] 搜索第 {page} 页笔记: keyword={keyword}")
                result = await self.xhs_service.search_notes(
                    keyword=keyword,
                    page=page,
                    sort=sort,
                    note_type=note_type,
                    note_time=note_time,
                )

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 搜索失败: {result}")
                    raise Exception(f"搜索失败: {result}")

                data = result.get("data", {})
                items = data.get("items", [])
                logger.info(f"[Task {self.task_id}] 第 {page} 页返回 {len(items)} 条数据")

                if not items:
                    break

                for item in items:
                    if item.get("model_type") == "note":
                        note_data = item.get("note", {})
                        all_notes.append(note_data)
                        total_notes += 1

                # 检查是否还有更多
                if len(items) < 20:
                    break

                page += 1

            logger.info(f"[Task {self.task_id}] 共找到 {total_notes} 篇笔记")

            # 更新总笔记数
            await self.update_task_status(
                "RUNNING",
                progress=10,
                total_notes=total_notes,
            )

            # 第二步：遍历笔记，采集评论
            for idx, note_data in enumerate(all_notes):
                note_id = note_data.get("id", "")

                if not note_id:
                    continue

                note_title = note_data.get("title", "")[:30]
                logger.info(f"[Task {self.task_id}] [{idx+1}/{total_notes}] 保存笔记: {note_id} - {note_title}")

                # 保存笔记
                await self.save_note(note_data, self.task_id)
                collected_notes += 1

                # 采集评论
                collected_comments = await self.collect_comments_for_note(
                    self.task_id, note_id, collected_comments
                )

                # 采集用户信息
                user = note_data.get("user", {})
                user_id = user.get("userid")
                if user_id:
                    try:
                        user_result = await self.xhs_service.get_user_info(user_id)
                        if user_result.get("code") == 0:
                            await self.save_user(user_result.get("data", {}))
                            logger.info(f"[Task {self.task_id}] [{idx+1}/{total_notes}] 保存用户: {user_id}")
                    except Exception as e:
                        logger.warning(f"[Task {self.task_id}] 采集用户信息出错: {e}")

                # 更新进度
                progress = 10 + int((idx + 1) / total_notes * 80) if total_notes > 0 else 90
                await self.update_task_status(
                    "RUNNING",
                    progress=progress,
                    collected_notes=collected_notes,
                    collected_comments=collected_comments,
                )
                logger.info(f"[Task {self.task_id}] 进度: {progress}%, 已采集 {collected_notes} 笔记, {collected_comments} 评论")

            # 任务完成
            logger.info(f"[Task {self.task_id}] 任务完成! 共采集 {collected_notes} 笔记, {collected_comments} 评论")
            await self.update_task_status(
                "COMPLETED",
                progress=100,
                collected_notes=collected_notes,
                collected_comments=collected_comments,
            )

        except Exception as e:
            logger.error(f"[Task {self.task_id}] 任务失败: {e}")
            await self.update_task_status(
                "FAILED",
                error_msg=str(e),
            )
            raise


# 全局任务运行状态
_task_running = {}


async def run_collection_task(
    db_pool,
    task_id: str,
    keyword: str,
    sort: str = "general",
    note_type: str = "_0",
    note_time: str = None,
):
    """运行采集任务的入口函数"""
    global _task_running

    logger.info(f"[Task {task_id}] run_collection_task 被调用: keyword={keyword}, sort={sort}, note_type={note_type}")

    if _task_running.get(task_id):
        logger.warning(f"[Task {task_id}] 任务已在运行中，忽略本次请求")
        return

    _task_running[task_id] = True

    try:
        processor = XHSCollectionProcessor(db_pool, task_id)
        await processor.run(keyword, sort, note_type, note_time)
    finally:
        _task_running[task_id] = False
        logger.info(f"[Task {task_id}] 任务执行完毕，_task_running 已重置")


def stop_collection_task(task_id: str):
    """停止采集任务"""
    global _task_running
    logger.info(f"[Task {task_id}] stop_collection_task 被调用")
    _task_running[task_id] = False