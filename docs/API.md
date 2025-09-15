# InfoMind API 文档

InfoMind 后端 API 提供完整的 RESTful 接口，支持文章管理、RSS 订阅、AI 分析、用户认证等功能。

## 📋 目录

- [基础信息](#基础信息)
- [认证授权](#认证授权)
- [响应格式](#响应格式)
- [错误处理](#错误处理)
- [用户管理 API](#用户管理-api)
- [文章管理 API](#文章管理-api)
- [RSS 管理 API](#rss-管理-api)
- [分类标签 API](#分类标签-api)
- [AI 分析 API](#ai-分析-api)
- [搜索 API](#搜索-api)
- [统计 API](#统计-api)

## 🌐 基础信息

### 服务器地址
- **开发环境**: `http://localhost:8080`
- **测试环境**: `https://api-test.infomind.com`
- **生产环境**: `https://api.infomind.com`

### API 版本
- **当前版本**: `v1`
- **基础路径**: `/api/v1`

### 通用请求头
```http
Content-Type: application/json
Accept: application/json
Authorization: Bearer {token}
User-Agent: InfoMind-Client/1.0
```

## 🔐 认证授权

InfoMind 使用 JWT (JSON Web Token) 进行用户认证。

### 获取访问令牌

#### 用户登录
```http
POST /api/v1/auth/login
```

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应**:
```json
{
  "success": true,
  "message": "登录成功",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 3600,
    "token_type": "Bearer",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "用户名",
      "avatar": "https://example.com/avatar.jpg",
      "created_at": "2024-01-01T00:00:00Z"
    }
  }
}
```

#### 刷新令牌
```http
POST /api/v1/auth/refresh
```

**请求体**:
```json
{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### 用户注册
```http
POST /api/v1/auth/register
```

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "用户名",
  "avatar": "https://example.com/avatar.jpg"
}
```

## 📄 响应格式

### 成功响应格式
```json
{
  "success": true,
  "message": "操作成功",
  "data": {
    // 响应数据
  },
  "meta": {
    // 元数据（可选）
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 100,
      "total_pages": 5
    }
  }
}
```

### 分页响应格式
```json
{
  "success": true,
  "message": "获取成功",
  "data": [
    // 数据数组
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 100,
      "total_pages": 5,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

## ❌ 错误处理

### 错误响应格式
```json
{
  "success": false,
  "message": "错误描述",
  "error": {
    "code": "ERROR_CODE",
    "details": "详细错误信息",
    "field": "出错字段名（验证错误时）"
  }
}
```

### 常见错误码
| HTTP 状态码 | 错误码 | 描述 |
|------------|-------|------|
| 400 | INVALID_REQUEST | 请求参数错误 |
| 401 | UNAUTHORIZED | 未授权访问 |
| 403 | FORBIDDEN | 权限不足 |
| 404 | NOT_FOUND | 资源不存在 |
| 409 | CONFLICT | 资源冲突 |
| 422 | VALIDATION_ERROR | 数据验证失败 |
| 429 | RATE_LIMIT_EXCEEDED | 请求频率超限 |
| 500 | INTERNAL_ERROR | 服务器内部错误 |

## 👤 用户管理 API

### 获取当前用户信息
```http
GET /api/v1/user/profile
Authorization: Bearer {token}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "name": "用户名",
    "avatar": "https://example.com/avatar.jpg",
    "preferences": {
      "theme": "dark",
      "language": "zh-CN",
      "ai_analysis_enabled": true,
      "email_notifications": true
    },
    "stats": {
      "articles_read": 156,
      "bookmarks_count": 23,
      "rss_feeds_count": 8
    },
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-15T12:30:00Z"
  }
}
```

### 更新用户信息
```http
PUT /api/v1/user/profile
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "name": "新用户名",
  "avatar": "https://example.com/new-avatar.jpg",
  "preferences": {
    "theme": "light",
    "language": "en-US",
    "ai_analysis_enabled": false,
    "email_notifications": false
  }
}
```

### 修改密码
```http
PUT /api/v1/user/password
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "current_password": "old_password",
  "new_password": "new_password",
  "confirm_password": "new_password"
}
```

## 📰 文章管理 API

### 获取文章列表
```http
GET /api/v1/articles
```

**查询参数**:
- `page` (int): 页码，默认 1
- `per_page` (int): 每页数量，默认 20，最大 100
- `category_id` (int): 分类 ID 过滤
- `tag` (string): 标签过滤，支持多个标签用逗号分隔
- `source` (string): 来源过滤
- `sentiment` (string): 情感过滤 (positive/neutral/negative)
- `search` (string): 关键词搜索
- `sort` (string): 排序方式 (created_at/updated_at/published_at/read_time)
- `order` (string): 排序方向 (asc/desc)，默认 desc
- `date_from` (string): 开始日期 (YYYY-MM-DD)
- `date_to` (string): 结束日期 (YYYY-MM-DD)
- `bookmarked` (bool): 是否只显示收藏的文章

**示例请求**:
```http
GET /api/v1/articles?page=1&per_page=20&category_id=1&tag=ai,machine-learning&sort=published_at&order=desc
```

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "AI技术的最新发展趋势",
      "summary": "本文探讨了人工智能技术在2024年的最新发展趋势...",
      "ai_summary": "AI领域正在经历快速发展，主要体现在...",
      "content": "完整的文章内容...",
      "url": "https://example.com/article/1",
      "author": "张三",
      "source": "TechCrunch",
      "sentiment": "positive",
      "read_time": 8,
      "is_bookmarked": false,
      "category": {
        "id": 1,
        "name": "人工智能",
        "slug": "ai"
      },
      "tags": [
        {
          "id": 1,
          "name": "ai",
          "count": 156
        },
        {
          "id": 2,
          "name": "machine-learning",
          "count": 89
        }
      ],
      "published_at": "2024-01-15T10:00:00Z",
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T11:00:00Z"
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 156,
      "total_pages": 8,
      "has_next": true,
      "has_prev": false
    }
  }
}
```

### 获取单篇文章详情
```http
GET /api/v1/articles/{id}
```

**路径参数**:
- `id` (int): 文章 ID

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "AI技术的最新发展趋势",
    "summary": "本文探讨了人工智能技术在2024年的最新发展趋势...",
    "ai_summary": "AI领域正在经历快速发展，主要体现在...",
    "content": "完整的文章内容...",
    "url": "https://example.com/article/1",
    "author": "张三",
    "source": "TechCrunch",
    "sentiment": "positive",
    "read_time": 8,
    "is_bookmarked": false,
    "view_count": 245,
    "like_count": 12,
    "category": {
      "id": 1,
      "name": "人工智能",
      "slug": "ai"
    },
    "tags": [
      {
        "id": 1,
        "name": "ai",
        "count": 156
      }
    ],
    "ai_analysis": {
      "key_points": [
        "AI技术正在快速发展",
        "机器学习算法不断优化",
        "应用场景越来越广泛"
      ],
      "confidence": 0.95,
      "analyzed_at": "2024-01-15T11:00:00Z"
    },
    "published_at": "2024-01-15T10:00:00Z",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-15T11:00:00Z"
  }
}
```

### 创建文章
```http
POST /api/v1/articles
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "title": "文章标题",
  "summary": "文章摘要",
  "content": "文章内容",
  "url": "https://example.com/article",
  "author": "作者名",
  "source": "来源",
  "category_id": 1,
  "tags": ["ai", "technology"],
  "published_at": "2024-01-15T10:00:00Z"
}
```

**响应**: 返回创建的文章详情

### 更新文章
```http
PUT /api/v1/articles/{id}
Authorization: Bearer {token}
```

**请求体**: 同创建文章，所有字段可选

### 删除文章
```http
DELETE /api/v1/articles/{id}
Authorization: Bearer {token}
```

### 收藏/取消收藏文章
```http
POST /api/v1/articles/{id}/bookmark
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "bookmarked": true
}
```

### 获取推荐文章
```http
GET /api/v1/articles/recommended
Authorization: Bearer {token}
```

**查询参数**:
- `limit` (int): 返回数量，默认 10，最大 50
- `algorithm` (string): 推荐算法 (collaborative/content/hybrid)，默认 hybrid

## 📡 RSS 管理 API

### 获取 RSS 源列表
```http
GET /api/v1/rss-feeds
Authorization: Bearer {token}
```

**查询参数**:
- `page` (int): 页码
- `per_page` (int): 每页数量
- `category_id` (int): 分类过滤
- `status` (string): 状态过滤 (active/error/pending)
- `search` (string): 名称或URL搜索

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "TechCrunch",
      "url": "https://techcrunch.com/feed/",
      "description": "最新科技资讯",
      "category": {
        "id": 1,
        "name": "科技",
        "slug": "technology"
      },
      "status": "active",
      "is_active": true,
      "fetch_interval": 60,
      "last_fetched_at": "2024-01-15T12:00:00Z",
      "article_count": 156,
      "error_message": null,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-15T12:00:00Z"
    }
  ]
}
```

### 创建 RSS 源
```http
POST /api/v1/rss-feeds
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "name": "RSS源名称",
  "url": "https://example.com/rss.xml",
  "description": "RSS源描述",
  "category_id": 1,
  "fetch_interval": 60,
  "is_active": true
}
```

### 更新 RSS 源
```http
PUT /api/v1/rss-feeds/{id}
Authorization: Bearer {token}
```

### 删除 RSS 源
```http
DELETE /api/v1/rss-feeds/{id}
Authorization: Bearer {token}
```

### 手动抓取 RSS 源
```http
POST /api/v1/rss-feeds/{id}/fetch
Authorization: Bearer {token}
```

**响应**:
```json
{
  "success": true,
  "message": "RSS源抓取任务已启动",
  "data": {
    "task_id": "fetch_rss_123",
    "estimated_completion": "2024-01-15T12:05:00Z"
  }
}
```

### 验证 RSS URL
```http
POST /api/v1/rss-feeds/validate
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "url": "https://example.com/rss.xml"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "is_valid": true,
    "title": "RSS源标题",
    "description": "RSS源描述",
    "items_count": 20,
    "last_updated": "2024-01-15T10:00:00Z"
  }
}
```

## 🏷️ 分类标签 API

### 获取分类列表
```http
GET /api/v1/categories
```

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "人工智能",
      "slug": "ai",
      "description": "AI相关文章",
      "article_count": 156,
      "color": "#3B82F6",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 创建分类
```http
POST /api/v1/categories
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "name": "分类名称",
  "slug": "category-slug",
  "description": "分类描述",
  "color": "#3B82F6"
}
```

### 获取标签列表
```http
GET /api/v1/tags
```

**查询参数**:
- `popular` (bool): 是否只返回热门标签
- `limit` (int): 返回数量限制
- `search` (string): 标签名搜索

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "ai",
      "display_name": "人工智能",
      "count": 156,
      "color": "#10B981",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### 创建标签
```http
POST /api/v1/tags
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "name": "tag-name",
  "display_name": "标签显示名",
  "color": "#10B981"
}
```

## 🤖 AI 分析 API

### 获取AI配置
```http
GET /api/v1/ai/config
Authorization: Bearer {token}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "provider": "openai",
    "api_base_url": "https://api.openai.com/v1",
    "model": "gpt-3.5-turbo",
    "temperature": 0.7,
    "max_tokens": 1000,
    "auto_analyze_enabled": true,
    "is_active": true,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-15T12:00:00Z"
  }
}
```

### 更新AI配置
```http
PUT /api/v1/ai/config
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "provider": "openai",
  "api_base_url": "https://api.openai.com/v1",
  "api_key": "sk-your-api-key-here",
  "model": "gpt-4",
  "temperature": 0.7,
  "max_tokens": 1500,
  "auto_analyze_enabled": true
}
```

**响应**:
```json
{
  "success": true,
  "message": "AI配置更新成功",
  "data": {
    "id": 1,
    "provider": "openai",
    "api_base_url": "https://api.openai.com/v1",
    "model": "gpt-4",
    "temperature": 0.7,
    "max_tokens": 1500,
    "auto_analyze_enabled": true,
    "is_active": true,
    "updated_at": "2024-01-15T12:30:00Z"
  }
}
```

### 测试AI连接
```http
POST /api/v1/ai/test-connection
Authorization: Bearer {token}
```

**请求体** (可选，使用当前配置如果为空):
```json
{
  "provider": "openai",
  "api_base_url": "https://api.openai.com/v1",
  "api_key": "sk-your-api-key-here",
  "model": "gpt-3.5-turbo"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "connection_status": "success",
    "response_time": 1.23,
    "model_info": {
      "model": "gpt-3.5-turbo",
      "max_tokens": 4096,
      "supports_functions": true
    },
    "test_message": "连接测试成功，AI服务响应正常"
  }
}
```

### 获取支持的模型列表
```http
GET /api/v1/ai/models
Authorization: Bearer {token}
```

**查询参数**:
- `provider` (string): AI提供商 (openai/anthropic/azure/custom)

**响应**:
```json
{
  "success": true,
  "data": {
    "provider": "openai",
    "models": [
      {
        "id": "gpt-3.5-turbo",
        "name": "GPT-3.5 Turbo",
        "description": "快速且经济的模型，适合大多数任务",
        "max_tokens": 4096,
        "cost_per_1k_tokens": {
          "input": 0.0015,
          "output": 0.002
        }
      },
      {
        "id": "gpt-4",
        "name": "GPT-4",
        "description": "最强大的模型，适合复杂推理任务",
        "max_tokens": 8192,
        "cost_per_1k_tokens": {
          "input": 0.03,
          "output": 0.06
        }
      }
    ]
  }
}
```

### 分析文章
```http
POST /api/v1/articles/{id}/analyze
Authorization: Bearer {token}
```

**请求体** (可选):
```json
{
  "force": false,
  "analysis_type": "full",
  "custom_prompt": "请重点分析技术实现细节",
  "use_config_id": 1
}
```

**响应**:
```json
{
  "success": true,
  "message": "AI分析任务已启动",
  "data": {
    "task_id": "analyze_article_123",
    "estimated_completion": "2024-01-15T12:02:00Z"
  }
}
```

### 获取分析结果
```http
GET /api/v1/articles/{id}/analysis
Authorization: Bearer {token}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "article_id": 123,
    "summary": "AI生成的文章摘要...",
    "key_points": [
      "关键要点1",
      "关键要点2",
      "关键要点3"
    ],
    "tags": ["ai", "technology", "innovation"],
    "sentiment": "positive",
    "confidence": 0.95,
    "technical_depth": "intermediate",
    "readability_score": 8.5,
    "bias_analysis": {
      "political": "neutral",
      "commercial": "slight_positive"
    },
    "fact_check": {
      "verifiable_claims": 5,
      "verified_claims": 4,
      "confidence": 0.8
    },
    "analyzed_at": "2024-01-15T11:00:00Z"
  }
}
```

### 批量分析文章
```http
POST /api/v1/articles/analyze/batch
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "article_ids": [1, 2, 3, 4, 5],
  "analysis_type": "summary",
  "priority": "normal"
}
```

### 自定义分析
```http
POST /api/v1/ai/analyze
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "content": "要分析的文本内容",
  "analysis_type": "custom",
  "prompt": "请分析以下内容的技术可行性",
  "parameters": {
    "max_tokens": 500,
    "temperature": 0.7
  }
}
```

## 🔍 搜索 API

### 全文搜索
```http
GET /api/v1/search
```

**查询参数**:
- `q` (string): 搜索关键词，必填
- `type` (string): 搜索类型 (articles/rss-feeds/tags/all)，默认 articles
- `page` (int): 页码
- `per_page` (int): 每页数量
- `category_id` (int): 分类过滤
- `date_from` (string): 开始日期
- `date_to` (string): 结束日期
- `sort` (string): 排序方式 (relevance/date/popularity)

**示例请求**:
```http
GET /api/v1/search?q=artificial intelligence&type=articles&category_id=1&sort=relevance
```

**响应**:
```json
{
  "success": true,
  "data": {
    "query": "artificial intelligence",
    "total_results": 156,
    "search_time": 0.045,
    "suggestions": ["machine learning", "deep learning", "neural networks"],
    "results": [
      {
        "type": "article",
        "id": 1,
        "title": "人工智能的未来发展",
        "summary": "探讨AI技术的发展趋势...",
        "url": "https://example.com/article/1",
        "relevance_score": 0.95,
        "highlights": {
          "title": ["<mark>人工智能</mark>的未来发展"],
          "content": ["<mark>人工智能</mark>技术正在快速发展..."]
        },
        "published_at": "2024-01-15T10:00:00Z"
      }
    ]
  },
  "meta": {
    "pagination": {
      "page": 1,
      "per_page": 20,
      "total": 156,
      "total_pages": 8
    }
  }
}
```

### 搜索建议
```http
GET /api/v1/search/suggestions
```

**查询参数**:
- `q` (string): 搜索前缀
- `limit` (int): 建议数量，默认 10

**响应**:
```json
{
  "success": true,
  "data": [
    {
      "text": "artificial intelligence",
      "count": 156,
      "type": "keyword"
    },
    {
      "text": "AI技术发展",
      "count": 89,
      "type": "phrase"
    }
  ]
}
```

### 热门搜索
```http
GET /api/v1/search/trending
```

**查询参数**:
- `period` (string): 时间周期 (day/week/month)，默认 week
- `limit` (int): 返回数量，默认 10

## 📊 统计 API

### 获取仪表板统计
```http
GET /api/v1/stats/dashboard
Authorization: Bearer {token}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "articles": {
      "total": 1256,
      "today": 23,
      "this_week": 156,
      "growth_rate": 12.5
    },
    "rss_feeds": {
      "total": 15,
      "active": 12,
      "error": 2,
      "pending": 1
    },
    "categories": {
      "total": 8,
      "most_popular": {
        "id": 1,
        "name": "人工智能",
        "count": 456
      }
    },
    "user_activity": {
      "bookmarks": 23,
      "articles_read": 156,
      "search_queries": 45
    },
    "ai_analysis": {
      "analyzed_articles": 1100,
      "pending_analysis": 12,
      "analysis_accuracy": 0.94
    }
  }
}
```

### 获取文章统计
```http
GET /api/v1/stats/articles
Authorization: Bearer {token}
```

**查询参数**:
- `period` (string): 统计周期 (day/week/month/year)
- `group_by` (string): 分组方式 (day/week/month/category/source)

**响应**:
```json
{
  "success": true,
  "data": {
    "period": "week",
    "total_articles": 156,
    "timeline": [
      {
        "date": "2024-01-08",
        "count": 15,
        "sentiment": {
          "positive": 8,
          "neutral": 5,
          "negative": 2
        }
      }
    ],
    "by_category": [
      {
        "category": "人工智能",
        "count": 45,
        "percentage": 28.8
      }
    ],
    "by_source": [
      {
        "source": "TechCrunch",
        "count": 23,
        "percentage": 14.7
      }
    ]
  }
}
```

## 🔄 Webhooks

### 注册 Webhook
```http
POST /api/v1/webhooks
Authorization: Bearer {token}
```

**请求体**:
```json
{
  "url": "https://your-app.com/webhook",
  "events": ["article.created", "article.analyzed", "rss.fetched"],
  "secret": "your_webhook_secret",
  "active": true
}
```

### Webhook 事件类型
- `article.created`: 文章创建
- `article.updated`: 文章更新
- `article.analyzed`: 文章AI分析完成
- `rss.fetched`: RSS源抓取完成
- `user.registered`: 用户注册

### Webhook 载荷示例
```json
{
  "event": "article.created",
  "timestamp": "2024-01-15T12:00:00Z",
  "data": {
    "article": {
      "id": 123,
      "title": "新文章标题",
      // ... 其他文章字段
    }
  }
}
```

## 📝 API 使用示例

### JavaScript/TypeScript
```typescript
// API 客户端示例
class InfoMindAPI {
  private baseURL = 'https://api.infomind.com/api/v1'
  private token: string | null = null

  setToken(token: string) {
    this.token = token
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    }

    const response = await fetch(url, { ...options, headers })
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'API request failed')
    }

    return data
  }

  async getArticles(params: any = {}) {
    const searchParams = new URLSearchParams(params)
    return this.request(`/articles?${searchParams}`)
  }

  async createArticle(article: any) {
    return this.request('/articles', {
      method: 'POST',
      body: JSON.stringify(article),
    })
  }
}

// 使用示例
const api = new InfoMindAPI()
api.setToken('your_access_token')

// 获取文章列表
const articles = await api.getArticles({
  page: 1,
  per_page: 20,
  category_id: 1
})

// 创建文章
const newArticle = await api.createArticle({
  title: '新文章标题',
  content: '文章内容',
  category_id: 1
})
```

### curl 示例
```bash
# 登录获取 token
curl -X POST https://api.infomind.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# 获取文章列表
curl -X GET "https://api.infomind.com/api/v1/articles?page=1&per_page=20" \
  -H "Authorization: Bearer your_access_token"

# 创建文章
curl -X POST https://api.infomind.com/api/v1/articles \
  -H "Authorization: Bearer your_access_token" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "新文章标题",
    "content": "文章内容",
    "category_id": 1,
    "tags": ["ai", "technology"]
  }'
```

## 🚀 API 版本变更

### v1.1 (计划中)
- 增加文章相似度API
- 支持文章自动分类
- 增加用户行为分析API

### v1.0 (当前)
- 基础CRUD操作
- RSS源管理
- AI分析功能
- 搜索功能

---

## 📞 技术支持

如有 API 使用问题，请联系：
- **邮箱**: api-support@infomind.com
- **文档**: https://docs.infomind.com
- **状态页面**: https://status.infomind.com

更多详细信息请参考在线 API 文档和 Postman 集合。