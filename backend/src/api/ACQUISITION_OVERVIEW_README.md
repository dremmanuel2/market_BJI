# 公域流量获客数据总览 API 文档

## 概述

该 API 模块提供公域流量获客页面的数据总览功能，包括获客趋势、来源分布、转化漏斗、意向分布等统计数据的查询接口。

## 文件位置

- **API 文件**: `backend/src/api/acquisition_overview.py`
- **路由注册**: `backend/src/api/__init__.py`

## API 端点

所有端点都需要在请求头中携带 `Authorization: Bearer {token}`

### 1. 获取获客趋势数据

**端点**: `GET /api/v1/collection/acquisition-trend`

**用途**: 获取指定时间范围内的获客数、曝光数、咨询数趋势

**查询参数**:
- `time_range`: 时间范围 (7d, 30d, 90d)，默认 `7d`
- `platform`: 平台筛选 (all, xhs, ks, dy)，默认 `all`

**响应示例**:
```json
[
  {
    "date": "2024-04-21",
    "acquisition_count": 120,
    "exposure_count": 4500,
    "inquiry_count": 89,
    "conversion_count": 0
  },
  {
    "date": "2024-04-22",
    "acquisition_count": 148,
    "exposure_count": 5200,
    "inquiry_count": 102,
    "conversion_count": 0
  }
]
```

**使用示例**:
```bash
curl -X GET "http://localhost:8000/api/v1/collection/acquisition-trend?time_range=7d&platform=all" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 2. 获取获客来源分布

**端点**: `GET /api/v1/collection/acquisition-source`

**用途**: 获取各渠道的获客占比（按平台分类）

**查询参数**:
- `time_range`: 时间范围 (7d, 30d, 90d)，默认 `7d`

**响应示例**:
```json
[
  {
    "name": "小红书",
    "value": 486,
    "percentage": 42.0,
    "color": "#10B981"
  },
  {
    "name": "快手",
    "value": 280,
    "percentage": 28.0,
    "color": "#3B82F6"
  },
  {
    "name": "抖音",
    "value": 120,
    "percentage": 12.0,
    "color": "#8B5CF6"
  }
]
```

**使用示例**:
```bash
curl -X GET "http://localhost:8000/api/v1/collection/acquisition-source?time_range=7d" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 3. 获取获客漏斗数据

**端点**: `GET /api/v1/collection/acquisition-funnel`

**用途**: 获取从曝光到成交的转化漏斗数据

**查询参数**:
- `time_range`: 时间范围 (7d, 30d, 90d)，默认 `7d`

**响应示例**:
```json
[
  {
    "stage": "曝光",
    "count": 42500,
    "rate": 100.0,
    "color": "#10B981"
  },
  {
    "stage": "点击",
    "count": 8920,
    "rate": 21.0,
    "color": "#34D399"
  },
  {
    "stage": "咨询",
    "count": 1248,
    "rate": 2.9,
    "color": "#6EE7B7"
  },
  {
    "stage": "意向",
    "count": 486,
    "rate": 1.1,
    "color": "#FBBF24"
  },
  {
    "stage": "成交",
    "count": 128,
    "rate": 0.3,
    "color": "#8B5CF6"
  }
]
```

**使用示例**:
```bash
curl -X GET "http://localhost:8000/api/v1/collection/acquisition-funnel?time_range=7d" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 4. 获取意向客户分布

**端点**: `GET /api/v1/collection/intention-distribution`

**用途**: 获取客户意向等级分类统计

**查询参数**:
- `time_range`: 时间范围 (7d, 30d, 90d)，默认 `7d`

**响应示例**:
```json
[
  {
    "level": "高意向",
    "count": 486,
    "percentage": 24.3,
    "color": "#10B981"
  },
  {
    "level": "中意向",
    "count": 892,
    "percentage": 44.6,
    "color": "#3B82F6"
  },
  {
    "level": "低意向",
    "count": 478,
    "percentage": 23.9,
    "color": "#F59E0B"
  },
  {
    "level": "无意向",
    "count": 144,
    "percentage": 7.2,
    "color": "#6B7280"
  }
]
```

**意向等级定义**:
- **高意向**: 粉丝数 > 1000 或 获赞数 > 500
- **中意向**: 粉丝数 100-1000 或 获赞数 100-500
- **低意向**: 粉丝数 < 100 或 获赞数 < 100
- **无意向**: 无粉丝和互动数据

**使用示例**:
```bash
curl -X GET "http://localhost:8000/api/v1/collection/intention-distribution?time_range=7d" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

### 5. 获取获客总览数据（聚合接口）

**端点**: `GET /api/v1/collection/overview`

**用途**: 一次性获取所有获客总览数据

**查询参数**:
- `time_range`: 时间范围 (7d, 30d, 90d)，默认 `7d`
- `platform`: 平台筛选 (all, xhs, ks, dy)，默认 `all`

**响应示例**:
```json
{
  "trend": [...],
  "source_distribution": [...],
  "funnel": [...],
  "intention_distribution": [...]
}
```

**使用示例**:
```bash
curl -X GET "http://localhost:8000/api/v1/collection/overview?time_range=7d&platform=all" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 前端集成示例

### TypeScript API 调用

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

export const acquisitionOverview = {
  // 获取获客总览数据
  getOverview: (token: string, timeRange: string = '7d', platform: string = 'all') =>
    request<AcquisitionOverview>(
      `/collection/overview?time_range=${timeRange}&platform=${platform}`,
      { token }
    ),
  
  // 获取获客趋势
  getTrend: (token: string, timeRange: string = '7d', platform: string = 'all') =>
    request<AcquisitionTrend[]>(
      `/collection/acquisition-trend?time_range=${timeRange}&platform=${platform}`,
      { token }
    ),
  
  // 获取来源分布
  getSource: (token: string, timeRange: string = '7d') =>
    request<AcquisitionSource[]>(
      `/collection/acquisition-source?time_range=${timeRange}`,
      { token }
    ),
  
  // 获取漏斗数据
  getFunnel: (token: string, timeRange: string = '7d') =>
    request<AcquisitionFunnel[]>(
      `/collection/acquisition-funnel?time_range=${timeRange}`,
      { token }
    ),
  
  // 获取意向分布
  getIntention: (token: string, timeRange: string = '7d') =>
    request<IntentionLevel[]>(
      `/collection/intention-distribution?time_range=${timeRange}`,
      { token }
    ),
}
```

### React 组件使用示例

```tsx
import { useState, useEffect } from 'react'
import { acquisitionOverview } from '@/lib/api'

export default function DataOverview() {
  const [timeRange, setTimeRange] = useState('7d')
  const [overview, setOverview] = useState<AcquisitionOverview | null>(null)
  const token = tokenStorage.get()

  useEffect(() => {
    if (!token) return
    
    acquisitionOverview.getOverview(token, timeRange).then(data => {
      setOverview(data)
    }).catch(console.error)
  }, [timeRange])

  return (
    <div>
      {/* 趋势图 */}
      <AreaChart data={overview?.trend} />
      
      {/* 来源分布 */}
      <PieChart data={overview?.source_distribution} />
      
      {/* 转化漏斗 */}
      <FunnelChart data={overview?.funnel} />
      
      {/* 意向分布 */}
      <BarChart data={overview?.intention_distribution} />
    </div>
  )
}
```

---

## 数据库表依赖

该 API 依赖以下数据库表：

- `CollectionTask` - 采集任务表
- `XHSNote`, `KSNote`, `DYNote` - 笔记表
- `XHSComment`, `KSComment`, `DYComment` - 评论表
- `XHSUser`, `KSUser`, `DYUser` - 用户表
- `Lead` - 销售线索表

---

## 性能优化建议

1. **缓存机制**: 对于频繁查询的数据（如趋势图），可以考虑使用 Redis 缓存，缓存时间 5-10 分钟

2. **物化视图**: 如果数据量很大，可以考虑创建物化视图来预计算统计数据

3. **分页查询**: 如果单次查询数据量过大，可以考虑分页查询

4. **索引优化**: 确保以下字段有索引：
   - `CollectionTask.created_at`
   - `CollectionTask.user_id`
   - `CollectionTask.company_id`
   - `XHSUser.collected_at`
   - `XHSComment.collected_at`
   - `Lead."createdAt"`
   - `Lead."companyId"`

---

## 注意事项

1. **数据一致性**: 由于涉及多个平台的數據，确保在查询时使用正确的关联字段

2. **时区处理**: 所有日期查询使用服务器本地时区，如需支持多时区，需要统一转换为 UTC

3. **权限控制**: 所有接口都通过 `get_current_user` 进行权限验证，确保用户只能访问自己公司的数据

4. **错误处理**: 前端应该处理 API 调用失败的情况，显示友好的错误提示

---

## 常见问题

### Q: 为什么曝光数为 0？
A: 当前版本的 SQL 查询中，曝光数暂时设置为 0。如果需要计算曝光数，需要关联笔记的 `view_count` 字段（如果有的话）。

### Q: 如何自定义意向等级？
A: 可以修改 `get_intention_distribution` 函数中的 SQL CASE 语句，调整粉丝数和互动数的阈值。

### Q: 如何支持更多平台？
A: 在相应的查询中添加新的 UNION 分支，关联新平台的用户表和评论表即可。

---

## 更新日志

- **2024-04-28**: 初始版本，包含 5 个 API 端点
  - `GET /collection/acquisition-trend`
  - `GET /collection/acquisition-source`
  - `GET /collection/acquisition-funnel`
  - `GET /collection/intention-distribution`
  - `GET /collection/overview`