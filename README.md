# AIMarket - AI智能营销助手

企业级智能营销生态系统，支持多平台数据采集、客户管理和营销自动化。

## 功能特性

- **内容策划官**: 热点追踪、选题规划、营销策略、脚本生成
- **多媒体制作人**: 素材管理、智能剪辑、数字人、文案仿写、图片生成
- **推广专员**: 账号绑定、智能发布、定时任务、投放分析
- **市场情报官**: 公域获客、B2B获客、客户标签、批量触达
- **销售中心**: 私信聚合、微助手、销售话术、销售漏斗

## 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Next.js 14, React 18, TailwindCSS, Recharts |
| 后端 | FastAPI, Uvicorn, Prisma ORM |
| 数据库 | PostgreSQL, AsyncPG |
| 认证 | JWT (python-jose), Bcrypt |

## 项目结构

```
market/
├── src/                      # Next.js 前端源码
│   ├── app/                  # 页面和布局
│   ├── components/           # React 组件
│   └── lib/                  # 工具函数
├── backend/                  # FastAPI 后端
│   ├── app/                  # 应用代码
│   │   ├── api/              # API 路由
│   │   ├── core/             # 核心配置
│   │   ├── db/               # 数据库连接
│   │   └── schemas/          # 数据模型
│   ├── prisma/               # Prisma 数据模型
│   ├── config.txt            # 配置文件 (key=value 格式)
│   ├── config.txt.example    # 配置示例
│   ├── requirements.txt      # Python 依赖
│   └── scripts/              # 工具脚本
├── package.json              # 前端依赖
├── README.md
└── DEPLOY.md                 # 部署指南
```

## 快速开始

### 环境要求

- Node.js 18+
- Python 3.10+
- PostgreSQL 14+

### 1. 安装前端依赖

```bash
npm install
```

### 2. 配置后端

```bash
cd backend

# 复制配置文件
cp config.txt.example config.txt

# 编辑 config.txt 填入数据库等信息
vim config.txt

# 安装 Python 依赖
pip install -r requirements.txt

# 初始化 Prisma (生成客户端)
python -m prisma generate

# 推送数据库 Schema
python -m prisma db push
```

### 3. 启动服务

**开发模式:**

```bash
# 终端1: 启动后端 (端口 8110)
cd backend
python -m uvicorn src.main:app --reload --host 0.0.0.0 --port 8110

# 终端2: 启动前端 (端口 3000)
npm run dev
```

**生产模式:**

```bash
# 构建前端
npm run build

# 启动前端
npm start
```

### 4. 访问应用

- 前端: http://localhost:3000
- 后端 API 文档: http://localhost:8110/docs
- ReDoc: http://localhost:8110/redoc

## 配置文件

后端配置使用 `config.txt` 文件（key=value 格式）:

```txt
# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=ai_market

# 服务器配置
SERVER_HOST=0.0.0.0
SERVER_PORT=8110

# JWT 配置
JWT_SECRET=your-secret-key

# AI API 配置
OPENAI_API_KEY=your_api_key
MINIMAX_API_KEY=your_minimax_key

# CORS 配置
CORS_ORIGINS=http://localhost:3000
```

前端配置使用 `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8110/api/v1
```

## 部署指南

详见 [DEPLOY.md](./DEPLOY.md)

## 数据库

连接信息:
- Host: 100.100.30.61
- Port: 5488
- Database: ai_market
- User: postgres

## API 模块

| 模块 | 前缀 | 描述 |
|------|------|------|
| 认证 | `/api/v1/auth` | 用户注册、登录 |
| 工作台 | `/api/v1/workspace` | 数据统计仪表盘 |
| 内容策划官 | `/api/v1/content-planner` | 热点追踪、选题规划 |
| 多媒体制作人 | `/api/v1/multimedia` | 素材管理、智能剪辑 |
| 推广专员 | `/api/v1/promoter` | 账号绑定、智能发布 |
| 市场情报官 | `/api/v1/business` | 公域获客、B2B获客 |
| 销售中心 | `/api/v1/sales` | 私信聚合、微助手 |
| 知识库 | `/api/v1/knowledge-base` | 知识管理、智能问答 |

## 许可证

MIT