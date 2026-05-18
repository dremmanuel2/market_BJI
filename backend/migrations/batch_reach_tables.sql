-- 批量触达相关表结构 (PostgreSQL)
-- 版本: v2 - 修复表名、字段名一致性，添加缺失字段和索引
-- 执行时间: 2026-05-08

-- ============================================
-- 1. 批量消息模板表
-- ============================================
DROP TABLE IF EXISTS "BatchMessageTemplate";
CREATE TABLE "BatchMessageTemplate" (
    "id" VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "name" VARCHAR(100) NOT NULL,
    "content" TEXT,
    "category" VARCHAR(50),
    "usageCount" INT DEFAULT 0,
    "effectScore" FLOAT DEFAULT 0.0,
    "description" TEXT,
    "platform" VARCHAR(50) DEFAULT 'ALL',
    "userId" VARCHAR(64),
    "companyId" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW()
);

CREATE INDEX "idx_bmt_companyId" ON "BatchMessageTemplate"("companyId");
CREATE INDEX "idx_bmt_userId" ON "BatchMessageTemplate"("userId");
CREATE INDEX "idx_bmt_category" ON "BatchMessageTemplate"("category");

COMMENT ON TABLE "BatchMessageTemplate" IS '批量触达消息模板表';
COMMENT ON COLUMN "BatchMessageTemplate"."usageCount" IS '使用次数';
COMMENT ON COLUMN "BatchMessageTemplate"."effectScore" IS '效果评分(回复率)';
COMMENT ON COLUMN "BatchMessageTemplate"."platform" IS '适用平台: ALL/抖音/快手/小红书/微博';

-- ============================================
-- 2. 批量发送记录表
-- ============================================
DROP TABLE IF EXISTS "BatchSendRecord";
CREATE TABLE "BatchSendRecord" (
    "id" VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "leadId" VARCHAR(64) NOT NULL,
    "templateId" VARCHAR(64) NOT NULL,
    "strategyId" VARCHAR(64),
    "userId" VARCHAR(64) NOT NULL,
    "platform" VARCHAR(50),
    "status" VARCHAR(20) DEFAULT 'PENDING' CHECK ("status" IN ('PENDING', 'SENT', 'DELIVERED', 'REPLIED', 'FAILED')),
    "sendTime" TIMESTAMP NOT NULL DEFAULT NOW(),
    "deliverTime" TIMESTAMP,
    "responseTime" TIMESTAMP,
    "readStatus" BOOLEAN DEFAULT FALSE,
    "readTime" TIMESTAMP,
    "errorMessage" TEXT,
    "errorCode" VARCHAR(50),
    "companyId" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW()
);

CREATE INDEX "idx_bsr_companyId" ON "BatchSendRecord"("companyId");
CREATE INDEX "idx_bsr_leadId" ON "BatchSendRecord"("leadId");
CREATE INDEX "idx_bsr_templateId" ON "BatchSendRecord"("templateId");
CREATE INDEX "idx_bsr_userId" ON "BatchSendRecord"("userId");
CREATE INDEX "idx_bsr_status" ON "BatchSendRecord"("status");
CREATE INDEX "idx_bsr_sendTime" ON "BatchSendRecord"("sendTime");
CREATE INDEX "idx_bsr_platform" ON "BatchSendRecord"("platform");
CREATE INDEX "idx_bsr_createdAt" ON "BatchSendRecord"("createdAt");

COMMENT ON TABLE "BatchSendRecord" IS '批量触达发送记录表';
COMMENT ON COLUMN "BatchSendRecord"."strategyId" IS '关联的发送策略ID';
COMMENT ON COLUMN "BatchSendRecord"."deliverTime" IS '消息送达时间';
COMMENT ON COLUMN "BatchSendRecord"."readTime" IS '消息阅读时间';
COMMENT ON COLUMN "BatchSendRecord"."errorCode" IS '错误代码';

-- ============================================
-- 3. 发送策略表
-- ============================================
DROP TABLE IF EXISTS "BatchSendStrategy";
CREATE TABLE "BatchSendStrategy" (
    "id" VARCHAR(64) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "type" VARCHAR(20) NOT NULL CHECK ("type" IN ('IMMEDIATE', 'SCHEDULED', 'INTERVAL')),
    "config" TEXT,
    "platform" VARCHAR(50) DEFAULT 'ALL',
    "priority" INT DEFAULT 0,
    "status" VARCHAR(20) DEFAULT 'ACTIVE' CHECK ("status" IN ('ACTIVE', 'PAUSED', 'STOPPED')),
    "startDate" DATE,
    "endDate" DATE,
    "totalLimit" INT DEFAULT 0,
    "dailyLimit" INT DEFAULT 100,
    "userId" VARCHAR(64),
    "companyId" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    "updatedAt" TIMESTAMP DEFAULT NOW()
);

CREATE INDEX "idx_bss_companyId" ON "BatchSendStrategy"("companyId");
CREATE INDEX "idx_bss_userId" ON "BatchSendStrategy"("userId");
CREATE INDEX "idx_bss_status" ON "BatchSendStrategy"("status");
CREATE INDEX "idx_bss_type" ON "BatchSendStrategy"("type");
CREATE INDEX "idx_bss_priority" ON "BatchSendStrategy"("priority");

COMMENT ON TABLE "BatchSendStrategy" IS '批量触达发送策略表';
COMMENT ON COLUMN "BatchSendStrategy"."config" IS '策略配置JSON: {interval: 30, startTime: "09:00", endTime: "18:00", maxPerDay: 100}';
COMMENT ON COLUMN "BatchSendStrategy"."platform" IS '适用平台: ALL/抖音/快手/小红书/微博';
COMMENT ON COLUMN "BatchSendStrategy"."priority" IS '优先级，数值越大优先级越高';
COMMENT ON COLUMN "BatchSendStrategy"."totalLimit" IS '总发送上限，0表示无限制';
COMMENT ON COLUMN "BatchSendStrategy"."dailyLimit" IS '每日发送上限';