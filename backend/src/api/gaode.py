"""
高德地图获客API
用于B2B精准获客场景中的地图商家信息采集
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

from .base import get_current_user
from ..services.gaode_service import GaodeService, get_category_typecode

router = APIRouter(prefix="/gaode", tags=["高德地图获客"])


# --- Request/Response Models ---

class MerchantSearchRequest(BaseModel):
    """商家搜索请求"""
    keywords: Optional[str] = None
    category: str = "全部"
    city: Optional[str] = None
    citylimit: bool = False
    page: int = 1
    page_size: int = 25


class MerchantResponse(BaseModel):
    """商家信息响应"""
    id: str
    name: str
    location: str
    longitude: Optional[str] = None
    latitude: Optional[str] = None
    address: str
    type: str
    typecode: str
    phone: str
    cityname: str
    adname: str
    pname: str
    distance: Optional[str] = None
    business_area: Optional[str] = None
    tag: Optional[str] = None


class MerchantSearchResponse(BaseModel):
    """商家搜索响应"""
    status: str
    info: str
    count: str
    page: int
    page_size: int
    total_pages: int
    pois: List[MerchantResponse]


class AroundSearchRequest(BaseModel):
    """周边搜索请求"""
    longitude: float
    latitude: float
    keywords: Optional[str] = None
    category: str = "全部"
    radius: int = 1000
    page: int = 1
    page_size: int = 25


class POIDetailRequest(BaseModel):
    """POI详情请求"""
    id: str
    extensions: str = "all"


# --- API Endpoints ---

@router.post("/merchants/search", response_model=MerchantSearchResponse)
async def search_merchants(
    request: MerchantSearchRequest,
    user_data: dict = Depends(get_current_user)
):
    """
    搜索商家（地图获客）

    支持两种搜索方式：
    1. 关键字搜索：通过关键词搜索商家
    2. 分类搜索：通过商家分类搜索

    分类包括：美食、数码、服装、美容、教育、汽车、家居、超市、医疗、酒店、银行
    """
    gaode_service = GaodeService()

    # 获取分类对应的类型编码
    types = get_category_typecode(request.category)

    try:
        result = await gaode_service.search_place_text(
            keywords=request.keywords or "",
            types=types if not request.keywords else None,
            city=request.city,
            citylimit=request.citylimit,
            offset=request.page_size,
            page=request.page,
            extensions="base"
        )

        if result.get("status") != "1":
            raise HTTPException(status_code=400, detail=result.get("info", "搜索失败"))

        count = int(result.get("count", 0))
        total_pages = (count + request.page_size - 1) // request.page_size if count > 0 else 0

        pois = result.get("pois", [])
        formatted_pois = []
        for poi in pois:
            formatted_pois.append(MerchantResponse(
                id=poi.get("id", ""),
                name=poi.get("name", ""),
                location=poi.get("location", ""),
                longitude=poi.get("longitude"),
                latitude=poi.get("latitude"),
                address=poi.get("address", ""),
                type=poi.get("type", ""),
                typecode=poi.get("typecode", ""),
                phone=poi.get("phone", ""),
                cityname=poi.get("cityname", ""),
                adname=poi.get("adname", ""),
                pname=poi.get("pname", ""),
                distance=poi.get("distance"),
                business_area=poi.get("business_area"),
                tag=poi.get("tag")
            ))

        return MerchantSearchResponse(
            status=result.get("status", "0"),
            info=result.get("info", "OK"),
            count=result.get("count", "0"),
            page=request.page,
            page_size=request.page_size,
            total_pages=total_pages,
            pois=formatted_pois
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"搜索商家失败: {str(e)}")


@router.post("/merchants/around", response_model=MerchantSearchResponse)
async def search_around_merchants(
    request: AroundSearchRequest,
    user_data: dict = Depends(get_current_user)
):
    """
    周边商家搜索

    根据给定坐标搜索附近的商家信息
    """
    gaode_service = GaodeService()

    # 获取分类对应的类型编码
    types = get_category_typecode(request.category)

    try:
        location = f"{request.longitude},{request.latitude}"
        result = await gaode_service.search_around(
            location=location,
            keywords=request.keywords,
            types=types if not request.keywords else None,
            radius=request.radius,
            offset=request.page_size,
            page=request.page,
            extensions="base"
        )

        if result.get("status") != "1":
            raise HTTPException(status_code=400, detail=result.get("info", "搜索失败"))

        count = int(result.get("count", 0))
        total_pages = (count + request.page_size - 1) // request.page_size if count > 0 else 0

        pois = result.get("pois", [])
        formatted_pois = []
        for poi in pois:
            formatted_pois.append(MerchantResponse(
                id=poi.get("id", ""),
                name=poi.get("name", ""),
                location=poi.get("location", ""),
                longitude=poi.get("longitude"),
                latitude=poi.get("latitude"),
                address=poi.get("address", ""),
                type=poi.get("type", ""),
                typecode=poi.get("typecode", ""),
                phone=poi.get("phone", ""),
                cityname=poi.get("cityname", ""),
                adname=poi.get("adname", ""),
                pname=poi.get("pname", ""),
                distance=poi.get("distance"),
                business_area=poi.get("business_area"),
                tag=poi.get("tag")
            ))

        return MerchantSearchResponse(
            status=result.get("status", "0"),
            info=result.get("info", "OK"),
            count=result.get("count", "0"),
            page=request.page,
            page_size=request.page_size,
            total_pages=total_pages,
            pois=formatted_pois
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"周边搜索失败: {str(e)}")


@router.get("/merchants/{merchant_id}", response_model=MerchantResponse)
async def get_merchant_detail(
    merchant_id: str,
    extensions: str = "all",
    user_data: dict = Depends(get_current_user)
):
    """
    获取商家详情

    通过高德POI ID获取商家详细信息
    """
    gaode_service = GaodeService()

    try:
        result = await gaode_service.get_poi_detail(
            id=merchant_id,
            extensions=extensions
        )

        if result.get("status") != "1":
            raise HTTPException(status_code=400, detail=result.get("info", "获取详情失败"))

        pois = result.get("pois", [])
        if not pois:
            raise HTTPException(status_code=404, detail="商家不存在")

        poi = pois[0]
        return MerchantResponse(
            id=poi.get("id", ""),
            name=poi.get("name", ""),
            location=poi.get("location", ""),
            longitude=poi.get("longitude"),
            latitude=poi.get("latitude"),
            address=poi.get("address", ""),
            type=poi.get("type", ""),
            typecode=poi.get("typecode", ""),
            phone=poi.get("phone", ""),
            cityname=poi.get("cityname", ""),
            adname=poi.get("adname", ""),
            pname=poi.get("pname", ""),
            distance=poi.get("distance"),
            business_area=poi.get("business_area"),
            tag=poi.get("tag")
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取详情失败: {str(e)}")


@router.get("/categories")
async def get_categories(
    user_data: dict = Depends(get_current_user)
):
    """
    获取商家分类列表

    返回支持的商家分类及其高德地图类型编码
    """
    return {
        "categories": [
            {"key": "全部", "name": "全部", "typecode": ""},
            {"key": "美食", "name": "美食", "typecode": "050000"},
            {"key": "数码", "name": "数码/电器", "typecode": "010000"},
            {"key": "服装", "name": "服装鞋包", "typecode": "180000"},
            {"key": "美容", "name": "美妆/美容", "typecode": "080000"},
            {"key": "教育", "name": "教育培训", "typecode": "150000"},
            {"key": "汽车", "name": "汽车服务", "typecode": "120000"},
            {"key": "家居", "name": "家居/建材", "typecode": "090000"},
            {"key": "超市", "name": "购物/超市", "typecode": "060000"},
            {"key": "医疗", "name": "医疗保健", "typecode": "090000"},
            {"key": "酒店", "name": "酒店/住宿", "typecode": "100000"},
            {"key": "银行", "name": "银行/金融", "typecode": "160000"},
        ]
    }


@router.post("/batch-search")
async def batch_search_merchants(
    requests: List[MerchantSearchRequest],
    user_data: dict = Depends(get_current_user)
):
    """
    批量搜索商家

    一次提交多个搜索请求，用于并行获取不同分类或区域的商家
    """
    results = []

    for req in requests:
        gaode_service = GaodeService()
        types = get_category_typecode(req.category)

        try:
            result = await gaode_service.search_place_text(
                keywords=req.keywords or "",
                types=types if not req.keywords else None,
                city=req.city,
                citylimit=req.citylimit,
                offset=req.page_size,
                page=req.page,
                extensions="base"
            )

            if result.get("status") == "1":
                results.append({
                    "category": req.category,
                    "city": req.city,
                    "count": int(result.get("count", 0)),
                    "pois": result.get("pois", [])[:10]  # 批量搜索只返回前10条
                })
        except Exception as e:
            results.append({
                "category": req.category,
                "city": req.city,
                "error": str(e)
            })

    return {
        "total_requests": len(requests),
        "results": results
    }
