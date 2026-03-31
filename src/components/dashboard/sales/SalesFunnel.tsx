'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  TrendingUp, TrendingDown, Users, Target, Clock, CheckCircle2,
  AlertCircle, Filter, Download, RefreshCw, ChevronRight,
  BarChart3, PieChart as PieChartIcon, ArrowUpRight, ArrowDownRight,
  Eye, MoreHorizontal, Zap, Star, Crown, Flame,
  Layers, GitBranch, Award, Percent
} from 'lucide-react'
import {
  AreaChart, Area, LineChart, Line, PieChart, Pie, Cell,
  FunnelChart, Funnel, LabelList, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'

// ============= Types =============
interface FunnelStage {
  id: string
  stage: string
  count: number
  conversionRate: number
  dropOffRate: number
  color: string
  avgTime: string
  description: string
}

interface FunnelTrend {
  date: string
  线索: number
  意向: number
  询价: number
  成交: number
}

interface SalesRep {
  id: number
  name: string
  avatar: string
  stage: string
  conversion: number
  deals: number
  revenue: number
  trend: 'up' | 'down'
  trendValue: number
}

interface ConversionDetail {
  from: string
  to: string
  rate: number
  avgDays: number
  status: 'excellent' | 'good' | 'warning' | 'critical'
  suggestions: string[]
}

// ============= Mock Data =============
const funnelStages: FunnelStage[] = [
  { id: 'lead', stage: '线索', count: 5000, conversionRate: 100, dropOffRate: 0, color: '#10B981', avgTime: '-', description: '从各平台引入的潜在客户线索' },
  { id: 'intent', stage: '意向', count: 2500, conversionRate: 50, dropOffRate: 50, color: '#34D399', avgTime: '2.3天', description: '表达购买意向的客户' },
  { id: 'inquiry', stage: '询价', count: 1200, conversionRate: 24, dropOffRate: 52, color: '#FBBF24', avgTime: '1.5天', description: '主动询问价格和方案' },
  { id: 'deal', stage: '成交', count: 480, conversionRate: 9.6, dropOffRate: 60, color: '#8B5CF6', avgTime: '3.2天', description: '已完成付款的客户' },
]

const funnelTrendData: FunnelTrend[] = [
  { date: '周一', 线索: 680, 意向: 340, 询价: 165, 成交: 65 },
  { date: '周二', 线索: 720, 意向: 365, 询价: 178, 成交: 72 },
  { date: '周三', 线索: 690, 意向: 348, 询价: 168, 成交: 68 },
  { date: '周四', 线索: 750, 意向: 380, 询价: 185, 成交: 75 },
  { date: '周五', 线索: 820, 意向: 415, 询价: 200, 成交: 82 },
  { date: '周六', 线索: 680, 意向: 342, 询价: 165, 成交: 68 },
  { date: '周日', 线索: 660, 意向: 330, 询价: 160, 成交: 65 },
]

const salesReps: SalesRep[] = [
  { id: 1, name: '张小明', avatar: '张', stage: '成交', conversion: 18.5, deals: 12, revenue: 35800, trend: 'up', trendValue: 12.3 },
  { id: 2, name: '李婷婷', avatar: '李', stage: '意向', conversion: 15.2, deals: 8, revenue: 24500, trend: 'up', trendValue: 8.7 },
  { id: 3, name: '王建国', avatar: '王', stage: '询价', conversion: 12.8, deals: 15, revenue: 42800, trend: 'down', trendValue: -3.2 },
  { id: 4, name: '赵雅琴', avatar: '赵', stage: '成交', conversion: 11.5, deals: 6, revenue: 19200, trend: 'up', trendValue: 5.1 },
]

const conversionDetails: ConversionDetail[] = [
  {
    from: '线索', to: '意向', rate: 50, avgDays: 2.3, status: 'good',
    suggestions: ['优化首触体验', '加快响应时间']
  },
  {
    from: '意向', to: '询价', rate: 48, avgDays: 1.5, status: 'warning',
    suggestions: ['加强需求挖掘', '提供案例参考']
  },
  {
    from: '询价', to: '成交', rate: 40, avgDays: 3.2, status: 'critical',
    suggestions: ['优化促单话术', '提供限时优惠', '加强信任背书']
  },
]

const funnelDistribution = [
  { name: '高意向', value: 35, color: '#10B981' },
  { name: '中意向', value: 45, color: '#FBBF24' },
  { name: '低意向', value: 20, color: '#6B7280' },
]

const stageDistribution = [
  { name: '线索', value: 52, color: '#10B981' },
  { name: '意向', value: 26, color: '#34D399' },
  { name: '询价', value: 15, color: '#FBBF24' },
  { name: '成交', value: 7, color: '#8B5CF6' },
]

// ============= Sub Components =============

function AnimatedCounter({ value, suffix = '', prefix = '' }: { value: number, suffix?: string, prefix?: string }) {
  const [displayValue, setDisplayValue] = useState(0)
  const frameRef = useRef<number | null>(null)

  useEffect(() => {
    const duration = 1000
    const startTime = Date.now()
    const startValue = 0

    const animate = () => {
      const elapsed = Date.now() - startTime
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = Math.round(startValue + (value - startValue) * eased)
      setDisplayValue(current)

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate)
      }
    }

    frameRef.current = requestAnimationFrame(animate)
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current)
    }
  }, [value])

  return <span>{prefix}{displayValue.toLocaleString()}{suffix}</span>
}

function FunnelStageCard({ stage, index, isSelected, onClick }: {
  stage: FunnelStage
  index: number
  isSelected: boolean
  onClick: () => void
}) {
  const statusConfig = {
    excellent: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: Crown },
    good: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-700', icon: TrendingUp },
    warning: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', icon: AlertCircle },
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      onClick={onClick}
      className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all hover:shadow-md ${
        isSelected
          ? 'bg-white border-amber-300 shadow-lg'
          : 'bg-white border-gray-100 hover:border-gray-200'
      }`}
    >
      {/* Stage Indicator */}
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg"
          style={{ backgroundColor: stage.color }}
        >
          {index + 1}
        </div>
        <div>
          <h4 className="font-semibold text-gray-900">{stage.stage}</h4>
          <p className="text-xs text-gray-500">{stage.description}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-lg font-bold text-gray-900">
            <AnimatedCounter value={stage.count} />
          </div>
          <div className="text-xs text-gray-500">人数</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-lg font-bold" style={{ color: stage.color }}>
            {stage.conversionRate}%
          </div>
          <div className="text-xs text-gray-500">转化率</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-lg font-bold text-red-500">{stage.dropOffRate}%</div>
          <div className="text-xs text-gray-500">流失率</div>
        </div>
      </div>

      {/* Time & Arrow */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="w-3 h-3" />
          <span>平均 {stage.avgTime}</span>
        </div>
        <ChevronRight className="w-4 h-4 text-gray-400" />
      </div>
    </motion.div>
  )
}

function ConversionBar({ detail, index }: { detail: ConversionDetail; index: number }) {
  const statusStyles = {
    excellent: { bar: 'bg-green-500', bg: 'bg-green-50', text: 'text-green-700', badge: 'bg-green-100 text-green-700' },
    good: { bar: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-700' },
    warning: { bar: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', badge: 'bg-amber-100 text-amber-700' },
    critical: { bar: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700', badge: 'bg-red-100 text-red-700' },
  }

  const styles = statusStyles[detail.status]

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 + 0.3 }}
      className={`p-4 rounded-2xl ${styles.bg} border border-opacity-50`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">{detail.from}</span>
          <ArrowUpRight className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-900">{detail.to}</span>
        </div>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${styles.badge}`}>
          {detail.status === 'excellent' ? '优秀' : detail.status === 'good' ? '良好' : detail.status === 'warning' ? '需优化' : '紧急'}
        </span>
      </div>

      <div className="flex items-center gap-4 mb-3">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500">转化率</span>
            <span className={`text-lg font-bold ${styles.text}`}>{detail.rate}%</span>
          </div>
          <div className="w-full bg-white/50 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${styles.bar}`}
              style={{ width: `${detail.rate * 2}%` }}
            />
          </div>
        </div>
        <div className="text-center px-3 py-2 bg-white/50 rounded-xl">
          <div className="text-sm font-bold text-gray-900">{detail.avgDays}天</div>
          <div className="text-xs text-gray-500">平均周期</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {detail.suggestions.map((s, i) => (
          <span key={i} className={`px-2 py-0.5 rounded text-xs ${styles.badge}`}>
            {s}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

function SalesRepCard({ rep, index }: { rep: SalesRep; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className="p-4 bg-white rounded-2xl border border-gray-100 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-medium">
          {rep.avatar}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-900">{rep.name}</span>
            <div className={`flex items-center gap-1 text-xs ${rep.trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
              {rep.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {Math.abs(rep.trendValue)}%
            </div>
          </div>
          <span className="text-xs text-gray-500">{rep.stage}阶段</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-sm font-bold text-gray-900">{rep.conversion}%</div>
          <div className="text-xs text-gray-500">转化率</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-sm font-bold text-gray-900">{rep.deals}</div>
          <div className="text-xs text-gray-500">成交数</div>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <div className="text-sm font-bold text-amber-600">¥{(rep.revenue / 1000).toFixed(1)}k</div>
          <div className="text-xs text-gray-500">销售额</div>
        </div>
      </div>
    </motion.div>
  )
}

function StageInsightCard({ stage }: { stage: FunnelStage | null }) {
  if (!stage) return null

  const insights = {
    lead: {
      icon: Users,
      color: '#10B981',
      tips: [
        '线索质量参差不齐，建议加强来源筛选',
        '抖音来源线索转化率最高，重点维护',
        '新线索平均响应时间2.3小时，需加快'
      ]
    },
    intent: {
      icon: Target,
      color: '#34D399',
      tips: [
        '高意向客户占35%，需重点跟进',
        '价格咨询类问题最多，可预置FAQ',
        '意向客户平均逗留1.2天'
      ]
    },
    inquiry: {
      icon: BarChart3,
      color: '#FBBF24',
      tips: [
        '询价转化率48%，有提升空间',
        '案例和口碑对促单效果显著',
        '提供方案差异化可提高竞争力'
      ]
    },
    deal: {
      icon: CheckCircle2,
      color: '#8B5CF6',
      tips: [
        '成交客户复购率约23%',
        '建议成交后7天内做满意度回访',
        '客单价有提升空间，可推升级套餐'
      ]
    }
  }

  const insight = insights[stage.id as keyof typeof insights]

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl border border-gray-100 p-5"
    >
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
          style={{ backgroundColor: insight.color }}
        >
          <insight.icon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-semibold text-gray-900">{stage.stage}阶段洞察</h4>
          <p className="text-xs text-gray-500">AI智能分析</p>
        </div>
      </div>

      <div className="space-y-2">
        {insight.tips.map((tip, i) => (
          <div key={i} className="flex items-start gap-2 p-2 bg-gray-50 rounded-lg">
            <Flame className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-gray-700">{tip}</span>
          </div>
        ))}
      </div>

      <button className="w-full mt-4 py-2 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 text-amber-700 rounded-xl text-sm font-medium transition-all">
        查看详细报告
      </button>
    </motion.div>
  )
}

// ============= Main Component =============

export default function SalesFunnel() {
  const [selectedStage, setSelectedStage] = useState<string | null>('lead')
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('7d')
  const [funnelView, setFunnelView] = useState<'funnel' | 'trend' | 'reps'>('funnel')

  const selectedStageData = funnelStages.find(s => s.id === selectedStage)

  const statsCards = [
    { label: '总线索', value: 5000, change: '+12.5%', trend: 'up', icon: Users, color: '#10B981' },
    { label: '总意向客户', value: 2500, change: '+8.3%', trend: 'up', icon: Target, color: '#34D399' },
    { label: '总成交客户', value: 480, change: '+15.7%', trend: 'up', icon: CheckCircle2, color: '#8B5CF6' },
    { label: '整体转化率', value: 9.6, suffix: '%', change: '+2.1%', trend: 'up', icon: Percent, color: '#F59E0B' },
    { label: '平均成交周期', value: 7, suffix: '天', change: '-0.5天', trend: 'up', icon: Clock, color: '#3B82F6' },
    { label: '本月成交额', value: 82, prefix: '¥', suffix: 'k', change: '+23.5%', trend: 'up', icon: TrendingUp, color: '#10B981' },
  ]

  return (
    <div className="h-full flex flex-col bg-gray-50/50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="flex items-center justify-between">
          {/* View Toggle - Left side */}
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            {([
              { id: 'funnel', label: '漏斗图', icon: Layers },
              { id: 'trend', label: '趋势图', icon: TrendingUp },
              { id: 'reps', label: '排行', icon: Award },
            ] as const).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setFunnelView(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  funnelView === id
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Time Range Selector */}
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              {(['7d', '30d', '90d'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    timeRange === range
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {range === '7d' ? '近7天' : range === '30d' ? '近30天' : '近90天'}
                </button>
              ))}
            </div>

            <button className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              <Download className="w-4 h-4 text-gray-600" />
            </button>
            <button className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
              <RefreshCw className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-6 py-4">
        <div className="grid grid-cols-6 gap-4">
          {statsCards.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08, duration: 0.4 }}
              className="bg-white rounded-2xl p-4 border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${stat.color}15` }}
                >
                  <stat.icon className="w-4.5 h-4.5" style={{ color: stat.color }} />
                </div>
                <span className={`flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full ${
                  stat.trend === 'up' ? 'text-green-600 bg-green-50' : 'text-red-500 bg-red-50'
                }`}>
                  {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {stat.change}
                </span>
              </div>
              <div className="text-xl font-bold text-gray-900">
                {stat.prefix && <span className="text-sm">{stat.prefix}</span>}
                <AnimatedCounter value={stat.value} suffix={stat.suffix || ''} />
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto px-6 pb-6">
        <AnimatePresence mode="wait">
          {funnelView === 'funnel' && (
            <motion.div
              key="funnel"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-12 gap-6"
            >
              {/* Left Column - Stage Cards */}
              <div className="col-span-3 space-y-4">
                {funnelStages.map((stage, index) => (
                  <FunnelStageCard
                    key={stage.id}
                    stage={stage}
                    index={index}
                    isSelected={selectedStage === stage.id}
                    onClick={() => setSelectedStage(stage.id)}
                  />
                ))}
              </div>

              {/* Middle Column - Visual Funnel */}
              <div className="col-span-5">
                <div className="bg-white rounded-2xl border border-gray-100 p-6 h-full">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-semibold text-gray-900">转化漏斗</h3>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      {funnelStages.map((stage) => (
                        <div key={stage.id} className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                          <span>{stage.stage}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Visual Funnel */}
                  <div className="relative h-80 flex flex-col justify-between py-4">
                    {funnelStages.map((stage, index) => {
                      const widthPercent = 100 - (index * 18)
                      return (
                        <motion.div
                          key={stage.id}
                          initial={{ opacity: 0, scaleX: 0 }}
                          animate={{ opacity: 1, scaleX: 1 }}
                          transition={{ delay: index * 0.15 + 0.2, duration: 0.5 }}
                          className="relative flex-1 flex items-center justify-center"
                        >
                          <div
                            className="h-16 rounded-xl flex items-center justify-center text-white font-semibold transition-all hover:scale-[1.02] cursor-pointer"
                            style={{
                              width: `${widthPercent}%`,
                              background: `linear-gradient(135deg, ${stage.color} 0%, ${stage.color}cc 100%)`,
                              boxShadow: `0 4px 20px ${stage.color}30`
                            }}
                            onClick={() => setSelectedStage(stage.id)}
                          >
                            <span className="text-sm">{stage.stage}</span>
                            <span className="ml-3 text-lg font-bold">{stage.count.toLocaleString()}</span>
                          </div>
                          {index < funnelStages.length - 1 && (
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-10">
                              <div className="flex flex-col items-center">
                                <span className="text-xs text-gray-400 mb-0.5">流失 {stage.dropOffRate}%</span>
                                <svg className="w-4 h-4 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M12 5v14M19 12l-7 7-7-7" />
                                </svg>
                              </div>
                            </div>
                          )}
                        </motion.div>
                      )
                    })}
                  </div>

                  {/* Summary Stats */}
                  <div className="mt-6 pt-4 border-t border-gray-100 grid grid-cols-4 gap-4">
                    {funnelStages.map((stage, index) => (
                      <div key={stage.id} className="text-center">
                        <div className="text-sm font-bold text-gray-900">{stage.conversionRate}%</div>
                        <div className="text-xs text-gray-500">{stage.stage}转化</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column - Details & Insights */}
              <div className="col-span-4 space-y-6">
                {/* Stage Insight */}
                <StageInsightCard stage={selectedStageData || null} />

                {/* Conversion Analysis */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-gray-900">转化分析</h3>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">需优化</span>
                  </div>

                  <div className="space-y-4">
                    {conversionDetails.map((detail, index) => (
                      <ConversionBar key={index} detail={detail} index={index} />
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {funnelView === 'trend' && (
            <motion.div
              key="trend"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Top Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="col-span-1 bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <GitBranch className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-500">环比增长率</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">+15.3%</div>
                  <div className="flex items-center gap-1 mt-1 text-xs text-green-600">
                    <ArrowUpRight className="w-3 h-3" />
                    <span>较上周</span>
                  </div>
                </div>
                <div className="col-span-3 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100 p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500 mb-1">本周预测完成率</div>
                      <div className="text-3xl font-bold text-emerald-700">82%</div>
                    </div>
                    <div className="w-20 h-20">
                      <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#d1fae5" strokeWidth="3" />
                        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#10B981" strokeWidth="3"
                          strokeDasharray={`${82 * 0.97} 100`} strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-emerald-600">预计本周成交 569 单，有望超额完成目标</div>
                </div>
              </div>

              {/* Trend Chart */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-semibold text-gray-900">各阶段趋势</h3>
                  <div className="flex items-center gap-3">
                    {[
                      { key: '线索', color: '#10B981' },
                      { key: '意向', color: '#34D399' },
                      { key: '询价', color: '#FBBF24' },
                      { key: '成交', color: '#8B5CF6' },
                    ].map((item) => (
                      <div key={item.key} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-xs text-gray-600">{item.key}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={funnelTrendData}>
                      <defs>
                        <linearGradient id="color线索" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="color意向" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34D399" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#34D399" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="color询价" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#FBBF24" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#FBBF24" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="color成交" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" />
                      <Tooltip
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                      />
                      <Area type="monotone" dataKey="线索" stackId="1" stroke="#10B981" fill="url(#color线索)" strokeWidth={2} />
                      <Area type="monotone" dataKey="意向" stackId="2" stroke="#34D399" fill="url(#color意向)" strokeWidth={2} />
                      <Area type="monotone" dataKey="询价" stackId="3" stroke="#FBBF24" fill="url(#color询价)" strokeWidth={2} />
                      <Area type="monotone" dataKey="成交" stackId="4" stroke="#8B5CF6" fill="url(#color成交)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Bottom Row */}
              <div className="grid grid-cols-3 gap-6">
                {/* Funnel Distribution */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <h3 className="font-semibold text-gray-900 mb-4">线索意向分布</h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={funnelDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          dataKey="value"
                          nameKey="name"
                        >
                          {funnelDistribution.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => [`${value}%`, '占比']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 mt-2">
                    {funnelDistribution.map((item) => (
                      <div key={item.name} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                        <span className="text-xs text-gray-600">{item.name} {item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stage Distribution */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <h3 className="font-semibold text-gray-900 mb-4">各阶段占比</h3>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stageDistribution} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis type="number" tick={{ fontSize: 12 }} stroke="#9ca3af" domain={[0, 100]} unit="%" />
                        <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} stroke="#9ca3af" width={50} />
                        <Tooltip formatter={(value: number) => [`${value}%`, '占比']} />
                        <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                          {stageDistribution.map((entry, index) => (
                            <Cell key={index} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Top Performers */}
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <h3 className="font-semibold text-gray-900 mb-4">转化之星</h3>
                  <div className="space-y-3">
                    {[
                      { name: '张小明', conversion: 18.5, badge: '🥇' },
                      { name: '李婷婷', conversion: 15.2, badge: '🥈' },
                      { name: '王建国', conversion: 12.8, badge: '🥉' },
                    ].map((rep, index) => (
                      <div key={index} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 transition-colors">
                        <span className="text-lg">{rep.badge}</span>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">{rep.name}</div>
                          <div className="text-xs text-gray-500">转化率 {rep.conversion}%</div>
                        </div>
                        <div className="w-16 bg-gray-100 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-amber-400 to-orange-500 h-2 rounded-full"
                            style={{ width: `${rep.conversion * 5}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {funnelView === 'reps' && (
            <motion.div
              key="reps"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Top Stats */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-5 text-white">
                  <div className="flex items-center gap-2 mb-3">
                    <Crown className="w-5 h-5 text-amber-200" />
                    <span className="text-sm text-amber-100">TOP销售</span>
                  </div>
                  <div className="text-2xl font-bold">张小明</div>
                  <div className="text-sm text-amber-100 mt-1">转化率 18.5% · 12单成交</div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <span className="text-sm text-gray-500">总成交</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">480</div>
                  <div className="text-sm text-green-600 mt-1">+15.7%</div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    <span className="text-sm text-gray-500">人均成交</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">8.5</div>
                  <div className="text-sm text-green-600 mt-1">+3.2%</div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="w-5 h-5 text-amber-500" />
                    <span className="text-sm text-gray-500">平均响应</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900">2.3h</div>
                  <div className="text-sm text-red-500 mt-1">-12.5%</div>
                </div>
              </div>

              {/* Reps Grid */}
              <div className="grid grid-cols-4 gap-4">
                {salesReps.map((rep, index) => (
                  <SalesRepCard key={rep.id} rep={rep} index={index} />
                ))}
              </div>

              {/* Leaderboard Table */}
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">销售排行榜</h3>
                  <div className="flex gap-2">
                    <button className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-medium">本周</button>
                    <button className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium">本月</button>
                  </div>
                </div>
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">排名</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">姓名</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">当前阶段</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">转化率</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">成交数</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">销售额</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">趋势</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {salesReps.map((rep, index) => (
                      <tr key={rep.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-5 py-4">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-medium">
                              {rep.avatar}
                            </div>
                            <span className="font-medium text-gray-900">{rep.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                            rep.stage === '成交' ? 'bg-green-100 text-green-700' :
                            rep.stage === '意向' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {rep.stage}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900">{rep.conversion}%</span>
                            <div className="w-12 bg-gray-100 rounded-full h-1.5">
                              <div
                                className="bg-gradient-to-r from-green-400 to-emerald-500 h-1.5 rounded-full"
                                style={{ width: `${rep.conversion * 5}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-medium text-gray-900">{rep.deals}</td>
                        <td className="px-5 py-4 font-medium text-amber-600">¥{rep.revenue.toLocaleString()}</td>
                        <td className="px-5 py-4">
                          <span className={`flex items-center gap-1 text-xs font-medium ${rep.trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
                            {rep.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                            {Math.abs(rep.trendValue)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
