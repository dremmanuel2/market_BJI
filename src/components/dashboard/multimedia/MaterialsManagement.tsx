'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import {
  FolderOpen,
  Upload,
  Film,
  Image,
  Music,
  Search,
  Filter,
  Grid3X3,
  List,
  Check,
  X,
  Plus,
  Trash2,
  Download,
  MoreHorizontal,
  Star,
  Clock,
  HardDrive,
  Tag,
  Edit3,
  Eye,
  Copy,
  Move,
  FolderPlus,
  FileVideo,
  FileImage,
  FileAudio,
  ChevronDown,
  RefreshCw
} from 'lucide-react'

// Mock materials data
const mockMaterials = [
  { id: 1, type: 'video', title: '产品展示_001', duration: '00:45', size: '24.5MB', createdAt: '2026-03-28', tags: ['产品', '主推'], starred: true, thumbnail: null },
  { id: 2, type: 'video', title: '使用场景_002', duration: '01:20', size: '48.2MB', createdAt: '2026-03-27', tags: ['场景', '种草'], starred: false, thumbnail: null },
  { id: 3, type: 'video', title: '用户评价_003', duration: '00:30', size: '12.8MB', createdAt: '2026-03-26', tags: ['口碑', 'UGC'], starred: true, thumbnail: null },
  { id: 4, type: 'video', title: '品牌故事_004', duration: '02:15', size: '86.3MB', createdAt: '2026-03-25', tags: ['品牌', '情怀'], starred: false, thumbnail: null },
  { id: 5, type: 'video', title: '促销活动_005', duration: '00:25', size: '15.6MB', createdAt: '2026-03-24', tags: ['促销', '限时'], starred: false, thumbnail: null },
  { id: 6, type: 'video', title: '新品发布_006', duration: '01:45', size: '65.1MB', createdAt: '2026-03-23', tags: ['新品', '发布'], starred: true, thumbnail: null },
  { id: 7, type: 'video', title: '教程讲解_007', duration: '03:20', size: '128MB', createdAt: '2026-03-22', tags: ['教程', '教育'], starred: false, thumbnail: null },
  { id: 8, type: 'video', title: '幕后花絮_008', duration: '00:55', size: '32.4MB', createdAt: '2026-03-21', tags: ['花絮', '趣味'], starred: false, thumbnail: null },
  { id: 9, type: 'image', title: '产品主图', size: '2.4MB', createdAt: '2026-03-20', tags: ['产品', '主图'], starred: true, thumbnail: null },
  { id: 10, type: 'image', title: '场景背景图', size: '4.8MB', createdAt: '2026-03-19', tags: ['场景', '背景'], starred: false, thumbnail: null },
  { id: 11, type: 'image', title: 'logo标识', size: '0.8MB', createdAt: '2026-03-18', tags: ['品牌', 'logo'], starred: false, thumbnail: null },
  { id: 12, type: 'image', title: '团队合照', size: '3.2MB', createdAt: '2026-03-17', tags: ['团队', '合影'], starred: false, thumbnail: null },
  { id: 13, type: 'audio', title: '背景音乐_001', duration: '03:45', size: '8.6MB', createdAt: '2026-03-16', tags: ['BGM', '欢快'], starred: true, thumbnail: null },
  { id: 14, type: 'audio', title: '配音旁白_001', duration: '01:30', size: '4.2MB', createdAt: '2026-03-15', tags: ['配音', '男声'], starred: false, thumbnail: null },
]

const folders = [
  { id: 'product', name: '产品素材', count: 8, color: '#8B5CF6' },
  { id: 'scene', name: '场景素材', count: 5, color: '#3B82F6' },
  { id: 'brand', name: '品牌素材', count: 3, color: '#10B981' },
  { id: 'promotion', name: '促销素材', count: 4, color: '#F59E0B' },
  { id: 'tutorial', name: '教程素材', count: 2, color: '#06B6D4' },
]

const typeFilters = [
  { id: 'all', name: '全部', icon: Grid3X3, count: 14 },
  { id: 'video', name: '视频', icon: Film, count: 8 },
  { id: 'image', name: '图片', icon: Image, count: 4 },
  { id: 'audio', name: '音频', icon: Music, count: 2 },
]

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function MaterialsManagement() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selectedItems, setSelectedItems] = useState<number[]>([])
  const [materials, setMaterials] = useState(mockMaterials)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [activeFolder, setActiveFolder] = useState<string | null>(null)

  // Filter materials
  const filteredMaterials = materials.filter(m => {
    const matchesSearch = m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesType = typeFilter === 'all' || m.type === typeFilter
    return matchesSearch && matchesType
  })

  // Toggle selection
  const toggleSelect = (id: number) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  // Toggle star
  const toggleStar = (id: number) => {
    setMaterials(prev =>
      prev.map(m => m.id === id ? { ...m, starred: !m.starred } : m)
    )
  }

  // Delete selected
  const deleteSelected = () => {
    setMaterials(prev => prev.filter(m => !selectedItems.includes(m.id)))
    setSelectedItems([])
  }

  // Get type icon
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return FileVideo
      case 'image': return FileImage
      case 'audio': return FileAudio
      default: return FileVideo
    }
  }

  // Get type color
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'video': return '#8B5CF6'
      case 'image': return '#F59E0B'
      case 'audio': return '#3B82F6'
      default: return '#6B7280'
    }
  }

  // Calculate storage
  const totalSize = materials.reduce((sum, m) => sum + parseFloat(m.size), 0)
  const usedSize = totalSize.toFixed(1)
  const totalQuota = '10GB'
  const usagePercent = (totalSize / 10240 * 100).toFixed(1)

  return (
    <motion.div variants={item} initial="hidden" animate="show" className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-white rounded-2xl p-5 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-50">
              <FolderOpen className="w-5 h-5 text-purple-500" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+12</span>
          </div>
          <div className="text-2xl font-bold mb-1">{materials.length}</div>
          <div className="text-sm text-gray-500">素材总数</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-5 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-blue-50">
              <Film className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <div className="text-2xl font-bold mb-1">{materials.filter(m => m.type === 'video').length}</div>
          <div className="text-sm text-gray-500">视频素材</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl p-5 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50">
              <Image className="w-5 h-5 text-amber-500" />
            </div>
          </div>
          <div className="text-2xl font-bold mb-1">{materials.filter(m => m.type === 'image').length}</div>
          <div className="text-sm text-gray-500">图片素材</div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-5 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-50">
              <Music className="w-5 h-5 text-indigo-500" />
            </div>
          </div>
          <div className="text-2xl font-bold mb-1">{materials.filter(m => m.type === 'audio').length}</div>
          <div className="text-sm text-gray-500">音频素材</div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar - Folders */}
        <div className="space-y-6">
          {/* Storage Info */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">存储空间</h3>
              <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
            <div className="mb-3">
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] rounded-full transition-all"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">已使用 {usedSize}MB</span>
              <span className="text-gray-400">/ {totalQuota}</span>
            </div>
          </div>

          {/* Folder List */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">文件夹</h3>
              <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <button
                onClick={() => setActiveFolder(null)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  activeFolder === null ? 'bg-[#F5F3FF] text-[#8B5CF6]' : 'hover:bg-gray-50 text-gray-600'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <FolderOpen className="w-4 h-4 text-gray-500" />
                </div>
                <span className="flex-1 text-left font-medium">全部素材</span>
                <span className="text-xs text-gray-400">{materials.length}</span>
              </button>
              {folders.map((folder) => (
                <button
                  key={folder.id}
                  onClick={() => setActiveFolder(folder.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                    activeFolder === folder.id ? 'bg-[#F5F3FF] text-[#8B5CF6]' : 'hover:bg-gray-50 text-gray-600'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${folder.color}20` }}
                  >
                    <FolderOpen className="w-4 h-4" style={{ color: folder.color }} />
                  </div>
                  <span className="flex-1 text-left font-medium">{folder.name}</span>
                  <span className="text-xs text-gray-400">{folder.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Tags */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold mb-4">智能标签</h3>
            <div className="flex flex-wrap gap-2">
              {['产品', '场景', '品牌', '促销', '教程', '口碑', 'UGC', '新品'].map((tag) => (
                <button
                  key={tag}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-50 text-gray-600 hover:bg-[#F5F3FF] hover:text-[#8B5CF6] transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Toolbar */}
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Search */}
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索素材名称或标签..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 focus:bg-white focus:border-[#8B5CF6] focus:ring-2 focus:ring-[#8B5CF6]/20 outline-none transition-all text-sm"
                />
              </div>

              {/* Type Filter */}
              <div className="flex items-center gap-2">
                {typeFilters.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setTypeFilter(filter.id)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                      typeFilter === filter.id
                        ? 'bg-[#8B5CF6] text-white'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <filter.icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{filter.name}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                      typeFilter === filter.id ? 'bg-white/20' : 'bg-gray-100'
                    }`}>
                      {filter.count}
                    </span>
                  </button>
                ))}
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-gray-50 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-[#8B5CF6]' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-[#8B5CF6]' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Upload Button */}
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] text-white font-medium hover:shadow-lg hover:shadow-purple-500/25 transition-all"
              >
                <Upload className="w-4 h-4" />
                上传素材
              </button>
            </div>

            {/* Selection Actions */}
            {selectedItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-3 bg-[#F5F3FF] rounded-xl flex items-center justify-between"
              >
                <span className="text-sm text-[#8B5CF6] font-medium">
                  已选择 {selectedItems.length} 个素材
                </span>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 rounded-lg bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-1">
                    <Move className="w-3.5 h-3.5" />
                    移动
                  </button>
                  <button className="px-3 py-1.5 rounded-lg bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" />
                    下载
                  </button>
                  <button
                    onClick={deleteSelected}
                    className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    删除
                  </button>
                  <button
                    onClick={() => setSelectedItems([])}
                    className="p-1.5 rounded-lg hover:bg-white text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Materials Grid/List */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              <AnimatePresence mode="popLayout">
                {filteredMaterials.map((material) => {
                  const TypeIcon = getTypeIcon(material.type)
                  const typeColor = getTypeColor(material.type)
                  return (
                    <motion.div
                      key={material.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className={`bg-white rounded-2xl border-2 overflow-hidden cursor-pointer transition-all group ${
                        selectedItems.includes(material.id)
                          ? 'border-[#8B5CF6] ring-4 ring-[#8B5CF6]/10'
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                      onClick={() => toggleSelect(material.id)}
                    >
                      {/* Thumbnail */}
                      <div
                        className="aspect-video relative flex items-center justify-center"
                        style={{ backgroundColor: `${typeColor}10` }}
                      >
                        <TypeIcon className="w-12 h-12" style={{ color: typeColor, opacity: 0.5 }} />
                        {material.duration && (
                          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 text-white text-xs font-medium">
                            {material.duration}
                          </div>
                        )}
                        {material.type === 'video' && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                              <Eye className="w-5 h-5 text-gray-700 ml-0.5" />
                            </div>
                          </div>
                        )}
                        {/* Selection indicator */}
                        {selectedItems.includes(material.id) && (
                          <div className="absolute top-2 left-2 w-5 h-5 bg-[#8B5CF6] rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                        {/* Star */}
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleStar(material.id); }}
                          className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Star className={`w-4 h-4 ${material.starred ? 'text-amber-500 fill-amber-500' : 'text-gray-400'}`} />
                        </button>
                      </div>

                      {/* Info */}
                      <div className="p-3">
                        <p className="text-sm font-medium truncate mb-1">{material.title}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                          <span>{material.size}</span>
                          <span>·</span>
                          <span>{material.createdAt}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-2">
                          {material.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="px-1.5 py-0.5 rounded text-xs"
                              style={{ backgroundColor: `${typeColor}15`, color: typeColor }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedItems.length === filteredMaterials.length && filteredMaterials.length > 0}
                        onChange={() => {
                          if (selectedItems.length === filteredMaterials.length) {
                            setSelectedItems([])
                          } else {
                            setSelectedItems(filteredMaterials.map(m => m.id))
                          }
                        }}
                        className="w-4 h-4 rounded border-gray-300 text-[#8B5CF6] focus:ring-[#8B5CF6]"
                      />
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">素材</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">类型</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">时长/大小</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">标签</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">日期</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMaterials.map((material) => {
                    const TypeIcon = getTypeIcon(material.type)
                    const typeColor = getTypeColor(material.type)
                    return (
                      <tr
                        key={material.id}
                        className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors cursor-pointer ${
                          selectedItems.includes(material.id) ? 'bg-[#F5F3FF]' : ''
                        }`}
                        onClick={() => toggleSelect(material.id)}
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedItems.includes(material.id)}
                            onChange={() => toggleSelect(material.id)}
                            className="w-4 h-4 rounded border-gray-300 text-[#8B5CF6] focus:ring-[#8B5CF6]"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-12 h-12 rounded-lg flex items-center justify-center"
                              style={{ backgroundColor: `${typeColor}15` }}
                            >
                              <TypeIcon className="w-6 h-6" style={{ color: typeColor }} />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{material.title}</p>
                              <button
                                onClick={(e) => { e.stopPropagation(); toggleStar(material.id); }}
                                className="flex items-center gap-1 text-xs text-gray-400 hover:text-amber-500"
                              >
                                <Star className={`w-3 h-3 ${material.starred ? 'text-amber-500 fill-amber-500' : ''}`} />
                                {material.starred ? '已收藏' : '收藏'}
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className="px-2 py-1 rounded-lg text-xs font-medium"
                            style={{ backgroundColor: `${typeColor}15`, color: typeColor }}
                          >
                            {material.type === 'video' ? '视频' : material.type === 'image' ? '图片' : '音频'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          {material.duration || material.size}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            {material.tags.map((tag) => (
                              <span key={tag} className="px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-600">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">{material.createdAt}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                              <Eye className="w-4 h-4" />
                            </button>
                            <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-red-500">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Empty State */}
          {filteredMaterials.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
              <FolderOpen className="w-16 h-16 text-gray-200 mx-auto mb-4" />
              <h3 className="font-medium text-gray-900 mb-1">暂无素材</h3>
              <p className="text-sm text-gray-500 mb-4">点击上方按钮上传您的第一个素材</p>
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-5 py-2.5 rounded-xl bg-[#8B5CF6] text-white font-medium hover:bg-[#7C3AED] transition-colors inline-flex items-center gap-2"
              >
                <Upload className="w-4 h-4" />
                上传素材
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">上传素材</h2>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 text-gray-400"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Upload Area */}
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-[#8B5CF6] transition-colors cursor-pointer mb-6">
                <Upload className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="font-medium text-gray-900 mb-1">点击或拖拽文件到此处上传</p>
                <p className="text-sm text-gray-500">支持 MP4、MOV、AVI 视频，JPG、PNG 图片，MP3、WAV 音频</p>
              </div>

              {/* Quick Upload Types */}
              <div className="flex items-center gap-3 mb-6">
                <button className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors flex items-center justify-center gap-2">
                  <Film className="w-4 h-4" />
                  视频
                </button>
                <button className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors flex items-center justify-center gap-2">
                  <Image className="w-4 h-4" />
                  图片
                </button>
                <button className="flex-1 py-3 rounded-xl border border-gray-200 text-sm font-medium text-gray-600 hover:border-[#8B5CF6] hover:text-[#8B5CF6] transition-colors flex items-center justify-center gap-2">
                  <Music className="w-4 h-4" />
                  音频
                </button>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors"
                >
                  取消
                </button>
                <button className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#A78BFA] text-white font-medium hover:shadow-lg hover:shadow-purple-500/25 transition-all">
                  开始上传
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
