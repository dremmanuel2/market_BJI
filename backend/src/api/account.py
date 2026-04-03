"""
账号权限管理 API endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from enum import Enum

from ..core.security import hash_password, verify_password
from ..db.database import execute_query
from .base import get_current_user

router = APIRouter(prefix="/accounts", tags=["账号权限管理"])


class UserRole(str, Enum):
    ADMIN = "ADMIN"
    MANAGER = "MANAGER"
    MEMBER = "MEMBER"


class AccountCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    role: UserRole = UserRole.MEMBER


class AccountUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[UserRole] = None
    password: Optional[str] = None


class AccountResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str
    avatar: Optional[str] = None
    company_id: str
    created_at: str

    class Config:
        from_attributes = True


class RoleCreate(BaseModel):
    name: str
    permissions: List[str] = []
    description: Optional[str] = None


class RoleUpdate(BaseModel):
    name: Optional[str] = None
    permissions: Optional[List[str]] = None
    description: Optional[str] = None


class RoleResponse(BaseModel):
    id: str
    name: str
    permissions: List[str]
    description: Optional[str]
    created_at: str


class PermissionResponse(BaseModel):
    id: str
    resource: str
    action: str
    description: Optional[str]


# ============ 账号管理 ============

@router.get("", response_model=List[AccountResponse])
async def list_accounts(
    user_data: dict = Depends(get_current_user)
):
    """获取当前公司的所有账号列表."""
    company_id = user_data.get("company_id")

    users = await execute_query(
        """
        SELECT id, email, name, role, avatar, "companyId", "createdAt"
        FROM "User"
        WHERE "companyId" = $1
        ORDER BY "createdAt" DESC
        """,
        company_id
    )

    return [
        AccountResponse(
            id=u["id"],
            email=u["email"],
            name=u["name"],
            role=u["role"],
            avatar=u["avatar"],
            company_id=u["companyId"],
            created_at=u["createdAt"].isoformat() if u["createdAt"] else ""
        )
        for u in users
    ]


@router.post("", response_model=AccountResponse, status_code=status.HTTP_201_CREATED)
async def create_account(
    request: AccountCreate,
    user_data: dict = Depends(get_current_user)
):
    """创建新账号 (仅 ADMIN 可操作)."""
    company_id = user_data.get("company_id")

    # 检查权限
    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以创建账号"
        )

    # 检查邮箱是否已存在
    existing = await execute_query(
        'SELECT id FROM "User" WHERE email = $1',
        request.email,
        fetch_one=True
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="该邮箱已被注册"
        )

    # 创建账号
    hashed = hash_password(request.password)
    user = await execute_query(
        """
        INSERT INTO "User" (email, name, password, role, "companyId")
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, email, name, role, avatar, "companyId", "createdAt"
        """,
        request.email,
        request.name,
        hashed,
        request.role.value,
        company_id,
        fetch_one=True
    )

    return AccountResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        avatar=user["avatar"],
        company_id=user["companyId"],
        created_at=user["createdAt"].isoformat() if user["createdAt"] else ""
    )


@router.get("/{account_id}", response_model=AccountResponse)
async def get_account(
    account_id: str,
    user_data: dict = Depends(get_current_user)
):
    """获取指定账号详情."""
    company_id = user_data.get("company_id")

    user = await execute_query(
        """
        SELECT id, email, name, role, avatar, "companyId", "createdAt"
        FROM "User"
        WHERE id = $1 AND "companyId" = $2
        """,
        account_id,
        company_id,
        fetch_one=True
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="账号不存在"
        )

    return AccountResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        avatar=user["avatar"],
        company_id=user["companyId"],
        created_at=user["createdAt"].isoformat() if user["createdAt"] else ""
    )


@router.put("/{account_id}", response_model=AccountResponse)
async def update_account(
    account_id: str,
    request: AccountUpdate,
    user_data: dict = Depends(get_current_user)
):
    """更新账号信息 (仅 ADMIN 可操作)."""
    company_id = user_data.get("company_id")

    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以更新账号"
        )

    # 检查账号是否存在
    existing = await execute_query(
        'SELECT id FROM "User" WHERE id = $1 AND "companyId" = $2',
        account_id,
        company_id,
        fetch_one=True
    )
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="账号不存在"
        )

    # 构建更新语句
    updates = []
    params = []
    param_idx = 1

    if request.name is not None:
        updates.append(f'name = ${param_idx}')
        params.append(request.name)
        param_idx += 1

    if request.role is not None:
        updates.append(f'role = ${param_idx}')
        params.append(request.role.value)
        param_idx += 1

    if request.password is not None:
        updates.append(f'password = ${param_idx}')
        params.append(hash_password(request.password))
        param_idx += 1

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="没有需要更新的字段"
        )

    params.extend([account_id, company_id])

    user = await execute_query(
        f"""
        UPDATE "User"
        SET {" , ".join(updates)}
        WHERE id = ${param_idx} AND "companyId" = ${param_idx + 1}
        RETURNING id, email, name, role, avatar, "companyId", "createdAt"
        """,
        *params,
        fetch_one=True
    )

    return AccountResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        avatar=user["avatar"],
        company_id=user["companyId"],
        created_at=user["createdAt"].isoformat() if user["createdAt"] else ""
    )


@router.delete("/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_account(
    account_id: str,
    user_data: dict = Depends(get_current_user)
):
    """删除账号 (仅 ADMIN 可操作，不能删除自己)."""
    company_id = user_data.get("company_id")
    current_user_id = user_data.get("sub")

    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以删除账号"
        )

    if account_id == current_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="不能删除自己的账号"
        )

    # 检查账号是否存在
    existing = await execute_query(
        'SELECT id FROM "User" WHERE id = $1 AND "companyId" = $2',
        account_id,
        company_id,
        fetch_one=True
    )
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="账号不存在"
        )

    # 删除用户角色关联
    await execute_query(
        'DELETE FROM "UserRole" WHERE "userId" = $1',
        account_id,
        fetch=False
    )

    # 删除账号
    await execute_query(
        'DELETE FROM "User" WHERE id = $1',
        account_id,
        fetch=False
    )


# ============ 角色管理 ============

@router.get("/roles", response_model=List[RoleResponse])
async def list_roles(
    user_data: dict = Depends(get_current_user)
):
    """获取当前公司的角色列表."""
    company_id = user_data.get("company_id")

    # 获取系统内置角色和公司自定义角色
    roles = await execute_query(
        """
        SELECT id, name, permissions, description, "createdAt"
        FROM "Role"
        WHERE name IN ('ADMIN', 'MANAGER', 'MEMBER')
        OR "companyId" = $1
        ORDER BY
            CASE name
                WHEN 'ADMIN' THEN 1
                WHEN 'MANAGER' THEN 2
                WHEN 'MEMBER' THEN 3
                ELSE 4
            END
        """,
        company_id
    )

    return [
        RoleResponse(
            id=r["id"],
            name=r["name"],
            permissions=r["permissions"] if isinstance(r["permissions"], list) else [],
            description=r["description"],
            created_at=r["createdAt"].isoformat() if r["createdAt"] else ""
        )
        for r in roles
    ]


@router.post("/roles", response_model=RoleResponse, status_code=status.HTTP_201_CREATED)
async def create_role(
    request: RoleCreate,
    user_data: dict = Depends(get_current_user)
):
    """创建自定义角色 (仅 ADMIN 可操作)."""
    company_id = user_data.get("company_id")

    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以创建角色"
        )

    # 检查角色名是否已存在
    existing = await execute_query(
        'SELECT id FROM "Role" WHERE name = $1',
        request.name,
        fetch_one=True
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="该角色名已存在"
        )

    role = await execute_query(
        """
        INSERT INTO "Role" (name, permissions, description, companyId)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, permissions, description, "createdAt"
        """,
        request.name,
        request.permissions,
        request.description,
        company_id,
        fetch_one=True
    )

    return RoleResponse(
        id=role["id"],
        name=role["name"],
        permissions=role["permissions"] if isinstance(role["permissions"], list) else [],
        description=role["description"],
        created_at=role["createdAt"].isoformat() if role["createdAt"] else ""
    )


@router.put("/roles/{role_id}", response_model=RoleResponse)
async def update_role(
    role_id: str,
    request: RoleUpdate,
    user_data: dict = Depends(get_current_user)
):
    """更新角色权限 (仅 ADMIN 可操作)."""
    company_id = user_data.get("company_id")

    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以更新角色"
        )

    # 检查角色是否存在
    existing = await execute_query(
        'SELECT id FROM "Role" WHERE id = $1',
        role_id,
        fetch_one=True
    )
    if not existing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="角色不存在"
        )

    # 不允许修改内置角色
    if role_id in (
        await execute_query('SELECT id FROM "Role" WHERE name IN ($1, $2, $3)', "ADMIN", "MANAGER", "MEMBER", fetch=False)
    ):
        # 获取角色名判断是否内置
        role_check = await execute_query(
            'SELECT name FROM "Role" WHERE id = $1',
            role_id,
            fetch_one=True
        )
        if role_check and role_check["name"] in ("ADMIN", "MANAGER", "MEMBER"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="不能修改内置角色"
            )

    updates = []
    params = []
    param_idx = 1

    if request.name is not None:
        updates.append(f'name = ${param_idx}')
        params.append(request.name)
        param_idx += 1

    if request.permissions is not None:
        updates.append(f'permissions = ${param_idx}')
        params.append(request.permissions)
        param_idx += 1

    if request.description is not None:
        updates.append(f'description = ${param_idx}')
        params.append(request.description)
        param_idx += 1

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="没有需要更新的字段"
        )

    params.append(role_id)

    role = await execute_query(
        f"""
        UPDATE "Role"
        SET {" , ".join(updates)}
        WHERE id = ${param_idx}
        RETURNING id, name, permissions, description, "createdAt"
        """,
        *params,
        fetch_one=True
    )

    return RoleResponse(
        id=role["id"],
        name=role["name"],
        permissions=role["permissions"] if isinstance(role["permissions"], list) else [],
        description=role["description"],
        created_at=role["createdAt"].isoformat() if role["createdAt"] else ""
    )


@router.delete("/roles/{role_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_role(
    role_id: str,
    user_data: dict = Depends(get_current_user)
):
    """删除自定义角色 (仅 ADMIN 可操作)."""
    company_id = user_data.get("company_id")

    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以删除角色"
        )

    # 检查角色是否存在
    role = await execute_query(
        'SELECT id, name FROM "Role" WHERE id = $1',
        role_id,
        fetch_one=True
    )
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="角色不存在"
        )

    # 不允许删除内置角色
    if role["name"] in ("ADMIN", "MANAGER", "MEMBER"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="不能删除内置角色"
        )

    # 删除角色权限关联
    await execute_query(
        'DELETE FROM "RolePermission" WHERE "roleId" = $1',
        role_id,
        fetch=False
    )

    # 删除用户角色关联
    await execute_query(
        'DELETE FROM "UserRole" WHERE "roleId" = $1',
        role_id,
        fetch=False
    )

    # 删除角色
    await execute_query(
        'DELETE FROM "Role" WHERE id = $1',
        role_id,
        fetch=False
    )


# ============ 权限管理 ============

@router.get("/permissions", response_model=List[PermissionResponse])
async def list_permissions(
    user_data: dict = Depends(get_current_user)
):
    """获取所有可用权限列表."""
    permissions = await execute_query(
        """
        SELECT id, resource, action, description
        FROM "Permission"
        ORDER BY resource, action
        """
    )

    return [
        PermissionResponse(
            id=p["id"],
            resource=p["resource"],
            action=p["action"],
            description=p["description"]
        )
        for p in permissions
    ]


# ============ 分配角色 ============

@router.post("/{account_id}/roles", status_code=status.HTTP_204_NO_CONTENT)
async def assign_role_to_account(
    account_id: str,
    role_id: str,
    user_data: dict = Depends(get_current_user)
):
    """为账号分配角色 (仅 ADMIN 可操作)."""
    company_id = user_data.get("company_id")

    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以为账号分配角色"
        )

    # 检查账号是否存在
    user = await execute_query(
        'SELECT id FROM "User" WHERE id = $1 AND "companyId" = $2',
        account_id,
        company_id,
        fetch_one=True
    )
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="账号不存在"
        )

    # 检查角色是否存在
    role = await execute_query(
        'SELECT id FROM "Role" WHERE id = $1',
        role_id,
        fetch_one=True
    )
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="角色不存在"
        )

    # 更新用户角色
    await execute_query(
        """
        INSERT INTO "UserRole" (id, "userId", "roleId", "companyId")
        VALUES (uuid_generate_v4(), $1, $2, $3)
        ON CONFLICT ("userId", "roleId") DO NOTHING
        """,
        account_id,
        role_id,
        company_id,
        fetch=False
    )


@router.delete("/{account_id}/roles/{role_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_role_from_account(
    account_id: str,
    role_id: str,
    user_data: dict = Depends(get_current_user)
):
    """移除账号的角色 (仅 ADMIN 可操作)."""
    company_id = user_data.get("company_id")

    if user_data.get("role") != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="只有管理员可以移除账号的角色"
        )

    await execute_query(
        """
        DELETE FROM "UserRole"
        WHERE "userId" = $1 AND "roleId" = $2 AND "companyId" = $3
        """,
        account_id,
        role_id,
        company_id,
        fetch=False
    )
