"""
Business Intelligence (市场情报官) API endpoints.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional
from datetime import datetime

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/business", tags=["Business Intelligence"])


# --- Lead Tasks (获客任务) ---

class LeadTaskResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    type: str
    keyword: Optional[str]
    filters: dict
    status: str
    result_count: int = Field(validation_alias="resultCount")


@router.get("/lead-tasks", response_model=List[LeadTaskResponse])
async def get_lead_tasks(
    task_type: Optional[str] = None,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get lead generation tasks."""
    user_id = user_data.get("sub")

    query = """
        SELECT id, type, keyword, filters, status, "resultCount"
        FROM "LeadTask"
        WHERE "userId" = $1
    """
    params = [user_id]

    if task_type:
        query += " AND type = $2"
        params.append(task_type)

    if status:
        query += f" AND ${len(params)} = '{status}'"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    tasks = await db.fetch(query, *params)
    return [LeadTaskResponse(**dict(r)) for r in tasks]


@router.post("/lead-tasks", response_model=LeadTaskResponse)
async def create_lead_task(
    task_type: str,
    keyword: Optional[str] = None,
    filters: dict = {},
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new lead generation task."""
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "LeadTask" (type, keyword, filters, "userId", "companyId")
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, type, keyword, filters, status, "resultCount"
        """,
        task_type, keyword, filters, user_id, company_id
    )

    return LeadTaskResponse(**dict(result))


# --- Leads (客户列表) ---

class LeadResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    name: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    company: Optional[str] = Field(default=None, validation_alias="companyName")
    address: Optional[str] = None
    platform: Optional[str] = None
    platform_uid: Optional[str] = Field(default=None, validation_alias="platformUid")
    profile_url: Optional[str] = Field(default=None, validation_alias="profileUrl")
    avatar_url: Optional[str] = Field(default=None, validation_alias="avatarUrl")
    gender: Optional[str] = None
    location: Optional[str] = None
    ip_location: Optional[str] = Field(default=None, validation_alias="ipLocation")
    fans: Optional[int] = None
    follows: Optional[int] = None
    source: Optional[str] = None
    status: str
    tags: List[str] = []

    @field_validator('tags', mode='before')
    @classmethod
    def parse_tags(cls, v):
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            import json
            try:
                return json.loads(v)
            except:
                return []
        return []


@router.get("/leads", response_model=List[LeadResponse])
async def get_leads(
    task_id: Optional[str] = None,
    task_type: Optional[str] = None,
    status: Optional[str] = None,
    platform: Optional[str] = None,
    tag: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get leads list."""
    if not task_id:
        return []

    company_id = user_data.get("company_id")

    query = """
        SELECT id, name, phone, email, "companyName", address, platform, "platformUid", "profileUrl", "avatarUrl", gender, location, "ipLocation", fans, follows, source, status, tags
        FROM "Lead"
        WHERE "companyId" = $1 AND "sourceTaskId" = $2 AND "sourceTaskType" = $3
    """
    params = [company_id, task_id, task_type or 'collection']

    if status:
        query += f" AND status = ${len(params)}"
        params.append(status)

    if platform:
        query += f" AND platform = ${len(params)}"
        params.append(platform)

    query += " ORDER BY \"createdAt\" DESC LIMIT 100"

    leads = await db.fetch(query, *params)
    return [LeadResponse(**dict(r)) for r in leads]


@router.get("/leads/stats", response_model=dict)
async def get_leads_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get leads statistics."""
    company_id = user_data.get("company_id")

    stats = await db.fetchrow(
        """
        SELECT
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'NEW') as new_count,
            COUNT(*) FILTER (WHERE status = 'CONTACTED') as contacted_count,
            COUNT(*) FILTER (WHERE status = 'CONVERTED') as converted_count,
            COUNT(*) FILTER (WHERE status = 'LOST') as lost_count
        FROM "Lead"
        WHERE "companyId" = $1
        """,
        company_id
    )

    return dict(stats)


# --- Customer Tags (客户标签) ---

class CustomerTagResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    name: str
    color: Optional[str] = None
    type: Optional[str] = None


@router.get("/tags", response_model=List[CustomerTagResponse])
async def get_customer_tags(
    tag_type: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get customer tags, optionally filtered by type."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, name, color, type
        FROM "CustomerTag"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if tag_type:
        query += f" AND type = ${len(params)}"
        params.append(tag_type)

    query += " ORDER BY \"createdAt\" DESC"

    tags = await db.fetch(query, *params)
    return [CustomerTagResponse(**dict(r)) for r in tags]


@router.post("/tags", response_model=CustomerTagResponse)
async def create_customer_tag(
    name: str,
    color: Optional[str] = None,
    tag_type: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new customer tag."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "CustomerTag" (name, color, type, "companyId")
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, color, type
        """,
        name, color, tag_type, company_id
    )

    return CustomerTagResponse(**dict(result))


# --- Lead Tags (客户标签关联) ---

class LeadTagResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    lead_id: str = Field(validation_alias="leadId")
    tag_id: str = Field(validation_alias="tagId")
    tag: CustomerTagResponse


@router.get("/leads/{lead_id}/tags", response_model=List[str])
async def get_lead_tags(
    lead_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get all tags for a specific lead from Lead.tags field."""
    company_id = user_data.get("company_id")

    lead = await db.fetchrow(
        """
        SELECT tags FROM "Lead"
        WHERE id = $1 AND "companyId" = $2
        """,
        lead_id, company_id
    )

    if not lead:
        return []

    tags = lead.get('tags', [])
    if isinstance(tags, str):
        import json
        try:
            tags = json.loads(tags)
        except:
            tags = []
    return tags


class LeadTagsUpdateRequest(BaseModel):
    tag_ids: List[str]


@router.post("/leads/{lead_id}/tags", response_model=List[str])
async def add_lead_tags(
    lead_id: str,
    request: LeadTagsUpdateRequest,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Add tags to a lead (replace all existing tags) by updating Lead.tags field."""
    import json as json_module

    company_id = user_data.get("company_id")

    tag_names = []
    for tag_id in request.tag_ids:
        tag = await db.fetchrow(
            'SELECT name FROM "CustomerTag" WHERE id = $1 AND "companyId" = $2',
            tag_id, company_id
        )
        if tag:
            tag_names.append(tag['name'])

    await db.execute(
        'UPDATE "Lead" SET tags = $1 WHERE id = $2 AND "companyId" = $3',
        json_module.dumps(tag_names), lead_id, company_id
    )

    return tag_names


@router.post("/leads/{lead_id}/tags/batch", response_model=dict)
async def batch_add_lead_tags(
    lead_id: str,
    tag_ids: List[str],
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Add multiple tags to a lead (append mode) by updating Lead.tags field."""
    import json as json_module

    company_id = user_data.get("company_id")

    lead = await db.fetchrow(
        'SELECT tags FROM "Lead" WHERE id = $1 AND "companyId" = $2',
        lead_id, company_id
    )
    if not lead:
        return {"success": False, "error": "Lead not found"}

    current_tags = lead.get('tags', [])
    if isinstance(current_tags, str):
        try:
            current_tags = json_module.loads(current_tags)
        except:
            current_tags = []

    for tag_id in tag_ids:
        tag = await db.fetchrow(
            'SELECT name FROM "CustomerTag" WHERE id = $1 AND "companyId" = $2',
            tag_id, company_id
        )
        if tag and tag['name'] not in current_tags:
            current_tags.append(tag['name'])

    await db.execute(
        'UPDATE "Lead" SET tags = $1 WHERE id = $2 AND "companyId" = $3',
        json_module.dumps(current_tags), lead_id, company_id
    )

    return {"success": True, "lead_id": lead_id, "tags": current_tags}


@router.delete("/leads/{lead_id}/tags/{tag_id}", response_model=dict)
async def remove_lead_tag(
    lead_id: str,
    tag_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Remove a tag from a lead by updating Lead.tags field."""
    import json as json_module

    company_id = user_data.get("company_id")

    lead = await db.fetchrow(
        'SELECT tags FROM "Lead" WHERE id = $1 AND "companyId" = $2',
        lead_id, company_id
    )
    if not lead:
        return {"success": False, "error": "Lead not found"}

    current_tags = lead.get('tags', [])
    if isinstance(current_tags, str):
        try:
            current_tags = json_module.loads(current_tags)
        except:
            current_tags = []

    tag = await db.fetchrow(
        'SELECT name FROM "CustomerTag" WHERE id = $1 AND "companyId" = $2',
        tag_id, company_id
    )
    if tag and tag['name'] in current_tags:
        current_tags.remove(tag['name'])

    await db.execute(
        'UPDATE "Lead" SET tags = $1 WHERE id = $2 AND "companyId" = $3',
        json_module.dumps(current_tags), lead_id, company_id
    )

    return {"success": True, "lead_id": lead_id, "removed_tag_id": tag_id, "tags": current_tags}


# --- Batch Reach (批量触达) ---

class BatchReachRequest(BaseModel):
    lead_ids: List[str]
    message_template: str
    strategy_id: Optional[str] = None


class BatchReachResponse(BaseModel):
    success_count: int
    failed_count: int


# --- Batch Message Templates (批量消息模板) ---

class BatchMessageTemplateResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    name: str
    content: Optional[str]
    category: Optional[str]
    usage_count: int = Field(validation_alias="usageCount")
    effect_score: float = Field(validation_alias="effectScore")
    description: Optional[str] = None
    platform: Optional[str] = "ALL"
    user_id: Optional[str] = Field(default=None, validation_alias="userId")
    created_at: Optional[datetime] = Field(default=None, validation_alias="createdAt")


@router.get("/batch-message-templates", response_model=List[BatchMessageTemplateResponse])
async def get_batch_message_templates(
    category: Optional[str] = None,
    platform: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get batch message templates."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, name, content, category, "usageCount", "effectScore",
               "description", platform, "userId", "createdAt"
        FROM "BatchMessageTemplate"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if category:
        query += f" AND category = ${len(params)}"
        params.append(category)

    if platform:
        query += f" AND platform = ${len(params)}"
        params.append(platform)

    query += " ORDER BY \"createdAt\" DESC"

    templates = await db.fetch(query, *params)
    return [BatchMessageTemplateResponse(**dict(r)) for r in templates]


@router.post("/batch-message-templates", response_model=BatchMessageTemplateResponse)
async def create_batch_message_template(
    name: str,
    content: str,
    category: Optional[str] = None,
    effect_score: Optional[float] = 0.0,
    description: Optional[str] = None,
    platform: Optional[str] = "ALL",
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new batch message template."""
    company_id = user_data.get("company_id")
    user_id = user_data.get("user_id")

    result = await db.fetchrow(
        """
        INSERT INTO "BatchMessageTemplate" (id, name, content, category, "effectScore", "description", platform, "userId", "companyId")
        VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, name, content, category, "usageCount", "effectScore", "description", platform, "userId", "createdAt"
        """,
        name, content, category, effect_score, description, platform, user_id, company_id
    )

    return BatchMessageTemplateResponse(**dict(result))


# --- Batch Send Records (批量发送记录) ---

class BatchSendRecordResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    lead_id: Optional[str] = Field(default=None, validation_alias="leadId")
    template_id: Optional[str] = Field(default=None, validation_alias="templateId")
    strategy_id: Optional[str] = None
    user_id: Optional[str] = Field(default=None, validation_alias="userId")
    platform: Optional[str]
    status: str
    send_time: Optional[datetime] = Field(default=None, validation_alias="sendTime")
    deliver_time: Optional[datetime] = Field(default=None, validation_alias="deliverTime")
    response_time: Optional[datetime] = Field(default=None, validation_alias="responseTime")
    read_status: bool = Field(validation_alias="readStatus")
    read_time: Optional[datetime] = Field(default=None, validation_alias="readTime")
    error_message: Optional[str] = Field(default=None, validation_alias="errorMessage")
    error_code: Optional[str] = Field(default=None, validation_alias="errorCode")
    lead_name: Optional[str] = None
    template_name: Optional[str] = None
    created_at: Optional[datetime] = Field(default=None, validation_alias="createdAt")


@router.get("/batch-send-records", response_model=List[BatchSendRecordResponse])
async def get_batch_send_records(
    limit: Optional[int] = 100,
    status: Optional[str] = None,
    platform: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get batch send records."""
    company_id = user_data.get("company_id")

    query = """
        SELECT sr.id, sr."leadId", sr."templateId", sr."strategyId", sr."userId",
               sr.platform, sr.status, sr."sendTime", sr."deliverTime",
               sr."responseTime", sr."readStatus", sr."readTime",
               sr."errorMessage", sr."errorCode", sr."createdAt",
               l.name as lead_name, mt.name as template_name
        FROM "BatchSendRecord" sr
        LEFT JOIN "Lead" l ON sr."leadId" = l.id
        LEFT JOIN "BatchMessageTemplate" mt ON sr."templateId" = mt.id
        WHERE sr."companyId" = $1
    """
    params = [company_id]

    if status:
        query += f" AND sr.status = ${len(params) + 1}"
        params.append(status)

    if platform:
        query += f" AND sr.platform = ${len(params) + 1}"
        params.append(platform)

    query += f" ORDER BY sr.\"createdAt\" DESC LIMIT ${len(params) + 1}"
    params.append(limit)

    records = await db.fetch(query, *params)

    return [BatchSendRecordResponse(**dict(r)) for r in records]


@router.get("/batch-send-records/stats", response_model=dict)
async def get_batch_send_records_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get batch send records statistics."""
    company_id = user_data.get("company_id")

    stats = await db.fetchrow(
        """
        SELECT
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'PENDING') as pending,
            COUNT(*) FILTER (WHERE status = 'SENT') as sent,
            COUNT(*) FILTER (WHERE status = 'DELIVERED') as delivered,
            COUNT(*) FILTER (WHERE status = 'REPLIED') as replied,
            COUNT(*) FILTER (WHERE status = 'FAILED') as failed
        FROM "BatchSendRecord"
        WHERE "companyId" = $1
        """,
        company_id
    )

    return dict(stats)


# --- Batch Send Strategies (发送策略) ---

class BatchSendStrategyResponse(BaseModel):
    model_config = {"populate_by_name": True}

    id: str
    name: str
    description: Optional[str] = Field(default=None, validation_alias="description")
    type: Optional[str]
    config: Optional[dict] = None
    platform: Optional[str] = "ALL"
    priority: Optional[int] = 0
    status: str
    start_date: Optional[datetime] = Field(default=None, validation_alias="startDate")
    end_date: Optional[datetime] = Field(default=None, validation_alias="endDate")
    total_limit: Optional[int] = 0
    daily_limit: Optional[int] = 100
    user_id: Optional[str] = Field(default=None, validation_alias="userId")
    created_at: Optional[datetime] = Field(default=None, validation_alias="createdAt")


@router.get("/batch-send-strategies", response_model=List[BatchSendStrategyResponse])
async def get_batch_send_strategies(
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get batch send strategies."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, name, "description", type, config, platform, priority, status,
               "startDate", "endDate", "totalLimit", "dailyLimit", "userId", "createdAt"
        FROM "BatchSendStrategy"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if status:
        query += f" AND status = ${len(params) + 1}"
        params.append(status)

    query += " ORDER BY priority DESC, \"createdAt\" DESC"

    strategies = await db.fetch(query, *params)

    result = []
    for s in strategies:
        item = dict(s)
        if item.get('config') and isinstance(item['config'], str):
            import json
            try:
                item['config'] = json.loads(item['config'])
            except:
                item['config'] = {}
        result.append(BatchSendStrategyResponse(**item))

    return result


@router.post("/batch-send-strategies", response_model=BatchSendStrategyResponse)
async def create_batch_send_strategy(
    name: str,
    strategy_type: str,
    config: Optional[dict] = None,
    status: Optional[str] = "ACTIVE",
    description: Optional[str] = None,
    platform: Optional[str] = "ALL",
    priority: Optional[int] = 0,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    total_limit: Optional[int] = 0,
    daily_limit: Optional[int] = 100,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new batch send strategy."""
    company_id = user_data.get("company_id")
    user_id = user_data.get("user_id")
    import json
    config_str = json.dumps(config) if config else None

    result = await db.fetchrow(
        """
        INSERT INTO "BatchSendStrategy" (id, name, "description", type, config, platform, priority, status,
                                         "startDate", "endDate", "totalLimit", "dailyLimit", "userId", "companyId")
        VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING id, name, "description", type, config, platform, priority, status,
                  "startDate", "endDate", "totalLimit", "dailyLimit", "userId", "createdAt"
        """,
        name, description, strategy_type, config_str, platform, priority, status,
        start_date, end_date, total_limit, daily_limit, user_id, company_id
    )

    item = dict(result)
    if item.get('config') and isinstance(item['config'], str):
        try:
            item['config'] = json.loads(item['config'])
        except:
            item['config'] = {}

    return BatchSendStrategyResponse(**item)


@router.put("/batch-send-strategies/{strategy_id}", response_model=BatchSendStrategyResponse)
async def update_batch_send_strategy(
    strategy_id: str,
    name: Optional[str] = None,
    strategy_type: Optional[str] = None,
    config: Optional[dict] = None,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Update a batch send strategy."""
    company_id = user_data.get("company_id")

    updates = []
    params = [company_id, strategy_id]

    if name is not None:
        updates.append(f"name = ${len(params) + 1}")
        params.append(name)
    if strategy_type is not None:
        updates.append(f"type = ${len(params) + 1}")
        params.append(strategy_type)
    if config is not None:
        import json
        updates.append(f"config = ${len(params) + 1}")
        params.append(json.dumps(config))
    if status is not None:
        updates.append(f"status = ${len(params) + 1}")
        params.append(status)

    if not updates:
        return

    query = f"""
        UPDATE "BatchSendStrategy"
        SET {', '.join(updates)}
        WHERE id = $2 AND "companyId" = $1
        RETURNING id, name, type, config, status
    """

    result = await db.fetchrow(query, *params)

    item = dict(result)
    if item.get('config') and isinstance(item['config'], str):
        import json
        try:
            item['config'] = json.loads(item['config'])
        except:
            item['config'] = {}

    return BatchSendStrategyResponse(**item)


# --- Batch Reach Send (批量发送) ---

from .rabbitmq import get_rabbitmq_manager

@router.post("/batch-reach/send", response_model=dict)
async def batch_reach_send(
    request: BatchReachRequest,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Send batch messages to leads via RabbitMQ."""
    company_id = user_data.get("company_id")
    user_id = user_data.get("sub")

    lead_ids = request.lead_ids
    template_id = request.message_template
    strategy_id = request.strategy_id

    template = await db.fetchrow(
        'SELECT id, content FROM "BatchMessageTemplate" WHERE id = $1 AND "companyId" = $2',
        template_id, company_id
    )

    if not template:
        return {"success": False, "message": "Template not found"}

    template_content = template.get('content', '')

    mq_manager = get_rabbitmq_manager()
    if not mq_manager.connect():
        return {"success": False, "message": "RabbitMQ 连接失败"}
    if not mq_manager.initialize_queues():
        return {"success": False, "message": "RabbitMQ 队列初始化失败"}

    success_count = 0
    failed_count = 0

    for lead_id in lead_ids:
        lead = await db.fetchrow(
            'SELECT id, platform, "platformUid", name FROM "Lead" WHERE id = $1 AND "companyId" = $2',
            lead_id, company_id
        )

        if not lead:
            failed_count += 1
            continue

        dy_open_id = lead.get('platformUid')
        if not dy_open_id:
            failed_count += 1
            continue

        try:
            mq_success = mq_manager.publish_message(
                user_id=user_id,
                company_id=company_id,
                dy_open_id=dy_open_id,
                content=template_content,
                direction="SEND",
                message_type="TEXT",
                nickname=lead.get('name'),
            )

            if mq_success:
                await db.execute(
                    """
                    INSERT INTO "BatchSendRecord" (id, "leadId", "templateId", "strategyId", "userId",
                                                   platform, status, "sendTime", "companyId", "updatedAt")
                    VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'SENT', NOW(), $6, NOW())
                    """,
                    lead_id, template_id, strategy_id, user_id, lead['platform'], company_id
                )

                await db.execute(
                    'UPDATE "BatchMessageTemplate" SET "usageCount" = "usageCount" + 1 WHERE id = $1',
                    template_id
                )

                success_count += 1
            else:
                await db.execute(
                    """
                    INSERT INTO "BatchSendRecord" (id, "leadId", "templateId", "strategyId", "userId",
                                                   platform, status, "sendTime", "companyId",
                                                   "errorMessage", "updatedAt")
                    VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'FAILED', NOW(), $6, $7, NOW())
                    """,
                    lead_id, template_id, strategy_id, user_id, lead['platform'], company_id,
                    "消息发布到队列失败"
                )
                failed_count += 1

        except Exception as e:
            await db.execute(
                """
                INSERT INTO "BatchSendRecord" (id, "leadId", "templateId", "strategyId", "userId",
                                               platform, status, "sendTime", "companyId",
                                               "errorMessage", "updatedAt")
                VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'FAILED', NOW(), $6, $7, NOW())
                """,
                lead_id, template_id, strategy_id, user_id, lead['platform'], company_id,
                str(e)
            )
            failed_count += 1

    return {
        "success": True,
        "success_count": success_count,
        "failed_count": failed_count
    }


# --- Import From Task (从采集任务导入客户) ---

class ImportFromTaskRequest(BaseModel):
    task_id: str
    task_type: str  # 'collection' or 'gaode'


@router.post("/import-from-task", response_model=dict)
async def import_from_task(
    request: ImportFromTaskRequest,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Import leads from a collection task or gaode task to the Lead table."""
    company_id = user_data.get("company_id")

    if request.task_type == 'collection':
        # 从公域流量获客任务导入（短视频评论数据）
        # 从 XHSComment, KSComment, DYComment 表提取数据
        task = await db.fetchrow(
            'SELECT id, keyword, platforms FROM "CollectionTask" WHERE id = $1 AND "company_id" = $2',
            request.task_id, company_id
        )

        if not task:
            return {"success": False, "imported_count": 0, "message": "任务不存在"}

        platforms = task['platforms'] if task['platforms'] else ['xhs']
        imported_count = 0

        async with db.transaction():
            # 导入小红书评论用户
            if 'xhs' in platforms:
                xhs_comments = await db.fetch(
                    '''
                    SELECT DISTINCT ON (user_nickname)
                           user_nickname as name,
                           user_red_id as "platformUid",
                           user_avatar as "avatarUrl",
                           user_nickname as source,
                           '小红书' as platform
                    FROM "XHSComment"
                    WHERE task_id = $1 AND user_nickname IS NOT NULL AND user_nickname != ''
                    ''',
                    request.task_id
                )
                for comment in xhs_comments:
                    existing = await db.fetchrow(
                        'SELECT id FROM "Lead" WHERE "companyId" = $1 AND "platformUid" = $2 AND platform = $3',
                        company_id, comment['platformUid'], '小红书'
                    )
                    if not existing:
                        await db.execute(
                            '''
                            INSERT INTO "Lead" (id, name, "platformUid", "avatarUrl", platform, source, status, tags, "companyId", "sourceTaskId", "sourceTaskType", "updatedAt")
                            VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'NEW', '[]', $6, $7, $8, NOW())
                            ''',
                            comment['name'],
                            comment['platformUid'],
                            comment['avatarUrl'],
                            '小红书',
                            f"短视频评论-{comment['source']}",
                            company_id,
                            request.task_id,
                            'collection'
                        )
                        imported_count += 1

            # 导入快手评论用户
            if 'ks' in platforms:
                ks_comments = await db.fetch(
                    '''
                    SELECT DISTINCT ON (user_nickname)
                           user_nickname as name,
                           user_kwai_id as "platformUid",
                           user_avatar as "avatarUrl",
                           user_nickname as source,
                           '快手' as platform
                    FROM "KSComment"
                    WHERE task_id = $1 AND user_nickname IS NOT NULL AND user_nickname != ''
                    ''',
                    request.task_id
                )
                for comment in ks_comments:
                    existing = await db.fetchrow(
                        'SELECT id FROM "Lead" WHERE "companyId" = $1 AND "platformUid" = $2 AND platform = $3',
                        company_id, comment['platformUid'], '快手'
                    )
                    if not existing:
                        await db.execute(
                            '''
                            INSERT INTO "Lead" (id, name, "platformUid", "avatarUrl", platform, source, status, tags, "companyId", "sourceTaskId", "sourceTaskType", "updatedAt")
                            VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'NEW', '[]', $6, $7, $8, NOW())
                            ''',
                            comment['name'],
                            comment['platformUid'],
                            comment['avatarUrl'],
                            '快手',
                            f"短视频评论-{comment['source']}",
                            company_id,
                            request.task_id,
                            'collection'
                        )
                        imported_count += 1

            # 导入抖音评论用户
            if 'dy' in platforms:
                dy_comments = await db.fetch(
                    '''
                    SELECT DISTINCT ON (user_nickname)
                           user_nickname as name,
                           user_uid as "platformUid",
                           user_avatar as "avatarUrl",
                           user_nickname as source,
                           '抖音' as platform
                    FROM "DYComment"
                    WHERE task_id = $1 AND user_nickname IS NOT NULL AND user_nickname != ''
                    ''',
                    request.task_id
                )
                for comment in dy_comments:
                    existing = await db.fetchrow(
                        'SELECT id FROM "Lead" WHERE "companyId" = $1 AND "platformUid" = $2 AND platform = $3',
                        company_id, comment['platformUid'], '抖音'
                    )
                    if not existing:
                        await db.execute(
                            '''
                            INSERT INTO "Lead" (id, name, "platformUid", "avatarUrl", platform, source, status, tags, "companyId", "sourceTaskId", "sourceTaskType", "updatedAt")
                            VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'NEW', '[]', $6, $7, $8, NOW())
                            ''',
                            comment['name'],
                            comment['platformUid'],
                            comment['avatarUrl'],
                            '抖音',
                            f"短视频评论-{comment['source']}",
                            company_id,
                            request.task_id,
                            'collection'
                        )
                        imported_count += 1

        return {
            "success": True,
            "imported_count": imported_count,
            "message": f"成功导入 {imported_count} 条客户数据"
        }

    elif request.task_type == 'gaode':
        # 从B2B精准获客任务导入（地图商家数据）
        task = await db.fetchrow(
            'SELECT id, keywords, category, city FROM "GaodeCollectionTask" WHERE id = $1 AND "company_id" = $2',
            request.task_id, company_id
        )

        if not task:
            return {"success": False, "imported_count": 0, "message": "任务不存在"}

        imported_count = 0

        async with db.transaction():
            merchants = await db.fetch(
                '''
                SELECT name, phone, address, cityname, adname, type
                FROM "GaodeMerchant"
                WHERE task_id = $1 AND name IS NOT NULL AND name != ''
                ''',
                request.task_id
            )

            for merchant in merchants:
                existing = await db.fetchrow(
                    'SELECT id FROM "Lead" WHERE "companyId" = $1 AND name = $2 AND platform = $3',
                    company_id, merchant['name'], '高德地图'
                )
                if not existing:
                    await db.execute(
                        '''
                        INSERT INTO "Lead" (id, name, phone, address, platform, source, status, tags, "companyId", "sourceTaskId", "sourceTaskType", "updatedAt")
                        VALUES (gen_random_uuid()::text, $1, $2, $3, $4, $5, 'NEW', '[]', $6, $7, $8, NOW())
                        ''',
                        merchant['name'],
                        merchant['phone'],
                        merchant['address'],
                        '高德地图',
                        f"{merchant['cityname'] or ''}-{merchant['adname'] or ''}" if merchant['cityname'] or merchant['adname'] else merchant['type'] or '未知',
                        company_id,
                        request.task_id,
                        'gaode'
                    )
                    imported_count += 1

        return {
            "success": True,
            "imported_count": imported_count,
            "message": f"成功导入 {imported_count} 条客户数据"
        }

    else:
        return {"success": False, "imported_count": 0, "message": "无效的任务类型"}
