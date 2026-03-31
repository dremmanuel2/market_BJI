'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2, MapPin, BarChart3, Users, Target, Search, Filter,
  Download, RefreshCw, Send, Eye, MoreHorizontal, Play, Pause,
  CheckCircle2, Clock, AlertCircle, TrendingUp, Plus,
  ChevronRight, Globe, Database, Phone, Mail, Map,
  Copy, ExternalLink, Calendar, Star, MessageSquare, UserPlus,
  FileText, ChevronDown, ChevronUp, Banknote, Factory,
  ShoppingCart, Car, Home, Utensils, Shirt, Laptop
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line
} from 'recharts'

// ============= Types =============
type B2BTab = 'enterprise' | 'map' | 'overview'

interface Enterprise {
  id: number
  name: string
  legalPerson: string
  registeredCapital: string
  location: string
  industry: string
  registeredDate: string
  status: '在业' | '存续' | '注销' | '迁出'
  phone?: string
  tags: string[]
}

interface Merchant {
  id: number
  name: string
  category: string
  address: string
  phone: string
  rating: number
  reviews: number
  distance?: string
  tags: string[]
}

interface TaskRecord {
  id: number
  name: string
  type: '企业' | '商家'
  keyword: string
  results: number
  intentResults: number
  status: '采集中' | '已完成' | '已暂停'
  efficiency: string
  createdAt: string
}

// ============= Mock Data =============
const enterpriseListData: Enterprise[] = [
  { id: 1, name: '北京科技有限公司', legalPerson: '张明', registeredCapital: '5000万', location: '北京市朝阳区', industry: '科技服务', registeredDate: '2018-03-15', status: '在业', phone: '010-****1234', tags: ['高新企业', '科技'] },
  { id: 2, name: '上海贸易有限公司', legalPerson: '李华', registeredCapital: '1000万', location: '上海市浦东新区', industry: '国际贸易', registeredDate: '2019-06-20', status: '在业', phone: '021-****5678', tags: ['进出口', '贸易'] },
  { id: 3, name: '深圳智能制造有限公司', legalPerson: '王芳', registeredCapital: '8000万', location: '深圳市南山区', industry: '智能制造', registeredDate: '2017-11-08', status: '在业', phone: '0755-****9012', tags: ['高新技术企业', '制造业'] },
  { id: 4, name: '广州品牌管理有限公司', legalPerson: '陈静', registeredCapital: '2000万', location: '广州市天河区', industry: '品牌管理', registeredDate: '2020-01-10', status: '存续', phone: '020-****3456', tags: ['品牌', '咨询'] },
  { id: 5, name: '杭州网络技术有限公司', legalPerson: '刘强', registeredCapital: '3000万', location: '杭州市西湖区', industry: '信息技术', registeredDate: '2019-08-25', status: '在业', phone: '0571-****7890', tags: ['互联网', '软件'] },
  { id: 6, name: '成都文化传媒有限公司', legalPerson: '赵磊', registeredCapital: '500万', location: '成都市高新区', industry: '文化传媒', registeredDate: '2021-04-18', status: '在业', phone: '028-****2345', tags: ['传媒', '文化'] },
]

const merchantListData: Merchant[] = [
  { id: 1, name: '老北京炸酱面馆', category: '美食', address: '北京市东城区南锣鼓巷15号', phone: '138****1234', rating: 4.8, reviews: 1256, distance: '1.2km', tags: ['北京菜', '老字号'] },
  { id: 2, name: '智能生活数码店', category: '数码', address: '上海市静安区南京西路168号', phone: '139****5678', rating: 4.6, reviews: 892, distance: '2.5km', tags: ['数码', '电子产品'] },
  { id: 3, name: '时尚衣柜女装店', category: '服装', address: '深圳市福田区华强北商业街', phone: '137****9012', rating: 4.7, reviews: 1563, distance: '3.1km', tags: ['女装', '时尚'] },
  { id: 4, name: '健康养生SPA馆', category: '美容', address: '广州市天河区珠江新城花城大道', phone: '136****3456', rating: 4.9, reviews: 678, distance: '1.8km', tags: ['美容', '养生'] },
  { id: 5, name: '亲子儿童乐园', category: '教育', address: '杭州市滨江区星光大道', phone: '135****7890', rating: 4.5, reviews: 2134, distance: '4.2km', tags: ['儿童', '亲子'] },
  { id: 6, name: '汽车维修保养中心', category: '汽车', address: '成都市武侯区武侯大道', phone: '134****2345', rating: 4.4, reviews: 567, distance: '5.6km', tags: ['汽车', '维修'] },
]

const taskRecords: TaskRecord[] = [
  { id: 1, name: '北京科技企业采集', type: '企业', keyword: '科技', results: 1234, intentResults: 89, status: '采集中', efficiency: '78%', createdAt: '2026-03-30' },
  { id: 2, name: '上海餐饮商家采集', type: '商家', keyword: '餐饮', results: 856, intentResults: 56, status: '已完成', efficiency: '92%', createdAt: '2026-03-29' },
  { id: 3, name: '深圳智能制造企业', type: '企业', keyword: '智能制造', results: 2341, intentResults: 167, status: '采集中', efficiency: '65%', createdAt: '2026-03-30' },
]

const trendData = [
  { date: '周一', 企业数: 120, 商家数: 450, 触达数: 89 },
  { date: '周二', 企业数: 148, 商家数: 520, 触达数: 102 },
  { date: '周三', 企业数: 135, 商家数: 480, 触达数: 95 },
  { date: '周四', 企业数: 178, 商家数: 610, 触达数: 128 },
  { date: '周五', 企业数: 189, 商家数: 680, 触达数: 142 },
  { date: '周六', 企业数: 210, 商家数: 750, 触达数: 156 },
  { date: '周日', 企业数: 195, 商家数: 720, 触达数: 148 },
]

const industryDistribution = [
  { name: '科技服务', value: 35, color: '#10B981' },
  { name: '贸易零售', value: 25, color: '#3B82F6' },
  { name: '智能制造', value: 20, color: '#8B5CF6' },
  { name: '品牌咨询', value: 12, color: '#F59E0B' },
  { name: '其他', value: 8, color: '#6B7280' },
]

const regionDistribution = [
  { region: '华北地区', count: 1234, color: '#10B981' },
  { region: '华东地区', count: 2156, color: '#3B82F6' },
  { region: '华南地区', count: 1876, color: '#8B5CF6' },
  { region: '西南地区', count: 987, color: '#F59E0B' },
  { region: '其他地区', count: 654, color: '#6B7280' },
]

const b2bStats = {
  enterprise: [
    { label: '采集任务', value: '12', icon: Building2, color: '#10B981', trend: '+3' },
    { label: '企业总数', value: '6,847', icon: Factory, color: '#3B82F6', trend: '+328' },
    { label: '高意向企业', value: '486', icon: Target, color: '#F59E0B', trend: '+42' },
    { label: '已触达', value: '2,234', icon: Send, color: '#8B5CF6', trend: '+189' },
  ],
  map: [
    { label: '采集任务', value: '8', icon: MapPin, color: '#10B981', trend: '+2' },
    { label: '商家总数', value: '12,847', icon: ShoppingCart, color: '#3B82F6', trend: '+1,128' },
    { label: '高意向商家', value: '1,286', icon: Star, color: '#F59E0B', trend: '+142' },
    { label: '已联系', value: '4,234', icon: Phone, color: '#8B5CF6', trend: '+389' },
  ],
  overview: [
    { label: '本周新增线索', value: '3,175', icon: Users, color: '#10B981', trend: '+18.5%' },
    { label: '累计B端线索', value: '19,286', icon: Building2, color: '#3B82F6', trend: '+12.3%' },
    { label: '触达成功率', value: '68.5%', icon: CheckCircle2, color: '#8B5CF6', trend: '+5.2%' },
    { label: '平均响应时间', value: '4.2h', icon: Clock, color: '#F59E0B', trend: '-15.8%' },
  ]
}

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

// Status Badge Component
function StatusBadge({ status }: { status: Enterprise['status'] }) {
  const config = {
    '在业': { bg: 'bg-emerald-100', text: 'text-emerald-600' },
    '存续': { bg: 'bg-blue-100', text: 'text-blue-600' },
    '注销': { bg: 'bg-red-100', text: 'text-red-600' },
    '迁出': { bg: 'bg-amber-100', text: 'text-amber-600' },
  }
  const { bg, text } = config[status]

  return (
    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${bg} ${text}`}>
      {status}
    </span>
  )
}

// Rating Stars Component
function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3 h-3 ${star <= Math.floor(rating) ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}`}
        />
      ))}
      <span className="text-sm font-medium text-gray-700 ml-1">{rating}</span>
    </div>
  )
}

// Category Icon Component
function CategoryIcon({ category }: { category: string }) {
  const iconMap: Record<string, { icon: React.ElementType, color: string }> = {
    '美食': { icon: Utensils, color: '#F59E0B' },
    '数码': { icon: Laptop, color: '#3B82F6' },
    '服装': { icon: Shirt, color: '#8B5CF6' },
    '美容': { icon: Home, color: '#EC4899' },
    '教育': { icon: Building2, color: '#10B981' },
    '汽车': { icon: Car, color: '#6366F1' },
  }
  const { icon: Icon, color } = iconMap[category] || { icon: ShoppingCart, color: '#6B7280' }

  return (
    <div
      className="w-10 h-10 rounded-xl flex items-center justify-center"
      style={{ backgroundColor: `${color}15` }}
    >
      <Icon className="w-5 h-5" style={{ color }} />
    </div>
  )
}

// ============= Tab 1: 企业获客 =============
function EnterpriseAcquisition() {
  const [keyword, setKeyword] = useState('')
  const [selectedEnterprises, setSelectedEnterprises] = useState<number[]>([])
  const [searchFocused, setSearchFocused] = useState(false)
  const [industryFilter, setIndustryFilter] = useState('全部')
  const [regionFilter, setRegionFilter] = useState('全部')

  const industries = ['全部', '科技服务', '国际贸易', '智能制造', '品牌管理', '信息技术', '文化传媒']
  const regions = ['全部', '北京市', '上海市', '深圳市', '广州市', '杭州市', '成都市']

  const toggleEnterprise = (id: number) => {
    setSelectedEnterprises(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selectedEnterprises.length === enterpriseListData.length) {
      setSelectedEnterprises([])
    } else {
      setSelectedEnterprises(enterpriseListData.map(e => e.id))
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
              placeholder="输入关键词搜索企业名称、法人、所属行业..."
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
          <span className="text-sm text-gray-500 flex items-center">行业:</span>
          {industries.map((industry) => (
            <button
              key={industry}
              onClick={() => setIndustryFilter(industry)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                industryFilter === industry
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {industry}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="text-sm text-gray-500 flex items-center">地区:</span>
          {regions.map((region) => (
            <button
              key={region}
              onClick={() => setRegionFilter(region)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                regionFilter === region
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {b2bStats.enterprise.map((stat, index) => (
          <StatCard key={stat.label} {...stat} delay={index * 0.1} />
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Enterprise List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">企业列表</h3>
              <span className="text-sm text-gray-500">共 {enterpriseListData.length} 家</span>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
                <Download className="w-4 h-4" />
                导出
              </button>
              <button
                disabled={selectedEnterprises.length === 0}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
              >
                <Send className="w-4 h-4" />
                批量触达 ({selectedEnterprises.length})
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
                      checked={selectedEnterprises.length === enterpriseListData.length}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">企业信息</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">注册资本</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">行业</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {enterpriseListData.map((enterprise, index) => (
                  <motion.tr
                    key={enterprise.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <input
                        type="checkbox"
                        checked={selectedEnterprises.includes(enterprise.id)}
                        onChange={() => toggleEnterprise(enterprise.id)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                      />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 text-white flex items-center justify-center font-medium text-sm">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{enterprise.name}</div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {enterprise.location}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-medium text-gray-700">{enterprise.registeredCapital}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                        {enterprise.industry}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={enterprise.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button className="p-2 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="查看详情">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600" title="联系方式">
                          <Phone className="w-4 h-4" />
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
              显示 1-{enterpriseListData.length} 条，共 {enterpriseListData.length} 条
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50" disabled>
                上一页
              </button>
              <button className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-sm">1</button>
              <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
                2
              </button>
              <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
                3
              </button>
              <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50">
                下一页
              </button>
            </div>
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
              {taskRecords.filter(t => t.type === '企业').map((task) => (
                <div key={task.id} className="p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer group">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-emerald-600" />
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
                    <span>企业: {task.results}</span>
                    <span>意向: {task.intentResults}</span>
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
                <Map className="w-4 h-4" />
                <span className="text-sm font-medium">地区筛选</span>
              </button>
              <button className="flex items-center gap-2 p-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors">
                <Building2 className="w-4 h-4" />
                <span className="text-sm font-medium">行业筛选</span>
              </button>
              <button className="flex items-center gap-2 p-3 rounded-xl bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors">
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">批量导出</span>
              </button>
            </div>
          </motion.div>

          {/* Data Source Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl p-5 text-white"
          >
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-5 h-5" />
              <h3 className="font-semibold">数据来源</h3>
            </div>
            <p className="text-sm text-emerald-100 mb-3">
              企业数据对接天眼查API，实时更新企业工商信息
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
              <span>数据真实可靠</span>
              <span className="mx-1">·</span>
              <span>每日更新</span>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

// ============= Tab 2: 地图获客 =============
function MapAcquisition() {
  const [keyword, setKeyword] = useState('')
  const [selectedMerchants, setSelectedMerchants] = useState<number[]>([])
  const [searchFocused, setSearchFocused] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('全部')

  const categories = ['全部', '美食', '数码', '服装', '美容', '教育', '汽车', '家居']

  const toggleMerchant = (id: number) => {
    setSelectedMerchants(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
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
            <MapPin className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${searchFocused ? 'text-emerald-500' : 'text-gray-400'}`} />
            <input
              type="text"
              placeholder="输入关键词搜索商家名称、地址..."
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

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-500 flex items-center">商家分类:</span>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setCategoryFilter(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                categoryFilter === category
                  ? 'bg-emerald-100 text-emerald-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {b2bStats.map.map((stat, index) => (
          <StatCard key={stat.label} {...stat} delay={index * 0.1} />
        ))}
      </div>

      {/* Merchant Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-gray-900">商家列表</h3>
            <span className="text-sm text-gray-500">共 {merchantListData.length} 家</span>
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download className="w-4 h-4" />
              导出联系方式
            </button>
            <button
              disabled={selectedMerchants.length === 0}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              <Send className="w-4 h-4" />
              批量触达 ({selectedMerchants.length})
            </button>
          </div>
        </div>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {merchantListData.map((merchant, index) => (
            <motion.div
              key={merchant.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + index * 0.05 }}
              className="p-4 rounded-xl border border-gray-100 hover:border-emerald-200 hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-3 mb-3">
                <CategoryIcon category={merchant.category} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-gray-900 truncate">{merchant.name}</h4>
                    <input
                      type="checkbox"
                      checked={selectedMerchants.includes(merchant.id)}
                      onChange={() => toggleMerchant(merchant.id)}
                      className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600">{merchant.category}</span>
                    {merchant.distance && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {merchant.distance}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2 mb-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="truncate">{merchant.address}</span>
                </div>
                <div className="flex items-center justify-between">
                  <RatingStars rating={merchant.rating} />
                  <span className="text-xs text-gray-400">{merchant.reviews}条评价</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button className="flex-1 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-1">
                  <Phone className="w-4 h-4" />
                  拨打电话
                </button>
                <button className="px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  <MessageSquare className="w-4 h-4" />
                </button>
                <button className="px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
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
function B2BDataOverview() {
  const [timeRange, setTimeRange] = useState('7d')

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {b2bStats.overview.map((stat, index) => (
          <StatCard key={stat.label} {...stat} delay={index * 0.1} />
        ))}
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
                  <linearGradient id="color企业" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="color商家" x1="0" y1="0" x2="0" y2="1">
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
                <Area type="monotone" dataKey="企业数" stroke="#10B981" strokeWidth={2} fill="url(#color企业)" />
                <Area type="monotone" dataKey="商家数" stroke="#3B82F6" strokeWidth={2} fill="url(#color商家)" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-sm text-gray-600">企业数</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-gray-600">商家数</span>
            </div>
          </div>
        </motion.div>

        {/* Industry Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">行业分布</h3>
                <p className="text-xs text-gray-500">B端客户行业占比</p>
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
                    data={industryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {industryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-3">
              {industryDistribution.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-gray-600">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${item.value}%`, backgroundColor: item.color }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-10 text-right">{item.value}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Region Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
              <Map className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">地区分布</h3>
              <p className="text-xs text-gray-500">B端客户地区分布统计</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <TrendingUp className="w-4 h-4" />
              总计 6,907 家
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {regionDistribution.map((item, index) => (
            <motion.div
              key={item.region}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 + index * 0.1 }}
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

      {/* Intent Analysis */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white rounded-2xl p-6 border border-gray-100"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600">
              <Target className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">意向分析</h3>
              <p className="text-xs text-gray-500">B端客户意向等级分类统计</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { level: '高意向', count: 1786, color: '#10B981', percentage: 25.8 },
            { level: '中意向', count: 2892, color: '#3B82F6', percentage: 41.9 },
            { level: '低意向', count: 1478, color: '#F59E0B', percentage: 21.4 },
            { level: '无意向', count: 751, color: '#6B7280', percentage: 10.9 },
          ].map((item, index) => (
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
                {item.count.toLocaleString()}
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
const b2bTabs = [
  { id: 'enterprise' as B2BTab, label: '企业获客', icon: Building2, description: '从天眼查批量获取精准企业信息' },
  { id: 'map' as B2BTab, label: '地图获客', icon: MapPin, description: '从地图应用批量获取实体商家信息' },
  { id: 'overview' as B2BTab, label: '数据总览', icon: BarChart3, description: '查看B2B获客数据统计与分析' },
]

export default function B2BLeads() {
  const [activeTab, setActiveTab] = useState<B2BTab>('enterprise')

  return (
    <div className="space-y-6">

      {/* Horizontal Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-gray-100 p-1.5 inline-flex">
        {b2bTabs.map((tab) => {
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
                  layoutId="activeB2BTab"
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
        {b2bTabs.find(tab => tab.id === activeTab)?.description}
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
          {activeTab === 'enterprise' && <EnterpriseAcquisition />}
          {activeTab === 'map' && <MapAcquisition />}
          {activeTab === 'overview' && <B2BDataOverview />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
