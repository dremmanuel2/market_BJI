"""
小红书数据采集服务
调用第三方小红书API进行数据采集
"""
import requests
import json
import asyncio
import time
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
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            "Accept-Encoding": "gzip, deflate",
            "Connection": "keep-alive",
            "Referer": "https://www.xiaohongshu.com",
        }

    async def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """发送GET请求，自动重试3次（限流/RETRY场景）"""
        url = f"{self.base_url}{path}"
        params["token"] = self.token

        for retry in range(4):
            try:
                response = await asyncio.to_thread(
                    requests.get, url, params=params, headers=self.headers, timeout=600
                )
                response.raise_for_status()
                result = response.json()

                # 限流/RETRY时重试
                if (result.get("code") == 301 or "RETRY" in str(result.get("message", ""))) and retry < 2:
                    wait_time = (retry + 1) * 2
                    logger.warning(f"[XHSService] API限流({retry+1}/3)，等待{wait_time}秒后重试... path={path}")
                    await asyncio.sleep(wait_time)
                    continue

                return result
            except Exception as e:
                if retry < 2:
                    wait_time = (retry + 1) * 2
                    logger.warning(f"[XHSService] 请求异常({retry+1}/3)，等待{wait_time}秒后重试... path={path}, error={e}")
                    await asyncio.sleep(wait_time)
                    continue
                raise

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
            "keyword": keyword,
            "page": str(page),
            "sort": sort,
            "noteType": note_type,
        }
        if note_time is not None:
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
            "noteId": note_id,
        }

        return await self._get("/api/xiaohongshu/get-note-detail/v1", params)


class XHSCollectionProcessor:
    """小红书数据采集处理器"""

    def __init__(self, db_pool, task_id: str):
        self.xhs_service = XHSService()  # token从配置读取
        self.db_pool = db_pool
        self.task_id = task_id
        self._last_status_check: float = time.time()
        self._status_check_interval: float = 180  # 3分钟检查一次

    async def check_task_status_from_db(self) -> Optional[str]:
        """从数据库检查任务当前状态，返回 status 字段或 None"""
        query = 'SELECT status FROM "XHSCollectionTask" WHERE id = $1'
        async with self.db_pool.acquire() as conn:
            row = await conn.fetchrow(query, self.task_id)
        return row["status"] if row else None

    def _should_stop(self, current_status: str) -> bool:
        """根据数据库中的任务状态判断是否应该停止采集"""
        return current_status in ("STOPPED", "FAILED", "DELETED")

    async def check_and_stop_if_needed(self) -> bool:
        """
        阶段性检查数据库任务状态（每 3 分钟一次）。
        如任务已被停止/删除/失败则更新状态并返回 True。
        可在任意循环内调用，开销极低。
        """
        now = time.time()
        if now - self._last_status_check < self._status_check_interval:
            return False
        self._last_status_check = now

        current_status = await self.check_task_status_from_db()
        logger.info(f"[Task {self.task_id}] 定时检查任务状态: status={current_status}")
        if self._should_stop(current_status):
            logger.info(f"[Task {self.task_id}] 检测到任务状态={current_status}，停止采集")
            await self.update_task_status(current_status)
            return True
        return False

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
        # 处理两种数据格式：搜索结果格式有嵌套note键，详情API格式没有
        nested_note = note_data.get("note", {})
        if nested_note:
            note = nested_note
            user = note.get("user", {})
        else:
            note = note_data
            user = note_data.get("user", {})
        note_id = note.get("id", "")

        if not note_id:
            raise ValueError(f"笔记id为空，无法保存: {note_data.get('title', 'unknown')[:30]}")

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

        # 保存评论者用户信息（调用用户详情API获取完整信息）
        await self._save_user_detail(user)

        # 保存被回复用户信息（子评论场景，调用用户详情API获取完整信息）
        await self._save_user_detail(target_user)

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
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32)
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

    async def _user_exists_in_db(self, red_id: str) -> bool:
        """检查用户是否已存在于数据库XHSUser表中"""
        try:
            async with self.db_pool.acquire() as conn:
                result = await conn.fetchrow(
                    'SELECT 1 FROM "XHSUser" WHERE red_id = $1', red_id
                )
                return result is not None
        except Exception as e:
            logger.warning(f"[User] 检查用户存在性失败: red_id={red_id}, error={e}")
            return False

    async def _get_collected_comments_count(self) -> int:
        """从数据库查询该任务下实际采集的评论数量"""
        try:
            async with self.db_pool.acquire() as conn:
                result = await conn.fetchrow(
                    'SELECT COUNT(*) as count FROM "XHSComment" WHERE task_id = $1', self.task_id
                )
                return result["count"] if result else 0
        except Exception as e:
            logger.warning(f"[Task {self.task_id}] 查询评论数量失败: error={e}")
            return 0

    async def _save_user_detail(self, user_data: Dict[str, Any]):
        """
        统一的用户详情保存函数：
        1. 检查用户是否已存在（按red_id查重）
        2. 不存在则调用API获取完整信息并保存
        3. API失败则保存最小化用户记录作为兜底
        """
        userid = user_data.get("userid", "")
        red_id = user_data.get("red_id", "")
        if not userid and not red_id:
            return

        # 1. 先检查用户是否已存在于数据库（按red_id查重）
        if red_id and await self._user_exists_in_db(red_id):
            logger.info(f"[User] 用户已存在，跳过: red_id={red_id}")
            return

        # userid为空但red_id有值时，跳过API调用直接走兜底保存
        if not userid:
            logger.warning(f"[User] userid为空，跳过API调用，直接保存最小化记录: red_id={red_id}")
            await self._save_user_minimal(user_data)
            return

        # 2. 添加延迟，避免API限流
        await asyncio.sleep(2)

        # 3. 调用用户详情API获取完整信息
        user_saved = False
        for retry in range(3):
            try:
                user_result = await self.xhs_service.get_user_info(userid)
                if user_result.get("code") == 0:
                    await self.save_user(user_result.get("data", {}))
                    user_saved = True
                    logger.info(f"[User] 保存用户成功: {userid}")
                    break
                elif user_result.get("code") == 429:
                    wait_time = (retry + 1) * 2
                    logger.warning(f"[User] 用户API限流({retry+1}/3)，等待{wait_time}秒后重试...")
                    await asyncio.sleep(wait_time)
                    continue
                else:
                    logger.warning(f"[User] 用户API返回错误: {user_result.get('message')}")
                    break
            except Exception as e:
                if "429" in str(e):
                    wait_time = (retry + 1) * 2
                    logger.warning(f"[User] 用户API限流({retry+1}/3)，等待{wait_time}秒后重试...")
                    await asyncio.sleep(wait_time)
                    continue
                logger.warning(f"[User] 获取用户信息出错: {e}")
                break

        # 4. 如果用户API全部失败，保存最小化用户记录作为兜底
        if not user_saved:
            await self._save_user_minimal(user_data)

    async def _save_user_minimal(self, user_data: Dict[str, Any]):
        """保存最小化用户记录（仅包含基本信息的兜底保存）"""
        userid = user_data.get("userid", "")
        red_id = user_data.get("red_id", "")
        if not userid and not red_id:
            return

        query = '''
            INSERT INTO "XHSUser" (userid, nickname, red_id, avatar)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (userid) DO NOTHING
        '''

        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute(
                    query,
                    userid if userid else None,
                    user_data.get("nickname"),
                    red_id if red_id else None,
                    user_data.get("images"),
                )
            logger.info(f"[User] 保存最小化用户: userid={userid}, red_id={red_id}")
        except Exception as e:
            logger.warning(f"[User] 保存最小化用户失败: userid={userid}, red_id={red_id}, error={e}")

    async def save_user(self, user_data: Dict[str, Any]):
        """保存用户信息到数据库"""
        userid = user_data.get("userid", "")
        logger.info(f"[User] 保存用户: id={userid}, nickname={user_data.get('nickname', '')}, fans={user_data.get('fans', 0)}, follows={user_data.get('follows', 0)}")

        query = '''
            INSERT INTO "XHSUser" (
                userid, nickname, red_id, avatar, avatar_large,
                gender, "desc", location, ip_location,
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
        note_id: str,
        collected_comments_count: int = 0,
    ) -> Optional[int]:
        """采集单个笔记的所有评论，返回 None 表示已被停止"""
        cursor = None
        has_more = True

        while has_more:
            # 检查任务状态
            if await self.check_and_stop_if_needed():
                return None

            try:                
                await asyncio.sleep(2)  # 避免限流
                result = await self.xhs_service.get_note_comments(note_id, cursor)

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 获取评论失败: code={result.get('code')}, msg={result.get('message')}")
                    await self.update_task_status("FAILED", error_msg=f"评论API返回错误: {result}")
                    return None

                data = result.get("data", {})
                comments = data.get("comments", [])

                for comment in comments:

                    # 每条评论前检查任务状态
                    if await self.check_and_stop_if_needed():
                        return None

                    await self.save_comment(comment, self.task_id, note_id)
                    collected_comments_count += 1

                    # 如果有子评论，采集子评论
                    sub_count = comment.get("sub_comment_count", 0)
                    if sub_count > 0:
                        sub_result = await self.collect_sub_comments(
                            note_id, comment.get("id"), collected_comments_count
                        )
                        if sub_result is None:
                            return None
                        collected_comments_count = sub_result
                    break # 测试只采集第一页

                has_more = data.get("has_more", False)
                cursor = data.get("cursor")

            except Exception as e:
                logger.error(f"[Task {self.task_id}] 采集笔记 {note_id} 评论出错: {e}")
                await self.update_task_status("FAILED", error_msg=str(e))
                return None

        return collected_comments_count

    async def collect_sub_comments(
        self,
        note_id: str,
        comment_id: str,
        collected_comments_count: int = 0,
    ) -> Optional[int]:
        """采集二级评论（回复），返回 None 表示已被停止"""
        cursor = None
        has_more = True

        try:
            while has_more:
                # 检查任务状态
                if await self.check_and_stop_if_needed():
                    return None

                await asyncio.sleep(2)  # 避免限流
                result = await self.xhs_service.get_note_sub_comments(note_id, comment_id, cursor)

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 获取子评论失败: code={result.get('code')}, msg={result.get('message')}")
                    await self.update_task_status("FAILED", error_msg=f"子评论API返回错误: {result}")
                    return None

                data = result.get("data", {})
                comments = data.get("comments", [])

                for comment in comments:
                    # 每条子评论前检查任务状态
                    if await self.check_and_stop_if_needed():
                        return None

                    await self.save_comment(comment, self.task_id, note_id, comment_id)
                    collected_comments_count += 1

                has_more = data.get("has_more", False)
                cursor = data.get("cursor")

        except Exception as e:
            logger.error(f"[Task {self.task_id}] 采集笔记 {note_id} 子评论出错: {e}")
            await self.update_task_status("FAILED", error_msg=str(e))
            return None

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
            # 搜索笔记并实时采集（每页搜完就采集，再进入下一页）
            page = 1
            total_notes = 0
            collected_notes = 0
            collected_comments = 0

            while True:
                # 阶段性检查数据库任务状态（每 3 分钟一次）
                if await self.check_and_stop_if_needed():
                    return

                logger.info(f"[Task {self.task_id}] 搜索第 {page} 页笔记: keyword={keyword}")
                result = await self.xhs_service.search_notes(
                    keyword=keyword,
                    page=page,
                    sort=sort,
                    note_type=note_type,
                    note_time=note_time,
                )
                # result = {
                #     "code": 0,
                #     "data": {
                #         "items": [
                #             {
                #                 "model_type": "note",
                #                 "note": {
                #                     "extract_text_enabled": 0,
                #                     "nice_count": 0,
                #                     "update_time": 1772963261000,
                #                     "xsec_token": "YBtw6gvZIq7-ULy_Lt2R72ZheGwXy_ackAgZ_tUQf29go=",
                #                     "interaction_area": {
                #                         "text": "15",
                #                         "type": 1,
                #                         "status": False
                #                     },
                #                     "result_from": "",
                #                     "type": "normal",
                #                     "last_update_time": 0,
                #                     "geo_info": {
                #                         "distance": ""
                #                     },
                #                     "niced": False,
                #                     "liked_count": 15,
                #                     "corner_tag_info": [
                #                         {
                #                             "location": -1,
                #                             "type": "ubt_sig_token",
                #                             "icon": "",
                #                             "text": "RAEKW4jTGbEtq0o0SM0BLG9Bqwn5t0uW/U5en9Ay3eOLTeRj09CE7PPMHORYNYaqNzAHnF908P1/UXS1oKWOz0EDuSfTJgash8",
                #                             "text_en": "",
                #                             "style": 0
                #                         }
                #                     ],
                #                     "collected": False,
                #                     "collected_count": 9,
                #                     "timestamp": 1772861202,
                #                     "user": {
                #                         "followed": False,
                #                         "red_official_verify_type": 0,
                #                         "track_duration": 0,
                #                         "show_red_official_verify_icon": False,
                #                         "red_official_verified": False,
                #                         "userid": "6276a4d10000000021026c1f",
                #                         "red_id": "1527435277",
                #                         "nickname": "郑州卖海信电视容声冰箱团购处",
                #                         "images": "https://sns-avatar-qc.xhscdn.com/avatar/1040g2jo31gf10nru3s0g5ojmkj8ocr0v47fj5ro?imageView2/2/w/80/f..."
                #                     },
                #                     "has_music": False,
                #                     "desc": "#海信洗衣机 这是海信全家筒·棉花糖U7S，一款全球首创的6合1热泵洗护站，主打「衣鞋同净、分区健康洗护」。 核心亮点",
                #                     "tag_info": {
                #                         "title": "",
                #                         "type": ""
                #                     },
                #                     "cover_image_index": 0,
                #                     "advanced_widgets_groups": {
                #                         "groups": [
                #                             {
                #                                 "mode": 1,
                #                                 "fetch_types": [
                #                                     "guos_test"
                #                                 ]
                #                             }
                #                         ]
                #                     },
                #                     "id": "69abb712000000001600a32a",
                #                     "images_list": [
                #                         {
                #                             "need_load_original_image": False,
                #                             "fileid": "notes_uhdr/1040g3qg31tdcat495m005ojmkj8ocr0v9fjbf2g",
                #                             "height": 5712,
                #                             "width": 4284,
                #                             "url": "https://sns-na-i8-a.xhscdn.com/notes_uhdr/1040g3qg31tdcat495m005ojmkj8ocr0v9fjbf2g?imageView2/2/w/60...",
                #                             "url_size_large": "https://sns-na-i8-a.xhscdn.com/notes_uhdr/1040g3qg31tdcat495m005ojmkj8ocr0v9fjbf2g?imageView2/2/w/14...",
                #                             "original": "",
                #                             "trace_id": "notes_uhdr/1040g3qg31tdcat495m005ojmkj8ocr0v9fjbf2g"
                #                         }
                #                     ],
                #                     "debug_info_str": "",
                #                     "widgets_context": "{\"flags\":{},\"author_id\":\"6276a4d10000000021026c1f\",\"author_name\":\"郑州卖海信电视容声冰箱团购处\"}",
                #                     "liked": False,
                #                     "shared_count": 14,
                #                     "comments_count": 25,
                #                     "note_attributes": []
                #                 }
                #             }
                #         ],
                #         "query_type": 0,
                #         "query_intent": {
                #             "goodsIntent": 3,
                #             "search_ask_intent": True,
                #             "low_supply_intent": False
                #         },
                #         "service_status": "{\"filter\":\"not_required\",\"note\":\"success\",\"onebox\":\"not_required\",\"cost\":{\"all\":700,\"zone\":\"rcsh1\"}}",
                #         "strategy_info": {
                #             "query_can_guide_to_feed": True,
                #             "query_average_impression_count": 19
                #         },
                #         "dqa_authorized_user_by_shared": False,
                #         "show_single_col": False,
                #         "search_request_id": "ff0597830871a638",
                #         "ai_mode_enable": False,
                #         "cur_cut_number": 0,
                #         "query_debug_info": {
                #             "is_forbidden": False
                #         },
                #         "is_broad_query": True,
                #         "search_pull_down_opt_exp": 1,
                #         "request_dqa_instant": True,
                #         "search_dqa_new_page_exp": 1,
                #         "dqa_instant_sid": "mGb86N4g1J",
                #         "can_cut": False,
                #         "request_dqa": 0
                #     }   # 测试跳过笔记搜素接口
                # }
                print(f"---搜索结果: {result}")  # 调试输出

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 搜索失败: {result}")
                    await self.update_task_status("FAILED", error_msg=f"搜索失败: {result}")
                    return

                data = result.get("data", {})
                items = data.get("items", [])
                logger.info(f"[Task {self.task_id}] 第 {page} 页返回 {len(items)} 条数据")

                if not items:
                    break

                # 遍历当前页的笔记，实时采集
                for item in items:
                    if item.get("model_type") == "note":
                        note_data = item.get("note", {})
                        note_id = note_data.get("id", "")

                        if not note_id:
                            continue

                        total_notes += 1

                        # 调用笔记详情接口获取完整数据
                        try:
                            await asyncio.sleep(2)  # 避免限流
                            detail_result = await self.xhs_service.get_note_detail(note_id)
                            if detail_result.get("code") == 0:
                                detail_data = detail_result.get("data", [{}])[0]
                                note_list = detail_data.get("note_list", [])
                                if note_list:
                                    note_full_data = note_list[0]
                                    # 保留原始笔记id，用详情数据补充note_data字段（detail的id可能与搜索id不同）
                                    note_full_data["id"] = note_id
                                    # 用户信息在detail_data的user字段，也可能在note_list[0]的user字段
                                    note_full_data["user"] = detail_data.get("user", note_full_data.get("user", {}))
                                    note_data = note_full_data
                                    logger.info(f"[Task {self.task_id}] [第{page}页 {total_notes}] 获取笔记详情成功，原始id={note_id}")
                                else:
                                    logger.warning(f"[Task {self.task_id}] [第{page}页 {total_notes}] note_list为空")
                            else:
                                logger.error(f"[Task {self.task_id}] [第{page}页 {total_notes}] 获取笔记详情失败: {detail_result}")
                                await self.update_task_status("FAILED", error_msg=f"获取笔记详情API返回错误: {detail_result}")
                                return
                        except Exception as e:
                            logger.error(f"[Task {self.task_id}] [第{page}页 {total_notes}] 获取笔记详情异常: {e}")
                            await self.update_task_status("FAILED", error_msg=str(e))
                            return

                        note_title = note_data.get("title", "")[:30]

                        # 先采集并保存用户信息（因为笔记有外键依赖用户表）
                        await self._save_user_detail(note_data.get("user", {}))

                        # 保存笔记
                        logger.info(f"[Task {self.task_id}] [第{page}页 {total_notes}] 保存笔记: {note_id} - {note_title}")
                        saved_note_id = await self.save_note(note_data, self.task_id)
                        collected_notes += 1

                        # 采集评论（每次采集完一页评论后检查状态）
                        comment_result = await self.collect_comments_for_note(
                            saved_note_id, collected_comments
                        )
                        if comment_result is None:
                            return  # 已被停止
                        collected_comments = comment_result

                        # 更新进度（评论数量从数据库实时查询）
                        progress = int(total_notes * 80 / max(total_notes, 20)) if total_notes > 0 else 10
                        current_comments_count = await self._get_collected_comments_count()
                        await self.update_task_status(
                            "RUNNING",
                            progress=progress,
                            total_notes=total_notes,
                            collected_notes=collected_notes,
                            collected_comments=current_comments_count,
                        )
                    break # 测试只采集第一页

                # 检查是否还有更多
                if len(items) < 20:
                    break

                page += 1

                break # 测试只采集第一页

            # 任务完成，从数据库查询实际评论数量
            final_comments_count = await self._get_collected_comments_count()
            logger.info(f"[Task {self.task_id}] 任务完成! 共采集 {collected_notes} 笔记, {final_comments_count} 评论")
            await self.update_task_status(
                "COMPLETED",
                progress=100,
                total_notes=total_notes,
                collected_notes=collected_notes,
                collected_comments=final_comments_count,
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