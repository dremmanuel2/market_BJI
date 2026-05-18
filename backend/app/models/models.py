"""
数据库模型 - 基于 PRD 文档数据模型
使用 Peewee ORM
"""
from datetime import datetime

from peewee import (
    BooleanField,
    CharField,
    DateTimeField,
    DeferredForeignKey,
    IntegerField,
    TextField,
    DecimalField,
    FloatField,
)
from peewee import Model

from app.db.database import get_sync_db


class BaseModel(Model):
    """基类模型"""

    class Meta:
        database = get_sync_db()
        table_name = None

    created_at = DateTimeField(default=datetime.now, null=True)
    updated_at = DateTimeField(default=datetime.now, null=True)


class Company(BaseModel):
    """公司/企业"""

    class Meta:
        table_name = "companies"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=255, null=True)
    logo = CharField(max_length=500, null=True)
    industry = CharField(max_length=100, null=True)
    plan = CharField(max_length=50, null=True)


class User(BaseModel):
    """用户"""

    class Meta:
        table_name = "users"

    id = CharField(max_length=64, primary_key=True)
    email = CharField(max_length=255, unique=True, null=True)
    name = CharField(max_length=100, null=True)
    password_hash = CharField(max_length=255, null=True)
    role = CharField(max_length=20, null=True, default="MEMBER")
    avatar = CharField(max_length=500, null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


class Role(BaseModel):
    """角色"""

    class Meta:
        table_name = "roles"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=50, unique=True)
    permissions = TextField(null=True)
    description = CharField(max_length=255, null=True)


class UserRole(BaseModel):
    """用户角色关联"""

    class Meta:
        table_name = "user_roles"

    id = CharField(max_length=64, primary_key=True)
    user = DeferredForeignKey("User", null=True)
    role = DeferredForeignKey("Role", null=True)
    company = DeferredForeignKey("Company", null=True)


class SocialAccount(BaseModel):
    """社交平台账号"""

    class Meta:
        table_name = "social_accounts"

    id = CharField(max_length=64, primary_key=True)
    platform = CharField(max_length=50, null=True)
    account_name = CharField(max_length=100, null=True)
    account_id = CharField(max_length=100, null=True)
    avatar = CharField(max_length=500, null=True)
    access_token = TextField(null=True)
    refresh_token = TextField(null=True)
    status = CharField(max_length=20, default="OFFLINE")
    company = DeferredForeignKey("Company", null=True)
    assignee = DeferredForeignKey("User", null=True)


class WechatAccount(BaseModel):
    """微信账号"""

    class Meta:
        table_name = "wechat_accounts"

    id = CharField(max_length=64, primary_key=True)
    type = CharField(max_length=20, null=True)
    nickname = CharField(max_length=100, null=True)
    wechat_id = CharField(max_length=100, null=True)
    avatar = CharField(max_length=500, null=True)
    status = CharField(max_length=20, default="OFFLINE")
    company = DeferredForeignKey("Company", null=True)
    assignee = DeferredForeignKey("User", null=True)


class ContentTopic(BaseModel):
    """内容选题"""

    class Meta:
        table_name = "content_topics"

    id = CharField(max_length=64, primary_key=True)
    title = CharField(max_length=255, null=True)
    status = CharField(max_length=20, default="DRAFT")
    category = CharField(max_length=100, null=True)
    tags = TextField(null=True)
    due_date = DateTimeField(null=True)
    assigned_to = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class HotTrend(BaseModel):
    """热点追踪"""

    class Meta:
        table_name = "hot_trends"

    id = CharField(max_length=64, primary_key=True)
    platform = CharField(max_length=50, null=True)
    topic = CharField(max_length=255, null=True)
    heat_score = IntegerField(default=0)
    trending = BooleanField(default=False)
    published_at = DateTimeField(null=True)
    company = DeferredForeignKey("Company", null=True)


class MarketingStrategy(BaseModel):
    """营销策略"""

    class Meta:
        table_name = "marketing_strategies"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=255, null=True)
    objective = TextField(null=True)
    target_audience = TextField(null=True)
    channels = TextField(null=True)
    budget = DecimalField(null=True)
    timeline = CharField(max_length=100, null=True)
    status = CharField(max_length=20, default="DRAFT")
    company = DeferredForeignKey("Company", null=True)


class ScriptTemplate(BaseModel):
    """脚本模板"""

    class Meta:
        table_name = "script_templates"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=100, null=True)
    type = CharField(max_length=50, null=True)
    content = TextField(null=True)
    usage_count = IntegerField(default=0)
    company = DeferredForeignKey("Company", null=True)


class Material(BaseModel):
    """素材"""

    class Meta:
        table_name = "materials"

    id = CharField(max_length=64, primary_key=True)
    type = CharField(max_length=20, null=True)
    title = CharField(max_length=255, null=True)
    file_url = CharField(max_length=500, null=True)
    thumbnail = CharField(max_length=500, null=True)
    duration = IntegerField(null=True)
    size = IntegerField(null=True)
    tags = TextField(null=True)
    company = DeferredForeignKey("Company", null=True)


class VideoProject(BaseModel):
    """视频项目"""

    class Meta:
        table_name = "video_projects"

    id = CharField(max_length=64, primary_key=True)
    type = CharField(max_length=50, null=True)
    title = CharField(max_length=255, null=True)
    config = TextField(null=True)
    status = CharField(max_length=20, default="DRAFT")
    output_url = CharField(max_length=500, null=True)
    user = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class DigitalHuman(BaseModel):
    """数字人"""

    class Meta:
        table_name = "digital_humans"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=100, null=True)
    type = CharField(max_length=20, null=True)
    source_url = CharField(max_length=500, null=True)
    model_url = CharField(max_length=500, null=True)
    status = CharField(max_length=20, default="PROCESSING")
    user = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class CopywriteTask(BaseModel):
    """文案仿写任务"""

    class Meta:
        table_name = "copywrite_tasks"

    id = CharField(max_length=64, primary_key=True)
    input_type = CharField(max_length=20, null=True)
    input_content = TextField(null=True)
    copy_count = IntegerField(default=1)
    word_limit = IntegerField(null=True)
    results = TextField(null=True)
    status = CharField(max_length=20, default="PENDING")
    user = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class ImageGenTask(BaseModel):
    """图片生成任务"""

    class Meta:
        table_name = "image_gen_tasks"

    id = CharField(max_length=64, primary_key=True)
    prompt = TextField(null=True)
    style = CharField(max_length=50, null=True)
    size = CharField(max_length=20, null=True)
    results = TextField(null=True)
    status = CharField(max_length=20, default="PENDING")
    user = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class PublishTask(BaseModel):
    """发布任务"""

    class Meta:
        table_name = "publish_tasks"

    id = CharField(max_length=64, primary_key=True)
    video_id = DeferredForeignKey("VideoProject", null=True)
    platforms = TextField(null=True)
    scheduled_at = DateTimeField(null=True)
    poi_address = CharField(max_length=255, null=True)
    status = CharField(max_length=20, default="PENDING")
    publish_results = TextField(null=True)
    user = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class ScheduledTask(BaseModel):
    """定时任务"""

    class Meta:
        table_name = "scheduled_tasks"

    id = CharField(max_length=64, primary_key=True)
    type = CharField(max_length=50, null=True)
    config = TextField(null=True)
    schedule = TextField(null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


class LeadTask(BaseModel):
    """线索任务"""

    class Meta:
        table_name = "lead_tasks"

    id = CharField(max_length=64, primary_key=True)
    type = CharField(max_length=50, null=True)
    keyword = CharField(max_length=255, null=True)
    filters = TextField(null=True)
    status = CharField(max_length=20, default="PENDING")
    result_count = IntegerField(default=0)
    user = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class Lead(BaseModel):
    """线索/客户"""

    class Meta:
        table_name = "leads"

    id = CharField(max_length=64, primary_key=True)
    task_id = DeferredForeignKey("LeadTask", null=True)
    name = CharField(max_length=100, null=True)
    phone = CharField(max_length=50, null=True)
    email = CharField(max_length=100, null=True)
    company = CharField(max_length=255, null=True)
    address = CharField(max_length=255, null=True)
    platform = CharField(max_length=50, null=True)
    profile_url = CharField(max_length=500, null=True)
    source = CharField(max_length=50, null=True)
    status = CharField(max_length=20, default="NEW")
    tags = TextField(null=True)
    company_ref = DeferredForeignKey("Company", null=True)


class LivestreamMonitor(BaseModel):
    """直播监控"""

    class Meta:
        table_name = "livestream_monitors"

    id = CharField(max_length=64, primary_key=True)
    platform_url = CharField(max_length=500, null=True)
    streamer_name = CharField(max_length=100, null=True)
    status = CharField(max_length=20, default="ACTIVE")
    comment_count = IntegerField(default=0)
    company = DeferredForeignKey("Company", null=True)


class CustomerTag(BaseModel):
    """客户标签"""

    class Meta:
        table_name = "customer_tags"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=50, null=True)
    color = CharField(max_length=20, null=True)
    type = CharField(max_length=20, null=True)
    company = DeferredForeignKey("Company", null=True)


class LeadTag(BaseModel):
    """线索标签关联"""

    class Meta:
        table_name = "lead_tags"

    id = CharField(max_length=64, primary_key=True)
    lead = DeferredForeignKey("Lead", null=True)
    tag = DeferredForeignKey("CustomerTag", null=True)


class AIEmployee(BaseModel):
    """AI员工"""

    class Meta:
        table_name = "ai_employees"

    id = CharField(max_length=64, primary_key=True)
    type = CharField(max_length=20, null=True)
    name = CharField(max_length=100, null=True)
    wechat_account = DeferredForeignKey("WechatAccount", null=True)
    knowledge_base = TextField(null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


class AIReplyRule(BaseModel):
    """AI回复规则"""

    class Meta:
        table_name = "ai_reply_rules"

    id = CharField(max_length=64, primary_key=True)
    ai_employee = DeferredForeignKey("AIEmployee", null=True)
    keywords = TextField(null=True)
    reply_template = TextField(null=True)
    priority = IntegerField(default=0)


class AIConversation(BaseModel):
    """AI会话"""

    class Meta:
        table_name = "ai_conversations"

    id = CharField(max_length=64, primary_key=True)
    ai_employee = DeferredForeignKey("AIEmployee", null=True)
    customer_name = CharField(max_length=100, null=True)
    customer_avatar = CharField(max_length=500, null=True)
    channel = CharField(max_length=50, null=True)
    messages = TextField(null=True)
    last_message_at = DateTimeField(null=True)


class QuickReply(BaseModel):
    """快捷回复"""

    class Meta:
        table_name = "quick_replies"

    id = CharField(max_length=64, primary_key=True)
    keyword = CharField(max_length=100, null=True)
    content = TextField(null=True)
    category = CharField(max_length=50, null=True)
    company = DeferredForeignKey("Company", null=True)


class SalesScript(BaseModel):
    """销售话术"""

    class Meta:
        table_name = "sales_scripts"

    id = CharField(max_length=64, primary_key=True)
    category = CharField(max_length=50, null=True)
    title = CharField(max_length=255, null=True)
    content = TextField(null=True)
    usage_count = IntegerField(default=0)
    effect_score = IntegerField(default=0)
    company = DeferredForeignKey("Company", null=True)


class SalesFunnel(BaseModel):
    """销售漏斗"""

    class Meta:
        table_name = "sales_funnels"

    id = CharField(max_length=64, primary_key=True)
    stage = CharField(max_length=50, null=True)
    count = IntegerField(default=0)
    conversion_rate = FloatField(default=0.0)
    company = DeferredForeignKey("Company", null=True)


class PromotionRule(BaseModel):
    """促单规则"""

    class Meta:
        table_name = "promotion_rules"

    id = CharField(max_length=64, primary_key=True)
    trigger = CharField(max_length=100, null=True)
    action = CharField(max_length=100, null=True)
    content = TextField(null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


class DMAggregation(BaseModel):
    """私信聚合"""

    class Meta:
        table_name = "dm_aggregations"

    id = CharField(max_length=64, primary_key=True)
    platform = CharField(max_length=50, null=True)
    account_id = CharField(max_length=100, null=True)
    customer_name = CharField(max_length=100, null=True)
    customer_avatar = CharField(max_length=500, null=True)
    messages = TextField(null=True)
    expire_at = DateTimeField(null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


class Consultation(BaseModel):
    """咨询"""

    class Meta:
        table_name = "consultations"

    id = CharField(max_length=64, primary_key=True)
    customer_name = CharField(max_length=100, null=True)
    channel = CharField(max_length=50, null=True)
    status = CharField(max_length=20, default="PENDING")
    messages = TextField(null=True)
    assigned_to = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class KnowledgeBase(BaseModel):
    """知识库"""

    class Meta:
        table_name = "knowledge_bases"

    id = CharField(max_length=64, primary_key=True)
    category = CharField(max_length=50, null=True)
    question = TextField(null=True)
    answer = TextField(null=True)
    usage_count = IntegerField(default=0)
    company = DeferredForeignKey("Company", null=True)


class Workflow(BaseModel):
    """工作流"""

    class Meta:
        table_name = "workflows"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=100, null=True)
    trigger_type = CharField(max_length=50, null=True)
    trigger_config = TextField(null=True)
    actions = TextField(null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


class WorkflowExecution(BaseModel):
    """工作流执行记录"""

    class Meta:
        table_name = "workflow_executions"

    id = CharField(max_length=64, primary_key=True)
    workflow = DeferredForeignKey("Workflow", null=True)
    started_at = DateTimeField(null=True)
    completed_at = DateTimeField(null=True)
    status = CharField(max_length=20, default="RUNNING")
    logs = TextField(null=True)


class Task(BaseModel):
    """任务"""

    class Meta:
        table_name = "tasks"

    id = CharField(max_length=64, primary_key=True)
    type = CharField(max_length=50, null=True)
    role = CharField(max_length=50, null=True)
    title = CharField(max_length=255, null=True)
    config = TextField(null=True)
    status = CharField(max_length=20, default="PENDING")
    completed_at = DateTimeField(null=True)
    assignee = DeferredForeignKey("User", null=True)
    company = DeferredForeignKey("Company", null=True)


class NFCCard(BaseModel):
    """NFC卡片"""

    class Meta:
        table_name = "nfc_cards"

    id = CharField(max_length=64, primary_key=True)
    card_id = CharField(max_length=100, unique=True, null=True)
    name = CharField(max_length=100, null=True)
    actions = TextField(null=True)
    store_id = CharField(max_length=100, null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


class NFCTouchLog(BaseModel):
    """NFC触碰记录"""

    class Meta:
        table_name = "nfc_touch_logs"

    id = CharField(max_length=64, primary_key=True)
    nfc_card = DeferredForeignKey("NFCCard", null=True)
    touched_at = DateTimeField(default=datetime.now, null=True)
    action = CharField(max_length=100, null=True)
    result = TextField(null=True)


class BatchMessageTemplate(BaseModel):
    """批量消息模板"""

    class Meta:
        table_name = "batch_message_templates"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=100, null=True)
    content = TextField(null=True)
    category = CharField(max_length=50, null=True)
    usage_count = IntegerField(default=0)
    effect_score = FloatField(default=0.0)
    company = DeferredForeignKey("Company", null=True)


class BatchSendRecord(BaseModel):
    """批量发送记录"""

    class Meta:
        table_name = "batch_send_records"

    id = CharField(max_length=64, primary_key=True)
    lead_id = DeferredForeignKey("Lead", null=True)
    template_id = DeferredForeignKey("BatchMessageTemplate", null=True)
    platform = CharField(max_length=50, null=True)
    status = CharField(max_length=20, default="PENDING")
    send_time = DateTimeField(null=True)
    response_time = DateTimeField(null=True)
    read_status = BooleanField(default=False)
    company = DeferredForeignKey("Company", null=True)


class BatchSendStrategy(BaseModel):
    """发送策略"""

    class Meta:
        table_name = "batch_send_strategies"

    id = CharField(max_length=64, primary_key=True)
    name = CharField(max_length=100, null=True)
    type = CharField(max_length=20, null=True)
    config = TextField(null=True)
    status = CharField(max_length=20, default="ACTIVE")
    company = DeferredForeignKey("Company", null=True)


def create_tables():
    """创建所有表"""
    db = get_sync_db()
    db.create_tables([
        Company, User, Role, UserRole,
        SocialAccount, WechatAccount,
        ContentTopic, HotTrend, MarketingStrategy, ScriptTemplate,
        Material, VideoProject, DigitalHuman, CopywriteTask, ImageGenTask,
        PublishTask, ScheduledTask,
        LeadTask, Lead, LivestreamMonitor, CustomerTag, LeadTag,
        AIEmployee, AIReplyRule, AIConversation, QuickReply, SalesScript, SalesFunnel, PromotionRule,
        DMAggregation, Consultation, KnowledgeBase,
        Workflow, WorkflowExecution, Task,
        NFCCard, NFCTouchLog,
        BatchMessageTemplate, BatchSendRecord, BatchSendStrategy,
    ])
    

if __name__ == "__main__":
    create_tables()
