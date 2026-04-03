"""
Pydantic Schemas - 请求/响应数据验证模型
"""
from datetime import datetime
from typing import Any, Generic, List, Optional, TypeVar
from pydantic import BaseModel, EmailStr, Field

T = TypeVar("T")


# ==================== 通用响应 ====================


class BaseResponse(BaseModel, Generic[T]):
    """通用响应格式"""
    code: int = Field(default=0, description="状态码，0表示成功")
    message: str = Field(default="success", description="消息")
    data: Optional[T] = Field(default=None, description="数据")


class PaginatedResponse(BaseResponse):
    """分页响应"""
    total: int = Field(default=0, description="总数")
    page: int = Field(default=1, description="当前页")
    page_size: int = Field(default=20, description="每页数量")


class ErrorResponse(BaseModel):
    """错误响应"""
    code: int = Field(..., description="错误码")
    message: str = Field(..., description="错误信息")
    details: Optional[Any] = Field(None, description="详细信息")


# ==================== 认证 ====================


class LoginRequest(BaseModel):
    """登录请求"""
    email: EmailStr
    password: str = Field(min_length=6)


class RegisterRequest(BaseModel):
    """注册请求"""
    email: EmailStr
    password: str = Field(min_length=6)
    name: Optional[str] = None


class TokenResponse(BaseModel):
    """Token 响应"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshTokenRequest(BaseModel):
    """刷新 Token 请求"""
    refresh_token: str


# ==================== 用户 ====================


class UserBase(BaseModel):
    """用户基础"""
    email: Optional[EmailStr] = None
    name: Optional[str] = None
    avatar: Optional[str] = None
    role: Optional[str] = "MEMBER"


class UserCreate(UserBase):
    """创建用户"""
    email: EmailStr
    password: str = Field(min_length=6)


class UserUpdate(BaseModel):
    """更新用户"""
    name: Optional[str] = None
    avatar: Optional[str] = None
    role: Optional[str] = None


class UserResponse(UserBase):
    """用户响应"""
    id: int
    company_id: Optional[int] = None
    status: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 公司 ====================


class CompanyBase(BaseModel):
    """公司基础"""
    name: Optional[str] = None
    logo: Optional[str] = None
    industry: Optional[str] = None
    plan: Optional[str] = "free"


class CompanyCreate(CompanyBase):
    """创建公司"""
    name: str


class CompanyResponse(CompanyBase):
    """公司响应"""
    id: int
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 社交账号 ====================


class SocialAccountBase(BaseModel):
    """社交账号基础"""
    platform: Optional[str] = None
    account_name: Optional[str] = None
    account_id: Optional[str] = None
    avatar: Optional[str] = None


class SocialAccountCreate(SocialAccountBase):
    """创建社交账号"""
    platform: str
    account_name: str
    account_id: str
    access_token: Optional[str] = None
    refresh_token: Optional[str] = None


class SocialAccountResponse(SocialAccountBase):
    """社交账号响应"""
    id: int
    status: Optional[str] = "OFFLINE"
    company_id: Optional[int] = None
    assignee_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 内容选题 ====================


class ContentTopicBase(BaseModel):
    """选题基础"""
    title: Optional[str] = None
    status: Optional[str] = "DRAFT"
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    due_date: Optional[datetime] = None


class ContentTopicCreate(ContentTopicBase):
    """创建选题"""
    title: str


class ContentTopicUpdate(BaseModel):
    """更新选题"""
    title: Optional[str] = None
    status: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    due_date: Optional[datetime] = None
    assigned_to: Optional[int] = None


class ContentTopicResponse(ContentTopicBase):
    """选题响应"""
    id: int
    company_id: Optional[int] = None
    assigned_to_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 素材 ====================


class MaterialBase(BaseModel):
    """素材基础"""
    type: Optional[str] = None  # VIDEO, IMAGE, AUDIO
    title: Optional[str] = None
    file_url: Optional[str] = None
    thumbnail: Optional[str] = None
    duration: Optional[int] = None
    size: Optional[int] = None
    tags: Optional[List[str]] = None


class MaterialCreate(MaterialBase):
    """创建素材"""
    type: str
    title: str
    file_url: str


class MaterialResponse(MaterialBase):
    """素材响应"""
    id: int
    company_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 视频项目 ====================


class VideoProjectBase(BaseModel):
    """视频项目基础"""
    type: Optional[str] = None  # SMART_EDIT, DIGITAL_HUMAN, SORA, COMPOSITE, IMAGE
    title: Optional[str] = None
    config: Optional[dict] = None
    status: Optional[str] = "DRAFT"
    output_url: Optional[str] = None


class VideoProjectCreate(VideoProjectBase):
    """创建视频项目"""
    type: str
    title: str


class VideoProjectUpdate(BaseModel):
    """更新视频项目"""
    title: Optional[str] = None
    config: Optional[dict] = None
    status: Optional[str] = None
    output_url: Optional[str] = None


class VideoProjectResponse(VideoProjectBase):
    """视频项目响应"""
    id: int
    user_id: Optional[int] = None
    company_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 线索/客户 ====================


class LeadBase(BaseModel):
    """线索基础"""
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    company: Optional[str] = None
    address: Optional[str] = None
    platform: Optional[str] = None
    profile_url: Optional[str] = None
    source: Optional[str] = None
    status: Optional[str] = "NEW"
    tags: Optional[List[str]] = None


class LeadCreate(LeadBase):
    """创建线索"""
    name: str


class LeadUpdate(BaseModel):
    """更新线索"""
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    status: Optional[str] = None
    tags: Optional[List[str]] = None


class LeadResponse(LeadBase):
    """线索响应"""
    id: int
    task_id: Optional[int] = None
    company_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 客户标签 ====================


class CustomerTagBase(BaseModel):
    """标签基础"""
    name: str
    color: Optional[str] = "#3B82F6"
    type: Optional[str] = "CUSTOM"


class CustomerTagCreate(CustomerTagBase):
    """创建标签"""


class CustomerTagResponse(CustomerTagBase):
    """标签响应"""
    id: int
    company_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 知识库 ====================


class KnowledgeBaseBase(BaseModel):
    """知识库基础"""
    category: Optional[str] = None
    question: Optional[str] = None
    answer: Optional[str] = None


class KnowledgeBaseCreate(KnowledgeBaseBase):
    """创建知识"""
    category: str
    question: str
    answer: str


class KnowledgeBaseUpdate(BaseModel):
    """更新知识"""
    category: Optional[str] = None
    question: Optional[str] = None
    answer: Optional[str] = None


class KnowledgeBaseResponse(KnowledgeBaseBase):
    """知识响应"""
    id: int
    usage_count: Optional[int] = 0
    company_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== AI 员工 ====================


class AIEmployeeBase(BaseModel):
    """AI员工基础"""
    type: Optional[str] = None  # PERSONAL_WECHAT, ENTERPRISE_WECHAT
    name: Optional[str] = None
    knowledge_base: Optional[dict] = None
    status: Optional[str] = "ACTIVE"


class AIEmployeeCreate(AIEmployeeBase):
    """创建AI员工"""
    type: str
    name: str
    wechat_account_id: Optional[int] = None


class AIEmployeeResponse(AIEmployeeBase):
    """AI员工响应"""
    id: int
    wechat_account_id: Optional[int] = None
    company_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 销售话术 ====================


class SalesScriptBase(BaseModel):
    """销售话术基础"""
    category: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None


class SalesScriptCreate(SalesScriptBase):
    """创建话术"""
    category: str
    title: str
    content: str


class SalesScriptUpdate(BaseModel):
    """更新话术"""
    category: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None


class SalesScriptResponse(SalesScriptBase):
    """话术响应"""
    id: int
    usage_count: Optional[int] = 0
    effect_score: Optional[int] = 0
    company_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ==================== 健康检查 ====================


class HealthCheck(BaseModel):
    """健康检查"""
    status: str = "ok"
    version: Optional[str] = None
    database: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.now)
