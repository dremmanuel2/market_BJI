"""
社交账号 API - /api/v1/social-accounts
"""
from typing import List, Optional

from fastapi import APIRouter, Depends, Query

from app.schemas.schemas import BaseResponse, SocialAccountCreate, SocialAccountResponse
from app.services.services import SocialAccountService
from app.api.deps.auth import get_current_user

router = APIRouter(prefix="/social-accounts", tags=["社交账号"])


@router.get("", response_model=BaseResponse[List[SocialAccountResponse]])
async def get_social_accounts(
    platform: Optional[str] = Query(None, description="平台类型"),
    current_user: dict = Depends(get_current_user),
):
    """
    获取社交账号列表
    """
    service = SocialAccountService()
    if platform:
        accounts = service.get_by_platform(platform, current_user["company_id"])
    else:
        accounts = service.get_all(current_user["company_id"])
    return BaseResponse(data=accounts)


@router.post("", response_model=BaseResponse[SocialAccountResponse])
async def create_social_account(
    account: SocialAccountCreate,
    current_user: dict = Depends(get_current_user),
):
    """
    创建社交账号
    """
    service = SocialAccountService()
    new_account = service.create(current_user["company_id"], **account.model_dump())
    return BaseResponse(data=new_account)


@router.patch("/{account_id}/status", response_model=BaseResponse[SocialAccountResponse])
async def update_account_status(
    account_id: int,
    status: str = Query(..., description="状态：ONLINE/OFFLINE"),
    current_user: dict = Depends(get_current_user),
):
    """
    更新账号状态
    """
    service = SocialAccountService()
    updated = service.update_status(account_id, status)
    return BaseResponse(data=updated)
