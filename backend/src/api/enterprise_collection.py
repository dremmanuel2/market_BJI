"""
企业获客 (Enterprise Collection) API endpoints
用于B2B精准获客场景中的企业工商信息采集
"""
import asyncio
import time
from fastapi import APIRouter, Depends, BackgroundTasks, HTTPException, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional, Any, Dict
from datetime import datetime, date
import asyncpg
import io
import csv
from urllib.parse import quote
import logging

from .base import get_current_user, get_db
from ..db.database import get_pool
from ..core.config import get_settings

router = APIRouter(prefix="/enterprise-collection", tags=["企业获客"])


# ============================================
# Request/Response Models
# ============================================

class CreateEnterpriseTaskRequest(BaseModel):
    """创建企业采集任务请求"""
    keywords: Optional[str] = None  # 搜索关键词
    industry: Optional[str] = None  # 行业筛选
    region: Optional[str] = None  # 地区筛选


class EnterpriseTaskResponse(BaseModel):
    """企业采集任务响应"""
    id: str
    keywords: Optional[str] = None
    industry: Optional[str] = None
    region: Optional[str] = None
    status: str
    progress: int
    total_enterprises: int
    collected_enterprises: int
    error_msg: Optional[str] = None
    created_at: datetime


class EnterpriseTaskStatusResponse(BaseModel):
    """任务状态响应"""
    id: str
    status: str
    progress: int
    total_enterprises: int
    collected_enterprises: int
    error_msg: Optional[str] = None


class EnterpriseResultItem(BaseModel):
    """企业结果条目"""
    id: str
    name: str
    legal_person: Optional[str] = None
    registered_capital: Optional[str] = None
    location: Optional[str] = None
    industry: Optional[str] = None
    registered_date: Optional[str] = None
    status: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    website: Optional[str] = None
    business_scope: Optional[str] = None
    intent_level: str = "MEDIUM"
    collected_at: Optional[datetime] = None


class PaginatedEnterprisesResponse(BaseModel):
    """分页企业列表响应"""
    items: List[EnterpriseResultItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class EnterpriseStatsResponse(BaseModel):
    """统计卡片响应"""
    total_tasks: int
    total_enterprises: int
    new_collected_today: int
    pending_count: int
    high_intent_count: int
    tasks_trend: int
    enterprises_trend: int
    new_trend: int
    pending_trend: int


class PaginatedTasksResponse(BaseModel):
    """分页任务列表响应"""
    items: List[EnterpriseTaskResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# ============================================
# 天眼查API服务
# ============================================

class TianyanchaService:
    """天眼查API服务"""

    BASE_URL = "https://openapi.tianyancha.com"

    def __init__(self):
        settings = get_settings()
        self.token = settings.tianyancha.tianyancha_token

    def _get_headers(self) -> Dict[str, str]:
        """生成请求头 - 使用 Authorization Token 认证方式"""
        return {
            "Content-Type": "application/json",
            "Authorization": self.token
        }

    async def search_enterprises(
        self,
        keyword: Optional[str] = None,
        industry: Optional[str] = None,
        region: Optional[str] = None,
        page: int = 1,
        page_size: int = 20
    ) -> Dict[str, Any]:
        """
        搜索企业列表（第一步）

        Args:
            keyword: 搜索关键词
            industry: 行业筛选
            region: 地区筛选
            page: 页码
            page_size: 每页数量

        Returns:
            API响应数据，包含企业基本信息（无联系方式）
        """
        if not self.token:
            return self._get_mock_data(keyword, industry, region, page, page_size)

        url = f"{self.BASE_URL}/services/open/search/2.0"
        params = {
            "word": keyword or "",
            "pageNum": str(page),
            "pageSize": str(page_size)
        }

        if region:
            params["province"] = region

        try:
            import httpx
            async with httpx.AsyncClient() as client:
                headers = self._get_headers()
                response = await client.get(
                    url,
                    params=params,
                    headers=headers,
                    timeout=30.0
                )
                logging.info(f"[Tianyancha] Response status: {response.status_code}, content: {response.text[:500] if response.text else 'empty'}")
                if response.status_code == 200 and response.text:
                    return response.json()
        except Exception as e:
            logging.error(f"[Tianyancha] Search failed: {e}")

        return self._get_mock_data(keyword, industry, region, page, page_size)

    async def get_enterprise_detail_by_id(self, keyword: str) -> Dict[str, Any]:
        """
        根据公司名称或ID获取企业详细信息（第二步）

        Args:
            keyword: 公司名称、公司id、注册号或社会统一信用代码

        Returns:
            企业详细信息（含联系方式）
        """
        if not self.token:
            return self._get_mock_detail(keyword)

        url = f"{self.BASE_URL}/services/open/ic/baseinfoV2/2.0"
        params = {
            "keyword": keyword
        }

        try:
            import httpx
            async with httpx.AsyncClient() as client:
                headers = self._get_headers()
                response = await client.get(
                    url,
                    params=params,
                    headers=headers,
                    timeout=30.0
                )
                logging.info(f"[Tianyancha] Response status: {response.status_code}, content: {response.text[:500] if response.text else 'empty'}")
                if response.status_code == 200 and response.text:
                    return response.json()
        except Exception as e:
            logging.error(f"[Tianyancha] Get detail failed: {e}")

        return self._get_mock_detail(keyword)

    async def fuzzy_search(self, keyword: str, page: int = 1) -> Dict[str, Any]:
        """
        企业模糊搜索

        Args:
            keyword: 搜索关键词
            page: 页码

        Returns:
            搜索结果
        """
        if not self.token:
            return {
                "Paging": {"PageSize": 5, "PageIndex": page, "TotalRecords": 10},
                "Result": [
                    {"KeyNo": f"key-{idx}", "Name": f"{keyword}示例企业{idx}", "CreditCode": "91110000XXXXXXXX", "StartDate": "2020-01-01", "OperName": "张三", "Status": "存续", "No": "110000XXXXXXXX", "Address": "北京市朝阳区"}
                    for idx in range(1, 6)
                ],
                "Status": "200",
                "Message": "查询成功",
                "OrderNumber": f"ORDER{time.time()}"
            }

        url = f"{self.BASE_URL}/FuzzySearch/GetList"
        params = {
            "name": keyword,
            "key": self.token,
            "searchKey": keyword,
            "pageIndex": str(page)
        }

        try:
            import httpx
            async with httpx.AsyncClient() as client:
                headers = self._get_headers()
                response = await client.get(
                    url,
                    params=params,
                    headers=headers,
                    timeout=30.0
                )
                if response.status_code == 200:
                    return response.json()
        except Exception as e:
            logging.error(f"[Tianyancha] Fuzzy search failed: {e}")

        return {"Paging": {"PageSize": 0, "PageIndex": 0, "TotalRecords": 0}, "Result": [], "Status": "200", "Message": "查询成功", "OrderNumber": ""}

    def _get_industry_code(self, industry: str) -> str:
        """获取行业代码"""
        industry_map = {
            "科技服务": "M",
            "国际贸易": "L",
            "智能制造": "C",
            "品牌管理": "K",
            "信息技术": "I",
            "文化传媒": "R",
        }
        return industry_map.get(industry, "")

    def _get_region_code(self, region: str) -> str:
        """获取地区代码"""
        region_map = {
            "北京市": "110000",
            "上海市": "310000",
            "深圳市": "440300",
            "广州市": "440100",
            "杭州市": "330100",
            "成都市": "510100",
        }
        return region_map.get(region, "")

    def _get_mock_data(self, keyword, industry, region, page, page_size):
        """返回模拟数据（当API密钥未配置时）"""
        mock_enterprises = []
        base_data = [
            {"base": "北京", "name_prefix": keyword or "科技", "id_start": 1000, "legalPersonName": "张明"},
            {"base": "上海", "name_prefix": keyword or "贸易", "id_start": 2000, "legalPersonName": "李华"},
            {"base": "深圳", "name_prefix": keyword or "智能制造", "id_start": 3000, "legalPersonName": "王芳"},
        ]
        for idx, data in enumerate(base_data[:min(page_size, 3)]):
            mock_enterprises.append({
                "regNumber": f"{110000 + idx * 100000}{int(time.time())}",
                "regStatus": "存续",
                "creditCode": f"91110000XXXXXXXX{idx}",
                "estiblishTime": f"201{8 + idx}-03-15 00:00:00.0",
                "regCapital": f"{5000 - idx * 1000}万人民币",
                "companyType": 1,
                "name": f"{data['name_prefix']}示例企业{idx + 1}" if keyword else f"{data['base']}{data['name_prefix']}有限公司{idx + 1}",
                "id": data["id_start"] + idx,
                "orgNumber": "110000000",
                "type": 1,
                "base": data["base"],
                "legalPersonName": data["legalPersonName"],
            })
        return {
            "result": {
                "total": 100,
                "items": mock_enterprises
            },
            "reason": "查询成功",
            "error_code": 0
        }

    def _get_mock_detail(self, name: str) -> Dict[str, Any]:
        """返回模拟企业详情"""
        return {
            "Status": "200",
            "Message": "查询成功",
            "OrderNumber": f"ECIINFOVERIFY{time.time()}",
            "Result": {
                "KeyNo": f"key_{hash(name) % 100000}",
                "Name": name,
                "No": "0707639",
                "CreditCode": "91110000XXXXXXXX",
                "StartDate": "2018-03-15",
                "Status": "存续",
                "EconKind": "有限责任公司",
                "RegisteredCapital": "5000",
                "RegisteredCapitalUnit": "万元",
                "RegisteredCapitalCCY": "人民币",
                "OperName": "张明",
                "Address": "北京市朝阳区某街道某号",
                "Scope": "技术开发、技术服务、软件开发",
                "InsuredCount": "50",
                "EnglishName": "",
                "TagList": [{"Type": "112", "Name": "高新企业"}],
            }
        }


def get_tianyancha_service() -> TianyanchaService:
    """获取天眼查服务实例"""
    return TianyanchaService()


# ============================================
# 辅助函数
# ============================================

async def run_enterprise_collection_task(
    pool: asyncpg.Pool,
    task_id: str,
    keywords: Optional[str],
    industry: Optional[str],
    region: Optional[str],
):
    """
    执行企业采集任务（后台运行）

    完整流程：
    1. 搜索企业列表（search_enterprises）
    2. 对每个企业查询详细信息（get_enterprise_detail_by_id）
    3. 保存完整信息到数据库

    Args:
        pool: 数据库连接池
        task_id: 任务ID
        keywords: 搜索关键词
        industry: 行业筛选
        region: 地区筛选
    """
    logger = logging.getLogger(__name__)

    async def is_task_running(conn: asyncpg.Connection, task_id: str) -> bool:
        """检查任务是否仍在运行中"""
        try:
            status = await conn.fetchval(
                'SELECT status FROM "EnterpriseCollectionTask" WHERE id = $1',
                task_id
            )
            if status == 'STOPPED':
                logger.info(f"[EnterpriseCollection] Task {task_id} was stopped by user")
                return False
            elif status in ['FAILED', 'COMPLETED']:
                logger.info(f"[EnterpriseCollection] Task {task_id} already {status}, skipping")
                return False
            return True
        except Exception as e:
            logger.error(f"[EnterpriseCollection] Check task status failed: {e}")
            return False

    async def save_enterprise(conn: asyncpg.Connection, ent: Dict, task_id: str) -> bool:
        """存储单个企业数据到数据库"""
        try:
            await conn.execute(
                '''
                INSERT INTO "Enterprise" (
                    id, name, legal_person, registered_capital, location,
                    industry, registered_date, status, phone, email,
                    website, business_scope, intent_level, task_id, company_id,
                    collected_at, updated_at
                ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    legal_person = EXCLUDED.legal_person,
                    registered_capital = EXCLUDED.registered_capital,
                    location = EXCLUDED.location,
                    industry = EXCLUDED.industry,
                    phone = EXCLUDED.phone,
                    email = EXCLUDED.email,
                    website = EXCLUDED.website,
                    business_scope = EXCLUDED.business_scope,
                    intent_level = EXCLUDED.intent_level,
                    updated_at = NOW()
                ''',
                ent.get("id"),
                ent.get("name"),
                ent.get("legal_person"),
                ent.get("registered_capital"),
                ent.get("location"),
                ent.get("industry"),
                ent.get("registered_date"),
                ent.get("status"),
                ent.get("phone"),
                ent.get("email"),
                ent.get("website"),
                ent.get("business_scope"),
                ent.get("intent_level", "MEDIUM"),
                task_id,
                None
            )
            return True
        except Exception as e:
            logger.error(f"[EnterpriseCollection] Failed to save enterprise {ent.get('id')}: {e}")
            return False

    async def get_enterprise_detail_from_search(item: Dict) -> Dict:
        """从搜索结果中提取基础信息，用于后续详情查询"""
        return {
            "id": f"ent_{item.get('id', '')}_{int(time.time())}",
            "name": item.get("name", ""),
            "legal_person": item.get("legalPersonName"),
            "registered_capital": item.get("regCapital"),
            "location": item.get("base", ""),
            "registered_date": item.get("estiblishTime", "")[:10] if item.get("estiblishTime") else None,
            "status": item.get("regStatus", "存续"),
        }

    async def enrich_enterprise_detail(base_ent: Dict, detail: Dict) -> Dict:
        """合并企业详情到基础信息"""
        result = base_ent.copy()
        result_detail = detail.get("result", {})

        result["phone"] = result_detail.get("phoneNumber")
        result["email"] = result_detail.get("email")
        result["website"] = result_detail.get("websiteList")

        business_scope = result_detail.get("businessScope", "")
        if len(business_scope) > 1000:
            business_scope = business_scope[:1000]
        result["business_scope"] = business_scope

        industry_detail = result_detail.get("industryAll", {})
        industry_str = industry_detail.get("categoryMiddle", "") or industry_detail.get("category", "")
        if industry_str:
            result["industry"] = industry_str

        location_city = result_detail.get("city", "")
        location_district = result_detail.get("district", "")
        location_reg = result_detail.get("regLocation", "")
        if location_reg:
            result["location"] = location_reg
        elif location_city and location_district:
            result["location"] = f"{location_city}{location_district}"
        elif location_city:
            result["location"] = location_city

        reg_capital = result_detail.get("regCapital", "") or base_ent.get("registered_capital", "")
        result["registered_capital"] = reg_capital

        reg_date = result_detail.get("estiblishTime")
        if reg_date:
            if isinstance(reg_date, int):
                from datetime import datetime
                result["registered_date"] = datetime.fromtimestamp(reg_date / 1000).strftime("%Y-%m-%d")
            elif isinstance(reg_date, str) and len(reg_date) > 10:
                result["registered_date"] = reg_date[:10]

        result["intent_level"] = _calculate_intent_level({"regCapital": reg_capital})

        return result

    async with pool.acquire() as conn:
        try:
            await conn.execute(
                '''UPDATE "EnterpriseCollectionTask" SET status = 'RUNNING', updated_at = NOW() WHERE id = $1''',
                task_id
            )

            tianyancha = get_tianyancha_service()
            total_collected = 0
            total_searched = 0
            page = 1
            page_size = 20
            max_pages = 50

            while page <= max_pages:
                if not await is_task_running(conn, task_id):
                    break

                result = await tianyancha.search_enterprises(
                    keyword=keywords,
                    industry=industry,
                    region=region,
                    page=page,
                    page_size=page_size
                )

                items = result.get("result", {}).get("items", [])
                if not items:
                    break

                total_searched += len(items)

                for item in items:
                    if not await is_task_running(conn, task_id):
                        break

                    base_ent = await get_enterprise_detail_from_search(item)
                    enterprise_name = item.get("name", "")

                    if enterprise_name:
                        await asyncio.sleep(0.3)

                        detail_result = await tianyancha.get_enterprise_detail_by_id(enterprise_name)

                        if detail_result.get("error_code") == 0:
                            enriched_ent = await enrich_enterprise_detail(base_ent, detail_result)
                        else:
                            enriched_ent = base_ent
                            logger.warning(f"[Tianyancha] Failed to get detail for {enterprise_name}: {detail_result.get('reason')}")
                    else:
                        enriched_ent = base_ent

                    if await save_enterprise(conn, enriched_ent, task_id):
                        total_collected += 1

                    await asyncio.sleep(0.2)

                progress = min(int((page / max_pages) * 100), 99)
                await conn.execute(
                    '''UPDATE "EnterpriseCollectionTask" SET progress = $1, total_enterprises = $2, collected_enterprises = $3, updated_at = NOW() WHERE id = $4''',
                    progress, total_searched, total_collected, task_id
                )

                page += 1
                await asyncio.sleep(0.5)

            await conn.execute(
                '''UPDATE "EnterpriseCollectionTask" SET status = 'COMPLETED', progress = 100, total_enterprises = $1, collected_enterprises = $2, updated_at = NOW() WHERE id = $3''',
                total_searched, total_collected, task_id
            )

            logger.info(f"[EnterpriseCollection] Task {task_id} completed. Searched: {total_searched}, Collected: {total_collected}")

        except Exception as e:
            logger.error(f"[EnterpriseCollection] Task {task_id} failed: {e}")
            await conn.execute(
                '''UPDATE "EnterpriseCollectionTask" SET status = 'FAILED', error_msg = $1, updated_at = NOW() WHERE id = $2''',
                str(e), task_id
            )


def _calculate_intent_level(enterprise: Dict) -> str:
    """根据企业信息计算意向等级"""
    reg_capital = enterprise.get("regCapital", "")
    try:
        if "亿" in reg_capital or ("万" in reg_capital and int(reg_capital.replace("万人民币", "").replace("万", "")) > 5000):
            return "HIGH"
        elif "万" in reg_capital:
            return "MEDIUM"
    except:
        pass
    return "LOW"


def stop_enterprise_collection_task(task_id: str):
    """停止采集任务"""
    pass


# ============================================
# API Endpoints
# ============================================

@router.post("/tasks", response_model=EnterpriseTaskResponse)
async def create_collection_task(
    req: CreateEnterpriseTaskRequest,
    background_tasks: BackgroundTasks,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    创建企业采集任务

    任务将后台执行，可通过 polling 方式获取进度
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 创建任务记录
    result = await db.fetchrow(
        """
        INSERT INTO "EnterpriseCollectionTask" (id, keywords, industry, region, user_id, company_id, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, now(), now())
        RETURNING id, keywords, industry, region, status, progress,
                  total_enterprises, collected_enterprises, error_msg, created_at
        """,
        req.keywords,
        req.industry,
        req.region,
        user_id,
        company_id,
    )

    task = dict(result)

    # 启动后台采集任务
    db_pool = await get_pool()
    background_tasks.add_task(
        run_enterprise_collection_task,
        db_pool,
        task["id"],
        req.keywords,
        req.industry,
        req.region,
    )

    return EnterpriseTaskResponse(**task)


@router.get("/tasks", response_model=PaginatedTasksResponse)
async def list_collection_tasks(
    page: int = 1,
    page_size: int = 10,
    status: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取企业采集任务列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    where_clause = "WHERE user_id = $1 AND company_id = $2"
    params = [user_id, company_id]
    param_idx = 3

    if status:
        where_clause += f" AND status = ${param_idx}"
        params.append(status)
        param_idx += 1

    # 获取总数
    count_query = f'SELECT COUNT(*) as total FROM "EnterpriseCollectionTask" {where_clause}'
    total = await db.fetchval(count_query, *params)

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(50, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 获取分页数据
    query = f'''
        SELECT id, keywords, industry, region, status, progress,
               total_enterprises, collected_enterprises, error_msg, created_at
        FROM "EnterpriseCollectionTask"
        {where_clause}
        ORDER BY created_at DESC
        LIMIT ${param_idx} OFFSET ${param_idx + 1}
    '''
    params.extend([page_size, offset])

    tasks = await db.fetch(query, *params)
    return PaginatedTasksResponse(
        items=[EnterpriseTaskResponse(**dict(t)) for t in tasks],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/tasks/{task_id}", response_model=EnterpriseTaskResponse)
async def get_collection_task(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取指定任务详情
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, keywords, industry, region, status, progress,
               total_enterprises, collected_enterprises, error_msg, created_at
        FROM "EnterpriseCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 实时查询 Enterprise 表获取实际采集数量
    collected_enterprises = await db.fetchval(
        'SELECT COUNT(*) FROM "Enterprise" WHERE task_id = $1',
        task_id,
    )

    return EnterpriseTaskResponse(
        **dict(result),
        collected_enterprises=collected_enterprises,
    )


@router.get("/tasks/{task_id}/status", response_model=EnterpriseTaskStatusResponse)
async def get_collection_task_status(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集状态（用于 polling）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, status, progress, total_enterprises, collected_enterprises, error_msg
        FROM "EnterpriseCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    return EnterpriseTaskStatusResponse(**dict(result))


@router.post("/tasks/{task_id}/stop")
async def stop_collection(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    停止采集任务
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id, status FROM "EnterpriseCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    if result["status"] in ["COMPLETED", "FAILED", "STOPPED"]:
        raise HTTPException(status_code=400, detail="任务已结束，无法停止")

    stop_enterprise_collection_task(task_id)

    await db.execute(
        """
        UPDATE "EnterpriseCollectionTask"
        SET status = 'STOPPED', updated_at = NOW()
        WHERE id = $1
        """,
        task_id,
    )

    return {"message": "任务已停止"}


@router.delete("/tasks/{task_id}")
async def delete_collection_task(
    task_id: str,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    删除采集任务及其关联数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    result = await db.fetchrow(
        """
        SELECT id FROM "EnterpriseCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not result:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 删除关联数据
    await db.execute('DELETE FROM "Enterprise" WHERE task_id = $1', task_id)
    await db.execute('DELETE FROM "EnterpriseCollectionTask" WHERE id = $1', task_id)

    return {"message": "任务已删除"}


@router.get("/tasks/{task_id}/enterprises", response_model=PaginatedEnterprisesResponse)
async def get_collected_enterprises(
    task_id: str,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取任务采集的企业列表（分页）
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 验证任务归属
    task = await db.fetchrow(
        """
        SELECT id FROM "EnterpriseCollectionTask"
        WHERE id = $1 AND user_id = $2 AND company_id = $3
        """,
        task_id,
        user_id,
        company_id,
    )

    if not task:
        raise HTTPException(status_code=404, detail="任务不存在")

    # 获取总数
    total = await db.fetchval(
        'SELECT COUNT(*) FROM "Enterprise" WHERE task_id = $1',
        task_id,
    )

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    enterprises = await db.fetch(
        """
        SELECT id, name, legal_person, registered_capital, location, industry,
               registered_date, status, phone, email, website, business_scope,
               intent_level, collected_at
        FROM "Enterprise"
        WHERE task_id = $1
        ORDER BY collected_at DESC
        LIMIT $2 OFFSET $3
        """,
        task_id,
        page_size,
        offset,
    )

    items = []
    for e in enterprises:
        items.append(EnterpriseResultItem(**dict(e)))

    return PaginatedEnterprisesResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/stats", response_model=EnterpriseStatsResponse)
async def get_collection_stats(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取顶部统计卡片数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    # 1. 总任务数
    total_tasks = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "EnterpriseCollectionTask"
        WHERE user_id = $1 AND company_id = $2
        ''',
        user_id,
        company_id,
    )

    # 2. 去重后的企业数
    total_enterprises = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT e.id)
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
        ''',
        user_id,
        company_id,
    )

    # 3. 今日新增采集企业数
    new_collected_today = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND e.collected_at >= CURRENT_DATE
        ''',
        user_id,
        company_id,
    )

    # 4. 待处理任务数
    pending_count = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "EnterpriseCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND status IN ('RUNNING', 'PENDING')
        ''',
        user_id,
        company_id,
    )

    # 5. 高意向企业数
    high_intent_count = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT e.id)
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND e.intent_level = 'HIGH'
        ''',
        user_id,
        company_id,
    )

    # ===== 趋势计算 =====
    yesterday_tasks = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "EnterpriseCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND created_at >= CURRENT_DATE - INTERVAL '1 day'
          AND created_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    tasks_trend = total_tasks - yesterday_tasks

    yesterday_enterprises = await db.fetchval(
        '''
        SELECT COUNT(DISTINCT e.id)
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND e.collected_at >= CURRENT_DATE - INTERVAL '1 day'
          AND e.collected_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    enterprises_trend = total_enterprises - yesterday_enterprises

    yesterday_new = await db.fetchval(
        '''
        SELECT COUNT(*)
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE t.user_id = $1 AND t.company_id = $2
          AND e.collected_at >= CURRENT_DATE - INTERVAL '1 day'
          AND e.collected_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    new_trend = new_collected_today - yesterday_new

    yesterday_pending = await db.fetchval(
        '''
        SELECT COUNT(*) FROM "EnterpriseCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND status IN ('RUNNING', 'PENDING')
          AND created_at >= CURRENT_DATE - INTERVAL '1 day'
          AND created_at < CURRENT_DATE
        ''',
        user_id,
        company_id,
    )
    pending_trend = pending_count - yesterday_pending

    return EnterpriseStatsResponse(
        total_tasks=total_tasks or 0,
        total_enterprises=total_enterprises or 0,
        new_collected_today=new_collected_today or 0,
        pending_count=pending_count or 0,
        high_intent_count=high_intent_count or 0,
        tasks_trend=tasks_trend or 0,
        enterprises_trend=enterprises_trend or 0,
        new_trend=new_trend or 0,
        pending_trend=pending_trend or 0,
    )


@router.get("/enterprises/filter", response_model=PaginatedEnterprisesResponse)
async def filter_enterprises(
    task_id: Optional[str] = None,
    keyword: Optional[str] = None,
    industry: Optional[str] = None,
    region: Optional[str] = None,
    intent_level: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    筛选企业列表

    - task_id: 按任务ID筛选
    - keyword: 关键词筛选（搜索企业名称、行业、经营范围）
    - industry: 行业筛选
    - region: 地区筛选
    - intent_level: 意向等级筛选
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    where_clauses = ['t.user_id = $1', 't.company_id = $2']
    params: List[Any] = [user_id, company_id]
    param_idx = 3

    if task_id:
        where_clauses.append(f"e.task_id = ${param_idx}")
        params.append(task_id)
        param_idx += 1

    if keyword:
        where_clauses.append(f"(e.name ILIKE ${param_idx} OR e.industry ILIKE ${param_idx} OR e.business_scope ILIKE ${param_idx})")
        params.append(f"%{keyword}%")
        param_idx += 1

    if industry and industry != "全部":
        where_clauses.append(f"e.industry = ${param_idx}")
        params.append(industry)
        param_idx += 1

    if region:
        where_clauses.append(f"e.location ILIKE ${param_idx}")
        params.append(f"%{region}%")
        param_idx += 1

    if intent_level:
        where_clauses.append(f"e.intent_level = ${param_idx}")
        params.append(intent_level)
        param_idx += 1

    where_clause = " AND ".join(where_clauses)

    # 获取总数
    count_query = f'''
        SELECT COUNT(DISTINCT e.id)
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE {where_clause}
    '''
    total = await db.fetchval(count_query, *params)

    # 计算分页
    page = max(1, page)
    page_size = max(1, min(100, page_size))
    offset = (page - 1) * page_size
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    # 获取分页数据
    query = f'''
        SELECT DISTINCT ON (e.id)
            e.id, e.name, e.legal_person, e.registered_capital, e.location,
            e.industry, e.registered_date, e.status, e.phone, e.email,
            e.website, e.business_scope, e.intent_level, e.collected_at
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE {where_clause}
        ORDER BY e.id, e.collected_at DESC
        LIMIT ${param_idx} OFFSET ${param_idx + 1}
    '''
    params.extend([page_size, offset])

    enterprises = await db.fetch(query, *params)

    return PaginatedEnterprisesResponse(
        items=[EnterpriseResultItem(**dict(e)) for e in enterprises],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


@router.get("/enterprises/export")
async def export_enterprises(
    task_id: Optional[str] = None,
    keyword: Optional[str] = None,
    industry: Optional[str] = None,
    region: Optional[str] = None,
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    导出企业数据为CSV文件
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    where_clauses = ['t.user_id = $1', 't.company_id = $2']
    params: List[Any] = [user_id, company_id]
    param_idx = 3

    if task_id:
        where_clauses.append(f"e.task_id = ${param_idx}")
        params.append(task_id)
        param_idx += 1

    if keyword:
        where_clauses.append(f"(e.name ILIKE ${param_idx} OR e.industry ILIKE ${param_idx})")
        params.append(f"%{keyword}%")
        param_idx += 1

    if industry and industry != "全部":
        where_clauses.append(f"e.industry = ${param_idx}")
        params.append(industry)
        param_idx += 1

    if region:
        where_clauses.append(f"e.location ILIKE ${param_idx}")
        params.append(f"%{region}%")
        param_idx += 1

    where_clause = " AND ".join(where_clauses)

    # 构建CSV内容
    output = io.StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "企业ID", "企业名称", "法定代表人", "注册资本", "所在地",
        "行业", "成立日期", "状态", "电话", "邮箱", "网站",
        "经营范围", "意向等级", "采集时间"
    ])

    query = f'''
        SELECT DISTINCT ON (e.id)
            e.id, e.name, e.legal_person, e.registered_capital, e.location,
            e.industry, e.registered_date, e.status, e.phone, e.email,
            e.website, e.business_scope, e.intent_level, e.collected_at
        FROM "Enterprise" e
        INNER JOIN "EnterpriseCollectionTask" t ON t.id = e.task_id
        WHERE {where_clause}
        ORDER BY e.id, e.collected_at DESC
    '''
    rows = await db.fetch(query, *params)

    for r in rows:
        writer.writerow([
            r["id"],
            r["name"],
            r["legal_person"] or "",
            r["registered_capital"] or "",
            r["location"] or "",
            r["industry"] or "",
            r["registered_date"] or "",
            r["status"] or "",
            r["phone"] or "",
            r["email"] or "",
            r["website"] or "",
            r["business_scope"] or "",
            r["intent_level"] or "",
            r["collected_at"]
        ])

    output.seek(0)
    csv_content = output.getvalue()
    output.close()

    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    filename = f"企业采集结果_{timestamp}.csv"

    return Response(
        content=csv_content.encode("utf-8-sig"),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename*=UTF-8''{quote(filename)}"
        }
    )


@router.get("/latest-task-with-results")
async def get_latest_task_with_results(
    user_data: dict = Depends(get_current_user),
    db: asyncpg.Connection = Depends(get_db),
):
    """
    获取最新一个有采集结果的任务及其数据
    """
    user_id = user_data.get("sub")
    company_id = user_data.get("company_id")

    task = await db.fetchrow(
        """
        SELECT id, keywords, industry, region, status, progress,
               total_enterprises, collected_enterprises, error_msg, created_at
        FROM "EnterpriseCollectionTask"
        WHERE user_id = $1 AND company_id = $2
          AND (status = 'COMPLETED' OR collected_enterprises > 0)
        ORDER BY created_at DESC
        LIMIT 1
        """,
        user_id,
        company_id,
    )

    if not task:
        return {"task": None, "summary": {"total_enterprises": 0}}

    task_id = task["id"]

    total_enterprises = await db.fetchval(
        'SELECT COUNT(*) FROM "Enterprise" WHERE task_id = $1',
        task_id,
    )

    return {
        "task": EnterpriseTaskResponse(**dict(task)),
        "summary": {
            "total_enterprises": total_enterprises,
        },
    }