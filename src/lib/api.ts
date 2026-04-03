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
  status: string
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
  collected_at: string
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

  // 获取任务列表
  listTasks: (token: string, status?: string) =>
    request<XHSCollectionTask[]>(
      status ? `/xhs/collection-tasks?status=${status}` : '/xhs/collection-tasks',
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

  // 获取采集的笔记
  getNotes: (token: string, taskId: string) =>
    request<XHSCollectedNote[]>(`/xhs/collection-tasks/${taskId}/notes`, { token }),

  // 获取采集的评论
  getComments: (token: string, taskId: string, noteId?: string) =>
    request<XHSCollectedComment[]>(
      noteId
        ? `/xhs/collection-tasks/${taskId}/comments?note_id=${noteId}`
        : `/xhs/collection-tasks/${taskId}/comments`,
      { token }
    ),

  // 获取采集的用户
  getUsers: (token: string, taskId: string) =>
    request<XHSCollectedUser[]>(`/xhs/collection-tasks/${taskId}/users`, { token }),

  // 获取完整采集数据
  getData: (token: string, taskId: string) =>
    request<XHSCollectionData>(`/xhs/collection-tasks/${taskId}/data`, { token }),
}

export { ApiError }
