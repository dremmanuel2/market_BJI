"""API routers initialization."""
from fastapi import APIRouter

from .auth import router as auth_router
from .account import router as account_router
from .business import router as business_router
from .sales import router as sales_router
from .xhs_collection import router as xhs_collection_router
from .collection import router as collection_router
from .gaode_collection import router as gaode_collection_router
from .acquisition_overview import router as acquisition_overview_router
from .b2b_overview import router as b2b_overview_router
from .dy_chat import router as dy_chat_router
from .enterprise_collection import router as enterprise_collection_router
from .effect_tracking import router as effect_tracking_router
from .bot import router as bot_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(account_router)
api_router.include_router(business_router)
api_router.include_router(sales_router)
api_router.include_router(xhs_collection_router)
api_router.include_router(collection_router)
api_router.include_router(gaode_collection_router)
api_router.include_router(acquisition_overview_router)
api_router.include_router(b2b_overview_router)
api_router.include_router(dy_chat_router)
api_router.include_router(enterprise_collection_router)
api_router.include_router(effect_tracking_router)
api_router.include_router(bot_router)
