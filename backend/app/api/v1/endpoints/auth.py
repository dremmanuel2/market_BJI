"""
认证 API - /api/v1/auth
"""
from fastapi import APIRouter, Depends

from app.schemas.schemas import (
    BaseResponse, TokenResponse,
    LoginRequest, RegisterRequest, RefreshTokenRequest,
)
from app.services.services import AuthService
from app.api.deps.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["认证"])


@router.post("/register", response_model=BaseResponse[TokenResponse])
async def register(request: RegisterRequest):
    """
    用户注册
    """
    service = AuthService()
    result = service.register(
        email=request.email,
        password=request.password,
        name=request.name,
    )
    return BaseResponse(data=result)


@router.post("/login", response_model=BaseResponse[TokenResponse])
async def login(request: LoginRequest):
    """
    用户登录
    """
    service = AuthService()
    result = service.login(
        email=request.email,
        password=request.password,
    )
    return BaseResponse(data=result)


@router.post("/refresh", response_model=BaseResponse[TokenResponse])
async def refresh_token(request: RefreshTokenRequest):
    """
    刷新访问令牌
    """
    service = AuthService()
    result = service.refresh_token(
        refresh_token=request.refresh_token,
    )
    return BaseResponse(data=result)


@router.get("/me", response_model=BaseResponse[dict])
async def get_me(current_user: dict = Depends(get_current_user)):
    """
    获取当前用户信息
    """
    return BaseResponse(data=current_user)
