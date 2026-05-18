-- ============================================
-- BotConfig 表添加 companyId 字段实现企业级隔离
-- ============================================

-- 添加 companyId 字段，默认为 'default'
ALTER TABLE "BotConfig" ADD COLUMN "companyId" VARCHAR(64) NOT NULL DEFAULT 'default';

-- 更新现有记录（将 global 记录的 companyId 设置为 'default'）
UPDATE "BotConfig" SET "companyId" = 'default' WHERE "id" = 'global';

-- 移除原来的主键约束（id = 'global' 的固定值不再适用）
ALTER TABLE "BotConfig" DROP CONSTRAINT "BotConfig_pkey";

-- 添加新的主键（使用 UUID）
ALTER TABLE "BotConfig" ADD PRIMARY KEY ("id");

-- 确保每个公司只有一条配置
CREATE UNIQUE INDEX "BotConfig_companyId_unique" ON "BotConfig"("companyId");

-- 创建索引加速查询
CREATE INDEX "BotConfig_companyId_idx" ON "BotConfig"("companyId");