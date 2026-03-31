'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users, Tag, Settings, PieChart as PieChartIcon, BarChart3, TrendingUp,
  Search, Filter, Download, RefreshCw, Plus, Edit2, Trash2,
  CheckCircle2, Clock, AlertCircle, MoreHorizontal, ChevronRight,
  ChevronDown, X, User, UserPlus, UsersRound, Crown, Zap,
  Building2, Star, Target
} from 'lucide-react'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, AreaChart, Area, Legend
} from 'recharts'

// ============= Types =============
type AssetTab = 'customers' | 'tags' | 'analytics'

interface Customer {
  id: number
  name: string
  avatar: string
  gender: '男' | '女'
  age: string
  phone: string
  source: string
  tags: string[]
  intention: '高意向' | '中意向' | '低意向' | '无意向'
  status: '待联系' | '已联系' | '意向客户' | '已成交' | '已流失'
  lastContact?: string
  spend: string
  interactions: number
  region: string
  industry: string
}

interface TagCategory {
  id: string
  name: string
  color: string
  tags: Tag[]
}

interface Tag {
  id: string
  name: string
  color: string
  count: number
  type: 'manual' | 'auto'
  description?: string
}

interface AutoTagRule {
  id: string
  name: string
  condition: string
  action: string
  tagName: string
  tagColor: string
  status: '启用' | '停用'
  triggeredCount: number
}

interface CustomerProfile {
  name: string
  value: number
  max: number
  color: string
}

// ============= Mock Data =============
const customerListData: Customer[] = [
  { id: 1, name: '张女士', avatar: '张', gender: '女', age: '28岁', phone: '138****5678', source: '短视频评论', tags: ['美妆爱好者', '高消费', '活跃用户'], intention: '高意向', status: '意向客户', lastContact: '2026-03-30', spend: '¥2,580', interactions: 156, region: '北京', industry: '互联网' },
  { id: 2, name: '李先生', avatar: '李', gender: '男', age: '35岁', phone: '139****1234', source: '直播间弹幕', tags: ['数码控', '换季刚需'], intention: '中意向', status: '已联系', lastContact: '2026-03-29', spend: '¥1,280', interactions: 89, region: '上海', industry: '金融' },
  { id: 3, name: '王小姐', avatar: '王', gender: '女', age: '26岁', phone: '137****9012', source: '关键词搜索', tags: ['时尚达人', '新品优先'], intention: '高意向', status: '已成交', lastContact: '2026-03-28', spend: '¥5,680', interactions: 234, region: '深圳', industry: '设计' },
  { id: 4, name: '赵先生', avatar: '赵', gender: '男', age: '42岁', phone: '136****3456', source: '关注同行', tags: ['企业主', '高净值'], intention: '高意向', status: '意向客户', lastContact: '2026-03-30', spend: '¥12,800', interactions: 67, region: '杭州', industry: '制造业' },
  { id: 5, name: '刘女士', avatar: '刘', gender: '女', age: '31岁', phone: '135****7890', source: '短视频评论', tags: ['母婴用户', '实惠导向'], intention: '低意向', status: '待联系', spend: '¥680', interactions: 34, region: '广州', industry: '教育' },
  { id: 6, name: '陈先生', avatar: '陈', gender: '男', age: '38岁', phone: '134****2345', source: '直播间弹幕', tags: ['品质生活', '高消费'], intention: '中意向', status: '已联系', lastContact: '2026-03-27', spend: '¥3,200', interactions: 112, region: '成都', industry: '医疗' },
  { id: 7, name: '周女士', avatar: '周', gender: '女', age: '29岁', phone: '133****6789', source: '短视频评论', tags: ['美妆爱好者', '活跃用户'], intention: '高意向', status: '意向客户', lastContact: '2026-03-30', spend: '¥1,980', interactions: 178, region: '北京', industry: '媒体' },
  { id: 8, name: '吴先生', avatar: '吴', gender: '男', age: '45岁', phone: '132****0123', source: '关键词搜索', tags: ['企业主', '高净值'], intention: '无意向', status: '已流失', lastContact: '2026-03-20', spend: '¥0', interactions: 12, region: '上海', industry: '贸易' },
]

const tagCategories: TagCategory[] = [
  {
    id: 'behavior',
    name: '行为特征',
    color: '#10B981',
    tags: [
      { id: 't1', name: '活跃用户', color: '#10B981', count: 1247, type: 'auto', description: '30天内有互动行为' },
      { id: 't2', name: '沉默用户', color: '#6B7280', count: 456, type: 'auto', description: '90天无互动' },
      { id: 't3', name: '高互动', color: '#3B82F6', count: 823, type: 'auto', description: '月互动超过50次' },
      { id: 't4', name: '新品优先', color: '#8B5CF6', count: 567, type: 'manual' },
    ]
  },
  {
    id: 'consumption',
    name: '消费能力',
    color: '#F59E0B',
    tags: [
      { id: 't5', name: '高消费', color: '#EF4444', count: 342, type: 'auto', description: '累计消费超过5000元' },
      { id: 't6', name: '中等消费', color: '#F59E0B', count: 1256, type: 'auto', description: '累计消费1000-5000元' },
      { id: 't7', name: '低消费', color: '#10B981', count: 2134, type: 'auto', description: '累计消费低于1000元' },
      { id: 't8', name: '实惠导向', color: '#6B7280', count: 678, type: 'manual' },
    ]
  },
  {
    id: 'interest',
    name: '兴趣偏好',
    color: '#8B5CF6',
    tags: [
      { id: 't9', name: '美妆爱好者', color: '#EC4899', count: 892, type: 'auto' },
      { id: 't10', name: '数码控', color: '#3B82F6', count: 634, type: 'auto' },
      { id: 't11', name: '时尚达人', color: '#8B5CF6', count: 567, type: 'manual' },
      { id: 't12', name: '母婴用户', color: '#F59E0B', count: 423, type: 'auto' },
    ]
  },
  {
    id: 'attribute',
    name: '客户属性',
    color: '#06B6D4',
    tags: [
      { id: 't13', name: '企业主', color: '#0EA5E9', count: 234, type: 'manual' },
      { id: 't14', name: '高净值', color: '#F59E0B', count: 156, type: 'auto' },
      { id: 't15', name: 'VIP客户', color: '#8B5CF6', count: 89, type: 'auto' },
      { id: 't16', name: '新客户', color: '#10B981', count: 567, type: 'auto' },
    ]
  },
]

const autoTagRules: AutoTagRule[] = [
  { id: 'r1', name: '高消费用户识别', condition: '累计消费 > ¥5000', action: '打标', tagName: '高消费', tagColor: '#EF4444', status: '启用', triggeredCount: 342 },
  { id: 'r2', name: '活跃用户识别', condition: '30天互动 > 50次', action: '打标', tagName: '活跃用户', tagColor: '#10B981', status: '启用', triggeredCount: 1247 },
  { id: 'r3', name: '沉默用户识别', condition: '90天无互动', action: '打标', tagName: '沉默用户', tagColor: '#6B7280', status: '启用', triggeredCount: 456 },
  { id: 'r4', name: '企业主识别', condition: '行业包含"企业/公司"', action: '打标', tagName: '企业主', tagColor: '#0EA5E9', status: '停用', triggeredCount: 234 },
  { id: 'r5', name: 'VIP客户识别', condition: '累计消费 > ¥10000', action: '打标', tagName: 'VIP客户', tagColor: '#8B5CF6', status: '启用', triggeredCount: 89 },
]

// Analytics data
const customerDistribution = [
  { name: '高意向', value: 486, color: '#10B981' },
  { name: '中意向', value: 892, color: '#3B82F6' },
  { name: '低意向', value: 478, color: '#F59E0B' },
  { name: '无意向', color: '#6B7280' },
]

const regionDistribution = [
  { region: '华北', count: 1234, color: '#10B981' },
  { region: '华东', count: 2156, color: '#3B82F6' },
  { region: '华南', count: 1876, color: '#8B5CF6' },
  { region: '西南', count: 987, color: '#F59E0B' },
  { region: '其他', count: 654, color: '#6B7280' },
]

const industryDistribution = [
  { industry: '互联网', count: 1823 },
  { industry: '金融', count: 1456 },
  { industry: '制造', count: 1123 },
  { industry: '教育', count: 987 },
  { industry: '医疗', count: 756 },
  { industry: '贸易', count: 654 },
]

const ageDistribution = [
  { age: '18-25', count: 1234, color: '#10B981' },
  { age: '26-35', count: 2156, color: '#3B82F6' },
  { age: '36-45', count: 1567, color: '#8B5CF6' },
  { age: '45+', count: 876, color: '#F59E0B' },
]

const customerTrendData = [
  { month: '10月', 新增: 420, 活跃: 1820, 成交: 89 },
  { month: '11月', 新增: 485, 活跃: 2100, 成交: 102 },
  { month: '12月', 新增: 568, 活跃: 2450, 成交: 128 },
  { month: '1月', 新增: 512, 活跃: 2680, 成交: 145 },
  { month: '2月', 新增: 628, 活跃: 2890, 成交: 167 },
  { month: '3月', 新增: 698, 活跃: 3120, 成交: 186 },
]

const profileRadarData = [
  { subject: '消费能力', A: 85, fullMark: 100 },
  { subject: '互动活跃度', A: 72, fullMark: 100 },
  { subject: '购买意向', A: 68, fullMark: 100 },
  { subject: '复购意愿', A: 78, fullMark: 100 },
  { subject: '社交影响力', A: 55, fullMark: 100 },
]

// ============= Sub Components =============

// Stat Card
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
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        {trend && (
          <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </motion.div>
  )
}

// Intention Badge
function IntentionBadge({ intention }: { intention: Customer['intention'] }) {
  const config = {
    '高意向': { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' },
    '中意向': { bg: 'bg-blue-50', text: 'text-blue-600', dot: 'bg-blue-500' },
    '低意向': { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' },
    '无意向': { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-500' },
  }
  const { bg, text, dot } = config[intention]

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {intention}
    </span>
  )
}

// Status Badge
function StatusBadge({ status }: { status: Customer['status'] }) {
  const config = {
    '待联系': { bg: 'bg-gray-100', text: 'text-gray-600' },
    '已联系': { bg: 'bg-blue-100', text: 'text-blue-600' },
    '意向客户': { bg: 'bg-emerald-100', text: 'text-emerald-600' },
    '已成交': { bg: 'bg-purple-100', text: 'text-purple-600' },
    '已流失': { bg: 'bg-red-100', text: 'text-red-600' },
  }
  const { bg, text } = config[status]

  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {status}
    </span>
  )
}

// Customer Tag
function CustomerTag({ name, color }: { name: string, color: string }) {
  return (
    <span
      className="inline-flex px-2 py-0.5 rounded text-xs font-medium"
      style={{ backgroundColor: `${color}15`, color }}
    >
      {name}
    </span>
  )
}

// ============= Tab 1: 客户列表 =============
function CustomerList() {
  const [keyword, setKeyword] = useState('')
  const [selectedCustomers, setSelectedCustomers] = useState<number[]>([])
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [showTagPanel, setShowTagPanel] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)

  const filteredCustomers = customerListData.filter(c =>
    c.name.includes(keyword) || c.phone.includes(keyword) || c.tags.some(t => t.includes(keyword))
  )

  const toggleCustomer = (id: number) => {
    setSelectedCustomers(prev =>
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selectedCustomers.length === filteredCustomers.length) {
      setSelectedCustomers([])
    } else {
      setSelectedCustomers(filteredCustomers.map(c => c.id))
    }
  }

  const toggleTagFilter = (tagName: string) => {
    setSelectedTags(prev =>
      prev.includes(tagName) ? prev.filter(t => t !== tagName) : [...prev, tagName]
    )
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
              placeholder="搜索客户姓名、手机号、标签..."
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
            <button className="px-5 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Filter className="w-4 h-4" />
              筛选
            </button>
            <button
              onClick={() => setShowTagPanel(true)}
              disabled={selectedCustomers.length === 0}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              <Tag className="w-4 h-4" />
              批量打标 ({selectedCustomers.length})
            </button>
          </div>
        </div>

        {/* Quick Tag Filters */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-500 flex items-center mr-2">快速筛选:</span>
          {['高意向', '已成交', '待联系', '最近7天', '高消费'].map((filter) => (
            <button
              key={filter}
              onClick={() => toggleTagFilter(filter)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                selectedTags.includes(filter)
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="客户总数" value="6,907" icon={Users} color="#10B981" trend="+328" delay={0} />
        <StatCard label="本周新增" value="128" icon={UserPlus} color="#3B82F6" trend="+18" delay={0.1} />
        <StatCard label="意向客户" value="486" icon={Target} color="#F59E0B" trend="+42" delay={0.2} />
        <StatCard label="成交客户" value="128" icon={CheckCircle2} color="#8B5CF6" trend="+15" delay={0.3} />
      </div>

      {/* Customer Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">客户列表</h3>
            <span className="text-sm text-gray-500">共 {filteredCustomers.length} 人</span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出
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
                    checked={selectedCustomers.length === filteredCustomers.length && filteredCustomers.length > 0}
                    onChange={toggleAll}
                    className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                  />
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">客户信息</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">来源</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">标签</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">意向度</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">消费</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCustomers.map((customer, index) => (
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
                        <div className="text-xs text-gray-500">{customer.phone} · {customer.age}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                      {customer.source}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1 flex-wrap max-w-[150px]">
                      {customer.tags.slice(0, 2).map((tag) => (
                        <CustomerTag key={tag} name={tag} color="#8B5CF6" />
                      ))}
                      {customer.tags.length > 2 && (
                        <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-500">
                          +{customer.tags.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <IntentionBadge intention={customer.intention} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={customer.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-sm font-medium text-gray-900">{customer.spend}</div>
                    <div className="text-xs text-gray-500">{customer.interactions}次互动</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1">
                      <button className="p-2 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="编辑">
                        <Edit2 className="w-4 h-4" />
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

        {/* Pagination */}
        <div className="p-4 border-t border-gray-100 flex items-center justify-between">
          <div className="text-sm text-gray-500">
            显示 1-{filteredCustomers.length} 条，共 {filteredCustomers.length} 条
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50" disabled>
              上一页
            </button>
            <button className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-sm">1</button>
            <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">2</button>
            <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">3</button>
            <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
              下一页
            </button>
          </div>
        </div>
      </motion.div>

      {/* Batch Tagging Panel */}
      <AnimatePresence>
        {showTagPanel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowTagPanel(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">批量打标</h3>
                <button onClick={() => setShowTagPanel(false)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-gray-500 mb-4">已选择 {selectedCustomers.length} 位客户</p>

              <div className="space-y-4">
                {tagCategories.slice(0, 2).map((category) => (
                  <div key={category.id}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: category.color }} />
                      <span className="text-sm font-medium text-gray-700">{category.name}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {category.tags.map((tag) => (
                        <button
                          key={tag.id}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all hover:scale-105"
                          style={{ borderColor: tag.color, color: tag.color, backgroundColor: `${tag.color}10` }}
                        >
                          {tag.name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowTagPanel(false)}
                  className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all">
                  确认打标
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ============= Tab 2: 标签体系 =============
function TagSystem() {
  const [expandedCategory, setExpandedCategory] = useState<string | null>('behavior')
  const [showCreateTag, setShowCreateTag] = useState(false)

  const totalTags = tagCategories.reduce((acc, cat) => acc + cat.tags.length, 0)
  const autoTags = tagCategories.reduce((acc, cat) => acc + cat.tags.filter(t => t.type === 'auto').length, 0)

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="标签总数" value={totalTags.toString()} icon={Tag} color="#8B5CF6" delay={0} />
        <StatCard label="自动标签" value={autoTags.toString()} icon={Zap} color="#F59E0B" delay={0.1} />
        <StatCard label="手动标签" value={(totalTags - autoTags).toString()} icon={Edit2} color="#3B82F6" delay={0.2} />
        <StatCard label="覆盖客户" value="5,234" icon={Users} color="#10B981" delay={0.3} />
      </div>

      {/* Auto Tagging Rules */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">自动打标规则</h3>
              <p className="text-xs text-gray-500">基于客户行为自动打标签</p>
            </div>
          </div>
          <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2">
            <Plus className="w-4 h-4" />
            新建规则
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {autoTagRules.map((rule, index) => (
            <motion.div
              key={rule.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.05 }}
              className="p-5 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    rule.status === '启用' ? 'bg-emerald-100' : 'bg-gray-100'
                  }`}>
                    <Zap className={`w-5 h-5 ${rule.status === '启用' ? 'text-emerald-600' : 'text-gray-400'}`} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-gray-900">{rule.name}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        rule.status === '启用' ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {rule.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span>条件: {rule.condition}</span>
                      <ChevronRight className="w-4 h-4" />
                      <span style={{ color: rule.tagColor }}>{rule.tagName}</span>
                      <span className="text-gray-400">|</span>
                      <span>已触发 {rule.triggeredCount} 次</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Tag Categories */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
              <Tag className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">标签分类管理</h3>
              <p className="text-xs text-gray-500">按类别管理客户标签</p>
            </div>
          </div>
          <button
            onClick={() => setShowCreateTag(true)}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            新建标签
          </button>
        </div>

        <div className="divide-y divide-gray-100">
          {tagCategories.map((category, catIndex) => (
            <div key={category.id}>
              <button
                onClick={() => setExpandedCategory(expandedCategory === category.id ? null : category.id)}
                className="w-full p-5 hover:bg-gray-50 transition-colors flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${category.color}15` }}>
                    <Tag className="w-4 h-4" style={{ color: category.color }} />
                  </div>
                  <span className="font-medium text-gray-900">{category.name}</span>
                  <span className="text-sm text-gray-500">({category.tags.length}个标签)</span>
                </div>
                {expandedCategory === category.id ? (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                )}
              </button>

              <AnimatePresence>
                {expandedCategory === category.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {category.tags.map((tag) => (
                        <div
                          key={tag.id}
                          className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: tag.color }}
                              />
                              <span className="font-medium text-gray-900">{tag.name}</span>
                              {tag.type === 'auto' && (
                                <span className="px-1.5 py-0.5 rounded text-xs bg-amber-100 text-amber-600">自动</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">{tag.count} 位客户</span>
                            {tag.description && (
                              <span className="text-xs text-gray-400 truncate max-w-[120px]">{tag.description}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

// ============= Tab 3: 客户分析 =============
function CustomerAnalytics() {
  const [timeRange, setTimeRange] = useState('30d')

  const totalCustomers = customerTrendData.reduce((acc, m) => acc + m.新增, 0)

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="客户总量" value="6,907" icon={Users} color="#10B981" trend="+18.5%" delay={0} />
        <StatCard label="本月新增" value="698" icon={UserPlus} color="#3B82F6" trend="+12.3%" delay={0.1} />
        <StatCard label="活跃客户" value="3,120" icon={UsersRound} color="#8B5CF6" trend="+5.2%" delay={0.2} />
        <StatCard label="平均互动" value="42次" icon={TrendingUp} color="#F59E0B" trend="+8.1%" delay={0.3} />
      </div>

      {/* Customer Trend Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">客户增长趋势</h3>
              <p className="text-xs text-gray-500">客户数量变化趋势</p>
            </div>
          </div>
          <div className="flex bg-gray-100 rounded-xl p-1">
            {[
              { key: '7d', label: '近7天' },
              { key: '30d', label: '近30天' },
              { key: '90d', label: '近90天' }
            ].map((range) => (
              <button
                key={range.key}
                onClick={() => setTimeRange(range.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  timeRange === range.key
                    ? 'bg-white shadow-sm text-gray-900'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={customerTrendData}>
              <defs>
                <linearGradient id="color新增" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="color活跃" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="新增" stroke="#10B981" strokeWidth={2} fill="url(#color新增)" />
              <Area type="monotone" dataKey="活跃" stroke="#3B82F6" strokeWidth={2} fill="url(#color活跃)" />
              <Area type="monotone" dataKey="成交" stroke="#8B5CF6" strokeWidth={2} fill="#8B5CF6" fillOpacity={0.1} />
              <Legend
                formatter={(value) => <span className="text-sm text-gray-600">{value}</span>}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Two Column Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Intention Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center">
                <PieChartIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">意向分布</h3>
                <p className="text-xs text-gray-500">客户意向等级占比</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="w-36 h-36">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: '高意向', value: 486, color: '#10B981' },
                      { name: '中意向', value: 892, color: '#3B82F6' },
                      { name: '低意向', value: 478, color: '#F59E0B' },
                      { name: '无意向', value: 254, color: '#6B7280' },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {[
                      { color: '#10B981' },
                      { color: '#3B82F6' },
                      { color: '#F59E0B' },
                      { color: '#6B7280' },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {[
                { name: '高意向', value: 486, color: '#10B981', percent: '24.3%' },
                { name: '中意向', value: 892, color: '#3B82F6', percent: '44.6%' },
                { name: '低意向', value: 478, color: '#F59E0B', percent: '23.9%' },
                { name: '无意向', value: 254, color: '#6B7280', percent: '12.7%' },
              ].map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: item.percent, backgroundColor: item.color }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-16 text-right">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Age Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">年龄分布</h3>
                <p className="text-xs text-gray-500">客户年龄段统计</p>
              </div>
            </div>
          </div>

          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} />
                <YAxis type="category" dataKey="age" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9CA3AF' }} width={50} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                  {ageDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Customer Profile Radar & Industry */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Customer Profile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">客户画像</h3>
                <p className="text-xs text-gray-500">高意向客户特征分析</p>
              </div>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={profileRadarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12, fill: '#6B7280' }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                <Radar name="客户画像" dataKey="A" stroke="#10B981" fill="#10B981" fillOpacity={0.3} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Industry Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">行业分布</h3>
                <p className="text-xs text-gray-500">客户所在行业占比</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {industryDistribution.map((item, index) => {
              const percent = Math.round((item.count / 2800) * 100)
              const colors = ['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EC4899', '#6366F1']
              return (
                <div key={item.industry} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors[index % colors.length] }} />
                    <span className="text-sm text-gray-600">{item.industry}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%`, backgroundColor: colors[index % colors.length] }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12 text-right">{item.count}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Region Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">地区分布</h3>
              <p className="text-xs text-gray-500">客户地域分布统计</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <TrendingUp className="w-4 h-4" />
              总计 6,907 位客户
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {regionDistribution.map((item, index) => (
            <motion.div
              key={item.region}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 + index * 0.1 }}
              className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all text-center"
            >
              <div
                className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                style={{ backgroundColor: item.color }}
              >
                {item.count.toLocaleString()}
              </div>
              <div className="text-sm font-medium text-gray-900 mb-1">{item.region}</div>
              <div className="text-xs text-gray-500">{((item.count / 6907) * 100).toFixed(1)}%</div>
              <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(item.count / 6907) * 100}%`, backgroundColor: item.color }}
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
const assetTabs = [
  { id: 'customers' as AssetTab, label: '客户列表', icon: Users, description: '管理所有客户信息与标签' },
  { id: 'tags' as AssetTab, label: '标签体系', icon: Tag, description: '创建和管理客户标签体系' },
  { id: 'analytics' as AssetTab, label: '客户分析', icon: PieChart, description: '基于标签分析客户群体特征' },
]

export default function CustomerAssetCenter() {
  const [activeTab, setActiveTab] = useState<AssetTab>('customers')

  return (
    <div className="space-y-6">

      {/* Horizontal Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 p-1.5 inline-flex">
        {assetTabs.map((tab) => {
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
                  layoutId="activeAssetTab"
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
        {assetTabs.find(tab => tab.id === activeTab)?.description}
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
          {activeTab === 'customers' && <CustomerList />}
          {activeTab === 'tags' && <TagSystem />}
          {activeTab === 'analytics' && <CustomerAnalytics />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}