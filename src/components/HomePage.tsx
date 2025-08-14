import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Brain, 
  TrendingUp, 
  Zap, 
  Users, 
  MessageSquare,
  ChevronRight,
  Play,
  Star,
  CheckCircle,
  BarChart3
} from 'lucide-react';

interface HomePageProps {
  onLogin: () => void;
  onRegister: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onLogin, onRegister }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isScrolling, setIsScrolling] = useState(false);

  const [monitoringData, setMonitoringData] = useState({
    violations: 3,
    learnedScripts: 156,
    monitoringRooms: 5,
    totalAnalysis: 2847
  });

  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const testimonials = [
    {
      name: "张美丽",
      role: "直播运营总监",
      company: "某知名品牌",
      content: "海豚智投AI帮我们将违规率降低了95%，直播效率提升了3倍，真的是直播运营的神器！",
      rating: 5
    },
    {
      name: "李总",
      role: "电商创始人", 
      company: "头部MCN机构",
      content: "AI话术复盘功能太强大了，能精准分析出哪句话转化率最高，我们的业绩翻了一番。",
      rating: 5
    },
    {
      name: "王主播",
      role: "金牌主播",
      company: "TOP直播间",
      content: "实时监控功能让我再也不用担心违规，可以专心做直播，收入比以前稳定多了。",
      rating: 5
    }
  ];

  // 页面加载效果
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // 滚动进度条效果
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(scrollPercent);
    };

    // 初始化滚动进度
    handleScroll();
    
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMonitoringData(prev => ({
        violations: prev.violations + Math.floor(Math.random() * 2),
        learnedScripts: prev.learnedScripts + Math.floor(Math.random() * 3),
        monitoringRooms: prev.monitoringRooms + Math.floor(Math.random() * 2) - 1,
        totalAnalysis: prev.totalAnalysis + Math.floor(Math.random() * 5)
      }));
    }, 3000);

    const testimonialInterval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(testimonialInterval);
    };
  }, []);

  // 页面加载动画
  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 flex items-center justify-center z-50">
        <div className="text-center">
          {/* Logo动画 */}
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-pulse">
              <span className="text-white font-bold text-4xl">海</span>
            </div>
            
            {/* 环形加载动画 */}
            <div className="absolute -inset-4 border-4 border-white/30 rounded-full animate-spin">
              <div className="absolute top-0 left-1/2 w-2 h-2 bg-white rounded-full transform -translate-x-1/2 -translate-y-1"></div>
            </div>
            
            {/* 外圈脉冲 */}
            <div className="absolute -inset-8 border-2 border-white/20 rounded-full animate-ping"></div>
          </div>
          
          <h1 className="text-3xl font-bold text-white mb-4 animate-fade-in">海豚智投AI</h1>
          <p className="text-white/80 text-lg mb-8 animate-fade-in animation-delay-500">智能直播运营系统</p>
          
          {/* 加载进度条 */}
          <div className="w-64 mx-auto">
            <div className="flex justify-between text-white/60 text-sm mb-2">
              <span>正在加载</span>
              <span>AI引擎启动中...</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div className="bg-gradient-to-r from-cyan-400 to-blue-500 h-2 rounded-full animate-loading-bar"></div>
            </div>
          </div>
          
          {/* 加载文字动画 */}
          <div className="mt-6 text-white/70 text-sm">
            <span className="loading-dots">加载中</span>
          </div>
        </div>
        
        {/* 背景粒子效果 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-float"></div>
          <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-white/40 rounded-full animate-float animation-delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-3 h-3 bg-white/20 rounded-full animate-float animation-delay-2000"></div>
          <div className="absolute bottom-1/3 right-1/3 w-1 h-1 bg-white/50 rounded-full animate-float animation-delay-1500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* 顶部滚动进度条 - 始终显示 */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-gray-200">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 transition-all duration-300 ease-out shadow-lg"
          style={{ width: `${scrollProgress}%` }}
        >
          {/* 发光效果 */}
          <div className="absolute top-0 right-0 h-full w-8 bg-gradient-to-l from-white/60 to-transparent animate-pulse"></div>
        </div>
        
        {/* 闪光效果 */}
        <div 
          className="absolute top-0 h-full w-4 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-shimmer"
          style={{ left: `${Math.max(0, scrollProgress - 2)}%` }}
        ></div>
      </div>

      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">海</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">海豚智投AI</h1>
                <p className="text-xs text-gray-500">智能直播运营系统</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex items-center space-x-6">
                <a href="#features" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
                  功能介绍
                </a>
                <a href="#tools" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
                  AI工具
                </a>
                <a href="#pricing" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
                  价格方案
                </a>
                <a href="#testimonials" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
                  用户评价
                </a>
                <button className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
                  帮助中心
                </button>
              </nav>
              
              {/* Mobile menu button */}
              <button className="md:hidden p-2 text-gray-600 hover:text-blue-600 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              
              <button 
                onClick={onLogin}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 font-medium"
              >
                登录系统
              </button>
              
              <button 
                onClick={onRegister}
                className="px-6 py-2 bg-white/80 text-gray-700 rounded-lg hover:bg-white transition-all duration-300 border border-gray-200 font-medium"
              >
                免费注册
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        {/* 浮动直播间元素 */}
        <div className="absolute top-32 right-16 hidden lg:block animate-float animation-delay-1000">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-gray-200/50 transform rotate-12">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium text-gray-700">直播中</span>
              <span className="text-xs text-gray-500">1.2万人观看</span>
            </div>
            <div className="text-sm text-gray-800 mb-2">"这款产品真的超级好用..."</div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-green-600 font-medium">转化率 +15%</span>
              <div className="w-12 bg-gray-200 rounded-full h-1">
                <div className="bg-green-500 h-1 rounded-full w-9"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-48 left-8 hidden lg:block animate-float animation-delay-2000">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-3 shadow-lg border border-gray-200/50 transform -rotate-6">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">🛡️</span>
              </div>
              <div>
                <div className="text-xs font-medium text-red-600">违规检测</div>
                <div className="text-xs text-gray-500">已拦截 3 次</div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-32 right-20 hidden lg:block animate-float animation-delay-3000">
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-xl border border-gray-200/50 transform rotate-6">
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">💰</span>
              </div>
              <div>
                <div className="text-sm font-bold text-green-600">¥15,680</div>
                <div className="text-xs text-gray-500">今日收益</div>
              </div>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-1 h-1 bg-green-500 rounded-full animate-ping"></div>
              <span className="text-xs text-gray-600">实时更新中</span>
            </div>
          </div>
        </div>

        {/* 弹幕效果 */}
        <div className="absolute top-44 left-1/4 hidden xl:block">
          <div className="animate-slide-right">
            <div className="bg-blue-500/90 text-white px-3 py-1 rounded-full text-sm shadow-lg">
              💎 这个质量真的好！
            </div>
          </div>
        </div>

        <div className="absolute top-60 right-1/3 hidden xl:block animation-delay-2000">
          <div className="animate-slide-left">
            <div className="bg-pink-500/90 text-white px-3 py-1 rounded-full text-sm shadow-lg">
              🔥 主播讲得太好了
            </div>
          </div>
        </div>

        <div className="absolute bottom-40 left-1/3 hidden xl:block animation-delay-4000">
          <div className="animate-slide-right">
            <div className="bg-purple-500/90 text-white px-3 py-1 rounded-full text-sm shadow-lg">
              ⚡ 下单了下单了！
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                <Zap size={16} className="mr-2" />
                AI智能监控 • 实时保护 • 智能优化
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                海豚智投AI
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600">
                  智能直播运营
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed max-w-2xl">
                99.9%准确率实时话术监控，毫秒级违规检测，AI深度复盘分析。
                让每一次直播都更安全、更高效、更盈利。
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={onLogin}
                  className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 font-medium text-lg flex items-center justify-center group"
                >
                  立即体验
                  <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </button>
                
                <button className="px-8 py-4 bg-white/80 backdrop-blur-sm text-gray-700 rounded-xl hover:bg-white transition-all duration-300 border border-gray-200 font-medium text-lg flex items-center justify-center">
                  <Play size={20} className="mr-2" />
                  观看演示
                </button>
              </div>

              {/* Real-time Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{monitoringData.violations}</div>
                  <div className="text-sm text-gray-500">实时违规检测</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{monitoringData.learnedScripts}</div>
                  <div className="text-sm text-gray-500">话术学习量</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{monitoringData.monitoringRooms}</div>
                  <div className="text-sm text-gray-500">监控直播间</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{monitoringData.totalAnalysis}</div>
                  <div className="text-sm text-gray-500">AI分析次数</div>
                </div>
              </div>
            </div>

            {/* AI监控中心实时演示 */}
            <div className="lg:pl-8">
              <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-gray-200/50">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">AI监控中心</h3>
                  <div className="flex items-center space-x-2">
                    <div className="relative">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <div className="absolute inset-0 w-2 h-2 bg-green-500 rounded-full animate-ping opacity-75"></div>
                    </div>
                    <span className="text-sm text-gray-500">实时监控中</span>
                    <div className="ml-2 px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full font-medium animate-pulse">
                      LIVE
                    </div>
                  </div>
                </div>

                {/* 直播间信息 */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 mb-6 border border-blue-200/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-sm">品</span>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">品牌旗舰店直播间</h4>
                        <p className="text-xs text-gray-500">视频号 • 新品发布会</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-blue-600">2,847</div>
                      <div className="text-xs text-gray-500">观看中</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-sm font-bold text-green-600">¥15,680</div>
                      <div className="text-xs text-gray-500">今日收益</div>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-orange-600">156</div>
                      <div className="text-xs text-gray-500">话术识别</div>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-red-600">3</div>
                      <div className="text-xs text-gray-500">违规拦截</div>
                    </div>
                  </div>
                </div>

                {/* 话术监控 */}
                <div className="space-y-4 mb-6 animate-fade-in">
                  <div className="flex items-start space-x-3">
                    <MessageSquare size={16} className="text-blue-500 mt-1 animate-pulse" />
                    <div className="flex-1">
                      <div className="text-sm text-gray-600 animate-pulse">正在识别话术<span className="loading-dots"></span></div>
                      <div className="text-base text-gray-900 mt-1 animate-slide-in">"亲爱的家人们，这款产品真的超级好用..."</div>
                      <div className="flex items-center mt-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-1">
                          <div className="bg-green-500 h-1 rounded-full w-4/5 animate-glow transition-all duration-1000"></div>
                        </div>
                        <span className="text-xs text-gray-500 ml-2 font-mono animate-pulse">99.2%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 违规检测 */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 animate-slide-in animation-delay-500 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-center space-x-2">
                    <Shield size={16} className="text-red-500 animate-pulse" />
                    <span className="text-sm font-medium text-red-700">检测到违规词汇</span>
                    <div className="ml-auto">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-ping"></div>
                    </div>
                  </div>
                  <p className="text-xs text-red-600 mt-1 animate-fade-in animation-delay-1000">已自动标记，建议立即优化话术</p>
                </div>

                {/* AI建议 */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 animate-slide-in animation-delay-1000 hover:shadow-lg transition-all duration-300">
                  <div className="flex items-center space-x-2">
                    <Brain size={16} className="text-blue-500 animate-pulse" />
                    <span className="text-sm font-medium text-blue-700">AI智能建议</span>
                    <div className="ml-auto">
                      <div className="w-1 h-1 bg-blue-500 rounded-full animate-ping"></div>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 mt-1 animate-fade-in animation-delay-1500">建议在17:30-18:00增加互动环节，预期提升转化率15%</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Background Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        
        {/* 额外的装饰元素 */}
        <div className="absolute top-1/3 left-8 w-32 h-32 bg-gradient-to-br from-pink-300 to-rose-300 rounded-full mix-blend-multiply filter blur-xl opacity-15 animate-float animation-delay-3000"></div>
        <div className="absolute bottom-1/3 right-8 w-40 h-40 bg-gradient-to-br from-cyan-300 to-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-15 animate-float animation-delay-4000"></div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">核心功能</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              四大核心功能，全面覆盖直播运营需求，让AI成为你的专业助手
            </p>
          </div>

          <div className="grid lg:grid-cols-2 xl:grid-cols-4 gap-8">
            {[
              {
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
                   <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                   <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                   <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                   <circle cx="12" cy="12" r="2" fill="currentColor"/>
                 </svg>
               ),
                title: "实时话术监控",
                description: "AI实时转写直播话术，99.9%准确率，延迟<200ms",
                color: "from-blue-500 to-cyan-400"
              },
              {
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
                   <path d="M12 2L3 7V13C3 17.55 6.84 21.74 12 22C17.16 21.74 21 17.55 21 13V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                   <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                   <circle cx="12" cy="8" r="1" fill="currentColor"/>
                   <circle cx="8" cy="16" r="1" fill="currentColor"/>
                   <circle cx="16" cy="16" r="1" fill="currentColor"/>
                 </svg>
               ),
                title: "智能违规检测", 
                description: "毫秒级违规词检测，全屏震动警示，保护账号安全",
                color: "from-red-500 to-pink-400"
              },
              {
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
                   <path d="M9.5 2A2.5 2.5 0 0 0 7 4.5V7A2.5 2.5 0 0 0 4.5 9.5A2.5 2.5 0 0 0 7 12V14.5A2.5 2.5 0 0 0 9.5 17H14.5A2.5 2.5 0 0 0 17 14.5V12A2.5 2.5 0 0 0 19.5 9.5A2.5 2.5 0 0 0 17 7V4.5A2.5 2.5 0 0 0 14.5 2H9.5Z" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="9" cy="9" r="1" fill="currentColor"/>
                   <circle cx="15" cy="9" r="1" fill="currentColor"/>
                   <path d="M12 13V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                   <path d="M8 6L16 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                   <path d="M8 18L16 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                 </svg>
               ),
                title: "AI话术复盘",
                description: "深度分析话术效果，提供专业优化建议",
                color: "from-purple-500 to-indigo-400"
              },
              {
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-7 h-7">
                   <path d="M3 17L9 11L13 15L21 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                   <path d="M14 7H21V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                   <circle cx="9" cy="11" r="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                   <circle cx="13" cy="15" r="2" stroke="currentColor" strokeWidth="2" fill="none"/>
                   <circle cx="21" cy="7" r="2" fill="currentColor"/>
                   <path d="M7 21L17 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                 </svg>
               ),
                title: "智能投流建议",
                description: "基于实时数据AI分析，精准投流策略推荐",
                color: "from-green-500 to-emerald-400"
              }
            ].map((feature, index) => (
              <div 
                key={index}
                className="group bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-gray-200/50 hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                 <feature.icon />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Tools Section */}
      <section id="tools" className="py-24 bg-gradient-to-r from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">AI工具矩阵</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              9大AI工具，覆盖直播运营全链路，让专业的事情变得简单
            </p>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-3 gap-6">
            {[
             { 
               name: "AI监控直播间", 
               desc: "实时监控话术违规", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-blue-600">
                   <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                   <path d="M12 1V3" stroke="currentColor" strokeWidth="2"/>
                   <path d="M21 12H23" stroke="currentColor" strokeWidth="2"/>
                   <path d="M1 12H3" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="12" cy="10" r="1" fill="currentColor"/>
                   <path d="M2 21L22 21" stroke="currentColor" strokeWidth="1.5"/>
                 </svg>
               )
             },
             { 
               name: "AI监控同行", 
               desc: "分析同行直播策略", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-purple-600">
                   <path d="M17 21V19A4 4 0 0 0 13 15H5A4 4 0 0 0 1 19V21" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                   <path d="M23 21V19A4 4 0 0 0 19 15.3" stroke="currentColor" strokeWidth="2"/>
                   <path d="M16 3.13A4 4 0 0 1 16 11.87" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="9" cy="7" r="1" fill="currentColor"/>
                   <circle cx="19" cy="9" r="1" fill="currentColor"/>
                 </svg>
               )
             },
             { 
               name: "AI生图", 
               desc: "智能生成直播素材", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-pink-600">
                   <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="2"/>
                   <path d="M21 15L16 10L5 21" stroke="currentColor" strokeWidth="2"/>
                   <path d="M3 3L21 21" stroke="currentColor" strokeWidth="1" opacity="0.3"/>
                   <circle cx="8.5" cy="8.5" r="0.5" fill="currentColor"/>
                   <path d="M12 7L15 10L12 13L9 10Z" fill="currentColor" opacity="0.2"/>
                 </svg>
               )
             },
             { 
               name: "AI选品", 
               desc: "数据驱动选品决策", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-green-600">
                   <path d="M6 2L3 6V20A2 2 0 0 0 5 22H19A2 2 0 0 0 21 20V6L18 2H6Z" stroke="currentColor" strokeWidth="2"/>
                   <path d="M3 6H21" stroke="currentColor" strokeWidth="2"/>
                   <path d="M16 10A4 4 0 0 1 8 10" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="12" cy="14" r="2" stroke="currentColor" strokeWidth="2"/>
                   <path d="M10 16L14 12" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="12" cy="14" r="0.5" fill="currentColor"/>
                 </svg>
               )
             },
             { 
               name: "AI文案", 
               desc: "智能生成营销文案", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-indigo-600">
                   <path d="M14 2H6A2 2 0 0 0 4 4V20A2 2 0 0 0 6 22H18A2 2 0 0 0 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2"/>
                   <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2"/>
                   <path d="M16 13H8" stroke="currentColor" strokeWidth="2"/>
                   <path d="M16 17H8" stroke="currentColor" strokeWidth="2"/>
                   <path d="M10 9H8" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="12" cy="13" r="1" fill="currentColor"/>
                   <circle cx="12" cy="17" r="1" fill="currentColor"/>
                 </svg>
               )
             },
             { 
               name: "AI飞书", 
               desc: "自动化办公协作", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-orange-600">
                   <path d="M3 3V21L12 17L21 21V3H3Z" stroke="currentColor" strokeWidth="2"/>
                   <path d="M9 9H15" stroke="currentColor" strokeWidth="2"/>
                   <path d="M9 13H15" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="7" cy="9" r="1" fill="currentColor"/>
                   <circle cx="7" cy="13" r="1" fill="currentColor"/>
                   <path d="M12 17L15 19L12 21Z" fill="currentColor"/>
                 </svg>
               )
             },
             { 
               name: "AI脚本去重", 
               desc: "智能优化话术脚本", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-cyan-600">
                   <path d="M21 16V8A2 2 0 0 0 19 6H5A2 2 0 0 0 3 8V16A2 2 0 0 0 5 18H19A2 2 0 0 0 21 16Z" stroke="currentColor" strokeWidth="2"/>
                   <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="12" cy="12" r="2" stroke="currentColor" strokeWidth="2"/>
                   <path d="M9 12H15" stroke="currentColor" strokeWidth="1"/>
                   <circle cx="12" cy="12" r="0.5" fill="currentColor"/>
                 </svg>
               )
             },
             { 
               name: "AI素材提取", 
               desc: "批量提取视频素材", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-red-600">
                   <path d="M23 7L16 12L23 17V7Z" stroke="currentColor" strokeWidth="2"/>
                   <rect x="1" y="5" width="15" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="8.5" cy="8.5" r="1.5" stroke="currentColor" strokeWidth="2"/>
                   <path d="M16 15L12 11L1 22" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="8.5" cy="8.5" r="0.5" fill="currentColor"/>
                   <path d="M20 10L22 12L20 14" stroke="currentColor" strokeWidth="1.5"/>
                 </svg>
               )
             },
             { 
               name: "AI数字人", 
               desc: "虚拟主播技术", 
               icon: () => (
                 <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-violet-600">
                   <path d="M20 21V19A4 4 0 0 0 16 15H8A4 4 0 0 0 4 19V21" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                   <path d="M8 21L16 21" stroke="currentColor" strokeWidth="2"/>
                   <circle cx="10" cy="6" r="1" fill="currentColor"/>
                   <circle cx="14" cy="6" r="1" fill="currentColor"/>
                   <path d="M12 9V11" stroke="currentColor" strokeWidth="2"/>
                   <path d="M9 2L15 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                 </svg>
               )
             }
            ].map((tool, index) => (
              <div 
                key={index}
                className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
               <div className="mb-4">
                 <tool.icon />
               </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{tool.name}</h3>
                <p className="text-gray-600 text-sm">{tool.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-white/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">用户评价</h2>
          <p className="text-xl text-gray-600 mb-16">来自直播行业专家的真实反馈</p>

          <div className="relative">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-2xl border border-gray-200/50">
              <div className="flex justify-center mb-6">
                {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                  <Star key={i} size={24} className="text-yellow-400 fill-current" />
                ))}
              </div>
              
              <blockquote className="text-2xl text-gray-700 leading-relaxed mb-8">
                "{testimonials[currentTestimonial].content}"
              </blockquote>
              
              <div className="flex items-center justify-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-semibold">
                    {testimonials[currentTestimonial].name[0]}
                  </span>
                </div>
                <div className="text-left">
                  <div className="font-semibold text-gray-900">{testimonials[currentTestimonial].name}</div>
                  <div className="text-gray-500">{testimonials[currentTestimonial].role} · {testimonials[currentTestimonial].company}</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center mt-8 space-x-2">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentTestimonial 
                      ? 'bg-blue-500 w-8' 
                      : 'bg-gray-300 hover:bg-gray-400'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">选择适合的方案</h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              灵活的定价方案，满足不同规模的直播需求
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {[
              {
                name: "基础版",
                price: "¥299",
                period: "/月",
                features: [
                  "实时话术监控",
                  "基础违规检测", 
                  "3个直播间监控",
                  "基础数据报告",
                  "邮件技术支持"
                ],
                popular: false
              },
              {
                name: "专业版", 
                price: "¥899",
                period: "/月",
                features: [
                  "全功能AI监控",
                  "智能违规检测",
                  "10个直播间监控",
                  "AI话术复盘", 
                  "智能投流建议",
                  "专属客服支持"
                ],
                popular: true
              },
              {
                name: "企业版",
                price: "¥2999",
                period: "/月", 
                features: [
                  "无限直播间监控",
                  "全部AI工具矩阵",
                  "定制化功能开发",
                  "专属技术对接",
                  "7x24小时支持"
                ],
                popular: false
              }
            ].map((plan, index) => (
              <div 
                key={index}
                className={`relative bg-white/10 backdrop-blur-sm rounded-3xl p-8 border ${
                  plan.popular 
                    ? 'border-yellow-400 ring-2 ring-yellow-400/50' 
                    : 'border-white/20'
                } hover:bg-white/15 transition-all duration-300`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-6 py-2 rounded-full text-sm font-semibold">
                      最受欢迎
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center">
                    <span className="text-5xl font-bold">{plan.price}</span>
                    <span className="text-lg text-blue-200 ml-1">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center">
                      <CheckCircle size={20} className="text-green-400 mr-3 flex-shrink-0" />
                      <span className="text-blue-100">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button 
                  onClick={onLogin}
                  className={`w-full py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                    plan.popular
                      ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black hover:from-yellow-500 hover:to-orange-600'
                      : 'bg-white/20 text-white hover:bg-white/30 border border-white/30'
                  }`}
                >
                  立即开始
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">海</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold">海豚智投AI</h3>
                  <p className="text-sm text-gray-400">智能直播运营系统</p>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed mb-6 max-w-md">
                专注于直播行业的AI智能化解决方案，让每一次直播都更加安全、高效、盈利。
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">产品功能</h4>
              <ul className="space-y-2 text-gray-400">
                <li>实时话术监控</li>
                <li>智能违规检测</li>
                <li>AI话术复盘</li>
                <li>智能投流建议</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">支持与服务</h4>
              <ul className="space-y-2 text-gray-400">
                <li>在线客服</li>
                <li>技术支持</li>
                <li>使用教程</li>
                <li>API文档</li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 mt-12 text-center text-gray-400">
            <p>&copy; 2024 海豚智投AI. 保留所有权利.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};