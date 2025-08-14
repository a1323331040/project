import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  Users, 
  DollarSign, 
  AlertTriangle,
  MessageSquare,
  BarChart3,
  Clock,
  Activity,
  Shield,
  TrendingUp,
  Eye,
  Settings
} from 'lucide-react';
import type { LiveRoom, ScriptData } from '../types';

interface SingleRoomViewProps {
  room: LiveRoom;
  onBack: () => void;
}

export const SingleRoomView: React.FC<SingleRoomViewProps> = ({ room, onBack }) => {
  const [currentRoom, setCurrentRoom] = useState<LiveRoom>(room);
  const [isMonitoring, setIsMonitoring] = useState(room.status === 'live');
  const [currentScript, setCurrentScript] = useState<ScriptData | null>(null);
  const [scriptHistory, setScriptHistory] = useState<ScriptData[]>([]);
  const [violations, setViolations] = useState<any[]>([]);

  // 模拟话术数据
  const sampleScripts = [
    "亲爱的家人们，这款产品真的超级好用，现在下单立减100元",
    "宝贝们看这个质量，摸起来手感特别好，性价比超高",
    "限时特价，原价299现在只要199，手慢无",
    "这个颜色真的太美了，搭配什么都好看",
    "已经卖出3000多件了，好评率99%",
    "今天是最后一天优惠，错过就没有了",
    "这个材质真的很舒服，透气性特别好"
  ];

  // 实时数据更新
  useEffect(() => {
    const interval = setInterval(() => {
      if (currentRoom.status === 'live') {
        setCurrentRoom(prev => ({
          ...prev,
          viewers: Math.max(0, prev.viewers + Math.floor(Math.random() * 30) - 15),
          revenue: prev.revenue + Math.floor(Math.random() * 150),
          lastUpdate: new Date()
        }));
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [currentRoom.status]);

  // 模拟话术识别
  useEffect(() => {
    let scriptInterval: NodeJS.Timeout;
    
    if (isMonitoring && currentRoom.status === 'live') {
      scriptInterval = setInterval(() => {
        const randomScript = sampleScripts[Math.floor(Math.random() * sampleScripts.length)];
        const scriptData: ScriptData = {
          id: Date.now().toString(),
          text: randomScript,
          confidence: 0.85 + Math.random() * 0.14,
          timestamp: new Date()
        };
        
        setCurrentScript(scriptData);
        setScriptHistory(prev => [scriptData, ...prev.slice(0, 19)]);

        // 随机生成违规检测
        if (Math.random() > 0.8) {
          const violation = {
            id: Date.now().toString(),
            text: randomScript,
            level: Math.random() > 0.7 ? 'high' : Math.random() > 0.5 ? 'medium' : 'low',
            timestamp: new Date()
          };
          setViolations(prev => [violation, ...prev.slice(0, 9)]);
        }
      }, 2000 + Math.random() * 3000);
    }

    return () => {
      if (scriptInterval) clearInterval(scriptInterval);
    };
  }, [isMonitoring, currentRoom.status]);

  const getPlatformName = (platform: string) => {
    switch (platform) {
      case 'wechat': return '视频号';
      case 'douyin': return '抖音';
      case 'kuaishou': return '快手';
      case 'taobao': return '淘宝';
      default: return '未知平台';
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'wechat': return 'bg-green-500';
      case 'douyin': return 'bg-black';
      case 'kuaishou': return 'bg-orange-500';
      case 'taobao': return 'bg-orange-600';
      default: return 'bg-gray-500';
    }
  };

  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
    if (!isMonitoring) {
      setCurrentRoom(prev => ({ ...prev, status: 'live' }));
    } else {
      setCurrentRoom(prev => ({ ...prev, status: 'offline' }));
    }
  };

  const getViolationColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-red-50 border-red-200 text-red-700';
      case 'medium': return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'low': return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      default: return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* 头部导航 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ArrowLeft size={16} />
            <span>返回</span>
          </button>
          
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 ${getPlatformColor(currentRoom.platform)} rounded-xl flex items-center justify-center`}>
              <span className="text-white font-bold">
                {getPlatformName(currentRoom.platform)[0]}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{currentRoom.name}</h1>
              <p className="text-gray-500">{getPlatformName(currentRoom.platform)} · {currentRoom.description}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleMonitoring}
            className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              isMonitoring
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-green-500 hover:bg-green-600 text-white'
            }`}
          >
            {isMonitoring ? <Pause size={20} /> : <Play size={20} />}
            <span>{isMonitoring ? '停止监控' : '开始监控'}</span>
          </button>

          <button className="p-3 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
            <Settings size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* 实时数据卡片 */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Users size={32} className="opacity-80" />
            {isMonitoring && (
              <div className="flex items-center text-sm">
                <Activity size={16} className="mr-1 animate-pulse" />
                <span>实时</span>
              </div>
            )}
          </div>
          <div className="text-3xl font-bold mb-1">{currentRoom.viewers.toLocaleString()}</div>
          <div className="text-blue-100 text-sm">观看人数</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <DollarSign size={32} className="opacity-80" />
            <TrendingUp size={16} className="text-green-200" />
          </div>
          <div className="text-3xl font-bold mb-1">¥{currentRoom.revenue.toLocaleString()}</div>
          <div className="text-green-100 text-sm">累计收益</div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <AlertTriangle size={32} className="opacity-80" />
            <Shield size={16} className="text-red-200" />
          </div>
          <div className="text-3xl font-bold mb-1">{violations.length}</div>
          <div className="text-red-100 text-sm">违规检测</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <MessageSquare size={32} className="opacity-80" />
            <BarChart3 size={16} className="text-purple-200" />
          </div>
          <div className="text-3xl font-bold mb-1">{scriptHistory.length}</div>
          <div className="text-purple-100 text-sm">话术识别</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 实时话术监控 */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <MessageSquare className="mr-2 text-blue-500" size={20} />
              实时话术监控
            </h3>
            <div className="flex items-center space-x-2">
              {isMonitoring && (
                <>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-green-600 font-medium">监控中</span>
                </>
              )}
            </div>
          </div>

          {/* 当前识别话术 */}
          <div className="bg-gray-50 rounded-xl p-6 mb-6">
            <h4 className="font-medium text-gray-900 mb-4">当前识别内容</h4>
            {currentScript && isMonitoring ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <p className="text-gray-800 text-lg leading-relaxed flex-1">
                    "{currentScript.text}"
                  </p>
                  <div className="ml-4 text-right">
                    <div className="text-2xl font-bold text-green-600">
                      {Math.round(currentScript.confidence * 100)}%
                    </div>
                    <div className="text-sm text-gray-500">置信度</div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${currentScript.confidence * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500 ml-3">
                    {currentScript.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                {isMonitoring ? (
                  <div className="space-y-2">
                    <Activity size={32} className="mx-auto animate-pulse text-blue-500" />
                    <p>正在识别话术内容...</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Eye size={32} className="mx-auto text-gray-300" />
                    <p>点击开始监控开始识别话术</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 话术历史 */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">话术历史记录</h4>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {scriptHistory.length > 0 ? (
                scriptHistory.map((script, index) => (
                  <div
                    key={script.id}
                    className={`p-4 rounded-lg border transition-all duration-300 ${
                      index === 0 
                        ? 'bg-blue-50 border-blue-200' 
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <p className="text-gray-800 flex-1 text-sm">"{script.text}"</p>
                      <div className="ml-4 text-right">
                        <div className="text-sm font-medium text-gray-600">
                          {Math.round(script.confidence * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">
                          {script.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <p>暂无话术记录</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 违规检测和状态 */}
        <div className="space-y-6">
          {/* 直播状态 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">直播状态</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">直播状态</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  currentRoom.status === 'live' 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {currentRoom.status === 'live' ? '直播中' : '已下播'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">监控状态</span>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isMonitoring 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {isMonitoring ? '监控中' : '已停止'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">最后更新</span>
                <span className="text-sm text-gray-700">
                  {currentRoom.lastUpdate.toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>

          {/* 违规检测 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Shield className="mr-2 text-red-500" size={20} />
              违规检测
            </h3>
            
            {violations.length > 0 ? (
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {violations.map((violation) => (
                  <div
                    key={violation.id}
                    className={`p-3 rounded-lg border text-sm ${getViolationColor(violation.level)}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">
                        {violation.level === 'high' ? '高风险' : 
                         violation.level === 'medium' ? '中风险' : '低风险'}
                      </span>
                      <span className="text-xs opacity-75">
                        {violation.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="opacity-90">"{violation.text}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Shield size={32} className="mx-auto mb-2 text-green-400" />
                <p className="text-sm">暂无违规检测</p>
                <p className="text-xs">直播内容安全</p>
              </div>
            )}
          </div>

          {/* 快速操作 */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200/50">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h3>
            <div className="space-y-3">
              <button className="w-full px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm">
                导出话术记录
              </button>
              <button className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors text-sm">
                生成分析报告
              </button>
              <button className="w-full px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg transition-colors text-sm">
                AI优化建议
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};