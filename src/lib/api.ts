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

// ============ 小红书数据采集 ============

export interface XHSCollectionTask {
  id: string
  keyword: string
  sort: string
  note_type: string
  note_time?: string
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'STOPPED'
  progress: number
  total_notes: number
  collected_notes: number
  collected_comments: number
  error_msg?: string
  created_at: string
}

export interface XHSCollectionTaskStatus {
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
  comment_time?: number
  parent_comment_id?: string
  parent_comment_content?: string
  phone?: string
  wechat?: string
  email?: string
  collected_at?: string
  platform: string
}

export interface XHSCollectionData {
  task: XHSCollectionTask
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
  task: XHSCollectionTask | null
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

export const xhsCollection = {
  // 创建采集任务
  createTask: (token: string, data: {
    keyword: string
    sort?: string
    note_type?: string
    note_time?: string
  }) =>
    request<XHSCollectionTask>('/xhs/collection-tasks', {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    }),

  // 获取任务列表（分页）
  listTasks: (token: string, page: number = 1, pageSize: number = 10) =>
    request<PaginatedResponse<XHSCollectionTask>>(
      `/xhs/collection-tasks?page=${page}&page_size=${pageSize}`,
      { token }
    ),

  // 获取任务详情
  getTask: (token: string, taskId: string) =>
    request<XHSCollectionTask>(`/xhs/collection-tasks/${taskId}`, { token }),

  // 获取任务状态（用于轮询）
  getTaskStatus: (token: string, taskId: string) =>
    request<XHSCollectionTaskStatus>(`/xhs/collection-tasks/${taskId}/status`, { token }),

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
  note_id?: string
  note_title?: string
  note_content?: string
  note_liked_count?: number
  note_collected_count?: number
  note_comments_count?: number
  note_user_nickname?: string
  note_user_red_id?: string
  note_link?: string
  note_timestamp?: number
  comment_id?: string
  comment_content?: string
  comment_like_count?: number
  comment_time?: number
  comment_user_nickname?: string
  comment_user_red_id?: string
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

export { ApiError }
