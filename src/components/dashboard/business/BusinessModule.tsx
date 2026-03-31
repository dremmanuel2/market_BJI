'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Video, Radio, BarChart3, Users, Target, MessageSquare,
  Search, Filter, Download, RefreshCw, Send, Eye, ThumbsUp,
  MessageCircle, UserPlus, MoreHorizontal, Play, Pause,
  CheckCircle2, Clock, AlertCircle, TrendingUp, Plus,
  ChevronRight, User, UsersRound, Globe, Building2, Database,
  Tag, SendHorizontal, FileText, MapPin, Phone, Mail,
  Copy, EyeOff, PlayCircle, ExternalLink, Clock3
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, FunnelChart, Funnel,
  LabelList
} from 'recharts'

// ============= Types =============
type AcquisitionTab = 'short-video' | 'live' | 'overview'

interface Customer {
  id: number
  name: string
  platform: string
  source: string
  intention: '高意向' | '中意向' | '低意向'
  tags: string[]
  time: string
  avatar: string
  phone?: string
  status: '待联系' | '已联系' | '意向客户' | '已成交'
}

interface LiveRoom {
  id: number
  streamer: string
  platform: string
  audience: number
  comments: number
  intentionUsers: number
  status: '进行中' | '已结束'
  coverUrl?: string
}

interface TaskRecord {
  id: number
  name: string
  platform: string
  keyword: string
  comments: number
  intentUsers: number
  status: '采集中' | '已完成' | '已暂停'
  efficiency: string
  createdAt: string
}

// ============= Mock Data =============
const trendData = [
  { date: '周一', 获客数: 120, 曝光数: 4500, 咨询数: 89, 转化数: 12 },
  { date: '周二', 获客数: 148, 曝光数: 5200, 咨询数: 102, 转化数: 15 },
  { date: '周三', 获客数: 135, 曝光数: 4800, 咨询数: 95, 转化数: 11 },
  { date: '周四', 获客数: 178, 曝光数: 6100, 咨询数: 128, 转化数: 18 },
  { date: '周五', 获客数: 189, 曝光数: 6800, 咨询数: 142, 转化数: 21 },
  { date: '周六', 获客数: 210, 曝光数: 7500, 咨询数: 156, 转化数: 24 },
  { date: '周日', 获客数: 195, 曝光数: 7200, 咨询数: 148, 转化数: 22 },
]

const sourceDistribution = [
  { name: '短视频评论', value: 42, color: '#10B981' },
  { name: '直播间弹幕', value: 28, color: '#3B82F6' },
  { name: '关注同行动态', value: 18, color: '#8B5CF6' },
  { name: '关键词搜索', value: 12, color: '#F59E0B' },
]

const funnelData = [
  { stage: '曝光', count: 42500, rate: 100, color: '#10B981' },
  { stage: '点击', count: 8920, rate: 21, color: '#34D399' },
  { stage: '咨询', count: 1248, rate: 2.9, color: '#6EE7B7' },
  { stage: '意向', count: 486, rate: 1.1, color: '#FBBF24' },
  { stage: '成交', count: 128, rate: 0.3, color: '#8B5CF6' },
]

const intentionLevelData = [
  { level: '高意向', count: 486, color: '#10B981', percentage: 24.3 },
  { level: '中意向', count: 892, color: '#3B82F6', percentage: 44.6 },
  { level: '低意向', count: 478, color: '#F59E0B', percentage: 23.9 },
  { level: '无意向', count: 144, color: '#6B7280', percentage: 7.2 },
]

const customerListData: Customer[] = [
  { id: 1, name: '张女士', platform: '抖音', source: '短视频评论', intention: '高意向', tags: ['美妆', '护肤'], time: '2分钟前', avatar: '张', phone: '138****5678', status: '待联系' },
  { id: 2, name: '李先生', platform: '抖音', source: '直播间弹幕', intention: '中意向', tags: ['数码', '手机'], time: '5分钟前', avatar: '李', phone: '139****1234', status: '已联系' },
  { id: 3, name: '王小姐', platform: '快手', source: '关键词搜索', intention: '高意向', tags: ['服装', '搭配'], time: '10分钟前', avatar: '王', status: '意向客户' },
  { id: 4, name: '赵先生', platform: '抖音', source: '关注同行', intention: '低意向', tags: ['家电'], time: '15分钟前', avatar: '赵', status: '已联系' },
  { id: 5, name: '刘女士', platform: '小红书', source: '短视频评论', intention: '中意向', tags: ['母婴', '育儿'], time: '20分钟前', avatar: '刘', status: '待联系' },
  { id: 6, name: '陈先生', platform: '微博', source: '短视频评论', intention: '高意向', tags: ['旅游', '摄影'], time: '25分钟前', avatar: '陈', status: '意向客户' },
]

const liveListData: LiveRoom[] = [
  { id: 1, streamer: '美妆达人小雅', platform: '抖音', audience: 12580, comments: 896, intentionUsers: 42, status: '进行中' },
  { id: 2, streamer: '数码测评狮', platform: '抖音', audience: 8920, comments: 562, intentionUsers: 28, status: '进行中' },
  { id: 3, streamer: '时尚搭配师', platform: '快手', audience: 15800, comments: 1240, intentionUsers: 65, status: '已结束' },
  { id: 4, streamer: '美食探店王', platform: '小红书', audience: 6500, comments: 420, intentionUsers: 35, status: '进行中' },
]

const taskRecords: TaskRecord[] = [
  { id: 1, name: 'AI营销短视频采集', platform: '抖音', keyword: 'AI营销', comments: 1234, intentUsers: 89, status: '采集中', efficiency: '78%', createdAt: '2026-03-30' },
  { id: 2, name: '智能获客帖子采集', platform: '微博', keyword: '智能获客', comments: 856, intentUsers: 56, status: '已完成', efficiency: '92%', createdAt: '2026-03-29' },
  { id: 3, name: '私域引流笔记采集', platform: '小红书', keyword: '私域引流', comments: 2341, intentUsers: 167, status: '采集中', efficiency: '65%', createdAt: '2026-03-30' },
]

// ============= Sub Components =============

// Stat Card Component
function StatCard({ label, value, icon: Icon, color, trend, delay = 0 }: {
  label: string
  value: string
  icon: React.ElementType
  color: string
  trend?: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {trend && (
          <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
            {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </motion.div>
  )
}

// Intention Badge Component
function IntentionBadge({ intention }: { intention: Customer['intention'] }) {
  const config = {
    '高意向': { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
    '中意向': { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
    '低意向': { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
  }
  const { bg, text, dot } = config[intention]

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {intention}
    </span>
  )
}

// Status Badge Component
function StatusBadge({ status }: { status: Customer['status'] }) {
  const config = {
    '待联系': { bg: 'bg-gray-100', text: 'text-gray-600' },
    '已联系': { bg: 'bg-blue-100', text: 'text-blue-600' },
    '意向客户': { bg: 'bg-emerald-100', text: 'text-emerald-600' },
    '已成交': { bg: 'bg-purple-100', text: 'text-purple-600' },
  }
  const { bg, text } = config[status]

  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {status}
    </span>
  )
}

// Platform Badge Component
function PlatformBadge({ platform }: { platform: string }) {
  const config: Record<string, { bg: string, text: string }> = {
    '抖音': { bg: 'bg-pink-100', text: 'text-pink-600' },
    '快手': { bg: 'bg-purple-100', text: 'text-purple-600' },
    '小红书': { bg: 'bg-red-100', text: 'text-red-600' },
    '微博': { bg: 'bg-orange-100', text: 'text-orange-600' },
  }
  const { bg, text } = config[platform] || { bg: 'bg-gray-100', text: 'text-gray-600' }

  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${bg} ${text}`}>
      {platform}
    </span>
  )
}

// ============= Tab 1: 短视频获客 =============
function ShortVideoAcquisition() {
  const [keyword, setKeyword] = useState('')
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([])
  const [searchFocused, setSearchFocused] = useState(false)

  const toggleCustomer = (id: number) => {
    setSelectedCustomers(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selectedCustomers.length === customerListData.length) {
      setSelectedCustomers([])
    } else {
      setSelectedCustomers(customerListData.map(c => c.id))
    }
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-5 border border-gray-100"
      >
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${searchFocused ? 'text-emerald-500' : 'text-gray-400'}`} />
            <input
              type="text"
              placeholder="输入关键词搜索短视频/帖子、评论、用户..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              className={`w-full pl-12 pr-4 py-3 rounded-xl border transition-all outline-none ${
                searchFocused
                  ? 'border-emerald-500 ring-2 ring-emerald-500/10'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            />
          </div>
          <div className="flex gap-3">
            <button className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2">
              <Search className="w-4 h-4" />
              开始采集
            </button>
            <button className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              筛选条件
            </button>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-500 flex items-center">快速筛选:</span>
          {['高意向用户', '已联系', '未联系', '最近3天', '有手机号'].map((filter) => (
            <button
              key={filter}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 text-gray-600 hover:bg-emerald-100 hover:text-emerald-600 transition-colors"
            >
              {filter}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="采集任务" value="12" icon={Video} color="#10B981" trend="+3" delay={0} />
        <StatCard label="采集用户" value="2,847" icon={Users} color="#3B82F6" trend="+128" delay={0.1} />
        <StatCard label="高意向客户" value="486" icon={Target} color="#F59E0B" trend="+42" delay={0.2} />
        <StatCard label="已触达" value="1,234" icon={MessageSquare} color="#8B5CF6" trend="+89" delay={0.3} />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">采集结果列表</h3>
              <span className="text-sm text-gray-500">共 {customerListData.length} 条</span>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                <Download className="w-4 h-4" />
                导出
              </button>
              <button
                disabled={selectedCustomers.length === 0}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
              >
                <Send className="w-4 h-4" />
                批量触达 ({selectedCustomers.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-5 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.length === customerListData.length}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户信息</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">来源</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">意向度</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标签</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {customerListData.map((customer, index) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => toggleCustomer(customer.id)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-sm">
                          {customer.avatar}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{customer.name}</div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <PlatformBadge platform={customer.platform} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {customer.source}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <IntentionBadge intention={customer.intention} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-1 flex-wrap">
                        {customer.tags.slice(0, 2).map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded text-xs bg-purple-50 text-purple-600">
                            {tag}
                          </span>
                        ))}
                        {customer.tags.length > 2 && (
                          <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-500">
                            +{customer.tags.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={customer.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button className="p-2 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="发私信">
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="加微信">
                          <UserPlus className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600" title="更多">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sidebar - Task List & Quick Actions */}
        <div className="space-y-6">
          {/* Task Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl border border-gray-100 p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">采集任务</h3>
              </div>
              <button className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {taskRecords.map((task) => (
                <div key={task.id} className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer group">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <PlatformBadge platform={task.platform} />
                      <span className="text-sm font-medium text-gray-900">{task.keyword}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      task.status === '采集中' ? 'bg-blue-100 text-blue-600' :
                      task.status === '已完成' ? 'bg-emerald-100 text-emerald-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>评论: {task.comments}</span>
                    <span>意向: {task.intentUsers}</span>
                    <span className="text-emerald-600 font-medium">效率: {task.efficiency}</span>
                  </div>
                </div>
              ))}
            </div>

            <button className="w-full mt-4 py-2.5 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
              查看全部任务
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl border border-gray-100 p-5"
          >
            <h3 className="font-semibold text-gray-900 mb-4">快捷操作</h3>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors">
                <Search className="w-4 h-4" />
                <span className="text-sm font-medium">关键词搜索</span>
              </button>
              <button className="flex items-center gap-2 p-3 rounded-xl bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors">
                <Play className="w-4 h-4" />
                <span className="text-sm font-medium">监控直播</span>
              </button>
              <button className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
                <Filter className="w-4 h-4" />
                <span className="text-sm font-medium">筛选客户</span>
              </button>
              <button className="flex items-center gap-2 p-3 rounded-xl bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors">
                <Send className="w-4 h-4" />
                <span className="text-sm font-medium">批量触达</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

// ============= Tab 2: 直播获客 =============
function LiveAcquisition() {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="监控中直播" value="3" icon={Radio} color="#10B981" delay={0} />
        <StatCard label="弹幕采集量" value="8,920" icon={MessageCircle} color="#3B82F6" trend="+234" delay={0.1} />
        <StatCard label="高意向观众" value="135" icon={Target} color="#F59E0B" trend="+18" delay={0.2} />
        <StatCard label="已私信触达" value="89" icon={Send} color="#8B5CF6" trend="+12" delay={0.3} />
      </div>

      {/* Live Room List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">直播监控列表</h3>
            <span className="text-sm text-gray-500">共 {liveListData.length} 个直播间</span>
          </div>
          <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" />
            添加监控
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {liveListData.map((live) => (
            <div key={live.id} className="p-5 hover:bg-gray-50 transition-colors">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-blue-500 flex items-center justify-center shadow-lg">
                      <Radio className="w-7 h-7 text-white" />
                    </div>
                    {live.status === '进行中' && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500"></span>
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{live.streamer}</h4>
                      <PlatformBadge platform={live.platform} />
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        live.status === '进行中'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {live.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {live.audience.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-4 h-4" />
                        {live.comments}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-600 font-medium">
                        <Target className="w-4 h-4" />
                        {live.intentionUsers}高意向
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 lg:ml-0 ml-12">
                  <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <PlayCircle className="w-4 h-4" />
                    查看弹幕
                  </button>
                  <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                    <Copy className="w-4 h-4" />
                    一键复制
                  </button>
                  <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    批量触达
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* High Intent Users from Live */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">高意向观众</h3>
          <p className="text-sm text-gray-500 mt-1">从直播间弹幕中筛选出的高意向潜在客户</p>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: '小红书-静静', source: '美妆达人小雅直播间', intention: '高意向', interest: '护肤品咨询', time: '3分钟前' },
            { name: '抖音-数码控', source: '数码测评狮直播间', intention: '高意向', interest: '手机测评', time: '5分钟前' },
            { name: '快手-时尚姐', source: '时尚搭配师直播间', intention: '高意向', interest: '服装搭配', time: '8分钟前' },
            { name: '小红书-美食家', source: '美食探店王直播间', intention: '高意向', interest: '餐厅推荐', time: '12分钟前' },
            { name: '抖音-科技迷', source: '数码测评狮直播间', intention: '高意向', interest: '电脑选购', time: '15分钟前' },
            { name: '快手-旅行家', source: '时尚搭配师直播间', intention: '高意向', interest: '旅游攻略', time: '20分钟前' },
          ].map((user, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + idx * 0.05 }}
              className="p-4 rounded-xl border border-gray-100 hover:border-emerald-200 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium">
                  {user.name[0]}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{user.name}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Radio className="w-3 h-3" />
                    {user.source}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between mb-3">
                <span className="px-2 py-1 rounded text-xs bg-emerald-50 text-emerald-600 font-medium">{user.intention}</span>
                <span className="text-xs text-gray-500">{user.interest}</span>
              </div>
              <div className="flex items-center gap-2">
                <button className="flex-1 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-1">
                  <MessageSquare className="w-4 h-4" />
                  发私信
                </button>
                <button className="px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  <UserPlus className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

// ============= Tab 3: 数据总览 =============
function DataOverview() {
  const [timeRange, setTimeRange] = useState('7d')

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="本周新增获客" value="1,175" icon={UserPlus} color="#10B981" trend="+18.5%" delay={0} />
        <StatCard label="累计意向客户" value="4,286" icon={Target} color="#3B82F6" trend="+12.3%" delay={0.1} />
        <StatCard label="触达成功率" value="68.5%" icon={CheckCircle2} color="#8B5CF6" trend="+5.2%" delay={0.2} />
        <StatCard label="平均响应时间" value="2.3h" icon={Clock} color="#F59E0B" trend="-15.8%" delay={0.3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500 to-emerald-600">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">获客趋势</h3>
                <p className="text-xs text-gray-500">近7天数据统计</p>
              </div>
            </div>
            <div className="flex bg-gray-100 rounded-xl p-1">
              {['7d', '30d', '90d'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    timeRange === range
                      ? 'bg-white shadow-sm text-gray-900'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {range === '7d' ? '近7天' : range === '30d' ? '近30天' : '近90天'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="color获客" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="color曝光" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="获客数" stroke="#10B981" strokeWidth={2} fill="url(#color获客)" />
                <Area type="monotone" dataKey="曝光数" stroke="#3B82F6" strokeWidth={2} fill="url(#color曝光)" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-sm text-gray-600">获客数</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-gray-600">曝光数</span>
            </div>
          </div>
        </motion.div>

        {/* Source Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">获客来源分布</h3>
                <p className="text-xs text-gray-500">各渠道贡献占比</p>
              </div>
            </div>
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-8">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {sourceDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {sourceDistribution.map((source) => (
                <div key={source.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }} />
                    <span className="text-sm text-gray-600">{source.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${source.value}%`, backgroundColor: source.color }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-10 text-right">{source.value}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Funnel Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">获客漏斗</h3>
              <p className="text-xs text-gray-500">从曝光到成交的完整转化路径</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <TrendingUp className="w-4 h-4" />
              总转化率 2.9%
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          {funnelData.map((item, index) => (
            <div key={item.stage} className="flex flex-col items-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6 + index * 0.1, type: 'spring', stiffness: 100 }}
                className="rounded-xl flex items-center justify-center text-white font-semibold hover:scale-105 transition-transform cursor-pointer"
                style={{
                  width: `${200 - index * 35}px`,
                  height: `${65 - index * 8}px`,
                  backgroundColor: item.color,
                  boxShadow: `0 4px 15px ${item.color}40`
                }}
              >
                <div className="text-center">
                  <div className="text-lg font-bold">{item.count.toLocaleString()}</div>
                  <div className="text-xs opacity-80">{item.stage}</div>
                </div>
              </motion.div>
              <div className="mt-2 text-center">
                <div className="text-sm font-medium text-gray-900">{item.rate}%</div>
                <div className="text-xs text-gray-500">转化率</div>
              </div>
              {index < funnelData.length - 1 && (
                <div className="my-1 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Intention Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">意向客户分布</h3>
              <p className="text-xs text-gray-500">客户意向等级分类统计</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {intentionLevelData.map((item, index) => (
            <motion.div
              key={item.level}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all text-center"
            >
              <div
                className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                style={{ backgroundColor: item.color }}
              >
                {item.count}
              </div>
              <div className="text-sm font-medium text-gray-900 mb-1">{item.level}</div>
              <div className="text-xs text-gray-500">{item.percentage}%</div>
              <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

// ============= Main Component =============
const acquisitionTabs = [
  { id: 'short-video' as AcquisitionTab, label: '短视频获客', icon: Video, description: '采集短视频评论区的潜在客户' },
  { id: 'live' as AcquisitionTab, label: '直播获客', icon: Radio, description: '监控直播间弹幕，筛选高意向观众' },
  { id: 'overview' as AcquisitionTab, label: '数据总览', icon: BarChart3, description: '查看获客数据统计与分析' },
]

export default function BusinessModule() {
  const [activeTab, setActiveTab] = useState<AcquisitionTab>('short-video')

  return (
    <div className="space-y-6">
      {/* Section Header */}

      {/* Horizontal Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 p-1.5 inline-flex">
        {acquisitionTabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                relative flex items-center gap-3 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-300
                ${isActive
                  ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-lg shadow-emerald-500/25'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }
              `}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl -z-10"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Description */}
      <div className="text-sm text-gray-500">
        {acquisitionTabs.find(tab => tab.id === activeTab)?.description}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'short-video' && <ShortVideoAcquisition />}
          {activeTab === 'live' && <LiveAcquisition />}
          {activeTab === 'overview' && <DataOverview />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
