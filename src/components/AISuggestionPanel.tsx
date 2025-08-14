import React, { useState, useEffect } from 'react';
import { 
  Lightbulb, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Download,
  RefreshCw,
  Filter,
  ChevronDown
} from 'lucide-react';
import type { UserQuestion, AISuggestion } from '../types';

interface LiveRoom {
  id: string;
  name: string;
  platform: string;
  status: string;
}

interface AISuggestionPanelProps {
  questions: UserQuestion[];
  onNewSuggestion?: () => void;
}

export const AISuggestionPanel: React.FC<AISuggestionPanelProps> = ({ questions, onNewSuggestion }) => {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'realtime' | 'diagnostic' | 'optimization'>('all');
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [showRoomDropdown, setShowRoomDropdown] = useState(false);
  const [currentSuggestion, setCurrentSuggestion] = useState(0);

  // 模拟直播间数据
  const rooms: LiveRoom[] = [
    { id: '1', name: '品牌旗舰店直播间', platform: 'wechat', status: 'live' },
    { id: '2', name: '美妆护肤专场', platform: 'douyin', status: 'live' },
    { id: '3', name: '服装搭配课堂', platform: 'kuaishou', status: 'offline' },
    { id: '4', name: '数码产品专区', platform: 'taobao', status: 'connecting' }
  ];

  // 预设AI建议
  const getBaseSuggestions = (roomId: string): AISuggestion[] => [
    {
      id: '1',
      type: 'realtime',
      title: '实时流量优化建议',
      content: roomId === '1' 
        ? '检测到当前时段（17:30-18:00）是流量高峰期，建议增加产品展示频次，预期可提升转化率15-20%。'
        : '检测到该直播间观众活跃度较高，建议增加互动环节，提升用户粘性。',
      priority: 'high',
      category: '流量优化',
      timestamp: new Date(),
      actionable: true
    },
    {
      id: '2', 
      type: 'diagnostic',
      title: '话术效果分析',
      content: roomId === '2' 
        ? '分析显示"美白效果"相关话术获得最高互动率，建议增加产品功效展示。'
        : '分析显示"限时特价"相关话术获得最高互动率，建议在直播中后段重复使用此类话术。',
      priority: 'medium',
      category: '内容优化',
      timestamp: new Date(Date.now() - 300000),
      actionable: true
    },
    {
      id: '3',
      type: 'optimization',
      title: '投流策略调整',
      content: roomId === '3' 
        ? '建议调整投流时间至晚间黄金时段，预计ROI可提升30%。'
        : '基于当前转化数据，建议将投流预算向18:00-19:00时段倾斜，ROI预计提升25%。',
      priority: 'high',
      category: '投流优化',
      timestamp: new Date(Date.now() - 600000),
      actionable: true
    },
    {
      id: '4',
      type: 'realtime',
      title: '观众留存提醒',
      content: roomId === '4' 
        ? '检测到该直播间观众留存率较低，建议优化开场话术，快速抓住观众注意力。'
        : '检测到观众流失率上升，建议立即调整话术节奏，增加互动环节。',
      priority: 'medium',
      category: '用户留存',
      timestamp: new Date(Date.now() - 900000),
      actionable: true
    }
  ];

  useEffect(() => {
    // 基础建议
    const baseSuggestions = getBaseSuggestions(selectedRoom);
    setSuggestions(baseSuggestions);

    // 根据用户问题生成针对性建议
    const filteredQuestions = selectedRoom === 'all' 
      ? questions 
      : questions.filter(q => q.roomId === selectedRoom);
      
    const questionBasedSuggestions = filteredQuestions.map((question, index): AISuggestion => ({
      id: `q-${question.id}`,
      type: 'diagnostic',
      title: `针对"${question.roomName}"的专项建议`,
      content: generateSuggestionContent(question),
      priority: question.priority,
      category: getCategoryName(question.category),
      timestamp: new Date(question.timestamp.getTime() + 30000), // 30秒后生成建议
      relatedQuestion: question.question,
      actionable: true
    }));

    setSuggestions(prev => [...prev, ...questionBasedSuggestions]);
  }, [questions, selectedRoom]);

  // 监听建议变化，通知父组件
  useEffect(() => {
    if (suggestions.length > 0 && onNewSuggestion) {
      onNewSuggestion();
    }
  }, [suggestions.length, onNewSuggestion]);

  // 轮播建议
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSuggestion(prev => (prev + 1) % Math.min(suggestions.length, 3));
    }, 4000);
    return () => clearInterval(interval);
  }, [suggestions.length]);

  const generateSuggestionContent = (question: UserQuestion): string => {
    const suggestions = {
      conversion: [
        '建议优化产品展示角度，增加细节特写镜头，提升用户购买信心。',
        '可以增加用户评价分享环节，通过真实反馈提升转化率。',
        '建议在话术中加入紧迫感元素，如"仅剩最后10件"等。'
      ],
      traffic: [
        '建议调整直播时间至用户活跃高峰期，通常为晚上7-9点。',
        '可以通过预告短视频提前为直播引流。',
        '建议与其他主播互动连麦，扩大流量覆盖面。'
      ],
      content: [
        '建议增加产品使用场景演示，让观众更直观了解产品价值。',
        '可以准备更多互动话题，增加观众参与度。',
        '建议优化背景布置，营造更专业的直播环境。'
      ],
      technical: [
        '建议检查网络连接稳定性，确保直播画质清晰。',
        '可以准备备用设备，避免技术故障影响直播。',
        '建议测试音频设备，确保声音清晰无杂音。'
      ],
      other: [
        '建议定期分析直播数据，了解观众偏好趋势。',
        '可以建立观众群体，维护私域流量。',
        '建议制定长期直播计划，保持内容连续性。'
      ]
    };

    const categorySuggestions = suggestions[question.category] || suggestions.other;
    return categorySuggestions[Math.floor(Math.random() * categorySuggestions.length)];
  };

  const getCategoryName = (category: string): string => {
    const categoryMap = {
      conversion: '转化优化',
      traffic: '流量优化', 
      content: '内容优化',
      technical: '技术支持',
      other: '综合建议'
    };
    return categoryMap[category as keyof typeof categoryMap] || '综合建议';
  };

  const getSelectedRoomName = () => {
    if (selectedRoom === 'all') return '全部直播间';
    const room = rooms.find(r => r.id === selectedRoom);
    return room ? room.name : '全部直播间';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low':
        return 'text-green-600 bg-green-50 border-green-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'realtime':
        return <Clock size={16} className="text-blue-500" />;
      case 'diagnostic':
        return <AlertTriangle size={16} className="text-orange-500" />;
      case 'optimization':
        return <TrendingUp size={16} className="text-green-500" />;
      default:
        return <Lightbulb size={16} className="text-purple-500" />;
    }
  };

  const filteredSuggestions = filterType === 'all' 
    ? suggestions.filter(s => selectedRoom === 'all' || s.relatedQuestion?.includes(getSelectedRoomName()) || !s.relatedQuestion)
    : suggestions.filter(s => s.type === filterType && (selectedRoom === 'all' || s.relatedQuestion?.includes(getSelectedRoomName()) || !s.relatedQuestion));

  const displaySuggestions = filteredSuggestions.slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">AI智能建议</h2>
        <div className="flex items-center space-x-3">
          {/* 直播间筛选器 */}
          <div className="relative">
            <button
              onClick={() => setShowRoomDropdown(!showRoomDropdown)}
              className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors"
            >
              <span className="text-gray-600">{getSelectedRoomName()}</span>
              <ChevronDown size={14} className={`text-gray-500 transition-transform ${showRoomDropdown ? 'rotate-180' : ''}`} />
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

          <div className="flex items-center space-x-2">
            <Filter size={16} className="text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">全部建议</option>
              <option value="realtime">实时建议</option>
              <option value="diagnostic">诊断建议</option>
              <option value="optimization">优化建议</option>
            </select>
          </div>
          
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-sm">
            <Download size={16} />
            <span>导出建议</span>
          </button>
        </div>
      </div>

      {/* 轮播建议展示 */}
      {displaySuggestions.length > 0 && (
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl p-6 border border-blue-200/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Lightbulb className="mr-2 text-yellow-500" size={20} />
              AI实时建议
            </h3>
            <div className="flex space-x-1">
              {displaySuggestions.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSuggestion(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentSuggestion ? 'bg-blue-500 w-6' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          {displaySuggestions[currentSuggestion] && (
            <div className="bg-white/80 rounded-xl p-6 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {getTypeIcon(displaySuggestions[currentSuggestion].type)}
                  <span className="font-semibold text-gray-900">
                    {displaySuggestions[currentSuggestion].title}
                  </span>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(displaySuggestions[currentSuggestion].priority)}`}>
                  {displaySuggestions[currentSuggestion].priority === 'high' ? '高优先级' : 
                   displaySuggestions[currentSuggestion].priority === 'medium' ? '中优先级' : '低优先级'}
                </span>
              </div>
              
              <p className="text-gray-700 leading-relaxed mb-4">
                {displaySuggestions[currentSuggestion].content}
              </p>

              {displaySuggestions[currentSuggestion].relatedQuestion && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-blue-700">
                    <span className="font-medium">相关问题：</span>
                    {displaySuggestions[currentSuggestion].relatedQuestion}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-500">
                    {displaySuggestions[currentSuggestion].category}
                  </span>
                  <span className="text-xs text-gray-400">
                    {displaySuggestions[currentSuggestion].timestamp.toLocaleTimeString()}
                  </span>
                </div>
                
                {displaySuggestions[currentSuggestion].actionable && (
                  <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors">
                    立即执行
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 建议历史列表 */}
      <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">建议历史</h3>
          <span className="text-sm text-gray-500">
            {selectedRoom === 'all' ? '全部直播间' : getSelectedRoomName()} · {filteredSuggestions.length} 条建议
          </span>
        </div>
        
        {filteredSuggestions.length > 0 ? (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {filteredSuggestions.map((suggestion) => (
              <div key={suggestion.id} className="bg-white/80 rounded-lg p-4 border border-gray-200/50 hover:shadow-md transition-all duration-200">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getTypeIcon(suggestion.type)}
                    <span className="font-medium text-gray-900">{suggestion.title}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(suggestion.priority)}`}>
                      {suggestion.priority === 'high' ? '高' : suggestion.priority === 'medium' ? '中' : '低'}
                    </span>
                    <span className="text-xs text-gray-400">{suggestion.timestamp.toLocaleTimeString()}</span>
                  </div>
                </div>
                
                <p className="text-gray-700 text-sm leading-relaxed mb-3">{suggestion.content}</p>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                    {suggestion.category}
                  </span>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-1.5 text-gray-400 hover:text-green-500 transition-colors" title="标记为已执行">
                      <CheckCircle size={16} />
                    </button>
                    <button className="p-1.5 text-gray-400 hover:text-blue-500 transition-colors" title="重新生成">
                      <RefreshCw size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400">
            <Lightbulb size={48} className="mx-auto mb-4 text-gray-300" />
            <p>{selectedRoom === 'all' ? '暂无AI建议' : '该直播间暂无AI建议'}</p>
            <p className="text-sm">
              {selectedRoom === 'all' 
                ? '系统会根据您的直播数据自动生成智能建议' 
                : '系统会根据该直播间的数据自动生成针对性建议'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};