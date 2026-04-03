"""
Service 层 - 业务逻辑
"""
from typing import List, Optional, Tuple

from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token, decode_token
from app.core.exceptions import (
    NotFoundError, ValidationError, UnauthorizedError, ConflictError,
)
from app.repositories.repositories import (
    UserRepository, CompanyRepository, SocialAccountRepository,
    ContentTopicRepository, MaterialRepository, VideoProjectRepository,
    LeadRepository, CustomerTagRepository, KnowledgeBaseRepository,
    SalesScriptRepository, AIEmployeeRepository, QuickReplyRepository,
)


class AuthService:
    """认证服务"""

    def __init__(self):
        self.user_repo = UserRepository()
        self.company_repo = CompanyRepository()

    def register(self, email: str, password: str, name: Optional[str] = None) -> dict:
        """注册用户"""
        # 检查邮箱是否已存在
        if self.user_repo.get_by_email(email):
            raise ConflictError("该邮箱已被注册")

        # 创建公司
        company = self.company_repo.create(name=f"{name or email}的公司")

        # 创建用户
        user = self.user_repo.create(
            email=email,
            name=name or email.split("@")[0],
            password_hash=get_password_hash(password),
            company=company.id,
            role="ADMIN",
        )

        # 生成 Token
        token_data = {"sub": str(user.id), "email": user.email}
        return {
            "user": self._user_to_dict(user),
            "access_token": create_access_token(token_data),
            "refresh_token": create_refresh_token(token_data),
        }

    def login(self, email: str, password: str) -> dict:
        """登录"""
        user = self.user_repo.get_by_email(email)
        if not user or not verify_password(password, user.password_hash or ""):
            raise UnauthorizedError("邮箱或密码错误")

        if not user.company:
            raise UnauthorizedError("用户未关联公司")

        # 生成 Token
        token_data = {"sub": str(user.id), "email": user.email}
        return {
            "user": self._user_to_dict(user),
            "access_token": create_access_token(token_data),
            "refresh_token": create_refresh_token(token_data),
        }

    def refresh_token(self, refresh_token: str) -> dict:
        """刷新 Token"""
        payload = decode_token(refresh_token)
        if not payload or payload.get("type") != "refresh":
            raise UnauthorizedError("无效的刷新令牌")

        user_id = payload.get("sub")
        user = self.user_repo.get_by_id(int(user_id))
        if not user:
            raise UnauthorizedError("用户不存在")

        token_data = {"sub": str(user.id), "email": user.email}
        return {
            "access_token": create_access_token(token_data),
            "refresh_token": create_refresh_token(token_data),
        }

    def _user_to_dict(self, user) -> dict:
        return {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "avatar": user.avatar,
            "role": user.role,
            "company_id": user.company,
        }


class UserService:
    """用户服务"""

    def __init__(self):
        self.repo = UserRepository()

    def get_by_id(self, user_id: int) -> dict:
        """获取用户"""
        user = self.repo.get_by_id(user_id)
        if not user:
            raise NotFoundError("用户", str(user_id))
        return self._user_to_dict(user)

    def get_by_email(self, email: str) -> Optional[dict]:
        """根据邮箱获取"""
        user = self.repo.get_by_email(email)
        return self._user_to_dict(user) if user else None

    def update(self, user_id: int, **kwargs) -> dict:
        """更新用户"""
        user = self.repo.update(user_id, **kwargs)
        if not user:
            raise NotFoundError("用户", str(user_id))
        return self._user_to_dict(user)

    def _user_to_dict(self, user) -> dict:
        return {
            "id": user.id,
            "email": user.email,
            "name": user.name,
            "avatar": user.avatar,
            "role": user.role,
            "status": user.status,
            "company_id": user.company,
            "created_at": user.created_at,
        }


class SocialAccountService:
    """社交账号服务"""

    def __init__(self):
        self.repo = SocialAccountRepository()

    def get_all(self, company_id: int) -> List[dict]:
        """获取所有账号"""
        accounts = self.repo.get_all(limit=500)
        return [self._account_to_dict(a) for a in accounts if a.company_id == company_id]

    def get_by_platform(self, platform: str, company_id: int) -> List[dict]:
        """根据平台获取"""
        accounts = self.repo.get_by_platform(platform, company_id)
        return [self._account_to_dict(a) for a in accounts]

    def create(self, company_id: int, **kwargs) -> dict:
        """创建账号"""
        account = self.repo.create(company=company_id, **kwargs)
        return self._account_to_dict(account)

    def update_status(self, account_id: int, status: str) -> dict:
        """更新状态"""
        account = self.repo.update(account_id, status=status)
        if not account:
            raise NotFoundError("社交账号", str(account_id))
        return self._account_to_dict(account)

    def _account_to_dict(self, account) -> dict:
        return {
            "id": account.id,
            "platform": account.platform,
            "account_name": account.account_name,
            "account_id": account.account_id,
            "avatar": account.avatar,
            "status": account.status,
            "company_id": account.company_id,
            "assignee_id": account.assignee_id,
        }


class ContentTopicService:
    """内容选题服务"""

    def __init__(self):
        self.repo = ContentTopicRepository()

    def get_all(self, company_id: int, limit: int = 100, offset: int = 0) -> Tuple[List[dict], int]:
        """获取所有选题"""
        topics = self.repo.get_by_company(company_id, limit, offset)
        total = self.repo.count()
        return [self._topic_to_dict(t) for t in topics], total

    def get_by_id(self, topic_id: int) -> dict:
        """获取选题"""
        topic = self.repo.get_by_id(topic_id)
        if not topic:
            raise NotFoundError("选题", str(topic_id))
        return self._topic_to_dict(topic)

    def create(self, company_id: int, **kwargs) -> dict:
        """创建选题"""
        topic = self.repo.create(company=company_id, **kwargs)
        return self._topic_to_dict(topic)

    def update(self, topic_id: int, **kwargs) -> dict:
        """更新选题"""
        topic = self.repo.update(topic_id, **kwargs)
        if not topic:
            raise NotFoundError("选题", str(topic_id))
        return self._topic_to_dict(topic)

    def delete(self, topic_id: int) -> bool:
        """删除选题"""
        return self.repo.delete(topic_id)

    def _topic_to_dict(self, topic) -> dict:
        return {
            "id": topic.id,
            "title": topic.title,
            "status": topic.status,
            "category": topic.category,
            "tags": topic.tags,
            "due_date": topic.due_date,
            "company_id": topic.company_id,
            "assigned_to_id": topic.assigned_to,
            "created_at": topic.created_at,
        }


class MaterialService:
    """素材服务"""

    def __init__(self):
        self.repo = MaterialRepository()

    def get_all(self, company_id: int, material_type: Optional[str] = None) -> List[dict]:
        """获取所有素材"""
        if material_type:
            materials = self.repo.get_by_type(material_type, company_id)
        else:
            materials = self.repo.get_all(limit=1000)
            materials = [m for m in materials if m.company_id == company_id]
        return [self._material_to_dict(m) for m in materials]

    def get_by_id(self, material_id: int) -> dict:
        """获取素材"""
        material = self.repo.get_by_id(material_id)
        if not material:
            raise NotFoundError("素材", str(material_id))
        return self._material_to_dict(material)

    def create(self, company_id: int, **kwargs) -> dict:
        """创建素材"""
        material = self.repo.create(company=company_id, **kwargs)
        return self._material_to_dict(material)

    def delete(self, material_id: int) -> bool:
        """删除素材"""
        return self.repo.delete(material_id)

    def _material_to_dict(self, material) -> dict:
        return {
            "id": material.id,
            "type": material.type,
            "title": material.title,
            "file_url": material.file_url,
            "thumbnail": material.thumbnail,
            "duration": material.duration,
            "size": material.size,
            "tags": material.tags,
            "company_id": material.company_id,
            "created_at": material.created_at,
        }


class LeadService:
    """线索服务"""

    def __init__(self):
        self.repo = LeadRepository()

    def get_all(self, company_id: int, status: Optional[str] = None, limit: int = 100, offset: int = 0) -> Tuple[List[dict], int]:
        """获取所有线索"""
        if status:
            leads = self.repo.get_by_status(status, company_id)
        else:
            leads = self.repo.get_by_company(company_id, limit, offset)
        total = self.repo.count()
        return [self._lead_to_dict(l) for l in leads], total

    def get_by_id(self, lead_id: int) -> dict:
        """获取线索"""
        lead = self.repo.get_by_id(lead_id)
        if not lead:
            raise NotFoundError("线索", str(lead_id))
        return self._lead_to_dict(lead)

    def create(self, company_id: int, **kwargs) -> dict:
        """创建线索"""
        lead = self.repo.create(company=company_id, **kwargs)
        return self._lead_to_dict(lead)

    def update(self, lead_id: int, **kwargs) -> dict:
        """更新线索"""
        lead = self.repo.update(lead_id, **kwargs)
        if not lead:
            raise NotFoundError("线索", str(lead_id))
        return self._lead_to_dict(lead)

    def delete(self, lead_id: int) -> bool:
        """删除线索"""
        return self.repo.delete(lead_id)

    def search(self, company_id: int, keyword: str) -> List[dict]:
        """搜索线索"""
        leads = self.repo.search(company_id, keyword)
        return [self._lead_to_dict(l) for l in leads]

    def _lead_to_dict(self, lead) -> dict:
        return {
            "id": lead.id,
            "name": lead.name,
            "phone": lead.phone,
            "email": lead.email,
            "company": lead.company,
            "address": lead.address,
            "platform": lead.platform,
            "profile_url": lead.profile_url,
            "source": lead.source,
            "status": lead.status,
            "tags": lead.tags,
            "company_id": lead.company_id,
            "created_at": lead.created_at,
        }


class KnowledgeBaseService:
    """知识库服务"""

    def __init__(self):
        self.repo = KnowledgeBaseRepository()

    def get_all(self, company_id: int, category: Optional[str] = None) -> List[dict]:
        """获取所有知识"""
        if category:
            items = self.repo.get_by_category(category, company_id)
        else:
            items = self.repo.get_all(limit=500)
            items = [i for i in items if i.company_id == company_id]
        return [self._kb_to_dict(i) for i in items]

    def get_by_id(self, kb_id: int) -> dict:
        """获取知识"""
        kb = self.repo.get_by_id(kb_id)
        if not kb:
            raise NotFoundError("知识", str(kb_id))
        return self._kb_to_dict(kb)

    def create(self, company_id: int, **kwargs) -> dict:
        """创建知识"""
        kb = self.repo.create(company=company_id, **kwargs)
        return self._kb_to_dict(kb)

    def update(self, kb_id: int, **kwargs) -> dict:
        """更新知识"""
        kb = self.repo.update(kb_id, **kwargs)
        if not kb:
            raise NotFoundError("知识", str(kb_id))
        return self._kb_to_dict(kb)

    def delete(self, kb_id: int) -> bool:
        """删除知识"""
        return self.repo.delete(kb_id)

    def search(self, company_id: int, keyword: str) -> List[dict]:
        """搜索知识"""
        items = self.repo.search(company_id, keyword)
        return [self._kb_to_dict(i) for i in items]

    def _kb_to_dict(self, kb) -> dict:
        return {
            "id": kb.id,
            "category": kb.category,
            "question": kb.question,
            "answer": kb.answer,
            "usage_count": kb.usage_count,
            "company_id": kb.company_id,
            "created_at": kb.created_at,
        }


class SalesScriptService:
    """销售话术服务"""

    def __init__(self):
        self.repo = SalesScriptRepository()

    def get_all(self, company_id: int, category: Optional[str] = None) -> List[dict]:
        """获取所有话术"""
        if category:
            scripts = self.repo.get_by_category(category, company_id)
        else:
            scripts = self.repo.get_all(limit=500)
            scripts = [s for s in scripts if s.company_id == company_id]
        return [self._script_to_dict(s) for s in scripts]

    def get_by_id(self, script_id: int) -> dict:
        """获取话术"""
        script = self.repo.get_by_id(script_id)
        if not script:
            raise NotFoundError("话术", str(script_id))
        return self._script_to_dict(script)

    def create(self, company_id: int, **kwargs) -> dict:
        """创建话术"""
        script = self.repo.create(company=company_id, **kwargs)
        return self._script_to_dict(script)

    def update(self, script_id: int, **kwargs) -> dict:
        """更新话术"""
        script = self.repo.update(script_id, **kwargs)
        if not script:
            raise NotFoundError("话术", str(script_id))
        return self._script_to_dict(script)

    def delete(self, script_id: int) -> bool:
        """删除话术"""
        return self.repo.delete(script_id)

    def _script_to_dict(self, script) -> dict:
        return {
            "id": script.id,
            "category": script.category,
            "title": script.title,
            "content": script.content,
            "usage_count": script.usage_count,
            "effect_score": script.effect_score,
            "company_id": script.company_id,
            "created_at": script.created_at,
        }
