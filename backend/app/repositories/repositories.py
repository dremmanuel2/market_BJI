"""
Repository 层 - 数据访问封装
"""
from typing import Any, List, Optional, Tuple
from datetime import datetime

from peewee import chunked

from app.db.database import get_sync_db
from app.models.models import (
    User, Company, SocialAccount, WechatAccount,
    ContentTopic, Material, VideoProject, DigitalHuman,
    Lead, LeadTask, CustomerTag, LeadTag,
    AIEmployee, QuickReply, SalesScript,
    KnowledgeBase, Task as TaskModel,
    BatchMessageTemplate, BatchSendRecord, BatchSendStrategy,
)


class BaseRepository:
    """Repository 基类"""

    model = None

    def __init__(self):
        self.db = get_sync_db()

    def get_by_id(self, id: int) -> Optional[Any]:
        """根据 ID 获取"""
        return self.model.get_or_none(self.model.id == id)

    def get_all(self, limit: int = 100, offset: int = 0) -> List[Any]:
        """获取所有"""
        return list(self.model.select().limit(limit).offset(offset))

    def create(self, **kwargs) -> Any:
        """创建"""
        return self.model.create(**kwargs)

    def update(self, id: int, **kwargs) -> Optional[Any]:
        """更新"""
        obj = self.get_by_id(id)
        if obj:
            for key, value in kwargs.items():
                if value is not None:
                    setattr(obj, key, value)
            obj.save()
        return obj

    def delete(self, id: int) -> bool:
        """删除"""
        obj = self.get_by_id(id)
        if obj:
            return obj.delete_instance()
        return False

    def count(self) -> int:
        """计数"""
        return self.model.select().count()


class UserRepository(BaseRepository):
    """用户 Repository"""

    model = User

    def get_by_email(self, email: str) -> Optional[User]:
        """根据邮箱获取"""
        return self.model.get_or_none(self.model.email == email)

    def get_by_company(self, company_id: int, limit: int = 100, offset: int = 0) -> List[User]:
        """根据公司获取用户"""
        return list(self.model.select().where(self.model.company == company_id).limit(limit).offset(offset))


class CompanyRepository(BaseRepository):
    """公司 Repository"""

    model = Company


class SocialAccountRepository(BaseRepository):
    """社交账号 Repository"""

    model = SocialAccount

    def get_by_platform(self, platform: str, company_id: int) -> List[SocialAccount]:
        """根据平台获取"""
        return list(self.model.select().where(
            (self.model.platform == platform) & (self.model.company == company_id)
        ))

    def get_by_status(self, status: str, company_id: int) -> List[SocialAccount]:
        """根据状态获取"""
        return list(self.model.select().where(
            (self.model.status == status) & (self.model.company == company_id)
        ))


class ContentTopicRepository(BaseRepository):
    """内容选题 Repository"""

    model = ContentTopic

    def get_by_status(self, status: str, company_id: int) -> List[ContentTopic]:
        """根据状态获取"""
        return list(self.model.select().where(
            (self.model.status == status) & (self.model.company == company_id)
        ))

    def get_by_company(self, company_id: int, limit: int = 100, offset: int = 0) -> List[ContentTopic]:
        """根据公司获取"""
        return list(self.model.select().where(
            self.model.company == company_id
        ).limit(limit).offset(offset))


class MaterialRepository(BaseRepository):
    """素材 Repository"""

    model = Material

    def get_by_type(self, material_type: str, company_id: int) -> List[Material]:
        """根据类型获取"""
        return list(self.model.select().where(
            (self.model.type == material_type) & (self.model.company == company_id)
        ))


class VideoProjectRepository(BaseRepository):
    """视频项目 Repository"""

    model = VideoProject

    def get_by_status(self, status: str, company_id: int) -> List[VideoProject]:
        """根据状态获取"""
        return list(self.model.select().where(
            (self.model.status == status) & (self.model.company == company_id)
        ))

    def get_by_user(self, user_id: int, company_id: int) -> List[VideoProject]:
        """根据用户获取"""
        return list(self.model.select().where(
            (self.model.user == user_id) & (self.model.company == company_id)
        ))


class LeadRepository(BaseRepository):
    """线索 Repository"""

    model = Lead

    def get_by_status(self, status: str, company_id: int) -> List[Lead]:
        """根据状态获取"""
        return list(self.model.select().where(
            (self.model.status == status) & (self.model.company == company_id)
        ))

    def get_by_company(self, company_id: int, limit: int = 100, offset: int = 0) -> List[Lead]:
        """根据公司获取"""
        return list(self.model.select().where(
            self.model.company == company_id
        ).limit(limit).offset(offset))

    def search(self, company_id: int, keyword: str, limit: int = 100) -> List[Lead]:
        """搜索线索"""
        return list(self.model.select().where(
            (self.model.company == company_id) &
            (self.model.name.contains(keyword) | self.model.phone.contains(keyword) | self.model.company.contains(keyword))
        ).limit(limit))


class CustomerTagRepository(BaseRepository):
    """客户标签 Repository"""

    model = CustomerTag

    def get_by_company(self, company_id: int) -> List[CustomerTag]:
        """根据公司获取"""
        return list(self.model.select().where(self.model.company == company_id))


class KnowledgeBaseRepository(BaseRepository):
    """知识库 Repository"""

    model = KnowledgeBase

    def get_by_category(self, category: str, company_id: int) -> List[KnowledgeBase]:
        """根据分类获取"""
        return list(self.model.select().where(
            (self.model.category == category) & (self.model.company == company_id)
        ))

    def search(self, company_id: int, keyword: str, limit: int = 10) -> List[KnowledgeBase]:
        """搜索知识"""
        return list(self.model.select().where(
            (self.model.company == company_id) &
            (self.model.question.contains(keyword) | self.model.answer.contains(keyword))
        ).limit(limit))


class SalesScriptRepository(BaseRepository):
    """销售话术 Repository"""

    model = SalesScript

    def get_by_category(self, category: str, company_id: int) -> List[SalesScript]:
        """根据分类获取"""
        return list(self.model.select().where(
            (self.model.category == category) & (self.model.company == company_id)
        ))


class AIEmployeeRepository(BaseRepository):
    """AI员工 Repository"""

    model = AIEmployee

    def get_by_type(self, emp_type: str, company_id: int) -> List[AIEmployee]:
        """根据类型获取"""
        return list(self.model.select().where(
            (self.model.type == emp_type) & (self.model.company == company_id)
        ))


class QuickReplyRepository(BaseRepository):
    """快捷回复 Repository"""

    model = QuickReply

    def get_by_keyword(self, keyword: str, company_id: int) -> Optional[QuickReply]:
        """根据关键词获取"""
        return self.model.get_or_none(
            (self.model.keyword == keyword) & (self.model.company == company_id)
        )

    def search(self, keyword: str, company_id: int) -> List[QuickReply]:
        """搜索"""
        return list(self.model.select().where(
            (self.model.company == company_id) &
            self.model.keyword.contains(keyword)
        ))


class BatchMessageTemplateRepository(BaseRepository):
    """批量消息模板 Repository"""

    model = BatchMessageTemplate

    def get_by_company(self, company_id: int) -> List[BatchMessageTemplate]:
        """根据公司获取"""
        return list(self.model.select().where(self.model.company == company_id))

    def get_by_category(self, category: str, company_id: int) -> List[BatchMessageTemplate]:
        """根据分类获取"""
        return list(self.model.select().where(
            (self.model.category == category) & (self.model.company == company_id)
        ))

    def increment_usage(self, template_id: str) -> None:
        """增加使用次数"""
        obj = self.get_by_id(template_id)
        if obj:
            obj.usage_count = (obj.usage_count or 0) + 1
            obj.save()


class BatchSendRecordRepository(BaseRepository):
    """批量发送记录 Repository"""

    model = BatchSendRecord

    def get_by_lead(self, lead_id: str, company_id: int) -> List[BatchSendRecord]:
        """根据线索获取发送记录"""
        return list(self.model.select().where(
            (self.model.lead_id == lead_id) & (self.model.company == company_id)
        ))

    def get_by_company(self, company_id: int, limit: int = 100) -> List[BatchSendRecord]:
        """根据公司获取发送记录"""
        return list(self.model.select().where(
            self.model.company == company_id
        ).limit(limit))

    def get_stats_by_company(self, company_id: int) -> dict:
        """获取公司的发送统计"""
        total = self.model.select().where(self.model.company == company_id).count()
        sent = self.model.select().where(
            (self.model.company == company_id) & (self.model.status == 'SENT')
        ).count()
        delivered = self.model.select().where(
            (self.model.company == company_id) & (self.model.status == 'DELIVERED')
        ).count()
        replied = self.model.select().where(
            (self.model.company == company_id) & (self.model.status == 'REPLIED')
        ).count()
        failed = self.model.select().where(
            (self.model.company == company_id) & (self.model.status == 'FAILED')
        ).count()
        return {
            'total': total,
            'sent': sent,
            'delivered': delivered,
            'replied': replied,
            'failed': failed
        }


class BatchSendStrategyRepository(BaseRepository):
    """发送策略 Repository"""

    model = BatchSendStrategy

    def get_by_company(self, company_id: int) -> List[BatchSendStrategy]:
        """根据公司获取"""
        return list(self.model.select().where(self.model.company == company_id))

    def get_active(self, company_id: int) -> List[BatchSendStrategy]:
        """获取激活的策略"""
        return list(self.model.select().where(
            (self.model.status == 'ACTIVE') & (self.model.company == company_id)
        ))
