import React, { useState } from 'react';
import { 
  Eye, 
  Users, 
  Image, 
  ShoppingBag, 
  FileText, 
  BarChart3,
  RefreshCw,
  Video,
  Bot,
  Play,
  Pause,
  Settings,
  Filter,
  ChevronDown
} from 'lucide-react';
import type { AITool } from '../types';

interface LiveRoom {
  id: string;
  name: string;
  platform: string;
  status: string;
}

export const AIToolsPanel: React.FC = () => {
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [showRoomDropdown, setShowRoomDropdown] = useState(false);

  // 模拟直播间数据
  const rooms: LiveRoom[] = [
    { id: '1', name: '品牌旗舰店直播间', platform: 'wechat', status: 'live' },
    { id: '2', name: '美妆护肤专场', platform: 'douyin', status: 'live' },
    { id: '3', name: '服装搭配课堂', platform: 'kuaishou', status: 'offline' },
    { id: '4', name: '数码产品专区', platform: 'taobao', status: 'connecting' }
  ];

  // 模拟不同直播间的工具使用统计
  const getStatsForRoom = (roomId: string) => {
    if (roomId === 'all') {
      return {
        totalProcessing: 2847,
        accuracy: 98.7,
        responseTime: 156
      };
    }
    
    const roomStats: Record<string, any> = {
      '1': { totalProcessing: 1245, accuracy: 99.2, responseTime: 142 },
      '2': { totalProcessing: 856, accuracy: 98.5, responseTime: 168 },
      '3': { totalProcessing: 432, accuracy: 97.8, responseTime: 175 },
      '4': { totalProcessing: 314, accuracy: 98.9, responseTime: 139 }
    };
    
    return roomStats[roomId] || roomStats['1'];
  };

  const [tools, setTools] = useState<AITool[]>([
    {
      id: '1',
      name: 'AI监控直播间',
      description: '实时监控话术违规，智能识别风险内容',
      icon: 'Eye',
      status: 'active',
      category: 'monitoring'
    },
    {
      id: '2', 
      name: 'AI监控同行',
      description: '分析同行直播策略，获取行业洞察',
      icon: 'Users',
      status: 'active',
      category: 'analysis'
    },
    {
      id: '3',
      name: 'AI生图',
      description: '智能生成直播素材和产品图片',
      icon: 'Image',
      status: 'inactive',
      category: 'content'
    },
    {
      id: '4',
      name: 'AI选品',
      description: '基于数据分析推荐热门产品',
      icon: 'ShoppingBag',
      status: 'active',
      category: 'analysis'
    },
    {
      id: '5',
      name: 'AI文案',
      description: '自动生成营销文案和话术脚本',
      icon: 'FileText',
      status: 'active',
      category: 'content'
    },
    {
      id: '6',
      name: 'AI飞书',
      description: '自动化办公协作和数据同步',
      icon: 'BarChart3',
      status: 'premium',
      category: 'analysis'
    },
    {
      id: '7',
      name: 'AI脚本去重',
      description: '智能优化话术脚本，避免重复内容',
      icon: 'RefreshCw',
      status: 'active',
      category: 'content'
    },
    {
      id: '8',
      name: 'AI素材提取',
      description: '批量提取和处理视频素材',
      icon: 'Video',
      status: 'inactive',
      category: 'content'
    },
    {
      id: '9',
      name: 'AI数字人',
      description: '虚拟主播和数字人直播技术',
      icon: 'Bot',
      status: 'premium',
      category: 'monitoring'
    }
  ]);

  const getIcon = (iconName: string) => {
    const iconMap: { [key: string]: React.ComponentType<any> } = {
      Eye,
      Users,
      Image,
      ShoppingBag,
      FileText,
      BarChart3,
      RefreshCw,
      Video,
      Bot
    };
    return iconMap[iconName] || Eye;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'inactive':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'premium':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '运行中';
      case 'inactive':
        return '已停用';
      case 'premium':
        return '高级版';
      default:
        return '未知';
    }
  };

  const toggleToolStatus = (toolId: string) => {
    setTools(prev => prev.map(tool => {
      if (tool.id === toolId && tool.status !== 'premium') {
        return {
          ...tool,
          status: tool.status === 'active' ? 'inactive' : 'active'
        };
      }
      return tool;
    }));
  };

  const categoryTitles = {
    monitoring: '监控工具',
    analysis: '分析工具',
    content: '内容工具'
  };

  const getSelectedRoomName = () => {
    if (selectedRoom === 'all') return '全部直播间';
    const room = rooms.find(r => r.id === selectedRoom);
    return room ? room.name : '全部直播间';
  };

  const groupedTools = tools.reduce((acc, tool) => {
    if (!acc[tool.category]) {
      acc[tool.category] = [];
    }
    acc[tool.category].push(tool);
    return acc;
  }, {} as Record<string, AITool[]>);

  const currentStats = getStatsForRoom(selectedRoom);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">AI工具矩阵</h2>
        <div className="flex items-center space-x-4">
          {/* 直播间筛选器 */}
          <div className="relative">
            <button
              onClick={() => setShowRoomDropdown(!showRoomDropdown)}
              className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter size={16} className="text-gray-500" />
              <span className="text-sm text-gray-700">{getSelectedRoomName()}</span>
              <ChevronDown size={16} className={`text-gray-500 transition-transform ${showRoomDropdown ? 'rotate-180' : ''}`} />
            </button>
            
            {showRoomDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <div className="p-2">
                  <button
                    onClick={() => {
                      setSelectedRoom('all');
                      setShowRoomDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                      selectedRoom === 'all' ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                    }`}
                  >
                    全部直播间
                  </button>
                  {rooms.map(room => (
                    <button
                      key={room.id}
                      onClick={() => {
                        setSelectedRoom(room.id);
                        setShowRoomDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedRoom === room.id ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{room.name}</span>
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          room.status === 'live' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {room.status === 'live' ? '直播中' : '已下播'}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="text-sm text-gray-500">
            {tools.filter(t => t.status === 'active').length} / {tools.length} 工具运行中
          </div>
        </div>
      </div>

      {Object.entries(groupedTools).map(([category, categoryTools]) => (
        <div key={category}>
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {categoryTitles[category as keyof typeof categoryTitles]}
          </h3>
          
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {categoryTools.map((tool) => {
              const IconComponent = getIcon(tool.icon);
              return (
                <div
                  key={tool.id}
                  className="bg-white/60 rounded-2xl p-6 border border-gray-200/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <IconComponent size={24} className="text-white" />
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(tool.status)}`}>
                      {getStatusText(tool.status)}
                    </span>
                  </div>

                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{tool.name}</h4>
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">{tool.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {tool.status === 'premium' ? (
                        <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm font-medium hover:from-purple-600 hover:to-pink-600 transition-colors">
                          升级使用
                        </button>
                      ) : (
                        <button
                          onClick={() => toggleToolStatus(tool.id)}
                          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-1 ${
                            tool.status === 'active'
                              ? 'bg-red-500 hover:bg-red-600 text-white'
                              : 'bg-green-500 hover:bg-green-600 text-white'
                          }`}
                        >
                          {tool.status === 'active' ? (
                            <>
                              <Pause size={14} />
                              <span>停用</span>
                            </>
                          ) : (
                            <>
                              <Play size={14} />
                              <span>启用</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                      <Settings size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* 使用统计 */}
      <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">工具使用统计</h3>
          <span className="text-sm text-gray-500">
            {selectedRoom === 'all' ? '全部直播间' : getSelectedRoomName()}
          </span>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-1">{currentStats.totalProcessing.toLocaleString()}</div>
            <div className="text-sm text-gray-500">总处理次数</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600 mb-1">{currentStats.accuracy}%</div>
            <div className="text-sm text-gray-500">平均准确率</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-1">{currentStats.responseTime}ms</div>
            <div className="text-sm text-gray-500">平均响应时间</div>
          </div>
        </div>
      </div>
    </div>
  );
};