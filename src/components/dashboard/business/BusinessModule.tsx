'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Video, Radio, BarChart3, Users, Target, MessageSquare,
  Search, Filter, Download, RefreshCw, Send, Eye, ThumbsUp,
  MessageCircle, UserPlus, MoreHorizontal, Play, Pause,
  CheckCircle2, Clock, AlertCircle, TrendingUp, Plus,
  ChevronRight, User, UsersRound, Globe, Building2, Database,
  Tag, SendHorizontal, FileText, MapPin, Phone, Mail,
  Copy, EyeOff, PlayCircle, ExternalLink, Clock3, X,
  ChevronDown, Check, Loader2
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, FunnelChart, Funnel,
  LabelList
} from 'recharts'
import { xhsCollection, tokenStorage, XHSCollectionTask } from '@/lib/api'

// ============= Types =============
type AcquisitionTab = 'short-video' | 'live' | 'overview'

interface Customer {
  id: number
  name: string
  platform: string
  source: string
  title: string
  link: string
  comment: string
  time: string
  avatar: string
  phone?: string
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
  description?: string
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
  { id: 1, name: '张女士', platform: '抖音', source: '短视频评论', title: '这款AI化妆镜真的太绝了！', link: 'https://douyin.com/video/7321456789', comment: '求链接！看起来很好用', time: '2分钟前', avatar: '张', phone: '138****5678' },
  { id: 2, name: '李先生', platform: '抖音', source: '直播间弹幕', title: '华为Mate60 Pro深度测评', link: 'https://douyin.com/video/7320987654', comment: '续航怎么样？', time: '5分钟前', avatar: '李', phone: '139****1234' },
  { id: 3, name: '王小姐', platform: '快手', source: '关键词搜索', title: '2024春季穿搭分享', link: 'https://kuaishou.com/video/9876543210', comment: '喜欢这套搭配', time: '10分钟前', avatar: '王' },
  { id: 4, name: '赵先生', platform: '抖音', source: '关注同行', title: '智能家居设备选购指南', link: 'https://douyin.com/video/7321111222', comment: '准备入手，有推荐吗', time: '15分钟前', avatar: '赵', phone: '136****3456' },
  { id: 5, name: '刘女士', platform: '小红书', source: '短视频评论', title: '宝宝辅食做法大全', link: 'https://xiaohongshu.com/note/6543210987', comment: '收藏了！明天试试', time: '20分钟前', avatar: '刘', phone: '135****7890' },
  { id: 6, name: '陈先生', platform: '微博', source: '短视频评论', title: '西藏自驾游攻略', link: 'https://weibo.com/video/3456789012', comment: '风景太美了！', time: '25分钟前', avatar: '陈' },
]

const liveListData: LiveRoom[] = [
  { id: 1, streamer: '美妆达人小雅', platform: '抖音', audience: 12580, comments: 896, intentionUsers: 42, status: '进行中', description: '专注美妆护肤种草，分享平价好物与护肤心得，粉丝粘性高，互动活跃' },
  { id: 2, streamer: '数码测评狮', platform: '抖音', audience: 8920, comments: 562, intentionUsers: 28, status: '进行中', description: '数码产品深度测评，覆盖手机、电脑、耳机等品类，观众购买意向强' },
  { id: 3, streamer: '时尚搭配师', platform: '快手', audience: 15800, comments: 1240, intentionUsers: 65, status: '已结束', description: '每日穿搭分享，涵盖职场、约会、休闲等多场景，粉丝以年轻女性为主' },
  { id: 4, streamer: '美食探店王', platform: '小红书', audience: 6500, comments: 420, intentionUsers: 35, status: '进行中', description: '城市美食探店推荐，覆盖高性价比餐厅与网红打卡地，带有明显地域标签' },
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

// Platform multi-select dropdown
function PlatformMultiSelect({ selected, onChange }: { selected: string[], onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const platforms = ['抖音', '快手', '小红书', '视频号']

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (p: string) => {
    if (selected.includes(p)) {
      onChange(selected.filter(s => s !== p))
    } else {
      onChange([...selected, p])
    }
  }

  const allSelected = selected.length === platforms.length
  const label = allSelected ? '全部平台' : selected.length === 0 ? '选择平台' : selected.join('、')

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="h-[46px] px-4 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 min-w-[140px]"
      >
        <span>{label}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl border border-gray-100 shadow-lg z-50 overflow-hidden"
          >
            {platforms.map((p) => (
              <button
                key={p}
                onClick={() => toggle(p)}
                className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center justify-between transition-colors"
              >
                <span>{p}</span>
                <div className={`w-4 h-4 rounded border flex items-center justify-center ${selected.includes(p) ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                  {selected.includes(p) && <Check className="w-3 h-3 text-white" />}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============= Tab 1: 短视频获客 =============
function ShortVideoAcquisition() {
  const router = useRouter()
  const [keyword, setKeyword] = useState('')
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([])
  const [searchFocused, setSearchFocused] = useState(false)
  const [showContactPopup, setShowContactPopup] = useState<number | null>(null)
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['抖音', '快手', '小红书', '视频号'])
  const [collecting, setCollecting] = useState(false)
  const [collectError, setCollectError] = useState<string | null>(null)
  const [collectionTasks, setCollectionTasks] = useState<XHSCollectionTask[]>([])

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

  const handleStartCollection = async () => {
    if (!keyword.trim()) return

    const token = tokenStorage.get()
    if (!token) {
      setCollectError('请先登录')
      return
    }

    setCollecting(true)
    setCollectError(null)
    try {
      const newTask = await xhsCollection.createTask(token, {
        keyword: keyword.trim(),
        sort: 'general',
        note_type: '_0',
      })
      // 添加新任务到任务列表顶部
      setCollectionTasks(prev => [newTask, ...prev])
      setKeyword('')
    } catch (err: any) {
      console.error('创建采集任务失败:', err)
      setCollectError(err?.message || '创建采集任务失败')
    } finally {
      setCollecting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="采集任务" value="12" icon={Video} color="#10B981" trend="+3" delay={0} />
        <StatCard label="采集用户" value="2,847" icon={Users} color="#3B82F6" trend="+128" delay={0.1} />
        <StatCard label="新增采集" value="486" icon={Target} color="#F59E0B" trend="+42" delay={0.2} />
        <StatCard label="待处理" value="1,234" icon={Clock} color="#8B5CF6" trend="+89" delay={0.3} />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer List - Left Side */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">采集结果列表</h3>
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                实时推送
              </span>
              <span className="text-sm text-gray-500">共 {customerListData.length} 条</span>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                <Filter className="w-4 h-4" />
                结果筛选
              </button>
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
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedCustomers.length === customerListData.length}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户信息</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">来源</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">原文评论</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">采集时间</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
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
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={() => toggleCustomer(customer.id)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-xs">
                          {customer.avatar}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 text-sm truncate max-w-[100px]">{customer.name}</div>
                          <PlatformBadge platform={customer.platform} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 whitespace-nowrap">
                        {customer.source}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-900 max-w-[200px] truncate" title={customer.title}>
                        {customer.title}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-600 max-w-[240px] truncate" title={customer.comment}>
                        {customer.comment}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm text-gray-500">{customer.time}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <a
                          href={customer.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                          title="查看原文"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => setShowContactPopup(customer.id)}
                          className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                          title="联系方式"
                        >
                          <Phone className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="发私信">
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Contact Popup */}
          <AnimatePresence>
            {showContactPopup !== null && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
                onClick={() => setShowContactPopup(null)}
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4"
                >
                  {(() => {
                    const customer = customerListData.find(c => c.id === showContactPopup)
                    if (!customer) return null
                    return (
                      <>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium">
                              {customer.avatar}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">{customer.name}</div>
                              <div className="text-xs text-gray-500">{customer.platform}</div>
                            </div>
                          </div>
                          <button
                            onClick={() => setShowContactPopup(null)}
                            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="space-y-3">
                          <div className="p-3 bg-gray-50 rounded-xl">
                            <div className="text-xs text-gray-500 mb-1">手机号码</div>
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-gray-900">{customer.phone || '暂无'}</span>
                              {customer.phone && (
                                <button className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500">
                                  <Copy className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium flex items-center justify-center gap-2">
                              <MessageSquare className="w-4 h-4" />
                              发私信
                            </button>
                            <button className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium flex items-center justify-center gap-2">
                              <UserPlus className="w-4 h-4" />
                              加微信
                            </button>
                          </div>
                        </div>
                      </>
                    )
                  })()}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Collection Task Card - Right Side */}
        <div className="col-span-1 space-y-4">
          {/* Collection Configuration */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-4 border border-gray-100"
          >
            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${searchFocused ? 'text-emerald-500' : 'text-gray-400'}`} />
                <input
                  type="text"
                  placeholder="输入关键词..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className={`w-full pl-9 pr-3 py-2 rounded-lg border transition-all outline-none text-sm ${
                    searchFocused
                      ? 'border-emerald-500 ring-2 ring-emerald-500/10'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                />
              </div>
              <div className="flex gap-2 items-center">
                <PlatformMultiSelect selected={selectedPlatforms} onChange={setSelectedPlatforms} />
                <button
                  onClick={handleStartCollection}
                  disabled={!keyword.trim() || collecting}
                  className="flex-1 px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {collecting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      采集中...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      开始采集
                    </>
                  )}
                </button>
              </div>
              {collectError && (
                <p className="text-xs text-red-500 mt-1">{collectError}</p>
              )}
            </div>
          </motion.div>

          {/* Task List */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl border border-gray-100 p-5"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">采集任务</h3>
                  <p className="text-xs text-gray-500">多平台采集任务实时监控</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-medium hover:bg-emerald-100 transition-colors flex items-center gap-1">
                  <Plus className="w-3 h-3" />
                  新建
                </button>
                <button className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-colors flex items-center gap-1">
                  <Pause className="w-3 h-3" />
                  停止
                </button>
              </div>
            </div>

            {/* Multi-platform Task Grid */}
            <div className="space-y-3">
              {collectionTasks.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">暂无采集任务</p>
              ) : (
                collectionTasks.map((task) => (
                  <div key={task.id} className="p-3 rounded-xl border border-gray-100 hover:border-emerald-200 hover:shadow-sm transition-all cursor-pointer">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <PlatformBadge platform="小红书" />
                        <span className="text-sm font-medium text-gray-900">{task.keyword}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs whitespace-nowrap ${
                          task.status === 'RUNNING' || task.status === 'PENDING' ? 'bg-blue-100 text-blue-600 animate-pulse' :
                          task.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-600' :
                          task.status === 'FAILED' ? 'bg-red-100 text-red-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {task.status === 'RUNNING' ? '采集中' :
                           task.status === 'PENDING' ? '等待中' :
                           task.status === 'COMPLETED' ? '已完成' :
                           task.status === 'FAILED' ? '失败' : task.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="px-2 py-1 rounded-lg bg-gray-50 text-gray-700 text-xs font-medium hover:bg-gray-100 transition-colors flex items-center gap-1">
                          <Play className="w-3 h-3" />
                          {task.status === 'RUNNING' || task.status === 'PENDING' ? '暂停' : '启动'}
                        </button>
                        <button className="px-2 py-1 rounded-lg bg-red-50 text-red-600 text-xs font-medium hover:bg-red-100 transition-colors flex items-center gap-1">
                          <Pause className="w-3 h-3" />
                          停止
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 whitespace-nowrap">
                      <span><span className="text-gray-700 font-medium">{task.collected_comments}</span> 评论</span>
                      <span><span className="text-emerald-600 font-medium">{task.collected_notes}</span> 笔记</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button className="w-full mt-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
              查看全部任务
              <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

// ============= Tab 2: 直播获客 =============
function LiveAcquisition() {
  const [selectedAudience, setSelectedAudience] = useState<number[]>([])

  const toggleAudience = (idx: number) => {
    setSelectedAudience(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    )
  }

  const toggleAllAudience = () => {
    if (selectedAudience.length === liveAudienceData.length) {
      setSelectedAudience([])
    } else {
      setSelectedAudience(liveAudienceData.map((_, i) => i))
    }
  }

  const liveAudienceData = [
    { name: '静静', platform: '小红书', source: '美妆达人小雅直播间', title: '这款精华液真的好用', comment: '求购买链接', time: '3分钟前', link: 'https://xiaohongshu.com/live/1', phone: '138****0011' },
    { name: '数码控', platform: '抖音', source: '数码测评狮直播间', title: '这款手机性价比真高', comment: '多少钱买的？', time: '5分钟前', link: 'https://douyin.com/live/2', phone: '139****0022' },
    { name: '时尚姐', platform: '快手', source: '时尚搭配师直播间', title: '这套搭配太好看了', comment: '在哪买的呀', time: '8分钟前', link: 'https://kuaishou.com/live/3', phone: '' },
    { name: '美食家', platform: '小红书', source: '美食探店王直播间', title: '这家餐厅必须打卡', comment: '人均多少？', time: '12分钟前', link: 'https://xiaohongshu.com/live/4', phone: '137****0033' },
    { name: '科技迷', platform: '抖音', source: '数码测评狮直播间', title: '电脑配置够用了', comment: '售后怎么样', time: '15分钟前', link: 'https://douyin.com/live/5', phone: '' },
    { name: '旅行家', platform: '快手', source: '时尚搭配师直播间', title: '这个景点一定要去', comment: '攻略有吗', time: '20分钟前', link: 'https://kuaishou.com/live/6', phone: '136****0044' },
  ]

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="监控中直播" value="3" icon={Radio} color="#10B981" delay={0} />
        <StatCard label="弹幕采集量" value="8,920" icon={MessageCircle} color="#3B82F6" trend="+234" delay={0.1} />
        <StatCard label="采集观众" value="135" icon={Target} color="#F59E0B" trend="+18" delay={0.2} />
        <StatCard label="已处理" value="89" icon={Send} color="#8B5CF6" trend="+12" delay={0.3} />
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
              {/* Grid layout: info | stats | actions */}
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_auto] gap-4 items-start">
                {/* Left: streamer info */}
                <div className="flex items-start gap-3">
                  <div className="relative flex-shrink-0">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-blue-500 flex items-center justify-center shadow-md">
                      <Radio className="w-6 h-6 text-white" />
                    </div>
                    {live.status === '进行中' && (
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500"></span>
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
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
                    <p className="text-sm text-gray-500 line-clamp-1" title={live.description}>
                      {live.description}
                    </p>
                  </div>
                </div>

                {/* Middle: stats */}
                <div className="flex items-center gap-6 lg:gap-8 flex-shrink-0">
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1.5 text-gray-900 font-semibold">
                      <Eye className="w-4 h-4 text-gray-400" />
                      {live.audience.toLocaleString()}
                    </div>
                    <span className="text-xs text-gray-400 mt-0.5">观看人数</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1.5 text-gray-900 font-semibold">
                      <MessageCircle className="w-4 h-4 text-gray-400" />
                      {live.comments.toLocaleString()}
                    </div>
                    <span className="text-xs text-gray-400 mt-0.5">弹幕数</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <div className="flex items-center gap-1.5 text-blue-600 font-semibold">
                      <Target className="w-4 h-4" />
                      {live.intentionUsers}
                    </div>
                    <span className="text-xs text-gray-400 mt-0.5">高意向</span>
                  </div>
                </div>

                {/* Right: action buttons */}
                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    采集用户
                  </button>
                  <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                    <Copy className="w-3.5 h-3.5" />
                    复制信息
                  </button>
                  <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                    <Pause className="w-3.5 h-3.5" />
                    {live.status === '进行中' ? '暂停监控' : '已结束'}
                  </button>
                  <button className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-xs font-medium hover:shadow-md transition-all flex items-center gap-1.5">
                    <PlayCircle className="w-3.5 h-3.5" />
                    查看弹幕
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
        <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <div>
              <h3 className="font-semibold text-gray-900">弹幕观众列表</h3>
              <p className="text-sm text-gray-500 mt-1">实时采集的直播间弹幕用户数据</p>
            </div>
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              实时推送
            </span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              结果筛选
            </button>
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出
            </button>
            <button
              disabled={selectedAudience.length === 0}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              批量触达 ({selectedAudience.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedAudience.length === liveAudienceData.length}
                    onChange={toggleAllAudience}
                    className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">用户信息</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">来源</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标题</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">评论</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">采集时间</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {liveAudienceData.map((user, idx) => (
                <motion.tr
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + idx * 0.05 }}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedAudience.includes(idx)}
                      onChange={() => toggleAudience(idx)}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-xs">
                        {user.name[0]}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-gray-900 text-sm truncate max-w-[100px]">{user.name}</div>
                        <PlatformBadge platform={user.platform} />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                      <Radio className="w-3 h-3" />
                      {user.source}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-900 max-w-[200px] truncate" title={user.title}>
                      {user.title}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-600 max-w-[240px] truncate" title={user.comment}>
                      {user.comment}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="text-sm text-gray-500">{user.time}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <a
                        href={user.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                        title="跳转直播间"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <button
                        className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                        title="发私信"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button
                        className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                        title="联系方式"
                      >
                        <Phone className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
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
  { id: 'live' as AcquisitionTab, label: '直播获客', icon: Radio, description: '监控直播间弹幕，实时采集观众数据' },
  { id: 'overview' as AcquisitionTab, label: '数据总览', icon: BarChart3, description: '查看获客数据统计与分析' },
]

export default function BusinessModule() {
  const [activeTab, setActiveTab] = useState<AcquisitionTab>('short-video')

  return (
    <div className="space-y-6">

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
