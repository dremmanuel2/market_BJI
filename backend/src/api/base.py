"""
Base API router with common dependencies.
"""
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from ..core.security import decode_access_token
from ..db.database import get_db_connection

security = HTTPBearer()

router = APIRouter()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Dependency to get current authenticated user from JWT token."""
    token = credentials.credentials
    payload = decode_access_token(token)

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return payload


async def get_current_user_optional(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
):
    """Optional version of get_current_user for public endpoints."""
    if credentials is None:
        return None

    token = credentials.credentials
    return decode_access_token(token)


async def get_db():
    """Dependency to get database connection."""
    async with get_db_connection() as conn:
        yield conn
