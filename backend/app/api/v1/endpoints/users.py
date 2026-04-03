"""
用户 API - /api/v1/users
"""
from fastapi import APIRouter, Depends

from app.schemas.schemas import BaseResponse, UserResponse, UserUpdate
from app.services.services import UserService
from app.api.deps.auth import get_current_user

router = APIRouter(prefix="/users", tags=["用户"])


@router.get("/me", response_model=BaseResponse[UserResponse])
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """
    获取当前用户信息
    """
    return BaseResponse(data=current_user)


@router.patch("/me", response_model=BaseResponse[UserResponse])
async def update_current_user(
    user_update: UserUpdate,
    current_user: dict = Depends(get_current_user),
):
    """
    更新当前用户信息
    """
    service = UserService()
    updated_user = service.update(current_user["id"], **user_update.model_dump(exclude_unset=True))
    return BaseResponse(data=updated_user)


@router.get("/{user_id}", response_model=BaseResponse[UserResponse])
async def get_user(user_id: int):
    """
    获取用户详情
    """
    service = UserService()
    user = service.get_by_id(user_id)
    return BaseResponse(data=user)
