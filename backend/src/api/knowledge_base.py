"""
Knowledge Base (知识库) API endpoints.
"""
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional

from .base import get_current_user, get_db
import asyncpg

router = APIRouter(prefix="/knowledge-base", tags=["Knowledge Base"])


# --- Knowledge Base (知识库管理) ---

class KnowledgeItemResponse(BaseModel):
    id: str
    category: str
    question: str
    answer: str
    usage_count: int


@router.get("/knowledge", response_model=List[KnowledgeItemResponse])
async def get_knowledge_items(
    category: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Get knowledge base items."""
    company_id = user_data.get("company_id")

    query = """
        SELECT id, category, question, answer, "usageCount"
        FROM "KnowledgeBase"
        WHERE "companyId" = $1
    """
    params = [company_id]

    if category:
        query += f" AND category = ${len(params)}"
        params.append(category)

    query += " ORDER BY \"usageCount\" DESC"

    items = await db.fetch(query, *params)
    return [KnowledgeItemResponse(**dict(r)) for r in items]


@router.post("/knowledge", response_model=KnowledgeItemResponse)
async def create_knowledge_item(
    category: str,
    question: str,
    answer: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Create a new knowledge base item."""
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        INSERT INTO "KnowledgeBase" (category, question, answer, "companyId")
        VALUES ($1, $2, $3, $4)
        RETURNING id, category, question, answer, "usageCount"
        """,
        category, question, answer, company_id
    )

    return KnowledgeItemResponse(**dict(result))


@router.put("/knowledge/{item_id}", response_model=KnowledgeItemResponse)
async def update_knowledge_item(
    item_id: str,
    category: Optional[str] = None,
    question: Optional[str] = None,
    answer: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Update a knowledge base item."""
    company_id = user_data.get("company_id")

    updates = []
    params = [item_id, company_id]

    if category:
        updates.append(f"category = ${len(params) + 1}")
        params.append(category)
    if question:
        updates.append(f"question = ${len(params) + 1}")
        params.append(question)
    if answer:
        updates.append(f"answer = ${len(params) + 1}")
        params.append(answer)

    if not updates:
        raise ValueError("No fields to update")

    query = f"""
        UPDATE "KnowledgeBase"
        SET {', '.join(updates)}
        WHERE id = $1 AND "companyId" = $2
        RETURNING id, category, question, answer, "usageCount"
    """

    result = await db.fetchrow(query, *params)
    return KnowledgeItemResponse(**dict(result))


# --- Smart Q&A (智能问答) ---

class QASearchResponse(BaseModel):
    question: str
    answer: str
    similarity: float


@router.post("/qa/search", response_model=List[QASearchResponse])
async def search_knowledge_base(
    query: str,
    limit: int = 5,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db)
):
    """Search knowledge base using similarity matching."""
    company_id = user_data.get("company_id")

    # Simple keyword-based search (in production, use vector similarity)
    items = await db.fetch(
        """
        SELECT question, answer,
               CASE
                   WHEN LOWER(question) LIKE LOWER('%' || $1 || '%') THEN 1.0
                   WHEN LOWER(answer) LIKE LOWER('%' || $1 || '%') THEN 0.8
                   ELSE 0.5
               END as similarity
        FROM "KnowledgeBase"
        WHERE "companyId" = $2
           OR LOWER(question) LIKE LOWER('%' || $1 || '%')
           OR LOWER(answer) LIKE LOWER('%' || $1 || '%')
        ORDER BY similarity DESC
        LIMIT $3
        """,
        query, company_id, limit
    )

    return [QASearchResponse(**dict(r)) for r in items]
