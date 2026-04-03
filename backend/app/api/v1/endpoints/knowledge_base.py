"""
知识库 API - /api/v1/knowledge-base
"""
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.schemas.schemas import (
    BaseResponse, PaginatedResponse,
    KnowledgeBaseCreate, KnowledgeBaseUpdate, KnowledgeBaseResponse,
)
from app.services.services import KnowledgeBaseService
from app.api.deps.auth import get_current_user

router = APIRouter(prefix="/knowledge-base", tags=["知识库"])


@router.get("", response_model=BaseResponse[List[KnowledgeBaseResponse]])
async def get_knowledge_items(
    category: Optional[str] = Query(None, description="分类"),
    current_user: dict = Depends(get_current_user),
):
    """
    获取知识库列表
    """
    service = KnowledgeBaseService()
    items = service.get_all(current_user["company_id"], category=category)
    return BaseResponse(data=items)


@router.get("/search", response_model=BaseResponse[List[KnowledgeBaseResponse]])
async def search_knowledge(
    keyword: str = Query(..., description="搜索关键词"),
    current_user: dict = Depends(get_current_user),
):
    """
    搜索知识库
    """
    service = KnowledgeBaseService()
    items = service.search(current_user["company_id"], keyword)
    return BaseResponse(data=items)


@router.get("/{kb_id}", response_model=BaseResponse[KnowledgeBaseResponse])
async def get_knowledge_item(
    kb_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    获取知识详情
    """
    service = KnowledgeBaseService()
    item = service.get_by_id(kb_id)
    return BaseResponse(data=item)


@router.post("", response_model=BaseResponse[KnowledgeBaseResponse])
async def create_knowledge_item(
    item: KnowledgeBaseCreate,
    current_user: dict = Depends(get_current_user),
):
    """
    创建知识
    """
    service = KnowledgeBaseService()
    new_item = service.create(current_user["company_id"], **item.model_dump())
    return BaseResponse(data=new_item)


@router.patch("/{kb_id}", response_model=BaseResponse[KnowledgeBaseResponse])
async def update_knowledge_item(
    kb_id: int,
    item_update: KnowledgeBaseUpdate,
    current_user: dict = Depends(get_current_user),
):
    """
    更新知识
    """
    service = KnowledgeBaseService()
    updated = service.update(kb_id, **item_update.model_dump(exclude_unset=True))
    return BaseResponse(data=updated)


@router.delete("/{kb_id}")
async def delete_knowledge_item(
    kb_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    删除知识
    """
    service = KnowledgeBaseService()
    service.delete(kb_id)
    return BaseResponse(message="删除成功")
