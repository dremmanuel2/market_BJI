"""
抖音数据采集服务
调用第三方抖音API进行数据采集
"""
import requests
import json
import asyncio
import time
import logging
from typing import Optional, Dict, Any, List

from ..core.config import get_settings

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')


def _clean_null_chars(data):
    """递归移除字典/列表中的\\x00字符，避免PostgreSQL text字段报错"""
    if isinstance(data, dict):
        return {k: _clean_null_chars(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [_clean_null_chars(item) for item in data]
    elif isinstance(data, str):
        return data.replace("\x00", "")
    return data


class DYService:
    """抖音API服务"""

    def __init__(self, token: str = None):
        """
        初始化抖音服务

        Args:
            token: 第三方抖音API访问令牌（如果不传则从配置读取）
        """
        settings = get_settings()
        self.token = token or settings.third_party.justone_token
        self.base_url = settings.third_party.justone_base_url
        logger.info(f"[DYService] init: token={'***' + self.token[-4:] if self.token else 'EMPTY'}, base_url={self.base_url}")
        self.headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json, text/plain, */*",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            "Accept-Encoding": "gzip, deflate",
            "Connection": "keep-alive",
            "Referer": "https://www.douyin.com",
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
                    logger.warning(f"[DYService] API限流({retry+1}/{retry_num})，等待{wait_time}秒后重试... path={path}, params={params}, result={result}")
                    await asyncio.sleep(wait_time)
                    continue

                return result
            except (Exception, ConnectionError) as e:
                if retry < retry_num - 1:
                    wait_time = (retry + 1) * 2
                    logger.warning(f"[DYService] 请求异常({retry+1}/{retry_num})，等待{wait_time}秒后重试... path={path}, error={e}")
                    await asyncio.sleep(wait_time)
                    continue
                raise

    async def search_videos(
        self,
        keyword: str,
        page: int = 1,
        sort_type: str = "_0",
        publish_time: str = "_0",
        duration: str = "_0",
        search_id: str = None,
    ) -> Dict[str, Any]:
        """
        搜索抖音视频

        Args:
            keyword: 搜索关键词
            page: 页码
            sort_type: 排序方式 (_0=综合, _1=点赞最多, _2=最新)
            publish_time: 发布时间 (_0=不限, _1=24小时, _7=7天, _180=6个月)
            duration: 视频时长 (_0=不限, _1=1分钟内, _2=1-5分钟, _3=5分钟以上)
            search_id: 搜索ID（翻页时必传）

        Returns:
            搜索结果
        """
        if keyword == "skh":
            logger.info(f"[DYService] 测试关键词 'skh'，返回mock数据")
            return self._get_mock_search_result()

        params = {
            "keyword": keyword,
            "page": str(page),
            "sortType": sort_type,
            "publishTime": publish_time,
            "duration": duration,
        }
        if search_id:
            params["searchId"] = search_id

        return await self._get("/api/douyin/search-video/v4", params)

    def _get_mock_search_result(self) -> Dict[str, Any]:
        """生成mock搜索结果，用于测试"""
        return {
            "code": 0,
            "message": "success",
            "data": {
                "business_data": [
                    {
                        "data": {
                            "aweme_info": {
                                "aweme_id": "56283084690",
                                "desc": "这是日复一日的测试视频内容",
                                "author": {
                                    "uid": "56283084690",
                                    "sec_uid": "test_sec_uid_56283084690",
                                    "nickname": "日复一日",
                                    "avatar_thumb": {
                                        "url_list": ["https://p26.douyinpic.com/aweme-avatar/tos-cn-i-0813c001_5d187ae5dff14f17a10829e271b8f76e~tplv-dy-shrink:64:64.jpeg?from=2956013662"]
                                    }
                                },
                                "statistics": {
                                    "digg_count": 100,
                                    "collect_count": 20,
                                    "comment_count": 5,
                                    "share_count": 3
                                }
                            },
                            "video_url": "https://example.com/video1.mp4",
                            "cover_url": "https://example.com/cover1.jpg"
                        }
                    },
                    {
                        "data": {
                            "aweme_info": {
                                "aweme_id": "86759655452",
                                "desc": "咕咕咕的日常分享视频",
                                "author": {
                                    "uid": "86759655452",
                                    "sec_uid": "test_sec_uid_86759655452",
                                    "nickname": "咕咕咕",
                                    "avatar_thumb": {
                                        "url_list": ["https://p26.douyinpic.com/aweme-avatar/tos-cn-i-0813c001_5d187ae5dff14f17a10829e271b8f76e~tplv-dy-shrink:64:64.jpeg?from=2956013662"]
                                    }
                                },
                                "statistics": {
                                    "digg_count": 200,
                                    "collect_count": 30,
                                    "comment_count": 10,
                                    "share_count": 8
                                }
                            },
                            "video_url": "https://example.com/video2.mp4",
                            "cover_url": "https://example.com/cover2.jpg"
                        }
                    }
                ],
                "search_id": "",
                "has_more": 0
            }
        }

    async def get_video_comments(
        self,
        aweme_id: str,
        page: int = 1,
    ) -> Dict[str, Any]:
        """
        获取视频评论

        Args:
            aweme_id: 视频aweme_id
            page: 页码

        Returns:
            评论列表数据
        """
        if aweme_id in ("56283084690", "86759655452"):
            comment_id_map = {
                "56283084690": "mock_comment_56283084690_1",
                "86759655452": "mock_comment_86759655452_1"
            }
            nickname_map = {
                "56283084690": "日复一日",
                "86759655452": "咕咕咕"
            }
            comment_id = comment_id_map.get(aweme_id, "mock_comment")
            nickname = nickname_map.get(aweme_id, "测试用户")
            return {
                "code": 0,
                "message": "success",
                "data": {
                    "comments": [
                        {
                            "cid": comment_id,
                            "text": f"这个视频真不错，{nickname}拍的很好",
                            "digg_count": 10,
                            "reply_comment_total": 0,
                            "create_time": 1715222400,
                            "user": {
                                "uid": aweme_id,
                                "sec_uid": f"test_sec_uid_{aweme_id}",
                                "nickname": nickname,
                                "avatar_thumb": {
                                    "url_list": ["https://p26.douyinpic.com/aweme-avatar/tos-cn-i-0813c001_5d187ae5dff14f17a10829e271b8f76e~tplv-dy-shrink:64:64.jpeg?from=2956013662"]
                                }
                            }
                        }
                    ],
                    "has_more": 0,
                    "cursor": 0
                }
            }

        params = {
            "awemeId": aweme_id,
            "page": str(page),
        }

        return await self._get("/api/douyin/get-video-comment/v1", params)

    async def get_video_sub_comments(
        self,
        comment_id: str,
        page: int = 1,
    ) -> Dict[str, Any]:
        """
        获取视频的二级评论（回复）

        Args:
            comment_id: 评论ID
            page: 分页页码

        Returns:
            子评论列表数据
        """
        params = {
            "commentId": comment_id,
            "page": str(page),
        }

        return await self._get("/api/douyin/get-video-sub-comment/v1", params)

    async def get_user_detail(
        self,
        sec_uid: str,
    ) -> Dict[str, Any]:
        """
        获取用户详情

        Args:
            sec_uid: 用户安全UID

        Returns:
            用户信息数据
        """
        if sec_uid and sec_uid.startswith("test_sec_uid_"):
            nickname_map = {
                "test_sec_uid_56283084690": "日复一日",
                "test_sec_uid_86759655452": "咕咕咕",
            }
            nickname = nickname_map.get(sec_uid, "测试用户")
            uid = sec_uid.split("_")[-1] if "_" in sec_uid else "0"
            return {
                "code": 0,
                "message": "success",
                "data": {
                    "user": {
                        "uid": uid,
                        "sec_uid": sec_uid,
                        "nickname": nickname,
                        "short_id": "123456",
                        "avatar_thumb": {"url_list": ["https://p26.douyinpic.com/aweme-avatar/tos-cn-i-0813c001_5d187ae5dff14f17a10829e271b8f76e~tplv-dy-shrink:64:64.jpeg?from=2956013662"]},
                        "gender": 1,
                        "signature": "这是测试用户",
                        "country": "中国",
                        "province": "北京",
                        "city": "北京",
                        "district": "朝阳区",
                        "follower_count": 1000,
                        "following_count": 100,
                        "total_favorited": 5000,
                        "aweme_count": 50,
                        "verified": False
                    }
                }
            }

        params = {
            "secUid": sec_uid,
        }

        return await self._get("/api/douyin/get-user-detail/v3", params)

    async def get_video_detail(
        self,
        aweme_id: str,
    ) -> Dict[str, Any]:
        """
        获取视频详情

        Args:
            aweme_id: 视频aweme_id

        Returns:
            视频详情数据
        """
        if aweme_id in ("56283084690", "86759655452"):
            logger.info(f"[DYService] 测试aweme_id {aweme_id}，返回mock视频详情")
            return {
                "code": 0,
                "message": "success",
                "data": {
                    "video_url": f"https://example.com/video/{aweme_id}.mp4",
                    "cover_url": f"https://example.com/cover/{aweme_id}.jpg"
                }
            }

        params = {
            "videoId": aweme_id,
        }

        return await self._get("/api/douyin/get-video-detail/v2", params)


class DYCollectionProcessor:
    """抖音数据采集处理器"""

    def __init__(self, db_pool, task_id: str):
        self.dy_service = DYService()  # token从配置读取
        self.db_pool = db_pool
        self.task_id = task_id
        self._last_status_check: float = time.time()
        self._status_check_interval: float = 10  # 10秒检查一次

    async def check_task_status_from_db(self) -> Optional[str]:
        """从数据库检查任务当前状态，返回 dy_status 字段或 None"""
        query = 'SELECT dy_status FROM "CollectionTask" WHERE id = $1'
        async with self.db_pool.acquire() as conn:
            row = await conn.fetchrow(query, self.task_id)
        return row["dy_status"] if row else None

    def _should_stop(self, current_status: str) -> bool:
        """根据数据库中的任务状态判断是否应该停止采集"""
        return current_status in ("STOPPED", "FAILED", "DELETED")

    async def check_and_stop_if_needed(self) -> bool:
        """
        阶段性检查数据库任务状态（每 10 秒一次）。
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
        """更新任务状态（抖音平台）"""
        updates = ["dy_status = $2", "updated_at = NOW()"]
        params = [self.task_id, status]
        param_idx = 3

        if progress is not None:
            updates.append(f"dy_progress = ${param_idx}")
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

    async def save_note(self, video_data: Dict[str, Any], task_id: str) -> str:
        """保存视频到数据库"""
        aweme_info = video_data.get("aweme_info", {})
        aweme_id = str(aweme_info.get("aweme_id", ""))
        author = aweme_info.get("author", {})

        if not aweme_id:
            raise ValueError(f"视频aweme_id为空，无法保存")

        caption = str(aweme_info.get("desc", ""))[:50].replace("\x00", "")
        nickname = str(author.get("nickname", "")).replace("\x00", "")
        uid = str(author.get("uid", ""))
        sec_uid = str(author.get("sec_uid", "")).replace("\x00", "")
        short_id = str(author.get("short_id", "")).replace("\x00", "")
        signature = str(author.get("signature", "")).replace("\x00", "")
        avatar_url = ""
        avatar_list = author.get("avatar_thumb", {}).get("url_list", [])
        if avatar_list:
            avatar_url = avatar_list[0]

        video_url = video_data.get("video_url", "")
        cover_url = video_data.get("cover_url", "")

        # 获取互动数据
        statistics = aweme_info.get("statistics", {})
        liked_count = statistics.get("digg_count", 0)
        comment_count = statistics.get("comment_count", 0)
        share_count = statistics.get("share_count", 0)
        collect_count = statistics.get("collect_count", 0)
        forward_count = statistics.get("forward_count", 0)
        play_count = statistics.get("play_count", 0)

        # 发布时间
        create_time = aweme_info.get("create_time", 0)

        logger.info(f"[Task {task_id}] 保存视频: aweme_id={aweme_id}, user={nickname}, caption={caption}")

        query = '''
            INSERT INTO "DYNote" (
                id, task_id, title, description, type,
                liked_count, collected_count, comments_count, shared_count,
                forward_count, view_count, timestamp,
                user_id, user_sec_uid, user_nickname, user_short_id, user_avatar,
                user_verified, video_url, cover_url, raw_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)
            ON CONFLICT (id) DO UPDATE SET
                liked_count = EXCLUDED.liked_count,
                comments_count = EXCLUDED.comments_count,
                view_count = EXCLUDED.view_count,
                raw_data = EXCLUDED.raw_data
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(
                query,
                aweme_id,
                task_id,
                caption[:30] if caption else None,  # title
                caption,  # description
                "video",  # type
                liked_count,
                collect_count,
                comment_count,
                share_count,
                forward_count,
                play_count,
                create_time,
                uid if uid else None,
                sec_uid if sec_uid else None,
                nickname,
                short_id if short_id else None,
                avatar_url if avatar_url else None,
                bool(author.get("verified", False)),
                video_url if video_url else None,
                cover_url if cover_url else None,
                json.dumps(_clean_null_chars(video_data)),
            )

        return aweme_id

    async def save_comment(self, comment_data: Dict[str, Any], task_id: str, note_id: str, parent_comment_id: str = None):
        """保存评论到数据库"""
        comment_id = str(comment_data.get("cid", ""))
        if not comment_id:
            comment_id = f"{task_id}_{note_id}_{hash(str(comment_data))}"

        user = comment_data.get("user", {})
        content = str(comment_data.get("text", ""))[:50]
        nickname = str(user.get("nickname", "匿名")).replace("\x00", "")
        uid = str(user.get("uid", "")).replace("\x00", "")
        sec_uid = str(user.get("sec_uid", "")).replace("\x00", "")
        unique_id = str(user.get("unique_id", "")).replace("\x00", "")
        avatar_url = ""
        avatar_list = user.get("avatar_thumb", {}).get("url_list", [])
        if avatar_list:
            avatar_url = avatar_list[0].replace(".heic", ".jpeg")

        logger.info(f"[Task {task_id}] 保存评论: id={comment_id}, note={note_id}, user={nickname}, content={content}")
        logger.info(f"[Task {task_id}] save_comment 参数: comment_data.keys={list(comment_data.keys())}, user={user}")

        query = '''
            INSERT INTO "DYComment" (
                id, task_id, note_id, parent_comment_id, content,
                like_count, sub_comment_count, time,
                user_uid, user_sec_uid, user_nickname, user_unique_id, user_avatar,
                target_user_nickname, raw_data
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            ON CONFLICT (id) DO UPDATE SET
                task_id = EXCLUDED.task_id,
                like_count = EXCLUDED.like_count
        '''

        async with self.db_pool.acquire() as conn:
            try:
                await conn.execute(
                    query,
                    comment_id,
                    task_id,
                    note_id,
                    parent_comment_id,
                    comment_data.get("text"),
                    comment_data.get("digg_count", 0),
                    comment_data.get("reply_comment_total", 0),
                    comment_data.get("create_time"),
                    uid if uid else None,
                    sec_uid if sec_uid else None,
                    nickname,
                    unique_id if unique_id else None,
                    avatar_url if avatar_url else None,
                    None,  # target_user_nickname - 需要从reply_id获取，暂用None
                    json.dumps(comment_data),
                )
                logger.info(f"[Task {task_id}] INSERT 成功: comment_id={comment_id}")
            except Exception as e:
                logger.error(f"[Task {task_id}] INSERT 失败: comment_id={comment_id}, error={e}")

    async def _user_exists_in_db(self, sec_uid: str) -> bool:
        """检查用户是否已存在于数据库DYUser表中（按sec_uid）"""
        try:
            async with self.db_pool.acquire() as conn:
                result = await conn.fetchrow(
                    'SELECT 1 FROM "DYUser" WHERE sec_uid = $1', sec_uid
                )
                return result is not None
        except Exception as e:
            logger.warning(f"[User] 检查用户存在性失败: sec_uid={sec_uid}, error={e}")
            return False

    async def _get_collected_comments_count(self) -> int:
        """从数据库查询该任务下实际采集的评论数量"""
        try:
            async with self.db_pool.acquire() as conn:
                result = await conn.fetchrow(
                    'SELECT COUNT(*) as count FROM "DYComment" WHERE task_id = $1', self.task_id
                )
                return result["count"] if result else 0
        except Exception as e:
            logger.warning(f"[Task {self.task_id}] 查询评论数量失败: error={e}")
            return 0

    async def _save_user_detail(self, user_data: Dict[str, Any]):
        """
        统一的用户详情保存函数：
        1. 检查用户是否已存在（按sec_uid查重）
        2. 不存在则调用API获取完整信息并保存
        3. API失败则保存最小化用户记录作为兜底
        """
        sec_uid = user_data.get("sec_uid", "")
        uid = user_data.get("uid", "")
        nickname = user_data.get("nickname", "")
        if not sec_uid and not uid:
            return

        # 1. 先检查用户是否已存在于数据库（按sec_uid查重）
        if sec_uid and await self._user_exists_in_db(sec_uid):
            logger.info(f"[User] 用户已存在，跳过: sec_uid={sec_uid}")
            return

        # 2. 添加延迟，避免API限流
        await asyncio.sleep(2)

        # 3. 调用用户详情API获取完整信息
        user_saved = False
        if sec_uid:
            user_result = await self.dy_service.get_user_detail(sec_uid)
            if user_result.get("code") == 0:
                await self.save_user(user_result.get("data", {}))
                user_saved = True
                logger.info(f"[User] 保存用户成功: sec_uid={sec_uid}")

        # 4. 如果用户API全部失败，保存最小化用户记录作为兜底
        if not user_saved:
            await self._save_user_minimal(user_data)

    async def _save_user_minimal(self, user_data: Dict[str, Any]):
        """保存最小化用户记录（仅包含基本信息的兜底保存）"""
        sec_uid = user_data.get("sec_uid", "")
        uid = user_data.get("uid", "")
        nickname = user_data.get("nickname", "")
        avatar_url = ""
        if isinstance(user_data.get("avatar_thumb"), dict):
            avatar_list = user_data.get("avatar_thumb", {}).get("url_list", [])
            if avatar_list:
                avatar_url = avatar_list[0].replace(".heic", ".jpeg")
        else:
            avatar_url = user_data.get("avatar", "").replace(".heic", ".jpeg") if user_data.get("avatar") else ""

        if not sec_uid and not uid:
            return

        query = '''
            INSERT INTO "DYUser" (uid, sec_uid, nickname, avatar)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (sec_uid) DO UPDATE SET
                nickname = COALESCE(EXCLUDED.nickname, "DYUser".nickname),
                avatar = COALESCE(EXCLUDED.avatar, "DYUser".avatar)
        '''

        try:
            async with self.db_pool.acquire() as conn:
                await conn.execute(
                    query,
                    uid if uid else None,
                    sec_uid if sec_uid else None,
                    nickname,
                    avatar_url if avatar_url else None,
                )
            logger.info(f"[User] 保存最小化用户: uid={uid}, sec_uid={sec_uid}")
        except Exception as e:
            logger.warning(f"[User] 保存最小化用户失败: uid={uid}, sec_uid={sec_uid}, error={e}")

    async def save_user(self, user_data: Dict[str, Any]):
        """保存用户信息到数据库"""
        user = user_data.get("user", user_data)
        sec_uid = str(user.get("sec_uid", "")).replace("\x00", "")
        uid = str(user.get("uid", "")).replace("\x00", "")
        nickname = str(user.get("nickname", "")).replace("\x00", "")
        short_id = str(user.get("short_id", "")).replace("\x00", "")
        signature = str(user.get("signature", "")).replace("\x00", "")

        avatar_url = ""
        avatar_large = ""
        avatar_list = user.get("avatar_thumb", {}).get("url_list", []) if isinstance(user.get("avatar_thumb"), dict) else []
        if avatar_list:
            avatar_url = avatar_list[0].replace(".heic", ".jpeg")

        gender = user.get("gender", 0)

        logger.info(f"[User] 保存用户: uid={uid}, sec_uid={sec_uid}, nickname={nickname}")

        query = '''
            INSERT INTO "DYUser" (
                uid, sec_uid, nickname, short_id, avatar, avatar_large,
                gender, signature, country, province, city, district,
                fans, follows, liked, video_count, verified
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
            ON CONFLICT (sec_uid) DO UPDATE SET
                nickname = EXCLUDED.nickname,
                fans = EXCLUDED.fans,
                follows = EXCLUDED.follows
        '''

        async with self.db_pool.acquire() as conn:
            await conn.execute(
                query,
                uid if uid else None,
                sec_uid if sec_uid else None,
                nickname,
                short_id if short_id else None,
                avatar_url if avatar_url else None,
                avatar_large if avatar_large else None,
                gender,
                signature,
                user.get("country", ""),
                user.get("province", ""),
                user.get("city", ""),
                user.get("district", ""),
                user.get("follower_count", 0),
                user.get("following_count", 0),
                user.get("total_favorited", 0),
                user.get("aweme_count", 0),
                bool(user.get("verified", False)),
            )

    async def collect_comments_for_note(
        self,
        note_id: str,
        aweme_id: str,
        collected_comments_count: int = 0,
    ) -> Optional[int]:
        """采集单个视频的所有评论，返回 None 表示已被停止"""
        if not aweme_id:
            logger.info(f"[Task {self.task_id}] aweme_id 为空，跳过评论采集: note_id={note_id}")
            return collected_comments_count

        cursor = 1
        has_more = True

        while has_more:
            # 检查任务状态
            if await self.check_and_stop_if_needed():
                return None

            try:
                result = await self.dy_service.get_video_comments(aweme_id, cursor)
                logger.info(f"[Task {self.task_id}] get_video_comments 返回: code={result.get('code')}, comments_count={len(result.get('data', {}).get('comments', []))}")

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 获取评论失败: code={result.get('code')}, msg={result.get('message')}")
                    break

                data = result.get("data", {})
                comments = data.get("comments", [])
                logger.info(f"[Task {self.task_id}] comments 列表长度: {len(comments)}")

                for comment in comments:
                    logger.info(f"[Task {self.task_id}] 遍历评论: comment={comment}")
                    # 每条评论前检查任务状态
                    if await self.check_and_stop_if_needed():
                        return None

                    # 保存评论用户信息
                    user = comment.get("user", {})
                    await self._save_user_detail({
                        "uid": user.get("uid"),
                        "sec_uid": user.get("sec_uid"),
                        "nickname": user.get("nickname"),
                        "avatar_thumb": user.get("avatar_thumb"),
                    })

                    await self.save_comment(comment, self.task_id, note_id)
                    collected_comments_count += 1
                    logger.info(f"[Task {self.task_id}] 评论已保存，当前累计: {collected_comments_count}")

                    # 如果有子评论，采集子评论
                    sub_count = comment.get("reply_comment_total", 0)
                    if sub_count > 0:
                        sub_result = await self.collect_sub_comments(
                            note_id, comment.get("cid"), collected_comments_count
                        )
                        if sub_result is None:
                            return None
                        collected_comments_count = sub_result

                # 处理分页
                has_more = bool(data.get("has_more", 0))
                cursor = data.get("cursor", 0)

                if not has_more:
                    break

            except Exception as e:
                logger.error(f"[Task {self.task_id}] 采集视频 {note_id} 评论出错: {e}")
                break

        return collected_comments_count

    async def collect_sub_comments(
        self,
        note_id: str,
        comment_id: str,
        collected_comments_count: int = 0,
    ) -> Optional[int]:
        """采集二级评论（回复），返回 None 表示已被停止"""
        cursor = 1
        has_more = True

        try:
            while has_more:
                # 检查任务状态
                if await self.check_and_stop_if_needed():
                    return None

                await asyncio.sleep(2)  # 避免限流
                result = await self.dy_service.get_video_sub_comments(comment_id, cursor)

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 获取子评论失败: code={result.get('code')}, msg={result.get('message')}")
                    break

                data = result.get("data", {})
                comments = data.get("comments", [])

                for comment in comments:
                    # 每条子评论前检查任务状态
                    if await self.check_and_stop_if_needed():
                        return None

                    # 保存评论用户信息
                    user = comment.get("user", {})
                    await self._save_user_detail({
                        "uid": user.get("uid"),
                        "sec_uid": user.get("sec_uid"),
                        "nickname": user.get("nickname"),
                        "avatar_thumb": user.get("avatar_thumb"),
                    })

                    await self.save_comment(comment, self.task_id, note_id, comment_id)
                    collected_comments_count += 1

                has_more = bool(data.get("has_more", 0))
                cursor = data.get("cursor", 0)

        except Exception as e:
            logger.error(f"[Task {self.task_id}] 采集视频 {note_id} 子评论出错: {e}")
            return None

        return collected_comments_count

    async def run(self, keyword: str, sort: str, note_type: str, note_time: str = None):
        """
        执行采集任务

        Args:
            keyword: 搜索关键词
            sort: 排序方式 (_0=综合, _1=点赞最多, _2=最新)
            note_type: 笔记类型 (抖音暂不支持，兼容处理)
            note_time: 时间筛选 (_0=不限, _1=24小时, _7=7天, _180=6个月)
        """
        logger.info(f"[Task {self.task_id}] 开始采集任务: keyword={keyword}, sort={sort}, note_type={note_type}, note_time={note_time}")
        await self.update_task_status("RUNNING", progress=0)

        # 映射排序参数
        sort_type_map = {
            "general": "_0",
            "popularity_descending": "_1",
            "time_descending": "_2",
        }
        dy_sort = sort_type_map.get(sort, "_0")

        # 映射时间参数
        time_map = {
            None: "_0",
            "_0": "_0",
            "_1": "_1",
            "_7": "_7",
            "_180": "_180",
        }
        dy_time = time_map.get(note_time, "_0")

        try:
            page = 1
            total_notes = 0
            collected_notes = 0
            collected_comments = 0
            search_id = None

            while True:
                # 阶段性检查数据库任务状态
                if await self.check_and_stop_if_needed():
                    return

                logger.info(f"[Task {self.task_id}] 搜索第 {page} 页视频: keyword={keyword}")
                result = await self.dy_service.search_videos(
                    keyword=keyword,
                    page=page,
                    sort_type=dy_sort,
                    publish_time=dy_time,
                    search_id=search_id,
                )

                logger.info(f"[Task {self.task_id}] 搜索结果: code={result.get('code')}")

                if result.get("code") != 0:
                    logger.error(f"[Task {self.task_id}] 搜索失败: {result}")
                    await self.update_task_status("FAILED", error_msg=f"搜索失败: {result}")
                    return

                data = result.get("data", {})
                business_data = data.get("business_data", [])
                logger.info(f"[Task {self.task_id}] 第 {page} 页返回 {len(business_data)} 条数据")

                if not business_data:
                    break

                # 遍历当前页的视频，实时采集
                for item in business_data:
                    if await self.check_and_stop_if_needed():
                        return

                    aweme_info = item.get("data", {}).get("aweme_info", {})
                    aweme_id = aweme_info.get("aweme_id")

                    if not aweme_id:
                        continue

                    total_notes += 1

                    # 先采集并保存用户信息
                    author = aweme_info.get("author", {})
                    user_data = {
                        "uid": author.get("uid"),
                        "sec_uid": author.get("sec_uid"),
                        "nickname": author.get("nickname"),
                        "avatar_thumb": author.get("avatar_thumb"),
                    }
                    await self._save_user_detail(user_data)

                    # 获取视频详情（包含视频URL等）
                    video_url = ""
                    cover_url = ""
                    try:
                        detail_result = await self.dy_service.get_video_detail(aweme_id)
                        if detail_result.get("code") == 0:
                            detail_data = detail_result.get("data", {})
                            video_url = detail_data.get("video_url", "")
                            cover_url = detail_data.get("cover_url", "")
                    except Exception as e:
                        logger.warning(f"[Task {self.task_id}] 获取视频详情失败: aweme_id={aweme_id}, error={e}")

                    # 添加视频URL和封面URL到数据结构
                    item["video_url"] = video_url
                    item["cover_url"] = cover_url

                    # 保存视频
                    caption = aweme_info.get("desc", "")[:30]
                    logger.info(f"[Task {self.task_id}] [第{page}页 {total_notes}] 保存视频: {aweme_id} - {caption}")
                    saved_note_id = await self.save_note(item.get("data", {}), self.task_id)
                    collected_notes += 1

                    # 采集评论
                    comment_result = await self.collect_comments_for_note(
                        saved_note_id, aweme_id, collected_comments
                    )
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

                # 检查是否还有更多
                if len(business_data) < 10:
                    break

                page += 1
                # 保存search_id用于翻页
                search_id = data.get("search_id")
                if not search_id:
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
    platform: str = "dy",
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
        processor = DYCollectionProcessor(db_pool, task_id)
        await processor.run(keyword, sort, note_type, note_time)
    finally:
        _task_running[running_key] = False
        logger.info(f"[Task {task_id}] 平台 {platform} 任务执行完毕，_task_running 已重置")


def stop_collection_task(task_id: str, platform: str = "dy"):
    """停止采集任务"""
    global _task_running
    running_key = f"{task_id}_{platform}"
    logger.info(f"[Task {task_id}] stop_collection_task 被调用，platform={platform}")
    _task_running[running_key] = False