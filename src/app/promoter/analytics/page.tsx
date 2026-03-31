'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Eye,
  ThumbsUp,
  MessageCircle,
  Share2,
  Users,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  Download,
  RefreshCw,
  Lightbulb,
  Video,
  Clock,
  Zap
} from 'lucide-react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  FunnelChart,
  Funnel,
  LabelList
} from 'recharts'

const overviewStats = [
  {
    title: '总曝光量',
    value: '2,847,392',
    change: '+12.5%',
    trend: 'up',
    icon: Eye,
    color: '#3B82F6',
    bgColor: '#EFF6FF'
  },
  {
    title: '总点赞数',
    value: '186,542',
    change: '+8.3%',
    trend: 'up',
    icon: ThumbsUp,
    color: '#10B981',
    bgColor: '#ECFDF5'
  },
  {
    title: '总评论数',
    value: '23,456',
    change: '+15.2%',
    trend: 'up',
    icon: MessageCircle,
    color: '#F59E0B',
    bgColor: '#FFFBEB'
  },
  {
    title: '总分享数',
    value: '45,892',
    change: '+6.8%',
    trend: 'up',
    icon: Share2,
    color: '#8B5CF6',
    bgColor: '#F5F3FF'
  },
  {
    title: '新增粉丝',
    value: '8,234',
    change: '+23.1%',
    trend: 'up',
    icon: Users,
    color: '#EC4899',
    bgColor: '#FDF2F8'
  },
  {
    title: '转化客户',
    value: '1,847',
    change: '-2.3%',
    trend: 'down',
    icon: TrendingUp,
    color: '#06B6D4',
    bgColor: '#ECFEFF'
  }
]

const trendData = [
  { date: '03-24', exposure: 280000, likes: 18000, comments: 2100, shares: 4500 },
  { date: '03-25', exposure: 320000, likes: 22000, comments: 2800, shares: 5200 },
  { date: '03-26', exposure: 290000, likes: 19000, comments: 2400, shares: 4800 },
  { date: '03-27', exposure: 380000, likes: 26000, comments: 3200, shares: 6100 },
  { date: '03-28', exposure: 420000, likes: 32000, comments: 4100, shares: 7800 },
  { date: '03-29', exposure: 510000, likes: 38000, comments: 4800, shares: 9200 },
  { date: '03-30', exposure: 647392, likes: 42542, comments: 6056, shares: 12292 }
]

const platformData = [
  { name: '抖音', exposure: 1245000, likes: 82000, comments: 12000, shares: 18000, color: '#3B82F6' },
  { name: '快手', exposure: 680000, likes: 45000, comments: 5800, shares: 12000, color: '#10B981' },
  { name: '小红书', exposure: 520000, likes: 38000, comments: 4200, shares: 9800, color: '#F43F5E' },
  { name: '视频号', exposure: 382392, likes: 21542, comments: 1456, shares: 6092, color: '#06B6D4' }
]

const funnelData = [
  { name: '曝光', value: 2847392, fill: '#3B82F6' },
  { name: '点击', value: 568000, fill: '#60A5FA' },
  { name: '咨询', value: 85600, fill: '#818CF8' },
  { name: '意向', value: 28400, fill: '#A78BFA' },
  { name: '成交', value: 8472, fill: '#C4B5FD' }
]

const contentPerformance = [
  {
    id: 1,
    title: '新品上市宣传片',
    platform: 'douyin',
    exposure: 458000,
    likes: 32000,
    comments: 2100,
    shares: 4500,
    ctr: 8.5,
    status: 'top'
  },
  {
    id: 2,
    title: '618促销活动',
    platform: 'kuaishou',
    exposure: 286000,
    likes: 18000,
    comments: 1200,
    shares: 2800,
    ctr: 6.2,
    status: 'top'
  },
  {
    id: 3,
    title: '产品使用教程',
    platform: 'xiaohongshu',
    exposure: 198000,
    likes: 15000,
    comments: 980,
    shares: 2100,
    ctr: 7.8,
    status: 'normal'
  },
  {
    id: 4,
    title: '品牌故事短片',
    platform: 'douyin',
    exposure: 156000,
    likes: 12000,
    comments: 780,
    shares: 1600,
    ctr: 5.4,
    status: 'normal'
  },
  {
    id: 5,
    title: '用户体验分享',
    platform: 'weixinsp',
    exposure: 98000,
    likes: 8500,
    comments: 520,
    shares: 1200,
    ctr: 4.8,
    status: 'normal'
  }
]

const optimizationTips = [
  {
    type: 'timing',
    title: '发布时间优化',
    description: '分析显示，周末18:00-20:00发布的内容平均互动率高出23%',
    icon: Clock,
    color: '#3B82F6'
  },
  {
    type: 'content',
    title: '内容类型建议',
    description: '近30天产品展示类视频完播率达68%，建议增加此类内容比例',
    icon: Video,
    color: '#10B981'
  },
  {
    type: 'hashtag',
    title: '标签优化',
    description: '#新品上市 #限时优惠 等标签使用后曝光提升效果明显',
    icon: Zap,
    color: '#F59E0B'
  }
]

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState('7d')
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)

  const platformIcons: Record<string, string> = {
    douyin: '🎵',
    kuaishou: '📺',
    xiaohongshu: '📕',
    weixinsp: '🎞️'
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-8 max-w-[1400px] mx-auto"
    >
      {/* Header */}
      <motion.div variants={item} className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">投放分析</h1>
          <p className="text-gray-500 mt-1">全面分析内容推广效果</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
          >
            <option value="7d">近7天</option>
            <option value="30d">近30天</option>
            <option value="90d">近90天</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </motion.div>

      {/* Overview Stats */}
      <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {overviewStats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.title} className="bg-white rounded-2xl p-5 border border-gray-100">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: stat.bgColor }}
              >
                <Icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
              <div className="flex items-center gap-1 mt-1">
                {stat.trend === 'up' ? (
                  <ArrowUpRight className="w-4 h-4 text-green-500" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 text-red-500" />
                )}
                <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                  {stat.change}
                </span>
              </div>
              <div className="text-sm text-gray-500 mt-1">{stat.title}</div>
            </div>
          )
        })}
      </motion.div>

      {/* Charts Row 1 */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Exposure Trend */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">数据趋势</h2>
            <div className="flex items-center gap-4">
              {['曝光', '点赞', '评论', '分享'].map((metric) => (
                <label key={metric} className="flex items-center gap-1.5 text-xs">
                  <input type="checkbox" defaultChecked className="rounded border-gray-300" />
                  <span className="text-gray-600">{metric}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorExposure" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                />
                <Area type="monotone" dataKey="exposure" stroke="#3B82F6" strokeWidth={2} fill="url(#colorExposure)" />
                <Area type="monotone" dataKey="likes" stroke="#10B981" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Funnel Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-lg font-semibold mb-6">转化漏斗</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                />
                <Funnel
                  data={funnelData}
                  dataKey="value"
                  isAnimationActive
                >
                  <LabelList
                    position="right"
                    fill="#6b7280"
                    stroke="none"
                    dataKey="name"
                    formatter={(val: string, entry: any, index: number) => {
                      const percentages = ['100%', '19.9%', '3.0%', '1.0%', '0.3%']
                      return `${val} ${percentages[index]}`
                    }}
                  />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      {/* Charts Row 2 */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Platform Distribution */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="text-lg font-semibold mb-6">平台数据对比</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} width={60} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                />
                <Bar dataKey="exposure" fill="#3B82F6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-4">
            {platformData.map((platform) => (
              <div key={platform.name} className="text-center">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: platform.color }} />
                  <span className="text-sm font-medium">{platform.name}</span>
                </div>
                <p className="text-xs text-gray-500">{(platform.exposure / 10000).toFixed(1)}w</p>
              </div>
            ))}
          </div>
        </div>

        {/* Optimization Tips */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">优化建议</h2>
            <Lightbulb className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="space-y-4">
            {optimizationTips.map((tip, index) => {
              const Icon = tip.icon
              return (
                <div key={index} className="flex gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${tip.color}15` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: tip.color }} />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">{tip.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{tip.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* Content Performance Table */}
      <motion.div variants={item} className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold">内容效果排行</h2>
          <div className="flex items-center gap-2">
            {['全部', '抖音', '快手', '小红书', '视频号'].map((platform) => (
              <button
                key={platform}
                onClick={() => setSelectedPlatform(platform === '全部' ? null : platform)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  (platform === '全部' && !selectedPlatform) || selectedPlatform === platform
                    ? 'bg-[#3B82F6] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {platform}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">内容</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">平台</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">曝光</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">点赞</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">评论</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">分享</th>
                <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">点击率</th>
              </tr>
            </thead>
            <tbody>
              {contentPerformance.map((content) => (
                <tr key={content.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-10 bg-gradient-to-br from-gray-100 to-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Video className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{content.title}</span>
                        {content.status === 'top' && (
                          <span className="text-xs px-1.5 py-0.5 bg-yellow-50 text-yellow-600 rounded">热门</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-lg">{platformIcons[content.platform]}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="text-sm font-medium">{(content.exposure / 10000).toFixed(1)}w</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="text-sm text-gray-600">{(content.likes / 10000).toFixed(1)}w</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="text-sm text-gray-600">{content.comments}</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="text-sm text-gray-600">{(content.shares / 10000).toFixed(1)}w</span>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="text-sm font-medium text-[#3B82F6]">{content.ctr}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  )
}
