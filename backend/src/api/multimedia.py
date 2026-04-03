"""
Multimedia Producer (多媒体制作人) API endpoints.
"""
from fastapi import APIRouter, Depends, UploadFile, File
from pydantic import BaseModel
from typing import List, Optional

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/multimedia", tags=["Multimedia"])


# --- Materials (素材管理) ---

class MaterialResponse(BaseModel):
    id: str
    type: str
    title: str
    file_url: str
    thumbnail: Optional[str]
    duration: Optional[int]
    size: Optional[int]
    tags: List[str]


@router.get("/materials", response_model=List[MaterialResponse])
async def get_materials(
    material_type: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get materials list."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, type, title, "fileUrl", thumbnail, duration, size, tags
        FROM "Material"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if material_type:
        query += " AND type = $2"
        params.append(material_type)

    query += " ORDER BY \"createdAt\" DESC"

    materials = await db.fetch(query, *params)
    return [MaterialResponse(**dict(r)) for r in materials]


@router.post("/materials", response_model=MaterialResponse)
async def upload_material(
    title: str,
    material_type: str,
    file_url: str,
    thumbnail: Optional[str] = None,
    duration: Optional[int] = None,
    size: Optional[int] = None,
    tags: Optional[List[str]] = [],
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Upload a new material."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "Material" (type, title, "fileUrl", thumbnail, duration, size, tags, "companyId")
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id, type, title, "fileUrl", thumbnail, duration, size, tags
        """,
        material_type, title, file_url, thumbnail, duration, size, tags, company_id
    )

    return MaterialResponse(**dict(result))


# --- Video Projects (智能剪辑) ---

class VideoProjectResponse(BaseModel):
    id: str
    type: str
    title: str
    config: dict
    status: str
    output_url: Optional[str]


@router.get("/projects", response_model=List[VideoProjectResponse])
async def get_video_projects(
    project_type: Optional[str] = None,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get video projects list."""
    user_id = user_data.get("sub")

    query = """
        SELECT id, type, title, config, status, "outputUrl"
        FROM "VideoProject"
        WHERE "userId" = $1
    """
    params = [user_id]

    if project_type:
        query += " AND type = $2"
        params.append(project_type)

    if status:
        query += f" AND ${len(params)} = '{status}'"
        params.append(status)

    query += " ORDER BY \"createdAt\" DESC"

    projects = await db.fetch(query, *params)
    return [VideoProjectResponse(**dict(r)) for r in projects]


@router.post("/projects", response_model=VideoProjectResponse)
async def create_video_project(
    title: str,
    project_type: str,
    config: dict = {},
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new video project."""
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "VideoProject" (type, title, config, status, "userId", "companyId")
        VALUES ($1, $2, $3, 'DRAFT', $4, $5)
        RETURNING id, type, title, config, status, "outputUrl"
        """,
        project_type, title, config, user_id, company_id
    )

    return VideoProjectResponse(**dict(result))


# --- Digital Human (数字人克隆) ---

class DigitalHumanResponse(BaseModel):
    id: str
    name: str
    type: str
    source_url: Optional[str]
    model_url: Optional[str]
    status: str


@router.get("/digital-humans", response_model=List[DigitalHumanResponse])
async def get_digital_humans(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get digital humans list."""
    user_id = user_data.get("sub")

    humans = await db.fetch(
        """
        SELECT id, name, type, "sourceUrl", "modelUrl", status
        FROM "DigitalHuman"
        WHERE "userId" = $1
        ORDER BY "createdAt" DESC
        """,
        user_id
    )

    return [DigitalHumanResponse(**dict(r)) for r in humans]


# --- Copywrite Tasks (文案仿写) ---

class CopywriteTaskResponse(BaseModel):
    id: str
    input_type: str
    input_content: str
    copy_count: int
    results: List[dict]


@router.get("/copywrite-tasks", response_model=List[CopywriteTaskResponse])
async def get_copywrite_tasks(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get copywrite tasks list."""
    user_id = user_data.get("sub")

    tasks = await db.fetch(
        """
        SELECT id, "inputType", "inputContent", "copyCount", results
        FROM "CopywriteTask"
        WHERE "userId" = $1
        ORDER BY "createdAt" DESC
        """,
        user_id
    )

    return [CopywriteTaskResponse(**dict(r)) for r in tasks]


@router.post("/copywrite-tasks", response_model=CopywriteTaskResponse)
async def create_copywrite_task(
    input_type: str,
    input_content: str,
    copy_count: int = 5,
    word_limit: Optional[int] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new copywrite task."""
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "CopywriteTask" ("inputType", "inputContent", "copyCount", "wordLimit", "userId", "companyId")
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, "inputType", "inputContent", "copyCount", results
        """,
        input_type, input_content, copy_count, word_limit, user_id, company_id
    )

    return CopywriteTaskResponse(**dict(result))


# --- Image Generation (图片生成) ---

class ImageGenTaskResponse(BaseModel):
    id: str
    prompt: str
    style: Optional[str]
    size: Optional[str]
    results: List[str]


@router.get("/image-gen-tasks", response_model=List[ImageGenTaskResponse])
async def get_image_gen_tasks(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get image generation tasks list."""
    user_id = user_data.get("sub")

    tasks = await db.fetch(
        """
        SELECT id, prompt, style, size, results
        FROM "ImageGenTask"
        WHERE "userId" = $1
        ORDER BY "createdAt" DESC
        """,
        user_id
    )

    return [ImageGenTaskResponse(**dict(r)) for r in tasks]


@router.post("/image-gen-tasks", response_model=ImageGenTaskResponse)
async def create_image_gen_task(
    prompt: str,
    style: Optional[str] = None,
    size: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new image generation task."""
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "ImageGenTask" (prompt, style, size, "userId", "companyId")
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, prompt, style, size, results
        """,
        prompt, style, size, user_id, company_id
    )

    return ImageGenTaskResponse(**dict(result))
