-- 企业工商信息采集 - 数据库迁移脚本
-- 执行时间: 2026-05-13
-- 描述: 创建企业获客相关表，支持B2B精准获客场景中的企业工商信息采集

-- ============================================
-- 1. EnterpriseCollectionTask 企业采集任务表
-- ============================================
CREATE TABLE IF NOT EXISTS "EnterpriseCollectionTask" (
    id                  VARCHAR(100) PRIMARY KEY,
    keywords            VARCHAR(500),
    industry            VARCHAR(200),
    region              VARCHAR(200),
    status              VARCHAR(20) NOT NULL DEFAULT 'PENDING',  -- PENDING/RUNNING/COMPLETED/FAILED/STOPPED
    progress            INTEGER NOT NULL DEFAULT 0,               -- 0-100
    total_enterprises   INTEGER NOT NULL DEFAULT 0,
    collected_enterprises INTEGER NOT NULL DEFAULT 0,
    error_msg           TEXT,
    user_id             VARCHAR(100) NOT NULL,
    company_id          VARCHAR(100) NOT NULL,
    created_at          TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_enterprise_task_user ON "EnterpriseCollectionTask"(user_id);
CREATE INDEX IF NOT EXISTS idx_enterprise_task_company ON "EnterpriseCollectionTask"(company_id);
CREATE INDEX IF NOT EXISTS idx_enterprise_task_status ON "EnterpriseCollectionTask"(status);
CREATE INDEX IF NOT EXISTS idx_enterprise_task_created ON "EnterpriseCollectionTask"(created_at);

-- ============================================
-- 2. Enterprise 企业工商信息表
-- ============================================
CREATE TABLE IF NOT EXISTS "Enterprise" (
    id                  VARCHAR(100) PRIMARY KEY,
    name                VARCHAR(500) NOT NULL,
    legal_person        VARCHAR(200),
    registered_capital  VARCHAR(100),
    location            VARCHAR(500),
    industry            VARCHAR(200),
    registered_date     VARCHAR(20),
    status              VARCHAR(50),
    phone               VARCHAR(100),
    email               VARCHAR(200),
    website             VARCHAR(500),
    business_scope      TEXT,
    intent_level        VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',  -- HIGH/MEDIUM/LOW
    task_id             VARCHAR(100),
    company_id          VARCHAR(100),
    collected_at        TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_enterprise_task ON "Enterprise"(task_id);
CREATE INDEX IF NOT EXISTS idx_enterprise_company ON "Enterprise"(company_id);
CREATE INDEX IF NOT EXISTS idx_enterprise_name ON "Enterprise"(name);
CREATE INDEX IF NOT EXISTS idx_enterprise_industry ON "Enterprise"(industry);
CREATE INDEX IF NOT EXISTS idx_enterprise_intent ON "Enterprise"(intent_level);
CREATE INDEX IF NOT EXISTS idx_enterprise_collected ON "Enterprise"(collected_at);

-- 外键约束
ALTER TABLE "Enterprise" ADD CONSTRAINT fk_enterprise_task
    FOREIGN KEY (task_id) REFERENCES "EnterpriseCollectionTask"(id) ON DELETE SET NULL;

COMMENT ON TABLE "EnterpriseCollectionTask" IS '企业采集任务表';
COMMENT ON TABLE "Enterprise" IS '企业工商信息表';