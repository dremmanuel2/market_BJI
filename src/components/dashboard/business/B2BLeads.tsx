'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Building2, MapPin, BarChart3, Users, Target, Search, Filter,
  Download, RefreshCw, Send, Eye, MoreHorizontal, Play, Pause,
  CheckCircle2, Clock, AlertCircle, TrendingUp, Plus,
  ChevronRight, Globe, Database, Phone, Mail, Map,
  Copy, ExternalLink, Calendar, Star, MessageSquare, UserPlus,
  FileText, ChevronDown, ChevronUp, Banknote, Factory,
  ShoppingCart, Car, Home, Utensils, Shirt, Laptop, Loader2,
  Trash2, PauseCircle
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line
} from 'recharts'
import { gaodeCollection, enterpriseCollection, tokenStorage, Merchant, MerchantSearchResponse, CollectionTask, CollectionStats, PaginatedResponse, b2bOverview, B2BOverviewResponse, B2BStatsItem, B2BTrendItem, B2BIndustryItem, B2BRegionItem, B2BIntentionItem, EnterpriseCollectionTask, EnterpriseResultItem, EnterpriseStats, GaodeCollectionTask } from '@/lib/api'

// ============= City Multi-Select Data =============
const provinceCityData: Record<string, string[]> = {
  '全国': ['全国'],
  '北京市': ['北京市'],
  '天津市': ['天津市'],
  '河北省': ['石家庄市', '唐山市', '秦皇岛市', '邯郸市', '邢台市', '保定市', '张家口市', '承德市', '沧州市', '廊坊市', '衡水市'],
  '山西省': ['太原市', '大同市', '阳泉市', '长治市', '晋城市', '朔州市', '晋中市', '运城市', '忻州市', '临汾市', '吕梁市'],
  '内蒙古': ['呼和浩特市', '包头市', '乌海市', '赤峰市', '通辽市', '鄂尔多斯市', '呼伦贝尔市', '巴彦淖尔市', '乌兰察布市'],
  '辽宁省': ['沈阳市', '大连市', '鞍山市', '抚顺市', '本溪市', '丹东市', '锦州市', '营口市', '阜新市', '辽阳市', '盘锦市', '铁岭市', '朝阳市', '葫芦岛市'],
  '吉林省': ['长春市', '吉林市', '四平市', '辽源市', '通化市', '白山市', '松原市', '白城市'],
  '黑龙江省': ['哈尔滨市', '齐齐哈尔市', '鸡西市', '鹤岗市', '双鸭山市', '大庆市', '伊春市', '佳木斯市', '七台河市', '牡丹江市', '黑河市', '绥化市'],
  '上海市': ['上海市'],
  '江苏省': ['南京市', '无锡市', '徐州市', '常州市', '苏州市', '南通市', '连云港市', '淮安市', '盐城市', '扬州市', '镇江市', '泰州市', '宿迁市'],
  '浙江省': ['杭州市', '宁波市', '温州市', '嘉兴市', '湖州市', '绍兴市', '金华市', '衢州市', '舟山市', '台州市', '丽水市'],
  '安徽省': ['合肥市', '芜湖市', '蚌埠市', '淮南市', '马鞍山市', '淮北市', '铜陵市', '安庆市', '黄山市', '滁州市', '阜阳市', '宿州市', '六安市', '亳州市', '池州市', '宣城市'],
  '福建省': ['福州市', '厦门市', '莆田市', '三明市', '泉州市', '漳州市', '南平市', '龙岩市', '宁德市'],
  '江西省': ['南昌市', '景德镇市', '萍乡市', '九江市', '新余市', '鹰潭市', '赣州市', '吉安市', '宜春市', '抚州市', '上饶市'],
  '山东省': ['济南市', '青岛市', '淄博市', '枣庄市', '东营市', '烟台市', '潍坊市', '济宁市', '泰安市', '威海市', '日照市', '临沂市', '德州市', '聊城市', '滨州市', '菏泽市'],
  '河南省': ['郑州市', '开封市', '洛阳市', '平顶山市', '安阳市', '鹤壁市', '新乡市', '焦作市', '濮阳市', '许昌市', '漯河市', '三门峡市', '南阳市', '商丘市', '信阳市', '周口市', '驻马店市'],
  '湖北省': ['武汉市', '黄石市', '十堰市', '宜昌市', '襄阳市', '鄂州市', '荆门市', '孝感市', '荆州市', '黄冈市', '咸宁市', '随州市', '恩施市'],
  '湖南省': ['长沙市', '株洲市', '湘潭市', '衡阳市', '邵阳市', '岳阳市', '常德市', '张家界市', '益阳市', '郴州市', '永州市', '怀化市', '娄底市'],
  '广东省': ['广州市', '韶关市', '深圳市', '珠海市', '汕头市', '佛山市', '江门市', '湛江市', '茂名市', '肇庆市', '惠州市', '梅州市', '汕尾市', '河源市', '阳江市', '清远市', '东莞市', '中山市', '潮州市', '揭阳市', '云浮市'],
  '广西': ['南宁市', '柳州市', '桂林市', '梧州市', '北海市', '防城港市', '钦州市', '贵港市', '玉林市', '百色市', '贺州市', '河池市', '来宾市', '崇左市'],
  '海南省': ['海口市', '三亚市', '三沙市', '儋州市'],
  '重庆市': ['重庆市'],
  '四川省': ['成都市', '自贡市', '攀枝花市', '泸州市', '德阳市', '绵阳市', '广元市', '遂宁市', '内江市', '乐山市', '南充市', '眉山市', '宜宾市', '广安市', '达州市', '雅安市', '巴中市', '资阳市'],
  '贵州省': ['贵阳市', '六盘水市', '遵义市', '安顺市', '毕节市', '铜仁市', '黔西南市', '黔东南市', '黔南州市'],
  '云南省': ['昆明市', '曲靖市', '玉溪市', '保山市', '昭通市', '丽江市', '普洱市', '临沧市', '楚雄市', '红河市', '文山市', '西双版纳市', '大理市', '德宏市', '怒江市', '迪庆市'],
  '西藏': ['拉萨市', '日喀则市', '昌都市', '林芝市', '山南市', '那曲市', '阿里市'],
  '陕西省': ['西安市', '铜川市', '宝鸡市', '咸阳市', '渭南市', '延安市', '汉中市', '榆林市', '安康市', '商洛市'],
  '甘肃省': ['兰州市', '嘉峪关市', '金昌市', '白银市', '天水市', '武威市', '张掖市', '平凉市', '酒泉市', '庆阳市', '定西市', '陇南市', '临夏市', '甘南市'],
  '青海省': ['西宁市', '海东市', '海北市', '黄南市', '海南市', '果洛市', '玉树市', '海西市'],
  '宁夏': ['银川市', '石嘴山市', '吴忠市', '固原市', '中卫市'],
  '新疆': ['乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市', '昌吉市', '博尔塔拉市', '巴音郭楞市', '阿克苏市', '克孜勒苏市', '喀什市', '和田市', '伊犁市', '塔城市', '阿勒泰市'],
  '台湾省': ['台北市', '新北市', '桃园市', '台中市', '台南市', '高雄市'],
  '香港': ['香港'],
  '澳门': ['澳门'],
}

// City Multi-Select Dropdown Component
function CityMultiSelect({ selected, onChange }: { selected: string[], onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const provinces = Object.keys(provinceCityData)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggleProvince = (province: string) => {
    const cities = provinceCityData[province]
    if (province === '全国') {
      // 全国只能单独选
      if (selected.includes('全国')) {
        onChange([])
      } else {
        onChange(['全国'])
      }
      return
    }
    // 移除全国
    const newSelected = selected.filter(s => s !== '全国')
    // 如果该省的所有城市都已选，则取消全选
    const allSelected = cities.every(c => newSelected.includes(c))
    if (allSelected) {
      onChange(newSelected.filter(s => !cities.includes(s)))
    } else {
      // 选中该省所有城市
      onChange(Array.from(new Set([...newSelected, ...cities])))
    }
  }

  const isProvinceFullySelected = (province: string) => {
    if (province === '全国') return selected.includes('全国')
    const cities = provinceCityData[province]
    return cities.every(c => selected.includes(c))
  }

  const isProvincePartiallySelected = (province: string) => {
    if (province === '全国') return selected.includes('全国')
    const cities = provinceCityData[province]
    const selectedCities = cities.filter(c => selected.includes(c))
    return selectedCities.length > 0 && selectedCities.length < cities.length
  }

  const label = selected.length === 0 ? '选择城市' :
    selected.includes('全国') ? '全国' :
    selected.length <= 2 ? selected.join('、') :
    `${selected[0]}等${selected.length}个`

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="h-[46px] px-4 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 min-w-[160px]"
      >
        <MapPin className="w-4 h-4 text-gray-400" />
        <span className="flex-1 text-left truncate">{label}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full left-0 mt-2 w-80 bg-white rounded-xl border border-gray-100 shadow-lg z-50 overflow-hidden max-h-80"
          >
            <div className="p-2 border-b border-gray-100 bg-gray-50">
              <div className="text-xs text-gray-500">支持多选：选择全国或具体省市</div>
            </div>
            <div className="overflow-y-auto max-h-72 p-2">
              {provinces.map((province) => {
                const cities = provinceCityData[province]
                const fullySelected = isProvinceFullySelected(province)
                const partialSelected = isProvincePartiallySelected(province)
                return (
                  <div key={province} className="mb-1">
                    <button
                      onClick={() => toggleProvince(province)}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center justify-between rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                          fullySelected ? 'bg-emerald-500 border-emerald-500' :
                          partialSelected ? 'bg-emerald-500/50 border-emerald-500' :
                          'border-gray-300'
                        }`}>
                          {(fullySelected || partialSelected) && (
                            <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                              <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </div>
                        <span className={fullySelected ? 'text-emerald-700 font-medium' : ''}>{province}</span>
                      </div>
                      {province !== '全国' && (
                        <span className="text-xs text-gray-400">{cities.length}城</span>
                      )}
                    </button>
                    {province !== '全国' && fullySelected && (
                      <div className="ml-6 mt-1 flex flex-wrap gap-1">
                        {cities.slice(0, 6).map(city => (
                          <span key={city} className="text-xs px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded">
                            {city.replace('市', '')}
                          </span>
                        ))}
                        {cities.length > 6 && (
                          <span className="text-xs px-2 py-0.5 text-gray-400">+{cities.length - 6}</span>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Type Multi-Select Dropdown Component
const MERCHANT_CATEGORIES = {
  '美食': '050000',
  '数码': '010000',
  '服装': '180000',
  '美容': '080000',
  '教育': '150000',
  '汽车': '120000',
  '家居': '090000',
  '超市': '060000',
  '医疗': '090000',
  '酒店': '100000',
  '银行': '160000',
}

function TypeMultiSelect({ selected, onChange }: { selected: string[], onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const categories = Object.keys(MERCHANT_CATEGORIES)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const toggle = (t: string) => {
    if (selected.includes(t)) {
      onChange(selected.filter(s => s !== t))
    } else {
      onChange([...selected, t])
    }
  }

  const label = selected.length === 0 ? '选择类型' : selected.length === categories.length ? '全部类型' : selected.join('、')

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="h-[46px] px-4 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition-colors flex items-center gap-2 min-w-[120px]"
      >
        <span>{label}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl border border-gray-100 shadow-lg z-50 overflow-hidden max-h-64 overflow-y-auto"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => toggle(cat)}
                className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center justify-between transition-colors"
              >
                <span>{cat}</span>
                <div className={`w-4 h-4 rounded border flex items-center justify-center ${selected.includes(cat) ? 'bg-emerald-500 border-emerald-500' : 'border-gray-300'}`}>
                  {selected.includes(cat) && (
                    <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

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
  const token = tokenStorage.get()

  const [keyword, setKeyword] = useState('')
  const [selectedEnterprises, setSelectedEnterprises] = useState<string[]>([])
  const [searchFocused, setSearchFocused] = useState(false)
  const [industryFilter, setIndustryFilter] = useState('全部')
  const [regionFilter, setRegionFilter] = useState('全部')

  const [tasks, setTasks] = useState<EnterpriseCollectionTask[]>([])
  const [selectedTask, setSelectedTask] = useState<EnterpriseCollectionTask | null>(null)
  const [enterprises, setEnterprises] = useState<EnterpriseResultItem[]>([])
  const [stats, setStats] = useState<EnterpriseStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [creatingTask, setCreatingTask] = useState(false)
  const [tasksLoading, setTasksLoading] = useState(false)

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [taskPage, setTaskPage] = useState(1)
  const [taskTotalPages, setTaskTotalPages] = useState(1)
  const [taskTotal, setTaskTotal] = useState(0)

  const pageSize = 10
  const taskPageSize = 10

  const industries = ['全部', '科技服务', '国际贸易', '智能制造', '品牌管理', '信息技术', '文化传媒']
  const regions = ['全部', '北京市', '上海市', '深圳市', '广州市', '杭州市', '成都市']

  const selectedTaskRef = useRef<EnterpriseCollectionTask | null>(null)
  useEffect(() => { selectedTaskRef.current = selectedTask }, [selectedTask])

  const fetchStats = async () => {
    if (!token) return
    try {
      const data = await enterpriseCollection.getStats(token)
      setStats(data)
    } catch (error) {
      console.error('获取统计数据失败:', error)
    }
  }

  const fetchTasks = async (pageNum: number = 1) => {
    if (!token) return
    setTasksLoading(true)
    try {
      const data = await enterpriseCollection.listTasks(token, pageNum, taskPageSize)
      setTasks(data.items)
      setTaskPage(data.page)
      setTaskTotalPages(data.total_pages)
      setTaskTotal(data.total)
    } catch (error) {
      console.error('获取任务列表失败:', error)
    } finally {
      setTasksLoading(false)
    }
  }

  const fetchEnterprises = async (taskId: string, pageNum: number = 1) => {
    if (!token) return
    setLoading(true)
    try {
      const data = await enterpriseCollection.getEnterprises(token, taskId, pageNum, pageSize)
      setEnterprises(data.items)
      setTotal(data.total)
      setTotalPages(data.total_pages)
      setPage(pageNum)
    } catch (error) {
      console.error('获取企业列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const pollTaskStatus = async (taskId: string) => {
    if (!token) return
    try {
      const status = await enterpriseCollection.getTaskStatus(token, taskId)
      setTasks(prev => prev.map(t =>
        t.id === taskId ? { ...t, status: status.status as EnterpriseCollectionTask['status'] } : t
      ))
      if (selectedTaskRef.current?.id === taskId && (status.status === 'COMPLETED' || status.status === 'RUNNING')) {
        fetchEnterprises(taskId, 1)
      }
    } catch (error) {
      console.error('轮询任务状态失败:', error)
    }
  }

  useEffect(() => {
    if (token) {
      fetchStats()
      fetchTasks()
    }
  }, [token])

  useEffect(() => {
    if (tasks.length > 0 && !selectedTask) {
      const firstTask = tasks[0]
      setSelectedTask(firstTask)
      fetchEnterprises(firstTask.id, 1)
    }
  }, [tasks, selectedTask])

  useEffect(() => {
    const runningTasks = tasks.filter(t => t.status === 'RUNNING' || t.status === 'PENDING')
    if (runningTasks.length === 0) return

    const interval = setInterval(() => {
      runningTasks.forEach(t => pollTaskStatus(t.id))
    }, 3000)

    return () => clearInterval(interval)
  }, [tasks, token])

  const handleCreateTask = async () => {
    if (!token) return
    setCreatingTask(true)
    try {
      const task = await enterpriseCollection.createTask(token, {
        keywords: keyword || undefined,
        industry: industryFilter !== '全部' ? industryFilter : undefined,
        region: regionFilter !== '全部' ? regionFilter : undefined,
      })

      setTasks(prev => [task, ...prev])
      setSelectedTask(task)
      setKeyword('')

      pollTaskStatus(task.id)
    } catch (error) {
      console.error('创建任务失败:', error)
    } finally {
      setCreatingTask(false)
    }
  }

  const handleDeleteTask = async (taskId: string) => {
    if (!token) return
    try {
      await enterpriseCollection.deleteTask(token, taskId)
      setTasks(prev => prev.filter(t => t.id !== taskId))
      if (selectedTask?.id === taskId) {
        setSelectedTask(null)
        setEnterprises([])
      }
      fetchStats()
    } catch (error) {
      console.error('删除任务失败:', error)
    }
  }

  const handleStopTask = async (taskId: string) => {
    if (!token) return
    try {
      await enterpriseCollection.stopTask(token, taskId)
      setTasks(prev => prev.map(t =>
        t.id === taskId ? { ...t, status: 'STOPPED' as const } : t
      ))
    } catch (error) {
      console.error('停止任务失败:', error)
    }
  }

  const handleSelectTask = (task: EnterpriseCollectionTask) => {
    setSelectedTask(task)
    fetchEnterprises(task.id, 1)
  }

  const toggleEnterprise = (id: string) => {
    setSelectedEnterprises(prev =>
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selectedEnterprises.length === enterprises.length) {
      setSelectedEnterprises([])
    } else {
      setSelectedEnterprises(enterprises.map(e => e.id))
    }
  }

  const handleExport = async () => {
    if (!token) return
    try {
      await enterpriseCollection.exportEnterprises(token, {
        keyword: keyword || undefined,
        industry: industryFilter !== '全部' ? industryFilter : undefined,
        region: regionFilter !== '全部' ? regionFilter : undefined,
      })
    } catch (error) {
      console.error('导出失败:', error)
    }
  }

  const getTaskStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      'PENDING': '等待中',
      'RUNNING': '采集中',
      'COMPLETED': '已完成',
      'FAILED': '失败',
      'STOPPED': '已停止',
    }
    return map[status] || status
  }

  const getIntentLevelBadge = (level: string) => {
    const map: Record<string, { bg: string, text: string, label: string }> = {
      'HIGH': { bg: 'bg-red-100', text: 'text-red-600', label: '高意向' },
      'MEDIUM': { bg: 'bg-amber-100', text: 'text-amber-600', label: '中意向' },
      'LOW': { bg: 'bg-gray-100', text: 'text-gray-600', label: '低意向' },
    }
    return map[level] || { bg: 'bg-gray-100', text: 'text-gray-600', label: '未知' }
  }

  const enterpriseStats = stats ? [
    { label: '采集任务', value: stats.total_tasks.toString(), icon: Building2, color: '#10B981', trend: stats.tasks_trend >= 0 ? `+${stats.tasks_trend}` : stats.tasks_trend.toString() },
    { label: '企业总数', value: stats.total_enterprises.toLocaleString(), icon: Factory, color: '#3B82F6', trend: stats.enterprises_trend >= 0 ? `+${stats.enterprises_trend}` : stats.enterprises_trend.toString() },
    { label: '高意向企业', value: stats.high_intent_count.toString(), icon: Target, color: '#F59E0B', trend: `+${stats.pending_trend}` },
    { label: '待处理', value: stats.pending_count.toString(), icon: Clock, color: '#8B5CF6', trend: stats.pending_trend >= 0 ? `+${stats.pending_trend}` : stats.pending_trend.toString() },
  ] : b2bStats.enterprise

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {enterpriseStats.map((stat, idx) => (
          <StatCard key={idx} {...stat} delay={idx * 0.1} />
        ))}
      </div>

      {/* Search & Filter Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-2xl p-4 border border-gray-100"
      >
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${searchFocused ? 'text-emerald-500' : 'text-gray-400'}`} />
              <input
                type="text"
                placeholder="输入关键词搜索企业名称、法人、所属行业..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                className={`w-full pl-9 pr-3 py-3 rounded-xl border transition-all outline-none text-sm ${
                  searchFocused
                    ? 'border-emerald-500 ring-2 ring-emerald-500/10'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              />
            </div>
          </div>
          <button
            onClick={handleCreateTask}
            disabled={creatingTask}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
          >
            {creatingTask ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                创建中...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                开始采集
              </>
            )}
          </button>
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-gray-100">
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
        <div className="flex flex-wrap gap-2 mt-2">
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

      {/* Main Content - Left Task List, Right Enterprise List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task List - Left Side */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">采集任务</h3>
                  <p className="text-xs text-gray-500">企业信息采集任务实时监控</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCreateTask}
                  disabled={creatingTask}
                  className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-medium hover:bg-emerald-100 transition-colors flex items-center gap-1 disabled:opacity-50"
                >
                  <Plus className="w-3 h-3" />
                  新建
                </button>
              </div>
            </div>
          </div>

          {/* Task Items */}
          <div className="p-4 space-y-3 max-h-[400px] overflow-y-auto">
            {tasksLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-500" />
              </div>
            ) : tasks.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">暂无采集任务</p>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleSelectTask(task)}
                  className={`p-3 rounded-xl border hover:shadow-sm transition-all cursor-pointer ${
                    selectedTask?.id === task.id
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-100 hover:border-emerald-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Building2 className="w-4 h-4 text-emerald-600" />
                        <span className="text-sm font-medium text-gray-900">{task.keywords || '未命名任务'}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          task.status === 'RUNNING' ? 'bg-blue-100 text-blue-600' :
                          task.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-600' :
                          task.status === 'PENDING' ? 'bg-amber-100 text-amber-600' :
                          task.status === 'FAILED' ? 'bg-red-100 text-red-600' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                          {getTaskStatusLabel(task.status)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span><span className="text-gray-700 font-medium">{task.collected_enterprises}</span>/{task.total_enterprises} 企业</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {task.status === 'RUNNING' || task.status === 'PENDING' ? (
                        <button
                          onClick={(e) => { e.stopPropagation(); handleStopTask(task.id) }}
                          className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-gray-400 hover:text-red-600"
                          title="停止"
                        >
                          <Pause className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id) }}
                        className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-gray-400 hover:text-red-600"
                        title="删除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {task.status === 'RUNNING' && (
                    <div className="mt-2">
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Task List Pagination */}
          <div className="flex items-center justify-center gap-2 py-4 border-t border-gray-100">
            <button
              onClick={() => fetchTasks(taskPage - 1)}
              disabled={taskPage <= 1}
              className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
            </button>
            {Array.from({ length: Math.min(taskTotalPages, 3) }, (_, i) => {
              const pageNum = i + 1
              return (
                <button
                  key={pageNum}
                  onClick={() => fetchTasks(pageNum)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                    taskPage === pageNum
                      ? 'bg-emerald-500 text-white'
                      : 'border border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {pageNum}
                </button>
              )
            })}
            <button
              onClick={() => fetchTasks(taskPage + 1)}
              disabled={taskPage >= taskTotalPages}
              className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Enterprise List - Right Side */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">企业列表</h3>
              <span className="text-sm text-gray-500">共 {total} 家</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
              >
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

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-5 py-3 text-left">
                        <input
                          type="checkbox"
                          checked={selectedEnterprises.length === enterprises.length && enterprises.length > 0}
                          onChange={toggleAll}
                          className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                        />
                      </th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">企业信息</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">注册资本</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">行业</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">联系方式</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">意向度</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {enterprises.map((enterprise, index) => {
                      const intentBadge = getIntentLevelBadge(enterprise.intent_level)
                      return (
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
                                  {enterprise.location || '未知'}
                                </div>
                                {enterprise.legal_person && (
                                  <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                                    <Users className="w-3 h-3" />
                                    {enterprise.legal_person}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-sm font-medium text-gray-700">{enterprise.registered_capital || '-'}</span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                              {enterprise.industry || '其他'}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            {enterprise.phone ? (
                              <div className="flex items-center gap-1">
                                <span className="text-sm text-gray-700">{enterprise.phone}</span>
                                <a
                                  href={`tel:${enterprise.phone}`}
                                  className="p-1 rounded hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                                  title="拨打电话"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-400">-</span>
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${intentBadge.bg} ${intentBadge.text}`}>
                              {intentBadge.label}
                            </span>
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
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  显示 {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, total)} 条，共 {total} 条
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => selectedTask && fetchEnterprises(selectedTask.id, page - 1)}
                    disabled={page <= 1}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => selectedTask && fetchEnterprises(selectedTask.id, pageNum)}
                      className={`px-3 py-1.5 rounded-lg text-sm ${
                        page === pageNum
                          ? 'bg-emerald-500 text-white'
                          : 'border border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}
                  <button
                    onClick={() => selectedTask && fetchEnterprises(selectedTask.id, page + 1)}
                    disabled={page >= totalPages}
                    className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ============= Tab 2: 地图获客 =============
function MapAcquisition() {
  const [keyword, setKeyword] = useState('')
  const [selectedMerchants, setSelectedMerchants] = useState<string[]>([])
  const [searchFocused, setSearchFocused] = useState(false)
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [selectedCities, setSelectedCities] = useState<string[]>([])
  const [radius, setRadius] = useState<string>('')
  const [merchants, setMerchants] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(8)
  const [totalPages, setTotalPages] = useState(0)
  const [creatingTask, setCreatingTask] = useState(false)

  // 真实任务数据
  const [tasks, setTasks] = useState<GaodeCollectionTask[]>([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [selectedTask, setSelectedTask] = useState<GaodeCollectionTask | null>(null)
  const selectedTaskRef = useRef<GaodeCollectionTask | null>(null)
  const [taskPage, setTaskPage] = useState(1)
  const [taskPageSize] = useState(5)  // 每页5条任务
  const [taskTotalPages, setTaskTotalPages] = useState(1)
  const [taskTotal, setTaskTotal] = useState(0)

  // Keep ref in sync with state
  useEffect(() => {
    selectedTaskRef.current = selectedTask
  }, [selectedTask])

  // 真实统计数据
  const [stats, setStats] = useState<CollectionStats | null>(null)

  const token = tokenStorage.get()

  // 获取统计数据
  const fetchStats = async () => {
    if (!token) return
    try {
      const data = await gaodeCollection.getStats(token)
      setStats(data)
    } catch (error) {
      console.error('获取统计失败:', error)
    }
  }

  // 获取任务列表
  const fetchTasks = async (pageNum: number = 1) => {
    if (!token) return
    setTasksLoading(true)
    try {
      const data = await gaodeCollection.listTasks(token, pageNum, taskPageSize)
      setTasks(data.items as unknown as GaodeCollectionTask[])
      setTaskPage(data.page)
      setTaskTotalPages(data.total_pages)
      setTaskTotal(data.total)
    } catch (error) {
      console.error('获取任务列表失败:', error)
    } finally {
      setTasksLoading(false)
    }
  }

  // 获取任务采集的商家
  const fetchMerchants = async (taskId: string, pageNum: number = 1) => {
    if (!token) return
    setLoading(true)
    try {
      const data = await gaodeCollection.getMerchants(token, taskId, pageNum, pageSize)
      setMerchants(data.items)
      setTotalCount(data.total)
      setTotalPages(data.total_pages)
      setPage(pageNum)
    } catch (error) {
      console.error('获取商家列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 轮询任务状态
  const pollTaskStatus = async (taskId: string) => {
    if (!token) return
    try {
      const status = await gaodeCollection.getTaskStatus(token, taskId)
      setTasks(prev => prev.map(t =>
        t.id === taskId ? { ...t, status: status.status as GaodeCollectionTask['status'] } : t
      ))
      // 如果选择了这个任务，更新商家列表
      if (selectedTaskRef.current?.id === taskId && (status.status === 'COMPLETED' || status.status === 'RUNNING')) {
        fetchMerchants(taskId, 1)
      }
    } catch (error) {
      console.error('轮询任务状态失败:', error)
    }
  }

  // 初始加载
  useEffect(() => {
    if (token) {
      fetchStats()
      fetchTasks()
    }
  }, [token])

  // 自动选择第一个任务并加载商家数据
  useEffect(() => {
    if (tasks.length > 0 && !selectedTask) {
      const firstTask = tasks[0]
      setSelectedTask(firstTask)
      fetchMerchants(firstTask.id, 1)
    }
  }, [tasks, selectedTask])

  // 轮询运行中的任务状态
  useEffect(() => {
    const runningTasks = tasks.filter(t => t.status === 'RUNNING' || t.status === 'PENDING')
    if (runningTasks.length === 0) return

    const interval = setInterval(() => {
      runningTasks.forEach(t => pollTaskStatus(t.id))
    }, 3000)

    return () => clearInterval(interval)
  }, [tasks, token])

  // 创建采集任务
  const handleCreateTask = async () => {
    if (!token) return
    setCreatingTask(true)
    try {
      const cityParam = selectedCities.includes('全国') ? undefined :
        selectedCities.find(c => c.endsWith('市'))?.replace('市', '') ||
        selectedCities[0] || undefined

      const task = await gaodeCollection.createTask(token, {
        keywords: keyword || undefined,
        category: selectedTypes.length > 0 ? selectedTypes[0] : '全部',
        city: cityParam,
        citylimit: !!cityParam,
        radius: radius ? parseInt(radius) : 1000,
        search_type: 'keyword',
      })

      setTasks(prev => [task as unknown as GaodeCollectionTask, ...prev])
      setSelectedTask(task as unknown as GaodeCollectionTask)
      setKeyword('')
      setSelectedTypes([])
      setSelectedCities([])
      setRadius('')

      // 轮询新任务状态
      pollTaskStatus(task.id)
    } catch (error) {
      console.error('创建任务失败:', error)
    } finally {
      setCreatingTask(false)
    }
  }

  // 删除任务
  const handleDeleteTask = async (taskId: string) => {
    if (!token) return
    try {
      await gaodeCollection.deleteTask(token, taskId)
      setTasks(prev => prev.filter(t => t.id !== taskId))
      if (selectedTask?.id === taskId) {
        setSelectedTask(null)
        setMerchants([])
      }
      fetchStats()
    } catch (error) {
      console.error('删除任务失败:', error)
    }
  }

  // 停止任务
  const handleStopTask = async (taskId: string) => {
    if (!token) return
    try {
      await gaodeCollection.stopTask(token, taskId)
      setTasks(prev => prev.map(t =>
        t.id === taskId ? { ...t, status: 'STOPPED' as const } : t
      ))
    } catch (error) {
      console.error('停止任务失败:', error)
    }
  }

  // 选择任务查看商家
  const handleSelectTask = (task: GaodeCollectionTask) => {
    setSelectedTask(task)
    fetchMerchants(task.id, 1)
  }

  const toggleMerchant = (id: string) => {
    setSelectedMerchants(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  // 转换后端商家类型到前端格式
  const getCategoryFromType = (type: string | null): string => {
    if (!type) return '其他'
    const typeLower = type.toLowerCase()
    if (typeLower.includes('餐饮') || typeLower.includes('美食')) return '美食'
    if (typeLower.includes('电器') || typeLower.includes('数码')) return '数码'
    if (typeLower.includes('服装') || typeLower.includes('鞋包')) return '服装'
    if (typeLower.includes('美容') || typeLower.includes('美妆')) return '美容'
    if (typeLower.includes('教育') || typeLower.includes('培训')) return '教育'
    if (typeLower.includes('汽车') || typeLower.includes('维修')) return '汽车'
    if (typeLower.includes('家居') || typeLower.includes('建材')) return '家居'
    if (typeLower.includes('购物') || typeLower.includes('超市')) return '超市'
    if (typeLower.includes('医疗') || typeLower.includes('保健')) return '医疗'
    if (typeLower.includes('酒店') || typeLower.includes('住宿')) return '酒店'
    if (typeLower.includes('银行') || typeLower.includes('金融')) return '银行'
    return '其他'
  }

  const getTaskStatusLabel = (status: string) => {
    const map: Record<string, string> = {
      'PENDING': '等待中',
      'RUNNING': '采集中',
      'COMPLETED': '已完成',
      'FAILED': '失败',
      'STOPPED': '已停止',
    }
    return map[status] || status
  }

  // Stats cards data
  const statsCards = stats ? [
    { label: '采集任务', value: stats.total_tasks.toString(), icon: MapPin, color: '#10B981', trend: stats.tasks_trend >= 0 ? `+${stats.tasks_trend}` : stats.tasks_trend.toString() },
    { label: '商家总数', value: stats.total_merchants.toLocaleString(), icon: ShoppingCart, color: '#3B82F6', trend: stats.merchants_trend >= 0 ? `+${stats.merchants_trend}` : stats.merchants_trend.toString() },
    { label: '新增商家', value: (stats.new_collected_today ?? 0).toLocaleString(), icon: Star, color: '#F59E0B', trend: stats.new_trend >= 0 ? `+${stats.new_trend}` : stats.new_trend.toString() },
    { label: '待处理', value: stats.pending_count.toString(), icon: Clock, color: '#8B5CF6', trend: stats.pending_trend >= 0 ? `+${stats.pending_trend}` : stats.pending_trend.toString() },
  ] : b2bStats.map

  return (
      <div className="space-y-6">
        {/* Main Content: Left Config + Task List | Right Merchant List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Side: Collection Config + Task List */}
          <div className="col-span-1 space-y-4">
            {/* Collection Configuration Card */}
            <motion.div
                initial={{opacity: 0, y: -10}}
                animate={{opacity: 1, y: 0}}
                className="bg-white rounded-2xl p-4 border border-gray-100"
            >
              <div className="flex items-center gap-2 mb-4">
                <div
                    className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-white"/>
                </div>
                <h3 className="font-semibold text-gray-900">创建采集任务</h3>
              </div>

              <div className="space-y-3">
                {/* Keyword Input */}
                <div className="relative">
                  <Search
                      className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${searchFocused ? 'text-emerald-500' : 'text-gray-400'}`}/>
                  <input
                      type="text"
                      placeholder="输入关键词..."
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      onFocus={() => setSearchFocused(true)}
                      onBlur={() => setSearchFocused(false)}
                      className={`w-full pl-9 pr-3 py-2 rounded-lg border transition-all outline-none text-sm ${
                          searchFocused
                              ? 'border-emerald-500 ring-2 ring-emerald-500/10'
                              : 'border-gray-200 hover:border-gray-300'
                      }`}
                  />
                </div>

                {/* Type + City Multi-Select Row */}
                <div className="flex gap-2">
                  <TypeMultiSelect selected={selectedTypes} onChange={setSelectedTypes}/>
                  <CityMultiSelect selected={selectedCities} onChange={setSelectedCities}/>
                </div>

                {/* Create Task Button */}
                <button
                    onClick={handleCreateTask}
                    disabled={creatingTask}
                    className="w-full px-3 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                >
                  {creatingTask ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin"/>
                        创建中...
                      </>
                  ) : (
                      <>
                        <Plus className="w-4 h-4"/>
                        创建任务
                      </>
                  )}
                </button>
              </div>
            </motion.div>

            {/* Collection Task List */}
            <motion.div
                initial={{opacity: 0, y: 20}}
                animate={{opacity: 1, y: 0}}
                transition={{delay: 0.4}}
                className="bg-white rounded-2xl border border-gray-100 p-5"
            >
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div
                      className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-white"/>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">采集任务</h3>
                    <p className="text-xs text-gray-500">实时监控采集进度</p>
                  </div>
                </div>
              </div>

              {/* Task Cards */}
              <div className="space-y-3">
                {tasksLoading ? (
                    <div className="p-4 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 animate-spin text-gray-400"/>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">
                      暂无采集任务
                    </div>
                ) : (
                    tasks.map((task) => (
                        <div
                            key={task.id}
                            onClick={() => handleSelectTask(task)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer ${
                                selectedTask?.id === task.id
                                    ? 'border-emerald-300 bg-emerald-50'
                                    : 'border-gray-100 hover:border-emerald-200 hover:shadow-sm'
                            }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 min-w-0">
                              <Building2 className="w-4 h-4 text-emerald-600 flex-shrink-0"/>
                              <span className="text-sm font-medium text-gray-900 truncate">
                          {task.keywords || task.category || '未命名任务'}
                        </span>
                              <span className={`px-2 py-0.5 rounded-full text-xs flex-shrink-0 ${
                                  task.status === 'RUNNING' ? 'bg-blue-100 text-blue-600' :
                                      task.status === 'PENDING' ? 'bg-amber-100 text-amber-600' :
                                          task.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-600' :
                                              task.status === 'FAILED' ? 'bg-red-100 text-red-600' :
                                                  'bg-gray-100 text-gray-600'
                              }`}>
                          {getTaskStatusLabel(task.status)}
                        </span>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              {task.status === 'RUNNING' || task.status === 'PENDING' ? (
                                  <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleStopTask(task.id)
                                      }}
                                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                                      title="停止"
                                  >
                                    <Pause className="w-3.5 h-3.5"/>
                                  </button>
                              ) : null}
                              <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteTask(task.id)
                                  }}
                                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"
                                  title="删除"
                              >
                                <Trash2 className="w-3.5 h-3.5"/>
                              </button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                            <span>采集：<span
                                className="text-gray-700 font-medium">{task.collected_merchants}</span></span>
                            {task.status === 'RUNNING' && (
                                <div className="flex items-center gap-1">
                                  <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 rounded-full transition-all"
                                        style={{width: `${task.progress}%`}}
                                    />
                                  </div>
                                  <span className="text-blue-600">{task.progress}%</span>
                                </div>
                            )}
                            {task.status === 'COMPLETED' && (
                                <span className="text-emerald-600">完成</span>
                            )}
                          </div>
                        </div>
                    ))
                )}
              </div>

              {/* Task Pagination */}
              {taskTotalPages >= 1 && (
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <div className="text-xs text-gray-500">
                      共 <span className="font-medium text-gray-700">{taskTotal}</span> 条
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                          onClick={() => fetchTasks(Math.max(1, taskPage - 1))}
                          disabled={taskPage === 1}
                          className="p-1.5 rounded text-xs border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronRight className="w-3 h-3 rotate-180"/>
                      </button>
                      {Array.from({length: Math.min(5, taskTotalPages)}, (_, i) => {
                        let pageNum
                        if (taskTotalPages <= 5) {
                          pageNum = i + 1
                        } else if (taskPage <= 3) {
                          pageNum = i + 1
                        } else if (taskPage >= taskTotalPages - 2) {
                          pageNum = taskTotalPages - 4 + i
                        } else {
                          pageNum = taskPage - 2 + i
                        }
                        return (
                            <button
                                key={pageNum}
                                onClick={() => fetchTasks(pageNum)}
                                className={`min-w-[28px] px-2 py-1 rounded text-xs ${
                                    taskPage === pageNum
                                        ? 'bg-emerald-500 text-white'
                                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                }`}
                            >
                              {pageNum}
                            </button>
                        )
                      })}
                      {taskTotalPages > 5 && taskPage < taskTotalPages - 2 && (
                          <span className="px-1 text-xs text-gray-400">...</span>
                      )}
                      {taskTotalPages > 5 && taskPage < taskTotalPages - 1 && (
                          <button
                              onClick={() => fetchTasks(taskTotalPages)}
                              className={`min-w-[28px] px-2 py-1 rounded text-xs ${
                                  taskPage === taskTotalPages
                                      ? 'bg-emerald-500 text-white'
                                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                          >
                            {taskTotalPages}
                          </button>
                      )}
                      <button
                          onClick={() => fetchTasks(Math.min(taskTotalPages, taskPage + 1))}
                          disabled={taskPage === taskTotalPages}
                          className="p-1.5 rounded text-xs border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronRight className="w-3 h-3"/>
                      </button>
                    </div>
                    <div className="text-xs text-gray-500">
                      <span className="font-medium text-gray-700">{taskPageSize}</span>条/页
                    </div>
                  </div>
              )}
            </motion.div>
          </div>

          {/* Merchant List - Right Side (2/3) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-gray-900">商家列表</h3>
                <span className="text-sm text-gray-500">共 {totalCount} 家</span>
                {selectedTask && (
                    <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  任务：{selectedTask.keywords || selectedTask.category}
                </span>
                )}
              </div>
              <div className="flex gap-2">
                <button
                    onClick={() => selectedTask && gaodeCollection.exportMerchants(token!, {task_id: selectedTask.id})}
                    disabled={!selectedTask}
                    className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <Download className="w-4 h-4"/>
                  导出
                </button>
                <button
                    disabled={selectedMerchants.length === 0}
                    className="px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                >
                  <Send className="w-4 h-4"/>
                  批量触达 ({selectedMerchants.length})
                </button>
              </div>
            </div>

            {!selectedTask ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <MapPin className="w-12 h-12 text-gray-300 mb-3"/>
                  <p className="text-gray-500">请先在右侧创建采集任务或选择已有任务</p>
                </div>
            ) : loading ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-3"/>
                  <p className="text-gray-500">正在加载商家数据...</p>
                </div>
            ) : merchants.length === 0 ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <MapPin className="w-12 h-12 text-gray-300 mb-3"/>
                  <p className="text-gray-500">该任务暂无采集结果，请等待采集完成</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left">
                        <input
                            type="checkbox"
                            checked={selectedMerchants.length === merchants.length}
                            onChange={() => {
                              if (selectedMerchants.length === merchants.length) {
                                setSelectedMerchants([])
                              } else {
                                setSelectedMerchants(merchants.map(m => m.id))
                              }
                            }}
                            className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">商家信息</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">地址</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">联系方式</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                    {merchants.map((merchant, index) => {
                      const category = getCategoryFromType(merchant.type)
                      return (
                          <motion.tr
                              key={merchant.id}
                              initial={{opacity: 0, x: -10}}
                              animate={{opacity: 1, x: 0}}
                              transition={{delay: index * 0.03}}
                              className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-3">
                              <input
                                  type="checkbox"
                                  checked={selectedMerchants.includes(merchant.id)}
                                  onChange={() => toggleMerchant(merchant.id)}
                                  className="w-4 h-4 rounded border-gray-300 text-emerald-500 focus:ring-emerald-500"
                              />
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <CategoryIcon category={category}/>
                                <div className="min-w-0">
                                  <div className="font-medium text-gray-900 text-sm truncate max-w-[150px]"
                                       title={merchant.name || ''}>
                                    {merchant.name || '-'}
                                  </div>
                                  <div className="flex items-center gap-1 mt-0.5">
                                    <span
                                        className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600">{category}</span>
                                    {merchant.cityname && (
                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                    <MapPin className="w-3 h-3"/>
                                          {merchant.cityname}
                                  </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-sm text-gray-600 max-w-[200px] truncate"
                                   title={merchant.address || ''}>
                                {merchant.address || `${merchant.pname || ''}${merchant.cityname || ''}${merchant.adname || ''}`}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-gray-700">{merchant.phone || '-'}</span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-1">
                                {merchant.phone ? (
                                    <a
                                        href={`tel:${merchant.phone}`}
                                        className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                                        title="拨打电话"
                                    >
                                      <Phone className="w-4 h-4"/>
                                    </a>
                                ) : (
                                    <span className="p-1.5 text-gray-300 cursor-not-allowed" title="暂无电话">
                                <Phone className="w-4 h-4"/>
                              </span>
                                )}
                                <button
                                    className="p-1.5 rounded-lg hover:bg-emerald-50 transition-colors text-gray-400 hover:text-emerald-600"
                                    title="发私信">
                                  <MessageSquare className="w-4 h-4"/>
                                </button>
                                <button
                                    className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
                                    title="更多">
                                  <MoreHorizontal className="w-4 h-4"/>
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                      )
                    })}
                    </tbody>
                  </table>
                </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    显示 {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, totalCount)} 条，共 {totalCount} 条
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                        onClick={() => selectedTask && fetchMerchants(selectedTask.id, Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                    >
                      上一页
                    </button>
                    {Array.from({length: Math.min(5, totalPages)}, (_, i) => {
                      let pageNum
                      if (totalPages <= 5) {
                        pageNum = i + 1
                      } else if (page <= 3) {
                        pageNum = i + 1
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i
                      } else {
                        pageNum = page - 2 + i
                      }
                      return (
                          <button
                              key={pageNum}
                              onClick={() => selectedTask && fetchMerchants(selectedTask.id, pageNum)}
                              className={`px-3 py-1.5 rounded-lg text-sm ${
                                  page === pageNum
                                      ? 'bg-emerald-500 text-white'
                                      : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                              }`}
                          >
                            {pageNum}
                          </button>
                      )
                    })}
                    <button
                        onClick={() => selectedTask && fetchMerchants(selectedTask.id, Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                    >
                      下一页
                    </button>
                  </div>
                </div>
            )}
          </div>
        </div>
      </div>
  )
}

// Helper function to get category from POI type
function getCategoryFromType(type: string): string {
  if (!type) return '其他'
  const typeLower = type.toLowerCase()
  if (typeLower.includes('餐饮') || typeLower.includes('美食')) return '美食'
  if (typeLower.includes('电器') || typeLower.includes('数码')) return '数码'
  if (typeLower.includes('服装') || typeLower.includes('鞋包')) return '服装'
  if (typeLower.includes('美容') || typeLower.includes('美妆')) return '美容'
  if (typeLower.includes('教育') || typeLower.includes('培训')) return '教育'
  if (typeLower.includes('汽车') || typeLower.includes('维修')) return '汽车'
  if (typeLower.includes('家居') || typeLower.includes('建材')) return '家居'
  if (typeLower.includes('购物') || typeLower.includes('超市')) return '超市'
  if (typeLower.includes('医疗') || typeLower.includes('保健')) return '医疗'
  if (typeLower.includes('酒店') || typeLower.includes('住宿')) return '酒店'
  if (typeLower.includes('银行') || typeLower.includes('金融')) return '银行'
  return '其他'
}

// ============= Tab 3: 数据总览 =============
function B2BDataOverview() {
  const [timeRange, setTimeRange] = useState('7d')
  const [loading, setLoading] = useState(false)
  const [overviewData, setOverviewData] = useState<B2BOverviewResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const token = tokenStorage.get()

  const fetchOverviewData = async (range: string) => {
    if (!token) {
      setError('未登录或token已过期')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const data = await b2bOverview.getOverview(token, range)
      setOverviewData(data)
    } catch (err) {
      console.error('获取B2B数据总览失败:', err)
      setError('数据加载失败，请刷新重试')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOverviewData(timeRange)
  }, [timeRange])

  const getIconComponent = (iconName: string) => {
    const iconMap: Record<string, React.ElementType> = {
      'Users': Users,
      'Building2': Building2,
      'CheckCircle2': CheckCircle2,
      'Clock': Clock,
    }
    return iconMap[iconName] || Users
  }

  const totalRegionCount = overviewData?.region.reduce((sum, item) => sum + item.count, 0) || 0

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <AlertCircle className="w-12 h-12 mb-4 text-red-400" />
        <p className="mb-4">{error}</p>
        <button
          onClick={() => fetchOverviewData(timeRange)}
          className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
        >
          重新加载
        </button>
      </div>
    )
  }

  if (!overviewData) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-500">
        <p>暂无数据</p>
      </div>
    )
  }

  return (
      <div className="space-y-6">
        {/* Top Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {overviewData?.stats.map((stat, index) => {
            const Icon = getIconComponent(stat.icon)
            return (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                icon={Icon}
                color={stat.color}
                trend={stat.trend}
                delay={index * 0.1}
              />
            )
          })}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Trend Chart */}
          <motion.div
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.4}}
              className="bg-white rounded-2xl p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-500 to-emerald-600">
                  <TrendingUp className="w-5 h-5 text-white"/>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">获客趋势</h3>
                  <p className="text-xs text-gray-500">近{timeRange.replace('d', '')}天数据统计</p>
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
                <AreaChart data={overviewData?.trend || []}>
                  <defs>
                    <linearGradient id="color企业" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="color商家" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}}/>
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9CA3AF'}}/>
                  <Tooltip
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)'}}
                  />
                  <Area type="monotone" dataKey="enterprise_count" stroke="#10B981" strokeWidth={2} fill="url(#color企业)" name="企业数"/>
                  <Area type="monotone" dataKey="merchant_count" stroke="#3B82F6" strokeWidth={2} fill="url(#color商家)"
                        strokeDasharray="5 5" name="商家数"/>
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500"/>
                <span className="text-sm text-gray-600">企业数</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"/>
                <span className="text-sm text-gray-600">商家数</span>
              </div>
            </div>
          </motion.div>

          {/* Industry Distribution */}
          <motion.div
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              transition={{delay: 0.5}}
              className="bg-white rounded-2xl p-6 border border-gray-100"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-500 to-purple-600">
                  <Building2 className="w-5 h-5 text-white"/>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">行业分布</h3>
                  <p className="text-xs text-gray-500">B端客户行业占比</p>
                </div>
              </div>
              <button
                  onClick={() => fetchOverviewData(timeRange)}
                  className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
              >
                <RefreshCw className="w-5 h-5"/>
              </button>
            </div>

            <div className="flex items-center gap-8">
              <div className="w-40 h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                        data={overviewData?.industry || []}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                        nameKey="name"
                    >
                      {(overviewData?.industry || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color}/>
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {(overviewData?.industry || []).map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: item.color}}/>
                        <span className="text-sm text-gray-600">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{width: `${item.percentage}%`, backgroundColor: item.color}}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-10 text-right">{item.percentage}%</span>
                      </div>
                    </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Region Distribution */}
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{delay: 0.6}}
            className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                <Map className="w-5 h-5 text-white"/>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">地区分布</h3>
                <p className="text-xs text-gray-500">B端客户地区分布统计</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
            <span className="flex items-center gap-1 text-emerald-600 font-medium">
              <TrendingUp className="w-4 h-4"/>
              总计 {totalRegionCount.toLocaleString()} 家
            </span>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {(overviewData?.region || []).map((item, index) => (
                <motion.div
                    key={item.region}
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.6 + index * 0.1}}
                    className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all text-center"
                >
                  <div
                      className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                      style={{backgroundColor: item.color}}
                  >
                    {item.count.toLocaleString()}
                  </div>
                  <div className="text-sm font-medium text-gray-900 mb-1">{item.region}</div>
                  <div className="text-xs text-gray-500">{item.percentage}%</div>
                  <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{width: `${item.percentage}%`, backgroundColor: item.color}}
                    />
                  </div>
                </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Intent Analysis */}
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{delay: 0.7}}
            className="bg-white rounded-2xl p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center bg-gradient-to-br from-amber-500 to-orange-600">
                <Target className="w-5 h-5 text-white"/>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">意向分析</h3>
                <p className="text-xs text-gray-500">B端客户意向等级分类统计</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {(overviewData?.intention || []).map((item, index) => (
                <motion.div
                    key={item.level}
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.7 + index * 0.1}}
                    className="p-4 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all text-center"
                >
                  <div
                      className="w-14 h-14 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                      style={{backgroundColor: item.color}}
                  >
                    {item.count.toLocaleString()}
                  </div>
                  <div className="text-sm font-medium text-gray-900 mb-1">{item.level}</div>
                  <div className="text-xs text-gray-500">{item.percentage}%</div>
                  <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{width: `${item.percentage}%`, backgroundColor: item.color}}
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
// [TODO] 企业获客页面暂时注释，不开放，但后期要开发，禁止删除
// const b2bTabs = [
//   {id: 'enterprise' as B2BTab, label: '企业获客', icon: Building2, description: '从天眼查批量获取精准企业信息'},
//   {id: 'map' as B2BTab, label: '地图获客', icon: MapPin, description: '从地图应用批量获取实体商家信息'},
//   {id: 'overview' as B2BTab, label: '数据总览', icon: BarChart3, description: '查看B2B获客数据统计与分析'},
// ]
const b2bTabs = [
  // {id: 'enterprise' as B2BTab, label: '企业获客', icon: Building2, description: '从天眼查批量获取精准企业信息'},
  {id: 'map' as B2BTab, label: '地图获客', icon: MapPin, description: '从地图应用批量获取实体商家信息'},
  {id: 'overview' as B2BTab, label: '数据总览', icon: BarChart3, description: '查看B2B获客数据统计与分析'},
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
                  <Icon className="w-5 h-5"/>
                  <span>{tab.label}</span>
                  {isActive && (
                      <motion.div
                          layoutId="activeB2BTab"
                          className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl -z-10"
                          transition={{type: 'spring', stiffness: 300, damping: 30}}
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
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -20}}
              transition={{duration: 0.3}}
          >
// [TODO] 企业获客页面暂时注释，不开放，但后期要开发，禁止删除
// {activeTab === 'enterprise' && <EnterpriseAcquisition/>}
{activeTab === 'map' && <MapAcquisition/>}
{activeTab === 'overview' && <B2BDataOverview/>}
          </motion.div>
        </AnimatePresence>
      </div>
  )
}
