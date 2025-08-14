import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  MessageSquare,
  Eye,
  Zap
} from 'lucide-react';
import { MultiRoomManager } from './MultiRoomManager';
import { LiveStream } from './LiveStream';
import { ViolationDetector } from './ViolationDetector';
import { AIAnalysis } from './AIAnalysis';
import { DataDashboard } from './DataDashboard';
import { AIToolsPanel } from './AIToolsPanel';
import { AISuggestionPanel } from './AISuggestionPanel';
import { QuestionSubmission } from './QuestionSubmission';
import type { User, UserQuestion } from '../types';

interface NotificationCounts {
  violations: number;
  analysis: number;
  suggestions: number;
}

interface DashboardProps {
  user: User;
}

export const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [questions, setQuestions] = useState<UserQuestion[]>([]);
  const [notificationCounts, setNotificationCounts] = useState<NotificationCounts>({
    violations: 0,
    analysis: 0,
    suggestions: 0
  });

  // 模拟实时数据
  const [stats, setStats] = useState({
    totalViewers: 2847,
    todayRevenue: 15680,
    violationsBlocked: 23,
    analysisCount: 156
  });

  useEffect(() => {
    // 模拟数据更新
    const interval = setInterval(() => {
      setStats(prev => ({
        totalViewers: prev.totalViewers + Math.floor(Math.random() * 20) - 10,
        todayRevenue: prev.todayRevenue + Math.floor(Math.random() * 100),
        violationsBlocked: prev.violationsBlocked + Math.floor(Math.random() * 2),
        analysisCount: prev.analysisCount + Math.floor(Math.random() * 3)
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // 模拟新增通知
  useEffect(() => {
    const interval = setInterval(() => {
      // 随机生成新的通知
      if (Math.random() > 0.7) { // 30%概率
        const notificationType = Math.random();
        setNotificationCounts(prev => {
          if (notificationType > 0.66) {
            return { ...prev, violations: prev.violations + 1 };
          } else if (notificationType > 0.33) {
            return { ...prev, analysis: prev.analysis + 1 };
          } else {
            return { ...prev, suggestions: prev.suggestions + 1 };
          }
        });
      }
    }, 8000); // 8秒检查一次

    return () => clearInterval(interval);
  }, []);

  const handleQuestionSubmit = (question: UserQuestion) => {
    setQuestions(prev => [question, ...prev]);
    // 提交问题后增加建议通知
    setNotificationCounts(prev => ({ ...prev, suggestions: prev.suggestions + 1 }));
  };

  const handleTabClick = (tabId: string) => {
    setActiveTab(tabId);
    
    // 点击对应标签后清除通知数量
    if (tabId === 'violation') {
      setNotificationCounts(prev => ({ ...prev, violations: 0 }));
    } else if (tabId === 'analysis') {
      setNotificationCounts(prev => ({ ...prev, analysis: 0 }));
    } else if (tabId === 'suggestions') {
      setNotificationCounts(prev => ({ ...prev, suggestions: 0 }));
    }
  };

  const getNotificationCount = (tabId: string): number => {
    switch (tabId) {
      case 'violation':
        return notificationCounts.violations;
      case 'analysis':
        return notificationCounts.analysis;
      case 'suggestions':
        return notificationCounts.suggestions;
      default:
        return 0;
    }
  };

  const tabs = [
    { id: 'overview', name: '总览', icon: BarChart3 },
    { id: 'rooms', name: '直播间管理', icon: Users },
    { id: 'monitoring', name: '实时监控', icon: Eye },
    { id: 'violation', name: '违规检测', icon: AlertTriangle },
    { id: 'analysis', name: 'AI分析', icon: MessageSquare },
    { id: 'tools', name: 'AI工具箱', icon: Zap },
    { id: 'suggestions', name: 'AI建议', icon: TrendingUp }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <DataDashboard stats={stats} />;
      case 'rooms':
        return <MultiRoomManager onQuestionSubmit={handleQuestionSubmit} />;
      case 'monitoring':
        return <LiveStream />;
      case 'violation':
        return <ViolationDetector onNewViolation={() => setNotificationCounts(prev => ({ ...prev, violations: prev.violations + 1 }))} />;
      case 'analysis':
        return <AIAnalysis onNewAnalysis={() => setNotificationCounts(prev => ({ ...prev, analysis: prev.analysis + 1 }))} />;
      case 'tools':
        return <AIToolsPanel />;
      case 'suggestions':
        return <AISuggestionPanel questions={questions} onNewSuggestion={() => setNotificationCounts(prev => ({ ...prev, suggestions: prev.suggestions + 1 }))} />;
      default:
        return <DataDashboard stats={stats} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Top Stats Bar */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.totalViewers.toLocaleString()}</div>
              <div className="text-sm text-gray-500">总观看人数</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">¥{stats.todayRevenue.toLocaleString()}</div>
              <div className="text-sm text-gray-500">今日收益</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">{stats.violationsBlocked}</div>
              <div className="text-sm text-gray-500">违规拦截</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.analysisCount}</div>
              <div className="text-sm text-gray-500">AI分析次数</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:w-64">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-4">
              <nav className="space-y-2">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabClick(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <div className="relative">
                      <tab.icon size={20} />
                    </div>
                    <span className="font-medium flex-1">{tab.name}</span>
                    {getNotificationCount(tab.id) > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center font-bold animate-pulse">
                        {getNotificationCount(tab.id)}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            {/* Quick Question Submission */}
            <div className="mt-6">
              <QuestionSubmission onSubmit={handleQuestionSubmit} />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
              {renderTabContent()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};