# 公域流量获客数据总览 API - 实现总结

## 📁 创建的文件

### 1. 后端 API 文件
- **文件路径**: `backend/src/api/acquisition_overview.py`
- **行数**: 513 行
- **功能**: 提供 5 个获客数据统计 API 端点

### 2. API 文档
- **文件路径**: `backend/src/api/ACQUISITION_OVERVIEW_README.md`
- **内容**: 完整的 API 使用说明、示例代码、集成指南

### 3. 路由注册
- **修改文件**: `backend/src/api/__init__.py`
- **修改内容**: 添加 `acquisition_overview_router` 到路由列表

---

## 🎯 API 端点概览

| 端点 | 方法 | 功能 | 参数 |
|------|------|------|------|
| `/collection/acquisition-trend` | GET | 获客趋势数据 | time_range, platform |
| `/collection/acquisition-source` | GET | 来源分布数据 | time_range |
| `/collection/acquisition-funnel` | GET | 转化漏斗数据 | time_range |
| `/collection/intention-distribution` | GET | 意向分布数据 | time_range |
| `/collection/overview` | GET | 总览数据（聚合） | time_range, platform |

---

## 📊 数据来源

### 数据库表依赖
```sql
-- 采集任务表
CollectionTask

-- 笔记表（三个平台）
XHSNote, KSNote, DYNote

-- 评论表（三个平台）
XHSComment, KSComment, DYComment

-- 用户表（三个平台）
XHSUser, KSUser, DYUser

-- 销售线索表
Lead
```

### 统计逻辑

1. **获客趋势** - 按日期统计采集的用户数和评论数
2. **来源分布** - 按平台（小红书/快手/抖音）统计用户来源
3. **转化漏斗** - 曝光→点击→咨询→意向→成交
4. **意向分布** - 根据粉丝数和互动数自动分级

---

## 🔧 集成步骤

### 1. 后端（已完成）
- ✅ 创建 API 文件 `backend/src/api/acquisition_overview.py`
- ✅ 注册路由到 `backend/src/api/__init__.py`
- ✅ 创建文档 `ACQUISITION_OVERVIEW_README.md`

### 2. 前端（待实施）

#### Step 1: 添加 API 调用方法
在 `src/lib/api.ts` 中添加：

```typescript
export const acquisitionOverview = {
  getOverview: (token: string, timeRange: string = '7d', platform: string = 'all') =>
    request<AcquisitionOverview>(
      `/collection/overview?time_range=${timeRange}&platform=${platform}`,
      { token }
    ),
  
  getTrend: (token: string, timeRange: string = '7d') =>
    request<AcquisitionTrend[]>(
      `/collection/acquisition-trend?time_range=${timeRange}`,
      { token }
    ),
  
  getSource: (token: string, timeRange: string = '7d') =>
    request<AcquisitionSource[]>(
      `/collection/acquisition-source?time_range=${timeRange}`,
      { token }
    ),
  
  getFunnel: (token: string, timeRange: string = '7d') =>
    request<AcquisitionFunnel[]>(
      `/collection/acquisition-funnel?time_range=${timeRange}`,
      { token }
    ),
  
  getIntention: (token: string, timeRange: string = '7d') =>
    request<IntentionLevel[]>(
      `/collection/intention-distribution?time_range=${timeRange}`,
      { token }
    ),
}
```

#### Step 2: 添加类型定义
在 `src/lib/api.ts` 中添加：

```typescript
export interface AcquisitionTrend {
  date: string
  acquisition_count: number
  exposure_count: number
  inquiry_count: number
  conversion_count: number
}

export interface AcquisitionSource {
  name: string
  value: number
  percentage: number
  color: string
}

export interface AcquisitionFunnel {
  stage: string
  count: number
  rate: number
  color: string
}

export interface IntentionLevel {
  level: string
  count: number
  percentage: number
  color: string
}

export interface AcquisitionOverview {
  trend: AcquisitionTrend[]
  source_distribution: AcquisitionSource[]
  funnel: AcquisitionFunnel[]
  intention_distribution: IntentionLevel[]
}
```

#### Step 3: 修改 DataOverview 组件
修改 `src/components/dashboard/business/BusinessModule.tsx` 中的 `DataOverview` 函数：

```tsx
function DataOverview() {
  const [timeRange, setTimeRange] = useState('7d')
  const [overviewData, setOverviewData] = useState<AcquisitionOverview | null>(null)
  const token = tokenStorage.get()

  useEffect(() => {
    if (!token) return
    
    // 从 API 获取数据
    acquisitionOverview.getOverview(token, timeRange).then(data => {
      setOverviewData(data)
    }).catch(console.error)
  }, [timeRange])

  return (
    <div className="space-y-6">
      {/* Top Stats - 从 API 获取 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* ... */}
      </div>

      {/* Charts Row - 使用 API 数据 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 趋势图 - 使用 overviewData.trend */}
        <AreaChart data={overviewData?.trend || []} />
        
        {/* 来源分布 - 使用 overviewData.source_distribution */}
        <PieChart data={overviewData?.source_distribution || []} />
      </div>

      {/* 漏斗图 - 使用 overviewData.funnel */}
      <FunnelChart data={overviewData?.funnel || []} />

      {/* 意向分布 - 使用 overviewData.intention_distribution */}
      <BarChart data={overviewData?.intention_distribution || []} />
    </div>
  )
}
```

---

## 🧪 测试方法

### 1. 启动后端服务
```bash
cd backend
python src/main.py
```

### 2. 测试 API 端点

使用 curl 或 Postman 测试：

```bash
# 获取 token（需要先登录）
TOKEN="your_access_token"

# 测试趋势 API
curl -X GET "http://localhost:8000/api/v1/collection/acquisition-trend?time_range=7d" \
  -H "Authorization: Bearer $TOKEN"

# 测试来源分布 API
curl -X GET "http://localhost:8000/api/v1/collection/acquisition-source?time_range=7d" \
  -H "Authorization: Bearer $TOKEN"

# 测试漏斗 API
curl -X GET "http://localhost:8000/api/v1/collection/acquisition-funnel?time_range=7d" \
  -H "Authorization: Bearer $TOKEN"

# 测试意向分布 API
curl -X GET "http://localhost:8000/api/v1/collection/intention-distribution?time_range=7d" \
  -H "Authorization: Bearer $TOKEN"

# 测试聚合 API
curl -X GET "http://localhost:8000/api/v1/collection/overview?time_range=7d&platform=all" \
  -H "Authorization: Bearer $TOKEN"
```

### 3. 运行测试脚本
```bash
cd backend
python test_acquisition_api.py
```

---

## ⚠️ 注意事项

### 1. Python 版本
项目需要 Python 3.8+（因为使用了 type hints），当前系统 Python 3.5 需要升级。

### 2. 数据库连接
确保 `DATABASE_URL` 环境变量配置正确。

### 3. 数据完整性
API 查询依赖于采集任务数据，如果没有数据返回，请确保：
- 已创建采集任务
- 采集任务已完成
- 已采集到用户和评论数据

### 4. 性能优化
如果数据量很大（>10 万条），建议：
- 添加数据库索引
- 使用物化视图
- 实现 Redis 缓存

---

## 📝 后续优化建议

### 1. 缓存机制
```python
from fastapi_cache import cache

@router.get("/acquisition-trend")
@cache(expire=300)  # 5 分钟缓存
async def get_acquisition_trend(...):
    ...
```

### 2. 异步并发
已实现，使用 `asyncio.gather()` 并行获取多个数据源。

### 3. 分页支持
对于大数据集，添加分页参数：
```python
@router.get("/acquisition-trend")
async def get_acquisition_trend(
    page: int = 1,
    page_size: int = 100,
    ...
):
    ...
```

### 4. 导出功能
添加数据导出接口：
```python
@router.get("/acquisition-export")
async def export_acquisition_data(
    format: str = "csv",
    ...
):
    ...
```

---

## 📞 问题反馈

如有问题，请查看：
1. API 文档：`backend/src/api/ACQUISITION_OVERVIEW_README.md`
2. 测试脚本：`backend/test_acquisition_api.py`
3. 后端日志：检查控制台输出

---

**创建时间**: 2024-04-28  
**版本**: v1.0  
**状态**: ✅ 已完成