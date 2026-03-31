'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingCart, Search, Bell, Settings, Plus, RefreshCw, Download,
  Filter, MoreHorizontal, Eye, Edit2, Trash2, Package,
  Clock, CheckCircle2, AlertCircle, TrendingUp, TrendingDown,
  ChevronRight, ChevronDown, X, Save, Webhook, Bell as BellIcon,
  Monitor, User, Users, MessageSquare, Phone, Mail, Zap,
  AlertTriangle, Shield, Activity, Database, Link2, ToggleLeft, ToggleRight,
  Copy, ThumbsUp, Sparkles, ArrowUpRight, ArrowDownRight,
  Calendar, Tag, DollarSign, Send, Pause, Play,
  Brain
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, Legend,
  FunnelChart, Funnel, LabelList
} from 'recharts'

// ============= Types =============
type OrderStatus = '待支付' | '已支付' | '已完成' | '已退款' | '已取消'
type OrderTab = 'orders' | 'extract' | 'push' | 'monitor'
type MonitorStatus = 'monitoring' | 'paused' | 'error'

interface OrderRecord {
  id: string
  customerName: string
  customerAvatar: string
  customerPhone?: string
  product: string
  productType: string
  amount: number
  status: OrderStatus
  createTime: string
  payTime?: string
  completeTime?: string
  platform: string
  channel: string
  intentSignal: string
  intentLevel: '高' | '中' | '低'
  salesRep?: string
  tags: string[]
  notes?: string
  erpSynced: boolean
  erpSyncTime?: string
}

interface MonitorConfig {
  id: number
  name: string
  type: 'private_msg' | 'group_msg' | 'payment_notify'
  target: string
  keywords: string[]
  status: MonitorStatus
  accounts: string[]
  notificationMethods: ('wechat' | 'sms' | 'email' | 'system')[]
  lastTriggerTime?: string
  triggerCount: number
  successCount: number
  createdAt: string
}

interface ERPPushConfig {
  id: number
  name: string
  erpType: '自建ERP' | '用友' | '金蝶' | 'SAP' | '其他'
  endpoint: string
  apiKey: string
  status: 'connected' | 'disconnected' | 'error'
  lastPushTime?: string
  totalPushCount: number
  successRate: number
  autoPush: boolean
  retryEnabled: boolean
  retryTimes: number
}

interface ExtractRule {
  id: number
  name: string
  trigger: string
  pattern: string
  action: 'create_order' | 'notify' | 'tag'
  status: 'active' | 'paused'
  matchCount: number
  accuracy: number
}

interface OrderTrend {
  date: string
  订单数: number
  金额: number
  转化率: number
}

// ============= Mock Data =============
const orderRecords: OrderRecord[] = [
  { id: 'ORD2026033101', customerName: '张女士', customerAvatar: '张', customerPhone: '138****5678', product: 'AI智能营销套餐', productType: '服务', amount: 2980, status: '待支付', createTime: '2026-03-31 10:30', platform: '抖音', channel: '私信', intentSignal: '高意向信号', intentLevel: '高', salesRep: '客服小王', tags: ['高意向', '价格敏感'], erpSynced: false, erpSyncTime: '-' },
  { id: 'ORD2026033102', customerName: '李先生', customerAvatar: '李', product: '基础版服务', productType: '服务', amount: 980, status: '已支付', createTime: '2026-03-31 09:15', payTime: '2026-03-31 09:20', platform: '微信', channel: '群聊', intentSignal: '主动下单', intentLevel: '中', salesRep: '客服小李', tags: ['已成交'], erpSynced: true, erpSyncTime: '2026-03-31 09:21' },
  { id: 'ORD2026033103', customerName: '王小姐', customerAvatar: '王', customerPhone: '139****8765', product: '高级版套餐', productType: '套餐', amount: 5980, status: '已完成', createTime: '2026-03-30 16:45', payTime: '2026-03-30 17:00', completeTime: '2026-03-30 18:30', platform: '小红书', channel: '私信', intentSignal: '已砍价', intentLevel: '高', salesRep: '客服小王', tags: ['已成交', 'VIP'], erpSynced: true, erpSyncTime: '2026-03-30 17:01' },
  { id: 'ORD2026033104', customerName: '赵先生', customerAvatar: '赵', product: 'AI智能营销套餐', productType: '服务', amount: 2980, status: '已退款', createTime: '2026-03-30 14:20', payTime: '2026-03-30 14:30', platform: '抖音', channel: '私信', intentSignal: '犹豫期', intentLevel: '低', salesRep: '客服小张', tags: ['退款'], erpSynced: true, erpSyncTime: '2026-03-30 14:31' },
  { id: 'ORD2026033105', customerName: '刘女士', customerAvatar: '刘', customerPhone: '137****2345', product: '企业定制版', productType: '定制', amount: 15800, status: '已支付', createTime: '2026-03-29 11:00', payTime: '2026-03-29 11:30', platform: '微信', channel: '私聊', intentSignal: '高意向信号', intentLevel: '高', salesRep: '客服小丽', tags: ['高意向', '企业客户'], erpSynced: true, erpSyncTime: '2026-03-29 11:31' },
  { id: 'ORD2026033106', customerName: '陈先生', customerAvatar: '陈', product: '体验版套餐', productType: '套餐', amount: 398, status: '待支付', createTime: '2026-03-29 10:00', platform: '抖音', channel: '私信', intentSignal: '价格咨询', intentLevel: '中', tags: ['价格咨询'], erpSynced: false, erpSyncTime: '-' },
  { id: 'ORD2026033107', customerName: '周女士', customerAvatar: '周', product: 'AI写作助手', productType: '工具', amount: 1280, status: '已完成', createTime: '2026-03-28 15:30', payTime: '2026-03-28 15:45', completeTime: '2026-03-28 16:00', platform: '微信', channel: '私聊', intentSignal: '主动购买', intentLevel: '高', salesRep: '客服小李', tags: ['已成交'], erpSynced: true, erpSyncTime: '2026-03-28 15:46' },
  { id: 'ORD2026033108', customerName: '吴先生', customerAvatar: '吴', product: '数据分析套餐', productType: '服务', amount: 3980, status: '已取消', createTime: '2026-03-28 09:00', platform: '快手', channel: '私信', intentSignal: '对比考虑', intentLevel: '低', tags: ['已取消'], erpSynced: false, erpSyncTime: '-' },
]

const monitorConfigs: MonitorConfig[] = [
  { id: 1, name: '抖音私信订单监控', type: 'private_msg', target: '抖音官方账号', keywords: ['购买', '下单', '转账', '付款'], status: 'monitoring', accounts: ['抖音官方号01', '抖音官方号02'], notificationMethods: ['wechat', 'system'], lastTriggerTime: '2026-03-31 10:25', triggerCount: 156, successCount: 152, createdAt: '2026-03-01' },
  { id: 2, name: '微信私聊订单监控', type: 'private_msg', target: '企业微信号', keywords: ['购买', '下单', '汇款'], status: 'monitoring', accounts: ['企微-客服01', '企微-客服02'], notificationMethods: ['wechat', 'sms'], lastTriggerTime: '2026-03-31 09:45', triggerCount: 89, successCount: 87, createdAt: '2026-03-05' },
  { id: 3, name: '群聊订单通知', type: 'group_msg', target: 'VIP客户群', keywords: ['已转账', '付款成功', '下单'], status: 'paused', accounts: ['VIP福利群', '客户交流群'], notificationMethods: ['system'], triggerCount: 45, successCount: 42, createdAt: '2026-03-10' },
  { id: 4, name: '支付回调监控', type: 'payment_notify', target: '支付系统', keywords: ['支付成功', '到账通知'], status: 'monitoring', accounts: ['支付平台'], notificationMethods: ['wechat', 'email', 'sms'], lastTriggerTime: '2026-03-31 10:30', triggerCount: 234, successCount: 234, createdAt: '2026-03-01' },
]

const erpPushConfigs: ERPPushConfig[] = [
  { id: 1, name: '生产环境ERP', erpType: '用友', endpoint: 'https://erp.company.com/api/orders', apiKey: '****...****', status: 'connected', lastPushTime: '2026-03-31 10:30', totalPushCount: 1256, successRate: 99.2, autoPush: true, retryEnabled: true, retryTimes: 3 },
  { id: 2, name: '测试环境ERP', erpType: '金蝶', endpoint: 'https://test-erp.company.com/api', apiKey: '****...****', status: 'connected', lastPushTime: '2026-03-30 18:00', totalPushCount: 456, successRate: 98.5, autoPush: false, retryEnabled: true, retryTimes: 2 },
]

const extractRules: ExtractRule[] = [
  { id: 1, name: '价格确认提取', trigger: '客户发送"多少钱"', pattern: '.*多少钱.*', action: 'create_order', status: 'active', matchCount: 234, accuracy: 95 },
  { id: 2, name: '下单意向提取', trigger: '客户发送"购买"或"下单"', pattern: '.*(购买|下单).*', action: 'create_order', status: 'active', matchCount: 156, accuracy: 92 },
  { id: 3, name: '转账确认提取', trigger: '客户发送"已转账"或"转了"', pattern: '.*(已转账|转了|转账).*', action: 'notify', status: 'active', matchCount: 89, accuracy: 98 },
  { id: 4, name: '高意向客户标记', trigger: '连续3次以上咨询', pattern: '连续.*次.*咨询', action: 'tag', status: 'active', matchCount: 67, accuracy: 88 },
]

const orderTrendData: OrderTrend[] = [
  { date: '周一', 订单数: 12, 金额: 35800, 转化率: 8.5 },
  { date: '周二', 订单数: 18, 金额: 52600, 转化率: 9.2 },
  { date: '周三', 订单数: 15, 金额: 44200, 转化率: 8.8 },
  { date: '周四', 订单数: 22, 金额: 65800, 转化率: 10.1 },
  { date: '周五', 订单数: 28, 金额: 82400, 转化率: 11.5 },
  { date: '周六', 订单数: 25, 金额: 73800, 转化率: 10.8 },
  { date: '周日', 订单数: 20, 金额: 59200, 转化率: 9.6 },
]

const statusDistribution = [
  { name: '已完成', value: 65, color: '#10B981' },
  { name: '已支付', value: 20, color: '#3B82F6' },
  { name: '待支付', value: 10, color: '#F59E0B' },
  { name: '已退款', value: 5, color: '#EF4444' },
]

// ============= Sub Components =============

function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    '待支付': 'bg-yellow-100 text-yellow-700',
    '已支付': 'bg-blue-100 text-blue-700',
    '已完成': 'bg-green-100 text-green-700',
    '已退款': 'bg-red-100 text-red-700',
    '已取消': 'bg-gray-100 text-gray-600',
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status]}`}>
      {status}
    </span>
  )
}

function IntentBadge({ level }: { level: '高' | '中' | '低' }) {
  const styles = {
    高: 'bg-green-100 text-green-700',
    中: 'bg-yellow-100 text-yellow-700',
    低: 'bg-gray-100 text-gray-600'
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[level]}`}>
      {level}意向
    </span>
  )
}

function MonitorStatusBadge({ status }: { status: MonitorStatus }) {
  const styles: Record<MonitorStatus, { bg: string; text: string; dot: string }> = {
    monitoring: { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500 animate-pulse' },
    paused: { bg: 'bg-gray-50', text: 'text-gray-600', dot: 'bg-gray-400' },
    error: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  }
  const labels: Record<MonitorStatus, string> = {
    monitoring: '监控中',
    paused: '已暂停',
    error: '异常'
  }
  const s = styles[status]
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.bg} ${s.text}`}>
      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1 ${s.dot}`} />
      {labels[status]}
    </span>
  )
}

function StatCard({ label, value, change, trend, icon: Icon, color, delay = 0 }: {
  label: string
  value: string | number
  change?: string
  trend?: 'up' | 'down'
  icon: React.ElementType
  color: string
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
        {change && (
          <span className={`text-xs font-medium px-2 py-1 rounded-full flex items-center gap-0.5 ${
            trend === 'up' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
          }`}>
            {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {change}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </motion.div>
  )
}

function OrderRow({ order, onView, onEdit }: { order: OrderRecord; onView: () => void; onEdit: () => void }) {
  return (
    <tr className="hover:bg-gray-50 transition-colors group">
      <td className="px-4 py-3 whitespace-nowrap">
        <span className="text-sm font-mono text-gray-600">{order.id}</span>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-medium">
            {order.customerAvatar}
          </div>
          <div>
            <span className="text-sm font-medium text-gray-900">{order.customerName}</span>
            {order.customerPhone && <div className="text-xs text-gray-500">{order.customerPhone}</div>}
          </div>
        </div>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <span className="text-sm text-gray-900">{order.product}</span>
        <div className="text-xs text-gray-500">{order.productType}</div>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <span className="text-sm font-bold text-gray-900">¥{order.amount.toLocaleString()}</span>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <StatusBadge status={order.status} />
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <IntentBadge level={order.intentLevel} />
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${order.erpSynced ? 'bg-green-500' : 'bg-gray-300'}`} />
          <span className="text-xs text-gray-500">{order.erpSynced ? '已同步' : '未同步'}</span>
        </div>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <span className="text-xs text-gray-500">{order.platform}</span>
        <div className="text-xs text-gray-400">{order.channel}</div>
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="text-xs text-gray-500">{order.createTime}</div>
        {order.payTime && <div className="text-xs text-gray-400">支付: {order.payTime}</div>}
      </td>
      <td className="px-4 py-3 whitespace-nowrap">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onView}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            title="查看详情"
          >
            <Eye className="w-4 h-4 text-gray-500" />
          </button>
          <button
            onClick={onEdit}
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            title="编辑"
          >
            <Edit2 className="w-4 h-4 text-gray-500" />
          </button>
          <button
            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
            title="删除"
          >
            <Trash2 className="w-4 h-4 text-red-400" />
          </button>
        </div>
      </td>
    </tr>
  )
}

function MonitorCard({ config, onToggle }: { config: MonitorConfig; onToggle: () => void }) {
  const [enabled, setEnabled] = useState(config.status === 'monitoring')
  const [expanded, setExpanded] = useState(false)

  const typeLabels = {
    private_msg: '私信监控',
    group_msg: '群聊监控',
    payment_notify: '支付回调'
  }

  const methodLabels = {
    wechat: '微信',
    sms: '短信',
    email: '邮件',
    system: '系统通知'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-all"
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <button onClick={() => { setEnabled(!enabled); onToggle(); }}>
              {enabled ? (
                <ToggleRight className="w-10 h-6 text-green-500" />
              ) : (
                <ToggleLeft className="w-10 h-6 text-gray-300" />
              )}
            </button>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-gray-900">{config.name}</h4>
                <MonitorStatusBadge status={enabled ? 'monitoring' : 'paused'} />
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
                <span className="flex items-center gap-1">
                  <Monitor className="w-3.5 h-3.5" />
                  {typeLabels[config.type]}
                </span>
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" />
                  {config.accounts.length}个账号
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {config.keywords.map((kw, i) => (
                  <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <Edit2 className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Activity className="w-3.5 h-3.5" />
            <span>触发 {config.triggerCount} 次</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
            <span>成功 {config.successCount} 次</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Clock className="w-3.5 h-3.5" />
            <span>最近 {config.lastTriggerTime || '-'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {config.notificationMethods.map((m) => (
              <span key={m} className="px-2 py-0.5 bg-blue-50 text-blue-600 text-xs rounded">
                {methodLabels[m]}
              </span>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-gray-100 bg-gray-50 p-5"
          >
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-xs font-medium text-gray-500 mb-2">监控目标</div>
                <div className="p-3 bg-white rounded-xl border border-gray-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Link2 className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">{config.target}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-2">监控账号:</div>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {config.accounts.map((acc, i) => (
                      <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">
                        {acc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-gray-500 mb-2">通知配置</div>
                <div className="p-3 bg-white rounded-xl border border-gray-200">
                  <div className="flex flex-wrap gap-2">
                    {config.notificationMethods.map((m) => (
                      <span key={m} className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs rounded-lg flex items-center gap-1">
                        {m === 'wechat' && <MessageSquare className="w-3 h-3" />}
                        {m === 'sms' && <Phone className="w-3 h-3" />}
                        {m === 'email' && <Mail className="w-3 h-3" />}
                        {m === 'system' && <BellIcon className="w-3 h-3" />}
                        {methodLabels[m]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 transition-colors">
                编辑
              </button>
              <button className="px-3 py-1.5 bg-red-50 hover:bg-red-100 rounded-lg text-xs font-medium text-red-600 transition-colors">
                删除
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function ERPPushCard({ config, onEdit }: { config: ERPPushConfig; onEdit: () => void }) {
  const [enabled, setEnabled] = useState(config.autoPush)

  const statusStyles = {
    connected: { bg: 'bg-green-50', text: 'text-green-700', icon: CheckCircle2 },
    disconnected: { bg: 'bg-gray-50', text: 'text-gray-600', icon: AlertCircle },
    error: { bg: 'bg-red-50', text: 'text-red-700', icon: AlertTriangle },
  }

  const s = statusStyles[config.status]
  const StatusIcon = s.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.bg}`}>
            <Webhook className={`w-5 h-5 ${s.text}`} />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{config.name}</h4>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-0.5 ${s.bg} ${s.text} text-xs rounded`}>
                <StatusIcon className="w-3 h-3 inline mr-1" />
                {config.status === 'connected' ? '已连接' : config.status === 'disconnected' ? '未连接' : '异常'}
              </span>
              <span className="text-xs text-gray-500">{config.erpType}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEnabled(!enabled)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <span className="text-xs font-medium text-gray-600">自动推送</span>
            {enabled ? (
              <ToggleRight className="w-5 h-3 text-green-500" />
            ) : (
              <ToggleLeft className="w-5 h-3 text-gray-300" />
            )}
          </button>
          <button onClick={onEdit} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Edit2 className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      <div className="p-3 bg-gray-50 rounded-xl mb-4">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
          <Link2 className="w-3 h-3" />
          <span>接口地址</span>
        </div>
        <div className="text-sm font-mono text-gray-700 truncate">{config.endpoint}</div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-lg font-bold text-gray-900">{config.totalPushCount}</div>
          <div className="text-xs text-gray-500">推送总数</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-lg font-bold text-green-600">{config.successRate}%</div>
          <div className="text-xs text-gray-500">成功率</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-lg font-bold text-gray-900">{config.retryTimes}</div>
          <div className="text-xs text-gray-500">重试次数</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-xs text-gray-500 truncate">{config.lastPushTime || '-'}</div>
          <div className="text-xs text-gray-500">最后推送</div>
        </div>
      </div>

      <button className="w-full mt-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm">
        <Send className="w-4 h-4" />
        测试推送
      </button>
    </motion.div>
  )
}


// ============= Main Component =============

export default function OrderManagement() {
  const [activeTab, setActiveTab] = useState<OrderTab>('orders')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('全部')
  const [extractMode] = useState<'ai'>('ai')
  const [showAddMonitorModal, setShowAddMonitorModal] = useState(false)
  const [showEditERPModal, setShowEditERPModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null)
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false)

  const tabs = [
    { id: 'orders', label: '订单列表', icon: ShoppingCart, count: orderRecords.length },
    { id: 'extract', label: '订单提取', icon: Filter, count: extractRules.length },
    { id: 'push', label: 'ERP推送', icon: Webhook, count: erpPushConfigs.length },
    { id: 'monitor', label: '监听配置', icon: Monitor, count: monitorConfigs.length },
  ] as const

  const filteredOrders = orderRecords.filter(order => {
    if (filterStatus !== '全部' && order.status !== filterStatus) return false
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase()
      return (
        order.id.toLowerCase().includes(kw) ||
        order.customerName.toLowerCase().includes(kw) ||
        order.product.toLowerCase().includes(kw)
      )
    }
    return true
  })

  const statsCards = [
    { label: '今日订单', value: '28', change: '+15', trend: 'up' as const, icon: ShoppingCart, color: '#F59E0B' },
    { label: '今日销售额', value: '¥82,400', change: '+23.5%', trend: 'up' as const, icon: DollarSign, color: '#10B981' },
    { label: '待支付', value: '5', change: '-2', trend: 'up' as const, icon: Clock, color: '#EF4444' },
    { label: '转化率', value: '11.5%', change: '+1.2%', trend: 'up' as const, icon: TrendingUp, color: '#3B82F6' },
    { label: 'ERP同步', value: '156', change: '+12', trend: 'up' as const, icon: CheckCircle2, color: '#8B5CF6' },
    { label: '监听触发', value: '524', change: '+38', trend: 'up' as const, icon: Activity, color: '#06B6D4' },
  ]

  const handleViewOrder = (order: OrderRecord) => {
    setSelectedOrder(order)
    setShowOrderDetailModal(true)
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                  activeTab === tab.id ? 'bg-white/20' : 'bg-gray-200'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索订单..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 w-56"
              />
            </div>
            <button className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
            <button className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              <Settings className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-6 gap-4">
          {statsCards.map((stat, index) => (
            <StatCard key={stat.label} {...stat} delay={index * 0.08} />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto px-6 pb-6">
        <AnimatePresence mode="wait">
          {activeTab === 'orders' && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {/* Filters & Actions */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">状态筛选:</span>
                    {['全部', '待支付', '已支付', '已完成', '已退款', '已取消'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          filterStatus === status
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 flex items-center gap-1 transition-colors">
                      <Download className="w-3.5 h-3.5" />
                      导出
                    </button>
                    <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 flex items-center gap-1 transition-colors">
                      <RefreshCw className="w-3.5 h-3.5" />
                      刷新
                    </button>
                    <button className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition-all shadow-sm">
                      <Plus className="w-3.5 h-3.5" />
                      手动添加
                    </button>
                  </div>
                </div>
              </div>

              {/* Order Table */}
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">订单号</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">客户</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">产品</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">金额</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">意向</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ERP</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">来源</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">时间</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredOrders.map((order) => (
                        <OrderRow
                          key={order.id}
                          order={order}
                          onView={() => handleViewOrder(order)}
                          onEdit={() => handleViewOrder(order)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredOrders.length === 0 && (
                  <div className="text-center py-12">
                    <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">暂无订单数据</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'extract' && (
            <motion.div
              key="extract"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              {/* AI Extract Header */}
              <div className="bg-white rounded-2xl border border-gray-100 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">AI智能提取订单</h3>
                      <p className="text-xs text-gray-500">基于大模型分析对话内容，智能识别购买意向</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    AI智能分析聊天内容提取订单
                  </div>
                </div>
              </div>

              {/* AI Extract Content */}
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-8">
                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">AI智能提取订单</h3>
                        <p className="text-xs text-gray-500 mt-1">基于大模型分析对话内容，智能识别购买意向</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 flex items-center gap-1 transition-colors">
                          <RefreshCw className="w-3.5 h-3.5" />
                          刷新
                        </button>
                        <button className="px-3 py-1.5 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition-all shadow-sm">
                          <Zap className="w-3.5 h-3.5" />
                          开始分析
                        </button>
                      </div>
                    </div>

                    {/* AI Analysis Preview */}
                    <div className="space-y-4">
                      <div className="p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-100">
                        <div className="flex items-center gap-2 mb-3">
                          <Brain className="w-5 h-5 text-purple-600" />
                          <span className="text-sm font-medium text-purple-700">AI分析引擎</span>
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">运行中</span>
                        </div>
                        <div className="grid grid-cols-4 gap-3">
                          <div className="text-center p-3 bg-white/80 rounded-xl">
                            <div className="text-lg font-bold text-purple-600">1,234</div>
                            <div className="text-xs text-gray-500">已分析对话</div>
                          </div>
                          <div className="text-center p-3 bg-white/80 rounded-xl">
                            <div className="text-lg font-bold text-green-600">98.5%</div>
                            <div className="text-xs text-gray-500">识别准确率</div>
                          </div>
                          <div className="text-center p-3 bg-white/80 rounded-xl">
                            <div className="text-lg font-bold text-amber-600">89</div>
                            <div className="text-xs text-gray-500">新发现订单</div>
                          </div>
                          <div className="text-center p-3 bg-white/80 rounded-xl">
                            <div className="text-lg font-bold text-gray-600">3.2s</div>
                            <div className="text-xs text-gray-500">平均耗时</div>
                          </div>
                        </div>
                      </div>

                      {/* AI Extracted Orders Preview */}
                      <div className="border border-gray-200 rounded-xl overflow-hidden">
                        <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                          <span className="text-sm font-medium text-gray-700">AI提取结果预览</span>
                          <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">89条待确认</span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">客户</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">产品编号</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">产品名称</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">数量</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">价格</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">来源</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">置信度</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">操作</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {[
                                { customer: '张女士', platform: '微信', productId: 'P001', productName: 'AI智能营销套餐', quantity: 1, price: 2980, confidence: 96, time: '10:30' },
                                { customer: '李先生', platform: '小红书', productId: 'P002', productName: '基础版服务', quantity: 1, price: 980, confidence: 98, time: '10:25' },
                                { customer: '王小姐', platform: '微信', productId: 'P003', productName: '高级版套餐', quantity: 2, price: 5980, confidence: 94, time: '10:20' },
                                { customer: '赵先生', platform: '抖音', productId: 'P001', productName: 'AI智能营销套餐', quantity: 1, price: 2980, confidence: 92, time: '10:15' },
                              ].map((item, i) => (
                                <tr key={i} className="hover:bg-gray-50 transition-colors">
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-medium">
                                        {item.customer.charAt(0)}
                                      </div>
                                      <span className="text-sm font-medium text-gray-900">{item.customer}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="text-sm font-mono text-gray-600">{item.productId}</span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="text-sm text-gray-900">{item.productName}</span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="text-sm text-gray-900">{item.quantity}</span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="text-sm font-bold text-amber-600">¥{item.price.toLocaleString()}</span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 text-xs rounded">{item.platform}</span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <div className="w-16 bg-gray-200 rounded-full h-1.5">
                                        <div
                                          className="bg-green-500 h-1.5 rounded-full"
                                          style={{ width: `${item.confidence}%` }}
                                        />
                                      </div>
                                      <span className="text-sm font-medium text-green-600">{item.confidence}%</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3">
                                    <button className="px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-medium rounded-lg transition-colors">
                                      确认
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <button className="w-full py-3 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-sm">
                        <CheckCircle2 className="w-4 h-4" />
                        确认全部 ({4}条)
                      </button>
                    </div>
                  </div>
                </div>

                {/* AI Extract Stats */}
                <div className="col-span-4 space-y-4">
                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-4">AI提取统计</h3>
                    <div className="space-y-4">
                      <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl">
                        <div className="text-3xl font-bold text-purple-600">89</div>
                        <div className="text-sm text-gray-500">本月AI提取订单</div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="text-center p-3 bg-gray-50 rounded-xl">
                          <div className="text-lg font-bold text-purple-600">98.5%</div>
                          <div className="text-xs text-gray-500">识别准确率</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 rounded-xl">
                          <div className="text-lg font-bold text-gray-900">2.1s</div>
                          <div className="text-xs text-gray-500">平均耗时</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-semibold text-gray-900 mb-4">AI模型配置</h3>
                    <div className="space-y-3">
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-700">当前模型</span>
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded">Qwen3.5</span>
                        </div>
                        <div className="text-xs text-gray-500">基于海量销售对话数据微调</div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-700">识别灵敏度</span>
                          <span className="text-sm font-medium text-gray-900">高</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-1.5 rounded-full" style={{ width: '75%' }} />
                        </div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-700">自动确认阈值</span>
                          <span className="text-sm font-medium text-gray-900">95%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                          <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-1.5 rounded-full" style={{ width: '95%' }} />
                        </div>
                      </div>
                    </div>
                    <button className="w-full mt-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-medium text-gray-600 transition-colors">
                      配置AI模型
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'push' && (
            <motion.div
              key="push"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-3 gap-6">
                {erpPushConfigs.map((config) => (
                  <ERPPushCard
                    key={config.id}
                    config={config}
                    onEdit={() => setShowEditERPModal(true)}
                  />
                ))}

                {/* Add New ERP */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-5 flex flex-col items-center justify-center min-h-[300px] hover:border-amber-300 transition-colors cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                    <Plus className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-600 mb-1">添加ERP配置</p>
                  <p className="text-xs text-gray-400">连接新的ERP系统</p>
                </motion.div>
              </div>

              {/* Push Log */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">推送日志</h3>
                  <button className="text-xs text-amber-600 hover:text-amber-700">查看全部</button>
                </div>
                <div className="space-y-2">
                  {[
                    { time: '2026-03-31 10:30:25', order: 'ORD2026033101', erp: '生产环境ERP', status: 'success', msg: '推送成功' },
                    { time: '2026-03-31 10:28:12', order: 'ORD2026033102', erp: '生产环境ERP', status: 'success', msg: '推送成功' },
                    { time: '2026-03-31 10:25:08', order: 'ORD2026033005', erp: '测试环境ERP', status: 'success', msg: '推送成功' },
                    { time: '2026-03-31 09:15:33', order: 'ORD2026033006', erp: '生产环境ERP', status: 'retry', msg: '推送失败，重试中(2/3)' },
                  ].map((log, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white">
                        {log.status === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono text-gray-700">{log.order}</span>
                          <span className="text-xs text-gray-400">→</span>
                          <span className="text-xs text-gray-600">{log.erp}</span>
                        </div>
                        <div className="text-xs text-gray-500">{log.msg}</div>
                      </div>
                      <span className="text-xs text-gray-400">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'monitor' && (
            <motion.div
              key="monitor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                    <span className="text-sm text-gray-600">3个监控任务运行中</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowAddMonitorModal(true)}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-all shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  添加监听
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {monitorConfigs.map((config, index) => (
                  <MonitorCard
                    key={config.id}
                    config={config}
                    onToggle={() => {}}
                  />
                ))}
              </div>

              {/* Monitor Overview */}
              <div className="bg-white rounded-2xl border border-gray-100 p-5">
                <h3 className="font-semibold text-gray-900 mb-4">监听概览</h3>
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100">
                    <div className="text-2xl font-bold text-green-600">524</div>
                    <div className="text-xs text-gray-500 mt-1">今日触发</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                    <div className="text-2xl font-bold text-blue-600">98.5%</div>
                    <div className="text-xs text-gray-500 mt-1">识别准确率</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                    <div className="text-2xl font-bold text-purple-600">2.1s</div>
                    <div className="text-xs text-gray-500 mt-1">平均响应时间</div>
                  </div>
                  <div className="text-center p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-100">
                    <div className="text-2xl font-bold text-amber-600">0</div>
                    <div className="text-xs text-gray-500 mt-1">异常监控</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {showOrderDetailModal && selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setShowOrderDetailModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-[600px] shadow-xl max-h-[80vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">订单详情</h3>
                <button
                  onClick={() => setShowOrderDetailModal(false)}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
                    {selectedOrder.customerAvatar}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">{selectedOrder.customerName}</span>
                      <IntentBadge level={selectedOrder.intentLevel} />
                      <StatusBadge status={selectedOrder.status} />
                    </div>
                    {selectedOrder.customerPhone && (
                      <div className="text-sm text-gray-500">{selectedOrder.customerPhone}</div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">订单号</div>
                    <div className="text-sm font-mono text-gray-900">{selectedOrder.id}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">产品</div>
                    <div className="text-sm font-medium text-gray-900">{selectedOrder.product}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">金额</div>
                    <div className="text-lg font-bold text-amber-600">¥{selectedOrder.amount.toLocaleString()}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">来源</div>
                    <div className="text-sm text-gray-900">{selectedOrder.platform} · {selectedOrder.channel}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">创建时间</div>
                    <div className="text-sm text-gray-900">{selectedOrder.createTime}</div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">ERP同步</div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${selectedOrder.erpSynced ? 'bg-green-500' : 'bg-gray-300'}`} />
                      <span className="text-sm text-gray-900">{selectedOrder.erpSynced ? '已同步' : '未同步'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="text-xs text-gray-500 mb-2">意向信号</div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 bg-green-50 text-green-700 text-sm rounded-lg">{selectedOrder.intentSignal}</span>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl">
                  <div className="text-xs text-gray-500 mb-2">标签</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedOrder.tags.map((tag, i) => (
                      <span key={i} className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-lg">{tag}</span>
                    ))}
                  </div>
                </div>

                {selectedOrder.salesRep && (
                  <div className="p-3 bg-gray-50 rounded-xl">
                    <div className="text-xs text-gray-500 mb-1">跟进客服</div>
                    <div className="text-sm text-gray-900">{selectedOrder.salesRep}</div>
                  </div>
                )}
              </div>
              <div className="p-5 border-t border-gray-100 flex justify-end gap-3">
                <button
                  onClick={() => setShowOrderDetailModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors"
                >
                  关闭
                </button>
                <button className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm">
                  编辑订单
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Monitor Modal */}
      <AnimatePresence>
        {showAddMonitorModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setShowAddMonitorModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl w-[600px] shadow-xl max-h-[85vh] overflow-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h3 className="text-lg font-semibold text-gray-900">添加监听配置</h3>
                <button
                  onClick={() => setShowAddMonitorModal(false)}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">配置名称</label>
                  <input
                    type="text"
                    placeholder="例如：抖音私信订单监控"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">监控类型</label>
                  <select className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500">
                    <option value="private_msg">私信监控</option>
                    <option value="group_msg">群聊监控</option>
                    <option value="payment_notify">支付回调</option>
                  </select>
                </div>

                {/* 监听时间范围 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">监听时间范围</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="time"
                        defaultValue="09:00"
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      />
                    </div>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="time"
                        defaultValue="22:00"
                        className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>

                {/* 监听好友/群聊 */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    监听好友/群聊
                    <span className="text-gray-400 font-normal ml-1">(可多选)</span>
                  </label>
                  <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-700">已选择 4 个好友/群聊</span>
                      </div>
                      <button className="text-xs text-purple-600 hover:text-purple-700 font-medium">选择</button>
                    </div>
                    <div className="p-3 space-y-2">
                      {[
                        { name: '张女士', type: 'friend', avatar: '张', platform: '抖音' },
                        { name: '李先生', type: 'friend', avatar: '李', platform: '快手' },
                        { name: 'VIP客户群', type: 'group', avatar: 'V', platform: '微信' },
                        { name: '客户交流群', type: 'group', avatar: '客', platform: '微信' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-medium">
                            {item.avatar}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-900">{item.name}</span>
                              <span className={`px-1.5 py-0.5 text-xs rounded ${item.type === 'friend' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                                {item.type === 'friend' ? '好友' : '群聊'}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500">{item.platform}</div>
                          </div>
                          <button className="p-1 hover:bg-gray-200 rounded transition-colors">
                            <X className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">触发关键词</label>
                  <input
                    type="text"
                    placeholder="多个关键词用逗号分隔，如：购买、下单、转账"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">通知方式</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'wechat', label: '微信', icon: MessageSquare },
                      { id: 'sms', label: '短信', icon: Phone },
                      { id: 'email', label: '邮件', icon: Mail },
                      { id: 'system', label: '系统通知', icon: BellIcon },
                    ].map((m) => (
                      <label key={m.id} className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                        <input type="checkbox" className="w-4 h-4 rounded border-gray-300" defaultChecked={m.id === 'system'} />
                        <m.icon className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-700">{m.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="p-5 border-t border-gray-100 flex justify-end gap-3 sticky bottom-0 bg-white">
                <button
                  onClick={() => setShowAddMonitorModal(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors"
                >
                  取消
                </button>
                <button className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-sm font-medium transition-all shadow-sm">
                  保存配置
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
