import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Activity, Clock, AlertTriangle, Settings, X } from 'lucide-react';
import type { ScriptData } from '../types';

interface ViolationAlert {
  id: string;
  text: string;
  level: 'high' | 'medium' | 'low';
  timestamp: Date;
  suggestion: string;
}

export const LiveStream: React.FC = () => {
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentScript, setCurrentScript] = useState<ScriptData | null>(null);
  const [scriptHistory, setScriptHistory] = useState<ScriptData[]>([]);
  const [violationAlerts, setViolationAlerts] = useState<ViolationAlert[]>([]);
  const [alertEnabled, setAlertEnabled] = useState(true);
  const [showFullScreenAlert, setShowFullScreenAlert] = useState(false);
  const [currentViolation, setCurrentViolation] = useState<ViolationAlert | null>(null);

  // 模拟实时话术数据
  const sampleScripts = [
    "亲爱的家人们，这款产品真的超级好用，现在下单立减100元",
    "宝贝们看这个质量，摸起来手感特别好，性价比超高",
    "限时特价，原价299现在只要199，手慢无",
    "这个颜色真的太美了，搭配什么都好看",
    "已经卖出3000多件了，好评率99%"
  ];

  // 违规词库
  const violationWords = [
    { word: '100%治愈', level: 'high' as const, suggestion: '改为"显著改善"或"有效缓解"' },
    { word: '绝对安全', level: 'high' as const, suggestion: '改为"相对安全"或"安全性较高"' },
    { word: '最好的', level: 'medium' as const, suggestion: '改为"优质的"或"高品质的"' },
    { word: '包治百病', level: 'high' as const, suggestion: '移除夸大宣传，描述具体功效' },
    { word: '史上最低价', level: 'medium' as const, suggestion: '改为"特惠价格"或"优惠价格"' },
    { word: '国家认证', level: 'low' as const, suggestion: '改为"符合国家标准"' }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isListening) {
      interval = setInterval(() => {
        const randomScript = sampleScripts[Math.floor(Math.random() * sampleScripts.length)];
        const scriptData: ScriptData = {
          id: Date.now().toString(),
          text: randomScript,
          confidence: 0.85 + Math.random() * 0.14, // 85-99%
          timestamp: new Date()
        };
        
        setCurrentScript(scriptData);
        setScriptHistory(prev => [scriptData, ...prev.slice(0, 9)]); // 保留最近10条
        
        // 随机检测违规词
        if (Math.random() > 0.85) { // 15%概率检测到违规
          const randomViolation = violationWords[Math.floor(Math.random() * violationWords.length)];
          const violation: ViolationAlert = {
            id: Date.now().toString(),
            text: randomViolation.word,
            level: randomViolation.level,
            timestamp: new Date(),
            suggestion: randomViolation.suggestion
          };
          
          setViolationAlerts(prev => [violation, ...prev.slice(0, 4)]); // 保留最近5条
          
          // 如果启用了预警且是高风险，显示全屏警告
          if (alertEnabled && violation.level === 'high') {
            setCurrentViolation(violation);
            setShowFullScreenAlert(true);
            
            // 震动效果（如果浏览器支持）
            if (navigator.vibrate) {
              navigator.vibrate([200, 100, 200, 100, 200]);
            }
            
            // 5秒后自动关闭全屏警告
            setTimeout(() => {
              setShowFullScreenAlert(false);
              setCurrentViolation(null);
            }, 5000);
          }
        }
      }, 3000 + Math.random() * 2000); // 3-5秒随机间隔
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isListening]);

  const toggleListening = () => {
    setIsListening(!isListening);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleAlert = () => {
    setAlertEnabled(!alertEnabled);
  };

  const dismissAlert = () => {
    setShowFullScreenAlert(false);
    setCurrentViolation(null);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-50 border-red-200 text-red-700';
      case 'medium':
        return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'low':
        return 'bg-yellow-50 border-yellow-200 text-yellow-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const getLevelText = (level: string) => {
    switch (level) {
      case 'high': return '高风险';
      case 'medium': return '中风险';
      case 'low': return '低风险';
      default: return '未知';
    }
  };

  return (
    <>
      <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">实时话术监控</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Clock size={16} />
          <span>{new Date().toLocaleString()}</span>
        </div>
      </div>

      {/* 控制面板 */}
      <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={toggleListening}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                isListening
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
              <span>{isListening ? '停止监控' : '开始监控'}</span>
            </button>

            <button
              onClick={toggleMute}
              className={`p-3 rounded-xl transition-all duration-300 ${
                isMuted
                  ? 'bg-gray-200 text-gray-500'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>

            <button
              onClick={toggleAlert}
              className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
                alertEnabled
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-600'
              }`}
            >
              <Settings size={20} />
              <span>{alertEnabled ? '预警开启' : '预警关闭'}</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {isListening && (
              <>
                <Activity size={20} className="text-green-500 animate-pulse" />
                <span className="text-sm text-green-600 font-medium">正在监控中</span>
              </>
            )}
          </div>
        </div>

        {/* 当前识别内容 */}
        <div className="bg-gray-50 rounded-xl p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">当前识别话术</h3>
          {currentScript ? (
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
              {isListening ? (
                <div className="space-y-2">
                  <Activity size={32} className="mx-auto animate-pulse text-blue-500" />
                  <p>正在识别话术内容...</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Mic size={32} className="mx-auto text-gray-300" />
                  <p>点击开始监控开始识别话术</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 违规检测记录 */}
        {violationAlerts.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">违规检测记录</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {violationAlerts.map((violation) => (
                <div
                  key={violation.id}
                  className={`p-4 rounded-lg border transition-all duration-300 ${getLevelColor(violation.level)}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle size={16} />
                      <span className="font-medium">{getLevelText(violation.level)}</span>
                      <span className="font-semibold">"{violation.text}"</span>
                    </div>
                    <span className="text-xs opacity-75">
                      {violation.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-sm opacity-90">
                    <span className="font-medium">建议：</span>
                    {violation.suggestion}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 历史话术记录 */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">历史话术记录</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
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
                    <p className="text-gray-800 flex-1">"{script.text}"</p>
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
                <p>暂无历史记录</p>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* 全屏违规预警 */}
      {showFullScreenAlert && currentViolation && (
        <div className="fixed inset-0 bg-red-600/95 backdrop-blur-sm z-50 flex items-center justify-center p-8 animate-pulse">
          <div className="bg-white rounded-3xl p-12 max-w-2xl w-full text-center shadow-2xl animate-bounce">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle size={40} className="text-red-600 animate-pulse" />
            </div>
            
            <h2 className="text-3xl font-bold text-red-600 mb-4 animate-pulse">⚠️ 违规内容检测 ⚠️</h2>
            <p className="text-xl text-gray-800 mb-6">
              检测到{getLevelText(currentViolation.level)}词汇：
              <span className="font-bold text-red-600 text-2xl block mt-2">
                "{currentViolation.text}"
              </span>
            </p>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-sm">💡</span>
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-blue-800 mb-2 text-lg">优化建议</h3>
                  <p className="text-blue-700 text-base">{currentViolation.suggestion}</p>
                </div>
              </div>
            </div>

            <div className="flex space-x-4 justify-center">
              <button
                onClick={dismissAlert}
                className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors flex items-center space-x-2"
              >
                <span>我知道了</span>
              </button>
              
              <button
                onClick={() => {
                  setAlertEnabled(false);
                  dismissAlert();
                }}
                className="px-8 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-xl font-medium transition-colors flex items-center space-x-2"
              >
                <X size={16} />
                <span>关闭预警</span>
              </button>
            </div>
            
            <p className="text-sm text-gray-500 mt-4">
              预警将在5秒后自动关闭，或点击按钮手动关闭
            </p>
          </div>
        </div>
      )}
    </>
  );
};