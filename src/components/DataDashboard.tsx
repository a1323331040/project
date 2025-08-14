import React from 'react';
import { 
  Users, 
  DollarSign, 
  Shield, 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Clock,
  Eye
} from 'lucide-react';

interface DataDashboardProps {
  stats: {
    totalViewers: number;
    todayRevenue: number;
    violationsBlocked: number;
    analysisCount: number;
  };
}

export const DataDashboard: React.FC<DataDashboardProps> = ({ stats }) => {
  // 模拟趋势数据
  const trends = {
    viewers: 15.3,
    revenue: 28.7,
    violations: -12.5,
    analysis: 34.2
  };

  const recentActivity = [
    { id: 1, type: 'violation', message: '检测到违规词汇"绝对安全"', time: '2分钟前', level: 'high' },
    { id: 2, type: 'analysis', message: 'AI分析完成：转化率提升建议已生成', time: '5分钟前', level: 'success' },
    { id: 3, type: 'monitoring', message: '直播间"品牌旗舰店"监控已启动', time: '10分钟前', level: 'info' },
    { id: 4, type: 'suggestion', message: '智能投流建议：建议在18:00增加预算20%', time: '15分钟前', level: 'warning' }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'violation':
        return <Shield size={16} className="text-red-500" />;
      case 'analysis':
        return <BarChart3 size={16} className="text-blue-500" />;
      case 'monitoring':
        return <Eye size={16} className="text-green-500" />;
      case 'suggestion':
        return <TrendingUp size={16} className="text-orange-500" />;
      default:
        return <Clock size={16} className="text-gray-500" />;
    }
  };

  const getActivityBg = (level: string) => {
    switch (level) {
      case 'high':
        return 'bg-red-50 border-red-200';
      case 'success':
        return 'bg-green-50 border-green-200';
      case 'info':
        return 'bg-blue-50 border-blue-200';
      case 'warning':
        return 'bg-orange-50 border-orange-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">数据总览</h2>
        <div className="text-sm text-gray-500">
          最后更新：{new Date().toLocaleString()}
        </div>
      </div>

      {/* 核心指标卡片 */}
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Users size={32} className="opacity-80" />
            <div className="flex items-center text-sm">
              {trends.viewers > 0 ? (
                <>
                  <TrendingUp size={16} className="mr-1" />
                  <span>+{trends.viewers}%</span>
                </>
              ) : (
                <>
                  <TrendingDown size={16} className="mr-1" />
                  <span>{trends.viewers}%</span>
                </>
              )}
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{stats.totalViewers.toLocaleString()}</div>
          <div className="text-blue-100 text-sm">总观看人数</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <DollarSign size={32} className="opacity-80" />
            <div className="flex items-center text-sm">
              <TrendingUp size={16} className="mr-1" />
              <span>+{trends.revenue}%</span>
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">¥{stats.todayRevenue.toLocaleString()}</div>
          <div className="text-green-100 text-sm">今日收益</div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <Shield size={32} className="opacity-80" />
            <div className="flex items-center text-sm">
              <TrendingDown size={16} className="mr-1" />
              <span>{trends.violations}%</span>
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{stats.violationsBlocked}</div>
          <div className="text-red-100 text-sm">违规拦截</div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <BarChart3 size={32} className="opacity-80" />
            <div className="flex items-center text-sm">
              <TrendingUp size={16} className="mr-1" />
              <span>+{trends.analysis}%</span>
            </div>
          </div>
          <div className="text-3xl font-bold mb-1">{stats.analysisCount}</div>
          <div className="text-purple-100 text-sm">AI分析次数</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* 实时活动流 */}
        <div className="lg:col-span-2 bg-white/60 rounded-2xl p-6 border border-gray-200/50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">实时活动</h3>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className={`p-4 rounded-lg border ${getActivityBg(activity.level)} transition-all duration-200 hover:shadow-md`}
              >
                <div className="flex items-start space-x-3">
                  <div className="mt-0.5">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 leading-relaxed">
                      {activity.message}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 快速统计 */}
        <div className="bg-white/60 rounded-2xl p-6 border border-gray-200/50">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">快速统计</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">活跃直播间</span>
              <span className="font-semibold text-gray-900">5个</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">今日监控时长</span>
              <span className="font-semibold text-gray-900">8.5小时</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">话术识别准确率</span>
              <span className="font-semibold text-green-600">99.2%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">平均响应延迟</span>
              <span className="font-semibold text-blue-600">185ms</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">AI建议采纳率</span>
              <span className="font-semibold text-purple-600">78%</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">98.7%</div>
              <div className="text-sm text-gray-500">系统可用性</div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full w-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};