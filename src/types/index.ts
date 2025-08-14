// 用户类型
export interface User {
  id: string;
  name: string;
  avatar: string;
  account: string;
}

// 直播间类型
export interface LiveRoom {
  id: string;
  name: string;
  platform: 'wechat' | 'douyin' | 'kuaishou' | 'taobao';
  status: 'live' | 'offline' | 'connecting' | 'error';
  viewers: number;
  revenue: number;
  violations: number;
  lastUpdate: Date;
  avatar?: string;
  description?: string;
}

// 用户问题类型
export interface UserQuestion {
  id: string;
  roomId: string;
  roomName: string;
  question: string;
  category: 'conversion' | 'traffic' | 'content' | 'technical' | 'other';
  priority: 'high' | 'medium' | 'low';
  timestamp: Date;
  status: 'pending' | 'analyzing' | 'resolved';
  aiResponse?: string;
}

// AI建议类型
export interface AISuggestion {
  id: string;
  type: 'realtime' | 'diagnostic' | 'optimization';
  title: string;
  content: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  timestamp: Date;
  relatedQuestion?: string;
  actionable: boolean;
}

// 话术监控数据
export interface ScriptData {
  id: string;
  text: string;
  confidence: number;
  timestamp: Date;
  isViolation?: boolean;
  violationLevel?: 'high' | 'medium' | 'low';
}

// AI工具
export interface AITool {
  id: string;
  name: string;
  description: string;
  icon: string;
  status: 'active' | 'inactive' | 'premium';
  category: 'monitoring' | 'content' | 'analysis';
}