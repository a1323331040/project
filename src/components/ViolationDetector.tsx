import React, { useState, useEffect } from 'react';
import { AlertTriangle, Shield, CheckCircle, X, Lightbulb, Filter, ChevronDown } from 'lucide-react';

interface Violation {
  id: string;
  roomId: string;
  roomName: string;
  text: string;
  level: 'high' | 'medium' | 'low';
  timestamp: Date;
  suggestion: string;
}

interface LiveRoom {
  id: string;
  name: string;
  platform: string;
  status: string;
  onNewViolation?: () => void;
}

export const ViolationDetector: React.FC<ViolationDetectorProps> = ({ onNewViolation }) => {
  const [isActive, setIsActive] = useState(true);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [showRoomDropdown, setShowRoomDropdown] = useState(false);
  const [showFullScreenAlert, setShowFullScreenAlert] = useState(false);
  const [currentViolation, setCurrentViolation] = useState<Violation | null>(null);

  // 模拟直播间数据
  const rooms: LiveRoom[] = [
    { id: '1', name: '品牌旗舰店直播间', platform: 'wechat', status: 'live' },
    { id: '2', name: '美妆护肤专场', platform: 'douyin', status: 'live' },
    { id: '3', name: '服装搭配课堂', platform: 'kuaishou', status: 'offline' },
    { id: '4', name: '数码产品专区', platform: 'taobao', status: 'connecting' }
  ];

  // 模拟违规词库
  const violationWords = [
    { word: '100%治愈', level: 'high' as const, suggestion: '改为"显著改善"或"有效缓解"' },
    { word: '绝对安全', level: 'high' as const, suggestion: '改为"相对安全"或"安全性较高"' },
    { word: '最好的', level: 'medium' as const, suggestion: '改为"优质的"或"高品质的"' },
    { word: '包治百病', level: 'high' as const, suggestion: '移除夸大宣传，描述具体功效' },
    { word: '史上最低价', level: 'medium' as const, suggestion: '改为"特惠价格"或"优惠价格"' },
    { word: '国家认证', level: 'low' as const, suggestion: '改为"符合国家标准"' }
  ];

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      // 随机触发违规检测
      if (Math.random() > 0.7) { // 30%概率
        const randomViolation = violationWords[Math.floor(Math.random() * violationWords.length)];
        const randomRoom = rooms[Math.floor(Math.random() * rooms.length)];
        const violation: Violation = {
          id: Date.now().toString(),
          roomId: randomRoom.id,
          roomName: randomRoom.name,
          text: randomViolation.word,
          level: randomViolation.level,
          timestamp: new Date(),
          suggestion: randomViolation.suggestion
        };

        setViolations(prev => [violation, ...prev.slice(0, 9)]);
        
        // 通知父组件有新的违规检测
        if (onNewViolation) {
          onNewViolation();
        }
        
        // 高风险级别显示全屏警告
        if (violation.level === 'high') {
          setCurrentViolation(violation);
          setShowFullScreenAlert(true);
          
          // 震动效果（如果浏览器支持）
          if (navigator.vibrate) {
            navigator.vibrate([200, 100, 200]);
          }
          
          // 3秒后自动关闭全屏警告
          setTimeout(() => {
            setShowFullScreenAlert(false);
            setCurrentViolation(null);
          }, 3000);
        }
      }
    }, 8000); // 8秒检测一次

    return () => clearInterval(interval);
  }, [isActive]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'medium':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getLevelBadge = (level: string) => {
    switch (level) {
      case 'high':
        return { text: '高风险', color: 'bg-red-500' };
      case 'medium':
        return { text: '中风险', color: 'bg-orange-500' };
      case 'low':
        return { text: '低风险', color: 'bg-yellow-500' };
      default:
        return { text: '未知', color: 'bg-gray-500' };
    }
  };

  // 筛选违规记录
  const filteredViolations = selectedRoom === 'all' 
    ? violations 
    : violations.filter(v => v.roomId === selectedRoom);

  const getSelectedRoomName = () => {
    if (selectedRoom === 'all') return '全部直播间';
    const room = rooms.find(r => r.id === selectedRoom);
    return room ? room.name : '全部直播间';
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">智能违规检测</h2>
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

            <div className="flex items-center space-x-2">
              {isActive ? (
                <>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 font-medium">检测中</span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <span className="text-sm text-gray-500">已停止</span>
                </>
              )}
            </div>
            <button
              onClick={() => setIsActive(!isActive)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isActive ? '停止检测' : '开始检测'}
            </button>
          </div>
        </div>

        {/* 检测状态面板 */}
        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Shield size={32} className="text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-600">{filteredViolations.filter(v => v.level === 'low').length}</div>
              <div className="text-sm text-gray-500">低风险检测</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle size={32} className="text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-orange-600">{filteredViolations.filter(v => v.level === 'medium').length}</div>
              <div className="text-sm text-gray-500">中风险检测</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <X size={32} className="text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-600">{filteredViolations.filter(v => v.level === 'high').length}</div>
              <div className="text-sm text-gray-500">高风险检测</div>
            </div>
          </div>

          {/* 违规记录列表 */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">违规检测记录</h3>
              <span className="text-sm text-gray-500">
                {selectedRoom === 'all' ? '全部直播间' : getSelectedRoomName()} · {filteredViolations.length} 条记录
              </span>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredViolations.length > 0 ? (
                filteredViolations.map((violation, index) => {
                  const badge = getLevelBadge(violation.level);
                  return (
                    <div
                      key={violation.id}
                      className={`p-4 rounded-lg border transition-all duration-300 ${getLevelColor(violation.level)}`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <span className={`px-2 py-1 ${badge.color} text-white text-xs rounded-full font-medium`}>
                            {badge.text}
                          </span>
                          <span className="font-medium text-gray-900">"{violation.text}"</span>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">
                            {violation.timestamp.toLocaleTimeString()}
                          </div>
                          <div className="text-xs text-blue-600 font-medium">
                            {violation.roomName}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-2 text-sm">
                        <Lightbulb size={16} className="text-blue-500 mt-0.5" />
                        <p className="text-gray-700">
                          <span className="font-medium">建议：</span>
                          {violation.suggestion}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <CheckCircle size={48} className="mx-auto mb-2 text-green-400" />
                  <p>{selectedRoom === 'all' ? '暂无违规检测，直播内容安全' : '该直播间暂无违规检测'}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 全屏违规警告 */}
      {showFullScreenAlert && currentViolation && (
        <div className="fixed inset-0 bg-red-600/95 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-pulse">
          <div className="bg-white rounded-3xl p-12 max-w-2xl w-full text-center shadow-2xl">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} className="text-red-600" />
            </div>
            
            <h2 className="text-3xl font-bold text-red-600 mb-4">违规内容检测</h2>
            <p className="text-xl text-gray-800 mb-6">
              检测到高风险词汇：<span className="font-bold text-red-600">"{currentViolation.text}"</span>
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <div className="flex items-start space-x-2">
                <Lightbulb size={20} className="text-blue-500 mt-1" />
                <div className="text-left">
                  <h3 className="font-semibold text-blue-800 mb-1">优化建议</h3>
                  <p className="text-blue-700">{currentViolation.suggestion}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setShowFullScreenAlert(false);
                setCurrentViolation(null);
              }}
              className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
};