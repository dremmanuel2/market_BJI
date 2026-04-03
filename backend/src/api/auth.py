"""
Authentication API endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr

from ..core.security import hash_password, verify_password, create_access_token
from ..db.database import execute_query
from .base import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])


class RegisterRequest(BaseModel):
    email: EmailStr
    name: str
    password: str
    company_name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    company_id: str


@router.post("/register", response_model=TokenResponse)
async def register(request: RegisterRequest):
    """Register a new user and company."""
    # Check if user already exists
    existing = await execute_query(
        "SELECT id FROM \"User\" WHERE email = $1",
        request.email,
        fetch_one=True
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Create company
    company = await execute_query(
        """
        INSERT INTO "Company" (id, name, "createdAt", "updatedAt")
        VALUES (gen_random_uuid(), $1, now(), now())
        RETURNING id
        """,
        request.company_name,
        fetch_one=True
    )


    # Hash password and create user
    hashed = hash_password(request.password)
    user = await execute_query(
        """
        INSERT INTO "User" (id, email, name, password, role, "companyId", "createdAt", "updatedAt")
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, now(), now())
        RETURNING id, email, name, role, "companyId"
        """,
        request.email,
        request.name,
        hashed,
        "ADMIN",
        company["id"],
        fetch_one=True
    )

    # Generate token
    token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "company_id": company["id"]
    })

    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest):
    """Authenticate user and return access token."""
    user = await execute_query(
        """
        SELECT id, email, name, password, role, "companyId"
        FROM "User"
        WHERE email = $1
        """,
        request.email,
        fetch_one=True
    )

    if not user or not verify_password(request.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )

    token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "company_id": user["companyId"]
    })

    return TokenResponse(access_token=token)


@router.get("/me", response_model=UserResponse)
async def get_me(user_data: dict = Depends(get_current_user)):
    """Get current user information."""
    user = await execute_query(
        """
        SELECT id, email, name, role, "companyId"
        FROM "User"
        WHERE id = $1
        """,
        user_data["sub"],
        fetch_one=True
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return UserResponse(**user)
