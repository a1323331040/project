import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, CheckCircle, Shield, Brain, TrendingUp } from 'lucide-react';
import type { User } from '../types';
import { authApi, TokenManager, ErrorHandler } from '../api';

interface LoginPageProps {
  onLogin: (user: User) => void;
  onBack: () => void;
  onSwitchToRegister: () => void;
  onSwitchToForgotPassword: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onBack, onSwitchToRegister, onSwitchToForgotPassword }) => {
  const [formData, setFormData] = useState({
    account: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // 调用登录API
      const response = await authApi.login({
        account: formData.account,
        password: formData.password
      });

      // 保存认证信息
      TokenManager.setTokens(response.data.token, response.data.refresh_token);
      TokenManager.setUser(response.data.user);

      // 转换为组件需要的User类型
      const user: User = {
        id: response.data.user.id,
        name: response.data.user.name,
        avatar: response.data.user.avatar || '',
        account: response.data.user.phone || response.data.user.email || formData.account
      };

      onLogin(user);
    } catch (error) {
      ErrorHandler.handle(error, '登录');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex">
      {/* Left Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <button 
              onClick={onBack}
              className="inline-flex items-center space-x-3 mb-6 hover:bg-gray-100 px-4 py-2 rounded-lg transition-colors"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-xl">海</span>
              </div>
              <div className="text-left">
                <h1 className="text-2xl font-bold text-gray-900">海豚智投AI</h1>
                <p className="text-sm text-gray-500">智能直播运营系统</p>
              </div>
            </button>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-8 border border-gray-200/50">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">欢迎回来</h2>
              <p className="text-gray-600">登录您的视频号助手账号</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="account" className="block text-sm font-medium text-gray-700 mb-2">
                  账号/邮箱
                </label>
                <input
                  type="text"
                  id="account"
                  name="account"
                  value={formData.account}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/80"
                  placeholder="请输入账号或邮箱"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  密码
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/80 pr-12"
                    placeholder="请输入密码"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:ring-blue-500/25 transition-all duration-300 transform hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed font-medium text-lg flex items-center justify-center"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    登录中...
                  </>
                ) : (
                  '登录'
                )}
              </button>
            </form>

            <div className="text-center mt-4">
              <button 
                onClick={onSwitchToForgotPassword}
                className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
              >
                忘记密码？
              </button>
            </div>

            <div className="text-center mt-6">
              <p className="text-sm text-gray-500">
                还没有账号？
                <button 
                  onClick={onSwitchToRegister}
                  className="text-blue-500 hover:text-blue-600 font-medium ml-1"
                >
                  立即注册
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Features */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 p-12 items-center justify-center relative">
        {/* Dark overlay for better text contrast */}
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="text-white max-w-lg">
          <h3 className="text-3xl font-bold mb-8 relative z-10 text-shadow-lg">智能直播运营，从这里开始</h3>
          
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 relative z-10">
                <Shield size={24} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold mb-2 text-white text-shadow">实时违规监控</h4>
                <p className="text-white/90 text-sm font-medium">毫秒级检测违规内容，全屏警示保护账号安全</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 relative z-10">
                <Brain size={24} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold mb-2 text-white text-shadow">AI智能分析</h4>
                <p className="text-white/90 text-sm font-medium">深度话术复盘，提供专业优化建议</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 relative z-10">
                <TrendingUp size={24} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold mb-2 text-white text-shadow">智能投流建议</h4>
                <p className="text-white/90 text-sm font-medium">基于实时数据分析，精准投流策略推荐</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 relative z-10">
                <CheckCircle size={24} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold mb-2 text-white text-shadow">99.9%准确率</h4>
                <p className="text-white/90 text-sm font-medium">高精度话术识别，延迟小于200ms</p>
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30 relative z-10">
            <div className="text-sm text-white/80 mb-2 font-medium">用户好评</div>
            <div className="text-lg font-bold mb-2 text-white text-shadow">"直播效率提升了300%，再也不用担心违规了！"</div>
            <div className="text-sm text-white/90 font-medium">- 某知名品牌直播运营总监</div>
          </div>
        </div>
      </div>
    </div>
  );
};