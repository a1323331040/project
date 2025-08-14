import React, { useState } from 'react';
import { ArrowLeft, Phone, MessageSquare, Eye, EyeOff, Loader2, CheckCircle, Shield, Brain, TrendingUp } from 'lucide-react';
import type { User } from '../types';
import { authApi, TokenManager, ErrorHandler } from '../api';

interface RegisterPageProps {
  onRegister: (user: User) => void;
  onBack: () => void;
  onSwitchToLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onRegister, onBack, onSwitchToLogin }) => {
  const [step, setStep] = useState<'phone' | 'verify' | 'info'>('phone');
  const [formData, setFormData] = useState({
    phone: '',
    verifyCode: '',
    name: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 发送验证码
  const handleSendCode = async () => {
    if (!validatePhone(formData.phone)) {
      setErrors({ phone: '请输入正确的手机号码' });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      // 调用发送验证码API
      await authApi.sendCode({
        phone: formData.phone,
        type: 'register'
      });
      
      setStep('verify');
      
      // 开始倒计时
      setCountdown(60);
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (error) {
      ErrorHandler.handle(error, '发送验证码');
    } finally {
      setIsLoading(false);
    }
  };

  // 验证手机号
  const validatePhone = (phone: string) => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  // 验证验证码（简单前端验证，实际验证在注册时进行）
  const handleVerifyCode = async () => {
    if (formData.verifyCode.length !== 6) {
      setErrors({ verifyCode: '请输入6位验证码' });
      return;
    }

    setIsLoading(true);
    setErrors({});

    // 简单的前端验证，实际验证在注册API中进行
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setIsLoading(false);
    setStep('info');
  };

  // 完成注册
  const handleCompleteRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证表单
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = '请输入姓名';
    }
    
    if (formData.password.length < 6) {
      newErrors.password = '密码至少6位';
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = '两次密码输入不一致';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      // 调用注册API
      const response = await authApi.register({
        phone: formData.phone,
        password: formData.password,
        name: formData.name,
        verify_code: formData.verifyCode
      });

      // 保存认证信息
      TokenManager.setTokens(response.data.token, response.data.refresh_token);
      TokenManager.setUser(response.data.user);

      // 转换为组件需要的User类型
      const user: User = {
        id: response.data.user.id,
        name: response.data.user.name,
        avatar: response.data.user.avatar || '',
        account: response.data.user.phone || formData.phone
      };

      onRegister(user);
    } catch (error) {
      ErrorHandler.handle(error, '注册');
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
    
    // 清除对应字段的错误
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const renderPhoneStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">手机号注册</h2>
        <p className="text-gray-600">请输入您的手机号码</p>
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
          手机号码
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Phone size={20} className="text-gray-400" />
          </div>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleInputChange}
            className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/80 ${
              errors.phone ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="请输入手机号码"
            maxLength={11}
          />
        </div>
        {errors.phone && (
          <p className="mt-2 text-sm text-red-600">{errors.phone}</p>
        )}
      </div>

      <button
        onClick={handleSendCode}
        disabled={isLoading || !formData.phone}
        className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:ring-blue-500/25 transition-all duration-300 transform hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed font-medium text-lg flex items-center justify-center"
      >
        {isLoading ? (
          <>
            <Loader2 size={20} className="animate-spin mr-2" />
            发送中...
          </>
        ) : (
          '发送验证码'
        )}
      </button>
    </div>
  );

  const renderVerifyStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <MessageSquare size={32} className="text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">验证手机号</h2>
        <p className="text-gray-600">
          验证码已发送至 <span className="font-medium text-gray-900">{formData.phone}</span>
        </p>
      </div>

      <div>
        <label htmlFor="verifyCode" className="block text-sm font-medium text-gray-700 mb-2">
          验证码
        </label>
        <input
          type="text"
          id="verifyCode"
          name="verifyCode"
          value={formData.verifyCode}
          onChange={handleInputChange}
          className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/80 text-center text-2xl tracking-widest ${
            errors.verifyCode ? 'border-red-300' : 'border-gray-300'
          }`}
          placeholder="请输入6位验证码"
          maxLength={6}
        />
        {errors.verifyCode && (
          <p className="mt-2 text-sm text-red-600">{errors.verifyCode}</p>
        )}
      </div>

      <div className="flex space-x-3">
        <button
          onClick={() => setStep('phone')}
          className="flex-1 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors font-medium"
        >
          重新输入
        </button>
        <button
          onClick={handleVerifyCode}
          disabled={isLoading || formData.verifyCode.length !== 6}
          className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:ring-blue-500/25 transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed font-medium flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <Loader2 size={20} className="animate-spin mr-2" />
              验证中...
            </>
          ) : (
            '验证'
          )}
        </button>
      </div>

      {countdown > 0 ? (
        <p className="text-center text-sm text-gray-500">
          {countdown}秒后可重新发送
        </p>
      ) : (
        <button
          onClick={handleSendCode}
          className="w-full text-center text-sm text-blue-500 hover:text-blue-600 transition-colors"
        >
          重新发送验证码
        </button>
      )}
    </div>
  );

  const renderInfoStep = () => (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={32} className="text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">完善信息</h2>
        <p className="text-gray-600">请设置您的账户信息</p>
      </div>

      <form onSubmit={handleCompleteRegister} className="space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            姓名
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/80 ${
              errors.name ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="请输入您的姓名"
          />
          {errors.name && (
            <p className="mt-2 text-sm text-red-600">{errors.name}</p>
          )}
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
              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/80 pr-12 ${
                errors.password ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="请设置密码（至少6位）"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-2 text-sm text-red-600">{errors.password}</p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
            确认密码
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white/80 pr-12 ${
                errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="请再次输入密码"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-2 text-sm text-red-600">{errors.confirmPassword}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 focus:ring-4 focus:ring-blue-500/25 transition-all duration-300 transform hover:scale-105 disabled:opacity-70 disabled:cursor-not-allowed font-medium text-lg flex items-center justify-center"
        >
          {isLoading ? (
            <>
              <Loader2 size={20} className="animate-spin mr-2" />
              注册中...
            </>
          ) : (
            '完成注册'
          )}
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex">
      {/* Left Panel - Registration Form */}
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
            {step === 'phone' && renderPhoneStep()}
            {step === 'verify' && renderVerifyStep()}
            {step === 'info' && renderInfoStep()}

            <div className="text-center mt-6">
              <p className="text-sm text-gray-500">
                已有账号？
                <button 
                  onClick={onSwitchToLogin}
                  className="text-blue-500 hover:text-blue-600 font-medium ml-1"
                >
                  立即登录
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
          <h3 className="text-3xl font-bold mb-8 relative z-10 text-shadow-lg">加入海豚智投AI，开启智能直播新时代</h3>
          
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 relative z-10">
                <Shield size={24} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold mb-2 text-white text-shadow">安全可靠</h4>
                <p className="text-white/90 text-sm font-medium">手机号验证注册，账户信息安全保护</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 relative z-10">
                <Brain size={24} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold mb-2 text-white text-shadow">智能体验</h4>
                <p className="text-white/90 text-sm font-medium">AI驱动的个性化直播运营解决方案</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/30 backdrop-blur-sm rounded-xl flex items-center justify-center flex-shrink-0 relative z-10">
                <TrendingUp size={24} />
              </div>
              <div className="relative z-10">
                <h4 className="font-bold mb-2 text-white text-shadow">效果显著</h4>
                <p className="text-white/90 text-sm font-medium">平均提升转化率300%，违规率降低95%</p>
              </div>
            </div>
          </div>

          <div className="mt-12 p-6 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30 relative z-10">
            <div className="text-sm text-white/80 mb-2 font-medium">新用户福利</div>
            <div className="text-lg font-bold mb-2 text-white text-shadow">"注册即享7天免费试用，体验完整功能！"</div>
            <div className="text-sm text-white/90 font-medium">- 零风险体验，满意再付费</div>
          </div>
        </div>
      </div>
    </div>
  );
};