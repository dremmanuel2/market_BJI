'use client'

import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  ChevronRight, Zap, Shield, Rocket, ArrowRight, Play, Globe, Building2, Send, MessageCircle
} from 'lucide-react'

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

// Four Core Modules Data
const coreModules = [
  {
    id: 'public_leads',
    icon: Globe,
    title: '公域流量获客',
    subtitle: '短视频直播全平台获客',
    description: '抖音、快手、小红书等多平台账号管理及内容发布',
    color: '#10B981',
    lightColor: '#ECFDF5',
    features: ['抖音获客', '快手获客', '小红书获客', '地图获客']
  },
  {
    id: 'b2b_leads',
    icon: Building2,
    title: 'B2B精准获客',
    subtitle: '企业信息精准触达',
    description: '基于企业知识库的智能获客与精准触达',
    color: '#10B981',
    lightColor: '#ECFDF5',
    features: ['企业获客', '知识库', '智能匹配', '精准触达']
  },
  {
    id: 'batch_reach',
    icon: Send,
    title: '批量触达',
    subtitle: '高效批量消息推送',
    description: '支持多平台批量消息发送与触达效果分析',
    color: '#10B981',
    lightColor: '#ECFDF5',
    features: ['批量发送', '多平台支持', '效果分析', '定时任务']
  },
  {
    id: 'dm_aggregation',
    icon: MessageCircle,
    title: '私信聚合',
    subtitle: '多平台私信统一管理',
    description: '聚合多平台私信，AI智能回复，提升客服效率',
    color: '#F59E0B',
    lightColor: '#FFFBEB',
    features: ['多平台聚合', 'AI自动回复', '私信管理', '会话分析']
  }
]

// Core Features Data
const coreFeatures = [
  { icon: Zap, title: '全流程自动化', desc: '从内容生产到客户转化，一键搞定' },
  { icon: Shield, title: '安全稳定可靠', desc: '银行级加密，99.99%稳定运行' },
  { icon: Rocket, title: '效率提升10倍', desc: 'AI批量处理，极致降本增效' },
  { icon: Shield, title: '数据驱动决策', desc: '实时数据分析，精准优化策略' }
]

export default function HomePage() {
  const router = useRouter()

  const handleModuleClick = (moduleId: string) => {
    router.push(`/dashboard?module=${moduleId}`)
  }

  const handleLoginClick = () => {
    router.push('/login')
  }

  return (
    <div className="min-h-[100dvh] bg-[#fafaf9]">
      {/* Navigation */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/hui-logo.png" alt="Logo" className="w-10 h-10 object-contain" />
            <span className="text-xl font-bold tracking-tight">汇客</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleLoginClick}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white font-medium hover:opacity-90 transition-opacity magnetic-btn"
            >
              立即体验
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        {/* Background Gradient Orbs */}
        <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-[#667eea]/20 rounded-full blur-[120px]" />
        <div className="absolute top-40 right-1/4 w-[400px] h-[400px] bg-[#764ba2]/20 rounded-full blur-[100px]" />

        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="text-center max-w-4xl mx-auto"
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-gray-200 mb-8">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-gray-600">首个实现公域私域全自动转化的智能体</span>
            </motion.div>

            <motion.h1 variants={fadeInUp} className="text-5xl md:text-7xl font-bold tracking-tighter mb-6">
              <span className="gradient-text">数智汇客</span>
              <br />
              <span className="text-3xl md:text-5xl text-gray-900/80">智能营销生态系统</span>
            </motion.h1>

            <motion.p variants={fadeInUp} className="text-xl text-gray-600 mb-10 max-w-[65ch] mx-auto leading-relaxed">
              用一套多智能体取代传统个人工团队，覆盖推广、获客、引流、转化全流程，
              <br className="hidden md:block" />
              一键自动化，营销全搞定。
            </motion.p>

            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={handleLoginClick}
                className="group w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white font-semibold text-lg hover:shadow-lg hover:shadow-purple-500/25 transition-all magnetic-btn flex items-center justify-center gap-2"
              >
                开始免费试用
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white border border-gray-200 font-semibold text-lg hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                <Play className="w-5 h-5" />
                观看演示
              </button>
            </motion.div>
          </motion.div>

          {/* Hero Visual - Role Collaboration Flow */}
          <motion.div
            variants={scaleIn}
            initial="hidden"
            animate="visible"
            className="mt-20 relative"
          >
            <div className="bento-card p-8 bg-gradient-to-br from-gray-900 to-gray-800 overflow-hidden">
              <div className="flex items-center justify-center gap-8 flex-wrap">
                {coreModules.map((module, index) => (
                  <motion.div
                    key={module.id}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: module.color }}
                    >
                      <module.icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-white font-medium">{module.title}</span>
                    {index < coreModules.length - 1 && (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {coreFeatures.map((feature) => (
              <motion.div
                key={feature.title}
                variants={fadeInUp}
                className="bento-card p-6 text-center hover:border-[#667eea]/20"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#667eea]/10 to-[#764ba2]/10 flex items-center justify-center">
                  <feature.icon className="w-7 h-7 text-[#667eea]" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Four Core Modules Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.span variants={fadeInUp} className="text-[#667eea] font-medium mb-4 block">
              四大核心功能
            </motion.span>
            <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-bold tracking-tighter mb-6">
              精准获客与高效触达
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-xl text-gray-600 max-w-[65ch] mx-auto">
              覆盖公域流量获取、B2B精准获客、批量触达、私信聚合全流程
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {coreModules.map((module) => (
              <motion.div
                key={module.id}
                variants={scaleIn}
                whileHover={{ y: -8, transition: { duration: 0.3 } }}
                onClick={() => handleModuleClick(module.id)}
                className="bento-card p-8 cursor-pointer relative overflow-hidden group"
              >
                {/* Background Accent */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ backgroundColor: module.lightColor }}
                />

                <div className="relative z-10">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
                    style={{ backgroundColor: module.color }}
                  >
                    <module.icon className="w-8 h-8 text-white" />
                  </div>

                  <h3 className="text-2xl font-bold mb-2">{module.title}</h3>
                  <p className="text-sm font-medium mb-4" style={{ color: module.color }}>
                    {module.subtitle}
                  </p>
                  <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                    {module.description}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {module.features.map((feature) => (
                      <span
                        key={feature}
                        className="px-3 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: module.lightColor,
                          color: module.color
                        }}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-sm font-medium" style={{ color: module.color }}>
                    <span>进入工作台</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Target Users Section */}
      <section className="py-24 bg-gradient-to-b from-white to-[#fafaf9]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <motion.h2 variants={fadeInUp} className="text-4xl md:text-5xl font-bold tracking-tighter mb-6">
              适用行业场景
            </motion.h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              { title: '电商行业', desc: '商品视频自动制作发布、买家自动触达转化' },
              { title: '实体门店', desc: '门店视频自动化生产、周边客群自动挖掘引流' },
              { title: '自媒体运营', desc: '内容创作自动化、粉丝互动智能化' },
              { title: '企业营销', desc: '营销活动规模化执行、销售线索自动化获取' }
            ].map((industry) => (
              <motion.div
                key={industry.title}
                variants={fadeInUp}
                className="bento-card p-6"
              >
                <h3 className="font-semibold text-lg mb-2">{industry.title}</h3>
                <p className="text-gray-600 text-sm">{industry.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative rounded-[2.5rem] overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#667eea] to-[#764ba2]" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSA2MCAwIEwgMCAwIDAgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />

            <div className="relative z-10 px-12 py-20 text-center">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                准备好提升营销效率了吗？
              </h2>
              <p className="text-white/80 text-xl mb-10 max-w-[65ch] mx-auto">
                立即开始使用数智汇客，一键自动化，营销全搞定
              </p>
              <button
                onClick={handleLoginClick}
                className="px-10 py-5 rounded-2xl bg-white text-[#667eea] font-semibold text-lg hover:shadow-xl transition-all magnetic-btn inline-flex items-center gap-2"
              >
                立即免费试用
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img src="/hui-logo.png" alt="Logo" className="w-10 h-10 object-contain" />
              <span className="text-lg font-bold tracking-tight">数智汇客</span>
            </div>
            <p className="text-gray-500 text-sm">
              100%自主研发，持续迭代升级
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}