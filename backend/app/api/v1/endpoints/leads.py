"""
线索 API - /api/v1/leads
"""
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.schemas.schemas import (
    BaseResponse, PaginatedResponse,
    LeadCreate, LeadUpdate, LeadResponse,
)
from app.services.services import LeadService
from app.api.deps.auth import get_current_user

router = APIRouter(prefix="/leads", tags=["线索管理"])


@router.get("", response_model=PaginatedResponse[List[LeadResponse]])
async def get_leads(
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=1, le=100, description="每页数量"),
    status: Optional[str] = Query(None, description="状态：NEW/CONTACTED/CONVERTED"),
    keyword: Optional[str] = Query(None, description="搜索关键词"),
    current_user: dict = Depends(get_current_user),
):
    """
    获取线索列表
    """
    service = LeadService()
    offset = (page - 1) * page_size

    if keyword:
        leads = service.search(current_user["company_id"], keyword)
        return PaginatedResponse(data=leads, total=len(leads), page=1, page_size=len(leads))

    leads, total = service.get_all(
        company_id=current_user["company_id"],
        status=status,
        limit=page_size,
        offset=offset,
    )
    return PaginatedResponse(
        data=leads,
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{lead_id}", response_model=BaseResponse[LeadResponse])
async def get_lead(
    lead_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    获取线索详情
    """
    service = LeadService()
    lead = service.get_by_id(lead_id)
    return BaseResponse(data=lead)


@router.post("", response_model=BaseResponse[LeadResponse])
async def create_lead(
    lead: LeadCreate,
    current_user: dict = Depends(get_current_user),
):
    """
    创建线索
    """
    service = LeadService()
    new_lead = service.create(current_user["company_id"], **lead.model_dump())
    return BaseResponse(data=new_lead)


@router.patch("/{lead_id}", response_model=BaseResponse[LeadResponse])
async def update_lead(
    lead_id: int,
    lead_update: LeadUpdate,
    current_user: dict = Depends(get_current_user),
):
    """
    更新线索
    """
    service = LeadService()
    updated = service.update(lead_id, **lead_update.model_dump(exclude_unset=True))
    return BaseResponse(data=updated)


@router.delete("/{lead_id}")
async def delete_lead(
    lead_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    删除线索
    """
    service = LeadService()
    service.delete(lead_id)
    return BaseResponse(message="删除成功")
