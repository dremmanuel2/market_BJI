"""
快手数据采集服务
调用第三方快手API进行数据采集
"""
import requests
import json
import asyncio
import time
import logging
from typing import Optional, Dict, Any, List


def _clean_null_chars(data):
    """递归移除字典/列表中的\\x00字符，避免PostgreSQL text字段报错"""
    if isinstance(data, dict):
        return {k: _clean_null_chars(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [_clean_null_chars(item) for item in data]
    elif isinstance(data, str):
        return data.replace("\x00", "")
    return data
from datetime import datetime

from ..core.config import get_settings

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')


class KSService:
    """快手API服务"""

    def __init__(self, token: str = None):
        """
        初始化快手服务

        Args:
            token: 第三方快手API访问令牌（如果不传则从配置读取）
        """
        settings = get_settings()
        self.token = token or settings.third_party.justone_token
        self.base_url = settings.third_party.justone_base_url
        logger.info(f"[KSService] init: token={'***' + self.token[-4:] if self.token else 'EMPTY'}, base_url={self.base_url}")
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            "Accept-Encoding": "gzip, deflate",
            "Connection": "keep-alive",
            "Referer": "https://www.kuaishou.com",
        }

    async def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """发送GET请求，自动重试3次（限流/RETRY场景）"""
        url = f"{self.base_url}{path}"
        params["token"] = self.token

        retry_num = 5
        for retry in range(retry_num):
            try:
                response = await asyncio.to_thread(
                    requests.get, url, params=params, headers=self.headers, timeout=600
                )
                response.raise_for_status()
                result = response.json()

                # 限流/RETRY时重试
                if (result.get("code") == 301 or "RETRY" in str(result.get("message", ""))) and retry < retry_num - 1:
                    wait_time = (retry + 1) * 2
                    logger.warning(f"[KSService] API限流({retry+1}/{retry_num})，等待{wait_time}秒后重试... path={path}, params={params}, result={result}")
                    await asyncio.sleep(wait_time)
                    continue

                return result
            except (Exception, ConnectionError) as e:
                if retry < retry_num - 1:
                    wait_time = (retry + 1) * 2
                    logger.warning(f"[KSService] 请求异常({retry+1}/{retry_num})，等待{wait_time}秒后重试... path={path}, error={e}")
                    await asyncio.sleep(wait_time)
                    continue
                raise

    async def search_users(
        self,
        keyword: str,
        page: int = 1,
        name: str = None,
    ) -> Dict[str, Any]:
        """
        搜索快手用户

        Args:
            keyword: 搜索关键词
            page: 页码
            name: 用户名称筛选

        Returns:
            搜索结果
        """
        params = {
            "keyword": keyword,
            "page": str(page),
        }
        if name:
            params["name"] = name

        return await self._get("/api/kuaishou/search-user/v2", params)

    async def search_videos(
        self,
        keyword: str,
        page: int = 1,
    ) -> Dict[str, Any]:
        """
        搜索快手视频

        Args:
            keyword: 搜索关键词
            page: 页码

        Returns:
            搜索结果
        """
        params = {
            "keyword": keyword,
            "page": page,
        }

        return await self._get("/api/kuaishou/search-video/v2", params)

    async def get_video_comments(
        self,
        video_id: str,
        pcursor: str = None,
    ) -> Dict[str, Any]:
        """
        获取视频评论

        Args:
            video_id: 视频videoId (来自streamManifest)
            pcursor: 分页游标

        Returns:
            评论列表数据
        """
        params = {
            "videoId": video_id,
        }
        if pcursor:
            params["pcursor"] = pcursor

        return await self._get("/api/kuaishou/get-video-comment/v1", params)

    async def get_user_detail(
        self,
        user_id: str,
    ) -> Dict[str, Any]:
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

        return await self._get("/api/kuaishou/get-user-detail/v1", params)


class KSCollectionProcessor:
    """快手数据采集处理器"""

    def __init__(self, db_pool, task_id: str):
        self.ks_service = KSService()  # token从配置读取
        self.db_pool = db_pool
        self.task_id = task_id
        self._last_status_check: float = time.time()
        self._status_check_interval: float = 10  # 10秒检查一次

    async def check_task_status_from_db(self) -> Optional[str]:
        """从数据库检查任务当前状态，返回 ks_status 字段或 None"""
        query = 'SELECT ks_status FROM "CollectionTask" WHERE id = $1'
        async with self.db_pool.acquire() as conn:
            row = await conn.fetchrow(query, self.task_id)
        return row["ks_status"] if row else None

    def _should_stop(self, current_status: str) -> bool:
        """根据数据库中的任务状态判断是否应该停止采集"""
        return current_status in ("STOPPED", "FAILED", "DELETED")

    async def check_and_stop_if_needed(self) -> bool:
        """
        阶段性检查数据库任务状态（每 3 分钟一次）。
        如任务已被停止/删除/失败则更新状态并返回 True。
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
        """更新任务状态（快手平台）"""
        updates = ["ks_status = $2", "updated_at = NOW()"]
        params = [self.task_id, status]
        param_idx = 3

        if progress is not None:
            updates.append(f"ks_progress = ${param_idx}")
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
            UPDATE "CollectionTask"
            SET {', '.join(updates)}
            WHERE id = $1
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(query, *params)

    async def save_note(self, feed_data: Dict[str, Any], task_id: str) -> str:
        """保存视频到数据库"""
        # 处理快手视频数据格式
        stream_manifest = feed_data.get("streamManifest", {})
        photo_id = str(feed_data.get("photo_id", ""))

        if not photo_id:
            raise ValueError(f"视频photo_id为空，无法保存")

        user_name = str(feed_data.get("user_name", "")).replace("\x00", "")
        caption = str(feed_data.get("caption", ""))[:50].replace("\x00", "")
        user_id = str(feed_data.get("user_id", ""))
        kwai_id = str(feed_data.get("kwaiId", "")).replace("\x00", "")

        # 确保用户已保存到KSUser，避免FK约束失败
        if user_id:
            exists = await self._user_exists_in_db_by_userid(user_id)
            if not exists:
                logger.warning(f"[Task {task_id}] 用户不存在，先保存最小化记录: user_id={user_id}")
                await self._save_user_minimal({
                    "user_id": user_id,
                    "kwaiId": kwai_id,
                    "user_name": user_name,
                    "headurl": feed_data.get("headurl"),
                })
        # 空user_id使用None，避免FK约束失败
        user_id_for_note = user_id if user_id else None

        logger.info(f"[Task {task_id}] 保存视频: photo_id={photo_id}, user={user_name}, caption={caption}")

        query = '''
            INSERT INTO "KSNote" (
                id, task_id, title, description, type,
                liked_count, collected_count, comments_count, shared_count,
                forward_count, view_count, timestamp,
                user_id, user_nickname, user_kwai_id, user_avatar,
                user_followed, user_verified, video_url, cover_url,
                living_info, raw_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)
            ON CONFLICT (id) DO UPDATE SET
                liked_count = EXCLUDED.liked_count,
                comments_count = EXCLUDED.comments_count,
                view_count = EXCLUDED.view_count,
                raw_data = EXCLUDED.raw_data
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(
                query,
                photo_id,
                task_id,
                caption,  # title
                None,  # description
                "video",  # type (快手视频都是video类型)
                feed_data.get("like_count", 0),
                0,  # collected_count (快手API无此字段)
                feed_data.get("comment_count", 0),
                feed_data.get("share_count", 0),
                feed_data.get("forward_count", 0),
                feed_data.get("view_count", 0),
                (feed_data.get("timestamp") or 0) // 1000,  # 毫秒转秒
                user_id_for_note,
                user_name,
                str(feed_data.get("kwaiId", "")).replace("\x00", ""),
                str(feed_data.get("headurl", "")).replace("\x00", ""),
                bool(feed_data.get("following", False)),
                bool(feed_data.get("verified", False)),
                str(feed_data.get("main_url", "")).replace("\x00", ""),
                str(feed_data.get("thumbnail_url", "")).replace("\x00", ""),
                json.dumps(_clean_null_chars(feed_data.get("living"))),
                json.dumps(_clean_null_chars(feed_data)),
            )

        return photo_id

    async def save_comment(self, comment_data: Dict[str, Any], task_id: str, note_id: str, parent_comment_id: str = None):
        """保存评论到数据库"""
        comment_id = str(comment_data.get("comment_id", ""))
        if not comment_id:
            # 如果comment_id不存在，生成一个任务维度的临时ID（确保不同任务存储为不同记录）
            comment_id = f"{task_id}_{note_id}_{hash(str(comment_data))}"

        user_name = comment_data.get("user_name", "匿名")
        content = str(comment_data.get("content", ""))[:50]

        logger.info(f"[Task {task_id}] 保存评论: id={comment_id}, note={note_id}, user={user_name}, content={content}")

        query = '''
            INSERT INTO "KSComment" (
                id, task_id, note_id, parent_comment_id, content,
                like_count, sub_comment_count, time,
                user_nickname, user_kwai_id, user_avatar,
                target_user_nickname, target_user_kwai_id, raw_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
            ON CONFLICT (id) DO UPDATE SET
                task_id = EXCLUDED.task_id,
                like_count = EXCLUDED.like_count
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
                comment_data.get("time"),
                user_name,
                comment_data.get("kwaiId"),
                comment_data.get("user_headurl"),
                comment_data.get("target_user_name"),
                comment_data.get("target_kwaiId"),
                json.dumps(comment_data),
            )

    async def _user_exists_in_db(self, kwai_id: str) -> bool:
        """检查用户是否已存在于数据库KSUser表中（按kwai_id）"""
        try:
            async with self.db_pool.acquire() as conn:
                result = await conn.fetchrow(
                    'SELECT 1 FROM "KSUser" WHERE kwai_id = $1', kwai_id
                )
                return result is not None
        except Exception as e:
            logger.warning(f"[User] 检查用户存在性失败: kwai_id={kwai_id}, error={e}")
            return False

    async def _user_exists_in_db_by_userid(self, userid: str) -> bool:
        """检查用户是否已存在于数据库KSUser表中（按userid）"""
        try:
            async with self.db_pool.acquire() as conn:
                result = await conn.fetchrow(
                    'SELECT 1 FROM "KSUser" WHERE userid = $1', userid
                )
                return result is not None
        except Exception as e:
            logger.warning(f"[User] 检查用户存在性失败: userid={userid}, error={e}")
            return False

    async def _get_collected_comments_count(self) -> int:
        """从数据库查询该任务下实际采集的评论数量"""
        try:
            async with self.db_pool.acquire() as conn:
                result = await conn.fetchrow(
                    'SELECT COUNT(*) as count FROM "KSComment" WHERE task_id = $1', self.task_id
                )
                return result["count"] if result else 0
        except Exception as e:
            logger.warning(f"[Task {self.task_id}] 查询评论数量失败: error={e}")
            return 0

    async def _save_user_detail(self, user_data: Dict[str, Any]):
        """
        统一的用户详情保存函数：
        1. 检查用户是否已存在（按kwai_id查重）
        2. 不存在则调用API获取完整信息并保存
        3. API失败则保存最小化用户记录作为兜底
        """
        user_id = str(user_data.get("user_id", ""))
        kwai_id = user_data.get("kwaiId", "")
        if not user_id and not kwai_id:
            return

        # 1. 先检查用户是否已存在于数据库（按kwai_id查重）
        if kwai_id and await self._user_exists_in_db(kwai_id):
            logger.info(f"[User] 用户已存在，跳过: kwai_id={kwai_id}")
            return

        # userid为空但kwai_id有值时，跳过API调用直接走兜底保存
        if not user_id:
            logger.warning(f"[User] user_id为空，跳过API调用，直接保存最小化记录: kwai_id={kwai_id}")
            await self._save_user_minimal(user_data)
            return

        # 2. 添加延迟，避免API限流
        await asyncio.sleep(2)

        # 3. 调用用户详情API获取完整信息
        user_saved = False
        user_result = await self.ks_service.get_user_detail(user_id)
        if user_result.get("code") == 0:
            await self.save_user(user_result.get("data", {}))
            user_saved = True
            logger.info(f"[User] 保存用户成功: user_id={user_id}")
            # break

        # 4. 如果用户API全部失败，保存最小化用户记录作为兜底
        if not user_saved:
            await self._save_user_minimal(user_data)

    async def _save_user_minimal(self, user_data: Dict[str, Any]):
        """保存最小化用户记录（仅包含基本信息的兜底保存）"""
        user_id = str(user_data.get("user_id", ""))
        kwai_id = user_data.get("kwaiId", "")
        if not user_id and not kwai_id:
            return

        query = '''
            INSERT INTO "KSUser" (userid, kwai_id, nickname, avatar)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (userid) DO UPDATE SET
                kwai_id = COALESCE(EXCLUDED.kwai_id, "KSUser".kwai_id),
                nickname = COALESCE(EXCLUDED.nickname, "KSUser".nickname),
                avatar = COALESCE(EXCLUDED.avatar, "KSUser".avatar)
        '''

        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute(
                    query,
                    user_id if user_id else None,
                    kwai_id if kwai_id else None,
                    user_data.get("user_name"),
                    user_data.get("headurl"),
                )
            logger.info(f"[User] 保存最小化用户: user_id={user_id}, kwai_id={kwai_id}")
        except Exception as e:
            logger.warning(f"[User] 保存最小化用户失败: user_id={user_id}, kwai_id={kwai_id}, error={e}")

    async def save_user(self, user_data: Dict[str, Any]):
        """保存用户信息到数据库"""
        # 兼容两种数据格式：
        # 1. 直接传入 userProfile（来自 get-user-detail/v1 API）
        # 2. 传入外层结构会自动提取 userProfile
        profile = user_data.get("profile", user_data) if "userProfile" not in user_data else user_data.get("userProfile", {}).get("profile", {})
        user_profile = user_data if "userProfile" not in user_data else user_data.get("userProfile", {})
        owner_count = user_profile.get("ownerCount", {})
        kwai_id = profile.get("kwaiId") or user_profile.get("kwaiId") or profile.get("user_name", "").replace("\x00", "")

        userid = str(profile.get("user_id", "") or "")
        nickname = profile.get("user_name", "") or ""
        avatar = profile.get("headurl") or ""
        avatar_large = profile.get("headurls", [{}])[0].get("url") if profile.get("headurls") else None
        gender_str = profile.get("user_sex", "U")
        gender_map = {"M": 0, "F": 1, "U": 2}
        gender = gender_map.get(gender_str, 2)
        desc = profile.get("user_text") or ""
        location = user_profile.get("cityName") or ""
        follows = owner_count.get("follow", 0)
        fans = owner_count.get("fan", 0)
        verified = profile.get("verified", False)

        logger.info(f"[User] 保存用户: id={userid}, kwai_id={kwai_id}, nickname={nickname}, fans={fans}")

        query = '''
            INSERT INTO "KSUser" (
                userid, kwai_id, nickname, avatar, avatar_large,
                gender, "desc", location, ip_location,
                follows, fans, liked, collected, ndiscovery,
                red_official_verified, living_info, tags, interactions
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
            ON CONFLICT (userid) DO UPDATE SET
                kwai_id = EXCLUDED.kwai_id,
                nickname = EXCLUDED.nickname,
                avatar = EXCLUDED.avatar,
                follows = EXCLUDED.follows,
                fans = EXCLUDED.fans
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(
                query,
                userid if userid else None,
                kwai_id if kwai_id else None,
                nickname,
                avatar,
                avatar_large,
                gender,
                desc,
                location,
                user_data.get("ip_location"),
                follows,
                fans,
                user_data.get("liked_count"),
                user_data.get("collected_count"),
                user_data.get("video_count"),
                verified,
                json.dumps(user_data.get("living")),
                json.dumps(user_data.get("tags", [])),
                json.dumps(user_data.get("interactions", [])),
            )

    async def collect_comments_for_note(
        self,
        note_id: str,
        video_id: str,
        collected_comments_count: int = 0,
    ) -> Optional[int]:
        """采集单个视频的所有评论，返回 None 表示已被停止"""
        if not video_id:
            logger.info(f"[Task {self.task_id}] videoId 为空，跳过评论采集: note_id={note_id}")
            return collected_comments_count

        pcursor = None
        has_more = True

        while has_more:
            # 检查任务状态
            if await self.check_and_stop_if_needed():
                return None

            try:
                # await asyncio.sleep(2)  # 避免限流
                result = await self.ks_service.get_video_comments(video_id, pcursor)
                print(f"-- 获取评论接口返回: {result}")

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 获取评论失败: code={result.get('code')}, msg={result.get('message')}")
                    # 快手评论接口可能没有评论，继续采集
                    break

                data = result.get("data", {})

                # 处理根评论 rootComments
                root_comments = data.get("rootComments", [])
                for comment in root_comments:
                    # 每条评论前检查任务状态
                    if await self.check_and_stop_if_needed():
                        return None

                    # 保存评论用户信息
                    author_id = comment.get("author_id")
                    await self._save_user_detail({
                        "user_id": str(author_id) if author_id else "",
                        "kwaiId": str(author_id) if author_id else "",
                        "user_name": comment.get("author_name"),
                        "headurl": comment.get("headurl"),
                    })

                    # 转换字段以适配 save_comment（time需要是unix时间戳秒）
                    timestamp_ms = comment.get("timestamp", 0)
                    time_ts = timestamp_ms // 1000 if timestamp_ms else None

                    adapted_comment = {
                        "comment_id": str(comment.get("comment_id", "")),
                        "user_name": comment.get("author_name"),
                        "user_headurl": comment.get("headurl"),
                        "content": comment.get("content"),
                        "like_count": comment.get("likedCount", 0),
                        "sub_comment_count": comment.get("subCommentCount", 0),
                        "time": time_ts,
                        "kwaiId": str(author_id) if author_id else None,
                        "target_user_name": comment.get("replyToUserName"),
                        "target_kwaiId": str(comment.get("reply_to")) if comment.get("reply_to") else None,
                    }
                    await self.save_comment(adapted_comment, self.task_id, note_id)
                    collected_comments_count += 1

                # 处理子评论 subCommentsMap（key为被回复的评论ID，value包含subComments数组）
                sub_comments_map = data.get("subCommentsMap", {})
                for parent_comment_id_str, sub_data in sub_comments_map.items():
                    sub_comments = sub_data.get("subComments", [])
                    for comment in sub_comments:
                        # 每条评论前检查任务状态
                        if await self.check_and_stop_if_needed():
                            return None

                        # 保存评论用户信息
                        author_id = comment.get("author_id")
                        await self._save_user_detail({
                            "user_id": str(author_id) if author_id else "",
                            "kwaiId": str(author_id) if author_id else "",
                            "user_name": comment.get("author_name"),
                            "headurl": comment.get("headurl"),
                        })

                        # 转换字段以适配 save_comment（time需要是unix时间戳秒）
                        timestamp_ms = comment.get("timestamp", 0)
                        time_ts = timestamp_ms // 1000 if timestamp_ms else None

                        adapted_comment = {
                            "comment_id": str(comment.get("comment_id", "")),
                            "user_name": comment.get("author_name"),
                            "user_headurl": comment.get("headurl"),
                            "content": comment.get("content"),
                            "like_count": comment.get("likedCount", 0),
                            "sub_comment_count": 0,
                            "time": time_ts,
                            "kwaiId": str(author_id) if author_id else None,
                            "target_user_name": comment.get("replyToUserName"),
                            "target_kwaiId": str(comment.get("reply_to")) if comment.get("reply_to") else None,
                        }
                        await self.save_comment(adapted_comment, self.task_id, note_id, parent_comment_id_str)
                        collected_comments_count += 1

                # 处理分页
                has_more = data.get("has_more", False)
                pcursor = data.get("pcursor")

                if not has_more or not pcursor or pcursor == "no_more":
                    break

                break  # 测试只采集第一页

            except Exception as e:
                logger.error(f"[Task {self.task_id}] 采集视频 {note_id} 评论出错: {e}")
                break

        return collected_comments_count

    async def run(self, keyword: str, sort: str, note_type: str, note_time: str = None):
        """
        执行采集任务

        Args:
            keyword: 搜索关键词
            sort: 排序方式 (快手暂不支持)
            note_type: 笔记类型 (快手暂不支持)
            note_time: 时间筛选 (快手暂不支持)
        """
        logger.info(f"[Task {self.task_id}] 开始采集任务: keyword={keyword}, sort={sort}, note_type={note_type}, note_time={note_time}")
        await self.update_task_status("RUNNING", progress=0)

        try:
            # 搜索视频并实时采集（每页搜完就采集，再进入下一页）
            page = 1
            total_notes = 0
            collected_notes = 0
            collected_comments = 0

            while True:
                # 阶段性检查数据库任务状态（每 3 分钟一次）
                if await self.check_and_stop_if_needed():
                    return

                logger.info(f"[Task {self.task_id}] 搜索第 {page} 页视频: keyword={keyword}")
                result = await self.ks_service.search_videos(
                    keyword=keyword,
                    page=page,
                )

                logger.info(f"[Task {self.task_id}] 搜索结果: code={result.get('code')}")

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 搜索失败: {result}")
                    await self.update_task_status("FAILED", error_msg=f"搜索失败: {result}")
                    return

                data = result.get("data", {})
                feeds = data.get("feeds", [])
                logger.info(f"[Task {self.task_id}] 第 {page} 页返回 {len(feeds)} 条数据")

                if not feeds:
                    break

                # 遍历当前页的视频，实时采集
                for feed in feeds:
                    if await self.check_and_stop_if_needed():
                        return

                    photo_id = str(feed.get("photo_id", ""))
                    if not photo_id:
                        continue

                    total_notes += 1

                    # 先采集并保存用户信息
                    user_data = {
                        "user_id": feed.get("user_id"),
                        "kwaiId": feed.get("kwaiId"),
                        "user_name": feed.get("user_name"),
                        "headurl": feed.get("headurl"),
                    }
                    await self._save_user_detail(user_data)

                    # 保存视频
                    caption = feed.get("caption", "")[:30]
                    logger.info(f"[Task {self.task_id}] [第{page}页 {total_notes}] 保存视频: {photo_id} - {caption}")
                    saved_note_id = await self.save_note(feed, self.task_id)
                    collected_notes += 1

                    # 采集评论：videoId 参数实际传 refer_photo_id
                    # refer_photo_id 在 bottomWeakStyle.actionUrl 的 extParams JSON 中
                    refer_photo_id = ""
                    action_url = feed.get("bottomEntryInfo", {}).get("bottomStyleInfo", {}).get("bottomWeakStyle", {}).get("actionUrl", "")
                    if action_url:
                        try:
                            ext_params_str = action_url.split("extParams=")[-1].split("&")[0]
                            ext_params = json.loads(ext_params_str)
                            refer_photo_id = ext_params.get("refer_photo_id", "")
                        except (IndexError, json.JSONDecodeError) as e:
                            logger.warning(f"[Task {self.task_id}] 解析 refer_photo_id 失败: actionUrl={action_url}, error={e}")
                    comment_result = await self.collect_comments_for_note(
                        saved_note_id, refer_photo_id, collected_comments
                    )
                    print(f"-- refer_photo_id: {refer_photo_id}， 采集结果: {comment_result}")

                    if comment_result is None:
                        return  # 已被停止
                    collected_comments = comment_result

                    # 更新进度
                    progress = int(total_notes * 80 / max(total_notes, 20)) if total_notes > 0 else 10
                    current_comments_count = await self._get_collected_comments_count()
                    await self.update_task_status(
                        "RUNNING",
                        progress=progress,
                        total_notes=total_notes,
                        collected_notes=collected_notes,
                        collected_comments=current_comments_count,
                    )

                    # 测试只采集第一页
                    break

                # 检查是否还有更多
                reco_pcursor = data.get("recoPcursor", "")
                if reco_pcursor == "no_more" or not reco_pcursor:
                    break

                page += 1

                # 测试只采集第一页
                break

            # 任务完成，从数据库查询实际评论数量
            final_comments_count = await self._get_collected_comments_count()
            logger.info(f"[Task {self.task_id}] 任务完成! 共采集 {collected_notes} 视频, {final_comments_count} 评论")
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
    platform: str = "ks",
):
    """运行采集任务的入口函数"""
    global _task_running
    running_key = f"{task_id}_{platform}"

    logger.info(f"[Task {task_id}] run_collection_task 被调用: keyword={keyword}, sort={sort}, note_type={note_type}, platform={platform}")

    if _task_running.get(running_key):
        logger.warning(f"[Task {task_id}] 平台 {platform} 任务已在运行中，忽略本次请求")
        return

    _task_running[running_key] = True

    try:
        processor = KSCollectionProcessor(db_pool, task_id)
        await processor.run(keyword, sort, note_type, note_time)
    finally:
        _task_running[running_key] = False
        logger.info(f"[Task {task_id}] 平台 {platform} 任务执行完毕，_task_running 已重置")


def stop_collection_task(task_id: str, platform: str = "ks"):
    """停止采集任务"""
    global _task_running
    running_key = f"{task_id}_{platform}"
    logger.info(f"[Task {task_id}] stop_collection_task 被调用，platform={platform}")
    _task_running[running_key] = False
