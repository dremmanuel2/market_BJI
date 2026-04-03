"""
内容选题 API - /api/v1/content-topics
"""
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.schemas.schemas import (
    BaseResponse, PaginatedResponse,
    ContentTopicCreate, ContentTopicUpdate, ContentTopicResponse,
)
from app.services.services import ContentTopicService
from app.api.deps.auth import get_current_user

router = APIRouter(prefix="/content-topics", tags=["内容选题"])


@router.get("", response_model=PaginatedResponse[List[ContentTopicResponse]])
async def get_content_topics(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    current_user: dict = Depends(get_current_user),
):
    """
    获取内容选题列表
    """
    service = ContentTopicService()
    offset = (page - 1) * page_size
    topics, total = service.get_all(
        company_id=current_user["company_id"],
        limit=page_size,
        offset=offset,
    )
    return PaginatedResponse(
        data=topics,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{topic_id}", response_model=BaseResponse[ContentTopicResponse])
async def get_content_topic(
    topic_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    获取选题详情
    """
    service = ContentTopicService()
    topic = service.get_by_id(topic_id)
    return BaseResponse(data=topic)


@router.post("", response_model=BaseResponse[ContentTopicResponse])
async def create_content_topic(
    topic: ContentTopicCreate,
    current_user: dict = Depends(get_current_user),
):
    """
    创建内容选题
    """
    service = ContentTopicService()
    new_topic = service.create(current_user["company_id"], **topic.model_dump())
    return BaseResponse(data=new_topic)


@router.patch("/{topic_id}", response_model=BaseResponse[ContentTopicResponse])
async def update_content_topic(
    topic_id: int,
    topic_update: ContentTopicUpdate,
    current_user: dict = Depends(get_current_user),
):
    """
    更新内容选题
    """
    service = ContentTopicService()
    updated = service.update(topic_id, **topic_update.model_dump(exclude_unset=True))
    return BaseResponse(data=updated)


@router.delete("/{topic_id}")
async def delete_content_topic(
    topic_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    删除内容选题
    """
    service = ContentTopicService()
    service.delete(topic_id)
    return BaseResponse(message="删除成功")
