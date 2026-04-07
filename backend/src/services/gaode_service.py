"""
高德地图API服务
用于B2B精准获客场景中的地图商家信息采集
"""
import requests
import asyncio
import logging
from typing import Optional, Dict, Any, List
from datetime import datetime

from ..core.config import get_settings

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')


class GaodeService:
    """高德地图API服务"""

    def __init__(self, api_key: str = None, api_secret: str = None):
        """
        初始化高德地图服务

        Args:
            api_key: 高德地图API Key（如果不传则从配置读取）
            api_secret: 高德地图API Secret（用于签名校验）
        """
        settings = get_settings()
        self.api_key = api_key or settings.gaode.gaode_api_key
        self.api_secret = api_secret or settings.gaode.gaode_api_secret
        self.base_url = settings.gaode.gaode_base_url
        logger.info(f"[GaodeService] init: api_key={'***' + self.api_key[-4:] if self.api_key else 'EMPTY'}")

    async def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        """发送GET请求到高德API"""
        url = f"{self.base_url}{path}"
        params["key"] = self.api_key

        # 脱敏 key 后打印日志
        safe_params = {**params, "key": "***" + params["key"][-4:] if params.get("key") else "EMPTY"}
        logger.info(f"[GaodeService] 发送请求: url={url}, params={safe_params}")

        try:
            response = await asyncio.to_thread(
                requests.get, url, params=params, timeout=30
            )
            response.raise_for_status()
            result = response.json()
            return result
        except Exception as e:
            logger.error(f"[GaodeService] API请求失败: path={path}, error={e}")
            raise

    async def search_place_text(
        self,
        keywords: str,
        types: Optional[str] = None,
        city: Optional[str] = None,
        citylimit: bool = False,
        children: int = 0,
        offset: int = 25,
        page: int = 1,
        extensions: str = "base"
    ) -> Dict[str, Any]:
        """
        关键字搜索POI
        文档: https://lbs.amap.com/api/webservice/guide/api/newpoisearch

        Args:
            keywords: 查询关键字（与types二选一必填）
            types: POI类型（与keywords二选一必填）
            city: 搜索城市（中文名、citycode或adcode）
            citylimit: 是否仅返回指定城市数据
            children: 是否展示子POI，0-不展示，1-展示
            offset: 每页记录数（建议不超过25）
            page: 当前页数
            extensions: 返回控制，base-基本信息，all-详细信息

        Returns:
            高德API原始响应
        """
        params = {
            "citylimit": "true" if citylimit else "false",
            "children": children,
            "offset": offset,
            "page": page,
            "extensions": extensions
        }

        if keywords:
            params["keywords"] = keywords

        if city:
            params["city"] = city

        if types:
            params["types"] = types

        logger.info(f"[GaodeService] search_place_text: ")
        logger.info(f"[GaodeService] 请求参数: {params}")
        result = await self._get("/v3/place/text", params)
        logger.info(f"[GaodeService] 高德API原始响应: {result}")

        # 记录API响应状态
        api_status = result.get("status")
        api_info = result.get("info", "")
        poi_count = len(result.get("pois", []))
        logger.info(f"[GaodeService] search_place_text result: status={api_status}, info={api_info}, poi_count={poi_count}")

        # 格式化返回结果
        if result.get("status") == "1" and result.get("pois"):
            pois = result["pois"]
            formatted_pois = []
            for poi in pois:
                # 安全获取字符串值，处理可能的空值或错误类型
                def safe_str(val, default=""):
                    if val is None:
                        return default
                    if isinstance(val, list):
                        return default
                    return str(val)

                formatted_poi = {
                    "id": safe_str(poi.get("id")),
                    "name": safe_str(poi.get("name")),
                    "location": safe_str(poi.get("location")),
                    "address": safe_str(poi.get("address")),
                    "type": safe_str(poi.get("type")),
                    "typecode": safe_str(poi.get("typecode")),
                    "phone": safe_str(poi.get("tel")),
                    "cityname": safe_str(poi.get("cityname")),
                    "adname": safe_str(poi.get("adname")),
                    "pname": safe_str(poi.get("pname")),
                    "distance": safe_str(poi.get("distance")),
                    "business_area": safe_str(poi.get("business_area")),
                }

                # 解析location
                if formatted_poi["location"]:
                    loc_parts = formatted_poi["location"].split(",")
                    if len(loc_parts) == 2:
                        formatted_poi["longitude"] = loc_parts[0]
                        formatted_poi["latitude"] = loc_parts[1]

                # 详细信息
                if extensions == "all":
                    formatted_poi.update({
                        "pcode": poi.get("pcode", ""),
                        "postcode": poi.get("postcode", ""),
                        "website": poi.get("website", ""),
                        "email": poi.get("email", ""),
                        "alias": poi.get("alias", ""),
                        "tag": poi.get("tag", ""),
                        "indoor_map": poi.get("indoor_map", ""),
                    })

                formatted_pois.append(formatted_poi)

            result["pois"] = formatted_pois

        return result

    async def search_around(
        self,
        location: str,
        keywords: Optional[str] = None,
        types: Optional[str] = None,
        radius: int = 1000,
        offset: int = 25,
        page: int = 1,
        extensions: str = "base"
    ) -> Dict[str, Any]:
        """
        周边搜索POI
        文档: https://lbs.amap.com/api/webservice/guide/api/aroundinfo

        Args:
            location: 中心点坐标（经度,纬度）
            keywords: 查询关键字
            types: POI类型
            radius: 查询半径（默认1000米，最大5000米）
            offset: 每页记录数
            page: 当前页数
            extensions: 返回控制

        Returns:
            高德API原始响应
        """
        params = {
            "location": location,
            "radius": radius,
            "offset": offset,
            "page": page,
            "extensions": extensions
        }

        if keywords:
            params["keywords"] = keywords
        if types:
            params["types"] = types

        logger.info(f"[GaodeService] search_around: location={location}, radius={radius}")
        result = await self._get("/v3/place/around", params)

        # 格式化返回结果
        if result.get("status") == "1" and result.get("pois"):
            pois = result["pois"]
            formatted_pois = []
            for poi in pois:
                # 安全获取字符串值
                def safe_str(val, default=""):
                    if val is None:
                        return default
                    if isinstance(val, list):
                        return default
                    return str(val)

                formatted_poi = {
                    "id": safe_str(poi.get("id")),
                    "name": safe_str(poi.get("name")),
                    "location": safe_str(poi.get("location")),
                    "address": safe_str(poi.get("address")),
                    "type": safe_str(poi.get("type")),
                    "typecode": safe_str(poi.get("typecode")),
                    "phone": safe_str(poi.get("tel")),
                    "cityname": safe_str(poi.get("cityname")),
                    "adname": safe_str(poi.get("adname")),
                    "pname": safe_str(poi.get("pname")),
                    "distance": safe_str(poi.get("distance")),
                    "business_area": safe_str(poi.get("business_area")),
                }

                # 解析location
                if formatted_poi["location"]:
                    loc_parts = formatted_poi["location"].split(",")
                    if len(loc_parts) == 2:
                        formatted_poi["longitude"] = loc_parts[0]
                        formatted_poi["latitude"] = loc_parts[1]

                formatted_pois.append(formatted_poi)

            result["pois"] = formatted_pois

        return result

    async def search_region(
        self,
        keywords: str,
        city: str = "全国",
        citylimit: bool = True,
        offset: int = 20,
        page: int = 1,
        extensions: str = "base"
    ) -> Dict[str, Any]:
        """
        区域搜索POI
        文档: https://lbs.amap.com/api/webservice/guide/api/district

        Args:
            keywords: 查询关键字
            city: 搜索城市
            citylimit: 是否限定在指定城市
            offset: 每页记录数
            page: 当前页数
            extensions: 返回控制

        Returns:
            高德API原始响应
        """
        params = {
            "keywords": keywords,
            "city": city,
            "citylimit": "true" if citylimit else "false",
            "offset": offset,
            "page": page,
            "extensions": extensions
        }

        logger.info(f"[GaodeService] search_region: keywords={keywords}, city={city}")
        result = await self._get("/v3/place/text", params)

        return result

    async def get_poi_detail(
        self,
        id: str,
        extensions: str = "all"
    ) -> Dict[str, Any]:
        """
        获取POI详情
        文档: https://lbs.amap.com/api/webservice/guide/api/poiinfo

        Args:
            id: POI ID
            extensions: 返回控制

        Returns:
            高德API原始响应
        """
        params = {
            "id": id,
            "extensions": extensions
        }

        logger.info(f"[GaodeService] get_poi_detail: id={id}")
        result = await self._get("/v3/place/detail", params)

        # 格式化返回结果
        if result.get("status") == "1" and result.get("pois"):
            poi = result["pois"][0] if result["pois"] else {}

            # 安全获取字符串值
            def safe_str(val, default=""):
                if val is None:
                    return default
                if isinstance(val, list):
                    return default
                return str(val)

            formatted_poi = {
                "id": safe_str(poi.get("id")),
                "name": safe_str(poi.get("name")),
                "location": safe_str(poi.get("location")),
                "address": safe_str(poi.get("address")),
                "type": safe_str(poi.get("type")),
                "typecode": safe_str(poi.get("typecode")),
                "phone": safe_str(poi.get("tel")),
                "cityname": safe_str(poi.get("cityname")),
                "adname": safe_str(poi.get("adname")),
                "pname": safe_str(poi.get("pname")),
                "business_area": safe_str(poi.get("business_area")),
            }

            # 解析location
            if formatted_poi["location"]:
                loc_parts = formatted_poi["location"].split(",")
                if len(loc_parts) == 2:
                    formatted_poi["longitude"] = loc_parts[0]
                    formatted_poi["latitude"] = loc_parts[1]

            # 详细信息
            if extensions == "all":
                formatted_poi.update({
                    "pcode": safe_str(poi.get("pcode")),
                    "postcode": safe_str(poi.get("postcode")),
                    "website": safe_str(poi.get("website")),
                    "email": safe_str(poi.get("email")),
                    "alias": safe_str(poi.get("alias")),
                    "tag": safe_str(poi.get("tag")),
                    "indoor_map": safe_str(poi.get("indoor_map")),
                    "navi_poiid": safe_str(poi.get("navi_poiid")),
                })

            result["pois"] = [formatted_poi]

        return result


# 商家分类映射（用于前端分类筛选）
MERCHANT_CATEGORIES = {
    "全部": "",
    "美食": "050000",  # 餐饮服务
    "数码": "010000",  # 电器
    "服装": "180000",  # 服装鞋包
    "美容": "080000",  # 美妆
    "教育": "150000",  # 教育培训
    "汽车": "120000",  # 汽车服务
    "家居": "090000",  # 家居
    "超市": "060000",  # 购物
    "医疗": "090000",  # 医疗保健
    "酒店": "100000",  # 住宿
    "银行": "160000",  # 金融
}


def get_category_typecode(category: str) -> str:
    """获取分类对应的POI类型编码"""
    return MERCHANT_CATEGORIES.get(category, "")




if __name__ == "__main__":
    # 本地测试高德服务
    gaode_service = GaodeService(api_key="21227452f4745981038879164d514d35")

    # ============ 测试用例 ============

    async def test_search_place_text():
        """测试关键字搜索POI"""
        print("\n" + "=" * 50)
        print("测试用例1: 关键字搜索POI")
        print("=" * 50)
        result = await gaode_service.search_place_text(
            keywords="酒店",
            # city="上海",
            types=None,
            city=None,
            citylimit=False,
            offset=5,
            page=1,
            extensions="all"
        )
        print(f"搜索结果: status={result.get('status')}, poi数量={len(result.get('pois', []))}")
        if result.get('pois'):
            print(f"第一个结果: {result['pois'][0].get('name')}")
        return result

    async def test_search_around():
        """测试周边搜索POI"""
        print("\n" + "=" * 50)
        print("测试用例2: 周边搜索POI")
        print("=" * 50)
        # 上海外滩坐标
        result = await gaode_service.search_around(
            location="121.490317,31.240130",
            keywords="餐厅",
            radius=1000,
            offset=10
        )
        print(f"搜索结果: status={result.get('status')}, poi数量={len(result.get('pois', []))}")
        if result.get('pois'):
            for poi in result['pois'][:3]:
                print(f"  - {poi.get('name')} | {poi.get('address')} | 距离:{poi.get('distance')}米")
        return result

    async def test_search_with_typecode():
        """测试按类型编码搜索"""
        print("\n" + "=" * 50)
        print("测试用例3: 按类型编码搜索(美食)")
        print("=" * 50)
        result = await gaode_service.search_place_text(
            types="050000",  # 餐饮服务
            city="北京",
            citylimit=True,
            offset=5
        )
        print(f"搜索结果: status={result.get('status')}, poi数量={len(result.get('pois', []))}")
        return result

    async def test_search_region():
        """测试区域搜索"""
        print("\n" + "=" * 50)
        print("测试用例4: 区域搜索POI")
        print("=" * 50)
        result = await gaode_service.search_region(
            keywords="科技园",
            city="深圳",
            citylimit=True,
            offset=10
        )
        print(f"搜索结果: status={result.get('status')}, poi数量={len(result.get('pois', []))}")
        return result

    async def test_get_poi_detail():
        """测试获取POI详情"""
        print("\n" + "=" * 50)
        print("测试用例5: 获取POI详情")
        print("=" * 50)
        # 先搜索获取POI ID
        search_result = await gaode_service.search_place_text(
            keywords="腾讯大厦",
            city="深圳",
            citylimit=True
        )
        if search_result.get('pois'):
            poi_id = search_result['pois'][0].get('id')
            print(f"获取详情: POI ID={poi_id}")
            detail_result = await gaode_service.get_poi_detail(
                id=poi_id,
                extensions="all"
            )
            if detail_result.get('pois'):
                poi = detail_result['pois'][0]
                print(f"详情: 名称={poi.get('name')}, 地址={poi.get('address')}")
                print(f"      电话={poi.get('phone')}, 标签={poi.get('tag')}")
            return detail_result
        print("未找到POI")
        return None

    async def test_search_around_no_keywords():
        """测试周边搜索(无关键字,按范围)"""
        print("\n" + "=" * 50)
        print("测试用例6: 周边搜索(无关键字)")
        print("=" * 50)
        result = await gaode_service.search_around(
            location="116.397428,39.90923",  # 北京天安门
            types="050000",  # 餐饮
            radius=3000,
            offset=10
        )
        print(f"搜索结果: status={result.get('status')}, poi数量={len(result.get('pois', []))}")
        return result

    async def run_all_tests():
        """运行所有测试用例"""
        print("开始执行高德服务测试...")
        print(f"API Key: ***{gaode_service.api_key[-4:]}")

        await test_search_place_text()
        # await test_search_around()
        # await test_search_with_typecode()
        # await test_search_region()
        # await test_get_poi_detail()
        # await test_search_around_no_keywords()

        print("\n" + "=" * 50)
        print("所有测试用例执行完成!")
        print("=" * 50)

    # 运行测试
    asyncio.run(run_all_tests())