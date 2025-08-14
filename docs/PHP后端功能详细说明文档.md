# 海豚智投AI - PHP后端功能详细说明文档

## 文档说明
本文档专为PHP后端开发人员编写，基于PHP8.0、ThinkPHP6框架和MySQL5.7.44数据库，提供详细的功能规格说明、数据库设计、业务逻辑和接口实现指导。

---

## 1. 技术架构

### 1.1 技术栈
- **后端框架**: ThinkPHP 6.1+
- **PHP版本**: PHP 8.0+
- **数据库**: MySQL 5.7.44
- **缓存**: Redis 6.0+
- **队列**: ThinkPHP Queue + Redis
- **WebSocket**: Workerman
- **文件存储**: 阿里云OSS
- **日志**: ThinkPHP Log

### 1.2 项目结构
```
app/
├── controller/          # 控制器
│   ├── Auth.php        # 认证控制器
│   ├── Room.php        # 直播间控制器
│   ├── Monitor.php     # 监控控制器
│   ├── Analysis.php    # 分析控制器
│   ├── Tool.php        # AI工具控制器
│   └── User.php        # 用户控制器
├── model/              # 模型
│   ├── User.php        # 用户模型
│   ├── LiveRoom.php    # 直播间模型
│   ├── ScriptRecord.php # 话术记录模型
│   ├── ViolationRecord.php # 违规记录模型
│   └── ...
├── service/            # 服务层
│   ├── AuthService.php # 认证服务
│   ├── MonitorService.php # 监控服务
│   ├── AiService.php   # AI服务
│   └── ...
├── validate/           # 验证器
├── middleware/         # 中间件
├── common.php         # 公共函数
config/
├── database.php       # 数据库配置
├── cache.php         # 缓存配置
├── queue.php         # 队列配置
└── ...
```

---

## 2. 数据库设计

### 2.1 用户相关表

#### 2.1.1 用户表 (users)
```sql
CREATE TABLE `users` (
  `id` varchar(32) NOT NULL COMMENT '用户ID',
  `name` varchar(50) NOT NULL COMMENT '用户姓名',
  `phone` varchar(20) NOT NULL COMMENT '手机号',
  `email` varchar(100) DEFAULT NULL COMMENT '邮箱',
  `password_hash` varchar(255) NOT NULL COMMENT '密码哈希',
  `avatar` varchar(500) DEFAULT NULL COMMENT '头像URL',
  `plan` enum('free','professional','enterprise') DEFAULT 'free' COMMENT '套餐类型',
  `plan_expiry` datetime DEFAULT NULL COMMENT '套餐到期时间',
  `status` enum('active','inactive','suspended') DEFAULT 'active' COMMENT '用户状态',
  `last_login_at` datetime DEFAULT NULL COMMENT '最后登录时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` datetime DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_phone` (`phone`),
  UNIQUE KEY `uk_email` (`email`),
  KEY `idx_status` (`status`),
  KEY `idx_plan` (`plan`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';
```

#### 2.1.2 用户会话表 (user_sessions)
```sql
CREATE TABLE `user_sessions` (
  `id` varchar(32) NOT NULL COMMENT '会话ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `token_hash` varchar(255) NOT NULL COMMENT 'Token哈希',
  `refresh_token_hash` varchar(255) NOT NULL COMMENT '刷新Token哈希',
  `device_info` text COMMENT '设备信息JSON',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'IP地址',
  `expires_at` datetime NOT NULL COMMENT '过期时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_token_hash` (`token_hash`),
  KEY `idx_expires_at` (`expires_at`),
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户会话表';
```

#### 2.1.3 验证码表 (verify_codes)
```sql
CREATE TABLE `verify_codes` (
  `id` varchar(32) NOT NULL COMMENT '验证码ID',
  `phone` varchar(20) NOT NULL COMMENT '手机号',
  `code` varchar(10) NOT NULL COMMENT '验证码',
  `type` enum('register','reset_password','login') NOT NULL COMMENT '验证码类型',
  `used` tinyint(1) DEFAULT '0' COMMENT '是否已使用',
  `expires_at` datetime NOT NULL COMMENT '过期时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_phone_type` (`phone`,`type`),
  KEY `idx_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='验证码表';
```

### 2.2 直播间相关表

#### 2.2.1 直播间表 (live_rooms)
```sql
CREATE TABLE `live_rooms` (
  `id` varchar(32) NOT NULL COMMENT '直播间ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `name` varchar(100) NOT NULL COMMENT '直播间名称',
  `platform` enum('wechat','douyin','kuaishou','taobao') NOT NULL COMMENT '直播平台',
  `platform_room_id` varchar(100) DEFAULT NULL COMMENT '平台直播间ID',
  `status` enum('live','offline','connecting','error') DEFAULT 'offline' COMMENT '直播状态',
  `avatar` varchar(500) DEFAULT NULL COMMENT '直播间头像',
  `description` text COMMENT '直播间描述',
  `current_viewers` int DEFAULT '0' COMMENT '当前观看人数',
  `total_viewers` int DEFAULT '0' COMMENT '累计观看人数',
  `current_revenue` decimal(10,2) DEFAULT '0.00' COMMENT '当前收益',
  `total_revenue` decimal(10,2) DEFAULT '0.00' COMMENT '累计收益',
  `violation_count` int DEFAULT '0' COMMENT '违规次数',
  `config` text COMMENT '配置信息JSON',
  `last_live_at` datetime DEFAULT NULL COMMENT '最后直播时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted_at` datetime DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_platform` (`platform`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_rooms_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播间表';
```

#### 2.2.2 直播间统计表 (room_statistics)
```sql
CREATE TABLE `room_statistics` (
  `id` varchar(32) NOT NULL COMMENT '统计ID',
  `room_id` varchar(32) NOT NULL COMMENT '直播间ID',
  `date` date NOT NULL COMMENT '统计日期',
  `live_duration` int DEFAULT '0' COMMENT '直播时长(秒)',
  `max_viewers` int DEFAULT '0' COMMENT '最高观看人数',
  `avg_viewers` decimal(8,2) DEFAULT '0.00' COMMENT '平均观看人数',
  `total_scripts` int DEFAULT '0' COMMENT '话术总数',
  `violation_scripts` int DEFAULT '0' COMMENT '违规话术数',
  `revenue` decimal(10,2) DEFAULT '0.00' COMMENT '当日收益',
  `conversion_rate` decimal(5,4) DEFAULT '0.0000' COMMENT '转化率',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_room_date` (`room_id`,`date`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_date` (`date`),
  CONSTRAINT `fk_statistics_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='直播间统计表';
```

### 2.3 监控相关表

#### 2.3.1 监控会话表 (monitoring_sessions)
```sql
CREATE TABLE `monitoring_sessions` (
  `id` varchar(32) NOT NULL COMMENT '会话ID',
  `room_id` varchar(32) NOT NULL COMMENT '直播间ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `status` enum('active','stopped','error') DEFAULT 'active' COMMENT '会话状态',
  `config` text COMMENT '监控配置JSON',
  `start_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '开始时间',
  `end_time` datetime DEFAULT NULL COMMENT '结束时间',
  `total_scripts` int DEFAULT '0' COMMENT '总话术数',
  `violation_scripts` int DEFAULT '0' COMMENT '违规话术数',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_start_time` (`start_time`),
  CONSTRAINT `fk_sessions_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_sessions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='监控会话表';
```

#### 2.3.2 话术记录表 (script_records)
```sql
CREATE TABLE `script_records` (
  `id` varchar(32) NOT NULL COMMENT '记录ID',
  `session_id` varchar(32) NOT NULL COMMENT '会话ID',
  `room_id` varchar(32) NOT NULL COMMENT '直播间ID',
  `content` text NOT NULL COMMENT '话术内容',
  `confidence` decimal(5,4) NOT NULL COMMENT '置信度',
  `is_violation` tinyint(1) DEFAULT '0' COMMENT '是否违规',
  `violation_level` enum('low','medium','high') DEFAULT NULL COMMENT '违规级别',
  `violation_types` text COMMENT '违规类型列表JSON',
  `audio_url` varchar(500) DEFAULT NULL COMMENT '音频文件URL',
  `timestamp` datetime NOT NULL COMMENT '话术时间戳',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_session_id` (`session_id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_is_violation` (`is_violation`),
  KEY `idx_timestamp` (`timestamp`),
  CONSTRAINT `fk_scripts_session` FOREIGN KEY (`session_id`) REFERENCES `monitoring_sessions` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_scripts_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='话术记录表';
```

#### 2.3.3 违规记录表 (violation_records)
```sql
CREATE TABLE `violation_records` (
  `id` varchar(32) NOT NULL COMMENT '违规ID',
  `script_id` varchar(32) NOT NULL COMMENT '话术记录ID',
  `room_id` varchar(32) NOT NULL COMMENT '直播间ID',
  `session_id` varchar(32) NOT NULL COMMENT '会话ID',
  `violation_type` varchar(50) NOT NULL COMMENT '违规类型',
  `level` enum('low','medium','high') NOT NULL COMMENT '违规级别',
  `matched_keywords` text COMMENT '匹配的违规关键词JSON',
  `original_text` text NOT NULL COMMENT '原始话术',
  `suggestion` text DEFAULT NULL COMMENT '优化建议',
  `status` enum('pending','resolved','ignored') DEFAULT 'pending' COMMENT '处理状态',
  `resolved_at` datetime DEFAULT NULL COMMENT '处理时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_script_id` (`script_id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_violation_type` (`violation_type`),
  KEY `idx_level` (`level`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_violations_script` FOREIGN KEY (`script_id`) REFERENCES `script_records` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_violations_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_violations_session` FOREIGN KEY (`session_id`) REFERENCES `monitoring_sessions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='违规记录表';
```

### 2.4 AI分析相关表

#### 2.4.1 分析报告表 (analysis_reports)
```sql
CREATE TABLE `analysis_reports` (
  `id` varchar(32) NOT NULL COMMENT '报告ID',
  `room_id` varchar(32) NOT NULL COMMENT '直播间ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `type` enum('daily','weekly','monthly','custom') NOT NULL COMMENT '报告类型',
  `start_date` date NOT NULL COMMENT '开始日期',
  `end_date` date NOT NULL COMMENT '结束日期',
  `status` enum('generating','completed','failed') DEFAULT 'generating' COMMENT '生成状态',
  `summary` text COMMENT '报告摘要JSON',
  `analysis_data` text COMMENT '分析数据JSON',
  `suggestions` text COMMENT '优化建议JSON',
  `file_url` varchar(500) DEFAULT NULL COMMENT '报告文件URL',
  `generated_at` datetime DEFAULT NULL COMMENT '生成完成时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_date_range` (`start_date`,`end_date`),
  CONSTRAINT `fk_reports_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reports_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='分析报告表';
```

#### 2.4.2 AI建议表 (ai_suggestions)
```sql
CREATE TABLE `ai_suggestions` (
  `id` varchar(32) NOT NULL COMMENT '建议ID',
  `room_id` varchar(32) DEFAULT NULL COMMENT '直播间ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `type` enum('realtime','diagnostic','optimization') NOT NULL COMMENT '建议类型',
  `category` varchar(50) NOT NULL COMMENT '建议分类',
  `title` varchar(200) NOT NULL COMMENT '建议标题',
  `content` text NOT NULL COMMENT '建议内容',
  `priority` enum('low','medium','high') DEFAULT 'medium' COMMENT '优先级',
  `is_actionable` tinyint(1) DEFAULT '1' COMMENT '是否可执行',
  `related_data` text COMMENT '相关数据JSON',
  `status` enum('active','applied','dismissed') DEFAULT 'active' COMMENT '建议状态',
  `applied_at` datetime DEFAULT NULL COMMENT '应用时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_priority` (`priority`),
  KEY `idx_status` (`status`),
  CONSTRAINT `fk_suggestions_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_suggestions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI建议表';
```

### 2.5 用户问题相关表

#### 2.5.1 用户问题表 (user_questions)
```sql
CREATE TABLE `user_questions` (
  `id` varchar(32) NOT NULL COMMENT '问题ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `room_id` varchar(32) DEFAULT NULL COMMENT '关联直播间ID',
  `question` text NOT NULL COMMENT '问题内容',
  `category` enum('conversion','traffic','content','technical','other') NOT NULL COMMENT '问题分类',
  `priority` enum('low','medium','high') DEFAULT 'medium' COMMENT '优先级',
  `status` enum('pending','analyzing','resolved') DEFAULT 'pending' COMMENT '处理状态',
  `ai_response` text DEFAULT NULL COMMENT 'AI回复',
  `context_data` text COMMENT '上下文数据JSON',
  `analysis_duration` int DEFAULT NULL COMMENT '分析耗时(秒)',
  `resolved_at` datetime DEFAULT NULL COMMENT '解决时间',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_category` (`category`),
  KEY `idx_status` (`status`),
  KEY `idx_priority` (`priority`),
  CONSTRAINT `fk_questions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_questions_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户问题表';
```

### 2.6 AI工具相关表

#### 2.6.1 AI工具表 (ai_tools)
```sql
CREATE TABLE `ai_tools` (
  `id` varchar(32) NOT NULL COMMENT '工具ID',
  `name` varchar(100) NOT NULL COMMENT '工具名称',
  `description` text DEFAULT NULL COMMENT '工具描述',
  `category` enum('monitoring','content','analysis','automation') NOT NULL COMMENT '工具分类',
  `icon` varchar(100) DEFAULT NULL COMMENT '图标名称',
  `status` enum('active','inactive','maintenance') DEFAULT 'active' COMMENT '工具状态',
  `is_premium` tinyint(1) DEFAULT '0' COMMENT '是否付费功能',
  `config_schema` text COMMENT '配置参数结构JSON',
  `default_config` text COMMENT '默认配置JSON',
  `api_endpoint` varchar(200) DEFAULT NULL COMMENT 'API端点',
  `version` varchar(20) DEFAULT '1.0.0' COMMENT '版本号',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_category` (`category`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='AI工具表';
```

#### 2.6.2 工具使用记录表 (tool_usage_records)
```sql
CREATE TABLE `tool_usage_records` (
  `id` varchar(32) NOT NULL COMMENT '使用记录ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `tool_id` varchar(32) NOT NULL COMMENT '工具ID',
  `room_id` varchar(32) DEFAULT NULL COMMENT '关联直播间ID',
  `input_data` text COMMENT '输入数据JSON',
  `output_data` text COMMENT '输出数据JSON',
  `config` text COMMENT '使用配置JSON',
  `status` enum('success','failed','timeout') NOT NULL COMMENT '执行状态',
  `error_message` text DEFAULT NULL COMMENT '错误信息',
  `execution_time` int DEFAULT NULL COMMENT '执行时间(毫秒)',
  `tokens_used` int DEFAULT NULL COMMENT '使用Token数',
  `cost` decimal(8,4) DEFAULT '0.0000' COMMENT '使用成本',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_tool_id` (`tool_id`),
  KEY `idx_room_id` (`room_id`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_usage_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_usage_tool` FOREIGN KEY (`tool_id`) REFERENCES `ai_tools` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_usage_room` FOREIGN KEY (`room_id`) REFERENCES `live_rooms` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='工具使用记录表';
```

### 2.7 系统配置相关表

#### 2.7.1 违规规则表 (violation_rules)
```sql
CREATE TABLE `violation_rules` (
  `id` varchar(32) NOT NULL COMMENT '规则ID',
  `name` varchar(100) NOT NULL COMMENT '规则名称',
  `type` varchar(50) NOT NULL COMMENT '违规类型',
  `level` enum('low','medium','high') NOT NULL COMMENT '违规级别',
  `keywords` text NOT NULL COMMENT '关键词列表JSON',
  `patterns` text COMMENT '正则表达式模式JSON',
  `description` text DEFAULT NULL COMMENT '规则描述',
  `suggestion_template` text DEFAULT NULL COMMENT '建议模板',
  `is_active` tinyint(1) DEFAULT '1' COMMENT '是否启用',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_type` (`type`),
  KEY `idx_level` (`level`),
  KEY `idx_is_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='违规规则表';
```

#### 2.7.2 系统配置表 (system_configs)
```sql
CREATE TABLE `system_configs` (
  `id` varchar(32) NOT NULL COMMENT '配置ID',
  `config_key` varchar(100) NOT NULL COMMENT '配置键',
  `config_value` text NOT NULL COMMENT '配置值JSON',
  `description` text DEFAULT NULL COMMENT '配置描述',
  `is_public` tinyint(1) DEFAULT '0' COMMENT '是否公开配置',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_config_key` (`config_key`),
  KEY `idx_is_public` (`is_public`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='系统配置表';
```

### 2.8 操作日志表

#### 2.8.1 用户操作日志表 (user_operation_logs)
```sql
CREATE TABLE `user_operation_logs` (
  `id` varchar(32) NOT NULL COMMENT '日志ID',
  `user_id` varchar(32) NOT NULL COMMENT '用户ID',
  `operation` varchar(100) NOT NULL COMMENT '操作类型',
  `resource_type` varchar(50) DEFAULT NULL COMMENT '资源类型',
  `resource_id` varchar(32) DEFAULT NULL COMMENT '资源ID',
  `details` text COMMENT '操作详情JSON',
  `ip_address` varchar(45) DEFAULT NULL COMMENT 'IP地址',
  `user_agent` text DEFAULT NULL COMMENT '用户代理',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_operation` (`operation`),
  KEY `idx_resource` (`resource_type`,`resource_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户操作日志表';
```

---

## 3. ThinkPHP6 模型设计

### 3.1 基础模型类

#### 3.1.1 BaseModel.php
```php
<?php
namespace app\model;

use think\Model;
use think\model\concern\SoftDelete;

abstract class BaseModel extends Model
{
    use SoftDelete;
    
    // 软删除字段
    protected $deleteTime = 'deleted_at';
    
    // 自动时间戳
    protected $autoWriteTimestamp = true;
    
    // 时间字段格式
    protected $dateFormat = 'Y-m-d H:i:s';
    
    /**
     * 生成UUID
     */
    public static function generateId(): string
    {
        return str_replace('-', '', \think\helper\Str::uuid());
    }
    
    /**
     * 创建前自动生成ID
     */
    public static function onBeforeInsert($model)
    {
        if (empty($model->id)) {
            $model->id = self::generateId();
        }
    }
    
    /**
     * 分页查询
     */
    public function paginate($page = 1, $limit = 20, $where = [])
    {
        return $this->where($where)
                   ->page($page, $limit)
                   ->select();
    }
    
    /**
     * 获取总数
     */
    public function getTotal($where = [])
    {
        return $this->where($where)->count();
    }
}
```

### 3.2 用户模型

#### 3.2.1 User.php
```php
<?php
namespace app\model;

use think\model\relation\HasMany;

class User extends BaseModel
{
    protected $table = 'users';
    
    // 隐藏字段
    protected $hidden = ['password_hash', 'deleted_at'];
    
    // 字段类型转换
    protected $type = [
        'plan_expiry' => 'datetime',
        'last_login_at' => 'datetime',
    ];
    
    // 获取器 - 头像
    public function getAvatarAttr($value)
    {
        return $value ? $value : '/static/images/default-avatar.png';
    }
    
    // 修改器 - 密码
    public function setPasswordHashAttr($value)
    {
        return password_hash($value, PASSWORD_DEFAULT);
    }
    
    // 验证密码
    public function verifyPassword($password)
    {
        return password_verify($password, $this->password_hash);
    }
    
    // 关联直播间
    public function rooms(): HasMany
    {
        return $this->hasMany(LiveRoom::class, 'user_id');
    }
    
    // 关联会话
    public function sessions(): HasMany
    {
        return $this->hasMany(UserSession::class, 'user_id');
    }
    
    // 关联问题
    public function questions(): HasMany
    {
        return $this->hasMany(UserQuestion::class, 'user_id');
    }
    
    // 检查套餐权限
    public function checkPlanPermission($permission)
    {
        $permissions = [
            'free' => ['room:create:3', 'monitoring:basic'],
            'professional' => ['room:create:10', 'monitoring:advanced', 'analysis:basic'],
            'enterprise' => ['room:unlimited', 'monitoring:premium', 'analysis:premium', 'tools:all']
        ];
        
        return in_array($permission, $permissions[$this->plan] ?? []);
    }
    
    // 获取用户统计
    public function getStatistics()
    {
        return [
            'total_rooms' => $this->rooms()->count(),
            'active_rooms' => $this->rooms()->where('status', 'live')->count(),
            'total_revenue' => $this->rooms()->sum('total_revenue'),
            'total_violations' => $this->rooms()->sum('violation_count'),
        ];
    }
}
```

### 3.3 直播间模型

#### 3.3.1 LiveRoom.php
```php
<?php
namespace app\model;

use think\model\relation\BelongsTo;
use think\model\relation\HasMany;

class LiveRoom extends BaseModel
{
    protected $table = 'live_rooms';
    
    // JSON字段
    protected $json = ['config'];
    
    // 字段类型转换
    protected $type = [
        'current_revenue' => 'float',
        'total_revenue' => 'float',
        'last_live_at' => 'datetime',
        'config' => 'json',
    ];
    
    // 平台映射
    protected static $platformMap = [
        'wechat' => '微信视频号',
        'douyin' => '抖音',
        'kuaishou' => '快手',
        'taobao' => '淘宝直播'
    ];
    
    // 状态映射
    protected static $statusMap = [
        'live' => '直播中',
        'offline' => '离线',
        'connecting' => '连接中',
        'error' => '错误'
    ];
    
    // 获取器 - 平台名称
    public function getPlatformNameAttr($value, $data)
    {
        return self::$platformMap[$data['platform']] ?? $data['platform'];
    }
    
    // 获取器 - 状态名称
    public function getStatusNameAttr($value, $data)
    {
        return self::$statusMap[$data['status']] ?? $data['status'];
    }
    
    // 关联用户
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
    
    // 关联监控会话
    public function sessions(): HasMany
    {
        return $this->hasMany(MonitoringSession::class, 'room_id');
    }
    
    // 关联话术记录
    public function scripts(): HasMany
    {
        return $this->hasMany(ScriptRecord::class, 'room_id');
    }
    
    // 关联违规记录
    public function violations(): HasMany
    {
        return $this->hasMany(ViolationRecord::class, 'room_id');
    }
    
    // 关联统计数据
    public function statistics(): HasMany
    {
        return $this->hasMany(RoomStatistic::class, 'room_id');
    }
    
    // 获取当前活跃会话
    public function getActiveSession()
    {
        return $this->sessions()->where('status', 'active')->find();
    }
    
    // 更新实时数据
    public function updateRealTimeData($viewers, $revenue)
    {
        $this->current_viewers = $viewers;
        $this->current_revenue = $revenue;
        $this->total_viewers = max($this->total_viewers, $viewers);
        $this->total_revenue += $revenue;
        $this->save();
    }
    
    // 获取今日统计
    public function getTodayStatistics()
    {
        $today = date('Y-m-d');
        return $this->statistics()->where('date', $today)->find();
    }
}
```

---

## 4. 控制器设计

### 4.1 基础控制器

#### 4.1.1 BaseController.php
```php
<?php
namespace app\controller;

use app\BaseController as ThinkBaseController;
use think\Response;
use think\exception\ValidateException;

abstract class BaseController extends ThinkBaseController
{
    /**
     * 成功响应
     */
    protected function success($data = null, $message = 'success', $code = 200): Response
    {
        return json([
            'code' => $code,
            'message' => $message,
            'data' => $data,
            'timestamp' => time()
        ]);
    }
    
    /**
     * 错误响应
     */
    protected function error($message = 'error', $code = 400, $data = null): Response
    {
        return json([
            'code' => $code,
            'message' => $message,
            'data' => $data,
            'timestamp' => time()
        ]);
    }
    
    /**
     * 分页响应
     */
    protected function paginate($list, $total, $page, $limit): Response
    {
        return $this->success([
            'list' => $list,
            'pagination' => [
                'page' => (int)$page,
                'limit' => (int)$limit,
                'total' => (int)$total,
                'totalPages' => ceil($total / $limit)
            ]
        ]);
    }
    
    /**
     * 验证请求参数
     */
    protected function validate($data, $validate, $message = [])
    {
        try {
            $this->app->validate->check($data, $validate, $message);
        } catch (ValidateException $e) {
            throw new ValidateException($e->getError());
        }
    }
    
    /**
     * 获取当前用户
     */
    protected function getCurrentUser()
    {
        return $this->request->user ?? null;
    }
    
    /**
     * 获取用户ID
     */
    protected function getUserId()
    {
        $user = $this->getCurrentUser();
        return $user ? $user->id : null;
    }
}
```

### 4.2 认证控制器

#### 4.2.1 Auth.php
```php
<?php
namespace app\controller;

use app\model\User;
use app\service\AuthService;
use app\validate\AuthValidate;
use think\exception\ValidateException;

class Auth extends BaseController
{
    protected $authService;
    
    public function __construct()
    {
        parent::__construct();
        $this->authService = new AuthService();
    }
    
    /**
     * 用户注册
     */
    public function register()
    {
        try {
            $data = $this->request->post();
            
            // 验证参数
            $this->validate($data, AuthValidate::class . '.register');
            
            // 注册用户
            $result = $this->authService->register($data);
            
            return $this->success($result, '注册成功');
            
        } catch (ValidateException $e) {
            return $this->error($e->getError(), 400);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }
    
    /**
     * 用户登录
     */
    public function login()
    {
        try {
            $data = $this->request->post();
            
            // 验证参数
            $this->validate($data, AuthValidate::class . '.login');
            
            // 用户登录
            $result = $this->authService->login($data);
            
            return $this->success($result, '登录成功');
            
        } catch (ValidateException $e) {
            return $this->error($e->getError(), 400);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }
    
    /**
     * 发送验证码
     */
    public function sendCode()
    {
        try {
            $data = $this->request->post();
            
            // 验证参数
            $this->validate($data, AuthValidate::class . '.sendCode');
            
            // 发送验证码
            $result = $this->authService->sendVerifyCode($data['phone'], $data['type']);
            
            return $this->success($result, '验证码发送成功');
            
        } catch (ValidateException $e) {
            return $this->error($e->getError(), 400);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }
    
    /**
     * 重置密码
     */
    public function resetPassword()
    {
        try {
            $data = $this->request->post();
            
            // 验证参数
            $this->validate($data, AuthValidate::class . '.resetPassword');
            
            // 重置密码
            $this->authService->resetPassword($data);
            
            return $this->success(null, '密码重置成功');
            
        } catch (ValidateException $e) {
            return $this->error($e->getError(), 400);
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }
    
    /**
     * 刷新Token
     */
    public function refreshToken()
    {
        try {
            $refreshToken = $this->request->post('refresh_token');
            
            if (empty($refreshToken)) {
                return $this->error('刷新Token不能为空', 400);
            }
            
            // 刷新Token
            $result = $this->authService->refreshToken($refreshToken);
            
            return $this->success($result, 'Token刷新成功');
            
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }
    
    /**
     * 用户登出
     */
    public function logout()
    {
        try {
            $token = $this->request->header('authorization');
            
            if ($token) {
                $token = str_replace('Bearer ', '', $token);
                $this->authService->logout($token);
            }
            
            return $this->success(null, '登出成功');
            
        } catch (\Exception $e) {
            return $this->error($e->getMessage(), 500);
        }
    }
}
```

---

## 5. 服务层设计

### 5.1 认证服务

#### 5.1.1 AuthService.php
```php
<?php
namespace app\service;

use app\model\User;
use app\model\UserSession;
use app\model\VerifyCode;
use think\facade\Cache;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthService
{
    private $jwtSecret;
    private $jwtExpire;
    
    public function __construct()
    {
        $this->jwtSecret = config('app.jwt_secret', 'your-secret-key');
        $this->jwtExpire = config('app.jwt_expire', 7 * 24 * 3600); // 7天
    }
    
    /**
     * 用户注册
     */
    public function register($data)
    {
        // 检查手机号是否已注册
        $existUser = User::where('phone', $data['phone'])->find();
        if ($existUser) {
            throw new \Exception('手机号已注册');
        }
        
        // 验证验证码
        $this->verifyCode($data['phone'], $data['verify_code'], 'register');
        
        // 创建用户
        $user = new User();
        $user->name = $data['name'];
        $user->phone = $data['phone'];
        $user->password_hash = $data['password'];
        $user->save();
        
        // 生成Token
        $token = $this->generateToken($user);
        
        return [
            'user' => $user->hidden(['password_hash'])->toArray(),
            'token' => $token['access_token'],
            'refresh_token' => $token['refresh_token']
        ];
    }
    
    /**
     * 用户登录
     */
    public function login($data)
    {
        // 查找用户
        $user = User::where('phone', $data['account'])
                   ->whereOr('email', $data['account'])
                   ->find();
        
        if (!$user) {
            throw new \Exception('用户不存在');
        }
        
        // 验证密码
        if (!$user->verifyPassword($data['password'])) {
            throw new \Exception('密码错误');
        }
        
        // 检查用户状态
        if ($user->status !== 'active') {
            throw new \Exception('用户账号已被禁用');
        }
        
        // 更新最后登录时间
        $user->last_login_at = date('Y-m-d H:i:s');
        $user->save();
        
        // 生成Token
        $token = $this->generateToken($user);
        
        return [
            'user' => $user->hidden(['password_hash'])->toArray(),
            'token' => $token['access_token'],
            'refresh_token' => $token['refresh_token']
        ];
    }
    
    /**
     * 发送验证码
     */
    public function sendVerifyCode($phone, $type)
    {
        // 检查发送频率
        $cacheKey = "verify_code_limit:{$phone}";
        if (Cache::get($cacheKey)) {
            throw new \Exception('验证码发送过于频繁，请稍后再试');
        }
        
        // 生成验证码
        $code = sprintf('%06d', mt_rand(0, 999999));
        
        // 保存验证码
        $verifyCode = new VerifyCode();
        $verifyCode->phone = $phone;
        $verifyCode->code = $code;
        $verifyCode->type = $type;
        $verifyCode->expires_at = date('Y-m-d H:i:s', time() + 300); // 5分钟过期
        $verifyCode->save();
        
        // 发送短信（这里需要集成短信服务）
        $this->sendSms($phone, $code);
        
        // 设置发送限制
        Cache::set($cacheKey, true, 60); // 60秒内不能重复发送
        
        return [
            'expire_time' => 300
        ];
    }
    
    /**
     * 生成Token
     */
    private function generateToken($user)
    {
        $payload = [
            'user_id' => $user->id,
            'plan' => $user->plan,
            'iat' => time(),
            'exp' => time() + $this->jwtExpire
        ];
        
        $accessToken = JWT::encode($payload, $this->jwtSecret, 'HS256');
        
        // 生成刷新Token（有效期更长）
        $refreshPayload = [
            'user_id' => $user->id,
            'type' => 'refresh',
            'iat' => time(),
            'exp' => time() + (30 * 24 * 3600) // 30天
        ];
        
        $refreshToken = JWT::encode($refreshPayload, $this->jwtSecret, 'HS256');
        
        return [
            'access_token' => $accessToken,
            'refresh_token' => $refreshToken
        ];
    }
    
    /**
     * 验证验证码
     */
    private function verifyCode($phone, $code, $type)
    {
        $verifyCode = VerifyCode::where('phone', $phone)
                               ->where('code', $code)
                               ->where('type', $type)
                               ->where('used', 0)
                               ->where('expires_at', '>', date('Y-m-d H:i:s'))
                               ->find();
        
        if (!$verifyCode) {
            throw new \Exception('验证码错误或已过期');
        }
        
        // 标记为已使用
        $verifyCode->used = 1;
        $verifyCode->save();
    }
    
    /**
     * 发送短信
     */
    private function sendSms($phone, $code)
    {
        // 这里集成具体的短信服务商API
        // 例如阿里云短信服务、腾讯云短信等
        
        // 开发环境下可以记录到日志
        if (config('app.debug')) {
            trace("发送验证码到 {$phone}: {$code}");
        }
    }
}
```

---

## 6. 业务逻辑说明

### 6.1 用户认证流程

#### 6.1.1 注册流程
1. 前端提交注册信息（手机号、密码、姓名、验证码）
2. 后端验证参数格式和完整性
3. 检查手机号是否已注册
4. 验证验证码的有效性
5. 创建用户记录，密码使用bcrypt加密
6. 生成JWT Token和刷新Token
7. 返回用户信息和Token

#### 6.1.2 登录流程
1. 前端提交登录信息（账号、密码）
2. 根据账号查找用户（支持手机号或邮箱）
3. 验证密码正确性
4. 检查用户状态是否正常
5. 更新最后登录时间
6. 生成新的Token
7. 返回用户信息和Token

### 6.2 直播间管理流程

#### 6.2.1 创建直播间
1. 验证用户权限和套餐限制
2. 检查直播间名称合规性
3. 创建直播间记录
4. 初始化默认配置
5. 返回直播间信息

#### 6.2.2 监控会话管理
1. 创建监控会话
2. 配置监控参数
3. 启动实时监控
4. 处理话术数据
5. 违规检测和预警
6. 会话结束和数据汇总

### 6.3 AI分析流程

#### 6.3.1 话术分析
1. 收集话术数据
2. 文本预处理和清洗
3. 违规检测和分级
4. 情感分析和关键词提取
5. 生成分析报告
6. 提供优化建议

---

## 7. 接口规范

### 7.1 通用规范

#### 7.1.1 请求格式
- **Content-Type**: application/json
- **认证方式**: Bearer Token
- **字符编码**: UTF-8

#### 7.1.2 响应格式
```json
{
  "code": 200,
  "message": "success",
  "data": {},
  "timestamp": 1640995200
}
```

#### 7.1.3 状态码说明
- 200: 请求成功
- 400: 请求参数错误
- 401: 未授权访问
- 403: 权限不足
- 404: 资源不存在
- 500: 服务器内部错误

### 7.2 详细接口说明

#### 7.2.1 认证接口

##### 用户注册
**接口地址**: `POST /api/auth/register`

**请求参数**:
```json
{
  "phone": "13800138000",
  "password": "123456",
  "name": "张三",
  "verify_code": "123456"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号，11位数字 |
| password | string | 是 | 密码，6-20位 |
| name | string | 是 | 用户姓名，2-50位 |
| verify_code | string | 是 | 验证码，6位数字 |

**返回参数**:
```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "user": {
      "id": "user_123",
      "name": "张三",
      "phone": "13800138000",
      "avatar": "https://example.com/avatar.jpg",
      "plan": "free",
      "created_at": "2024-01-01 00:00:00"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": 1640995200
}
```

##### 用户登录
**接口地址**: `POST /api/auth/login`

**请求参数**:
```json
{
  "account": "13800138000",
  "password": "123456"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| account | string | 是 | 账号（手机号或邮箱） |
| password | string | 是 | 密码 |

**返回参数**:
```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "user": {
      "id": "user_123",
      "name": "张三",
      "phone": "13800138000",
      "avatar": "https://example.com/avatar.jpg",
      "plan": "free"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  },
  "timestamp": 1640995200
}
```

##### 发送验证码
**接口地址**: `POST /api/auth/send-code`

**请求参数**:
```json
{
  "phone": "13800138000",
  "type": "register"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| type | string | 是 | 验证码类型：register/reset_password/login |

**返回参数**:
```json
{
  "code": 200,
  "message": "验证码发送成功",
  "data": {
    "expire_time": 300
  },
  "timestamp": 1640995200
}
```

##### 重置密码
**接口地址**: `POST /api/auth/reset-password`

**请求参数**:
```json
{
  "phone": "13800138000",
  "verify_code": "123456",
  "new_password": "newpassword123"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| verify_code | string | 是 | 验证码 |
| new_password | string | 是 | 新密码，6-20位 |

**返回参数**:
```json
{
  "code": 200,
  "message": "密码重置成功",
  "data": null,
  "timestamp": 1640995200
}
```

##### 刷新Token
**接口地址**: `POST /api/auth/refresh-token`

**请求参数**:
```json
{
  "refresh_token": "refresh_token_string"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| refresh_token | string | 是 | 刷新Token |

**返回参数**:
```json
{
  "code": 200,
  "message": "Token刷新成功",
  "data": {
    "token": "new_access_token",
    "refresh_token": "new_refresh_token"
  },
  "timestamp": 1640995200
}
```

##### 用户登出
**接口地址**: `POST /api/auth/logout`

**请求参数**: 无（通过Header传递Token）

**返回参数**:
```json
{
  "code": 200,
  "message": "登出成功",
  "data": null,
  "timestamp": 1640995200
}
```

#### 7.2.2 直播间接口

##### 获取直播间列表
**接口地址**: `GET /api/rooms`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码，默认1 |
| limit | int | 否 | 每页数量，默认20 |
| platform | string | 否 | 平台筛选：wechat/douyin/kuaishou/taobao |
| status | string | 否 | 状态筛选：live/offline/connecting/error |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": "room_123",
        "name": "美妆直播间",
        "platform": "douyin",
        "platform_name": "抖音",
        "status": "live",
        "status_name": "直播中",
        "current_viewers": 1250,
        "current_revenue": 15680.50,
        "violation_count": 2,
        "avatar": "https://example.com/room-avatar.jpg",
        "created_at": "2024-01-01 00:00:00",
        "updated_at": "2024-01-01 12:00:00"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  },
  "timestamp": 1640995200
}
```

##### 创建直播间
**接口地址**: `POST /api/rooms`

**请求参数**:
```json
{
  "name": "新直播间",
  "platform": "douyin",
  "description": "直播间描述",
  "avatar": "https://example.com/avatar.jpg"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 直播间名称，2-100位 |
| platform | string | 是 | 直播平台：wechat/douyin/kuaishou/taobao |
| description | string | 否 | 直播间描述，最多500字符 |
| avatar | string | 否 | 直播间头像URL |

**返回参数**:
```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": "room_124",
    "name": "新直播间",
    "platform": "douyin",
    "platform_name": "抖音",
    "status": "offline",
    "status_name": "离线",
    "created_at": "2024-01-01 12:00:00"
  },
  "timestamp": 1640995200
}
```

##### 获取直播间详情
**接口地址**: `GET /api/rooms/{id}`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 直播间ID（路径参数） |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": "room_123",
    "name": "美妆直播间",
    "platform": "douyin",
    "platform_name": "抖音",
    "status": "live",
    "status_name": "直播中",
    "current_viewers": 1250,
    "current_revenue": 15680.50,
    "violation_count": 2,
    "avatar": "https://example.com/room-avatar.jpg",
    "description": "专业美妆直播",
    "statistics": {
      "total_viewers": 5000,
      "total_revenue": 50000.00,
      "total_violations": 10,
      "avg_viewers": 800,
      "conversion_rate": 0.15
    },
    "created_at": "2024-01-01 00:00:00",
    "updated_at": "2024-01-01 12:00:00"
  },
  "timestamp": 1640995200
}
```

##### 更新直播间
**接口地址**: `PUT /api/rooms/{id}`

**请求参数**:
```json
{
  "name": "更新后的直播间名称",
  "description": "更新后的描述",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 直播间ID（路径参数） |
| name | string | 否 | 直播间名称，2-100位 |
| description | string | 否 | 直播间描述，最多500字符 |
| avatar | string | 否 | 直播间头像URL |

**返回参数**:
```json
{
  "code": 200,
  "message": "更新成功",
  "data": {
    "id": "room_123",
    "name": "更新后的直播间名称",
    "updated_at": "2024-01-01 12:30:00"
  },
  "timestamp": 1640995200
}
```

##### 删除直播间
**接口地址**: `DELETE /api/rooms/{id}`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 直播间ID（路径参数） |

**返回参数**:
```json
{
  "code": 200,
  "message": "删除成功",
  "data": null,
  "timestamp": 1640995200
}
```

##### 获取直播间统计
**接口地址**: `GET /api/rooms/{id}/statistics`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 直播间ID（路径参数） |
| start_date | string | 否 | 开始日期，格式：YYYY-MM-DD |
| end_date | string | 否 | 结束日期，格式：YYYY-MM-DD |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "room_id": "room_123",
    "date_range": {
      "start_date": "2024-01-01",
      "end_date": "2024-01-07"
    },
    "summary": {
      "total_live_duration": 25200,
      "total_viewers": 15000,
      "total_revenue": 125000.00,
      "total_violations": 15,
      "avg_viewers": 1200,
      "conversion_rate": 0.18
    },
    "daily_stats": [
      {
        "date": "2024-01-01",
        "live_duration": 3600,
        "max_viewers": 1500,
        "avg_viewers": 1200,
        "revenue": 18000.00,
        "violations": 2
      }
    ]
  },
  "timestamp": 1640995200
}
```

#### 7.2.3 监控接口

##### 开始监控
**接口地址**: `POST /api/monitoring/start`

**请求参数**:
```json
{
  "room_id": "room_123",
  "config": {
    "enable_violation_detection": true,
    "enable_script_analysis": true,
    "alert_level": "medium"
  }
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 是 | 直播间ID |
| config | object | 否 | 监控配置 |
| config.enable_violation_detection | boolean | 否 | 是否启用违规检测，默认true |
| config.enable_script_analysis | boolean | 否 | 是否启用话术分析，默认true |
| config.alert_level | string | 否 | 警告级别：low/medium/high，默认medium |

**返回参数**:
```json
{
  "code": 200,
  "message": "监控已开始",
  "data": {
    "session_id": "session_123",
    "room_id": "room_123",
    "start_time": "2024-01-01 12:00:00",
    "config": {
      "enable_violation_detection": true,
      "enable_script_analysis": true,
      "alert_level": "medium"
    }
  },
  "timestamp": 1640995200
}
```

##### 停止监控
**接口地址**: `POST /api/monitoring/stop`

**请求参数**:
```json
{
  "room_id": "room_123",
  "session_id": "session_123"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 是 | 直播间ID |
| session_id | string | 是 | 监控会话ID |

**返回参数**:
```json
{
  "code": 200,
  "message": "监控已停止",
  "data": {
    "session_id": "session_123",
    "room_id": "room_123",
    "end_time": "2024-01-01 13:00:00",
    "duration": 3600,
    "summary": {
      "total_scripts": 150,
      "violation_scripts": 5
    }
  },
  "timestamp": 1640995200
}
```

##### 获取话术记录
**接口地址**: `GET /api/monitoring/scripts`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 是 | 直播间ID |
| session_id | string | 否 | 监控会话ID |
| start_time | string | 否 | 开始时间，格式：YYYY-MM-DD HH:mm:ss |
| end_time | string | 否 | 结束时间，格式：YYYY-MM-DD HH:mm:ss |
| is_violation | boolean | 否 | 是否只查询违规记录 |
| page | int | 否 | 页码，默认1 |
| limit | int | 否 | 每页数量，默认20 |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": "script_123",
        "session_id": "session_123",
        "room_id": "room_123",
        "content": "这款产品真的很好用，大家可以放心购买",
        "confidence": 0.95,
        "is_violation": false,
        "violation_level": null,
        "violation_types": null,
        "timestamp": "2024-01-01 12:05:00",
        "created_at": "2024-01-01 12:05:01"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  },
  "timestamp": 1640995200
}
```

##### 获取违规记录
**接口地址**: `GET /api/monitoring/violations`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 是 | 直播间ID |
| session_id | string | 否 | 监控会话ID |
| level | string | 否 | 违规级别筛选：low/medium/high |
| start_time | string | 否 | 开始时间，格式：YYYY-MM-DD HH:mm:ss |
| end_time | string | 否 | 结束时间，格式：YYYY-MM-DD HH:mm:ss |
| page | int | 否 | 页码，默认1 |
| limit | int | 否 | 每页数量，默认20 |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": "violation_123",
        "script_id": "script_456",
        "room_id": "room_123",
        "session_id": "session_123",
        "violation_type": "absolute_words",
        "level": "high",
        "matched_keywords": ["最好的", "第一"],
        "original_text": "这是最好的产品，没有第一",
        "suggestion": "建议修改为'这是一款优质的产品'",
        "status": "pending",
        "created_at": "2024-01-01 12:10:00"
      }
    ],
    "summary": {
      "total": 10,
      "high": 2,
      "medium": 5,
      "low": 3
    },
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 10,
      "totalPages": 1
    }
  },
  "timestamp": 1640995200
}
```

#### 7.2.4 分析接口

##### 获取分析报告
**接口地址**: `GET /api/analysis/reports`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 是 | 直播间ID |
| type | string | 是 | 报告类型：daily/weekly/monthly/custom |
| start_date | string | 是 | 开始日期，格式：YYYY-MM-DD |
| end_date | string | 否 | 结束日期，格式：YYYY-MM-DD（type为custom时必填） |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "report_id": "report_123",
    "room_id": "room_123",
    "type": "daily",
    "start_date": "2024-01-01",
    "end_date": "2024-01-01",
    "status": "completed",
    "summary": {
      "total_scripts": 500,
      "total_violations": 10,
      "avg_confidence": 0.92,
      "conversion_rate": 0.15
    },
    "analysis": {
      "sentiment_analysis": {
        "positive": 0.7,
        "neutral": 0.2,
        "negative": 0.1
      },
      "keyword_stats": [
        {
          "keyword": "优质",
          "count": 50,
          "sentiment": "positive"
        }
      ],
      "time_analysis": [
        {
          "hour": 14,
          "scripts": 80,
          "violations": 2,
          "conversion_rate": 0.18
        }
      ]
    },
    "suggestions": [
      {
        "type": "optimization",
        "title": "话术优化建议",
        "content": "建议在下午2-4点增加互动话术",
        "priority": "medium"
      }
    ],
    "generated_at": "2024-01-01 23:59:59"
  },
  "timestamp": 1640995200
}
```

##### 生成分析报告
**接口地址**: `POST /api/analysis/generate`

**请求参数**:
```json
{
  "room_id": "room_123",
  "type": "daily",
  "start_date": "2024-01-01",
  "end_date": "2024-01-01"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 是 | 直播间ID |
| type | string | 是 | 报告类型：daily/weekly/monthly/custom |
| start_date | string | 是 | 开始日期，格式：YYYY-MM-DD |
| end_date | string | 否 | 结束日期，格式：YYYY-MM-DD（type为custom时必填） |

**返回参数**:
```json
{
  "code": 200,
  "message": "报告生成任务已创建",
  "data": {
    "report_id": "report_124",
    "room_id": "room_123",
    "type": "daily",
    "status": "generating",
    "estimated_time": 300
  },
  "timestamp": 1640995200
}
```

##### 获取AI建议
**接口地址**: `GET /api/analysis/suggestions`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 否 | 直播间ID |
| type | string | 否 | 建议类型：realtime/diagnostic/optimization |
| priority | string | 否 | 优先级筛选：low/medium/high |
| status | string | 否 | 状态筛选：active/applied/dismissed |
| page | int | 否 | 页码，默认1 |
| limit | int | 否 | 每页数量，默认20 |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": "suggestion_123",
        "room_id": "room_123",
        "type": "realtime",
        "category": "violation_prevention",
        "title": "话术优化建议",
        "content": "建议将'最好的'改为'优质的'以避免绝对化用词",
        "priority": "high",
        "is_actionable": true,
        "status": "active",
        "created_at": "2024-01-01 12:15:00"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "totalPages": 1
    }
  },
  "timestamp": 1640995200
}
```

##### 生成AI建议
**接口地址**: `POST /api/analysis/suggestions`

**请求参数**:
```json
{
  "room_id": "room_123",
  "type": "realtime",
  "context": {
    "current_script": "当前话术内容",
    "recent_violations": ["违规记录1", "违规记录2"]
  }
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 否 | 直播间ID |
| type | string | 是 | 建议类型：realtime/diagnostic/optimization |
| context | object | 否 | 上下文信息 |
| context.current_script | string | 否 | 当前话术内容 |
| context.recent_violations | array | 否 | 最近违规记录 |

**返回参数**:
```json
{
  "code": 200,
  "message": "建议生成成功",
  "data": {
    "suggestions": [
      {
        "id": "suggestion_124",
        "type": "realtime",
        "title": "话术优化建议",
        "content": "建议将'最好的'改为'优质的'以避免绝对化用词",
        "priority": "high",
        "category": "violation_prevention",
        "is_actionable": true
      }
    ]
  },
  "timestamp": 1640995200
}
```

##### 获取统计数据
**接口地址**: `GET /api/analysis/statistics`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 否 | 直播间ID（不传则获取全部） |
| start_date | string | 是 | 开始日期，格式：YYYY-MM-DD |
| end_date | string | 是 | 结束日期，格式：YYYY-MM-DD |
| granularity | string | 否 | 粒度：hour/day/week，默认day |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "overview": {
      "total_rooms": 10,
      "total_scripts": 5000,
      "total_violations": 50,
      "avg_conversion_rate": 0.12
    },
    "trends": [
      {
        "date": "2024-01-01",
        "scripts": 500,
        "violations": 5,
        "conversion_rate": 0.15
      }
    ],
    "platform_stats": [
      {
        "platform": "douyin",
        "rooms": 5,
        "avg_viewers": 800,
        "conversion_rate": 0.14
      }
    ]
  },
  "timestamp": 1640995200
}
```

#### 7.2.5 AI工具接口

##### 获取工具列表
**接口地址**: `GET /api/tools`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| category | string | 否 | 工具分类筛选：monitoring/content/analysis/automation |
| status | string | 否 | 状态筛选：active/inactive/maintenance |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "tools": [
      {
        "id": "tool_monitor",
        "name": "AI监控直播间",
        "description": "实时监控话术违规",
        "category": "monitoring",
        "icon": "monitor",
        "status": "active",
        "is_premium": false,
        "version": "1.0.0",
        "config_schema": {
          "max_rooms": "number",
          "alert_level": "string"
        },
        "default_config": {
          "max_rooms": 10,
          "alert_level": "medium"
        }
      }
    ]
  },
  "timestamp": 1640995200
}
```

##### 使用AI工具
**接口地址**: `POST /api/tools/{tool_id}/execute`

**请求参数**（以AI文案生成为例）:
```json
{
  "room_id": "room_123",
  "input": {
    "product": "美妆产品",
    "style": "活泼",
    "length": "short"
  },
  "config": {
    "temperature": 0.7,
    "max_tokens": 200
  }
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| tool_id | string | 是 | 工具ID（路径参数） |
| room_id | string | 否 | 关联直播间ID |
| input | object | 是 | 输入数据（根据工具而定） |
| config | object | 否 | 工具配置参数 |

**返回参数**:
```json
{
  "code": 200,
  "message": "执行成功",
  "data": {
    "task_id": "task_123",
    "tool_id": "tool_copywriting",
    "status": "success",
    "result": {
      "content": "生成的文案内容",
      "alternatives": ["备选方案1", "备选方案2"]
    },
    "usage": {
      "tokens": 150,
      "execution_time": 2500,
      "cost": 0.01
    }
  },
  "timestamp": 1640995200
}
```

##### 获取工具使用记录
**接口地址**: `GET /api/tools/usage`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| tool_id | string | 否 | 工具ID筛选 |
| start_date | string | 否 | 开始日期，格式：YYYY-MM-DD |
| end_date | string | 否 | 结束日期，格式：YYYY-MM-DD |
| status | string | 否 | 状态筛选：success/failed/timeout |
| page | int | 否 | 页码，默认1 |
| limit | int | 否 | 每页数量，默认20 |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "records": [
      {
        "id": "usage_123",
        "tool_id": "tool_copywriting",
        "tool_name": "AI文案",
        "room_id": "room_123",
        "status": "success",
        "execution_time": 2500,
        "tokens_used": 150,
        "cost": 0.01,
        "created_at": "2024-01-01 12:00:00"
      }
    ],
    "summary": {
      "total_usage": 100,
      "total_tokens": 15000,
      "total_cost": 1.50,
      "success_rate": 0.95
    },
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  },
  "timestamp": 1640995200
}
```

#### 7.2.6 用户问题接口

##### 提交问题
**接口地址**: `POST /api/questions`

**请求参数**:
```json
{
  "room_id": "room_123",
  "question": "如何提高直播间转化率？",
  "category": "conversion",
  "priority": "high"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 否 | 关联直播间ID |
| question | string | 是 | 问题内容 |
| category | string | 是 | 问题分类：conversion/traffic/content/technical/other |
| priority | string | 否 | 优先级：low/medium/high，默认medium |

**返回参数**:
```json
{
  "code": 200,
  "message": "问题提交成功",
  "data": {
    "id": "question_123",
    "status": "analyzing",
    "estimated_time": 300
  },
  "timestamp": 1640995200
}
```

##### 获取问题列表
**接口地址**: `GET /api/questions`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| room_id | string | 否 | 直播间ID筛选 |
| category | string | 否 | 分类筛选：conversion/traffic/content/technical/other |
| status | string | 否 | 状态筛选：pending/analyzing/resolved |
| priority | string | 否 | 优先级筛选：low/medium/high |
| page | int | 否 | 页码，默认1 |
| limit | int | 否 | 每页数量，默认20 |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "list": [
      {
        "id": "question_123",
        "room_id": "room_123",
        "room_name": "美妆直播间",
        "question": "如何提高直播间转化率？",
        "category": "conversion",
        "priority": "high",
        "status": "resolved",
        "ai_response": "基于您的直播数据分析...",
        "analysis_duration": 180,
        "created_at": "2024-01-01 12:00:00",
        "resolved_at": "2024-01-01 12:03:00"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  },
  "timestamp": 1640995200
}
```

##### 获取问题详情
**接口地址**: `GET /api/questions/{id}`

**请求参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 问题ID（路径参数） |

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": "question_123",
    "room_id": "room_123",
    "room_name": "美妆直播间",
    "question": "如何提高直播间转化率？",
    "category": "conversion",
    "priority": "high",
    "status": "resolved",
    "ai_response": "基于您的直播数据分析，建议从以下几个方面优化：\n1. 优化话术结构\n2. 增加互动频率\n3. 调整产品展示时机",
    "context_data": {
      "room_stats": {
        "avg_viewers": 800,
        "conversion_rate": 0.12
      }
    },
    "related_suggestions": [
      {
        "id": "suggestion_456",
        "title": "话术优化建议",
        "content": "建议在产品介绍时增加用户痛点描述"
      }
    ],
    "analysis_duration": 180,
    "created_at": "2024-01-01 12:00:00",
    "resolved_at": "2024-01-01 12:03:00"
  },
  "timestamp": 1640995200
}
```

#### 7.2.7 用户管理接口

##### 获取用户信息
**接口地址**: `GET /api/user/profile`

**请求参数**: 无（通过Header传递Token）

**返回参数**:
```json
{
  "code": 200,
  "message": "获取成功",
  "data": {
    "id": "user_123",
    "name": "张三",
    "phone": "13800138000",
    "email": "zhangsan@example.com",
    "avatar": "https://example.com/avatar.jpg",
    "plan": "professional",
    "plan_expiry": "2024-12-31 23:59:59",
    "status": "active",
    "usage": {
      "rooms": 5,
      "max_rooms": 10,
      "tokens": 8000,
      "max_tokens": 10000
    },
    "created_at": "2024-01-01 00:00:00",
    "last_login_at": "2024-01-01 12:00:00"
  },
  "timestamp": 1640995200
}
```

##### 更新用户信息
**接口地址**: `PUT /api/user/profile`

**请求参数**:
```json
{
  "name": "李四",
  "email": "lisi@example.com",
  "avatar": "https://example.com/new-avatar.jpg"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 否 | 用户姓名，2-50位 |
| email | string | 否 | 邮箱地址 |
| avatar | string | 否 | 头像URL |

**返回参数**:
```json
{
  "code": 200,
  "message": "更新成功",
  "data": {
    "id": "user_123",
    "name": "李四",
    "email": "lisi@example.com",
    "avatar": "https://example.com/new-avatar.jpg",
    "updated_at": "2024-01-01 12:30:00"
  },
  "timestamp": 1640995200
}
```

##### 修改密码
**接口地址**: `PUT /api/user/password`

**请求参数**:
```json
{
  "old_password": "oldpassword123",
  "new_password": "newpassword456"
}
```

**参数说明**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| old_password | string | 是 | 原密码 |
| new_password | string | 是 | 新密码，6-20位 |

**返回参数**:
```json
{
  "code": 200,
  "message": "密码修改成功",
  "data": null,
  "timestamp": 1640995200
}
```

---

## 8. 部署配置

### 8.1 环境要求
- PHP 8.0+
- MySQL 5.7.44
- Redis 6.0+
- Nginx 1.18+

### 8.2 配置文件

#### 8.2.1 数据库配置 (config/database.php)
```php
return [
    'default' => 'mysql',
    'connections' => [
        'mysql' => [
            'type' => 'mysql',
            'hostname' => '127.0.0.1',
            'database' => 'dolphin_ai',
            'username' => 'root',
            'password' => '',
            'hostport' => '3306',
            'charset' => 'utf8mb4',
            'prefix' => '',
        ],
    ],
];
```

#### 8.2.2 缓存配置 (config/cache.php)
```php
return [
    'default' => 'redis',
    'stores' => [
        'redis' => [
            'type' => 'redis',
            'host' => '127.0.0.1',
            'port' => 6379,
            'password' => '',
            'select' => 0,
            'prefix' => 'dolphin_ai:',
        ],
    ],
];
```

### 8.3 Nginx配置
```nginx
server {
    listen 80;
    server_name api.dolphin-ai.com;
    root /var/www/dolphin-ai/public;
    index index.php;
    
    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }
    
    location ~ \.php$ {
        fastcgi_pass 127.0.0.1:9000;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

---

## 9. 开发规范

### 9.1 代码规范
- 遵循PSR-4自动加载规范
- 使用PSR-12代码风格
- 类名使用大驼峰命名
- 方法名使用小驼峰命名
- 常量使用全大写下划线分隔

### 9.2 数据库规范
- 表名使用下划线分隔的小写字母
- 字段名使用下划线分隔的小写字母
- 主键统一使用id字段
- 时间字段统一使用datetime类型
- 必须添加适当的索引

### 9.3 安全规范
- 所有用户输入必须验证和过滤
- 密码必须使用bcrypt加密
- 敏感数据传输使用HTTPS
- 实施SQL注入防护
- 实施XSS攻击防护
- 使用CSRF Token防护
- 实施接口限流

### 9.4 性能优化
- 合理使用数据库索引
- 实施Redis缓存策略
- 使用队列处理耗时任务
- 优化SQL查询语句
- 实施CDN加速

---

## 10. 测试规范

### 10.1 单元测试
- 使用PHPUnit进行单元测试
- 测试覆盖率要求达到80%以上
- 重要业务逻辑必须有测试用例

### 10.2 接口测试
- 使用Postman或类似工具进行接口测试
- 测试正常流程和异常流程
- 验证数据格式和业务逻辑

### 10.3 性能测试
- 使用Apache Bench或类似工具进行压力测试
- 监控数据库查询性能
- 优化慢查询和瓶颈接口

---

## 11. 监控和日志

### 11.1 日志记录
- 记录用户操作日志
- 记录系统错误日志
- 记录性能监控日志
- 日志文件按日期分割

### 11.2 监控指标
- 接口响应时间
- 数据库连接数
- 缓存命中率
- 系统资源使用率

---

## 12. 常见问题

### 12.1 开发问题
**Q: 如何处理大量并发请求？**
A: 使用Redis缓存、数据库连接池、队列处理等技术。

**Q: 如何保证数据一致性？**
A: 使用数据库事务、分布式锁等机制。

### 12.2 部署问题
**Q: 如何进行零停机部署？**
A: 使用负载均衡、蓝绿部署等策略。

**Q: 如何处理数据库迁移？**
A: 使用ThinkPHP的数据库迁移工具。

---

**文档版本**: v1.0  
**更新时间**: 2024-01-01  
**联系方式**: dev@dolphin-ai.com