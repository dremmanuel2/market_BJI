'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import {
  Image as ImageIcon,
  Wand2,
  Sparkles,
  Download,
  Loader2,
  Clock,
  Check,
  X,
  Trash2,
  History,
  Eye,
  Zap,
  Settings2,
  Square,
  Smartphone,
  Monitor,
  Palette,
  Camera,
  Copy as CopyIcon,
  CheckCheck
} from 'lucide-react'

// Mock generated images
const mockGeneratedImages = [
  { id: 1, title: '产品主图_001', prompt: '精美产品展示，简约白色背景', style: '官方高级', size: '1024x1024', createdAt: '2026-04-01 10:30', color: 'from-violet-500 to-purple-500' },
  { id: 2, title: '场景图_002', prompt: '时尚生活方式场景', style: '时尚杂志', size: '1024x1024', createdAt: '2026-04-01 09:15', color: 'from-blue-500 to-cyan-500' },
  { id: 3, title: '种草图_003', prompt: '美妆产品使用场景', style: '温暖生活', size: '1024x1024', createdAt: '2026-03-31 16:40', color: 'from-rose-500 to-pink-500' },
  { id: 4, title: '宣传图_004', prompt: '科技感产品展示', style: '科技感', size: '1024x1024', createdAt: '2026-03-31 14:20', color: 'from-emerald-500 to-teal-500' },
]

const stylePresets = [
  { id: 'official', name: '官方高级', color: '#8B5CF6', desc: '简约大气，适合产品展示', gradient: 'from-violet-500 to-purple-500', icon: Sparkles },
  { id: 'fashion', name: '时尚杂志', color: '#EC4899', desc: '潮流时尚，适合种草推荐', gradient: 'from-pink-500 to-rose-500', icon: Palette },
  { id: 'warm', name: '温暖生活', color: '#F59E0B', desc: '温馨自然，适合品牌故事', gradient: 'from-amber-500 to-orange-500', icon: Camera },
  { id: 'tech', name: '科技感', color: '#3B82F6', desc: '专业严谨，适合产品科普', gradient: 'from-blue-500 to-cyan-500', icon: Settings2 },
  { id: 'minimal', name: '极简纯色', color: '#10B981', desc: '干净利落，适合电商主图', gradient: 'from-emerald-500 to-teal-500', icon: Square },
]

const aspectRatios = [
  { id: '1:1', name: '方形 1:1', icon: Square, desc: '小红书/INS' },
  { id: '3:4', name: '竖图 3:4', icon: Smartphone, desc: '小红书/朋友圈' },
  { id: '16:9', name: '横图 16:9', icon: Monitor, desc: 'B站/YouTube' },
  { id: '9:16', name: '手机壁纸', icon: Smartphone, desc: '全屏壁纸' },
]

const imageQualities = [
  { id: 'standard', name: '标准', size: '512x512', desc: '快速生成' },
  { id: 'hd', name: '高清', size: '1024x1024', desc: '高清画质' },
  { id: 'ultra', name: '超清', size: '2048x2048', desc: '最高画质' },
]

const quickPrompts = [
  '精美产品展示，简约白色背景，高品质',
  '时尚生活方式场景，自然光线',
  '美妆产品使用场景，温馨氛围',
  '科技感产品展示，蓝色光效',
  '电商主图，纯色背景，产品突出',
]

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
}

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 }
}

export default function ImageGeneration() {
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('')
  const [selectedStyle, setSelectedStyle] = useState('official')
  const [aspectRatio, setAspectRatio] = useState('1:1')
  const [quality, setQuality] = useState('hd')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generatedImages, setGeneratedImages] = useState(mockGeneratedImages)
  const [showHistory, setShowHistory] = useState(false)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [batchCount, setBatchCount] = useState(4)
  const [generationComplete, setGenerationComplete] = useState(false)
  const [selectedImage, setSelectedImage] = useState<number | null>(null)

  // Handle generation
  const handleGenerate = () => {
    if (!prompt.trim()) return
    setIsGenerating(true)
    setGenerationProgress(0)
    setGenerationComplete(false)

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsGenerating(false)
          setGenerationComplete(true)

          // Add new generated images
          const newImages = Array.from({ length: batchCount }, (_, idx) => ({
            id: Date.now() + idx,
            title: `生成图_${String(Date.now() + idx).slice(-6)}`,
            prompt: prompt,
            style: stylePresets.find(s => s.id === selectedStyle)?.name || '默认',
            size: imageQualities.find(q => q.id === quality)?.size || '1024x1024',
            createdAt: new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\//g, '-'),
            color: stylePresets.find(s => s.id === selectedStyle)?.gradient || 'from-violet-500 to-purple-500'
          }))
          setGeneratedImages(prev => [...newImages, ...prev])
          return 100
        }
        return Math.min(prev + Math.random() * 8, 100)
      })
    }, 200)
  }

  // Quick prompt fill
  const fillQuickPrompt = (quickPrompt: string) => {
    setPrompt(quickPrompt)
  }

  // Copy prompt
  const copyPrompt = (id: number, text: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  // Delete image
  const deleteImage = (id: number) => {
    setGeneratedImages(prev => prev.filter(img => img.id !== id))
  }

  // Get aspect ratio class
  const getAspectClass = (ratio: string) => {
    switch (ratio) {
      case '1:1': return 'aspect-square'
      case '3:4': return 'aspect-[3/4]'
      case '16:9': return 'aspect-video'
      case '9:16': return 'aspect-[9/16]'
      default: return 'aspect-square'
    }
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
            className="grid grid-cols-12 gap-6"
          >
            <div className="col-span-12">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <History className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">生成记录</h2>
                      <span className="ml-2 text-xs text-gray-400">({generatedImages.length}张图片)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">批量下载</span>
                      <Download className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <motion.div
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                  >
                    {generatedImages.map((image) => (
                      <motion.div
                        key={image.id}
                        variants={item}
                        whileHover={{ y: -4, scale: 1.02 }}
                        className="relative group rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-all"
                      >
                        <div className={`aspect-square bg-gradient-to-br ${image.color} flex items-center justify-center relative`}>
                          <ImageIcon className="w-12 h-12 text-white/60" />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 flex items-center gap-2 transition-opacity">
                              <button
                                onClick={() => setSelectedImage(image.id)}
                                className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white transition-colors">
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteImage(image.id)}
                            className="absolute top-2 right-2 p-1.5 bg-red-500/80 backdrop-blur-sm rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="p-3 bg-white">
                          <h3 className="text-sm font-semibold text-gray-900 truncate">{image.title}</h3>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs text-gray-400">{image.createdAt}</span>
                            <span className="text-xs text-violet-600 font-medium">{image.style}</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>

                  {generatedImages.length === 0 && (
                    <div className="text-center py-16 text-gray-400">
                      <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium">暂无生成记录</p>
                      <p className="text-sm mt-1">开始生成图片后将显示在这里</p>
                    </div>
                  )}
                </div>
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
            {/* Left - Main Generation Panel */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="col-span-12 lg:col-span-8 flex flex-col gap-6"
            >
              {/* Prompt Input Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-violet-600" />
                    <h2 className="font-semibold text-gray-900">创意描述</h2>
                  </div>
                </div>
                <div className="p-5">
                  {/* Main Prompt */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">正向提示词</label>
                    <div className="relative">
                      <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="描述你想要生成的图片内容，如：精美产品展示，简约白色背景，高品质光线..."
                        className="w-full h-32 p-4 rounded-xl bg-gray-50 border border-gray-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                      />
                      <div className="absolute bottom-3 right-3 flex items-center gap-2">
                        {prompt && (
                          <button
                            onClick={() => setPrompt('')}
                            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => prompt && copyPrompt(0, prompt)}
                          className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                        >
                          {copiedId === 0 ? <CheckCheck className="w-4 h-4 text-green-500" /> : <CopyIcon className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Negative Prompt */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      负向提示词 <span className="text-gray-400 font-normal">(可选)</span>
                    </label>
                    <input
                      type="text"
                      value={negativePrompt}
                      onChange={(e) => setNegativePrompt(e.target.value)}
                      placeholder="不希望出现的元素，如：模糊、变形、低质量..."
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-300 transition-all"
                    />
                  </div>

                  {/* Quick Prompts */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">快捷提示词</label>
                    <div className="flex flex-wrap gap-2">
                      {quickPrompts.map((qp, idx) => (
                        <button
                          key={idx}
                          onClick={() => fillQuickPrompt(qp)}
                          className="px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 text-xs hover:bg-violet-100 hover:text-violet-700 transition-colors flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3" />
                          {qp.slice(0, 12)}...
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Style & Settings Card */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Palette className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">风格与设置</h2>
                    </div>
                  </div>
                </div>
                <div className="p-5 space-y-5">
                  {/* Style Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">图片风格</label>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                      {stylePresets.map((style) => (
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

                  {/* Aspect Ratio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">画面比例</label>
                    <div className="grid grid-cols-4 gap-3">
                      {aspectRatios.map((ratio) => (
                        <button
                          key={ratio.id}
                          onClick={() => setAspectRatio(ratio.id)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            aspectRatio === ratio.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          <ratio.icon className={`w-5 h-5 mx-auto mb-1 ${aspectRatio === ratio.id ? 'text-violet-600' : 'text-gray-400'}`} />
                          <span className="text-xs font-medium block">{ratio.name.split(' ')[0]}</span>
                          <span className="text-[10px] text-gray-400">{ratio.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quality */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">生成质量</label>
                    <div className="grid grid-cols-3 gap-3">
                      {imageQualities.map((q) => (
                        <button
                          key={q.id}
                          onClick={() => setQuality(q.id)}
                          className={`p-3 rounded-xl border-2 text-center transition-all ${
                            quality === q.id
                              ? 'border-violet-500 bg-violet-50'
                              : 'border-gray-100 hover:border-gray-200'
                          }`}
                        >
                          <span className={`text-sm font-semibold block ${quality === q.id ? 'text-violet-600' : 'text-gray-600'}`}>{q.name}</span>
                          <span className="text-xs text-gray-400">{q.size}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Batch Count */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-3">批量生成</label>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="1"
                        max="9"
                        value={batchCount}
                        onChange={(e) => setBatchCount(parseInt(e.target.value))}
                        className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-500"
                      />
                      <div className="w-20 flex items-center justify-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                        <span className="text-lg font-bold text-violet-600">{batchCount}</span>
                        <span className="text-xs text-gray-400">张</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Generate Button */}
              <motion.button
                whileHover={{ scale: 1.01, y: -2 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className={`w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-3 shadow-lg transition-all ${
                  !prompt.trim() || isGenerating
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                    : 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:shadow-violet-500/40'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    正在生成... {Math.round(generationProgress)}%
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    开始生成 {batchCount > 1 ? `${batchCount}张图片` : ''}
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
                        <span className="text-sm text-gray-600">生成进度</span>
                        <span className="text-sm font-medium text-violet-600">{Math.round(generationProgress)}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${generationProgress}%` }}
                          className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                        <span>AI 正在理解你的创意...</span>
                        <span>预计剩余 {Math.max(0, Math.round((100 - generationProgress) / 10))} 秒</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Generated Preview */}
              <AnimatePresence>
                {generationComplete && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                  >
                    <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Check className="w-5 h-5 text-emerald-500" />
                        <h2 className="font-semibold text-gray-900">生成完成</h2>
                      </div>
                      <button
                        onClick={() => setGeneratedImages(prev => prev.slice(batchCount))}
                        className="text-sm text-gray-500 hover:text-gray-700"
                      >
                        清除预览
                      </button>
                    </div>
                    <div className="p-5">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {generatedImages.slice(0, batchCount).map((image, idx) => (
                          <motion.div
                            key={image.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className={`${getAspectClass(aspectRatio)} rounded-xl bg-gradient-to-br ${image.color} flex items-center justify-center relative overflow-hidden`}
                          >
                            <ImageIcon className="w-10 h-10 text-white/60" />
                            <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors flex items-center justify-center">
                              <div className="opacity-0 hover:opacity-100 flex items-center gap-2 transition-opacity">
                                <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white">
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-700 hover:bg-white">
                                  <Download className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Right - Tips & Recent */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-4 flex flex-col gap-6"
            >
              {/* Recent Generations */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-violet-600" />
                      <h2 className="font-semibold text-gray-900">最近生成</h2>
                    </div>
                    <button
                      onClick={() => setShowHistory(true)}
                      className="text-xs text-violet-600 hover:text-violet-700 font-medium"
                    >
                      查看全部
                    </button>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  {generatedImages.slice(0, 4).map((image) => (
                    <motion.div
                      key={image.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer group"
                    >
                      <div className={`w-14 h-14 rounded-lg bg-gradient-to-br ${image.color} flex items-center justify-center flex-shrink-0`}>
                        <ImageIcon className="w-6 h-6 text-white/70" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">{image.title}</h3>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-violet-600">{image.style}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs text-gray-400">{image.createdAt}</span>
                        </div>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                        <button className="p-1.5 rounded-lg hover:bg-white text-gray-400 hover:text-gray-600">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}

                  {generatedImages.length === 0 && (
                    <div className="text-center py-8 text-gray-400">
                      <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">暂无生成记录</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Style Preview */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-5 flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <Palette className="w-5 h-5 text-violet-600" />
                  <h2 className="font-semibold text-gray-900">当前风格预览</h2>
                </div>
                <div className={`aspect-video rounded-xl bg-gradient-to-br ${stylePresets.find(s => s.id === selectedStyle)?.gradient || 'from-violet-500 to-purple-500'} flex items-center justify-center mb-4`}>
                  <div className="text-center text-white/90">
                    <ImageIcon className="w-10 h-10 mx-auto mb-1 opacity-70" />
                    <p className="text-xs font-medium">{stylePresets.find(s => s.id === selectedStyle)?.name}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 text-center">
                  {stylePresets.find(s => s.id === selectedStyle)?.desc}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Detail Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                const image = generatedImages.find(img => img.id === selectedImage)
                if (!image) return null
                return (
                  <>
                    <div className={`aspect-square bg-gradient-to-br ${image.color} flex items-center justify-center relative`}>
                      <ImageIcon className="w-24 h-24 text-white/60" />
                      <button
                        onClick={() => setSelectedImage(null)}
                        className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur-sm rounded-full text-white hover:bg-white/30 transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{image.title}</h3>
                      <div className="space-y-2 text-sm text-gray-600 mb-4">
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">风格:</span>
                          <span className="text-violet-600 font-medium">{image.style}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">尺寸:</span>
                          <span>{image.size}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-400">生成时间:</span>
                          <span>{image.createdAt}</span>
                        </div>
                      </div>
                      <div className="bg-gray-50 rounded-xl p-3 mb-4">
                        <p className="text-xs text-gray-500 mb-1">提示词</p>
                        <p className="text-sm text-gray-700">{image.prompt}</p>
                      </div>
                      <div className="flex gap-3">
                        <button className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold flex items-center justify-center gap-2">
                          <Download className="w-5 h-5" />
                          下载图片
                        </button>
                        <button
                          onClick={() => copyPrompt(image.id, image.prompt)}
                          className="px-5 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
                        >
                          {copiedId === image.id ? <CheckCheck className="w-5 h-5 text-green-500" /> : <CopyIcon className="w-5 h-5" />}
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
    </motion.div>
  )
}
