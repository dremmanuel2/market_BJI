'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Video, Radio, BarChart3, Users, Target, MessageSquare,
  Tag, Send, TrendingUp, Search, Filter, Download, RefreshCw,
  Eye, ThumbsUp, MessageCircle, UserPlus, MoreHorizontal,
  CheckCircle2, Clock, AlertCircle, Play, Pause, SearchCheck
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts'

// Horizontal navigation tabs for 公域流量获客
type AcquisitionTab = 'short-video' | 'live' | 'overview'

const acquisitionTabs = [
  { id: 'short-video' as AcquisitionTab, label: '短视频获客', icon: Video },
  { id: 'live' as AcquisitionTab, label: '直播获客', icon: Radio },
  { id: 'overview' as AcquisitionTab, label: '数据总览', icon: BarChart3 },
]

// Mock data for charts
const trendData = [
  { date: '周一', 获客数: 120, 曝光数: 4500, 咨询数: 89 },
  { date: '周二', 获客数: 148, 曝光数: 5200, 咨询数: 102 },
  { date: '周三', 获客数: 135, 曝光数: 4800, 咨询数: 95 },
  { date: '周四', 获客数: 178, 曝光数: 6100, 咨询数: 128 },
  { date: '周五', 获客数: 189, 曝光数: 6800, 咨询数: 142 },
  { date: '周六', 获客数: 210, 曝光数: 7500, 咨询数: 156 },
  { date: '周日', 获客数: 195, 曝光数: 7200, 咨询数: 148 },
]

const sourceDistribution = [
  { name: '短视频评论', value: 42, color: '#10B981' },
  { name: '直播间弹幕', value: 28, color: '#3B82F6' },
  { name: '关注同行动态', value: 18, color: '#8B5CF6' },
  { name: '关键词搜索', value: 12, color: '#F59E0B' },
]

const funnelData = [
  { stage: '曝光', count: 42500, rate: 100 },
  { stage: '点击', count: 8920, rate: 21 },
  { stage: '咨询', count: 1248, rate: 2.9 },
  { stage: '意向', count: 486, rate: 1.1 },
  { stage: '成交', count: 128, rate: 0.3 },
]

const intentionDistribution = [
  { level: '高意向', count: 486, color: '#10B981' },
  { level: '中意向', count: 892, color: '#3B82F6' },
  { level: '低意向', count: 1248, color: '#F59E0B' },
  { level: '无意向', count: 568, color: '#6B7280' },
]

// Mock customer data
const customerList = [
  { id: 1, name: '张女士', platform: '抖音', source: '短视频评论', intention: '高意向', tags: ['美妆', '护肤'], time: '2分钟前', avatar: '张' },
  { id: 2, name: '李先生', platform: '抖音', source: '直播间弹幕', intention: '中意向', tags: ['数码', '手机'], time: '5分钟前', avatar: '李' },
  { id: 3, name: '王小姐', platform: '快手', source: '关键词搜索', intention: '高意向', tags: ['服装', '搭配'], time: '10分钟前', avatar: '王' },
  { id: 4, name: '赵先生', platform: '抖音', source: '关注同行', intention: '低意向', tags: ['家电'], time: '15分钟前', avatar: '赵' },
  { id: 5, name: '刘女士', platform: '小红书', source: '短视频评论', intention: '中意向', tags: ['母婴', '育儿'], time: '20分钟前', avatar: '刘' },
]

const liveList = [
  { id: 1, streamer: '美妆达人小雅', platform: '抖音', audience: 12580, comments: 896, intentionUsers: 42, status: '进行中' },
  { id: 2, streamer: '数码测评狮', platform: '抖音', audience: 8920, comments: 562, intentionUsers: 28, status: '进行中' },
  { id: 3, streamer: '时尚搭配师', platform: '快手', audience: 15800, comments: 1240, intentionUsers: 65, status: '已结束' },
]

// Short Video Acquisition Component
function ShortVideoAcquisition() {
  const [keyword, setKeyword] = useState('')
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([])

  const toggleCustomer = (id: number) => {
    setSelectedCustomers(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="输入关键词搜索短视频/帖子"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/10 outline-none transition-all"
            />
          </div>
          <div className="flex gap-3">
            <button className="px-5 py-3 rounded-xl bg-[#10B981] text-white font-medium hover:bg-[#0ea472] transition-colors flex items-center gap-2">
              <Search className="w-4 h-4" />
              开始采集
            </button>
            <button className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              筛选条件
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '采集任务', value: '12', icon: Video, color: '#10B981', change: '+3' },
          { label: '采集用户', value: '2,847', icon: Users, color: '#3B82F6', change: '+128' },
          { label: '高意向客户', value: '486', icon: Target, color: '#F59E0B', change: '+42' },
          { label: '已触达', value: '1,234', icon: MessageSquare, color: '#8B5CF6', change: '+89' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 border border-gray-100"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: stat.color + '15' }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">{stat.change}</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Customer List Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">采集结果列表</h3>
            <span className="text-sm text-gray-500">共 {customerList.length} 条</span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出
            </button>
            <button
              disabled={selectedCustomers.length === 0}
              className="px-4 py-2 rounded-lg bg-[#10B981] text-white text-sm font-medium hover:bg-[#0ea472] transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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
                    className="w-4 h-4 rounded border-gray-300 text-[#10B981] focus:ring-[#10B981]"
                  />
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">用户信息</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">来源</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">意向度</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">标签</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">采集时间</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {customerList.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.includes(customer.id)}
                      onChange={() => toggleCustomer(customer.id)}
                      className="w-4 h-4 rounded border-gray-300 text-[#10B981] focus:ring-[#10B981]"
                    />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#10B981]/10 text-[#10B981] flex items-center justify-center font-medium">
                        {customer.avatar}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{customer.name}</div>
                        <div className="text-xs text-gray-500">{customer.platform}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      {customer.source}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: customer.intention === '高意向' ? '#10B98115' : '#3B82F615',
                        color: customer.intention === '高意向' ? '#10B981' : '#3B82F6'
                      }}
                    >
                      <Target className="w-3 h-3 mr-1" />
                      {customer.intention}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1 flex-wrap">
                      {customer.tags.map((tag) => (
                        <span key={tag} className="px-2 py-0.5 rounded text-xs bg-[#8B5CF6]/10 text-[#8B5CF6]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">{customer.time}</td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-[#10B981]">
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
                        <UserPlus className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// Live Acquisition Component
function LiveAcquisition() {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '监控中直播', value: '2', icon: Radio, color: '#10B981' },
          { label: '弹幕采集量', value: '8,920', icon: MessageCircle, color: '#3B82F6' },
          { label: '高意向观众', value: '135', icon: Target, color: '#F59E0B' },
          { label: '已私信触达', value: '89', icon: Send, color: '#8B5CF6' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 border border-gray-100"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: stat.color + '15' }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Live List */}
      <div className="grid gap-4">
        {liveList.map((live) => (
          <motion.div
            key={live.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 border border-gray-100"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#10B981] to-[#3B82F6] flex items-center justify-center">
                    <Radio className="w-7 h-7 text-white" />
                  </div>
                  {live.status === '进行中' && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-pulse" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{live.streamer}</h3>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
                      {live.platform}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        live.status === '进行中'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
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
                    <span className="flex items-center gap-1">
                      <Target className="w-4 h-4" />
                      {live.intentionUsers}高意向
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  查看弹幕
                </button>
                <button className="px-4 py-2 rounded-lg bg-[#10B981] text-white text-sm font-medium hover:bg-[#0ea472] transition-colors flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  批量触达
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Intentional Users */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">高意向观众</h3>
        </div>
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: '小红书用户-静静', source: '美妆达人小雅直播间', intention: '高意向', interest: '护肤品咨询' },
            { name: '抖音用户-数码控', source: '数码测评狮直播间', intention: '高意向', interest: '手机测评' },
            { name: '快手用户-时尚姐', source: '时尚搭配师直播间', intention: '高意向', interest: '服装搭配' },
          ].map((user, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-gray-100 hover:border-[#10B981]/30 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-[#10B981]/10 text-[#10B981] flex items-center justify-center font-medium">
                  {user.name[0]}
                </div>
                <div>
                  <div className="font-medium text-gray-900">{user.name}</div>
                  <div className="text-xs text-gray-500">{user.source}</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="px-2 py-1 rounded text-xs bg-[#10B981]/10 text-[#10B981]">{user.intention}</span>
                <span className="text-xs text-gray-500">{user.interest}</span>
              </div>
              <button className="w-full mt-3 py-2 rounded-lg bg-[#10B981]/10 text-[#10B981] text-sm font-medium hover:bg-[#10B981]/20 transition-colors">
                发送私信
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Data Overview Component
function DataOverview() {
  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '本周新增获客', value: '1,175', icon: UserPlus, color: '#10B981', trend: '+18.5%' },
          { label: '累计意向客户', value: '4,286', icon: Target, color: '#3B82F6', trend: '+12.3%' },
          { label: '触达成功率', value: '68.5%', icon: CheckCircle2, color: '#8B5CF6', trend: '+5.2%' },
          { label: '平均响应时间', value: '2.3h', icon: Clock, color: '#F59E0B', trend: '-15.8%' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 border border-gray-100"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: stat.color + '15' }}>
                <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
              </div>
              <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">{stat.trend}</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">获客趋势</h3>
            <select className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 outline-none">
              <option>近7天</option>
              <option>近30天</option>
              <option>近90天</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="color获客数" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
              />
              <Area type="monotone" dataKey="获客数" stroke="#10B981" strokeWidth={2} fill="url(#color获客数)" />
              <Line type="monotone" dataKey="咨询数" stroke="#3B82F6" strokeWidth={2} strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Source Distribution */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">获客来源分布</h3>
            <RefreshCw className="w-5 h-5 text-gray-400 cursor-pointer hover:text-gray-600" />
          </div>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie
                  data={sourceDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {sourceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {sourceDistribution.map((source) => (
                <div key={source.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: source.color }} />
                    <span className="text-sm text-gray-600">{source.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{source.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Funnel Chart */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-900">获客漏斗</h3>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-green-500" />
              转化率 2.9%
            </span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4">
          {funnelData.map((item, index) => (
            <div key={item.stage} className="flex flex-col items-center">
              <div
                className="rounded-xl flex items-center justify-center text-white font-semibold transition-all hover:scale-105"
                style={{
                  width: `${180 - index * 28}px`,
                  height: `${70 - index * 8}px`,
                  backgroundColor: index === 0 ? '#10B981' : index === funnelData.length - 1 ? '#8B5CF6' : `hsl(${150 - index * 25}, 70%, 45%)`
                }}
              >
                {item.count.toLocaleString()}
              </div>
              <div className="mt-2 text-center">
                <div className="text-sm font-medium text-gray-900">{item.stage}</div>
                <div className="text-xs text-gray-500">{item.rate}%</div>
              </div>
              {index < funnelData.length - 1 && (
                <div className="my-2 text-[#10B981]">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Intention Distribution */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-6">意向客户分布</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {intentionDistribution.map((item) => (
            <div key={item.level} className="p-4 rounded-xl border border-gray-100 text-center">
              <div
                className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: item.color }}
              >
                {item.count}
              </div>
              <div className="text-sm font-medium text-gray-900">{item.level}</div>
              <div className="text-xs text-gray-500 mt-1">
                {((item.count / intentionDistribution.reduce((a, b) => a + b.count, 0)) * 100).toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Main Business Development Component
export default function BusinessDevelopment() {
  const [activeTab, setActiveTab] = useState<AcquisitionTab>('short-video')

  return (
    <div className="min-h-screen bg-[#f5f7fa]">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="px-6 py-4">
          {/* Section Title */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#10B981] to-[#3B82F6] flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">市场情报官</h1>
              <p className="text-sm text-gray-500">公域流量获客 · B2B精准获客 · 批量触达</p>
            </div>
          </div>

          {/* Horizontal Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {acquisitionTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-[#10B981] text-white shadow-lg shadow-[#10B981]/25'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'short-video' && <ShortVideoAcquisition />}
          {activeTab === 'live' && <LiveAcquisition />}
          {activeTab === 'overview' && <DataOverview />}
        </motion.div>
      </div>
    </div>
  )
}
