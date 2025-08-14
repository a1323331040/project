// 海豚智投AI - 前端API客户端
// 基于PHP后端功能详细说明文档实现

// API配置
const API_CONFIG = {
  baseURL: 'http://localhost:8000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
};

// 通用响应接口
interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

// 分页响应接口
interface PaginationResponse<T> {
  list: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// 错误响应接口
interface ApiError {
  code: number;
  message: string;
  error?: {
    type: string;
    details?: Array<{
      field: string;
      message: string;
    }>;
  };
  timestamp: number;
}

// Token管理类
class TokenManager {
  private static readonly TOKEN_KEY = 'dolphin_ai_token';
  private static readonly REFRESH_TOKEN_KEY = 'dolphin_ai_refresh_token';
  private static readonly USER_KEY = 'dolphin_ai_user';

  static getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  static getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  static setTokens(token: string, refreshToken: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
  }

  static setUser(user: any): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  static getUser(): any {
    const user = localStorage.getItem(this.USER_KEY);
    return user ? JSON.parse(user) : null;
  }

  static clearAll(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }

  static isLoggedIn(): boolean {
    return !!this.getToken();
  }
}

// HTTP客户端类
class HttpClient {
  private baseURL: string;
  private timeout: number;
  private defaultHeaders: Record<string, string>;

  constructor(config: typeof API_CONFIG) {
    this.baseURL = config.baseURL;
    this.timeout = config.timeout;
    this.defaultHeaders = config.headers;
  }

  private async request<T>(
    url: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = TokenManager.getToken();
    const headers = {
      ...this.defaultHeaders,
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const config: RequestInit = {
      ...options,
      headers,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseURL}${url}`, {
        ...config,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const result = await response.json();

      // Token过期处理
      if (result.code === 401 && result.message.includes('过期')) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          // 重新发送请求
          return this.request(url, options);
        } else {
          // 刷新失败，跳转登录
          TokenManager.clearAll();
          window.location.href = '/login';
          throw new Error('登录已过期，请重新登录');
        }
      }

      if (result.code !== 200) {
        throw result as ApiError;
      }

      return result;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('请求超时');
      }
      throw error;
    }
  }

  private async refreshToken(): Promise<boolean> {
    const refreshToken = TokenManager.getRefreshToken();
    if (!refreshToken) {
      return false;
    }

    try {
      const response = await fetch(`${this.baseURL}/auth/refresh-token`, {
        method: 'POST',
        headers: this.defaultHeaders,
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      const result = await response.json();

      if (result.code === 200) {
        TokenManager.setTokens(result.data.token, result.data.refresh_token);
        return true;
      }

      return false;
    } catch {
      return false;
    }
  }

  async get<T>(url: string, params?: Record<string, any>): Promise<ApiResponse<T>> {
    const queryString = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request<T>(`${url}${queryString}`, { method: 'GET' });
  }

  async post<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    return this.request<T>(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(url: string): Promise<ApiResponse<T>> {
    return this.request<T>(url, { method: 'DELETE' });
  }
}

// 创建HTTP客户端实例
const httpClient = new HttpClient(API_CONFIG);

// 认证相关接口
export const authApi = {
  // 用户注册
  register: (data: {
    phone: string;
    password: string;
    name: string;
    verify_code: string;
  }) => {
    return httpClient.post<{
      user: any;
      token: string;
      refresh_token: string;
    }>('/auth/register', data);
  },

  // 用户登录
  login: (data: { account: string; password: string }) => {
    return httpClient.post<{
      user: any;
      token: string;
      refresh_token: string;
    }>('/auth/login', data);
  },

  // 发送验证码
  sendCode: (data: { phone: string; type: 'register' | 'reset_password' | 'login' }) => {
    return httpClient.post<{ expire_time: number }>('/auth/send-code', data);
  },

  // 验证验证码
  verifyCode: (data: { phone: string; verify_code: string; type: 'register' | 'reset_password' | 'login' }) => {
    return httpClient.post<{ is_valid: boolean }>('/auth/verify-code', data);
  },

  // 重置密码
  resetPassword: (data: {
    phone: string;
    verify_code: string;
    new_password: string;
  }) => {
    return httpClient.post('/auth/reset-password', data);
  },

  // 刷新Token
  refreshToken: (data: { refresh_token: string }) => {
    return httpClient.post<{
      token: string;
      refresh_token: string;
    }>('/auth/refresh-token', data);
  },

  // 用户登出
  logout: () => {
    return httpClient.post('/auth/logout');
  },
};

// 直播间相关接口
export const roomApi = {
  // 获取直播间列表
  getRoomList: (params?: {
    page?: number;
    limit?: number;
    platform?: 'wechat' | 'douyin' | 'kuaishou' | 'taobao';
    status?: 'live' | 'offline' | 'connecting' | 'error';
  }) => {
    return httpClient.get<PaginationResponse<any>>('/rooms', params);
  },

  // 创建直播间
  createRoom: (data: {
    name: string;
    platform: 'wechat' | 'douyin' | 'kuaishou' | 'taobao';
    description?: string;
    avatar?: string;
  }) => {
    return httpClient.post<any>('/rooms', data);
  },

  // 获取直播间详情
  getRoomDetail: (id: string) => {
    return httpClient.get<any>(`/rooms/${id}`);
  },

  // 更新直播间
  updateRoom: (id: string, data: {
    name?: string;
    description?: string;
    avatar?: string;
  }) => {
    return httpClient.put<any>(`/rooms/${id}`, data);
  },

  // 删除直播间
  deleteRoom: (id: string) => {
    return httpClient.delete(`/rooms/${id}`);
  },

  // 获取直播间统计
  getRoomStatistics: (id: string, params?: {
    start_date?: string;
    end_date?: string;
  }) => {
    return httpClient.get<any>(`/rooms/${id}/statistics`, params);
  },
};

// 监控相关接口
export const monitorApi = {
  // 开始监控
  startMonitoring: (data: {
    room_id: string;
    config?: {
      enable_violation_detection?: boolean;
      enable_script_analysis?: boolean;
      alert_level?: 'low' | 'medium' | 'high';
    };
  }) => {
    return httpClient.post<{
      session_id: string;
      room_id: string;
      start_time: string;
      config: any;
    }>('/monitoring/start', data);
  },

  // 停止监控
  stopMonitoring: (data: { room_id: string; session_id: string }) => {
    return httpClient.post<{
      session_id: string;
      room_id: string;
      end_time: string;
      duration: number;
      summary: any;
    }>('/monitoring/stop', data);
  },

  // 获取话术记录
  getScripts: (params: {
    room_id: string;
    session_id?: string;
    start_time?: string;
    end_time?: string;
    is_violation?: boolean;
    page?: number;
    limit?: number;
  }) => {
    return httpClient.get<PaginationResponse<any>>('/monitoring/scripts', params);
  },

  // 获取违规记录
  getViolations: (params: {
    room_id: string;
    session_id?: string;
    level?: 'low' | 'medium' | 'high';
    start_time?: string;
    end_time?: string;
    page?: number;
    limit?: number;
  }) => {
    return httpClient.get<{
      list: any[];
      summary: {
        total: number;
        high: number;
        medium: number;
        low: number;
      };
      pagination: any;
    }>('/monitoring/violations', params);
  },
};

// 分析相关接口
export const analysisApi = {
  // 获取分析报告
  getReports: (params: {
    room_id: string;
    type: 'daily' | 'weekly' | 'monthly' | 'custom';
    start_date: string;
    end_date?: string;
  }) => {
    return httpClient.get<any>('/analysis/reports', params);
  },

  // 生成分析报告
  generateReport: (data: {
    room_id: string;
    type: 'daily' | 'weekly' | 'monthly' | 'custom';
    start_date: string;
    end_date?: string;
  }) => {
    return httpClient.post<{
      report_id: string;
      room_id: string;
      type: string;
      status: string;
      estimated_time: number;
    }>('/analysis/generate', data);
  },

  // 获取AI建议
  getSuggestions: (params?: {
    room_id?: string;
    type?: 'realtime' | 'diagnostic' | 'optimization';
    priority?: 'low' | 'medium' | 'high';
    status?: 'active' | 'applied' | 'dismissed';
    page?: number;
    limit?: number;
  }) => {
    return httpClient.get<PaginationResponse<any>>('/analysis/suggestions', params);
  },

  // 生成AI建议
  generateSuggestions: (data: {
    room_id?: string;
    type: 'realtime' | 'diagnostic' | 'optimization';
    context?: {
      current_script?: string;
      recent_violations?: string[];
    };
  }) => {
    return httpClient.post<{ suggestions: any[] }>('/analysis/suggestions', data);
  },

  // 获取统计数据
  getStatistics: (params: {
    room_id?: string;
    start_date: string;
    end_date: string;
    granularity?: 'hour' | 'day' | 'week';
  }) => {
    return httpClient.get<{
      overview: any;
      trends: any[];
      platform_stats: any[];
    }>('/analysis/statistics', params);
  },
};

// AI工具相关接口
export const toolApi = {
  // 获取工具列表
  getTools: (params?: {
    category?: 'monitoring' | 'content' | 'analysis' | 'automation';
    status?: 'active' | 'inactive' | 'maintenance';
  }) => {
    return httpClient.get<{ tools: any[] }>('/tools', params);
  },

  // 使用AI工具
  executeTool: (toolId: string, data: {
    room_id?: string;
    input: any;
    config?: any;
  }) => {
    return httpClient.post<{
      task_id: string;
      tool_id: string;
      status: string;
      result: any;
      usage: {
        tokens: number;
        execution_time: number;
        cost: number;
      };
    }>(`/tools/${toolId}/execute`, data);
  },

  // 获取工具使用记录
  getUsageRecords: (params?: {
    tool_id?: string;
    start_date?: string;
    end_date?: string;
    status?: 'success' | 'failed' | 'timeout';
    page?: number;
    limit?: number;
  }) => {
    return httpClient.get<{
      records: any[];
      summary: {
        total_usage: number;
        total_tokens: number;
        total_cost: number;
        success_rate: number;
      };
      pagination: any;
    }>('/tools/usage', params);
  },
};

// 用户问题相关接口
export const questionApi = {
  // 提交问题
  submitQuestion: (data: {
    room_id?: string;
    question: string;
    category: 'conversion' | 'traffic' | 'content' | 'technical' | 'other';
    priority?: 'low' | 'medium' | 'high';
  }) => {
    return httpClient.post<{
      id: string;
      status: string;
      estimated_time: number;
    }>('/questions', data);
  },

  // 获取问题列表
  getQuestions: (params?: {
    room_id?: string;
    category?: 'conversion' | 'traffic' | 'content' | 'technical' | 'other';
    status?: 'pending' | 'analyzing' | 'resolved';
    priority?: 'low' | 'medium' | 'high';
    page?: number;
    limit?: number;
  }) => {
    return httpClient.get<PaginationResponse<any>>('/questions', params);
  },

  // 获取问题详情
  getQuestionDetail: (id: string) => {
    return httpClient.get<any>(`/questions/${id}`);
  },
};

// 用户管理相关接口
export const userApi = {
  // 获取用户信息
  getProfile: () => {
    return httpClient.get<{
      id: string;
      name: string;
      phone: string;
      email: string;
      avatar: string;
      plan: string;
      plan_expiry: string;
      status: string;
      usage: {
        rooms: number;
        max_rooms: number;
        tokens: number;
        max_tokens: number;
      };
      created_at: string;
      last_login_at: string;
    }>('/user/profile');
  },

  // 更新用户信息
  updateProfile: (data: {
    name?: string;
    email?: string;
    avatar?: string;
  }) => {
    return httpClient.put<any>('/user/profile', data);
  },

  // 修改密码
  changePassword: (data: {
    old_password: string;
    new_password: string;
  }) => {
    return httpClient.put('/user/password', data);
  },
};

// WebSocket连接类
export class WebSocketClient {
  private ws: WebSocket | null = null;
  private roomId: string;
  private token: string;
  private listeners: { [key: string]: Function[] } = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;

  constructor(roomId: string, token: string) {
    this.roomId = roomId;
    this.token = token;
  }

  connect(): void {
    const wsUrl = `ws://localhost:8000/ws/monitoring?token=${this.token}&room_id=${this.roomId}`;
    
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('WebSocket连接已建立');
      this.reconnectAttempts = 0;
      this.emit('connected');
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleMessage(data);
      } catch (error) {
        console.error('解析WebSocket消息失败:', error);
      }
    };

    this.ws.onclose = (event) => {
      console.log('WebSocket连接已关闭:', event.code, event.reason);
      this.emit('disconnected', event);
      
      // 自动重连
      if (this.reconnectAttempts < this.maxReconnectAttempts) {
        setTimeout(() => {
          this.reconnectAttempts++;
          console.log(`尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          this.connect();
        }, this.reconnectInterval);
      }
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket错误:', error);
      this.emit('error', error);
    };
  }

  private handleMessage(data: any): void {
    const { type, data: messageData } = data;
    
    switch (type) {
      case 'script':
        this.emit('script', messageData);
        break;
      case 'violation':
        this.emit('violation', messageData);
        break;
      case 'status':
        this.emit('status', messageData);
        break;
      default:
        console.log('未知消息类型:', type);
    }
  }

  on(event: string, callback: Function): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Function): void {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  private emit(event: string, data?: any): void {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// 错误处理工具
export class ErrorHandler {
  static handle(error: any, context = ''): void {
    console.error(`${context}错误:`, error);
    
    if (error.code) {
      // 优先显示后端返回的message，如果没有则使用默认提示
      const backendMessage = error.message;
      
      switch (error.code) {
        case 400:
          this.showValidationError(error);
          break;
        case 401:
          this.handleUnauthorized(backendMessage);
          break;
        case 403:
          this.showMessage(backendMessage || '权限不足，请联系管理员');
          break;
        case 404:
          this.showMessage(backendMessage || '请求的资源不存在');
          break;
        case 429:
          this.showMessage(backendMessage || '请求过于频繁，请稍后再试');
          break;
        case 500:
          this.showMessage(backendMessage || '服务器内部错误，请稍后再试');
          break;
        default:
          this.showMessage(backendMessage || '未知错误');
      }
    } else {
      this.showMessage(error.message || '网络连接失败，请检查网络设置');
    }
  }

  private static showValidationError(error: ApiError): void {
    if (error.error && error.error.details) {
      const messages = error.error.details.map(detail => detail.message);
      this.showMessage(messages.join('\n'));
    } else {
      this.showMessage(error.message);
    }
  }

  private static handleUnauthorized(message?: string): void {
    TokenManager.clearAll();
    window.location.href = '/login';
    this.showMessage(message || '登录已过期，请重新登录');
  }

  private static showMessage(message: string): void {
    // 这里可以集成具体的消息提示组件
    alert(message);
  }
}

// 导出Token管理器
export { TokenManager };

// 导出类型
export type { ApiResponse, PaginationResponse, ApiError };