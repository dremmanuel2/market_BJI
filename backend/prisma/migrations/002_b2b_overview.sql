-- B2B精准获客数据总览 - 数据库迁移脚本
-- 执行时间: 2026-04-29
-- 描述: 创建B2B触达记录表，支持触达成功率和平均响应时间统计

-- ============================================
-- 1. B2BReachLog 触达记录表
-- ============================================
CREATE TABLE IF NOT EXISTS "B2BReachLog" (
    id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID        NOT NULL,
    target_type     VARCHAR(20) NOT NULL,  -- 'LEAD' / 'MERCHANT'
    target_id       VARCHAR(100) NOT NULL,  -- lead_id 或 gaode_merchant_id
    reach_method    VARCHAR(20) NOT NULL,  -- 'SMS' / 'PHONE' / 'WECHAT' / 'EMAIL' / 'AUTOMATIC'
    reach_time      TIMESTAMP   NOT NULL DEFAULT NOW(),
    success         BOOLEAN     NOT NULL DEFAULT FALSE,
    response_time   INTEGER,                -- 响应时间（秒），NULL表示未响应
    error_msg       TEXT,
    created_at      TIMESTAMP   NOT NULL DEFAULT NOW()
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_b2b_reach_log_company ON "B2BReachLog"(company_id);
CREATE INDEX IF NOT EXISTS idx_b2b_reach_log_target ON "B2BReachLog"(target_type, target_id);
CREATE INDEX IF NOT EXISTS idx_b2b_reach_log_time ON "B2BReachLog"(reach_time);
CREATE INDEX IF NOT EXISTS idx_b2b_reach_log_success ON "B2BReachLog"(success) WHERE success = TRUE;

-- ============================================
-- 2. Lead表新增字段（支持B端线索行业分类）
-- ============================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'Lead' AND column_name = 'industry') THEN
        ALTER TABLE "Lead" ADD COLUMN industry VARCHAR(100);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'Lead' AND column_name = 'reach_count') THEN
        ALTER TABLE "Lead" ADD COLUMN reach_count INTEGER DEFAULT 0;
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'Lead' AND column_name = 'last_reach_at') THEN
        ALTER TABLE "Lead" ADD COLUMN last_reach_at TIMESTAMP;
    END IF;
END $$;

-- ============================================
-- 3. LeadTask表新增字段（支持企业行业分类）
-- ============================================
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'LeadTask' AND column_name = 'industry') THEN
        ALTER TABLE "LeadTask" ADD COLUMN industry VARCHAR(100);
    END IF;
END $$;

-- ============================================
-- 4. 创建行业分类映射视图（方便查询）
-- ============================================
CREATE OR REPLACE VIEW "V_B2B_Industry_Distribution" AS
SELECT 
    m."company_id",
    CASE 
        WHEN m.type IS NULL OR m.type = '' THEN '其他'
        WHEN m.typecode LIKE '010%' THEN '科技服务'
        WHEN m.typecode LIKE '020%' THEN '贸易零售'
        WHEN m.typecode LIKE '030%' THEN '智能制造'
        WHEN m.typecode LIKE '040%' OR m.typecode LIKE '050%' THEN '贸易零售'
        WHEN m.typecode LIKE '060%' THEN '贸易零售'
        WHEN m.typecode LIKE '070%' THEN '贸易零售'
        WHEN m.typecode LIKE '080%' THEN '品牌咨询'
        WHEN m.typecode LIKE '090%' THEN '科技服务'
        WHEN m.typecode LIKE '100%' THEN '品牌咨询'
        WHEN m.typecode LIKE '110%' THEN '品牌咨询'
        WHEN m.typecode LIKE '120%' THEN '智能制造'
        WHEN m.typecode LIKE '130%' THEN '智能制造'
        WHEN m.typecode LIKE '140%' THEN '智能制造'
        WHEN m.typecode LIKE '150%' THEN '品牌咨询'
        WHEN m.typecode LIKE '160%' THEN '品牌咨询'
        WHEN m.typecode LIKE '170%' THEN '品牌咨询'
        WHEN m.typecode LIKE '180%' THEN '贸易零售'
        WHEN m.typecode LIKE '190%' THEN '贸易零售'
        ELSE '其他'
    END as industry_category,
    COUNT(*) as merchant_count
FROM "GaodeMerchant" m
WHERE m.type IS NOT NULL
GROUP BY m."company_id", industry_category;

-- ============================================
-- 5. 创建地区分布映射视图
-- ============================================
CREATE OR REPLACE VIEW "V_B2B_Region_Distribution" AS
SELECT 
    m."company_id",
    CASE 
        WHEN m.pname IN ('北京市', '天津市', '河北省', '山西省', '内蒙古自治区', '内蒙古') THEN '华北地区'
        WHEN m.pname IN ('上海市', '江苏省', '浙江省', '安徽省', '福建省', '江西省', '山东省') THEN '华东地区'
        WHEN m.pname IN ('广东省', '广西壮族自治区', '广西', '海南省') THEN '华南地区'
        WHEN m.pname IN ('四川省', '重庆市', '贵州省', '云南省', '西藏自治区', '西藏') THEN '西南地区'
        WHEN m.pname IN ('陕西省', '甘肃省', '青海省', '宁夏回族自治区', '宁夏', '新疆维吾尔自治区', '新疆') THEN '西北地区'
        WHEN m.pname IN ('辽宁省', '吉林省', '黑龙江省') THEN '东北地区'
        WHEN m.pname IN ('香港特别行政区', '香港', '澳门特别行政区', '澳门', '台湾省', '台湾') THEN '港澳台地区'
        ELSE '其他地区'
    END as region,
    COUNT(*) as merchant_count
FROM "GaodeMerchant" m
WHERE m.pname IS NOT NULL
GROUP BY m."company_id", region;

-- ============================================
-- 6. 创建意向分析视图
-- ============================================
CREATE OR REPLACE VIEW "V_B2B_Intention_Distribution" AS
WITH merchant_stats AS (
    SELECT 
        m."company_id",
        m.id as merchant_id,
        COALESCE(
            CASE 
                WHEN m.typecode LIKE '010%' OR m.typecode LIKE '090%' THEN 100  -- 科技服务高价值
                WHEN m.typecode LIKE '120%' OR m.typecode LIKE '130%' THEN 80   -- 制造业
                WHEN m.typecode LIKE '150%' OR m.typecode LIKE '160%' THEN 60   -- 咨询金融
                WHEN m.type LIKE '%酒店%' OR m.type LIKE '%餐饮%' THEN 40       -- 服务业
                ELSE 20
            END, 20
        ) as intention_score
    FROM "GaodeMerchant" m
),
intention_levels AS (
    SELECT 
        company_id,
        CASE 
            WHEN intention_score >= 80 THEN '高意向'
            WHEN intention_score >= 50 THEN '中意向'
            WHEN intention_score >= 30 THEN '低意向'
            ELSE '无意向'
        END as level,
        COUNT(*) as count
    FROM merchant_stats
    GROUP BY company_id, level
)
SELECT 
    company_id,
    level,
    count,
    ROUND(count * 100.0 / NULLIF(SUM(count) OVER (PARTITION BY company_id), 0), 1) as percentage
FROM intention_levels;