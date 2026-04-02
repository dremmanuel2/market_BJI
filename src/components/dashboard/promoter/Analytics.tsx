'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Eye,
  ThumbsUp,
  MessageCircle,
  Share2,
  TrendingUp,
  TrendingDown,
  Filter,
  Download,
  Sparkles,
  Play,
  Calendar,
  BarChart3,
  LineChart as LineChartIcon,
  PieChart as PieChartIcon,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  Clock,
  MoreHorizontal,
  Star,
  Disc,
  Tv,
  BookOpen,
  Film
} from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend
} from 'recharts'

const platforms = [
  { id: 'douyin', name: '抖音', icon: Disc, color: '#FE2C55' },
  { id: 'kuaishou', name: '快手', icon: Tv, color: '#10B981' },
  { id: 'xiaohongshu', name: '小红书', icon: BookOpen, color: '#F43F5E' },
  { id: 'weixinsp', name: '视频号', icon: Film, color: '#06B6D4' }
]

const timeRanges = ['今日', '近7天', '近30天', '本季度']

const overviewStats = [
  { label: '总曝光量', value: '2,847,392', change: '+12.5%', trend: 'up', icon: Eye, color: '#3B82F6' },
  { label: '总点赞数', value: '456,782', change: '+8.3%', trend: 'up', icon: ThumbsUp, color: '#EF4444' },
  { label: '总评论数', value: '89,234', change: '+15.7%', trend: 'up', icon: MessageCircle, color: '#F59E0B' },
  { label: '总转发数', value: '34,567', change: '-2.1%', trend: 'down', icon: Share2, color: '#8B5CF6' }
]

const exposureTrend = [
  { date: '03-24', douyin: 420000, kuaishou: 280000, xiaohongshu: 180000, weixinsp: 120000 },
  { date: '03-25', douyin: 450000, kuaishou: 310000, xiaohongshu: 210000, weixinsp: 140000 },
  { date: '03-26', douyin: 480000, kuaishou: 290000, xiaohongshu: 190000, weixinsp: 130000 },
  { date: '03-27', douyin: 510000, kuaishou: 340000, xiaohongshu: 230000, weixinsp: 150000 },
  { date: '03-28', douyin: 540000, kuaishou: 360000, xiaohongshu: 250000, weixinsp: 160000 },
  { date: '03-29', douyin: 580000, kuaishou: 380000, xiaohongshu: 270000, weixinsp: 180000 },
  { date: '03-30', douyin: 620000, kuaishou: 400000, xiaohongshu: 290000, weixinsp: 200000 }
]

const platformDistribution = [
  { name: '抖音', value: 45, color: '#FE2C55' },
  { name: '快手', value: 28, color: '#10B981' },
  { name: '小红书', value: 17, color: '#F43F5E' },
  { name: '视频号', value: 10, color: '#06B6D4' }
]

const contentPerformance = [
  { id: 1, title: '新品上市宣传片', platform: 'douyin', views: 125000, likes: 8500, comments: 456, shares: 234, ctr: 6.8, status: 'good' },
  { id: 2, title: '产品使用教程第一期', platform: 'douyin', views: 83000, likes: 5200, comments: 234, shares: 123, ctr: 6.2, status: 'good' },
  { id: 3, title: '618促销活动视频', platform: 'kuaishou', views: 45000, likes: 3200, comments: 189, shares: 98, ctr: 7.1, status: 'excellent' },
  { id: 4, title: '品牌故事短片', platform: 'xiaohongshu', views: 28000, likes: 2100, comments: 156, shares: 67, ctr: 7.5, status: 'excellent' },
  { id: 5, title: '周末促销活动', platform: 'weixinsp', views: 15000, likes: 890, comments: 45, shares: 23, ctr: 5.9, status: 'normal' },
  { id: 6, title: '用户真实反馈集锦', platform: 'douyin', views: 67000, likes: 4300, comments: 278, shares: 145, ctr: 6.4, status: 'good' }
]

const engagementRateData = [
  { type: '产品测评', rate: 7.2, count: 45 },
  { type: '教程分享', rate: 5.8, count: 32 },
  { type: '好物推荐', rate: 8.1, count: 28 },
  { type: '日常Vlog', rate: 4.5, count: 18 },
  { type: '品牌故事', rate: 6.3, count: 12 }
]

const optimizationSuggestions = [
  {
    type: 'opportunity',
    icon: Sparkles,
    title: '爆款潜力赛道',
    desc: '"产品测评"类内容互动率最高(7.2%)，建议增加该类型内容产出，当前产出量低于竞品均值',
    platform: '抖音',
    priority: 'high'
  },
  {
    type: 'warning',
    icon: TrendingDown,
    title: '发布频率下降',
    desc: '视频号发布频率较上周下降30%，可能影响算法推荐，建议保持稳定更新',
    platform: '视频号',
    priority: 'medium'
  },
  {
    type: 'success',
    icon: ArrowUpRight,
    title: '高效时段验证',
    desc: '18:00-21:00发布的视频平均播放量高于其他时段23%，建议持续在该时段发布',
    platform: '全部',
    priority: 'high'
  },
  {
    type: 'info',
    icon: Star,
    title: '爆款内容规律',
    desc: '带有产品对比的内容互动率比普通内容高41%，建议增加对比类选题',
    platform: '快手',
    priority: 'low'
  }
]

const heatmapData = [
  { hour: '00', value: 5 }, { hour: '01', value: 2 }, { hour: '02', value: 1 }, { hour: '03', value: 1 },
  { hour: '04', value: 2 }, { hour: '05', value: 3 }, { hour: '06', value: 8 }, { hour: '07', value: 15 },
  { hour: '08', value: 25 }, { hour: '09', value: 35 }, { hour: '10', value: 42 }, { hour: '11', value: 48 },
  { hour: '12', value: 52 }, { hour: '13', value: 45 }, { hour: '14', value: 38 }, { hour: '15', value: 42 },
  { hour: '16', value: 48 }, { hour: '17', value: 55 }, { hour: '18', value: 72 }, { hour: '19', value: 85 },
  { hour: '20', value: 92 }, { hour: '21', value: 88 }, { hour: '22', value: 65 }, { hour: '23', value: 35 }
]

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function Analytics() {
  const [selectedRange, setSelectedRange] = useState('近7天')
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)

  const getPlatformInfo = (platformId: string) => platforms.find(p => p.id === platformId)

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'excellent':
        return { label: '优秀', bg: 'bg-green-50', text: 'text-green-600', icon: Star }
      case 'good':
        return { label: '良好', bg: 'bg-blue-50', text: 'text-blue-600', icon: ThumbsUp }
      default:
        return { label: '一般', bg: 'bg-gray-50', text: 'text-gray-600', icon: Eye }
    }
  }

  return (
    <motion.div variants={item} initial="hidden" animate="show" className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* <div>
          <h2 className="text-lg font-semibold">投放分析</h2>
          <p className="text-sm text-gray-500 mt-1">全面追踪内容表现，优化投放策略</p>
        </div> */}
        <div className="flex items-center gap-3">
          {/* Time Range Selector */}
          <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl">
            {timeRanges.map((range) => (
              <button
                key={range}
                onClick={() => setSelectedRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  selectedRange === range
                    ? 'bg-white shadow-sm text-gray-900'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewStats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-2xl p-5 border border-gray-100"
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${stat.color}15` }}
                >
                  <Icon className="w-5 h-5" style={{ color: stat.color }} />
                </div>
                <div className={`flex items-center gap-1 text-xs font-medium ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-500'
                }`}>
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className="w-3 h-3" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3" />
                  )}
                  {stat.change}
                </div>
              </div>
              <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
              <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
            </motion.div>
          )
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Exposure Trend Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold">曝光趋势</h3>
            <div className="flex items-center gap-4 text-xs">
              {platforms.map((p) => (
                <div key={p.id} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
                  <span>{p.name}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={exposureTrend}>
                <defs>
                  {platforms.map((p) => (
                    <linearGradient key={p.id} id={`gradient-${p.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={p.color} stopOpacity={0.2} />
                      <stop offset="95%" stopColor={p.color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                />
                <Legend />
                {platforms.map((p) => (
                  <Area
                    key={p.id}
                    type="monotone"
                    dataKey={p.id}
                    stroke={p.color}
                    strokeWidth={2}
                    fill={`url(#gradient-${p.id})`}
                  />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Distribution */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-base font-semibold mb-6">平台分布</h3>
          <div className="h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={platformDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {platformDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {platformDistribution.map((p) => (
              <div key={p.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="text-sm text-gray-600">{p.name}</span>
                </div>
                <span className="text-sm font-medium">{p.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content Performance Table */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-semibold">内容效果分析</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSelectedPlatform(null)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                !selectedPlatform ? 'bg-[#3B82F6] text-white' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              全部
            </button>
            {platforms.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPlatform(p.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                  selectedPlatform === p.id ? 'bg-[#3B82F6] text-white' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {(() => { const Icon = p.icon; return <Icon className="w-4 h-4" />; })()}
                {p.name}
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
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">播放量</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">点赞</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">评论</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">转发</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">点击率</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
              </tr>
            </thead>
            <tbody>
              {contentPerformance
                .filter(c => !selectedPlatform || c.platform === selectedPlatform)
                .map((content) => {
                const platform = getPlatformInfo(content.platform)
                const status = getStatusBadge(content.status)
                const StatusIcon = status.icon
                return (
                  <tr key={content.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
                          <Play className="w-4 h-4 text-gray-400" />
                        </div>
                        <span className="text-sm font-medium">{content.title}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        {platform?.icon && (() => { const Icon = platform.icon; return <Icon className="w-4 h-4" />; })()}
                        <span className="text-sm text-gray-600">{platform?.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">{(content.views / 1000).toFixed(1)}w</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">{(content.likes / 1000).toFixed(1)}k</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">{content.comments}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <Share2 className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">{content.shares}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-sm font-medium text-[#3B82F6]">{content.ctr}%</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${status.bg} ${status.text}`}>
                        <StatusIcon className="w-3 h-3" />
                        {status.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement Rate by Content Type */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-base font-semibold mb-6">内容类型互动率对比</h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engagementRateData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#6b7280' }} unit="%" />
                <YAxis dataKey="type" type="category" tick={{ fontSize: 12, fill: '#6b7280' }} width={70} />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
                  formatter={(value: any) => [`${value}%`, '互动率']}
                />
                <Bar dataKey="rate" fill="#3B82F6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Posting Time Heatmap */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold">最佳发布时间分布</h3>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <span>发布数量/小时</span>
            </div>
          </div>
          <div className="grid grid-cols-12 gap-1">
            {heatmapData.map((h) => (
              <div
                key={h.hour}
                className="aspect-square rounded-sm flex items-center justify-center text-[8px] text-gray-500 relative group"
                style={{
                  backgroundColor: `rgba(59, 130, 246, ${h.value / 100})`
                }}
                title={`${h.hour}:00 - ${parseInt(h.hour) + 1}:00: ${h.value}条`}
              >
                {parseInt(h.hour) % 4 === 0 ? h.hour : ''}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {h.hour}:00 - {String(parseInt(h.hour) + 1).padStart(2, '0')}:00: {h.value}条
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
            <span>0点</span>
            <span>6点</span>
            <span>12点</span>
            <span>18点</span>
            <span>24点</span>
          </div>
          <div className="flex items-center justify-end gap-2 mt-2">
            <span className="text-xs text-gray-500">发布量:</span>
            <div className="w-24 h-2 rounded-full bg-gradient-to-r from-blue-100 to-blue-500" />
          </div>
        </div>
      </div>

      {/* Optimization Suggestions */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-semibold">AI优化建议</h3>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Sparkles className="w-4 h-4 text-[#F59E0B]" />
            <span>基于数据分析的智能推荐</span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {optimizationSuggestions.map((s, i) => {
            const colors = s.priority === 'high'
              ? { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-600', label: '高优' }
              : s.priority === 'medium'
              ? { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-600', label: '中优' }
              : { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600', label: '低优' }
            const Icon = s.icon
            return (
              <div key={i} className={`rounded-xl p-4 border ${colors.border}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${colors.text}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-sm">{s.title}</h4>
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${colors.bg} ${colors.text}`}>
                        {colors.label}
                      </span>
                      <span className="text-xs text-gray-400">·</span>
                      <span className="text-xs text-gray-500">{s.platform}</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}