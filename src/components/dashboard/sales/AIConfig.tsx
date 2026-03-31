'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, Sparkles, MessageSquare, Settings, Plus, Search, Bell,
  Clock, TrendingUp, CheckCircle2, AlertCircle, MoreHorizontal,
  Zap, Send, Copy, ThumbsUp, ThumbsDown, Edit2, Trash2,
  ToggleLeft, ToggleRight, Filter, Download, RefreshCw,
  ChevronDown, ChevronRight, Users, BarChart3, Shield,
  MessageCircle, Star, Volume2, Play, Pause, Save
} from 'lucide-react'

// ============= Types =============
type RuleStatus = '启用' | '停用' | '待配置'
type RulePriority = 1 | 2 | 3 | 4 | 5

interface AIConfigRule {
  id: number
  name: string
  trigger: string
  triggerType: 'keyword' | 'pattern' | 'behavior'
  action: string
  actionType: 'reply' | 'tag' | 'notify' | 'route' | 'block'
  template: string
  status: RuleStatus
  priority: RulePriority
  matchCount: number
  successRate: number
  avgResponseTime: string
  lastModified: string
  category: string
}

interface QuickReplyTemplate {
  id: number
  keyword: string
  content: string
  category: string
  usageCount: number
  effectScore: number
  lastUsed: string
  isAI: boolean
}

interface SensitiveWord {
  id: number
  word: string
  action: 'block' | 'warn' | 'replace'
  count: number
}

interface AIPerformanceMetric {
  label: string
  value: string | number
  change?: string
  trend?: 'up' | 'down'
  icon: React.ElementType
  color: string
}

interface CustomerSegment {
  id: number
  name: string
  description: string
  count: number
  color: string
  rules: string[]
}

interface ResponseTemplate {
  id: number
  name: string
  content: string
  type: 'greeting' | 'auto' | 'fallback' | 'closing'
  effect: number
}

// ============= Mock Data =============
const aiConfigRules: AIConfigRule[] = [
  { id: 1, name: '价格咨询自动回复', trigger: '包含"价格"或"多少钱"', triggerType: 'keyword', action: '自动回复', actionType: 'reply', template: '我们产品现在活动价298元，性价比很高哦~', status: '启用', priority: 1, matchCount: 1234, successRate: 92.5, avgResponseTime: '<1s', lastModified: '2026-03-30', category: '价格相关' },
  { id: 2, name: '优惠活动触发', trigger: '包含"优惠"或"便宜"', triggerType: 'keyword', action: '自动回复+标签', actionType: 'tag', template: '目前有满减活动，满500减50~', status: '启用', priority: 2, matchCount: 876, successRate: 88.3, avgResponseTime: '<1s', lastModified: '2026-03-29', category: '价格相关' },
  { id: 3, name: '高意向客户识别', trigger: '连续3次提问', triggerType: 'behavior', action: '标记高意向+提醒', actionType: 'tag', template: '系统自动打标', status: '启用', priority: 3, matchCount: 456, successRate: 95.2, avgResponseTime: '<1s', lastModified: '2026-03-28', category: '客户识别' },
  { id: 4, name: '长时间未回复提醒', trigger: '超过30分钟未回复', triggerType: 'behavior', action: '提醒销售', actionType: 'notify', template: '您有客户等待回复中~', status: '启用', priority: 4, matchCount: 234, successRate: 78.6, avgResponseTime: '<1s', lastModified: '2026-03-27', category: '提醒' },
  { id: 5, name: '成交催单话术', trigger: '询价后2小时未下单', triggerType: 'behavior', action: '发送催单话术', actionType: 'reply', template: '您好，考虑得怎么样了？目前库存紧张~', status: '待配置', priority: 5, matchCount: 0, successRate: 0, avgResponseTime: '-', lastModified: '2026-03-25', category: '催单' },
  { id: 6, name: '敏感词过滤', trigger: '包含"加我微信"等词', triggerType: 'keyword', action: '拦截+警告', actionType: 'block', template: '为保护双方权益，请勿发送联系方式~', status: '启用', priority: 1, matchCount: 89, successRate: 100, avgResponseTime: '<1s', lastModified: '2026-03-31', category: '安全' },
]

const quickReplyTemplates: QuickReplyTemplate[] = [
  { id: 1, keyword: '价格', content: '我们产品现在活动价298元，性价比很高哦~', category: '价格相关', usageCount: 156, effectScore: 4.8, lastUsed: '今天', isAI: true },
  { id: 2, keyword: '优惠', content: '目前有满减活动，满500减50，可以帮你计算最优惠的方案', category: '价格相关', usageCount: 98, effectScore: 4.6, lastUsed: '今天', isAI: true },
  { id: 3, keyword: '效果', content: '产品效果因人而异，大部分客户使用后反馈很不错，建议先购买体验装试试', category: '效果相关', usageCount: 134, effectScore: 4.7, lastUsed: '昨天', isAI: true },
  { id: 4, keyword: '发货', content: '我们48小时内发货，默认顺丰快递，大概3-5天到达', category: '物流相关', usageCount: 87, effectScore: 4.5, lastUsed: '昨天', isAI: false },
  { id: 5, keyword: '退货', content: '我们支持7天无理由退换货，请放心购买', category: '售后相关', usageCount: 65, effectScore: 4.9, lastUsed: '3天前', isAI: false },
  { id: 6, keyword: '催单', content: '您好，考虑得怎么样了？目前库存紧张，喜欢的话可以尽快下单哦~', category: '催单话术', usageCount: 45, effectScore: 4.3, lastUsed: '5天前', isAI: true },
]

const sensitiveWords: SensitiveWord[] = [
  { id: 1, word: '加我微信', action: 'block', count: 45 },
  { id: 2, word: '转账', action: 'warn', count: 32 },
  { id: 3, word: '红包', action: 'block', count: 28 },
  { id: 4, word: '返利', action: 'warn', count: 21 },
  { id: 5, word: '优惠券', action: 'replace', count: 18 },
  { id: 6, word: '低价', action: 'warn', count: 15 },
  { id: 7, word: '批发', action: 'block', count: 12 },
  { id: 8, word: '代理', action: 'warn', count: 9 },
]

const customerSegments: CustomerSegment[] = [
  { id: 1, name: '高意向客户', description: '连续多次咨询或主动询问价格', count: 156, color: '#10B981', rules: ['连续3次提问', '主动问价', '索要方案'] },
  { id: 2, name: '价格敏感型', description: '多次询问优惠或强调预算', count: 234, color: '#F59E0B', rules: ['多次问价', '强调预算', '要求折扣'] },
  { id: 3, name: '犹豫型客户', description: '长时间未回复或持续观望', count: 189, color: '#6B7280', rules: ['48小时未回复', '只看不问', '取消关注'] },
  { id: 4, name: '已流失客户', description: '明确拒绝或长时间无互动', count: 67, color: '#EF4444', rules: ['明确拒绝', '30天无互动', '退群'] },
]

const responseTemplates: ResponseTemplate[] = [
  { id: 1, name: '开场白', content: '您好！很高兴为您服务～请问有什么可以帮到您的呢？', type: 'greeting', effect: 92 },
  { id: 2, name: '自动回复', content: '感谢您的咨询，我们的产品正在限时优惠中，点击查看详情~', type: 'auto', effect: 85 },
  { id: 3, name: '未识别回复', content: '抱歉没能理解您的问题，请稍等为您转接人工客服~', type: 'fallback', effect: 78 },
  { id: 4, name: '结束语', content: '感谢您的咨询，祝您生活愉快！如有问题随时联系我~', type: 'closing', effect: 88 },
]

const aiPerformanceMetrics: AIPerformanceMetric[] = [
  { label: '自动回复数', value: '1,234', change: '+156', trend: 'up', icon: MessageSquare, color: '#10B981' },
  { label: '平均响应时间', value: '<1s', change: '-30%', trend: 'up', icon: Clock, color: '#3B82F6' },
  { label: 'AI采纳率', value: '86.5%', change: '+5.2%', trend: 'up', icon: ThumbsUp, color: '#8B5CF6' },
  { label: '转化提升', value: '+18.5%', change: '+3.1%', trend: 'up', icon: TrendingUp, color: '#F59E0B' },
  { label: '拦截敏感词', value: '89', change: '+12', trend: 'up', icon: Shield, color: '#EF4444' },
  { label: '节省人力', value: '12.5h', change: '+2.3h', trend: 'up', icon: Users, color: '#06B6D4' },
]

const ruleCategories = ['全部', '价格相关', '客户识别', '提醒', '催单', '安全']
const templateCategories = ['全部', '价格相关', '效果相关', '物流相关', '售后相关', '催单话术']

// ============= Sub Components =============

function RuleStatusBadge({ status }: { status: RuleStatus }) {
  const styles: Record<RuleStatus, string> = {
    '启用': 'bg-green-100 text-green-700',
    '停用': 'bg-gray-100 text-gray-600',
    '待配置': 'bg-amber-100 text-amber-700',
  }
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles[status]}`}>
      {status}
    </span>
  )
}

function RuleCard({ rule, index, isExpanded, onToggle }: {
  rule: AIConfigRule
  index: number
  isExpanded: boolean
  onToggle: () => void
}) {
  const [enabled, setEnabled] = useState(rule.status === '启用')

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            {/* Toggle */}
            <button
              onClick={() => setEnabled(!enabled)}
              className="mt-0.5"
            >
              {enabled ? (
                <ToggleRight className="w-10 h-6 text-green-500" />
              ) : (
                <ToggleLeft className="w-10 h-6 text-gray-300" />
              )}
            </button>

            {/* Content */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-gray-900">{rule.name}</h4>
                <RuleStatusBadge status={enabled ? '启用' : '停用'} />
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
                <span className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                  触发: {rule.trigger}
                </span>
              </div>

              {/* Quick Stats */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>匹配 {rule.matchCount} 次</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>成功率 {rule.successRate}%</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                  <Zap className="w-3.5 h-3.5" />
                  <span>{rule.avgResponseTime}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggle}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-500" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-500" />
              )}
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <Edit2 className="w-4 h-4 text-gray-500" />
            </button>
            <button className="p-2 hover:bg-red-50 rounded-xl transition-colors">
              <Trash2 className="w-4 h-4 text-red-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-gray-100 bg-gray-50 p-5"
          >
            <div className="grid grid-cols-2 gap-6">
              {/* Template Preview */}
              <div>
                <div className="text-xs font-medium text-gray-500 mb-2">回复模板</div>
                <div className="p-3 bg-white rounded-xl border border-gray-200">
                  <p className="text-sm text-gray-700">{rule.template}</p>
                </div>
                <div className="flex gap-2 mt-3">
                  <button className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs text-gray-600 transition-colors">
                    <Copy className="w-3 h-3" />
                    复制
                  </button>
                  <button className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs text-gray-600 transition-colors">
                    <Edit2 className="w-3 h-3" />
                    编辑
                  </button>
                </div>
              </div>

              {/* Rule Details */}
              <div>
                <div className="text-xs font-medium text-gray-500 mb-2">规则详情</div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">优先级</span>
                    <span className="font-medium text-gray-900">P{rule.priority}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">触发类型</span>
                    <span className="font-medium text-gray-900">{rule.triggerType === 'keyword' ? '关键词' : rule.triggerType === 'pattern' ? '模式匹配' : '行为'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">执行动作</span>
                    <span className="font-medium text-gray-900">{rule.action}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">分类</span>
                    <span className="font-medium text-gray-900">{rule.category}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">最后修改</span>
                    <span className="font-medium text-gray-900">{rule.lastModified}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Chart Placeholder */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-500">近期表现</span>
                <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">+12.3% 提升</span>
              </div>
              <div className="flex items-end gap-1 h-12">
                {[65, 72, 68, 78, 82, 75, 88, 92, 85, 95, 92, 98].map((value, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-green-400 to-emerald-500 rounded-t transition-all hover:opacity-80"
                    style={{ height: `${value}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-1 text-xs text-gray-400">
                <span>1月</span>
                <span>今天</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function QuickReplyCard({ template, index }: {
  template: QuickReplyTemplate
  index: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="p-4 bg-white rounded-2xl border border-gray-100 hover:shadow-md transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded font-medium">
            {template.keyword}
          </span>
          {template.isAI && (
            <span className="px-2 py-0.5 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 text-xs rounded flex items-center gap-0.5">
              <Sparkles className="w-3 h-3" />
              AI优化
            </span>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button className="p-1 hover:bg-gray-100 rounded transition-colors">
            <Edit2 className="w-3.5 h-3.5 text-gray-400" />
          </button>
          <button className="p-1 hover:bg-gray-100 rounded transition-colors">
            <Copy className="w-3.5 h-3.5 text-gray-400" />
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-700 mb-3 line-clamp-2">{template.content}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <MessageSquare className="w-3 h-3" />
            {template.usageCount}次
          </span>
          <span className="flex items-center gap-1">
            <Star className="w-3 h-3 text-amber-400" />
            {template.effectScore}
          </span>
        </div>
        <span className="text-xs text-gray-400">{template.lastUsed}</span>
      </div>
    </motion.div>
  )
}

function SegmentCard({ segment, index }: { segment: CustomerSegment; index: number }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
    >
      <div
        className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
              style={{ backgroundColor: segment.color }}
            >
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">{segment.name}</h4>
              <p className="text-xs text-gray-500">{segment.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold text-gray-900">{segment.count}</span>
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-gray-100 bg-gray-50 p-4"
          >
            <div className="text-xs font-medium text-gray-500 mb-2">触发规则</div>
            <div className="flex flex-wrap gap-1.5">
              {segment.rules.map((rule, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-white rounded-lg text-xs text-gray-700 border border-gray-200"
                >
                  {rule}
                </span>
              ))}
            </div>
            <button className="w-full mt-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-medium text-gray-600 transition-colors">
              查看该客群详情
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function ResponseTemplateCard({ template, index }: { template: ResponseTemplate; index: number }) {
  const typeStyles: Record<string, { bg: string; text: string }> = {
    greeting: { bg: 'bg-green-50', text: 'text-green-700' },
    auto: { bg: 'bg-blue-50', text: 'text-blue-700' },
    fallback: { bg: 'bg-amber-50', text: 'text-amber-700' },
    closing: { bg: 'bg-purple-50', text: 'text-purple-700' },
  }

  const styles = typeStyles[template.type]
  const typeLabels: Record<string, string> = {
    greeting: '开场白', auto: '自动回复', fallback: '未识别', closing: '结束语'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="p-4 bg-white rounded-2xl border border-gray-100 hover:shadow-md transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className={`px-2 py-0.5 ${styles.bg} ${styles.text} text-xs rounded font-medium`}>
            {typeLabels[template.type]}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Play className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
          <Edit2 className="w-4 h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
        </div>
      </div>
      <p className="text-sm text-gray-700 mb-3">{template.content}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">效果评分</span>
        <div className="flex items-center gap-1">
          <div className="w-20 bg-gray-100 rounded-full h-1.5">
            <div
              className="bg-gradient-to-r from-amber-400 to-orange-500 h-1.5 rounded-full"
              style={{ width: `${template.effect}%` }}
            />
          </div>
          <span className="text-xs font-medium text-gray-900">{template.effect}%</span>
        </div>
      </div>
    </motion.div>
  )
}

function MetricCard({ metric, index }: { metric: AIPerformanceMetric; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${metric.color}15` }}
        >
          <metric.icon className="w-6 h-6" style={{ color: metric.color }} />
        </div>
        <div className="flex-1">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">{metric.value}</span>
            {metric.change && (
              <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full flex items-center gap-0.5 ${
                metric.trend === 'up' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
              }`}>
                {metric.trend === 'up' ? '↑' : '↓'} {metric.change}
              </span>
            )}
          </div>
          <span className="text-sm text-gray-500">{metric.label}</span>
        </div>
      </div>
    </motion.div>
  )
}

// ============= Main Component =============

export default function AIConfig() {
  const [activeTab, setActiveTab] = useState<'rules' | 'templates' | 'segments' | 'responses'>('rules')
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [expandedRuleId, setExpandedRuleId] = useState<number | null>(null)
  const [showAddRuleModal, setShowAddRuleModal] = useState(false)

  const filteredRules = aiConfigRules.filter(rule => {
    if (selectedCategory !== '全部' && rule.category !== selectedCategory) return false
    if (searchKeyword && !rule.name.includes(searchKeyword)) return false
    return true
  })

  const tabs = [
    { id: 'rules', label: '自动回复规则', icon: Brain, count: aiConfigRules.length },
    { id: 'templates', label: '快捷回复库', icon: MessageSquare, count: quickReplyTemplates.length },
    { id: 'segments', label: '客户智能分群', icon: Users, count: customerSegments.length },
    { id: 'responses', label: '话术模板', icon: Sparkles, count: responseTemplates.length },
  ] as const

  return (
    <div className="h-full flex flex-col bg-gray-50/50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Add Rule Button - Left side */}
          <button
            onClick={() => setShowAddRuleModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white rounded-xl text-sm font-medium flex items-center gap-2 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            添加规则
          </button>

          <div className="flex items-center gap-3">
            {/* Global Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索配置..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-56"
              />
            </div>

            <button className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              <Bell className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Performance Metrics */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-6 gap-4">
          {aiPerformanceMetrics.map((metric, index) => (
            <MetricCard key={metric.label} metric={metric} index={index} />
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto px-6 pb-6">
        <div className="flex gap-6">
          {/* Left Sidebar - Tabs */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 p-3 sticky top-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all mb-1 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="flex-1 text-left">{tab.label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${
                    activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100'
                  }`}>
                    {tab.count}
                  </span>
                </button>
              ))}

              {/* Quick Stats */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="text-xs text-gray-500 mb-3 px-4">今日AI表现</div>
                <div className="space-y-2 px-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">自动回复</span>
                    <span className="text-xs font-medium text-green-600">+156</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">AI采纳率</span>
                    <span className="text-xs font-medium text-green-600">86.5%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600">响应时间</span>
                    <span className="text-xs font-medium text-blue-600">&lt;1s</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1">
            <AnimatePresence mode="wait">
              {activeTab === 'rules' && (
                <motion.div
                  key="rules"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {/* Category Filter */}
                  <div className="flex items-center gap-2">
                    {ruleCategories.map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          selectedCategory === category
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  {/* Rules List */}
                  <div className="space-y-3">
                    {filteredRules.map((rule, index) => (
                      <RuleCard
                        key={rule.id}
                        rule={rule}
                        index={index}
                        isExpanded={expandedRuleId === rule.id}
                        onToggle={() => setExpandedRuleId(expandedRuleId === rule.id ? null : rule.id)}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'templates' && (
                <motion.div
                  key="templates"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {/* Category Filter */}
                  <div className="flex items-center gap-2">
                    {templateCategories.map((category) => (
                      <button
                        key={category}
                        onClick={() => setSelectedCategory(category)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          selectedCategory === category
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {category}
                      </button>
                    ))}
                  </div>

                  {/* Templates Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    {quickReplyTemplates
                      .filter(t => selectedCategory === '全部' || t.category === selectedCategory)
                      .map((template, index) => (
                        <QuickReplyCard key={template.id} template={template} index={index} />
                      ))}
                  </div>

                  {/* AI Suggestions */}
                  <div className="mt-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-purple-500" />
                        AI优化建议
                      </h3>
                      <button className="text-xs text-purple-600 hover:text-purple-700">查看全部</button>
                    </div>
                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-2xl p-5 border border-purple-100">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-white">
                          <Brain className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium text-gray-900">智能话术优化</span>
                            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">已启用</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-3">
                            根据历史数据分析，建议将&quot;效果&quot;类回复优化为：&quot;产品效果因人而异，大部分客户使用后反馈很不错，建议先购买体验装试试&quot;，
                            可提升转化率约8.5%。
                          </p>
                          <div className="flex gap-2">
                            <button className="px-3 py-1.5 bg-white hover:bg-gray-50 rounded-lg text-xs font-medium text-purple-700 transition-colors shadow-sm">
                              应用建议
                            </button>
                            <button className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-xs font-medium text-gray-600 transition-colors">
                              忽略
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'segments' && (
                <motion.div
                  key="segments"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    {customerSegments.map((segment, index) => (
                      <SegmentCard key={segment.id} segment={segment} index={index} />
                    ))}
                  </div>

                  {/* Segment Analytics */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-6">
                    <h3 className="font-semibold text-gray-900 mb-4">客群转化路径</h3>
                    <div className="flex items-center justify-between">
                      {[
                        { label: '高意向', count: 156, color: '#10B981', next: 89 },
                        { label: '价格敏感', count: 234, color: '#F59E0B', next: 67 },
                        { label: '犹豫型', count: 189, color: '#6B7280', next: 45 },
                        { label: '已流失', count: 67, color: '#EF4444', next: 0 },
                      ].map((item, index) => (
                        <div key={item.label} className="flex items-center gap-3">
                          <div className="text-center">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold mb-1"
                              style={{ backgroundColor: item.color }}
                            >
                              {item.count}
                            </div>
                            <span className="text-xs text-gray-500">{item.label}</span>
                          </div>
                          {item.next > 0 && (
                            <div className="flex flex-col items-center">
                              <span className="text-xs text-gray-400 mb-1">→ {Math.round(item.next / item.count * 100)}%</span>
                              <svg className="w-6 h-4 text-gray-300" viewBox="0 0 24 12" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M0 6h20M16 2l4 4-4 4" />
                              </svg>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'responses' && (
                <motion.div
                  key="responses"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {/* Response Templates */}
                  <div className="grid grid-cols-2 gap-4">
                    {responseTemplates.map((template, index) => (
                      <ResponseTemplateCard key={template.id} template={template} index={index} />
                    ))}
                  </div>

                  {/* Sensitive Words */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-5 mt-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">敏感词管理</h3>
                        <p className="text-xs text-gray-500 mt-0.5">过滤敏感内容，维护沟通环境</p>
                      </div>
                      <button className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors">
                        <Plus className="w-3 h-3" />
                        添加
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sensitiveWords.map((word) => (
                        <span
                          key={word.id}
                          className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 ${
                            word.action === 'block'
                              ? 'bg-red-50 text-red-700'
                              : word.action === 'warn'
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-blue-50 text-blue-700'
                          }`}
                        >
                          {word.word}
                          <span className="text-xs opacity-60">({word.count})</span>
                          <button className="ml-1 hover:opacity-70">
                            <span className="text-xs">×</span>
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 p-3 bg-gray-50 rounded-xl">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Shield className="w-3.5 h-3.5" />
                        <span>本周共拦截敏感信息 89 条，有效保护客户交易安全</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Add Rule Modal Placeholder */}
      <AnimatePresence>
        {showAddRuleModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setShowAddRuleModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-[500px] shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">添加新规则</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">规则名称</label>
                  <input
                    type="text"
                    placeholder="例如：价格咨询自动回复"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">触发条件</label>
                  <input
                    type="text"
                    placeholder="例如：包含&quot;价格&quot;或&quot;多少钱&quot;"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">回复模板</label>
                  <textarea
                    rows={3}
                    placeholder="输入自动回复内容..."
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddRuleModal(false)}
                  className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-sm font-medium transition-colors"
                >
                  取消
                </button>
                <button className="flex-1 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white rounded-xl text-sm font-medium transition-all">
                  保存规则
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
