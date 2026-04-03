"""
销售话术 API - /api/v1/sales-scripts
"""
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.schemas.schemas import (
    BaseResponse, PaginatedResponse,
    SalesScriptCreate, SalesScriptUpdate, SalesScriptResponse,
)
from app.services.services import SalesScriptService
from app.api.deps.auth import get_current_user

router = APIRouter(prefix="/sales-scripts", tags=["销售话术"])


@router.get("", response_model=BaseResponse[List[SalesScriptResponse]])
async def get_sales_scripts(
    category: Optional[str] = Query(None, description="分类"),
    current_user: dict = Depends(get_current_user),
):
    """
    获取销售话术列表
    """
    service = SalesScriptService()
    scripts = service.get_all(current_user["company_id"], category=category)
    return BaseResponse(data=scripts)


@router.get("/{script_id}", response_model=BaseResponse[SalesScriptResponse])
async def get_sales_script(
    script_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    获取话术详情
    """
    service = SalesScriptService()
    script = service.get_by_id(script_id)
    return BaseResponse(data=script)


@router.post("", response_model=BaseResponse[SalesScriptResponse])
async def create_sales_script(
    script: SalesScriptCreate,
    current_user: dict = Depends(get_current_user),
):
    """
    创建销售话术
    """
    service = SalesScriptService()
    new_script = service.create(current_user["company_id"], **script.model_dump())
    return BaseResponse(data=new_script)


@router.patch("/{script_id}", response_model=BaseResponse[SalesScriptResponse])
async def update_sales_script(
    script_id: int,
    script_update: SalesScriptUpdate,
    current_user: dict = Depends(get_current_user),
):
    """
    更新话术
    """
    service = SalesScriptService()
    updated = service.update(script_id, **script_update.model_dump(exclude_unset=True))
    return BaseResponse(data=updated)


@router.delete("/{script_id}")
async def delete_sales_script(
    script_id: int,
    current_user: dict = Depends(get_current_user),
):
    """
    删除话术
    """
    service = SalesScriptService()
    service.delete(script_id)
    return BaseResponse(message="删除成功")
