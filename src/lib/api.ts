/**
 * API 服务层
 * 封装所有与后端的 API 交互
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

interface RequestOptions extends RequestInit {
  token?: string
}

class ApiError extends Error {
  status: number
  data?: any

  constructor(message: string, status: number, data?: any) {
    super(message)
    this.status = status
    this.data = data
    this.name = 'ApiError'
  }
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { token, ...fetchOptions } = options

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}))
    throw new ApiError(
      errorData.detail || '请求失败',
      response.status,
      errorData
    )
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as T
  }

  return response.json()
}

// ============ 认证相关 ============

export const auth = {
  login: (email: string, password: string) =>
    request<{ access_token: string; token_type: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (data: {
    email: string
    name: string
    password: string
    company_name: string
  }) =>
    request<{ access_token: string; token_type: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: (token: string) =>
    request<{
      id: string
      email: string
      name: string
      role: string
      company_id: string
    }>('/auth/me', { token }),
}

// ============ 账号管理相关 ============

export interface Account {
  id: string
  email: string
  name: string
  role: 'ADMIN' | 'MANAGER' | 'MEMBER'
  avatar?: string
  company_id: string
  created_at: string
}

export interface Role {
  id: string
  name: string
  permissions: string[]
  description?: string
  created_at: string
}

export interface Permission {
  id: string
  resource: string
  action: string
  description?: string
}

export const accounts = {
  // 获取账号列表
  list: (token: string) =>
    request<Account[]>('/accounts', { token }),

  // 获取单个账号
  get: (token: string, accountId: string) =>
    request<Account>(`/accounts/${accountId}`, { token }),

  // 创建账号
  create: (token: string, data: {
    email: string
    name: string
    password: string
    role: 'ADMIN' | 'MANAGER' | 'MEMBER'
  }) =>
    request<Account>('/accounts', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 更新账号
  update: (token: string, accountId: string, data: {
    name?: string
    role?: 'ADMIN' | 'MANAGER' | 'MEMBER'
    password?: string
  }) =>
    request<Account>(`/accounts/${accountId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  // 删除账号
  delete: (token: string, accountId: string) =>
    request<void>(`/accounts/${accountId}`, {
      method: 'DELETE',
      token,
    }),

  // 获取角色列表
  listRoles: (token: string) =>
    request<Role[]>('/accounts/roles', { token }),

  // 创建角色
  createRole: (token: string, data: {
    name: string
    permissions: string[]
    description?: string
  }) =>
    request<Role>('/accounts/roles', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 更新角色
  updateRole: (token: string, roleId: string, data: {
    name?: string
    permissions?: string[]
    description?: string
  }) =>
    request<Role>(`/accounts/roles/${roleId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  // 删除角色
  deleteRole: (token: string, roleId: string) =>
    request<void>(`/accounts/roles/${roleId}`, {
      method: 'DELETE',
      token,
    }),

  // 获取权限列表
  listPermissions: (token: string) =>
    request<Permission[]>('/accounts/permissions', { token }),

  // 为账号分配角色
  assignRole: (token: string, accountId: string, roleId: string) =>
    request<void>(`/accounts/${accountId}/roles`, {
      method: 'POST',
      body: JSON.stringify({ role_id: roleId }),
      token,
    }),

  // 移除账号的角色
  removeRole: (token: string, accountId: string, roleId: string) =>
    request<void>(`/accounts/${accountId}/roles/${roleId}`, {
      method: 'DELETE',
      token,
    }),
}

// ============ Token 存储 ============

export const tokenStorage = {
  get: (): string | null => {
    if (typeof window === 'undefined') return null
    return localStorage.getItem('access_token')
  },

  set: (token: string) => {
    if (typeof window === 'undefined') return
    localStorage.setItem('access_token', token)
  },

  remove: () => {
    if (typeof window === 'undefined') return
    localStorage.removeItem('access_token')
  },
}

// ============ 短视频数据采集（统一） ============

export interface CollectionTask {
  id: string
  keyword: string
  sort: string
  note_type: string
  note_time?: string
  total_notes: number
  collected_notes: number
  collected_comments: number
  error_msg?: string
  platforms: string[]
  xhs_status?: string
  ks_status?: string
  dy_status?: string
  xhs_progress?: number
  ks_progress?: number
  dy_progress?: number
  created_at: string
}

export interface CollectionTaskStatus {
  id: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'STOPPED'
  progress: number
  total_notes: number
  collected_notes: number
  collected_comments: number
  error_msg?: string
}

export interface XHSCollectedNote {
  id: string
  title?: string
  description?: string
  type: string
  liked_count: number
  collected_count: number
  comments_count: number
  shared_count: number
  timestamp?: number
  user_nickname?: string
  user_red_id?: string
  user_avatar?: string
  collected_at: string
}

export interface XHSCollectedComment {
  id: string
  note_id: string
  parent_comment_id?: string
  content: string
  like_count: number
  sub_comment_count: number
  comment_type: number
  time?: number
  status: number
  hidden: boolean
  user_nickname?: string
  user_red_id?: string
  user_avatar?: string
  target_user_nickname?: string
  target_user_red_id?: string
  collected_at: string
}

export interface XHSCollectedUser {
  userid: string
  nickname?: string
  red_id?: string
  avatar?: string
  gender?: number
  desc?: string
  location?: string
  ip_location?: string
  follows?: number
  fans?: number
  liked?: number
  collected?: number
  ndiscovery?: number
  red_official_verified: boolean
  user_collected_at?: string
  note_id?: string
  note_title?: string
  note_content?: string
  note_content_full?: string
  note_link?: string
  comment_id?: string
  comment_content?: string
  comment_like_count?: number
  comment_time?: string
  parent_comment_id?: string
  parent_comment_content?: string
  phone?: string
  wechat?: string
  email?: string
  collected_at?: string
  platform: string
}

export interface XHSCollectionData {
  task: CollectionTask
  notes: XHSCollectedNote[]
  comments: XHSCollectedComment[]
  users: XHSCollectedUser[]
  summary: {
    total_notes: number
    total_comments: number
    total_users: number
  }
}

// 分页响应类型
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface LatestTaskWithResults {
  task: CollectionTask | null
  notes: XHSCollectedNote[] | null
  summary: {
    total_notes: number
    total_comments: number
    total_users: number
  }
}

// 顶部统计卡片数据
export interface XHSCollectionStats {
  total_tasks: number           // 采集任务数
  total_users: number           // 采集用户数（去重后的小红书账户数量）
  new_collected_today: number   // 今日新增采集
  pending_count: number          // 待处理数量
  tasks_trend: number           // 任务趋势 (+/-)
  users_trend: number           // 用户趋势 (+/-)
  new_trend: number             // 新增趋势 (+/-)
  pending_trend: number          // 待处理趋势 (+/-)
}

// 综合统计卡片数据（包含各平台及总计）
export interface UnifiedCollectionStats {
  // 小红书统计
  xhs_total_tasks: number
  xhs_total_users: number
  xhs_new_collected_today: number
  xhs_pending_count: number
  // 快手统计
  ks_total_tasks: number
  ks_total_users: number
  ks_new_collected_today: number
  ks_pending_count: number
  // 综合统计
  total_tasks: number
  total_users: number
  new_collected_today: number
  pending_count: number
  // 趋势
  tasks_trend: number
  users_trend: number
  new_trend: number
  pending_trend: number
}

export const xhsCollection = {
  // 创建采集任务
  createTask: (token: string, data: {
    keyword: string
    sort?: string
    note_type?: string
    note_time?: string
  }) =>
    request<CollectionTask>('/xhs/collection-tasks', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 获取任务列表（分页）
  listTasks: (token: string, page: number = 1, pageSize: number = 10) =>
    request<PaginatedResponse<CollectionTask>>(
      `/xhs/collection-tasks?page=${page}&page_size=${pageSize}`,
      { token }
    ),

  // 获取任务详情
  getTask: (token: string, taskId: string) =>
    request<CollectionTask>(`/xhs/collection-tasks/${taskId}`, { token }),

  // 获取任务状态（用于轮询）
  getTaskStatus: (token: string, taskId: string) =>
    request<CollectionTaskStatus>(`/xhs/collection-tasks/${taskId}/status`, { token }),

  // 停止任务
  stopTask: (token: string, taskId: string) =>
    request<void>(`/xhs/collection-tasks/${taskId}/stop`, {
      method: 'POST',
      token,
    }),

  // 删除任务
  deleteTask: (token: string, taskId: string) =>
    request<void>(`/xhs/collection-tasks/${taskId}`, {
      method: 'DELETE',
      token,
    }),

  // 获取采集的笔记（分页）
  getNotes: (token: string, taskId: string, page: number = 1, pageSize: number = 20) =>
    request<PaginatedResponse<XHSCollectedNote>>(
      `/xhs/collection-tasks/${taskId}/notes?page=${page}&page_size=${pageSize}`,
      { token }
    ),

  // 获取采集的评论（分页）
  getComments: (token: string, taskId: string, noteId?: string, page: number = 1, pageSize: number = 20) =>
    request<PaginatedResponse<XHSCollectedComment>>(
      `/xhs/collection-tasks/${taskId}/comments?page=${page}&page_size=${pageSize}${noteId ? `&note_id=${noteId}` : ''}`,
      { token }
    ),

  // 获取采集的用户（分页）
  getUsers: (token: string, taskId: string, page: number = 1, pageSize: number = 20) =>
    request<PaginatedResponse<XHSCollectedUser>>(
      `/xhs/collection-tasks/${taskId}/users?page=${page}&page_size=${pageSize}`,
      { token }
    ),

  // 获取完整采集数据
  getData: (token: string, taskId: string) =>
    request<XHSCollectionData>(`/xhs/collection-tasks/${taskId}/data`, { token }),

  // 获取最新一个有结果的任务
  getLatestTaskWithResults: (token: string) =>
    request<LatestTaskWithResults>('/xhs/latest-task-with-results', { token }),

  // 获取顶部统计卡片数据
  getStats: (token: string) =>
    request<XHSCollectionStats>('/xhs/collection-stats', { token }),
}

// 采集结果筛选
export interface CollectionResultItem {
  id: string
  type: 'note' | 'comment'
  platform?: string
  note_id?: string
  note_title?: string
  note_content?: string
  note_liked_count?: number
  note_collected_count?: number
  note_comments_count?: number
  note_user_nickname?: string
  note_user_red_id?: string
  note_user_avatar?: string
  note_link?: string
  note_timestamp?: number
  comment_id?: string
  comment_content?: string
  comment_like_count?: number
  comment_time?: string
  comment_user_nickname?: string
  comment_user_red_id?: string
  comment_user_avatar?: string
  parent_comment_content?: string
  collected_at?: string
}

export interface PaginatedCollectionResultsResponse {
  items: CollectionResultItem[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

// 采集结果筛选与导出 API
export const xhsCollectionResults = {
  // 筛选采集结果
  filter: (
    token: string,
    taskId: string,
    options: {
      keyword?: string
      filterType?: 'all' | 'notes' | 'comments'
      startDate?: string
      endDate?: string
      page?: number
      pageSize?: number
    } = {}
  ) => {
    const params = new URLSearchParams({
      task_id: taskId,
    })
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.filterType) params.append('filter_type', options.filterType)
    if (options.startDate) params.append('start_date', options.startDate)
    if (options.endDate) params.append('end_date', options.endDate)
    if (options.page) params.append('page', String(options.page))
    if (options.pageSize) params.append('page_size', String(options.pageSize))

    return request<PaginatedCollectionResultsResponse>(
      `/xhs/collection-results/filter?${params.toString()}`,
      { token }
    )
  },

  // 导出采集结果 (返回CSV)
  export: async (
    token: string,
    taskId: string,
    options: {
      keyword?: string
      filterType?: 'all' | 'notes' | 'comments'
      startDate?: string
      endDate?: string
    } = {}
  ) => {
    const params = new URLSearchParams({
      task_id: taskId,
    })
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.filterType) params.append('filter_type', options.filterType)
    if (options.startDate) params.append('start_date', options.startDate)
    if (options.endDate) params.append('end_date', options.endDate)

    const response = await fetch(`${API_BASE_URL}/xhs/collection-results/export?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('导出失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    // 获取文件名 from Content-Disposition header
    const contentDisposition = response.headers.get('Content-Disposition')
    let filename = `xhs_采集结果_${Date.now()}.csv`
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-8'')?([^;\n"']+)/i)
      if (filenameMatch) {
        filename = decodeURIComponent(filenameMatch[1])
      }
    }
    a.download = filename
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  },
}

// ============ 统一数据采集接口(支持小红书和快手) ============

// 统一采集任务接口
export const collection = {
  // 创建采集任务
  createTask: (token: string, data: {
    keyword: string
    sort?: string
    note_type?: string
    note_time?: string
    platforms: string[]
  }) =>
    request<any>('/collection/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 获取任务列表（分页）
  listTasks: (token: string, page: number = 1, pageSize: number = 10) => {
    return request<any>(`/collection/tasks?page=${page}&page_size=${pageSize}`, { token })
  },

  // 获取任务详情
  getTask: (token: string, taskId: string, platform: 'xhs' | 'ks' | 'dy') =>
    request<any>(`/collection/tasks/${taskId}?platform=${platform}`, { token }),

  // 获取任务状态（用于轮询）
  getTaskStatus: (token: string, taskId: string, platform: 'xhs' | 'ks' | 'dy') =>
    request<any>(`/collection/tasks/${taskId}/status?platform=${platform}`, { token }),

  // 停止任务
  stopTask: (token: string, taskId: string, platform: 'xhs' | 'ks' | 'dy') =>
    request<void>(`/collection/tasks/${taskId}/stop?platform=${platform}`, {
      method: 'POST',
      token,
    }),

  // 删除任务
  deleteTask: (token: string, taskId: string, platform: 'xhs' | 'ks' | 'dy') =>
    request<void>(`/collection/tasks/${taskId}?platform=${platform}`, {
      method: 'DELETE',
      token,
    }),

  // 获取采集的笔记/视频（分页）
  getNotes: (token: string, taskId: string, platform: 'xhs' | 'ks' | 'dy', page: number = 1, pageSize: number = 20) =>
    request<any>(`/collection/tasks/${taskId}/notes?platform=${platform}&page=${page}&page_size=${pageSize}`, { token }),

  // 获取采集的评论（分页）
  getComments: (token: string, taskId: string, platform: 'xhs' | 'ks' | 'dy', noteId?: string, page: number = 1, pageSize: number = 20) => {
    let url = `/collection/tasks/${taskId}/comments?platform=${platform}&page=${page}&page_size=${pageSize}`
    if (noteId) url += `&note_id=${noteId}`
    return request<any>(url, { token })
  },

  // 获取采集的用户（分页）
  getUsers: (token: string, taskId: string, platform?: 'xhs' | 'ks' | 'dy', page: number = 1, pageSize: number = 20) => {
    let url = `/collection/tasks/${taskId}/users?page=${page}&page_size=${pageSize}`
    if (platform) url += `&platform=${platform}`
    return request<any>(url, { token })
  },

  // 获取完整采集数据
  getData: (token: string, taskId: string, platform: 'xhs' | 'ks' | 'dy') =>
    request<any>(`/collection/tasks/${taskId}/data?platform=${platform}`, { token }),

  // 获取最新一个有结果的任务
  getLatestTaskWithResults: (token: string, platform?: 'xhs' | 'ks' | 'dy') => {
    let url = '/collection/latest-task-with-results'
    if (platform) url += `?platform=${platform}`
    return request<any>(url, { token })
  },

  // 获取顶部统计卡片数据（综合统计）
  getStats: (token: string) =>
    request<UnifiedCollectionStats>('/collection/stats', { token }),
}

// 统一采集结果筛选与导出 API
export const collectionResults = {
  // 筛选采集结果
  filter: (
    token: string,
    taskId: string,
    platform: 'xhs' | 'ks' | 'dy',
    options: {
      keyword?: string
      filterType?: 'all' | 'notes' | 'comments'
      startDate?: string
      endDate?: string
      page?: number
      pageSize?: number
    } = {}
  ) => {
    const params = new URLSearchParams({
      task_id: taskId,
      platform: platform,
    })
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.filterType) params.append('filter_type', options.filterType)
    if (options.startDate) params.append('start_date', options.startDate)
    if (options.endDate) params.append('end_date', options.endDate)
    if (options.page) params.append('page', String(options.page))
    if (options.pageSize) params.append('page_size', String(options.pageSize))

    return request<PaginatedCollectionResultsResponse>(
      `/collection/results/filter?${params.toString()}`,
      { token }
    )
  },

  // 导出采集结果 (返回CSV)
  export: async (
    token: string,
    taskId: string,
    platform: 'xhs' | 'ks' | 'dy',
    options: {
      keyword?: string
      filterType?: 'all' | 'notes' | 'comments'
      startDate?: string
      endDate?: string
    } = {}
  ) => {
    const params = new URLSearchParams({
      task_id: taskId,
      platform: platform,
    })
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.filterType) params.append('filter_type', options.filterType)
    if (options.startDate) params.append('start_date', options.startDate)
    if (options.endDate) params.append('end_date', options.endDate)

    const response = await fetch(`${API_BASE_URL}/collection/results/export?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('导出失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const contentDisposition = response.headers.get('Content-Disposition')
    let filename = `${platform}_采集结果_${Date.now()}.csv`
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-8'')?([^;\n"']+)/i)
      if (filenameMatch) {
        filename = decodeURIComponent(filenameMatch[1])
      }
    }
    a.download = filename
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  },
}

export { ApiError }

// ============ 高德地图获客 ============

export interface Merchant {
  id: string
  name: string
  location: string
  longitude?: string
  latitude?: string
  address: string
  type: string
  typecode: string
  phone: string
  cityname: string
  adname: string
  pname: string
  distance?: string
  business_area?: string
  tag?: string
}

export interface MerchantSearchResponse {
  status: string
  info: string
  count: string
  page: number
  page_size: number
  total_pages: number
  pois: Merchant[]
}

export interface MerchantSearchRequest {
  keywords?: string
  category: string
  city?: string
  citylimit?: boolean
  page?: number
  page_size?: number
}

export interface AroundSearchRequest {
  longitude: number
  latitude: number
  keywords?: string
  category?: string
  radius?: number
  page?: number
  page_size?: number
}

export interface Category {
  key: string
  name: string
  typecode: string
}

export interface CategoryResponse {
  categories: Category[]
}

// ============ 高德地图获客 - 采集任务 API ============

export interface GaodeCollectionTask {
  id: string
  keywords: string | null
  category: string
  city: string | null
  search_type: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'STOPPED'
  progress: number
  total_merchants: number
  collected_merchants: number
  error_msg: string | null
  created_at: string
}

export interface GaodeCollectionTaskStatus {
  id: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'STOPPED'
  progress: number
  total_merchants: number
  collected_merchants: number
  error_msg: string | null
}

export interface CreateCollectionTaskRequest {
  keywords?: string
  category: string
  city?: string
  citylimit?: boolean
  radius?: number
  search_type?: 'keyword' | 'around'
  longitude?: number
  latitude?: number
}

export interface CollectionStats {
  total_tasks: number
  total_merchants: number
  new_collected_today: number
  pending_count: number
  high_intent_count: number
  tasks_trend: number
  merchants_trend: number
  new_trend: number
  pending_trend: number
}

export interface MerchantResultItem {
  id: string
  name: string | null
  location: string | null
  longitude: string | null
  latitude: string | null
  address: string | null
  type: string | null
  typecode: string | null
  phone: string | null
  cityname: string | null
  adname: string | null
  pname: string | null
  business_area: string | null
  tag: string | null
  task_id: string | null
  collected_at: string | null
}

export interface PaginatedMerchantResults {
  items: MerchantResultItem[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface GaodeLatestTaskWithResults {
  task: CollectionTask | null
  summary: {
    total_merchants: number
  }
}

export const gaodeCollection = {
  // 创建采集任务
  createTask: (token: string, data: CreateCollectionTaskRequest) =>
    request<GaodeCollectionTask>('/gaode-collection/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 获取任务列表（分页）
  listTasks: (token: string, page: number = 1, pageSize: number = 10, status?: string) =>
    request<PaginatedResponse<GaodeCollectionTask>>(
      `/gaode-collection/tasks?page=${page}&page_size=${pageSize}${status ? `&status=${status}` : ''}`,
      { token }
    ),

  // 获取任务详情
  getTask: (token: string, taskId: string) =>
    request<GaodeCollectionTask>(`/gaode-collection/tasks/${taskId}`, { token }),

  // 获取任务状态（用于轮询）
  getTaskStatus: (token: string, taskId: string) =>
    request<GaodeCollectionTaskStatus>(`/gaode-collection/tasks/${taskId}/status`, { token }),

  // 停止任务
  stopTask: (token: string, taskId: string) =>
    request<{ message: string }>(`/gaode-collection/tasks/${taskId}/stop`, {
      method: 'POST',
      token,
    }),

  // 删除任务
  deleteTask: (token: string, taskId: string) =>
    request<{ message: string }>(`/gaode-collection/tasks/${taskId}`, {
      method: 'DELETE',
      token,
    }),

  // 获取任务采集的商家列表（分页）
  getMerchants: (token: string, taskId: string, page: number = 1, pageSize: number = 20) =>
    request<PaginatedResponse<MerchantResultItem>>(
      `/gaode-collection/tasks/${taskId}/merchants?page=${page}&page_size=${pageSize}`,
      { token }
    ),

  // 获取最新一个有结果的任务
  getLatestTaskWithResults: (token: string) =>
    request<GaodeLatestTaskWithResults>('/gaode-collection/latest-task-with-results', { token }),

  // 获取顶部统计卡片数据
  getStats: (token: string) =>
    request<CollectionStats>('/gaode-collection/stats', { token }),

  // 筛选商家列表
  filterMerchants: (token: string, options: {
    task_id?: string
    keyword?: string
    category?: string
    city?: string
    start_date?: string
    end_date?: string
    page?: number
    page_size?: number
  } = {}) => {
    const params = new URLSearchParams()
    if (options.task_id) params.append('task_id', options.task_id)
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.category) params.append('category', options.category)
    if (options.city) params.append('city', options.city)
    if (options.start_date) params.append('start_date', options.start_date)
    if (options.end_date) params.append('end_date', options.end_date)
    if (options.page) params.append('page', String(options.page))
    if (options.page_size) params.append('page_size', String(options.page_size))

    return request<PaginatedMerchantResults>(
      `/gaode-collection/merchants/filter?${params.toString()}`,
      { token }
    )
  },

  // 获取所有商家列表（分页、筛选）
  getAllMerchants: (token: string, options: {
    page?: number
    page_size?: number
    keyword?: string
    category?: string
    city?: string
  } = {}) => {
    const params = new URLSearchParams()
    if (options.page) params.append('page', String(options.page))
    if (options.page_size) params.append('page_size', String(options.page_size))
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.category) params.append('category', options.category)
    if (options.city) params.append('city', options.city)

    return request<PaginatedMerchantResults>(
      `/gaode-collection/all-merchants?${params.toString()}`,
      { token }
    )
  },

  // 导出商家数据 (返回CSV)
  exportMerchants: async (
    token: string,
    options: {
      task_id?: string
      keyword?: string
      category?: string
      city?: string
      start_date?: string
      end_date?: string
    } = {}
  ) => {
    const params = new URLSearchParams()
    if (options.task_id) params.append('task_id', options.task_id)
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.category) params.append('category', options.category)
    if (options.city) params.append('city', options.city)
    if (options.start_date) params.append('start_date', options.start_date)
    if (options.end_date) params.append('end_date', options.end_date)

    const response = await fetch(`${API_BASE_URL}/gaode-collection/merchants/export?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('导出失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const contentDisposition = response.headers.get('Content-Disposition')
    let filename = `地图商家采集结果_${Date.now()}.csv`
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-8'')?([^;\n"']+)/i)
      if (filenameMatch) {
        filename = decodeURIComponent(filenameMatch[1])
      }
    }
    a.download = filename
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  },
}

export const gaode = {
  // 搜索商家
  searchMerchants: (token: string, data: MerchantSearchRequest) =>
    request<MerchantSearchResponse>('/gaode/merchants/search', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 周边商家搜索
  searchAround: (token: string, data: AroundSearchRequest) =>
    request<MerchantSearchResponse>('/gaode/merchants/around', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 获取商家详情
  getMerchantDetail: (token: string, merchantId: string) =>
    request<Merchant>(`/gaode/merchants/${merchantId}`, { token }),

  // 获取商家分类列表
  getCategories: (token: string) =>
    request<CategoryResponse>('/gaode/categories', { token }),

  // 批量搜索商家
  batchSearch: (token: string, requests: MerchantSearchRequest[]) =>
    request<{ total_requests: number; results: any[] }>('/gaode/batch-search', {
      method: 'POST',
      body: JSON.stringify(requests),
      token,
    }),
}

// ============ B2B精准获客 - 数据总览 ============

export interface B2BStatsItem {
  label: string
  value: string
  icon: string
  color: string
  trend: string
  trend_direction: string
}

export interface B2BTrendItem {
  date: string
  enterprise_count: number
  merchant_count: number
}

export interface B2BIndustryItem {
  name: string
  value: number
  percentage: number
  color: string
}

export interface B2BRegionItem {
  region: string
  count: number
  percentage: number
  color: string
}

export interface B2BIntentionItem {
  level: string
  count: number
  percentage: number
  color: string
}

export interface B2BOverviewResponse {
  stats: B2BStatsItem[]
  trend: B2BTrendItem[]
  industry: B2BIndustryItem[]
  region: B2BRegionItem[]
  intention: B2BIntentionItem[]
}

export interface ReachLogCreate {
  target_type: 'LEAD' | 'MERCHANT'
  target_id: string
  reach_method: 'SMS' | 'PHONE' | 'WECHAT' | 'EMAIL' | 'AUTOMATIC'
  success?: boolean
  response_time?: number
  error_msg?: string
}

export interface ReachLogResponse {
  id: string
  success: boolean
  message: string
}

export interface IntentionLevelItem {
  level: string
  count: number
  percentage: number
  color: string
}

export interface AcquisitionTrendItem {
  date: string
  acquisition_count: number
  exposure_count: number
  inquiry_count: number
  conversion_count: number
}

export interface AcquisitionSourceItem {
  name: string
  value: number
  percentage: number
  color: string
}

export interface AcquisitionFunnelItem {
  stage: string
  count: number
  rate: number
  color: string
}

export interface AcquisitionOverviewResponse {
  trend: AcquisitionTrendItem[]
  source_distribution: AcquisitionSourceItem[]
  funnel: AcquisitionFunnelItem[]
  intention_distribution: IntentionLevelItem[]
}

export const acquisitionOverview = {
  getOverview: (token: string, timeRange: string = '7d') =>
    request<AcquisitionOverviewResponse>(`/collection/overview?time_range=${timeRange}`, { token }),

  getTrend: (token: string, timeRange: string = '7d') =>
    request<AcquisitionTrendItem[]>(`/collection/acquisition-trend?time_range=${timeRange}`, { token }),

  getSource: (token: string, timeRange: string = '7d') =>
    request<AcquisitionSourceItem[]>(`/collection/acquisition-source?time_range=${timeRange}`, { token }),

  getFunnel: (token: string, timeRange: string = '7d') =>
    request<AcquisitionFunnelItem[]>(`/collection/acquisition-funnel?time_range=${timeRange}`, { token }),

  getIntention: (token: string, timeRange: string = '7d') =>
    request<IntentionLevelItem[]>(`/collection/intention-distribution?time_range=${timeRange}`, { token }),
}

export const b2bOverview = {
  // 获取完整数据总览（聚合接口）
  getOverview: (token: string, timeRange: string = '7d') =>
    request<B2BOverviewResponse>(`/b2b/overview?time_range=${timeRange}`, { token }),

  // 获取统计卡片数据
  getStats: (token: string, timeRange: string = '7d') =>
    request<B2BStatsItem[]>(`/b2b/overview/stats?time_range=${timeRange}`, { token }),

  // 获取获客趋势
  getTrend: (token: string, timeRange: string = '7d') =>
    request<B2BTrendItem[]>(`/b2b/overview/trend?time_range=${timeRange}`, { token }),

  // 获取行业分布
  getIndustry: (token: string) =>
    request<B2BIndustryItem[]>('/b2b/overview/industry', { token }),

  // 获取地区分布
  getRegion: (token: string) =>
    request<B2BRegionItem[]>('/b2b/overview/region', { token }),

  // 获取意向分析
  getIntention: (token: string) =>
    request<B2BIntentionItem[]>('/b2b/overview/intention', { token }),

  // 记录触达日志
  createReachLog: (token: string, data: ReachLogCreate) =>
    request<ReachLogResponse>('/b2b/reach-logs', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),
}

// ============ 批量触达 (Batch Reach) ============

export interface BatchLead {
  id: string
  name: string | null
  phone: string | null
  email: string | null
  company: string | null
  address: string | null
  platform: string | null
  platform_uid: string | null
  profile_url: string | null
  avatar_url: string | null
  gender: string | null
  location: string | null
  ip_location: string | null
  fans: number | null
  follows: number | null
  source: string | null
  status: string
  tags: string[]
}

export interface CustomerTag {
  id: string
  name: string
  color: string | null
  type: string | null
}

export interface BatchMessageTemplate {
  id: string
  name: string
  content: string | null
  category: string | null
  usage_count: number
  effect_score: number
  description?: string | null
  platform?: string
  user_id?: string | null
  created_at?: string | null
}

export interface BatchSendRecord {
  id: string
  lead_id: string | null
  template_id: string | null
  strategy_id?: string | null
  user_id?: string | null
  platform: string | null
  status: string
  send_time: string | null
  deliver_time?: string | null
  response_time: string | null
  read_status: boolean
  read_time?: string | null
  error_message?: string | null
  error_code?: string | null
  lead_name: string | null
  template_name: string | null
  created_at?: string | null
}

export interface BatchSendStrategy {
  id: string
  name: string
  description?: string | null
  type: string | null
  config: Record<string, any> | null
  platform?: string
  priority?: number
  status: string
  start_date?: string | null
  end_date?: string | null
  total_limit?: number
  daily_limit?: number
  user_id?: string | null
  created_at?: string | null
}

export interface BatchSendStats {
  total: number
  pending: number
  sent: number
  delivered: number
  replied: number
  failed: number
}

export const batchReach = {
  // 获取客户列表
  getLeads: (token: string, options?: {
    task_id?: string
    task_type?: string
    status?: string
    platform?: string
    tag?: string
  }) => {
    const params = new URLSearchParams()
    if (options?.task_id) params.append('task_id', options.task_id)
    if (options?.task_type) params.append('task_type', options.task_type)
    if (options?.status) params.append('status', options.status)
    if (options?.platform) params.append('platform', options.platform)
    if (options?.tag) params.append('tag', options.tag)
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<BatchLead[]>(`/business/leads${query}`, { token })
  },

  // 获取客户统计
  getLeadsStats: (token: string) =>
    request<Record<string, number>>('/business/leads/stats', { token }),

  // 获取客户标签
  getLeadTags: (token: string, leadId: string) =>
    request<string[]>(`/business/leads/${leadId}/tags`, { token }),

  // 更新客户标签
  updateLeadTags: (token: string, leadId: string, tagIds: string[]) =>
    request<string[]>(`/business/leads/${leadId}/tags`, {
      method: 'POST',
      body: JSON.stringify({ tag_ids: tagIds }),
      token,
    }),

  // 获取所有标签
  getTags: (token: string, tagType?: string) => {
    const query = tagType ? `?tag_type=${tagType}` : ''
    return request<CustomerTag[]>(`/business/tags${query}`, { token })
  },

  // 创建标签
  createTag: (token: string, data: {
    name: string
    color?: string
    tag_type?: string
  }) =>
    request<CustomerTag>('/business/tags', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 获取消息模板列表
  getMessageTemplates: (token: string, options?: {
    category?: string
    platform?: string
  }) => {
    const params = new URLSearchParams()
    if (options?.category) params.append('category', options.category)
    if (options?.platform) params.append('platform', options.platform)
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<BatchMessageTemplate[]>(`/business/batch-message-templates${query}`, { token })
  },

  // 创建消息模板
  createMessageTemplate: (token: string, data: {
    name: string
    content: string
    category?: string
    effect_score?: number
    description?: string
    platform?: string
  }) =>
    request<BatchMessageTemplate>('/business/batch-message-templates', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 获取发送记录列表
  getSendRecords: (token: string, options?: {
    limit?: number
    status?: string
    platform?: string
  }) => {
    const params = new URLSearchParams()
    if (options?.limit) params.append('limit', options.limit.toString())
    if (options?.status) params.append('status', options.status)
    if (options?.platform) params.append('platform', options.platform)
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<BatchSendRecord[]>(`/business/batch-send-records${query}`, { token })
  },

  // 获取发送记录统计
  getSendRecordsStats: (token: string) =>
    request<BatchSendStats>('/business/batch-send-records/stats', { token }),

  // 获取发送策略列表
  getSendStrategies: (token: string, options?: {
    status?: string
  }) => {
    const query = options?.status ? `?status=${options.status}` : ''
    return request<BatchSendStrategy[]>(`/business/batch-send-strategies${query}`, { token })
  },

  // 创建发送策略
  createSendStrategy: (token: string, data: {
    name: string
    strategy_type: string
    config?: Record<string, any>
    status?: string
    description?: string
    platform?: string
    priority?: number
    start_date?: string
    end_date?: string
    total_limit?: number
    daily_limit?: number
  }) =>
    request<BatchSendStrategy>('/business/batch-send-strategies', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 更新发送策略
  updateSendStrategy: (token: string, strategyId: string, data: {
    name?: string
    strategy_type?: string
    config?: Record<string, any>
    status?: string
  }) =>
    request<BatchSendStrategy>(`/business/batch-send-strategies/${strategyId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    }),

  // 执行批量发送
  sendBatch: (token: string, data: {
    lead_ids: string[]
    message_template: string
    strategy_id?: string
  }) =>
    request<{
      success: boolean
      success_count: number
      failed_count: number
    }>('/business/batch-reach/send', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 从采集任务导入客户
  importFromTask: (token: string, data: {
    task_id: string
    task_type: 'collection' | 'gaode'
  }) =>
    request<{
      success: boolean
      imported_count: number
      message: string
    }>('/business/import-from-task', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),
}

// ============ 效果追踪 (Effect Tracking) ============

export interface EffectTrendItem {
  date: string
  sent: number
  failed: number
  replied: number
  converted: number
}

export interface SendDistItem {
  name: string
  value: number
}

export interface ReplyDistItem {
  name: string
  value: number
}

export interface ConversionDistItem {
  name: string
  count: number
  color: string
}

export interface EffectMetrics {
  reply_rate: number
  conversion_rate: number
}

export interface EffectTrackingStats {
  total_reach: number
  reply_rate: number
  converted_count: number
  trends: EffectTrendItem[]
  send_distribution: SendDistItem[]
  reply_distribution: ReplyDistItem[]
  conversion_distribution: ConversionDistItem[]
  effect_metrics: EffectMetrics
}

export interface DeliveryDistItem {
  name: string
  value: number
}

export interface ReplyDistItem {
  name: string
  value: number
}

export interface ConversionDistItem {
  name: string
  count: number
  color: string
}

export interface EffectMetrics {
  avg_response_time: number
  open_rate: number
  conversion_rate: number
}

export interface EffectTrackingStats {
  total_reach: number
  delivery_rate: number
  reply_rate: number
  converted_count: number
  trends: EffectTrendItem[]
  delivery_distribution: DeliveryDistItem[]
  reply_distribution: ReplyDistItem[]
  conversion_distribution: ConversionDistItem[]
  effect_metrics: EffectMetrics
}

export const effectTracking = {
  getStats: (token: string, timeRange: '7d' | '30d' | '90d' = '7d') =>
    request<EffectTrackingStats>(`/effect-tracking/stats?time_range=${timeRange}`, { token }),
}

// ============ 抖音私信聊天 (DY Chat) ============

export interface DYConversation {
  id: string
  contact_id: string
  dy_open_id: string
  dy_nickname: string
  dy_avatar?: string
  last_message_content?: string
  last_message_at?: string
  unread_count: number
  is_top: boolean
  intent_level?: string
}

export interface DYMessage {
  id: string
  contact_id: string
  direction: 'SEND' | 'RECEIVE'
  message_type: string
  content: string
  media_url?: string
  status: string
  is_read: boolean
  is_bot?: boolean
  created_at: string
}

export interface DYContact {
  id: string
  dy_open_id: string
  dy_sec_uid: string
  dy_nickname: string
  dy_avatar?: string
  remark?: string
  phone?: string
  status: string
  last_message_at?: string
}

export interface DYStats {
  pending_count: number
  today_new_count: number
  replied_count: number
  lost_warning_count: number
}

export interface DYPollResponse {
  has_changes: boolean
  conversations?: DYConversation[]
  message_count?: number
  stats?: DYStats
}

export const dyChat = {
  // 获取会话列表
  getConversations: (token: string, options?: {
    platform?: string
    status?: string
  }) => {
    const params = new URLSearchParams()
    if (options?.platform) params.append('platform', options.platform)
    if (options?.status) params.append('status', options.status)
    const query = params.toString() ? `?${params.toString()}` : ''
    return request<DYConversation[]>(`/dy/conversations${query}`, { token })
  },

  // 获取消息历史
  getMessages: (token: string, contactId: string, limit?: number) => {
    const query = limit ? `?limit=${limit}` : ''
    return request<DYMessage[]>(`/dy/conversations/${contactId}/messages${query}`, { token })
  },

  // 轮询检查更新（懒刷新）
  poll: (token: string, since: number, contactId?: string) => {
    const params = new URLSearchParams({ since: String(since) })
    if (contactId) params.append('contact_id', contactId)
    return request<DYPollResponse>(`/dy/poll?${params.toString()}`, { token })
  },

  // 发送消息
  sendMessage: (token: string, data: {
    contact_id: string
    dy_open_id: string
    content: string
    message_type?: string
  }) =>
    request<{ success: boolean; message: string }>('/dy/messages/send', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 搜索联系人
  searchContacts: (token: string, keyword: string, limit?: number) => {
    const params = new URLSearchParams({ keyword })
    if (limit) params.append('limit', String(limit))
    return request<DYContact[]>(`/dy/contacts/search?${params.toString()}`, { token })
  },

  // 获取统计数据
  getStats: (token: string, platform?: string) => {
    const query = platform ? `?platform=${platform}` : ''
    return request<DYStats>(`/dy/stats${query}`, { token })
  },

  // 标记会话已读
  markRead: (token: string, contactId: string) =>
    request<{ success: boolean }>(`/dy/conversations/${contactId}/mark-read`, {
      method: 'POST',
      token,
    }),
}

// ============ AI 托管 (Bot) ============

export interface BotStatus {
  enabled: boolean
  model: string
  updated_at?: string
}

export interface ToggleBotResponse {
  enabled: boolean
  model: string
  updated_at: string
}

export const bot = {
  // 获取 AI 托管状态
  getStatus: (token: string) =>
    request<BotStatus>('/dy/bot/status', { token }),

  // 开启/关闭 AI 托管
  toggle: (token: string, enabled: boolean) =>
    request<ToggleBotResponse>('/dy/bot/toggle', {
      method: 'POST',
      body: JSON.stringify({ enabled }),
      token,
    }),
}

// ============ 企业获客 - 企业信息采集 ============

export interface EnterpriseCollectionTask {
  id: string
  keywords: string | null
  industry: string | null
  region: string | null
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'STOPPED'
  progress: number
  total_enterprises: number
  collected_enterprises: number
  error_msg: string | null
  created_at: string
}

export interface EnterpriseCollectionTaskStatus {
  id: string
  status: string
  progress: number
  total_enterprises: number
  collected_enterprises: number
  error_msg: string | null
}

export interface EnterpriseResultItem {
  id: string
  name: string
  legal_person: string | null
  registered_capital: string | null
  location: string | null
  industry: string | null
  registered_date: string | null
  status: string
  phone: string | null
  email: string | null
  website: string | null
  business_scope: string | null
  intent_level: 'HIGH' | 'MEDIUM' | 'LOW'
  collected_at: string
}

export interface EnterpriseStats {
  total_tasks: number
  total_enterprises: number
  new_collected_today: number
  pending_count: number
  high_intent_count: number
  tasks_trend: number
  enterprises_trend: number
  new_trend: number
  pending_trend: number
}

const mockEnterprises: EnterpriseResultItem[] = [
  { id: '1', name: '北京科技有限公司', legal_person: '张明', registered_capital: '5000万', location: '北京市朝阳区', industry: '科技服务', registered_date: '2018-03-15', status: '在业', phone: '010-****1234', email: null, website: null, business_scope: '技术开发、技术服务', intent_level: 'HIGH', collected_at: '2026-03-30' },
  { id: '2', name: '上海贸易有限公司', legal_person: '李华', registered_capital: '1000万', location: '上海市浦东新区', industry: '国际贸易', registered_date: '2019-06-20', status: '在业', phone: '021-****5678', email: null, website: null, business_scope: '货物进出口、技术进出口', intent_level: 'MEDIUM', collected_at: '2026-03-30' },
  { id: '3', name: '深圳智能制造有限公司', legal_person: '王芳', registered_capital: '8000万', location: '深圳市南山区', industry: '智能制造', registered_date: '2017-11-08', status: '在业', phone: '0755-****9012', email: null, website: null, business_scope: '智能装备制造、机器人', intent_level: 'HIGH', collected_at: '2026-03-29' },
  { id: '4', name: '广州品牌管理有限公司', legal_person: '陈静', registered_capital: '2000万', location: '广州市天河区', industry: '品牌管理', registered_date: '2020-01-10', status: '存续', phone: '020-****3456', email: null, website: null, business_scope: '品牌策划、市场营销', intent_level: 'LOW', collected_at: '2026-03-29' },
  { id: '5', name: '杭州网络技术有限公司', legal_person: '刘强', registered_capital: '3000万', location: '杭州市西湖区', industry: '信息技术', registered_date: '2019-08-25', status: '在业', phone: '0571-****7890', email: null, website: null, business_scope: '软件开发、系统集成', intent_level: 'HIGH', collected_at: '2026-03-28' },
  { id: '6', name: '成都文化传媒有限公司', legal_person: '赵磊', registered_capital: '500万', location: '成都市高新区', industry: '文化传媒', registered_date: '2021-04-18', status: '在业', phone: '028-****2345', email: null, website: null, business_scope: '文化艺术交流活动', intent_level: 'MEDIUM', collected_at: '2026-03-28' },
  { id: '7', name: '南京新能源科技有限公司', legal_person: '孙伟', registered_capital: '6000万', location: '南京市江宁区', industry: '智能制造', registered_date: '2016-09-22', status: '在业', phone: '025-****6789', email: null, website: null, business_scope: '新能源技术研发', intent_level: 'HIGH', collected_at: '2026-03-27' },
  { id: '8', name: '武汉智慧城市有限公司', legal_person: '周杰', registered_capital: '1500万', location: '武汉市洪山区', industry: '信息技术', registered_date: '2020-07-15', status: '在业', phone: '027-****4321', email: null, website: null, business_scope: '智慧城市系统建设', intent_level: 'MEDIUM', collected_at: '2026-03-27' },
  { id: '9', name: '西安精密仪器有限公司', legal_person: '吴婷', registered_capital: '2500万', location: '西安市高新区', industry: '智能制造', registered_date: '2018-12-05', status: '在业', phone: '029-****8765', email: null, website: null, business_scope: '精密仪器生产销售', intent_level: 'HIGH', collected_at: '2026-03-26' },
  { id: '10', name: '苏州生物医药有限公司', legal_person: '郑强', registered_capital: '1亿', location: '苏州市工业园区', industry: '科技服务', registered_date: '2015-05-18', status: '在业', phone: '0512-****1357', email: null, website: null, business_scope: '生物医药研发生产', intent_level: 'HIGH', collected_at: '2026-03-26' },
]

let mockTasks: EnterpriseCollectionTask[] = [
  { id: 'task-1', keywords: '科技', industry: '科技服务', region: '北京市', status: 'RUNNING', progress: 65, total_enterprises: 200, collected_enterprises: 130, error_msg: null, created_at: '2026-03-30T10:00:00Z' },
  { id: 'task-2', keywords: '智能制造', industry: null, region: '深圳市', status: 'COMPLETED', progress: 100, total_enterprises: 350, collected_enterprises: 350, error_msg: null, created_at: '2026-03-29T08:30:00Z' },
  { id: 'task-3', keywords: '国际贸易', industry: '国际贸易', region: '上海市', status: 'PENDING', progress: 0, total_enterprises: 0, collected_enterprises: 0, error_msg: null, created_at: '2026-03-30T14:20:00Z' },
]

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export const enterpriseCollection = {
  createTask: async (token: string, data: {
    keywords?: string
    industry?: string
    region?: string
  }): Promise<EnterpriseCollectionTask> => {
    return request<EnterpriseCollectionTask>('/enterprise-collection/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    })
  },

  listTasks: async (token: string, page: number = 1, pageSize: number = 10): Promise<{
    items: EnterpriseCollectionTask[]
    total: number
    page: number
    page_size: number
    total_pages: number
  }> => {
    return request<{
      items: EnterpriseCollectionTask[]
      total: number
      page: number
      page_size: number
      total_pages: number
    }>(
      `/enterprise-collection/tasks?page=${page}&page_size=${pageSize}`,
      { token }
    )
  },

  getTask: async (token: string, taskId: string): Promise<EnterpriseCollectionTask | null> => {
    return request<EnterpriseCollectionTask>(`/enterprise-collection/tasks/${taskId}`, { token })
  },

  getTaskStatus: async (token: string, taskId: string): Promise<EnterpriseCollectionTaskStatus> => {
    return request<EnterpriseCollectionTaskStatus>(`/enterprise-collection/tasks/${taskId}/status`, { token })
  },

  stopTask: async (token: string, taskId: string): Promise<{ message: string }> => {
    return request<{ message: string }>(`/enterprise-collection/tasks/${taskId}/stop`, {
      method: 'POST',
      token,
    })
  },

  deleteTask: async (token: string, taskId: string): Promise<{ message: string }> => {
    return request<{ message: string }>(`/enterprise-collection/tasks/${taskId}`, {
      method: 'DELETE',
      token,
    })
  },

  getEnterprises: async (token: string, taskId: string, page: number = 1, pageSize: number = 10): Promise<{
    items: EnterpriseResultItem[]
    total: number
    page: number
    page_size: number
    total_pages: number
  }> => {
    return request<{
      items: EnterpriseResultItem[]
      total: number
      page: number
      page_size: number
      total_pages: number
    }>(
      `/enterprise-collection/tasks/${taskId}/enterprises?page=${page}&page_size=${pageSize}`,
      { token }
    )
  },

  getStats: async (token: string): Promise<EnterpriseStats> => {
    return request<EnterpriseStats>('/enterprise-collection/stats', { token })
  },

  filterEnterprises: async (token: string, options: {
    task_id?: string
    keyword?: string
    industry?: string
    region?: string
    intent_level?: string
    page?: number
    page_size?: number
  } = {}): Promise<{
    items: EnterpriseResultItem[]
    total: number
    page: number
    page_size: number
    total_pages: number
  }> => {
    const params = new URLSearchParams()
    if (options.task_id) params.append('task_id', options.task_id)
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.industry) params.append('industry', options.industry)
    if (options.region) params.append('region', options.region)
    if (options.intent_level) params.append('intent_level', options.intent_level)
    if (options.page) params.append('page', String(options.page))
    if (options.page_size) params.append('page_size', String(options.page_size))

    return request<{
      items: EnterpriseResultItem[]
      total: number
      page: number
      page_size: number
      total_pages: number
    }>(
      `/enterprise-collection/enterprises/filter?${params.toString()}`,
      { token }
    )
  },

  exportEnterprises: async (
    token: string,
    options: {
      task_id?: string
      keyword?: string
      industry?: string
      region?: string
    } = {}
  ): Promise<void> => {
    const params = new URLSearchParams()
    if (options.task_id) params.append('task_id', options.task_id)
    if (options.keyword) params.append('keyword', options.keyword)
    if (options.industry) params.append('industry', options.industry)
    if (options.region) params.append('region', options.region)

    const response = await fetch(`${API_BASE_URL}/enterprise-collection/enterprises/export?${params.toString()}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      throw new Error('导出失败')
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const contentDisposition = response.headers.get('Content-Disposition')
    let filename = `企业采集结果_${Date.now()}.csv`
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-8'')?([^;\n"']+)/i)
      if (filenameMatch) {
        filename = decodeURIComponent(filenameMatch[1])
      }
    }
    a.download = filename
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  },
}
