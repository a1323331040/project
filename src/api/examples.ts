// 海豚智投AI - API使用示例
// 展示如何在React组件中使用API接口

import { useState, useEffect } from 'react';
import {
  authApi,
  roomApi,
  monitorApi,
  analysisApi,
  toolApi,
  questionApi,
  userApi,
  TokenManager,
  WebSocketClient,
  ErrorHandler,
  type ApiResponse,
  type PaginationResponse
} from './index';

// 1. 认证相关示例
export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  // 用户登录
  const login = async (credentials: { account: string; password: string }) => {
    setLoading(true);
    try {
      const response = await authApi.login(credentials);
      
      // 保存认证信息
      TokenManager.setTokens(response.data.token, response.data.refresh_token);
      TokenManager.setUser(response.data.user);
      setUser(response.data.user);
      
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '登录');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 用户注册
  const register = async (userData: {
    phone: string;
    password: string;
    name: string;
    verify_code: string;
  }) => {
    setLoading(true);
    try {
      const response = await authApi.register(userData);
      
      // 保存认证信息
      TokenManager.setTokens(response.data.token, response.data.refresh_token);
      TokenManager.setUser(response.data.user);
      setUser(response.data.user);
      
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '注册');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 发送验证码
  const sendVerifyCode = async (phone: string, type: 'register' | 'reset_password' | 'login') => {
    setLoading(true);
    try {
      const response = await authApi.sendCode({ phone, type });
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '发送验证码');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 用户登出
  const logout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('登出请求失败:', error);
    } finally {
      TokenManager.clearAll();
      setUser(null);
      window.location.href = '/login';
    }
  };

  // 检查登录状态
  useEffect(() => {
    const savedUser = TokenManager.getUser();
    if (savedUser && TokenManager.isLoggedIn()) {
      setUser(savedUser);
    }
  }, []);

  return {
    user,
    loading,
    login,
    register,
    sendVerifyCode,
    logout,
    isLoggedIn: TokenManager.isLoggedIn(),
  };
};

// 2. 直播间管理示例
export const useRooms = () => {
  const [rooms, setRooms] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>({});
  const [loading, setLoading] = useState(false);

  // 获取直播间列表
  const fetchRooms = async (params?: {
    page?: number;
    limit?: number;
    platform?: string;
    status?: string;
  }) => {
    setLoading(true);
    try {
      const response = await roomApi.getRoomList(params);
      setRooms(response.data.list);
      setPagination(response.data.pagination);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取直播间列表');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 创建直播间
  const createRoom = async (roomData: {
    name: string;
    platform: 'wechat' | 'douyin' | 'kuaishou' | 'taobao';
    description?: string;
    avatar?: string;
  }) => {
    setLoading(true);
    try {
      const response = await roomApi.createRoom(roomData);
      // 刷新列表
      await fetchRooms();
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '创建直播间');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 删除直播间
  const deleteRoom = async (roomId: string) => {
    setLoading(true);
    try {
      await roomApi.deleteRoom(roomId);
      // 刷新列表
      await fetchRooms();
    } catch (error) {
      ErrorHandler.handle(error, '删除直播间');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    rooms,
    pagination,
    loading,
    fetchRooms,
    createRoom,
    deleteRoom,
  };
};

// 3. 监控功能示例
export const useMonitoring = (roomId: string) => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [scripts, setScripts] = useState<any[]>([]);
  const [violations, setViolations] = useState<any[]>([]);
  const [wsClient, setWsClient] = useState<WebSocketClient | null>(null);

  // 开始监控
  const startMonitoring = async (config?: {
    enable_violation_detection?: boolean;
    enable_script_analysis?: boolean;
    alert_level?: 'low' | 'medium' | 'high';
  }) => {
    try {
      const response = await monitorApi.startMonitoring({
        room_id: roomId,
        config,
      });
      
      setIsMonitoring(true);
      setSessionId(response.data.session_id);
      
      // 建立WebSocket连接
      const token = TokenManager.getToken();
      if (token) {
        const ws = new WebSocketClient(roomId, token);
        
        // 监听实时数据
        ws.on('script', (script: any) => {
          setScripts(prev => [script, ...prev.slice(0, 19)]); // 保持最新20条
        });
        
        ws.on('violation', (violation: any) => {
          setViolations(prev => [violation, ...prev]);
          
          // 高风险违规全屏警告
          if (violation.level === 'high') {
            showFullScreenWarning(violation);
          }
        });
        
        ws.connect();
        setWsClient(ws);
      }
      
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '开始监控');
      throw error;
    }
  };

  // 停止监控
  const stopMonitoring = async () => {
    if (!sessionId) return;
    
    try {
      const response = await monitorApi.stopMonitoring({
        room_id: roomId,
        session_id: sessionId,
      });
      
      setIsMonitoring(false);
      setSessionId(null);
      
      // 断开WebSocket连接
      if (wsClient) {
        wsClient.disconnect();
        setWsClient(null);
      }
      
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '停止监控');
      throw error;
    }
  };

  // 获取话术记录
  const fetchScripts = async (params?: {
    session_id?: string;
    start_time?: string;
    end_time?: string;
    is_violation?: boolean;
    page?: number;
    limit?: number;
  }) => {
    try {
      const response = await monitorApi.getScripts({
        room_id: roomId,
        ...params,
      });
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取话术记录');
      throw error;
    }
  };

  // 获取违规记录
  const fetchViolations = async (params?: {
    session_id?: string;
    level?: 'low' | 'medium' | 'high';
    start_time?: string;
    end_time?: string;
    page?: number;
    limit?: number;
  }) => {
    try {
      const response = await monitorApi.getViolations({
        room_id: roomId,
        ...params,
      });
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取违规记录');
      throw error;
    }
  };

  // 全屏警告显示
  const showFullScreenWarning = (violation: any) => {
    // 创建全屏警告元素
    const warningDiv = document.createElement('div');
    warningDiv.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(255, 0, 0, 0.9);
      color: white;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      z-index: 9999;
      font-size: 24px;
      text-align: center;
    `;
    
    warningDiv.innerHTML = `
      <h1 style="font-size: 48px; margin-bottom: 20px;">⚠️ 高风险违规警告</h1>
      <p style="margin-bottom: 10px;">违规内容：${violation.original_text}</p>
      <p style="margin-bottom: 20px;">建议：${violation.suggestion}</p>
      <button onclick="this.parentElement.remove()" style="
        padding: 10px 20px;
        font-size: 18px;
        background: white;
        color: red;
        border: none;
        border-radius: 5px;
        cursor: pointer;
      ">我知道了</button>
    `;
    
    document.body.appendChild(warningDiv);
    
    // 3秒后自动关闭
    setTimeout(() => {
      if (warningDiv.parentElement) {
        warningDiv.remove();
      }
    }, 3000);
  };

  // 清理WebSocket连接
  useEffect(() => {
    return () => {
      if (wsClient) {
        wsClient.disconnect();
      }
    };
  }, [wsClient]);

  return {
    isMonitoring,
    sessionId,
    scripts,
    violations,
    startMonitoring,
    stopMonitoring,
    fetchScripts,
    fetchViolations,
  };
};

// 4. AI分析示例
export const useAnalysis = () => {
  const [loading, setLoading] = useState(false);

  // 生成分析报告
  const generateReport = async (data: {
    room_id: string;
    type: 'daily' | 'weekly' | 'monthly' | 'custom';
    start_date: string;
    end_date?: string;
  }) => {
    setLoading(true);
    try {
      const response = await analysisApi.generateReport(data);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '生成分析报告');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 获取AI建议
  const getSuggestions = async (params?: {
    room_id?: string;
    type?: 'realtime' | 'diagnostic' | 'optimization';
    priority?: 'low' | 'medium' | 'high';
    status?: 'active' | 'applied' | 'dismissed';
    page?: number;
    limit?: number;
  }) => {
    setLoading(true);
    try {
      const response = await analysisApi.getSuggestions(params);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取AI建议');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 获取统计数据
  const getStatistics = async (params: {
    room_id?: string;
    start_date: string;
    end_date: string;
    granularity?: 'hour' | 'day' | 'week';
  }) => {
    setLoading(true);
    try {
      const response = await analysisApi.getStatistics(params);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取统计数据');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    generateReport,
    getSuggestions,
    getStatistics,
  };
};

// 5. AI工具使用示例
export const useAITools = () => {
  const [loading, setLoading] = useState(false);
  const [tools, setTools] = useState<any[]>([]);

  // 获取工具列表
  const fetchTools = async (params?: {
    category?: 'monitoring' | 'content' | 'analysis' | 'automation';
    status?: 'active' | 'inactive' | 'maintenance';
  }) => {
    setLoading(true);
    try {
      const response = await toolApi.getTools(params);
      setTools(response.data.tools);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取工具列表');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 使用AI工具
  const executeTool = async (toolId: string, data: {
    room_id?: string;
    input: any;
    config?: any;
  }) => {
    setLoading(true);
    try {
      const response = await toolApi.executeTool(toolId, data);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '使用AI工具');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // AI文案生成示例
  const generateCopywriting = async (params: {
    room_id?: string;
    product: string;
    style: string;
    length: string;
  }) => {
    return executeTool('tool_copywriting', {
      room_id: params.room_id,
      input: {
        product: params.product,
        style: params.style,
        length: params.length,
      },
      config: {
        temperature: 0.7,
        max_tokens: 200,
      },
    });
  };

  return {
    loading,
    tools,
    fetchTools,
    executeTool,
    generateCopywriting,
  };
};

// 6. 用户问题提交示例
export const useQuestions = () => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);

  // 提交问题
  const submitQuestion = async (data: {
    room_id?: string;
    question: string;
    category: 'conversion' | 'traffic' | 'content' | 'technical' | 'other';
    priority?: 'low' | 'medium' | 'high';
  }) => {
    setLoading(true);
    try {
      const response = await questionApi.submitQuestion(data);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '提交问题');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 获取问题列表
  const fetchQuestions = async (params?: {
    room_id?: string;
    category?: string;
    status?: string;
    priority?: string;
    page?: number;
    limit?: number;
  }) => {
    setLoading(true);
    try {
      const response = await questionApi.getQuestions(params);
      setQuestions(response.data.list);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取问题列表');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    questions,
    submitQuestion,
    fetchQuestions,
  };
};

// 7. 用户资料管理示例
export const useUserProfile = () => {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  // 获取用户资料
  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await userApi.getProfile();
      setProfile(response.data);
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '获取用户资料');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 更新用户资料
  const updateProfile = async (data: {
    name?: string;
    email?: string;
    avatar?: string;
  }) => {
    setLoading(true);
    try {
      const response = await userApi.updateProfile(data);
      // 更新本地状态
      setProfile(prev => ({ ...prev, ...response.data }));
      return response.data;
    } catch (error) {
      ErrorHandler.handle(error, '更新用户资料');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 修改密码
  const changePassword = async (data: {
    old_password: string;
    new_password: string;
  }) => {
    setLoading(true);
    try {
      await userApi.changePassword(data);
      alert('密码修改成功');
    } catch (error) {
      ErrorHandler.handle(error, '修改密码');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 初始化时获取用户资料
  useEffect(() => {
    if (TokenManager.isLoggedIn()) {
      fetchProfile();
    }
  }, []);

  return {
    loading,
    profile,
    fetchProfile,
    updateProfile,
    changePassword,
  };
};

// 8. 综合使用示例 - React组件
export const ExampleComponent = () => {
  const { user, login, logout } = useAuth();
  const { rooms, fetchRooms, createRoom } = useRooms();
  const { startMonitoring, stopMonitoring, isMonitoring } = useMonitoring('room_123');
  const { generateReport } = useAnalysis();

  useEffect(() => {
    if (user) {
      // 用户登录后获取直播间列表
      fetchRooms();
    }
  }, [user]);

  const handleLogin = async () => {
    try {
      await login({
        account: '13800138000',
        password: '123456',
      });
      console.log('登录成功');
    } catch (error) {
      console.error('登录失败:', error);
    }
  };

  const handleCreateRoom = async () => {
    try {
      await createRoom({
        name: '测试直播间',
        platform: 'douyin',
        description: '这是一个测试直播间',
      });
      console.log('直播间创建成功');
    } catch (error) {
      console.error('创建失败:', error);
    }
  };

  const handleStartMonitoring = async () => {
    try {
      await startMonitoring({
        enable_violation_detection: true,
        enable_script_analysis: true,
        alert_level: 'medium',
      });
      console.log('监控已开始');
    } catch (error) {
      console.error('开始监控失败:', error);
    }
  };

  return (
    <div>
      <h1>海豚智投AI - API使用示例</h1>
      
      {!user ? (
        <button onClick={handleLogin}>登录</button>
      ) : (
        <div>
          <p>欢迎，{user.name}！</p>
          <button onClick={logout}>登出</button>
          
          <div>
            <h2>直播间管理</h2>
            <button onClick={handleCreateRoom}>创建直播间</button>
            <ul>
              {rooms.map(room => (
                <li key={room.id}>
                  {room.name} - {room.platform_name} - {room.status_name}
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h2>监控功能</h2>
            {!isMonitoring ? (
              <button onClick={handleStartMonitoring}>开始监控</button>
            ) : (
              <button onClick={stopMonitoring}>停止监控</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};