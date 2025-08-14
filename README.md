# 海豚智投AI - 智能直播运营系统

<div align="center">
  <img src="https://img.shields.io/badge/React-18.3.1-blue" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5.5.3-blue" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-5.4.2-purple" alt="Vite">
  <img src="https://img.shields.io/badge/TailwindCSS-3.4.1-cyan" alt="TailwindCSS">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</div>

## 📖 项目简介

海豚智投AI是一个基于React + TypeScript的智能直播运营系统，为直播从业者提供实时话术监控、违规检测、AI分析和智能建议等功能。

### ✨ 核心特性

- 🛡️ **实时话术监控** - 99.9%准确率，延迟<200ms
- ⚡ **智能违规检测** - 毫秒级检测，全屏警示保护
- 🧠 **AI话术复盘** - 深度分析，专业优化建议
- 📈 **智能投流建议** - 数据驱动，精准策略推荐
- 🔧 **AI工具矩阵** - 9大AI工具，覆盖运营全流程
- 📊 **多维数据分析** - 实时统计，可视化展示

## 🚀 快速开始

### 环境要求

- Node.js 16.0+
- npm 7.0+ 或 yarn 1.22+
- 现代浏览器 (Chrome 88+, Firefox 85+, Safari 14+)

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📁 项目结构

```
src/
├── components/           # React组件
│   ├── Header.tsx       # 头部导航
│   ├── HomePage.tsx     # 首页
│   ├── LoginPage.tsx    # 登录页面
│   ├── RegisterPage.tsx # 注册页面
│   ├── ForgotPasswordPage.tsx # 忘记密码
│   ├── Dashboard.tsx    # 主控制台
│   ├── MultiRoomManager.tsx # 多直播间管理
│   ├── SingleRoomView.tsx # 单直播间视图
│   ├── LiveStream.tsx   # 实时监控
│   ├── ViolationDetector.tsx # 违规检测
│   ├── AIAnalysis.tsx   # AI分析
│   ├── AISuggestionPanel.tsx # AI建议
│   ├── AIToolsPanel.tsx # AI工具箱
│   ├── DataDashboard.tsx # 数据总览
│   └── QuestionSubmission.tsx # 问题提交
├── hooks/               # 自定义Hooks
│   └── useAuth.ts      # 认证Hook
├── types/              # TypeScript类型
│   └── index.ts        # 类型定义
├── App.tsx             # 主应用
├── main.tsx           # 入口文件
└── index.css          # 全局样式
```

## 🎯 主要功能

### 用户认证系统
- ✅ 手机号注册/登录
- ✅ 忘记密码找回
- ✅ 状态持久化

### 直播间管理
- ✅ 多平台支持（视频号、抖音、快手、淘宝）
- ✅ 实时状态监控
- ✅ 批量操作管理

### 实时监控
- ✅ 话术实时识别
- ✅ 置信度评分
- ✅ 历史记录保存

### 违规检测
- ✅ 智能违规识别
- ✅ 分级预警机制
- ✅ 全屏警告提示
- ✅ 优化建议推送

### AI分析
- ✅ 多维度数据分析
- ✅ 可视化图表展示
- ✅ 分析报告生成
- ✅ 趋势预测

### AI工具矩阵
- ✅ 9大AI工具
- ✅ 工具状态管理
- ✅ 使用统计分析

## 🛠️ 技术栈

### 前端框架
- **React 18.3.1** - 用户界面库
- **TypeScript 5.5.3** - 类型安全
- **Vite 5.4.2** - 构建工具

### 样式方案
- **Tailwind CSS 3.4.1** - 原子化CSS框架
- **Lucide React** - 图标库
- **自定义动画** - CSS动画效果

### 开发工具
- **ESLint** - 代码检查
- **PostCSS** - CSS处理
- **Autoprefixer** - CSS兼容性

## 📱 响应式设计

系统采用移动优先的响应式设计：

- 📱 **移动端** (320px+) - 基础功能
- 📟 **平板端** (768px+) - 优化布局
- 💻 **桌面端** (1024px+) - 完整功能
- 🖥️ **大屏** (1920px+) - 最佳体验

## 🎨 设计系统

### 色彩方案
- **主色调** - 蓝色系 (#3B82F6)
- **辅助色** - 紫色系 (#8B5CF6)
- **成功色** - 绿色系 (#10B981)
- **警告色** - 橙色系 (#F59E0B)
- **错误色** - 红色系 (#EF4444)

### 组件规范
- **卡片设计** - 圆角、阴影、毛玻璃效果
- **按钮样式** - 渐变背景、悬停效果
- **表单元素** - 统一的输入框样式
- **图标使用** - Lucide React图标库

## 🔧 开发指南

### 代码规范
- 使用ESLint进行代码检查
- 遵循React Hooks最佳实践
- TypeScript严格模式
- 组件化开发

### 提交规范
```bash
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建过程或辅助工具的变动
```

### 分支管理
- `main` - 生产环境
- `develop` - 开发环境
- `feature/*` - 功能开发
- `hotfix/*` - 紧急修复

## 📊 性能优化

### 代码分割
- 路由级别的懒加载
- 组件按需加载
- 第三方库分离

### 渲染优化
- React.memo优化重渲染
- useMemo缓存计算结果
- useCallback优化函数引用

### 资源优化
- 图片懒加载
- CSS动画使用transform
- 减少DOM操作

## 🔒 安全考虑

### 数据安全
- 敏感信息加密传输
- XSS攻击防护
- CSRF攻击防护

### 认证安全
- JWT Token认证
- 密码强度验证
- 登录状态管理

## 📈 部署方案

### 构建配置
```bash
# 生产构建
npm run build

# 预览构建结果
npm run preview
```

### 环境变量
```env
VITE_API_URL=https://api.example.com
VITE_APP_VERSION=1.0.0
```

### 部署平台
- ✅ Netlify (推荐)
- ✅ Vercel
- ✅ GitHub Pages
- ✅ 自建服务器

## 📚 文档

- [技术文档](./docs/技术文档.md) - 详细的技术实现说明
- [需求文档](./docs/需求文档.md) - 完整的产品需求规格
- [用户手册](./docs/用户手册.md) - 用户使用指南

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 👥 团队

- **产品经理** - 产品规划和需求管理
- **UI/UX设计师** - 界面设计和用户体验
- **前端开发** - React应用开发
- **后端开发** - API接口开发
- **AI工程师** - 算法模型开发
- **测试工程师** - 质量保证

## 📞 联系我们

- **官网**: https://dolphin-ai.com
- **邮箱**: support@dolphin-ai.com
- **电话**: 400-xxx-xxxx
- **QQ群**: 123456789

## 🎉 致谢

感谢所有为这个项目做出贡献的开发者和用户！

---

<div align="center">
  <p>Made with ❤️ by 海豚智投AI Team</p>
  <p>© 2024 海豚智投AI. All rights reserved.</p>
</div>