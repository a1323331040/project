import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Heart, 
  MessageSquare, 
  Star, 
  Lightbulb,
  Download,
  RefreshCw,
  Filter,
  ChevronDown
} from 'lucide-react';

interface AnalysisData {
  roomId: string;
  roomName: string;
  conversionRate: number;
  emotionalTone: 'positive' | 'neutral' | 'negative';
  keyHighlights: string[];
  suggestions: string[];
  topKeywords: { word: string; count: number }[];
  timeSegments: { time: string; performance: number }[];
}

interface LiveRoom {
  id: string;
  name: string;
  platform: string;
  status: string;
}

interface AIAnalysisProps {
  onNewAnalysis?: () => void;
}

export const AIAnalysis: React.FC<AIAnalysisProps> = ({ onNewAnalysis }) => {
  const [selectedRoom, setSelectedRoom] = useState<string>('1');
  const [showRoomDropdown, setShowRoomDropdown] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // 模拟直播间数据
  const rooms: LiveRoom[] = [
    { id: '1', name: '品牌旗舰店直播间', platform: 'wechat', status: 'live' },
    { id: '2', name: '美妆护肤专场', platform: 'douyin', status: 'live' },
    { id: '3', name: '服装搭配课堂', platform: 'kuaishou', status: 'offline' },
    { id: '4', name: '数码产品专区', platform: 'taobao', status: 'connecting' }
  ];

  // 模拟不同直播间的分析数据
  const analysisDataMap: Record<string, AnalysisData> = {
    '1': {
      roomId: '1',
      roomName: '品牌旗舰店直播间',
      conversionRate: 12.8,
      emotionalTone: 'positive',
      keyHighlights: [
        '17:30-18:00时段转化率最高，达到18.5%',
        '价格相关话术获得最多互动，平均停留时间增加45%',
        '产品演示环节观众参与度提升60%',
        '优惠活动宣布后，下单量立即上升35%'
      ],
      suggestions: [
        '建议在高峰时段增加更多产品展示环节',
        '可以在18:00前后重复核心卖点，抓住转化窗口期',
        '价格说明时可以配合更多产品细节介绍',
        '建议增加用户见证分享，提升可信度'
      ],
      topKeywords: [
        { word: '质量', count: 28 },
        { word: '优惠', count: 24 },
        { word: '限时', count: 19 },
        { word: '好评', count: 16 },
        { word: '品质', count: 14 }
      ],
      timeSegments: [
        { time: '17:00', performance: 65 },
        { time: '17:15', performance: 72 },
        { time: '17:30', performance: 88 },
        { time: '17:45', performance: 95 },
        { time: '18:00', performance: 85 },
        { time: '18:15', performance: 78 }
      ]
    },
    '2': {
      roomId: '2',
      roomName: '美妆护肤专场',
      conversionRate: 15.2,
      emotionalTone: 'positive',
      keyHighlights: [
        '护肤教程环节转化率达到22.3%',
        '产品试用展示获得最高关注度',
        '用户互动问答环节效果显著',
        '限时优惠推动成交量提升40%'
      ],
      suggestions: [
        '增加更多护肤知识分享，提升专业度',
        '可以邀请用户分享使用心得',
        '建议增加产品对比环节',
        '优化产品展示角度和光线'
      ],
      topKeywords: [
        { word: '美白', count: 32 },
        { word: '保湿', count: 28 },
        { word: '效果', count: 25 },
        { word: '温和', count: 20 },
        { word: '推荐', count: 18 }
      ],
      timeSegments: [
        { time: '19:00', performance: 70 },
        { time: '19:15', performance: 85 },
        { time: '19:30', performance: 92 },
        { time: '19:45', performance: 88 },
        { time: '20:00', performance: 95 },
        { time: '20:15', performance: 82 }
      ]
    }
  };

  const [analysisData, setAnalysisData] = useState<AnalysisData>(analysisDataMap[selectedRoom] || analysisDataMap['1']);

  // 当选择的直播间改变时更新数据
  useEffect(() => {
    if (selectedRoom === 'all') {
      // 全部直播间的综合数据
      const allRoomsData: AnalysisData = {
        roomId: 'all',
        roomName: '全部直播间',
        conversionRate: 14.2, // 平均转化率
        emotionalTone: 'positive',
        keyHighlights: [
          '全平台平均转化率达到14.2%，超出行业平均水平',
          '视频号和抖音平台表现最佳，转化率分别为12.8%和15.2%',
          '晚间黄金时段（19:00-21:00）整体表现优异',
          '美妆和数码品类获得最高用户关注度'
        ],
        suggestions: [
          '建议将成功经验从高转化直播间复制到其他直播间',
          '可以统一优化开播时间，集中在用户活跃高峰期',
          '建议建立跨平台的话术标准化流程',
          '可以考虑增加平台间的互动引流策略'
        ],
        topKeywords: [
          { word: '质量', count: 89 },
          { word: '优惠', count: 76 },
          { word: '效果', count: 68 },
          { word: '限时', count: 52 },
          { word: '推荐', count: 45 }
        ],
        timeSegments: [
          { time: '17:00', performance: 68 },
          { time: '18:00', performance: 78 },
          { time: '19:00', performance: 88 },
          { time: '20:00', performance: 92 },
          { time: '21:00', performance: 85 },
          { time: '22:00', performance: 72 }
        ]
      };
      setAnalysisData(allRoomsData);
    } else {
      setAnalysisData(analysisDataMap[selectedRoom] || analysisDataMap['1']);
    }
  }, [selectedRoom]);

  const handleRefreshAnalysis = () => {
    setIsAnalyzing(true);
    
    // 模拟分析过程
    setTimeout(() => {
      if (selectedRoom === 'all') {
        // 全部直播间数据刷新
        setAnalysisData(prev => ({
          ...prev,
          conversionRate: 14.2 + (Math.random() - 0.5) * 2,
          timeSegments: prev.timeSegments.map(segment => ({
            ...segment,
            performance: Math.max(50, Math.min(100, segment.performance + (Math.random() - 0.5) * 15))
          }))
        }));
      } else {
        const currentData = analysisDataMap[selectedRoom] || analysisDataMap['1'];
        setAnalysisData(prev => ({
          ...prev,
          conversionRate: currentData.conversionRate + (Math.random() - 0.5) * 2,
          timeSegments: currentData.timeSegments.map(segment => ({
            ...segment,
            performance: Math.max(50, Math.min(100, segment.performance + (Math.random() - 0.5) * 20))
          }))
        }));
      }
      
      // 通知父组件有新的分析报告
      if (onNewAnalysis) {
        onNewAnalysis();
      }
      
      setIsAnalyzing(false);
    }, 3000);
  };

  const getEmotionalToneColor = (tone: string) => {
    switch (tone) {
      case 'positive':
        return 'text-green-600 bg-green-50';
      case 'neutral':
        return 'text-yellow-600 bg-yellow-50';
      case 'negative':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getEmotionalToneText = (tone: string) => {
    switch (tone) {
      case 'positive':
        return '积极正向';
      case 'neutral':
        return '中性平和';
      case 'negative':
        return '需要优化';
      default:
        return '未知';
    }
  };

  const getSelectedRoomName = () => {
    if (selectedRoom === 'all') return '全部直播间';
    const room = rooms.find(r => r.id === selectedRoom);
    return room ? room.name : '未知直播间';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">AI话术复盘分析</h2>
        <div className="flex items-center space-x-3">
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

          <button
            onClick={handleRefreshAnalysis}
            disabled={isAnalyzing}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white rounded-lg transition-colors"
          >
            <RefreshCw size={16} className={isAnalyzing ? 'animate-spin' : ''} />
            <span>{isAnalyzing ? '分析中...' : '刷新分析'}</span>
          </button>
          
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors">
            <Download size={16} />
            <span>导出报告</span>
          </button>
        </div>
      </div>

      {/* 核心指标 */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50 text-center">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <TrendingUp size={24} className="text-blue-600" />
          </div>
          <div className="text-2xl font-bold text-blue-600">{analysisData.conversionRate.toFixed(1)}%</div>
          <div className="text-sm text-gray-500">平均转化率</div>
        </div>

        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50 text-center">
          <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Heart size={24} className="text-purple-600" />
          </div>
          <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getEmotionalToneColor(analysisData.emotionalTone)}`}>
            {getEmotionalToneText(analysisData.emotionalTone)}
          </div>
          <div className="text-sm text-gray-500 mt-2">情感倾向</div>
        </div>

        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50 text-center">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <MessageSquare size={24} className="text-green-600" />
          </div>
          <div className="text-2xl font-bold text-green-600">{analysisData.topKeywords.reduce((sum, kw) => sum + kw.count, 0)}</div>
          <div className="text-sm text-gray-500">关键词提及</div>
        </div>

        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50 text-center">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <Star size={24} className="text-orange-600" />
          </div>
          <div className="text-2xl font-bold text-orange-600">{analysisData.keyHighlights.length}</div>
          <div className="text-sm text-gray-500">亮点发现</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* 时段表现分析 */}
        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">时段表现分析</h3>
          <div className="space-y-3">
            {analysisData.timeSegments.map((segment, index) => (
              <div key={index} className="flex items-center space-x-3">
                <span className="text-sm text-gray-600 w-12">{segment.time}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-3">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${segment.performance}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 w-12">{segment.performance}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 热门关键词 */}
        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">热门关键词</h3>
          <div className="space-y-3">
            {analysisData.topKeywords.map((keyword, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-gray-800 font-medium">{keyword.word}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full"
                      style={{ width: `${(keyword.count / analysisData.topKeywords[0].count) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-8">{keyword.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 关键亮点 */}
      <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Star className="mr-2 text-yellow-500" size={20} />
          关键亮点总结
        </h3>
        <div className="grid md:grid-cols-2 gap-4">
          {analysisData.keyHighlights.map((highlight, index) => (
            <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs font-bold">{index + 1}</span>
                </div>
                <p className="text-green-800 text-sm">{highlight}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 优化建议 */}
      <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Lightbulb className="mr-2 text-blue-500" size={20} />
          AI优化建议
        </h3>
        <div className="space-y-4">
          {analysisData.suggestions.map((suggestion, index) => (
            <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Lightbulb size={12} className="text-white" />
                </div>
                <p className="text-blue-800 text-sm leading-relaxed">{suggestion}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};