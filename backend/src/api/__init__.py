"""API routers initialization."""
from fastapi import APIRouter

from .auth import router as auth_router
from .account import router as account_router
from .workspace import router as workspace_router
from .content_planner import router as content_planner_router
from .multimedia import router as multimedia_router
from .promoter import router as promoter_router
from .business import router as business_router
from .sales import router as sales_router
from .knowledge_base import router as knowledge_base_router
from .infrastructure import router as infrastructure_router
from .xhs_collection import router as xhs_collection_router
from .collection import router as collection_router
from .gaode_collection import router as gaode_collection_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(account_router)
api_router.include_router(workspace_router)
api_router.include_router(content_planner_router)
api_router.include_router(multimedia_router)
api_router.include_router(promoter_router)
api_router.include_router(business_router)
api_router.include_router(sales_router)
api_router.include_router(knowledge_base_router)
api_router.include_router(infrastructure_router)
api_router.include_router(xhs_collection_router)
api_router.include_router(collection_router)
api_router.include_router(gaode_collection_router)
