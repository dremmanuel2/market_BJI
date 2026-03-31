'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import {
  Plus,
  MapPin,
  Search,
  Edit,
  Trash2,
  Link2,
  Video,
  Building2,
  Phone,
  Star,
  Eye,
  CheckCircle
} from 'lucide-react'

interface POI {
  id: number
  name: string
  address: string
  city: string
  district: string
  phone: string
  category: string
  rating: number
  fans: string
  status: 'verified' | 'pending' | 'unverified'
  videos: number
  lastVideo?: string
  lastVideoTime?: string
}

const mockPOIs: POI[] = [
  { id: 1, name: '北京朝阳大悦城旗舰店', address: '北京市朝阳区建国路88号大悦城1层', city: '北京', district: '朝阳区', phone: '010-12345678', category: '品牌旗舰店', rating: 4.8, fans: '12.5w', status: 'verified', videos: 45, lastVideo: '门店新品上市活动', lastVideoTime: '2024-03-30' },
  { id: 2, name: '上海浦东陆家嘴店', address: '上海市浦东新区陆家嘴环路1000号', city: '上海', district: '浦东新区', phone: '021-87654321', category: '品牌形象店', rating: 4.6, fans: '8.3w', status: 'verified', videos: 32, lastVideo: '618促销活动', lastVideoTime: '2024-03-29' },
  { id: 3, name: '深圳南山科技园店', address: '深圳市南山区科技园南区深南大道9996号', city: '深圳', district: '南山区', phone: '0755-23456789', category: '品牌体验店', rating: 4.9, fans: '15.2w', status: 'pending', videos: 28, lastVideo: '新品发布会', lastVideoTime: '2024-03-28' },
  { id: 4, name: '成都锦江春熙路店', address: '成都市锦江区春熙路步行街118号', city: '成都', district: '锦江区', phone: '028-34567890', category: '品牌旗舰店', rating: 4.7, fans: '10.8w', status: 'verified', videos: 56, lastVideo: '周末打卡活动', lastVideoTime: '2024-03-27' },
  { id: 5, name: '杭州西湖银泰店', address: '杭州市上城区延安路98号银泰百货', city: '杭州', district: '上城区', phone: '0571-45678901', category: '品牌专卖店', rating: 4.5, fans: '6.2w', status: 'unverified', videos: 12 }
]

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
}

export default function POIManagement() {
  const [searchTerm, setSearchTerm] = useState('')
  const [pois, setPois] = useState(mockPOIs)

  const filteredPOIs = pois.filter(poi =>
    poi.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    poi.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
    poi.city.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusStyle = (status: POI['status']) => {
    switch (status) {
      case 'verified': return 'bg-green-50 text-green-600'
      case 'pending': return 'bg-yellow-50 text-yellow-600'
      case 'unverified': return 'bg-gray-100 text-gray-500'
    }
  }

  const getStatusLabel = (status: POI['status']) => {
    switch (status) {
      case 'verified': return '已认证'
      case 'pending': return '认证中'
      case 'unverified': return '未认证'
    }
  }

  return (
    <motion.div variants={item} initial="hidden" animate="show" className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-500" />
            </div>
            <span className="text-sm text-gray-500">门店总数</span>
          </div>
          <div className="text-2xl font-bold">{pois.length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <span className="text-sm text-gray-500">已认证</span>
          </div>
          <div className="text-2xl font-bold">{pois.filter(p => p.status === 'verified').length}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Video className="w-5 h-5 text-purple-500" />
            </div>
            <span className="text-sm text-gray-500">挂载视频</span>
          </div>
          <div className="text-2xl font-bold">{pois.reduce((sum, p) => sum + p.videos, 0)}</div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
              <Eye className="w-5 h-5 text-orange-500" />
            </div>
            <span className="text-sm text-gray-500">累计曝光</span>
          </div>
          <div className="text-2xl font-bold">53.2w</div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索门店名称、地址或城市..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all"
          />
        </div>
      </div>

      {/* POI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPOIs.map((poi) => (
          <div key={poi.id} className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#3B82F6]/10 to-[#60A5FA]/10 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6 text-[#3B82F6]" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">{poi.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{poi.address}</p>
                </div>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusStyle(poi.status)}`}>
                {getStatusLabel(poi.status)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-semibold">{poi.rating}</span>
                </div>
                <p className="text-xs text-gray-500">门店评分</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <div className="font-semibold text-[#3B82F6]">{poi.fans}</div>
                <p className="text-xs text-gray-500">粉丝量</p>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-xl">
                <div className="font-semibold">{poi.videos}</div>
                <p className="text-xs text-gray-500">挂载视频</p>
              </div>
            </div>

            {poi.lastVideo && (
              <div className="mb-4 p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 text-sm">
                  <Video className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600 truncate flex-1">{poi.lastVideo}</span>
                  <span className="text-gray-400 text-xs">{poi.lastVideoTime}</span>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  {poi.phone}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors group">
                  <Link2 className="w-4 h-4 text-gray-400 group-hover:text-[#3B82F6]" />
                </button>
                <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors group">
                  <Edit className="w-4 h-4 text-gray-400 group-hover:text-gray-600" />
                </button>
                <button className="p-2 rounded-lg hover:bg-red-50 transition-colors group">
                  <Trash2 className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPOIs.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">未找到匹配的门店</p>
        </div>
      )}
    </motion.div>
  )
}
