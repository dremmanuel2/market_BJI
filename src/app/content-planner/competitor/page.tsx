'use client'

import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Plus,
  TrendingUp,
  Eye,
  ThumbsUp,
  MessageCircle,
  Share2,
  Users,
  Flag,
  Sparkles,
  MoreHorizontal,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  TrendingDown
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend
} from 'recharts'
import Sidebar from '@/components/content-planner/Sidebar'

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
}

// Mock Data
const competitors = [
  {
    id: 1,
    name: '美妆达人小雅',
    avatar: '👩‍🦰',
    platform: '抖音',
    followers: '328.5万',
    followerNum: 3285000,
    weeklyContent: 12,
    avgViews: '45.2万',
    engagementRate: '5.8%',
    trend: 'up',
    trendValue: '+12%',
    lastUpdate: '2小时前'
  },
  {
    id: 2,
    name: '时尚潮生活',
    avatar: '👗',
    platform: '小红书',
    followers: '156.8万',
    followerNum: 1568000,
    weeklyContent: 18,
    avgViews: '8.6万',
    engagementRate: '7.2%',
    trend: 'up',
    trendValue: '+8%',
    lastUpdate: '30分钟前'
  },
  {
    id: 3,
    name: '护肤笔记官方',
    avatar: '💄',
    platform: '抖音',
    followers: '89.3万',
    followerNum: 893000,
    weeklyContent: 8,
    avgViews: '12.5万',
    engagementRate: '4.3%',
    trend: 'down',
    trendValue: '-3%',
    lastUpdate: '1小时前'
  },
  {
    id: 4,
    name: '成分党测评',
    avatar: '🔬',
    platform: 'B站',
    followers: '45.6万',
    followerNum: 456000,
    weeklyContent: 5,
    avgViews: '3.2万',
    engagementRate: '9.1%',
    trend: 'up',
    trendValue: '+15%',
    lastUpdate: '3小时前'
  }
]

const contentTypeData = [
  { type: '产品测评', competitor: 35, industry: 28 },
  { type: '教程分享', competitor: 25, industry: 32 },
  { type: '好物推荐', competitor: 20, industry: 18 },
  { type: '日常Vlog', competitor: 12, industry: 15 },
  { type: '直播带货', competitor: 8, industry: 7 }
]

const engagementTrend = [
  { week: '第1周', competitor: 4.2, industry: 3.8 },
  { week: '第2周', competitor: 4.5, industry: 3.9 },
  { week: '第3周', competitor: 4.8, industry: 4.1 },
  { week: '第4周', competitor: 5.2, industry: 4.0 },
  { week: '第5周', competitor: 5.5, industry: 4.2 },
  { week: '第6周', competitor: 5.8, industry: 4.3 }
]

const contentFrequency = [
  { day: '周一', posts: 2.5 },
  { day: '周二', posts: 3.2 },
  { day: '周三', posts: 2.8 },
  { day: '周四', posts: 3.5 },
  { day: '周五', posts: 4.2 },
  { day: '周六', posts: 5.1 },
  { day: '周日', posts: 4.8 }
]

const topicDistribution = [
  { name: '产品功效', value: 40, color: '#FF6B00' },
  { name: '成分分析', value: 25, color: '#FF8C00' },
  { name: '使用技巧', value: 20, color: '#FFB347' },
  { name: '品牌故事', value: 10, color: '#FFD700' },
  { name: '其他', value: 5, color: '#FFE4B5' }
]

const performanceRadar = [
  { metric: '内容质量', competitor: 85, industry: 78 },
  { metric: '更新频率', competitor: 72, industry: 88 },
  { metric: '互动率', competitor: 68, industry: 65 },
  { metric: '粉丝增长', competitor: 90, industry: 75 },
  { metric: '爆款率', competitor: 65, industry: 70 },
  { metric: '种草能力', competitor: 88, industry: 82 }
]

const diffSuggestions = [
  {
    type: 'opportunity',
    icon: Sparkles,
    title: '内容差异化机会',
    desc: '竞品在"成分分析"领域布局较少，建议强化专业成分党人设，填补市场空白',
    priority: 'high'
  },
  {
    type: 'warning',
    icon: AlertTriangle,
    title: '发布频率预警',
    desc: '主要竞品周五-周日发布频率最高(均值4.7条)，建议错峰发布或加大周末投入',
    priority: 'medium'
  },
  {
    type: 'success',
    icon: CheckCircle2,
    title: '差异化优势',
    desc: '您的粉丝增长率高于行业均值20%，内容种草能力强，建议保持现有风格并扩大优势',
    priority: 'high'
  },
  {
    type: 'info',
    icon: TrendingUp,
    title: '爆款潜力赛道',
    desc: '"产品测评"类型在行业中占比最高(32%)，竞争激烈但市场最大，可考虑细分切入',
    priority: 'low'
  }
]

const COLORS = ['#FF6B00', '#FF8C00', '#FFB347', '#FFD700', '#FFE4B5']

// Stats Card Component
function StatsCard({ title, value, change, icon: Icon, trend }: {
  title: string
  value: string
  change: string
  icon: any
  trend: 'up' | 'down'
}) {
  return (
    <motion.div
      variants={fadeInUp}
      className="bento-card p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: '#FFF7ED' }}
        >
          <Icon className="w-5 h-5" style={{ color: '#FF6B00' }} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
          {trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {change}
        </div>
      </div>
      <p className="text-xs text-gray-500 mb-1">{title}</p>
      <p className="text-xl font-bold tracking-tight">{value}</p>
    </motion.div>
  )
}

// Competitor Row Component
function CompetitorRow({ competitor, onSelect }: { competitor: any, onSelect: () => void }) {
  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer"
      onClick={onSelect}
    >
      <td className="py-3 px-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-base">
            {competitor.avatar}
          </div>
          <div>
            <p className="font-medium text-sm">{competitor.name}</p>
            <p className="text-xs text-gray-500">{competitor.platform}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-3">
        <div className="flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-medium text-sm">{competitor.followers}</span>
        </div>
      </td>
      <td className="py-3 px-3">
        <span className="text-gray-600 text-sm">{competitor.weeklyContent}条/周</span>
      </td>
      <td className="py-3 px-3">
        <div className="flex items-center gap-1">
          <Eye className="w-3.5 h-3.5 text-gray-400" />
          <span className="font-medium text-sm">{competitor.avgViews}</span>
        </div>
      </td>
      <td className="py-3 px-3">
        <span className="font-medium text-[#FF6B00] text-sm">{competitor.engagementRate}</span>
      </td>
      <td className="py-3 px-3">
        <div className={`flex items-center gap-1 ${competitor.trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
          {competitor.trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
          <span className="text-xs font-medium">{competitor.trendValue}</span>
        </div>
      </td>
      <td className="py-3 px-3">
        <span className="text-xs text-gray-400">{competitor.lastUpdate}</span>
      </td>
      <td className="py-3 px-3">
        <button className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
          <MoreHorizontal className="w-4 h-4 text-gray-400" />
        </button>
      </td>
    </motion.tr>
  )
}

// Suggestion Card Component
function SuggestionCard({ suggestion }: { suggestion: any }) {
  const Icon = suggestion.icon
  const priorityColors = {
    high: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', label: '高优' },
    medium: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-600', label: '中优' },
    low: { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', label: '低优' }
  }
  const colors = priorityColors[suggestion.priority as keyof typeof priorityColors]

  return (
    <motion.div
      variants={fadeInUp}
      className={`bento-card p-4 border-l-4 ${colors.border}`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-9 h-9 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-4 h-4 ${colors.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-sm">{suggestion.title}</h4>
            <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${colors.bg} ${colors.text}`}>
              {colors.label}
            </span>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">{suggestion.desc}</p>
        </div>
      </div>
    </motion.div>
  )
}

export default function CompetitorAnalysisPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [, setSelectedCompetitor] = useState<number | null>(null)
  const [activeSection, setActiveSection] = useState('overview')

  // Refs for scroll navigation
  const statsRef = useRef<HTMLDivElement>(null)
  const contentAnalysisRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const compareRef = useRef<HTMLDivElement>(null)
  const competitorListRef = useRef<HTMLDivElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  const filteredCompetitors = competitors.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const sections = [
    { id: 'overview', label: '总览分析' },
    { id: 'content', label: '内容分析' },
    { id: 'compare', label: '效果对比' },
    { id: 'monitor', label: '竞品监控' },
    { id: 'suggestions', label: '策略建议' }
  ]

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId)
    const refs: Record<string, React.RefObject<HTMLDivElement | null>> = {
      overview: statsRef,
      content: contentAnalysisRef,
      compare: contentAnalysisRef,
      monitor: competitorListRef,
      suggestions: suggestionsRef
    }

    const targetRef = refs[sectionId]
    if (targetRef?.current) {
      targetRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="flex min-h-[100dvh] bg-[#fafaf9]">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-40 bg-[#fafaf9]/95 backdrop-blur-lg border-b border-gray-100"
        >
          <div className="px-8 py-4 flex items-center justify-between gap-6">
            <div className="flex-1">
              <h1 className="text-xl font-bold tracking-tight">竞品分析</h1>
              <p className="text-xs text-gray-500 mt-0.5">追踪分析竞争对手内容策略，提供差异化建议</p>
            </div>

            {/* Quick Actions - Top Right */}
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFF7ED] text-[#FF6B00] text-xs font-medium hover:bg-[#FFE4CC] transition-colors">
                <Sparkles className="w-3.5 h-3.5" />
                生成报告
              </button>
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-medium hover:bg-gray-200 transition-colors">
                <TrendingUp className="w-3.5 h-3.5" />
                导出数据
              </button>
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 text-gray-700 text-xs font-medium hover:bg-gray-200 transition-colors">
                <MessageCircle className="w-3.5 h-3.5" />
                AI建议
              </button>
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 text-xs font-medium hover:bg-gray-50 transition-colors">
                <RefreshCw className="w-3.5 h-3.5" />
                刷新
              </button>
              <button className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF6B00] text-white text-xs font-medium hover:bg-[#E56100] transition-colors">
                <Plus className="w-3.5 h-3.5" />
                添加竞品
              </button>
            </div>
          </div>

          {/* Horizontal Navigation Tabs */}
          <div className="px-8 flex gap-1 overflow-x-auto">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`px-4 py-2.5 text-xs font-medium transition-all relative whitespace-nowrap ${
                  activeSection === section.id
                    ? 'text-[#FF6B00]'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {section.label}
                {activeSection === section.id && (
                  <motion.div
                    layoutId="activeNavCompetitor"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FF6B00]"
                  />
                )}
              </button>
            ))}
          </div>
        </motion.header>

        <div className="p-6 space-y-6">
          {/* Stats Cards */}
          <motion.div
            ref={statsRef}
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-4 gap-4"
            id="overview-section"
          >
            <StatsCard
              title="监控竞品数"
              value="4个"
              change="+2"
              icon={Flag}
              trend="up"
            />
            <StatsCard
              title="总粉丝量"
              value="620.2万"
              change="+5.2%"
              icon={Users}
              trend="up"
            />
            <StatsCard
              title="平均互动率"
              value="6.6%"
              change="+0.8%"
              icon={ThumbsUp}
              trend="up"
            />
            <StatsCard
              title="内容更新频率"
              value="43条/周"
              change="-3条"
              icon={Share2}
              trend="down"
            />
          </motion.div>

          {/* Competitor List + Radar Chart Row */}
          <div className="grid grid-cols-5 gap-4" ref={contentAnalysisRef}>
            {/* Left Column - Competitor List (3/5 width) */}
            <motion.div
              ref={competitorListRef}
              variants={fadeInUp}
              className="col-span-3 bento-card p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold">竞品监控列表</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="搜索竞品..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-1.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00] w-44"
                  />
                </div>
              </div>

              <div className="space-y-2">
                {filteredCompetitors.map((competitor) => (
                  <motion.div
                    key={competitor.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50/50 transition-colors cursor-pointer border border-gray-50 hover:border-gray-100"
                    onClick={() => setSelectedCompetitor(competitor.id)}
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FF6B00] to-[#FF8C00] flex items-center justify-center text-base flex-shrink-0">
                      {competitor.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-medium text-sm truncate">{competitor.name}</p>
                        <span className="text-xs text-gray-400">{competitor.platform}</span>
                      </div>
                      <div className="flex items-center gap-3 mt-0.5">
                        <span className="text-xs text-gray-500">{competitor.followers}粉丝</span>
                        <span className="text-xs text-gray-400">|</span>
                        <span className="text-xs text-gray-500">{competitor.weeklyContent}条/周</span>
                        <span className="text-xs text-gray-400">|</span>
                        <span className="text-xs text-[#FF6B00] font-medium">{competitor.engagementRate}</span>
                      </div>
                    </div>
                    <div className={`flex items-center gap-0.5 ${competitor.trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
                      {competitor.trend === 'up' ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      <span className="text-xs font-medium">{competitor.trendValue}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Right Column - Performance Radar (2/5 width) */}
            <motion.div
              variants={fadeInUp}
              className="col-span-2 bento-card p-5"
            >
              <h3 className="text-base font-bold mb-4">多维度能力雷达图</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={performanceRadar}>
                    <PolarGrid stroke="#e5e5e5" />
                    <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#6b7280' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#9ca3af' }} />
                    <Radar
                      name="您的表现"
                      dataKey="competitor"
                      stroke="#FF6B00"
                      fill="#FF6B00"
                      fillOpacity={0.25}
                    />
                    <Radar
                      name="行业水平"
                      dataKey="industry"
                      stroke="#d97757"
                      fill="#d97757"
                      fillOpacity={0.1}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          {/* Content Analysis Charts Row */}
          <div className="grid grid-cols-3 gap-4">
            {/* Left - Content Type Analysis */}
            <motion.div
              variants={fadeInUp}
              className="col-span-2 bento-card p-5"
            >
              <h3 className="text-base font-bold mb-4">内容类型分布对比</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={contentTypeData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#6b7280' }} />
                    <YAxis dataKey="type" type="category" tick={{ fontSize: 11, fill: '#6b7280' }} width={70} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: 'none',
                        boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="competitor" name="竞品均值" fill="#FF6B00" radius={[0, 4, 4, 0]} />
                    <Bar dataKey="industry" name="行业均值" fill="#FFD700" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Right - Topic & Frequency */}
            <div className="space-y-4">
              {/* Topic Distribution */}
              <motion.div
                variants={fadeInUp}
                className="bento-card p-5"
              >
                <h3 className="text-base font-bold mb-3">热门话题分布</h3>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={topicDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={65}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {topicDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '10px',
                          border: 'none',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
                        }}
                        formatter={(value: any) => [`${value}%`, '']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mt-2">
                  {topicDistribution.map((topic, index) => (
                    <div key={topic.name} className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded" style={{ backgroundColor: COLORS[index] }} />
                      <span className="text-xs text-gray-600 truncate">{topic.name}</span>
                      <span className="text-xs font-medium ml-auto">{topic.value}%</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Content Frequency */}
              <motion.div
                variants={fadeInUp}
                className="bento-card p-5"
              >
                <h3 className="text-base font-bold mb-3">竞品发布时段</h3>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={contentFrequency}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                      <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '10px',
                          border: 'none',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
                        }}
                      />
                      <Bar dataKey="posts" name="发布数" fill="#FF6B00" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Engagement Trend - Full Width */}
          <motion.div
            variants={fadeInUp}
            className="bento-card p-5"
          >
            <h3 className="text-base font-bold mb-4">互动率趋势对比</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#6b7280' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: 'none',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
                    }}
                    formatter={(value: any) => [`${value}%`, '']}
                  />
                  <Line
                    type="monotone"
                    dataKey="competitor"
                    name="竞品均值"
                    stroke="#FF6B00"
                    strokeWidth={2.5}
                    dot={{ fill: '#FF6B00', strokeWidth: 2, r: 3 }}
                    activeDot={{ r: 5, strokeWidth: 2 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="industry"
                    name="行业均值"
                    stroke="#d97757"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ fill: '#d97757', strokeWidth: 2, r: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Differentiation Suggestions */}
          <motion.div
            ref={suggestionsRef}
            variants={fadeInUp}
          >
            <h3 className="text-base font-bold mb-3">差异化策略建议</h3>
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-3"
            >
              {diffSuggestions.map((suggestion, index) => (
                <SuggestionCard key={index} suggestion={suggestion} />
              ))}
            </motion.div>
          </motion.div>
        </div>
      </main>
    </div>
  )
}
