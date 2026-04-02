'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Plus,
  Search,
  RefreshCw,
  Trash2,
  Check,
  X,
  MoreHorizontal,
  Smartphone,
  Monitor,
  Users,
  Calendar,
  Disc,
  Tv,
  BookOpen,
  Film,
  FileText
} from 'lucide-react'

const platforms = [
  { id: 'douyin', name: '抖音', color: '#3B82F6', icon: Disc },
  { id: 'kuaishou', name: '快手', color: '#10B981', icon: Tv },
  { id: 'xiaohongshu', name: '小红书', color: '#F43F5E', icon: BookOpen },
  { id: 'weixinsp', name: '视频号', color: '#06B6D4', icon: Film },
  { id: 'weibo', name: '微博', color: '#F97316', icon: FileText }
]

const accounts = [
  { id: 1, platform: 'douyin', name: '品牌官方旗舰店', fans: '128.5w', status: 'online', device: 'web', bindTime: '2024-01-15', todayPublish: 5, totalPublish: 1247 },
  { id: 2, platform: 'douyin', name: '品牌直播间', fans: '86.3w', status: 'online', device: 'mobile', bindTime: '2024-02-20', todayPublish: 3, totalPublish: 856 },
  { id: 3, platform: 'kuaishou', name: '品牌官方直播间', fans: '68.2w', status: 'online', device: 'web', bindTime: '2024-01-18', todayPublish: 4, totalPublish: 968 },
  { id: 4, platform: 'xiaohongshu', name: '品牌种草官', fans: '45.2w', status: 'offline', device: 'mobile', bindTime: '2024-03-05', todayPublish: 0, totalPublish: 342 },
  { id: 5, platform: 'weixinsp', name: '官方视频号', fans: '32.8w', status: 'online', device: 'web', bindTime: '2024-02-28', todayPublish: 2, totalPublish: 456 },
  { id: 6, platform: 'weibo', name: '品牌官方微博', fans: '25.6w', status: 'offline', device: 'web', bindTime: '2024-03-10', todayPublish: 0, totalPublish: 128 }
]

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function AccountBinding() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)

  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = account.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesPlatform = !selectedPlatform || account.platform === selectedPlatform
    return matchesSearch && matchesPlatform
  })

  const getPlatformInfo = (platformId: string) => platforms.find(p => p.id === platformId)

  return (
    <motion.div variants={item} initial="hidden" animate="show" className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="text-2xl font-bold text-[#3B82F6]">6</div>
          <div className="text-sm text-gray-500 mt-1">绑定账号</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="text-2xl font-bold text-green-600">4</div>
          <div className="text-sm text-gray-500 mt-1">在线账号</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="text-2xl font-bold text-gray-600">2</div>
          <div className="text-sm text-gray-500 mt-1">离线账号</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="text-2xl font-bold text-[#F59E0B]">386.6w</div>
          <div className="text-sm text-gray-500 mt-1">累计覆盖粉丝</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索账号名称..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedPlatform(null)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              !selectedPlatform
                ? 'bg-[#3B82F6] text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            全部
          </button>
          {platforms.map((platform) => (
            <button
              key={platform.id}
              onClick={() => setSelectedPlatform(platform.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                selectedPlatform === platform.id
                  ? 'bg-[#3B82F6] text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {(() => { const Icon = platform.icon; return <Icon className="w-4 h-4" />; })()}
              {platform.name}
            </button>
          ))}
        </div>
      </div>

      {/* Account List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">平台账号</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">粉丝数</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">绑定方式</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">今日发布</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">累计发布</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">绑定时间</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((account) => {
                const platform = getPlatformInfo(account.platform)
                return (
                  <tr key={account.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${platform?.color}15` }}
                        >
                          {platform?.icon && (() => { const Icon = platform.icon; return <Icon className="w-5 h-5" style={{ color: platform.color }} />; })()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{account.name}</p>
                          <p className="text-xs text-gray-500">{platform?.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium">{account.fans}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${
                        account.status === 'online'
                          ? 'bg-green-50 text-green-600'
                          : 'bg-gray-100 text-gray-500'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${account.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                        {account.status === 'online' ? '在线' : '离线'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        {account.device === 'web' ? (
                          <><Monitor className="w-4 h-4" /> 网页端</>
                        ) : (
                          <><Smartphone className="w-4 h-4" /> 移动端</>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm font-medium text-[#3B82F6]">{account.todayPublish}</span>
                      <span className="text-xs text-gray-400"> 条</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className="text-sm text-gray-600">{account.totalPublish}</span>
                      <span className="text-xs text-gray-400"> 条</span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1.5 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        {account.bindTime}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1">
                        <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors group">
                          <RefreshCw className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-red-50 transition-colors group">
                          <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
