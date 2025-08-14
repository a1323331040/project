import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { ForgotPasswordPage } from './components/ForgotPasswordPage';
import { Dashboard } from './components/Dashboard';
import type { User } from './types';

function App() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<'home' | 'login' | 'register' | 'forgot-password' | 'dashboard'>('home');

  const handleLogin = (userData: User) => {
    login(userData);
    setCurrentPage('dashboard');
  };

  const handleRegister = (userData: User) => {
    login(userData);
    setCurrentPage('dashboard');
  };

  const handlePasswordReset = (userData: User) => {
    login(userData);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    logout();
    setCurrentPage('home');
  };

  const handleShowLogin = () => {
    setCurrentPage('login');
  };

  const handleShowRegister = () => {
    setCurrentPage('register');
  };

  const handleShowForgotPassword = () => {
    setCurrentPage('forgot-password');
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white font-bold text-2xl">海</span>
          </div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated && user && currentPage === 'dashboard') {
    return (
      <div className="min-h-screen">
        <Header user={user} onLogout={handleLogout} />
        <Dashboard user={user} />
      </div>
    );
  }

  if (currentPage === 'login') {
    return (
      <LoginPage 
        onLogin={handleLogin} 
        onBack={handleBackToHome}
        onSwitchToRegister={handleShowRegister}
        onSwitchToForgotPassword={handleShowForgotPassword}
      />
    );
  }

  if (currentPage === 'register') {
    return (
      <RegisterPage 
        onRegister={handleRegister} 
        onBack={handleBackToHome}
        onSwitchToLogin={handleShowLogin}
      />
    );
  }

  if (currentPage === 'forgot-password') {
    return (
      <ForgotPasswordPage 
        onPasswordReset={handlePasswordReset} 
        onBack={handleBackToHome}
        onSwitchToLogin={handleShowLogin}
      />
    );
  }

  return (
    <HomePage 
      onLogin={handleShowLogin} 
      onRegister={handleShowRegister}
    />
  );
}

export default App;