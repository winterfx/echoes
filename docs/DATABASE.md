# InfoMind 数据库设计文档

本文档详细描述 InfoMind 平台的 MySQL 数据库设计，包括表结构、关系、索引和约束。

## 📋 目录

- [数据库概述](#数据库概述)
- [数据库配置](#数据库配置)
- [表结构设计](#表结构设计)
- [关系设计](#关系设计)
- [索引策略](#索引策略)
- [数据迁移](#数据迁移)
- [性能优化](#性能优化)
- [备份策略](#备份策略)

## 🗄️ 数据库概述

### 数据库信息
- **数据库引擎**: MySQL 8.0+
- **字符集**: utf8mb4
- **排序规则**: utf8mb4_unicode_ci
- **存储引擎**: InnoDB
- **事务支持**: 完全支持ACID

### 数据库架构图

```mermaid
erDiagram
    users ||--o{ articles : "creates"
    users ||--o{ rss_feeds : "owns"
    users ||--o{ bookmarks : "bookmarks"
    users ||--o{ user_preferences : "has"
    
    categories ||--o{ articles : "categorizes"
    categories ||--o{ rss_feeds : "categorizes"
    
    articles ||--o{ article_tags : "tagged_with"
    tags ||--o{ article_tags : "tags"
    
    articles ||--o{ ai_analysis : "analyzed_by"
    articles ||--o{ bookmarks : "bookmarked"
    
    rss_feeds ||--o{ articles : "generates"
    rss_feeds ||--o{ rss_fetch_logs : "logs"
    
    users ||--o{ ai_configs : "configures"
    ai_configs ||--o{ ai_analysis : "used_by"
    
    users {
        int id PK
        string email UK
        string password_hash
        string name
        string avatar
        json preferences
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    categories {
        int id PK
        string name UK
        string slug UK
        string description
        string color
        int article_count
        timestamp created_at
        timestamp updated_at
    }
    
    articles {
        int id PK
        string title
        text summary
        longtext content
        text ai_summary
        string url UK
        string author
        string source
        string sentiment
        int read_time
        int view_count
        int like_count
        int category_id FK
        int user_id FK
        timestamp published_at
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    tags {
        int id PK
        string name UK
        string display_name
        string color
        int count
        timestamp created_at
        timestamp updated_at
    }
    
    article_tags {
        int id PK
        int article_id FK
        int tag_id FK
        timestamp created_at
    }
    
    rss_feeds {
        int id PK
        string name
        string url UK
        text description
        int category_id FK
        int user_id FK
        string status
        boolean is_active
        int fetch_interval
        timestamp last_fetched_at
        int article_count
        text error_message
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    ai_analysis {
        int id PK
        int article_id FK
        text summary
        json key_points
        json tags
        string sentiment
        float confidence
        string technical_depth
        float readability_score
        json bias_analysis
        json fact_check
        timestamp analyzed_at
        timestamp created_at
        timestamp updated_at
    }
    
    bookmarks {
        int id PK
        int user_id FK
        int article_id FK
        text notes
        timestamp created_at
    }
    
    user_preferences {
        int id PK
        int user_id FK
        string key
        json value
        timestamp created_at
        timestamp updated_at
    }
    
    rss_fetch_logs {
        int id PK
        int rss_feed_id FK
        string status
        int articles_found
        int articles_created
        text error_message
        float fetch_duration
        timestamp started_at
        timestamp completed_at
    }
    
    ai_configs {
        int id PK
        int user_id FK
        string name
        string provider
        string api_base_url
        string api_key_encrypted
        string model
        float temperature
        int max_tokens
        boolean auto_analyze_enabled
        boolean is_active
        json additional_params
        timestamp created_at
        timestamp updated_at
    }
```

## ⚙️ 数据库配置

### MySQL 配置优化
```ini
# my.cnf 配置建议
[mysqld]
# 基础配置
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
default-time-zone = '+00:00'

# InnoDB 配置
innodb_buffer_pool_size = 1G
innodb_log_file_size = 256M
innodb_file_per_table = 1
innodb_flush_log_at_trx_commit = 1

# 连接配置
max_connections = 200
max_connect_errors = 100
connect_timeout = 60

# 查询缓存
query_cache_type = 1
query_cache_size = 128M

# 慢查询日志
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
long_query_time = 2

# 二进制日志
log-bin = mysql-bin
binlog_format = ROW
expire_logs_days = 7
```

## 📊 表结构设计

### 1. 用户表 (users)

```sql
CREATE TABLE users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    avatar VARCHAR(500) DEFAULT NULL,
    email_verified_at TIMESTAMP NULL,
    preferences JSON DEFAULT NULL,
    last_login_at TIMESTAMP NULL,
    login_count INT UNSIGNED DEFAULT 0,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    INDEX idx_email (email),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**字段说明**:
- `preferences`: JSON 格式存储用户偏好设置
- `email_verified_at`: 邮箱验证时间
- `login_count`: 登录次数统计
- `status`: 用户状态枚举

### 2. 分类表 (categories)

```sql
CREATE TABLE categories (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT DEFAULT NULL,
    color VARCHAR(7) DEFAULT '#3B82F6',
    icon VARCHAR(50) DEFAULT NULL,
    article_count INT UNSIGNED DEFAULT 0,
    sort_order INT UNSIGNED DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_slug (slug),
    INDEX idx_active (is_active),
    INDEX idx_sort_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**字段说明**:
- `slug`: URL友好的分类标识符
- `color`: 分类显示颜色（十六进制）
- `article_count`: 分类下文章数量（冗余字段，提升查询性能）
- `sort_order`: 排序权重

### 3. 文章表 (articles)

```sql
CREATE TABLE articles (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    summary TEXT DEFAULT NULL,
    content LONGTEXT DEFAULT NULL,
    ai_summary TEXT DEFAULT NULL,
    url VARCHAR(1000) NOT NULL UNIQUE,
    author VARCHAR(255) DEFAULT NULL,
    source VARCHAR(255) DEFAULT NULL,
    sentiment ENUM('positive', 'neutral', 'negative') DEFAULT 'neutral',
    read_time INT UNSIGNED DEFAULT 5,
    view_count INT UNSIGNED DEFAULT 0,
    like_count INT UNSIGNED DEFAULT 0,
    share_count INT UNSIGNED DEFAULT 0,
    category_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED DEFAULT NULL,
    language VARCHAR(10) DEFAULT 'zh-CN',
    word_count INT UNSIGNED DEFAULT 0,
    image_url VARCHAR(1000) DEFAULT NULL,
    status ENUM('draft', 'published', 'archived') DEFAULT 'published',
    published_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_category_id (category_id),
    INDEX idx_user_id (user_id),
    INDEX idx_source (source),
    INDEX idx_sentiment (sentiment),
    INDEX idx_status (status),
    INDEX idx_published_at (published_at),
    INDEX idx_created_at (created_at),
    INDEX idx_updated_at (updated_at),
    INDEX idx_deleted_at (deleted_at),
    INDEX idx_category_published (category_id, published_at),
    INDEX idx_source_published (source, published_at),
    
    FULLTEXT KEY ft_title_content (title, content),
    FULLTEXT KEY ft_title_summary (title, summary)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**字段说明**:
- `content`: 使用 LONGTEXT 存储完整文章内容
- `ai_summary`: AI 生成的文章摘要
- `sentiment`: 文章情感倾向
- `word_count`: 字数统计，用于阅读时间计算
- `language`: 文章语言标识
- `status`: 文章状态（草稿/已发布/已归档）

### 4. 标签表 (tags)

```sql
CREATE TABLE tags (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    color VARCHAR(7) DEFAULT '#10B981',
    description TEXT DEFAULT NULL,
    count INT UNSIGNED DEFAULT 0,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_name (name),
    INDEX idx_count (count DESC),
    INDEX idx_system (is_system)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 5. 文章标签关联表 (article_tags)

```sql
CREATE TABLE article_tags (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    article_id INT UNSIGNED NOT NULL,
    tag_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
    
    UNIQUE KEY uk_article_tag (article_id, tag_id),
    INDEX idx_article_id (article_id),
    INDEX idx_tag_id (tag_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 6. RSS源表 (rss_feeds)

```sql
CREATE TABLE rss_feeds (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    url VARCHAR(1000) NOT NULL UNIQUE,
    description TEXT DEFAULT NULL,
    category_id INT UNSIGNED NOT NULL,
    user_id INT UNSIGNED NOT NULL,
    status ENUM('active', 'error', 'pending', 'disabled') DEFAULT 'pending',
    is_active BOOLEAN DEFAULT TRUE,
    fetch_interval INT UNSIGNED DEFAULT 60 COMMENT '抓取间隔（分钟）',
    last_fetched_at TIMESTAMP NULL,
    next_fetch_at TIMESTAMP NULL,
    article_count INT UNSIGNED DEFAULT 0,
    success_count INT UNSIGNED DEFAULT 0,
    error_count INT UNSIGNED DEFAULT 0,
    error_message TEXT DEFAULT NULL,
    headers JSON DEFAULT NULL COMMENT '自定义HTTP头',
    auth_config JSON DEFAULT NULL COMMENT '认证配置',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_category_id (category_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_active (is_active),
    INDEX idx_next_fetch (next_fetch_at),
    INDEX idx_created_at (created_at),
    INDEX idx_deleted_at (deleted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 7. AI分析表 (ai_analysis)

```sql
CREATE TABLE ai_analysis (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    article_id INT UNSIGNED NOT NULL,
    model_name VARCHAR(100) DEFAULT 'gpt-3.5-turbo',
    model_version VARCHAR(50) DEFAULT NULL,
    summary TEXT DEFAULT NULL,
    key_points JSON DEFAULT NULL,
    extracted_tags JSON DEFAULT NULL,
    sentiment ENUM('positive', 'neutral', 'negative') DEFAULT 'neutral',
    confidence DECIMAL(3,2) DEFAULT 0.00,
    technical_depth ENUM('beginner', 'intermediate', 'advanced') DEFAULT 'intermediate',
    readability_score DECIMAL(3,1) DEFAULT 0.0,
    bias_analysis JSON DEFAULT NULL,
    fact_check JSON DEFAULT NULL,
    topics JSON DEFAULT NULL,
    emotions JSON DEFAULT NULL,
    processing_time DECIMAL(8,3) DEFAULT NULL COMMENT '处理时间（秒）',
    token_usage INT UNSIGNED DEFAULT NULL,
    cost DECIMAL(10,6) DEFAULT NULL COMMENT 'API调用成本',
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    error_message TEXT DEFAULT NULL,
    analyzed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    
    UNIQUE KEY uk_article_analysis (article_id),
    INDEX idx_sentiment (sentiment),
    INDEX idx_confidence (confidence),
    INDEX idx_status (status),
    INDEX idx_analyzed_at (analyzed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 8. 收藏表 (bookmarks)

```sql
CREATE TABLE bookmarks (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    article_id INT UNSIGNED NOT NULL,
    notes TEXT DEFAULT NULL,
    tags VARCHAR(500) DEFAULT NULL COMMENT '用户自定义标签',
    is_favorite BOOLEAN DEFAULT FALSE,
    read_progress DECIMAL(3,2) DEFAULT 0.00 COMMENT '阅读进度百分比',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
    
    UNIQUE KEY uk_user_article (user_id, article_id),
    INDEX idx_user_id (user_id),
    INDEX idx_article_id (article_id),
    INDEX idx_favorite (is_favorite),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 9. 用户偏好表 (user_preferences)

```sql
CREATE TABLE user_preferences (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    preference_key VARCHAR(100) NOT NULL,
    preference_value JSON NOT NULL,
    description TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    UNIQUE KEY uk_user_key (user_id, preference_key),
    INDEX idx_user_id (user_id),
    INDEX idx_key (preference_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 10. RSS抓取日志表 (rss_fetch_logs)

```sql
CREATE TABLE rss_fetch_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    rss_feed_id INT UNSIGNED NOT NULL,
    status ENUM('success', 'error', 'timeout', 'no_new_content') NOT NULL,
    articles_found INT UNSIGNED DEFAULT 0,
    articles_created INT UNSIGNED DEFAULT 0,
    articles_updated INT UNSIGNED DEFAULT 0,
    fetch_duration DECIMAL(8,3) DEFAULT NULL COMMENT '抓取耗时（秒）',
    error_message TEXT DEFAULT NULL,
    http_status_code INT UNSIGNED DEFAULT NULL,
    response_size INT UNSIGNED DEFAULT NULL COMMENT '响应大小（字节）',
    started_at TIMESTAMP NOT NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (rss_feed_id) REFERENCES rss_feeds(id) ON DELETE CASCADE,
    
    INDEX idx_rss_feed_id (rss_feed_id),
    INDEX idx_status (status),
    INDEX idx_started_at (started_at),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 11. 搜索日志表 (search_logs)

```sql
CREATE TABLE search_logs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED DEFAULT NULL,
    query VARCHAR(500) NOT NULL,
    filters JSON DEFAULT NULL,
    results_count INT UNSIGNED DEFAULT 0,
    search_time DECIMAL(8,3) DEFAULT NULL COMMENT '搜索耗时（秒）',
    clicked_result_id INT UNSIGNED DEFAULT NULL,
    clicked_position INT UNSIGNED DEFAULT NULL,
    session_id VARCHAR(100) DEFAULT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent TEXT DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_user_id (user_id),
    INDEX idx_query (query(100)),
    INDEX idx_created_at (created_at),
    INDEX idx_session_id (session_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 12. 系统配置表 (system_configs)

```sql
CREATE TABLE system_configs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(100) NOT NULL UNIQUE,
    config_value JSON NOT NULL,
    description TEXT DEFAULT NULL,
    is_public BOOLEAN DEFAULT FALSE COMMENT '是否允许前端读取',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_key (config_key),
    INDEX idx_public (is_public)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 13. AI配置表 (ai_configs)

```sql
CREATE TABLE ai_configs (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL DEFAULT 'Default AI Config',
    provider ENUM('openai', 'anthropic', 'azure', 'google', 'custom') NOT NULL DEFAULT 'openai',
    api_base_url VARCHAR(500) NOT NULL,
    api_key_encrypted TEXT NOT NULL COMMENT '加密存储的API密钥',
    model VARCHAR(100) NOT NULL DEFAULT 'gpt-3.5-turbo',
    temperature DECIMAL(3,2) DEFAULT 0.70 COMMENT '生成温度 0.0-2.0',
    max_tokens INT UNSIGNED DEFAULT 1000 COMMENT '最大token数',
    auto_analyze_enabled BOOLEAN DEFAULT TRUE COMMENT '是否自动分析新文章',
    is_active BOOLEAN DEFAULT TRUE COMMENT '是否启用此配置',
    additional_params JSON DEFAULT NULL COMMENT '额外参数配置',
    usage_stats JSON DEFAULT NULL COMMENT '使用统计',
    last_used_at TIMESTAMP NULL COMMENT '最后使用时间',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    
    INDEX idx_user_id (user_id),
    INDEX idx_provider (provider),
    INDEX idx_active (is_active),
    INDEX idx_last_used (last_used_at),
    UNIQUE KEY uk_user_name (user_id, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**字段说明**:
- `api_key_encrypted`: 使用AES加密存储API密钥，确保安全性
- `temperature`: AI生成的创造性程度，0.0最保守，2.0最创新
- `additional_params`: 存储特定提供商的额外参数，如top_p、frequency_penalty等
- `usage_stats`: 记录API调用次数、花费、成功率等统计信息
- `uk_user_name`: 确保同一用户下配置名称唯一

## 🔗 关系设计

### 主要关系说明

1. **用户-文章关系** (1:N)
   - 一个用户可以创建多篇文章
   - 文章可以没有关联用户（来自RSS源）

2. **分类-文章关系** (1:N)
   - 每篇文章必须属于一个分类
   - 一个分类下可以有多篇文章

3. **文章-标签关系** (N:M)
   - 一篇文章可以有多个标签
   - 一个标签可以关联多篇文章
   - 通过 `article_tags` 中间表实现

4. **用户-收藏关系** (N:M)
   - 一个用户可以收藏多篇文章
   - 一篇文章可以被多个用户收藏
   - 通过 `bookmarks` 表实现

5. **RSS源-文章关系** (1:N)
   - 一个RSS源可以产生多篇文章
   - 每篇文章标记来源RSS源

6. **文章-AI分析关系** (1:1)
   - 每篇文章最多有一个AI分析结果
   - AI分析结果唯一对应一篇文章

7. **用户-AI配置关系** (1:N)
   - 一个用户可以有多个AI配置（如不同的模型配置）
   - 每个AI配置属于一个用户
   - 支持多AI提供商配置切换

8. **AI配置-AI分析关系** (1:N)
   - 一个AI配置可以用于多次分析
   - 每次AI分析记录使用的配置信息

## 📈 索引策略

### 主键索引
所有表都使用自增整数作为主键，确保查询性能。

### 唯一索引
- `users.email`: 确保邮箱唯一性
- `categories.name`, `categories.slug`: 确保分类名称和标识符唯一
- `articles.url`: 确保文章URL唯一，避免重复抓取
- `tags.name`: 确保标签名称唯一
- `rss_feeds.url`: 确保RSS源URL唯一

### 复合索引
- `articles(category_id, published_at)`: 优化分类页面文章列表查询
- `articles(source, published_at)`: 优化按来源查询
- `article_tags(article_id, tag_id)`: 优化文章-标签关联查询
- `bookmarks(user_id, article_id)`: 优化用户收藏查询

### 全文索引
- `articles(title, content)`: 支持文章全文搜索
- `articles(title, summary)`: 支持标题和摘要搜索

### 查询优化建议

```sql
-- 1. 获取分类下的最新文章（使用复合索引）
SELECT * FROM articles 
WHERE category_id = 1 AND status = 'published' 
ORDER BY published_at DESC 
LIMIT 20;

-- 2. 搜索包含关键词的文章（使用全文索引）
SELECT *, MATCH(title, content) AGAINST('人工智能' IN NATURAL LANGUAGE MODE) as relevance
FROM articles 
WHERE MATCH(title, content) AGAINST('人工智能' IN NATURAL LANGUAGE MODE)
ORDER BY relevance DESC;

-- 3. 获取用户的收藏文章（使用复合索引）
SELECT a.* FROM articles a
INNER JOIN bookmarks b ON a.id = b.article_id
WHERE b.user_id = 1
ORDER BY b.created_at DESC;

-- 4. 获取热门标签（使用count索引）
SELECT * FROM tags 
WHERE count > 0 
ORDER BY count DESC 
LIMIT 20;
```

## 🚚 数据迁移

### 迁移文件结构

```
migrations/
├── 001_create_users_table.sql
├── 002_create_categories_table.sql
├── 003_create_articles_table.sql
├── 004_create_tags_table.sql
├── 005_create_article_tags_table.sql
├── 006_create_rss_feeds_table.sql
├── 007_create_ai_analysis_table.sql
├── 008_create_bookmarks_table.sql
├── 009_create_user_preferences_table.sql
├── 010_create_rss_fetch_logs_table.sql
├── 011_create_search_logs_table.sql
├── 012_create_system_configs_table.sql
├── 013_add_fulltext_indexes.sql
├── 014_add_performance_indexes.sql
└── 015_seed_default_data.sql
```

### 示例迁移脚本

```bash
#!/bin/bash
# migrate.sh - 数据库迁移脚本

set -e

DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-3306}
DB_NAME=${DB_NAME:-infomind}
DB_USER=${DB_USER:-root}
DB_PASS=${DB_PASS:-password}

echo "开始数据库迁移..."

# 创建数据库（如果不存在）
mysql -h$DB_HOST -P$DB_PORT -u$DB_USER -p$DB_PASS -e "CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 执行迁移文件
for migration in migrations/*.sql; do
    echo "执行迁移: $migration"
    mysql -h$DB_HOST -P$DB_PORT -u$DB_USER -p$DB_PASS $DB_NAME < "$migration"
done

echo "数据库迁移完成！"
```

### 种子数据脚本

```sql
-- 015_seed_default_data.sql
-- 插入默认分类
INSERT INTO categories (name, slug, description, color, sort_order) VALUES
('技术', 'technology', '技术相关文章', '#3B82F6', 1),
('人工智能', 'ai', 'AI和机器学习相关', '#8B5CF6', 2),
('编程', 'programming', '编程语言和开发', '#06B6D4', 3),
('设计', 'design', 'UI/UX设计', '#EC4899', 4),
('商业', 'business', '商业和创业', '#10B981', 5);

-- 插入系统标签
INSERT INTO tags (name, display_name, color, is_system) VALUES
('frontend', '前端开发', '#61DAFB', TRUE),
('backend', '后端开发', '#68D391', TRUE),
('ai', '人工智能', '#A78BFA', TRUE),
('ml', '机器学习', '#F687B3', TRUE),
('startup', '创业', '#FBD38D', TRUE),
('tutorial', '教程', '#9AE6B4', TRUE),
('news', '新闻', '#F6AD55', TRUE);

-- 插入系统配置
INSERT INTO system_configs (config_key, config_value, description, is_public) VALUES
('site_name', '"InfoMind"', '网站名称', TRUE),
('ai_analysis_enabled', 'true', '是否启用AI分析', TRUE),
('max_articles_per_page', '20', '每页最大文章数', TRUE),
('rss_fetch_interval', '60', 'RSS抓取间隔（分钟）', FALSE),
('ai_api_key', '"your-api-key"', 'AI服务API密钥', FALSE);
```

## ⚡ 性能优化

### 查询优化策略

1. **分页查询优化**
```sql
-- 避免使用 OFFSET，使用游标分页
SELECT * FROM articles 
WHERE id > ? 
ORDER BY id 
LIMIT 20;

-- 或使用延迟关联
SELECT a.* FROM articles a
INNER JOIN (
    SELECT id FROM articles 
    WHERE category_id = 1 
    ORDER BY published_at DESC 
    LIMIT 20 OFFSET 100
) t ON a.id = t.id;
```

2. **统计查询优化**
```sql
-- 使用冗余字段避免实时统计
UPDATE categories 
SET article_count = (
    SELECT COUNT(*) FROM articles 
    WHERE category_id = categories.id 
    AND status = 'published'
    AND deleted_at IS NULL
);
```

3. **搜索查询优化**
```sql
-- 创建搜索专用的视图
CREATE VIEW searchable_articles AS
SELECT 
    id, title, summary, author, source,
    category_id, published_at,
    MATCH(title, content) AGAINST(? IN NATURAL LANGUAGE MODE) as relevance
FROM articles 
WHERE status = 'published' 
AND deleted_at IS NULL;
```

### 缓存策略

1. **查询结果缓存**
   - 热门文章列表缓存5分钟
   - 分类文章列表缓存10分钟
   - 用户收藏列表缓存30分钟

2. **计数器缓存**
   - 文章阅读数每5分钟批量更新
   - 标签使用数每小时更新
   - 分类文章数每天更新

3. **Redis 缓存键设计**
```
articles:list:{category_id}:{page}:{per_page}
articles:detail:{id}
articles:trending:{period}
user:{user_id}:bookmarks
tags:popular:{limit}
categories:with_counts
```

## 🔒 备份策略

### 备份方案

1. **全量备份**
   - 每日凌晨2点执行全量备份
   - 保留30天的备份文件
   - 使用 mysqldump 进行逻辑备份

```bash
#!/bin/bash
# backup.sh - 数据库备份脚本

BACKUP_DIR="/backup/mysql"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="infomind_backup_$DATE.sql.gz"

# 创建备份目录
mkdir -p $BACKUP_DIR

# 执行备份
mysqldump -h$DB_HOST -u$DB_USER -p$DB_PASS \
    --single-transaction \
    --routines \
    --triggers \
    --events \
    $DB_NAME | gzip > "$BACKUP_DIR/$BACKUP_FILE"

# 清理30天前的备份
find $BACKUP_DIR -name "infomind_backup_*.sql.gz" -mtime +30 -delete

echo "备份完成: $BACKUP_FILE"
```

2. **增量备份**
   - 启用 binlog 进行增量备份
   - 每小时执行一次 binlog 归档
   - 配合全量备份实现点对点恢复

3. **备份验证**
   - 定期在测试环境验证备份文件
   - 自动化备份恢复测试
   - 监控备份文件大小和完整性

### 恢复策略

```bash
#!/bin/bash
# restore.sh - 数据库恢复脚本

BACKUP_FILE=$1
RESTORE_DB=${2:-infomind_restore}

if [ -z "$BACKUP_FILE" ]; then
    echo "使用方法: $0 <backup_file> [restore_db_name]"
    exit 1
fi

# 创建恢复数据库
mysql -h$DB_HOST -u$DB_USER -p$DB_PASS -e "DROP DATABASE IF EXISTS $RESTORE_DB;"
mysql -h$DB_HOST -u$DB_USER -p$DB_PASS -e "CREATE DATABASE $RESTORE_DB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# 恢复数据
gunzip -c "$BACKUP_FILE" | mysql -h$DB_HOST -u$DB_USER -p$DB_PASS $RESTORE_DB

echo "数据库恢复完成: $RESTORE_DB"
```

## 📊 监控指标

### 关键性能指标

1. **查询性能**
   - 慢查询数量和频率
   - 平均查询响应时间
   - 索引使用效率

2. **存储指标**
   - 数据库大小增长趋势
   - 表空间使用情况
   - 索引空间占用

3. **连接指标**
   - 并发连接数
   - 连接池使用率
   - 连接超时次数

### 监控查询

```sql
-- 查看慢查询
SELECT * FROM mysql.slow_log 
WHERE start_time > DATE_SUB(NOW(), INTERVAL 1 HOUR)
ORDER BY query_time DESC;

-- 查看表大小
SELECT 
    table_name,
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'size_mb'
FROM information_schema.tables 
WHERE table_schema = 'infomind'
ORDER BY (data_length + index_length) DESC;

-- 查看索引使用情况
SELECT 
    object_schema,
    object_name,
    index_name,
    count_read,
    count_write,
    count_fetch,
    count_insert,
    count_update,
    count_delete
FROM performance_schema.table_io_waits_summary_by_index_usage
WHERE object_schema = 'infomind';
```

---

这份数据库设计文档提供了 InfoMind 平台完整的数据库架构。随着业务发展，我们会持续优化表结构和索引策略，确保系统的高性能和可扩展性。