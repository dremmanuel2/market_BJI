'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import {
  Edit3,
  Sparkles,
  Search,
  TrendingUp,
  Clock,
  Check,
  X,
  Trash2,
  History,
  Copy as CopyIcon,
  CheckCheck,
  FileText,
  RefreshCw,
  Wand2,
  Loader2,
  Flame,
  ChevronRight,
  ChevronDown,
  BookOpen,
  MessageSquare,
  Zap,
  ThumbsUp,
  Share2,
  Link2,
  Plus,
  Minus,
  Play,
  Type,
  AlignLeft,
  Star,
  Eye as EyeIcon
} from 'lucide-react'

// Mock hot topics data
const hotTopicsData = {
  categories: ['热门', '电商', '美妆', '时尚', '测评', '种草', '百科'],
  topics: [
    { id: 1, title: '#春季护肤新趋势', heat: 985200, trend: 'up', change: '+12%', color: 'from-pink-500 to-rose-500' },
    { id: 2, title: '#618预热开始了', heat: 876500, trend: 'up', change: '+8%', color: 'from-orange-500 to-amber-500' },
    { id: 3, title: '#明星同款妆容', heat: 765400, trend: 'steady', change: '+2%', color: 'from-violet-500 to-purple-500' },
    { id: 4, title: '#成分党必看', heat: 654300, trend: 'up', change: '+15%', color: 'from-blue-500 to-cyan-500' },
    { id: 5, title: '#新品开箱测评', heat: 543200, trend: 'down', change: '-5%', color: 'from-emerald-500 to-teal-500' },
    { id: 6, title: '#素人改造计划', heat: 432100, trend: 'up', change: '+22%', color: 'from-pink-500 to-rose-500' },
    { id: 7, title: '#护肤成分解析', heat: 387600, trend: 'up', change: '+18%', color: 'from-blue-500 to-cyan-500' },
    { id: 8, title: '#平价好物推荐', heat: 321400, trend: 'steady', change: '+1%', color: 'from-amber-500 to-orange-500' },
  ]
}

const platforms = [
  { id: 'douyin', name: '抖音', icon: Play, color: '#FF0050' },
  { id: 'xiaohongshu', name: '小红书', icon: BookOpen, color: '#FF2442' },
  { id: 'weibo', name: '微博', icon: MessageSquare, color: '#FF6D00' },
]

const rewriteStyles = [
  { id: 'plant', name: '种草安利', color: '#EC4899', gradient: 'from-pink-500 to-rose-500', icon: ThumbsUp },
  { id: 'review', name: '专业评测', color: '#8B5CF6', gradient: 'from-violet-500 to-purple-500', icon: Star },
  { id: 'story', name: '故事叙述', color: '#3B82F6', gradient: 'from-blue-500 to-cyan-500', icon: AlignLeft },
  { id: 'humor', name: '幽默风趣', color: '#F59E0B', gradient: 'from-amber-500 to-orange-500', icon: Zap },
  { id: 'simple', name: '简约直白', color: '#10B981', gradient: 'from-emerald-500 to-teal-500', icon: FileText },
]

const quickTemplates = [
  { id: 1, title: '产品卖点直推', desc: '突出核心功效，快速种草', style: 'plant' },
  { id: 2, title: '对比测评型', desc: '多维度对比，客观中立', style: 'review' },
  { id: 3, title: '个人经历分享', desc: '真实使用体验，引发共鸣', style: 'story' },
  { id: 4, title: '搞笑反转型', desc: '出人意料的转折，增加趣味', style: 'humor' },
  { id: 5, title: '清单攻略型', desc: '条理清晰，信息一目了然', style: 'simple' },
]

const mockHistory = [
  { id: 1, original: '这款面霜真的很好用，保湿效果一级棒！', style: '种草安利', result: '救命！这瓶面霜我要回购到天荒地老！质地像冰淇淋一样绵密，上脸秒吸收，沙漠大干皮直接原地复活！姐妹们冲！', createdAt: '2026-04-01 10:30', copies: 234 },
]

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
}

export default function CopyRewrite() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('热门')
  const [originalText, setOriginalText] = useState('')
  const [douyinLink, setDouyinLink] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('plant')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [rewriteResult, setRewriteResult] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [rewriteHistory, setRewriteHistory] = useState(mockHistory)
  const [showProductDetails, setShowProductDetails] = useState(false)
  const [productDetails, setProductDetails] = useState('')
  const [inputMode, setInputMode] = useState<'text' | 'link'>('text')
  const [showHistory, setShowHistory] = useState(false)
  const [expandedTopic, setExpandedTopic] = useState<number | null>(null)

  const filteredTopics = hotTopicsData.topics.filter(topic =>
    (!searchQuery || topic.title.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (selectedCategory === '热门' || topic.title.includes(selectedCategory))
  )

  const fillTemplate = (template: typeof quickTemplates[0]) => {
    setSelectedStyle(template.style)
  }

  const handleGenerate = () => {
    if (!originalText.trim()) return
    setIsGenerating(true)
    setGenerationProgress(0)
    setRewriteResult(null)

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsGenerating(false)
          const result = generateMockResult(originalText, selectedStyle)
          setRewriteResult(result)

          const newEntry = {
            id: Date.now(),
            original: originalText,
            style: rewriteStyles.find(s => s.id === selectedStyle)?.name || '默认',
            result,
            createdAt: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
            copies: 0
          }
          setRewriteHistory(prev => [newEntry, ...prev])
          return 100
        }
        return Math.min(prev + Math.random() * 8, 100)
      })
    }, 200)
  }

  const copyText = (id: number, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    if (id > 0) {
      setRewriteHistory(prev => prev.map(h => h.id === id ? { ...h, copies: h.copies + 1 } : h))
    }
    setTimeout(() => setCopiedId(null), 2000)
  }

  const useTopic = (topic: typeof hotTopicsData.topics[0]) => {
    setOriginalText(`围绕"${topic.title.replace('#', '')}"主题，撰写一篇吸引人的内容...`)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-violet-50/30 p-6"
    >
      <AnimatePresence mode="wait">
        {showHistory ? (
          /* ==================== 历史记录模式 ==================== */
          <motion.div
            key="history"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">仿写记录</h2>
                    <span className="ml-2 text-xs text-gray-400">({rewriteHistory.length}条记录)</span>
                  </div>
                  <button
                    onClick={() => setShowHistory(false)}
                    className="px-4 py-2 rounded-xl bg-violet-100 text-violet-700 text-sm font-medium hover:bg-violet-200 transition-colors"
                  >
                    返回创作
                  </button>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {rewriteHistory.map((record) => (
                  <motion.div
                    key={record.id}
                    variants={item}
                    whileHover={{ y: -2 }}
                    className="rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all p-5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 rounded-lg bg-violet-100 text-violet-600 text-xs font-medium">{record.style}</span>
                        <span className="text-xs text-gray-400">{record.createdAt}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => copyText(record.id, record.result)} className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors">
                          {copiedId === record.id ? <CheckCheck className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
                        </button>
                        <button onClick={() => setRewriteHistory(prev => prev.filter(h => h.id !== record.id))} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="mb-3">
                      <p className="text-xs text-gray-400 mb-1">原文</p>
                      <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">{record.original}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-1">仿写结果</p>
                      <p className="text-sm text-gray-800 bg-gradient-to-br from-violet-50 to-purple-50 rounded-lg p-3 border border-violet-100">{record.result}</p>
                    </div>
                  </motion.div>
                ))}

                {rewriteHistory.length === 0 && (
                  <div className="text-center py-16 text-gray-400">
                    <Edit3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">暂无仿写记录</p>
                    <p className="text-sm mt-1">开始仿写后将显示在这里</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          /* ==================== 创作模式 ==================== */
          <motion.div
            key="create"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-12 gap-6"
          >
            {/* ==================== LEFT - 核心功能 ==================== */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-12 lg:col-span-8 flex flex-col gap-6"
            >

              {/* Input Source Toggle Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Toggle Header */}
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {inputMode === 'text' ? (
                        <FileText className="w-5 h-5 text-violet-600" />
                      ) : (
                        <Link2 className="w-5 h-5 text-violet-600" />
                      )}
                      <h2 className="font-semibold text-gray-900">输入内容</h2>
                    </div>
                    <div className="flex bg-gray-100 rounded-xl p-1">
                      <button
                        onClick={() => setInputMode('text')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                          inputMode === 'text' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5" />
                        文本输入
                      </button>
                      <button
                        onClick={() => setInputMode('link')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                          inputMode === 'link' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 text-red-500" />
                        抖音链接
                      </button>
                    </div>
                  </div>
                </div>

                {/* Input Content */}
                <div className="p-5">
                  <AnimatePresence mode="wait">
                    {inputMode === 'text' ? (
                      <motion.div
                        key="text-input"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <textarea
                          value={originalText}
                          onChange={(e) => setOriginalText(e.target.value)}
                          placeholder="请输入需要仿写的文案内容..."
                          className="w-full h-32 p-4 rounded-xl bg-gray-50 border border-gray-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                        />
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-gray-400">{originalText.length}/500 字</span>
                          <div className="flex gap-2">
                            {quickTemplates.slice(0, 3).map((template) => (
                              <button
                                key={template.id}
                                onClick={() => fillTemplate(template)}
                                className="px-2 py-1 rounded-lg bg-gray-100 text-gray-600 text-xs hover:bg-violet-100 hover:text-violet-700 transition-colors"
                              >
                                {template.title}
                              </button>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="link-input"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                      >
                        <div className="relative">
                          <input
                            type="text"
                            value={douyinLink}
                            onChange={(e) => setDouyinLink(e.target.value)}
                            placeholder="请输入抖音视频或图文链接，AI将自动提取文案"
                            className="w-full px-4 py-3 pl-12 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                          />
                          <Play className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-red-500" />
                        </div>
                        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                          <Sparkles className="w-4 h-4 text-violet-500" />
                          <span>支持抖音短视频、图文笔记链接，自动提取并仿写文案</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Product Details (Optional) */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <button
                  onClick={() => setShowProductDetails(!showProductDetails)}
                  className="w-full p-5 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">产品详情描述</h2>
                    <span className="text-xs text-gray-400">(选填)</span>
                  </div>
                  {showProductDetails ? (
                    <Minus className="w-5 h-5 text-gray-400" />
                  ) : (
                    <Plus className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                <AnimatePresence>
                  {showProductDetails && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-5">
                        <textarea
                          value={productDetails}
                          onChange={(e) => setProductDetails(e.target.value)}
                          placeholder="输入产品详细信息，如：成分、功效、适用人群、价格等..."
                          className="w-full h-24 p-4 rounded-xl bg-gray-50 border border-gray-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Style Selection */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">仿写风格</h2>
                  </div>
                </div>
                <div className="p-5">
                  <div className="grid grid-cols-5 gap-3">
                    {rewriteStyles.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => setSelectedStyle(style.id)}
                        className={`p-3 rounded-xl border-2 text-center transition-all ${
                          selectedStyle === style.id
                            ? 'border-violet-500 bg-violet-50'
                            : 'border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg mx-auto mb-2 bg-gradient-to-br ${style.gradient} flex items-center justify-center`}>
                          <style.icon className="w-4 h-4 text-white" />
                        </div>
                        <span className="text-xs font-medium block">{style.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <motion.button
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleGenerate}
                disabled={!originalText.trim() || isGenerating}
                className={`w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 shadow-lg transition-all ${
                  !originalText.trim() || isGenerating
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:shadow-violet-500/40'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    正在仿写... {Math.round(generationProgress)}%
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    开始仿写
                  </>
                )}
              </motion.button>

              {/* Generation Progress */}
              <AnimatePresence>
                {isGenerating && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4"
                  >
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">仿写进度</span>
                        <span className="text-sm font-medium text-violet-600">{Math.round(generationProgress)}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${generationProgress}%` }}
                          className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                        />
                      </div>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {[
                          { label: '语义理解', progress: Math.min(generationProgress, 33) },
                          { label: '风格迁移', progress: Math.max(0, Math.min(generationProgress - 33, 34)) },
                          { label: '润色优化', progress: Math.max(0, generationProgress - 67) },
                        ].map((stage, idx) => (
                          <div key={idx} className="text-center">
                            <div className="h-1 bg-gray-200 rounded-full overflow-hidden mb-1">
                              <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${stage.progress}%` }} />
                            </div>
                            <span className="text-[10px] text-gray-500">{stage.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Rewrite Result */}
              <AnimatePresence>
                {rewriteResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                  >
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Check className="w-5 h-5 text-emerald-500" />
                        <h2 className="font-semibold text-gray-900">仿写结果</h2>
                        <span className="ml-2 px-2 py-0.5 rounded-lg bg-violet-100 text-violet-600 text-xs font-medium">
                          {rewriteStyles.find(s => s.id === selectedStyle)?.name}
                        </span>
                      </div>
                      <button onClick={() => setRewriteResult(null)} className="text-sm text-gray-500 hover:text-gray-700">清除结果</button>
                    </div>
                    <div className="p-5">
                      <div className="p-4 rounded-xl bg-gradient-to-br from-violet-50 to-purple-50 border border-violet-100 mb-4">
                        <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">{rewriteResult}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button onClick={() => copyText(Date.now(), rewriteResult)} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 hover:shadow-lg transition-shadow">
                          {copiedId === Date.now() ? <CheckCheck className="w-5 h-5" /> : <CopyIcon className="w-5 h-5" />}
                          复制文案
                        </button>
                        <button className="px-5 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors">
                          <RefreshCw className="w-5 h-5" />
                          重新生成
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Recent History Mini */}
              {rewriteHistory.length > 0 && !rewriteResult && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-violet-600" />
                      <h3 className="text-sm font-semibold text-gray-900">最近仿写</h3>
                    </div>
                    <button onClick={() => setShowHistory(true)} className="text-xs text-violet-600 hover:text-violet-700 font-medium">查看全部</button>
                  </div>
                  <div className="p-4">
                    <div
                      onClick={() => { setOriginalText(rewriteHistory[0].original); setSelectedStyle(rewriteStyles.find(s => s.name === rewriteHistory[0].style)?.id || 'plant') }}
                      className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-violet-600">{rewriteHistory[0].style}</span>
                        <span className="text-[10px] text-gray-400">{rewriteHistory[0].createdAt}</span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2">{rewriteHistory[0].original}</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* ==================== RIGHT - 全网热点 ==================== */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-4 flex flex-col gap-6"
            >
              {/* Hot Topics Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2 mb-4">
                    <Flame className="w-5 h-5 text-orange-500" />
                    <h2 className="font-semibold text-gray-900">全网热点</h2>
                  </div>

                  {/* Search */}
                  <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="搜索热点话题..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                    />
                  </div>

                  {/* Categories */}
                  <div className="flex flex-wrap gap-2">
                    {hotTopicsData.categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selectedCategory === cat ? 'bg-violet-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Topics List */}
                <div className="p-4 max-h-[500px] overflow-y-auto">
                  <div className="space-y-2">
                    {filteredTopics.map((topic, idx) => (
                      <motion.div
                        key={topic.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer group ${
                          expandedTopic === topic.id ? 'border-violet-200 bg-violet-50' : 'border-gray-100 hover:border-violet-200 hover:bg-violet-50/50'
                        }`}
                        onClick={() => setExpandedTopic(expandedTopic === topic.id ? null : topic.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <span className={`w-5 h-5 rounded-lg bg-gradient-to-br ${topic.color} flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0`}>
                              {idx + 1}
                            </span>
                            <span className="text-sm font-medium text-gray-700 truncate">{topic.title}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-orange-500 flex items-center">
                              {topic.trend === 'up' && <TrendingUp className="w-3 h-3 mr-0.5" />}
                              {topic.change}
                            </span>
                            <button
                              onClick={(e) => { e.stopPropagation(); useTopic(topic) }}
                              className="p-1 rounded bg-violet-100 text-violet-600 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-violet-200"
                            >
                              <Wand2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {/* Heat indicator */}
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full"
                              style={{ width: `${(topic.heat / 1000000) * 100}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-gray-400">{(topic.heat / 10000).toFixed(1)}万</span>
                        </div>

                        {/* Expanded */}
                        <AnimatePresence>
                          {expandedTopic === topic.id && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="pt-3 mt-2 border-t border-violet-100">
                                <div className="flex flex-wrap gap-1">
                                  {['痛点切入', '场景化', '对比', '经历'].map((angle) => (
                                    <button
                                      key={angle}
                                      onClick={(e) => { e.stopPropagation(); useTopic(topic) }}
                                      className="px-2 py-1 rounded bg-white border border-violet-200 text-[10px] text-violet-600 hover:bg-violet-100 transition-colors"
                                    >
                                      {angle}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stats Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <h2 className="font-semibold text-gray-900 mb-4">本月仿写统计</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-violet-50 text-center">
                    <div className="text-2xl font-bold text-violet-600">{rewriteHistory.length + 89}</div>
                    <div className="text-xs text-gray-500">仿写次数</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 text-center">
                    <div className="text-2xl font-bold text-emerald-600">95%</div>
                    <div className="text-xs text-gray-500">采用率</div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-50 text-center">
                    <div className="text-2xl font-bold text-blue-600">3.2K</div>
                    <div className="text-xs text-gray-500">累计复制</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 text-center">
                    <div className="text-2xl font-bold text-amber-600">8</div>
                    <div className="text-xs text-gray-500">热点覆盖</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function generateMockResult(original: string, style: string): string {
  const results: Record<string, string[]> = {
    plant: [
      '救命！这件产品也太绝了吧！用了之后直接被惊艳到说不出话！质地超细腻，上脸瞬间吸收，皮肤嫩到能掐出水来！说实话之前踩过不少雷，但这款真的不一样，忍不住要分享给所有姐妹！冲就完事了！',
      '忍不住要跟大家分享！这款产品真的绝绝子！用了一次就爱上，后续又囤了三瓶！不管是即时效果还是长期用下来都很惊艳，强烈建议人手一瓶！不入手真的会后悔系列！',
      'OMG！被问爆了的宝藏产品！真的好用到我词穷！皮肤状态差的时候用效果特别明显，用完皮肤嫩滑透亮，连闺蜜都追着问我用了什么！趁着还没断货赶紧囤起来！',
    ],
    review: [
      '从专业角度来分析，这款产品的核心成分是透明质酸钠配合烟酰胺，在保湿提亮方面有较好的协同作用。质地属于轻薄的乳液类型，延展性好易推开，吸收后不会有黏腻感。适合追求清爽使用感的肤质。',
      '经过一段时间的深度使用，从配方、质地、功效三个维度来评价：配方上采用了较为温和的防腐体系，降低了刺激风险；质地上介于精华和乳液之间，触变性良好；功效方面，提亮效果在连续使用两周后有明显体现。总体来说是一款性价比较高的产品。',
    ],
    story: [
      '还记得第一次接触这类产品，是在一个加班到凌晨的夜晚。镜子里的自己暗沉粗糙，连护肤的力气都没有了。抱着试试的心态用了这款，没想到第二天皮肤状态出奇的好。从那以后，它就成了我梳妆台上的常客。',
      '说起来你可能不信，我是个有十年护肤经历的"成分党"，用过的产品没有一百也有八十。但这款真的让我眼前一亮。不是因为它有多贵，而是因为它的配方思路让我看到了品牌在认真做产品。',
    ],
    humor: [
      '本来以为自己的皮肤已经没救了，结果这款产品硬是给我救回来了！使用感就是：wow！amazing！这是我用过最神奇的产品没有之一！厂家请收下我的膝盖！',
      '室友问我为什么突然皮肤变好了，我神秘兮兮地说这是变美小秘密，结果其实就是换了这瓶精华！便宜大碗效果还好，不火没道理啊！',
    ],
    simple: [
      '产品核心卖点：1. 深层保湿 2. 提亮肤色 3. 温和不刺激。使用方法：早晚洁面后取适量涂抹于面部。建议人群：所有肤质。',
      '这款精华液的核心优势：成分精简有效、质地清爽不黏腻、性价比高。适合人群：护肤新手、追求简化护肤流程的上班族。',
    ],
  }

  const styleResults = results[style] || results['plant']
  return styleResults[Math.floor(Math.random() * styleResults.length)]
}
