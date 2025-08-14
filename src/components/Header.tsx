import React from 'react';
import { LogOut, User, Bell, Settings, ChevronDown, Moon, Sun, Globe, HelpCircle, Shield, Palette } from 'lucide-react';
import type { User as UserType } from '../types';

interface HeaderProps {
  user: UserType | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  const [showSettingsMenu, setShowSettingsMenu] = React.useState(false);
  const [theme, setTheme] = React.useState<'light' | 'dark' | 'auto'>('light');
  const [language, setLanguage] = React.useState('zh-CN');
  const [notifications, setNotifications] = React.useState(true);

  const handleSettingsClick = () => {
    setShowSettingsMenu(!showSettingsMenu);
  };

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'auto') => {
    setTheme(newTheme);
    // 这里可以添加实际的主题切换逻辑
  };

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage);
    // 这里可以添加实际的语言切换逻辑
  };

  // 点击外部关闭菜单
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showSettingsMenu && !target.closest('.settings-menu')) {
        setShowSettingsMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettingsMenu]);

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">海</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">海豚智投AI</h1>
                <p className="text-xs text-gray-500">智能直播运营系统</p>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {user && (
              <>
                {/* Notifications */}
                <button className="relative p-2 text-gray-400 hover:text-gray-600 transition-colors">
                  <Bell size={20} />
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    3
                  </span>
                </button>

                {/* Settings */}
                <div className="relative settings-menu">
                  <button 
                    onClick={handleSettingsClick}
                    className={`p-2 transition-colors ${
                      showSettingsMenu 
                        ? 'text-blue-600 bg-blue-50 rounded-lg' 
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    <Settings size={20} />
                  </button>

                  {/* Settings Dropdown Menu */}
                  {showSettingsMenu && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200/50 z-50 backdrop-blur-sm">
                      <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="text-lg font-semibold text-gray-900">系统设置</h3>
                          <button
                            onClick={() => setShowSettingsMenu(false)}
                            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="space-y-6">
                          {/* 主题设置 */}
                          <div>
                            <div className="flex items-center space-x-2 mb-3">
                              <Palette size={16} className="text-blue-500" />
                              <span className="text-sm font-medium text-gray-700">主题模式</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              {[
                                { key: 'light', label: '浅色', icon: Sun },
                                { key: 'dark', label: '深色', icon: Moon },
                                { key: 'auto', label: '自动', icon: Globe }
                              ].map(({ key, label, icon: Icon }) => (
                                <button
                                  key={key}
                                  onClick={() => handleThemeChange(key as any)}
                                  className={`flex flex-col items-center p-3 rounded-lg border transition-all duration-200 ${
                                    theme === key
                                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                                  }`}
                                >
                                  <Icon size={16} className="mb-1" />
                                  <span className="text-xs font-medium">{label}</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* 语言设置 */}
                          <div>
                            <div className="flex items-center space-x-2 mb-3">
                              <Globe size={16} className="text-green-500" />
                              <span className="text-sm font-medium text-gray-700">语言设置</span>
                            </div>
                            <select
                              value={language}
                              onChange={(e) => handleLanguageChange(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            >
                              <option value="zh-CN">简体中文</option>
                              <option value="zh-TW">繁體中文</option>
                              <option value="en-US">English</option>
                              <option value="ja-JP">日本語</option>
                              <option value="ko-KR">한국어</option>
                            </select>
                          </div>

                          {/* 通知设置 */}
                          <div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <Bell size={16} className="text-orange-500" />
                                <span className="text-sm font-medium text-gray-700">推送通知</span>
                              </div>
                              <button
                                onClick={() => setNotifications(!notifications)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  notifications ? 'bg-blue-500' : 'bg-gray-300'
                                }`}
                              >
                                <span
                                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                    notifications ? 'translate-x-6' : 'translate-x-1'
                                  }`}
                                />
                              </button>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">接收违规检测和系统通知</p>
                          </div>

                          {/* 快捷操作 */}
                          <div className="border-t border-gray-200 pt-4">
                            <div className="space-y-2">
                              <button className="w-full flex items-center space-x-3 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                                <Shield size={16} className="text-purple-500" />
                                <span>隐私与安全</span>
                              </button>
                              <button className="w-full flex items-center space-x-3 px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                                <HelpCircle size={16} className="text-blue-500" />
                                <span>帮助与支持</span>
                              </button>
                            </div>
                          </div>

                          {/* 版本信息 */}
                          <div className="border-t border-gray-200 pt-4">
                            <div className="text-center">
                              <p className="text-xs text-gray-500">海豚智投AI v2.1.0</p>
                              <p className="text-xs text-gray-400 mt-1">© 2024 All Rights Reserved</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* User Menu */}
                <div className="flex items-center space-x-3 px-3 py-2 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full" />
                    ) : (
                      <User size={16} className="text-white" />
                    )}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.account}</p>
                  </div>
                  <button
                    onClick={onLogout}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                    title="退出登录"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
        {/* 中间标语 */}
        <div className="hidden lg:flex items-center justify-center flex-1">
          <div className="inline-flex items-center px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-2 animate-pulse"></span>
            AI智能监控 • 实时保护 • 智能优化
          </div>
        </div>

    </header>
  );
};