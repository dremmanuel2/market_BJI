"""
API v1 路由聚合
"""
from fastapi import APIRouter

from app.api.v1.endpoints import (
    auth,
    users,
    social_accounts,
    content_topics,
    leads,
    knowledge_base,
    sales_scripts,
)
from app.api.v1.endpoints.acquisition_overview import router as acquisition_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(social_accounts.router)
api_router.include_router(content_topics.router)
api_router.include_router(leads.router)
api_router.include_router(knowledge_base.router)
api_router.include_router(sales_scripts.router)
api_router.include_router(acquisition_router)
