import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Play, 
  Pause, 
  Settings, 
  AlertTriangle, 
  Users, 
  DollarSign,
  MessageSquare,
  Trash2,
  Edit,
  Eye,
  Loader2
} from 'lucide-react';
import type { LiveRoom, UserQuestion } from '../types';
import { SingleRoomView } from './SingleRoomView';
import { roomApi, questionApi, ErrorHandler } from '../api';

interface MultiRoomManagerProps {
  onQuestionSubmit: (question: UserQuestion) => void;
}

export const MultiRoomManager: React.FC<MultiRoomManagerProps> = ({ onQuestionSubmit }) => {
  const [rooms, setRooms] = useState<LiveRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<LiveRoom | null>(null);
  const [viewingRoom, setViewingRoom] = useState<LiveRoom | null>(null);

  // 获取直播间列表
  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await roomApi.getRoomList();
      
      // 转换API数据为组件需要的格式
      const transformedRooms: LiveRoom[] = response.data.list.map((room: any) => ({
        id: room.id,
        name: room.name,
        platform: room.platform,
        status: room.status,
        viewers: room.current_viewers || 0,
        revenue: room.current_revenue || 0,
        violations: room.violation_count || 0,
        lastUpdate: new Date(room.updated_at),
        description: room.description || ''
      }));
      
      setRooms(transformedRooms);
    } catch (error) {
      ErrorHandler.handle(error, '获取直播间列表');
    } finally {
      setLoading(false);
    }
  };

// 添加直播间对话框组件
interface AddRoomModalProps {
  onSubmit: (roomData: {
    name: string;
    platform: 'wechat' | 'douyin' | 'kuaishou' | 'taobao';
    description?: string;
    avatar?: string;
  }) => void;
  onClose: () => void;
}

const AddRoomModal: React.FC<AddRoomModalProps> = ({ onSubmit, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    platform: 'douyin' as 'wechat' | 'douyin' | 'kuaishou' | 'taobao',
    description: '',
    avatar: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: formData.name.trim(),
        platform: formData.platform,
        description: formData.description.trim() || undefined,
        avatar: formData.avatar.trim() || undefined
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">添加直播间</h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              直播间名称 *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入直播间名称"
              required
              maxLength={100}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              直播平台 *
            </label>
            <select
              name="platform"
              value={formData.platform}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="wechat">微信视频号</option>
              <option value="douyin">抖音</option>
              <option value="kuaishou">快手</option>
              <option value="taobao">淘宝直播</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              直播间描述
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
              placeholder="请输入直播间描述（可选）"
              maxLength={500}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              头像URL
            </label>
            <input
              type="url"
              name="avatar"
              value={formData.avatar}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入头像URL（可选）"
            />
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !formData.name.trim()}
              className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin mr-2" />
                  创建中...
                </>
              ) : (
                '创建'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

  // 初始化时获取数据
  useEffect(() => {
    fetchRooms();
  }, []);

  // 定时刷新数据
  useEffect(() => {
    const interval = setInterval(() => {
      fetchRooms();
    }, 30000); // 每30秒刷新一次

    return () => clearInterval(interval);
  }, []);

  const getPlatformName = (platform: string) => {
    switch (platform) {
      case 'wechat':
        return '视频号';
      case 'douyin':
        return '抖音';
      case 'kuaishou':
        return '快手';
      case 'taobao':
        return '淘宝';
      default:
        return '未知平台';
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'wechat':
        return 'bg-green-500';
      case 'douyin':
        return 'bg-black';
      case 'kuaishou':
        return 'bg-orange-500';
      case 'taobao':
        return 'bg-orange-600';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'live':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'offline':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'connecting':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'live':
        return '直播中';
      case 'offline':
        return '已下播';
      case 'connecting':
        return '连接中';
      case 'error':
        return '连接错误';
      default:
        return '未知状态';
    }
  };

  const toggleRoomStatus = async (roomId: string) => {
    // 这里可以添加开始/停止监控的逻辑
    // 暂时保持原有的本地状态更新，实际应用中应该调用监控API
    setRooms(prev => prev.map(room => {
      if (room.id === roomId) {
        const newStatus = room.status === 'live' ? 'offline' : 'live';
        return {
          ...room,
          status: newStatus,
          lastUpdate: new Date(),
          viewers: newStatus === 'live' ? Math.floor(Math.random() * 1000) + 500 : 0
        };
      }
      return room;
    }));
  };

  // 删除直播间
  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm('确定要删除这个直播间吗？')) {
      return;
    }

    try {
      await roomApi.deleteRoom(roomId);
      setRooms(prev => prev.filter(room => room.id !== roomId));
    } catch (error) {
      ErrorHandler.handle(error, '删除直播间');
    }
  };

  const handleSubmitQuestion = async (roomId: string, question: string, category: string, priority: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;

    try {
      const response = await questionApi.submitQuestion({
        room_id: roomId,
        question,
        category: category as any,
        priority: priority as any
      });

      const userQuestion: UserQuestion = {
        id: response.data.id,
        roomId,
        roomName: room.name,
        question,
        category: category as any,
        priority: priority as any,
        timestamp: new Date(),
        status: 'pending'
      };

      onQuestionSubmit(userQuestion);
      setShowQuestionModal(false);
      setSelectedRoom(null);
    } catch (error) {
      ErrorHandler.handle(error, '提交问题');
    }
  };

  // 如果正在查看单个直播间，显示单个直播间视图
  if (viewingRoom) {
    return (
      <SingleRoomView 
        room={viewingRoom} 
        onBack={() => setViewingRoom(null)} 
      />
    );
  }
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">多直播间管理</h2>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchRooms}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <span>🔄</span>}
            <span>刷新</span>
          </button>
          <button
            onClick={() => setShowAddRoom(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            <Plus size={16} />
            <span>添加直播间</span>
          </button>
        </div>
      </div>

      {/* 直播间列表 */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={32} className="animate-spin text-blue-500" />
          <span className="ml-2 text-gray-600">加载中...</span>
        </div>
      ) : rooms.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Users size={48} className="mx-auto mb-2" />
            <p>暂无直播间</p>
          </div>
          <button
            onClick={() => setShowAddRoom(true)}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
          >
            创建第一个直播间
          </button>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {rooms.map((room) => (
          <div
            key={room.id}
            className="bg-white/60 rounded-2xl p-6 border border-gray-200/50 hover:shadow-lg transition-all duration-300"
          >
            {/* 房间头部信息 */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start space-x-3">
                <div className={`w-10 h-10 ${getPlatformColor(room.platform)} rounded-lg flex items-center justify-center`}>
                  <span className="text-white text-sm font-bold">
                    {getPlatformName(room.platform)[0]}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{room.name}</h3>
                  <p className="text-sm text-gray-500">{getPlatformName(room.platform)}</p>
                  {room.description && (
                    <p className="text-xs text-gray-400 mt-1">{room.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(room.status)}`}>
                  {getStatusText(room.status)}
                </span>
              </div>
            </div>

            {/* 数据统计 */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <Users size={16} className="text-blue-500 mr-1" />
                  <span className="text-sm text-blue-600 font-medium">{room.viewers}</span>
                </div>
                <div className="text-xs text-gray-500">观看人数</div>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <DollarSign size={16} className="text-green-500 mr-1" />
                  <span className="text-sm text-green-600 font-medium">¥{room.revenue}</span>
                </div>
                <div className="text-xs text-gray-500">收益</div>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center mb-1">
                  <AlertTriangle size={16} className="text-red-500 mr-1" />
                  <span className="text-sm text-red-600 font-medium">{room.violations}</span>
                </div>
                <div className="text-xs text-gray-500">违规</div>
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleRoomStatus(room.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1 ${
                    room.status === 'live'
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                >
                  {room.status === 'live' ? <Pause size={14} /> : <Play size={14} />}
                  <span>{room.status === 'live' ? '停止' : '开始'}</span>
                </button>

                <button 
                  onClick={() => {
                    setSelectedRoom(room);
                    setShowQuestionModal(true);
                  }}
                  className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
                >
                  <MessageSquare size={14} />
                  <span>提问</span>
                </button>

                <button 
                  onClick={() => setViewingRoom(room)}
                  className="px-3 py-1.5 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center space-x-1"
                >
                  <Eye size={14} />
                  <span>查看</span>
                </button>
              </div>

              <div className="flex items-center space-x-2">
                <button className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors">
                  <Edit size={14} />
                </button>
                <button className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors">
                  <Settings size={14} />
                </button>
                <button 
                  onClick={() => handleDeleteRoom(room.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <div className="text-xs text-gray-400 mt-3">
              最后更新：{room.lastUpdate.toLocaleTimeString()}
            </div>
          </div>
          ))}
        </div>
      )}

      {/* 添加直播间对话框 */}
      {showAddRoom && (
        <AddRoomModal
          onSubmit={async (roomData) => {
            try {
              await roomApi.createRoom(roomData);
              setShowAddRoom(false);
              fetchRooms(); // 刷新列表
            } catch (error) {
              ErrorHandler.handle(error, '创建直播间');
            }
          }}
          onClose={() => setShowAddRoom(false)}
        />
      )}

      {/* 提问对话框 */}
      {showQuestionModal && selectedRoom && (
        <QuestionModal
          room={selectedRoom}
          onSubmit={handleSubmitQuestion}
          onClose={() => {
            setShowQuestionModal(false);
            setSelectedRoom(null);
          }}
        />
      )}
    </div>
  );
};

// 提问对话框组件
interface QuestionModalProps {
  room: LiveRoom;
  onSubmit: (roomId: string, question: string, category: string, priority: string) => void;
  onClose: () => void;
}

const QuestionModal: React.FC<QuestionModalProps> = ({ room, onSubmit, onClose }) => {
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState('conversion');
  const [priority, setPriority] = useState('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      onSubmit(room.id, question.trim(), category, priority);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">提交问题</h3>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">针对直播间：</p>
          <p className="font-medium text-gray-900">{room.name}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              问题描述
            </label>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
              placeholder="请描述您遇到的问题..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              问题类别
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="conversion">转化相关</option>
              <option value="traffic">流量相关</option>
              <option value="content">内容相关</option>
              <option value="technical">技术相关</option>
              <option value="other">其他</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              优先级
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="low">低</option>
              <option value="medium">中</option>
              <option value="high">高</option>
            </select>
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              提交
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};