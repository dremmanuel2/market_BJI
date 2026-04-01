'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ============= Types =============
// 一级知识库（类文件夹）
interface KnowledgeBase {
  id: number
  name: string
  count: number
  color: string
  description: string
  createdAt: string
  documents: KnowledgeDocument[]
}

// 二级文档
interface KnowledgeDocument {
  id: number
  name: string
  parseStatus: '解析完成' | '解析中' | '解析失败' | '待解析'
  createTime: string
  fileSize: string
}

// ============= Mock Data =============
const initialKnowledgeBases: KnowledgeBase[] = [
  {
    id: 1, name: '产品知识库', count: 3, color: '#06B6D4',
    description: '产品介绍、功能说明、使用指南',
    createdAt: '2026-03-01',
    documents: [
      { id: 1, name: 'AI超级员工产品介绍.pdf', parseStatus: '解析完成', createTime: '2026-03-30 14:30', fileSize: '2.3MB' },
      { id: 2, name: '智能剪辑功能使用指南.docx', parseStatus: '解析完成', createTime: '2026-03-29 10:20', fileSize: '1.8MB' },
      { id: 3, name: '数字人克隆操作手册.pdf', parseStatus: '解析中', createTime: '2026-03-28 16:45', fileSize: '3.5MB' },
    ]
  },
  {
    id: 2, name: '销售话术库', count: 2, color: '#8B5CF6',
    description: '开场白、异议处理、促成成交话术',
    createdAt: '2026-02-15',
    documents: [
      { id: 4, name: '新客户开场白话术.pdf', parseStatus: '解析完成', createTime: '2026-03-28 16:45', fileSize: '0.8MB' },
      { id: 5, name: '价格异议处理话术.docx', parseStatus: '解析完成', createTime: '2026-03-27 11:30', fileSize: '1.2MB' },
    ]
  },
  {
    id: 3, name: 'FAQ问答库', count: 2, color: '#10B981',
    description: '常见问题、售前咨询、售后服务',
    createdAt: '2026-02-20',
    documents: [
      { id: 6, name: '如何购买和开通服务.pdf', parseStatus: '解析完成', createTime: '2026-03-26 09:15', fileSize: '0.5MB' },
      { id: 7, name: '退款和售后政策.docx', parseStatus: '待解析', createTime: '2026-03-25 15:00', fileSize: '0.9MB' },
    ]
  },
  {
    id: 4, name: '企业文档库', count: 1, color: '#F59E0B',
    description: '公司介绍、规章制度、流程规范',
    createdAt: '2026-01-10',
    documents: [
      { id: 8, name: '公司简介v2.pdf', parseStatus: '解析完成', createTime: '2026-03-20 10:00', fileSize: '4.1MB' },
    ]
  },
  {
    id: 5, name: '行业知识库', count: 1, color: '#3B82F6',
    description: '行业报告、竞品分析、市场趋势',
    createdAt: '2026-01-15',
    documents: [
      { id: 9, name: '竞品对比分析报告.pdf', parseStatus: '解析失败', createTime: '2026-03-23 10:00', fileSize: '2.7MB' },
    ]
  },
  {
    id: 6, name: '培训素材库', count: 0, color: '#EC4899',
    description: '新人培训、技能提升、案例分享',
    createdAt: '2026-03-05',
    documents: []
  },
]

// ============= Sub Components =============

// 一级知识库卡片
function KnowledgeBaseCard({
  kb,
  onClick,
  onEdit,
  onDelete,
  delay = 0
}: {
  kb: KnowledgeBase
  onClick: () => void
  onEdit: () => void
  onDelete: () => void
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-md hover:border-cyan-200 transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer font-medium text-lg"
          style={{ backgroundColor: `${kb.color}15`, color: kb.color }}
          onClick={onClick}
        >
          {kb.name.charAt(0)}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onEdit}
            className="px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-cyan-600 text-xs"
          >
            编辑
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-red-500 text-xs"
          >
            删除
          </button>
        </div>
      </div>
      <h3
        className="font-semibold text-gray-900 mb-1 cursor-pointer hover:text-cyan-600 transition-colors"
        onClick={onClick}
      >
        {kb.name}
      </h3>
      <p className="text-sm text-gray-500 mb-3 line-clamp-2">{kb.description}</p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">创建于 {kb.createdAt}</span>
        <span
          className="px-3 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: `${kb.color}15`, color: kb.color }}
        >
          {kb.count} 个文档
        </span>
      </div>
    </motion.div>
  )
}

// 解析状态徽章
function ParseStatusBadge({ status }: { status: KnowledgeDocument['parseStatus'] }) {
  const config: Record<string, { bg: string; text: string }> = {
    '解析完成': { bg: 'bg-emerald-50', text: 'text-emerald-600' },
    '解析中': { bg: 'bg-blue-50', text: 'text-blue-600' },
    '解析失败': { bg: 'bg-red-50', text: 'text-red-600' },
    '待解析': { bg: 'bg-gray-100', text: 'text-gray-500' },
  }
  const c = config[status] || config['待解析']
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${c.bg} ${c.text}`}>
      {status}
    </span>
  )
}

// 新建/编辑知识库弹窗
function KnowledgeBaseModal({
  open,
  onClose,
  onSave,
  initial,
}: {
  open: boolean
  onClose: () => void
  onSave: (data: { name: string; description: string; color: string }) => void
  initial?: KnowledgeBase
}) {
  const [name, setName] = useState(initial?.name || '')
  const [description, setDescription] = useState(initial?.description || '')
  const [color, setColor] = useState(initial?.color || '#06B6D4')

  const colors = ['#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#EF4444', '#6366F1']

  const handleSave = () => {
    if (!name.trim()) return
    onSave({ name, description, color })
    onClose()
  }

  if (!open) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">{initial ? '编辑知识库' : '新建知识库'}</h2>
          <button onClick={onClose} className="px-3 py-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 text-sm">
            关闭
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">名称</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="请输入知识库名称"
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">颜色</label>
            <div className="flex flex-wrap gap-2">
              {colors.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-all ${
                    color === c ? 'ring-2 ring-offset-2 ring-cyan-500' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="请输入知识库描述"
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors">
            取消
          </button>
          <button onClick={handleSave} className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all">
            保存
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

// ============= Tab 1: 知识库管理 =============
export function KnowledgeBaseManagement() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>(initialKnowledgeBases)
  const [selectedKB, setSelectedKB] = useState<KnowledgeBase | null>(null)
  const [showKBModal, setShowKBModal] = useState(false)
  const [editingKB, setEditingKB] = useState<KnowledgeBase | null>(null)
  const [selectedDocs, setSelectedDocs] = useState<Set<number>>(new Set())

  // 进入二级文档列表
  const handleKBClick = (kb: KnowledgeBase) => {
    setSelectedKB(kb)
    setSelectedDocs(new Set())
  }

  // 返回一级列表
  const handleBack = () => {
    setSelectedKB(null)
    setSelectedDocs(new Set())
  }

  // 新建知识库
  const handleNewKB = () => {
    setEditingKB(null)
    setShowKBModal(true)
  }

  // 编辑知识库
  const handleEditKB = (kb: KnowledgeBase) => {
    setEditingKB(kb)
    setShowKBModal(true)
  }

  // 保存知识库
  const handleSaveKB = (data: { name: string; description: string; color: string }) => {
    if (editingKB) {
      setKnowledgeBases(prev => prev.map(kb =>
        kb.id === editingKB.id
          ? { ...kb, ...data }
          : kb
      ))
      if (selectedKB?.id === editingKB.id) {
        setSelectedKB(prev => prev ? { ...prev, ...data } : null)
      }
    } else {
      const newKB: KnowledgeBase = {
        id: Date.now(),
        ...data,
        count: 0,
        createdAt: new Date().toISOString().split('T')[0],
        documents: [],
      }
      setKnowledgeBases(prev => [...prev, newKB])
    }
  }

  // 删除知识库
  const handleDeleteKB = (kb: KnowledgeBase) => {
    setKnowledgeBases(prev => prev.filter(k => k.id !== kb.id))
    if (selectedKB?.id === kb.id) {
      setSelectedKB(null)
    }
  }

  // 切换文档选中
  const toggleDoc = (docId: number) => {
    setSelectedDocs(prev => {
      const next = new Set(prev)
      if (next.has(docId)) next.delete(docId)
      else next.add(docId)
      return next
    })
  }

  // 批量删除文档
  const handleBatchDelete = () => {
    if (!selectedKB || selectedDocs.size === 0) return
    const updatedKBs = knowledgeBases.map(kb => {
      if (kb.id === selectedKB.id) {
        return {
          ...kb,
          documents: kb.documents.filter(d => !selectedDocs.has(d.id)),
          count: kb.documents.filter(d => !selectedDocs.has(d.id)).length,
        }
      }
      return kb
    })
    setKnowledgeBases(updatedKBs)
    setSelectedKB(updatedKBs.find(kb => kb.id === selectedKB.id) || null)
    setSelectedDocs(new Set())
  }

  // 删除单个文档
  const handleDeleteDoc = (docId: number) => {
    const updatedKBs = knowledgeBases.map(kb => {
      if (kb.id === selectedKB?.id) {
        return {
          ...kb,
          documents: kb.documents.filter(d => d.id !== docId),
          count: kb.documents.filter(d => d.id !== docId).length,
        }
      }
      return kb
    })
    setKnowledgeBases(updatedKBs)
    setSelectedKB(updatedKBs.find(kb => kb.id === selectedKB?.id) || null)
  }

  return (
    <div className="space-y-5">
      {/* ====== 一级：知识库列表 ====== */}
      {!selectedKB && (
        <>
          {/* 操作栏 */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">知识库管理</h2>
              <p className="text-sm text-gray-500 mt-0.5">共 {knowledgeBases.length} 个知识库</p>
            </div>
            <button
              onClick={handleNewKB}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
            >
              新建知识库
            </button>
          </div>

          {/* 知识库卡片网格 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {knowledgeBases.map((kb, index) => (
              <KnowledgeBaseCard
                key={kb.id}
                kb={kb}
                onClick={() => handleKBClick(kb)}
                onEdit={() => handleEditKB(kb)}
                onDelete={() => handleDeleteKB(kb)}
                delay={index * 0.08}
              />
            ))}
          </div>
        </>
      )}

      {/* ====== 二级：文档列表 ====== */}
      {selectedKB && (
        <>
          {/* 顶部导航栏 */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="px-3 py-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500 hover:text-gray-700 text-sm"
              >
                返回
              </button>
              <div className="flex items-center gap-2">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-medium text-sm"
                  style={{ backgroundColor: `${selectedKB.color}15`, color: selectedKB.color }}
                >
                  {selectedKB.name.charAt(0)}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{selectedKB.name}</h2>
                  <p className="text-xs text-gray-500">{selectedKB.description}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {selectedDocs.size > 0 && (
                <button
                  onClick={handleBatchDelete}
                  className="px-4 py-2 rounded-xl border border-red-200 text-red-600 font-medium hover:bg-red-50 transition-colors text-sm"
                >
                  删除已选 ({selectedDocs.size})
                </button>
              )}
              <button className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm">
                批量导入
              </button>
            </div>
          </div>

          {/* 文档列表 */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {selectedKB.documents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <p className="text-sm">暂无文档，点击"批量导入"添加</p>
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left w-10">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 text-cyan-500 focus:ring-cyan-500"
                        checked={selectedDocs.size === selectedKB.documents.length && selectedKB.documents.length > 0}
                        onChange={() => {
                          if (selectedDocs.size === selectedKB.documents.length) {
                            setSelectedDocs(new Set())
                          } else {
                            setSelectedDocs(new Set(selectedKB.documents.map(d => d.id)))
                          }
                        }}
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">文档名称</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">解析状态</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">大小</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">创建时间</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {selectedKB.documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-gray-300 text-cyan-500 focus:ring-cyan-500"
                          checked={selectedDocs.has(doc.id)}
                          onChange={() => toggleDoc(doc.id)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-900 text-sm">{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <ParseStatusBadge status={doc.parseStatus} />
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">{doc.fileSize}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{doc.createTime}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button className="px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-cyan-600 text-xs" title="预览">
                            预览
                          </button>
                          {doc.parseStatus === '解析失败' && (
                            <button className="px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-blue-600 text-xs" title="重新解析">
                              重新解析
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteDoc(doc.id)}
                            className="px-3 py-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-red-500 text-xs"
                            title="删除"
                          >
                            删除
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* 知识库新建/编辑弹窗 */}
      <KnowledgeBaseModal
        open={showKBModal}
        onClose={() => setShowKBModal(false)}
        onSave={handleSaveKB}
        initial={editingKB || undefined}
      />
    </div>
  )
}

// ============= Tab 2: 智能问答 =============
export function IntelligentQA() {
  const [question, setQuestion] = useState('')
  const [isSearching] = useState(false)
  const [selectedSource, setSelectedSource] = useState<string>('全部')
  const [selectedModes, setSelectedModes] = useState<string[]>(['knowledge'])
  const [sourceExpanded, setSourceExpanded] = useState(true)
  const [chatHistory, setChatHistory] = useState<{q: string; a: string; time: string; isUser: boolean; sources?: {name: string; relevance: number}[]; modes?: string[]}[]>([
    { q: 'AI超级员工有哪些核心功能？', a: 'AI超级员工包含六大核心角色：\n\n1. 内容策划官：热点追踪、选题规划、营销策略、脚本生成\n2. 多媒体制作人：智能剪辑、数字人克隆、文生视频\n3. 推广专员：多平台发布、定时任务、POI管理\n4. 市场情报官：公域获客、B2B获客、批量触达\n5. 销售中心：私信聚合、微助手、销售漏斗\n6. 知识顾问：知识库管理、智能问答\n\n覆盖推广→获客→引流→转化全流程。', time: '10:20', isUser: true, sources: [{name: '产品知识库', relevance: 98}, {name: '企业文档库', relevance: 85}], modes: ['knowledge'] },
    { q: '智能剪辑功能有什么特点？', a: '智能剪辑的核心优势：\n\n• 批量化生产：一次生成几百上千个不重复原创视频\n• AI自动识别素材，智能剪辑拼接\n• 支持多轨道编辑（镜头1/2/3...）\n• 自定义时长、风格、特效\n• 工厂模式（批量）和组合模式（精细）双模式\n\n几分钟即可完成以往数小时的手动剪辑工作。', time: '10:22', isUser: false, sources: [{name: '产品知识库', relevance: 96}], modes: ['knowledge'] },
    { q: '数字人克隆需要准备什么？', a: '数字人克隆所需准备：\n\n1. 视频素材：5-10分钟正面半身真人视频\n2. 声音素材：建议同步录制声音样本\n3. 企业认证：需完成企业实名认证\n\n训练完成后自动生成专属数字人形象和音色，可替代真人出镜拍摄口播视频，无需背台词。', time: '10:25', isUser: true, sources: [{name: '产品知识库', relevance: 94}, {name: 'FAQ问答库', relevance: 88}], modes: ['knowledge', 'deep'] },
  ])

  const knowledgeSources = [
    { name: '产品知识库', count: 128, color: '#06B6D4' },
    { name: '销售话术库', count: 256, color: '#8B5CF6' },
    { name: 'FAQ问答库', count: 89, color: '#10B981' },
    { name: '企业文档库', count: 67, color: '#F59E0B' },
  ]

  const searchModes = [
    { id: 'knowledge', label: '知识库', color: '#06B6D4' },
    { id: 'deep', label: '深度思考', color: '#8B5CF6' },
    { id: 'web', label: '联网', color: '#F59E0B' },
  ]

  const toggleMode = (modeId: string) => {
    setSelectedModes(prev =>
      prev.includes(modeId)
        ? prev.filter(m => m !== modeId)
        : [...prev, modeId]
    )
  }

  const handleSend = () => {
    if (!question.trim()) return
    const userEntry = { q: question, a: '', time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), isUser: true, sources: [], modes: [...selectedModes] }
    const aiEntry = { q: '', a: '正在为您查询知识库，请稍候...', time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }), isUser: false, sources: [], modes: [...selectedModes] }
    setChatHistory([...chatHistory, userEntry, aiEntry])
    setQuestion('')

    // Simulate AI response
    setTimeout(() => {
      setChatHistory(prev => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          a: '根据您的知识库，我为您找到了相关信息。AI超级员工的数字人克隆功能可以帮助您快速创建虚拟主播形象。具体流程是：1. 登录系统后进入"多媒体制作人"模块；2. 点击"数字人克隆"；3. 按照提示上传视频素材。建议使用5-10分钟的正面半身视频效果最佳。',
          sources: [{name: '产品知识库', relevance: 96}, {name: 'FAQ问答库', relevance: 89}]
        }
        return updated
      })
    }, 1500)
  }

  return (
    <div className="space-y-6">
      {/* Main Content - Full Width Chat */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col" style={{ height: '680px' }}>
        {/* Header */}
        <div className="p-5 border-b border-gray-100"></div>

        {/* Chat History */}
        <div className="flex-1 overflow-auto p-5 space-y-5">
          {chatHistory.map((chat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              {/* AI 回复 - 头像在左 */}
              {!chat.isUser && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                    AI
                  </div>
                  <div className="flex-1 max-w-3xl">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-sm font-medium text-gray-900">AI助手</span>
                      <span className="text-xs text-gray-400">{chat.time}</span>
                      {chat.modes && chat.modes.map((mode) => {
                        const modeInfo = searchModes.find(m => m.id === mode)
                        return modeInfo ? (
                          <span
                            key={mode}
                            className="px-2 py-0.5 rounded text-xs text-white"
                            style={{ backgroundColor: modeInfo.color }}
                          >
                            {modeInfo.label}
                          </span>
                        ) : null
                      })}
                    </div>
                    <div className="bg-gray-100 text-gray-800 rounded-2xl rounded-tl-sm p-4">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{chat.a}</p>
                    </div>
                    {/* Source Tags */}
                    {chat.sources && chat.sources.length > 0 && (
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <span className="text-xs text-gray-400">来源:</span>
                        {chat.sources.map((source, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-cyan-50 text-cyan-600 rounded text-xs flex items-center gap-1"
                          >
                            <div
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: knowledgeSources.find(s => s.name === source.name)?.color || '#06B6D4' }}
                            />
                            {source.name}
                            <span className="text-cyan-400">{source.relevance}%</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 用户问题 - 头像在右 */}
              {chat.isUser && (
                <div className="flex gap-3 justify-end">
                  <div className="flex-1 max-w-3xl flex flex-col items-end">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-400">{chat.time}</span>
                      <span className="text-sm font-medium text-gray-900">您</span>
                    </div>
                    <div className="bg-cyan-50 text-gray-800 rounded-2xl rounded-tr-sm p-4">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{chat.q}</p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                    我
                  </div>
                </div>
              )}
            </motion.div>
          ))}

          {isSearching && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
                AI
              </div>
              <div className="flex-1 max-w-3xl">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-sm font-medium text-gray-900">AI助手</span>
                  {selectedModes.map((mode) => {
                    const modeInfo = searchModes.find(m => m.id === mode)
                    return modeInfo ? (
                      <span
                        key={mode}
                        className="px-2 py-0.5 rounded text-xs text-white"
                        style={{ backgroundColor: modeInfo.color }}
                      >
                        {modeInfo.label}中...
                      </span>
                    ) : null
                  })}
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Section - Source Selection & Input */}
        <div className="border-t border-gray-100">
          {/* Knowledge Source Selector - Collapsible */}
          <div className="p-4 border-b border-gray-100">
            <button
              onClick={() => setSourceExpanded(!sourceExpanded)}
              className="w-full flex items-center justify-between text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors"
            >
              <span className="flex items-center gap-2">
                选择知识来源
                <span className="text-xs text-gray-400">
                  ({selectedSource === '全部' ? '全部知识库' : selectedSource})
                </span>
              </span>
              <span className={`transition-transform ${sourceExpanded ? 'rotate-90' : ''}`}>{'>'}</span>
            </button>

            {/* Expandable Source List */}
            <AnimatePresence>
              {sourceExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="pt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedSource('全部')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                        selectedSource === '全部'
                          ? 'bg-cyan-500 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-current opacity-50" />
                      全部
                    </button>
                    {knowledgeSources.map((source) => (
                      <button
                        key={source.name}
                        onClick={() => setSelectedSource(source.name)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                          selectedSource === source.name
                            ? 'text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        style={selectedSource === source.name ? { backgroundColor: source.color } : {}}
                      >
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: source.color, opacity: selectedSource === source.name ? 1 : 0.5 }} />
                        {source.name}
                        <span className="text-xs opacity-60">{source.count}条</span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-100">
            {/* Input with mode pills inside */}
            <div className="flex gap-3">
              <div className="flex-1 flex items-center px-3 py-2.5 bg-gray-50 rounded-2xl border border-gray-200 focus-within:border-cyan-500 focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all">
                {/* Mode Pills - Inside Input */}
                <div className="flex items-center gap-1.5 mr-3">
                  {searchModes.map((mode) => {
                    const isActive = selectedModes.includes(mode.id)
                    return (
                      <button
                        key={mode.id}
                        onClick={() => toggleMode(mode.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
                          isActive
                            ? 'text-white'
                            : 'text-gray-400 bg-gray-200 hover:bg-gray-300'
                        }`}
                        style={isActive ? { backgroundColor: mode.color } : {}}
                      >
                        {mode.label}
                      </button>
                    )
                  })}
                </div>

                {/* Text Input */}
                <input
                  type="text"
                  placeholder="有什么可以帮助您的？"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1 bg-transparent outline-none text-sm text-gray-900 placeholder-gray-400"
                />
              </div>

              {/* Send Button */}
              <button
                onClick={handleSend}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
              >
                发送
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============= Main Component =============

export default function KnowledgeAdvisorModule() {
  return (
    <div className="space-y-6">
      {/* Module Header */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
          <span className="text-white text-xl font-bold">知</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">知识顾问</h1>
          <p className="text-sm text-gray-500">企业级知识管理平台，为销售和客服提供统一的知识支撑</p>
        </div>
      </div>

      {/* Tab Content - Direct render based on sidebar selection */}
      <KnowledgeBaseManagement />
    </div>
  )
}
