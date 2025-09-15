# InfoMind 技术架构文档

本文档详细描述 InfoMind 平台的前后端分离技术架构、设计决策和实现细节。

## 📋 目录

- [架构概览](#架构概览)
- [技术栈选择](#技术栈选择)
- [项目结构](#项目结构)
- [前端架构](#前端架构)
- [后端架构](#后端架构)
- [数据库设计](#数据库设计)
- [API设计](#api设计)
- [数据流设计](#数据流设计)
- [性能优化](#性能优化)
- [安全考虑](#安全考虑)
- [部署策略](#部署策略)

## 🏗️ 架构概览

InfoMind 采用现代化的前后端分离架构，前端基于 React 生态系统，后端使用 Go 语言，数据存储采用 MySQL，注重性能、可维护性和用户体验。

### 整体架构图

```mermaid
graph TB
    subgraph "前端层 (Frontend)"
        A[Next.js App Router] --> B[React Components]
        B --> C[UI Component Library]
        C --> D[Tailwind CSS]
        A --> E[HTTP Client / Axios]
    end
    
    subgraph "API网关层 (API Gateway)"
        F[Nginx / Load Balancer]
        G[CORS / Rate Limiting]
        H[Authentication Middleware]
    end
    
    subgraph "后端服务层 (Backend Services)"
        I[Go Web Server / Gin]
        J[Business Logic Layer]
        K[Data Access Layer / GORM]
        L[Background Services]
    end
    
    subgraph "数据存储层 (Data Layer)"
        M[MySQL Database]
        N[Redis Cache]
        O[File Storage / MinIO]
    end
    
    subgraph "外部服务 (External Services)"
        P[RSS Feeds]
        Q[AI/LLM APIs]
        R[Content Scraping]
        S[Email Service]
    end
    
    E --> F
    F --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> M
    I --> N
    L --> P
    L --> Q
    L --> R
    J --> S
```

### 架构特点

- **前后端分离**：独立开发、部署和扩展
- **微服务友好**：模块化设计，便于拆分为微服务
- **高性能**：Go 语言高并发处理能力
- **类型安全**：前端 TypeScript + 后端 Go 强类型
- **缓存策略**：Redis 缓存提升响应速度
- **可扩展性**：水平扩展和负载均衡支持

## 🛠️ 技术栈选择

### 前端技术栈

#### Next.js 14.2.16
**选择理由**：
- **App Router**：新一代路由系统，支持嵌套布局
- **自动优化**：图片、字体、代码分割的自动优化
- **SSR/SSG支持**：灵活的渲染策略
- **TypeScript支持**：开箱即用的 TypeScript 集成

**配置文件**：
```javascript
// next.config.mjs
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['example.com'],
  },
  env: {
    API_BASE_URL: process.env.API_BASE_URL,
  },
}

export default nextConfig
```

#### React 18
**选择理由**：
- **并发特性**：Concurrent Rendering 提升性能
- **Hooks API**：简化状态管理和副作用处理
- **生态成熟**：丰富的组件库和工具支持
- **向前兼容**：良好的版本兼容性

### 后端技术栈

#### Go 1.21+
**选择理由**：
- **高性能**：原生支持高并发，goroutine 轻量级协程
- **内存安全**：垃圾回收机制，避免内存泄漏
- **快速编译**：编译速度快，部署简单
- **强类型系统**：编译时类型检查，减少运行时错误
- **丰富生态**：成熟的第三方库和框架支持

#### Gin Web 框架
**选择理由**：
- **高性能**：基准测试表现优秀
- **轻量级**：最小化的设计，易于学习
- **中间件支持**：丰富的中间件生态
- **JSON处理**：优秀的JSON序列化性能

**基本配置**：
```go
// main.go
package main

import (
    "github.com/gin-gonic/gin"
    "github.com/gin-contrib/cors"
    "infomind/internal/routes"
    "infomind/internal/config"
)

func main() {
    // 初始化配置
    cfg := config.Load()
    
    // 创建 Gin 引擎
    r := gin.New()
    
    // 中间件
    r.Use(gin.Logger())
    r.Use(gin.Recovery())
    r.Use(cors.Default())
    
    // 注册路由
    routes.RegisterRoutes(r)
    
    // 启动服务器
    r.Run(cfg.Port)
}
```

#### GORM ORM 框架
**选择理由**：
- **功能完整**：支持关联、钩子、事务、迁移等
- **性能优秀**：延迟加载、预加载优化
- **类型安全**：强类型查询构建器
- **数据库兼容**：支持多种数据库

**模型定义示例**：
```go
// models/article.go
package models

import (
    "time"
    "gorm.io/gorm"
)

type Article struct {
    ID          uint           `json:"id" gorm:"primaryKey"`
    Title       string         `json:"title" gorm:"size:500;not null"`
    Summary     string         `json:"summary" gorm:"type:text"`
    Content     string         `json:"content" gorm:"type:longtext"`
    AISummary   string         `json:"ai_summary" gorm:"type:text"`
    URL         string         `json:"url" gorm:"size:1000"`
    Author      string         `json:"author" gorm:"size:255"`
    Source      string         `json:"source" gorm:"size:255"`
    Sentiment   string         `json:"sentiment" gorm:"size:50;default:'neutral'"`
    ReadTime    int            `json:"read_time" gorm:"default:5"`
    IsBookmarked bool          `json:"is_bookmarked" gorm:"default:false"`
    CategoryID  uint           `json:"category_id"`
    Category    Category       `json:"category" gorm:"foreignKey:CategoryID"`
    Tags        []Tag          `json:"tags" gorm:"many2many:article_tags;"`
    PublishedAt time.Time      `json:"published_at"`
    CreatedAt   time.Time      `json:"created_at"`
    UpdatedAt   time.Time      `json:"updated_at"`
    DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`
}
```

### 数据库技术栈

#### MySQL 8.0+
**选择理由**：
- **成熟稳定**：久经考验的关系型数据库
- **性能优秀**：InnoDB 存储引擎，支持事务和外键
- **JSON支持**：原生 JSON 数据类型支持
- **全文搜索**：内置全文搜索功能
- **复制和分片**：支持主从复制和分库分表

#### Redis 7.0+
**选择理由**：
- **高性能缓存**：内存存储，微秒级响应
- **数据结构丰富**：字符串、哈希、列表、集合等
- **持久化支持**：RDB 和 AOF 持久化机制
- **分布式锁**：支持分布式锁实现
- **发布订阅**：消息队列功能

**缓存策略配置**：
```go
// internal/cache/redis.go
package cache

import (
    "context"
    "encoding/json"
    "time"
    "github.com/go-redis/redis/v8"
)

type RedisClient struct {
    client *redis.Client
}

func NewRedisClient(addr, password string, db int) *RedisClient {
    rdb := redis.NewClient(&redis.Options{
        Addr:     addr,
        Password: password,
        DB:       db,
    })
    
    return &RedisClient{client: rdb}
}

func (r *RedisClient) Set(ctx context.Context, key string, value interface{}, expiration time.Duration) error {
    data, err := json.Marshal(value)
    if err != nil {
        return err
    }
    return r.client.Set(ctx, key, data, expiration).Err()
}

func (r *RedisClient) Get(ctx context.Context, key string, dest interface{}) error {
    data, err := r.client.Get(ctx, key).Result()
    if err != nil {
        return err
    }
    return json.Unmarshal([]byte(data), dest)
}
```

### UI 框架

#### shadcn/ui
**选择理由**：
- **完整的组件系统**：基于 Radix UI 构建，提供完整的设计系统
- **定制化程度高**：可以完全定制样式，代码拥有权完全属于项目
- **TypeScript 原生支持**：完整的类型定义和智能提示
- **Tailwind CSS 集成**：与 Tailwind CSS 完美集成，样式一致性好
- **复制粘贴式使用**：组件代码直接添加到项目中，便于定制和维护
- **可访问性优先**：基于 Radix UI 构建，天然支持 WAI-ARIA 标准

**主要组件**：
```typescript
// shadcn/ui 组件使用
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
```

**安装和配置**：
```bash
# 初始化 shadcn/ui
npx shadcn-ui@latest init

# 添加所需组件
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add tabs
npx shadcn-ui@latest add card
npx shadcn-ui@latest add badge
npx shadcn-ui@latest add scroll-area
npx shadcn-ui@latest add separator
```

#### Tailwind CSS 4.1.9
**选择理由**：
- **实用优先**：原子化 CSS 类名
- **响应式设计**：内置响应式断点
- **深色模式**：原生深色模式支持
- **高度可定制**：灵活的配置系统
- **与 shadcn/ui 完美集成**：提供一致的设计语言

**配置示例**：
```javascript
// tailwind.config.js
module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
```

**shadcn/ui 组件特性**：
```typescript
// components.json 配置文件
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "default",
  "rsc": true,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "app/globals.css",
    "baseColor": "slate",
    "cssVariables": true,
    "prefix": ""
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils"
  }
}
```

### 开发工具

#### TypeScript 5
**优势**：
- **静态类型检查**：编译时错误检测
- **智能提示**：更好的开发体验
- **代码重构**：安全的代码重构
- **接口定义**：清晰的数据结构定义

**类型定义示例**：
```typescript
// 核心数据类型
interface Article {
  id: string
  title: string
  summary: string
  aiSummary: string
  source: string
  author: string
  publishedAt: string
  readTime: string
  tags: string[]
  isBookmarked: boolean
  sentiment: "positive" | "neutral" | "negative"
  url: string
  category?: string
  content?: string
}

interface RSSFeed {
  id: string
  name: string
  url: string
  category: string
  isActive: boolean
  lastFetched?: string
  articleCount: number
  status: "active" | "error" | "pending"
  errorMessage?: string
  fetchInterval: number
}
```

## 📁 项目结构

### 整体目录组织

```
infomind/
├── frontend/                     # 前端项目 (Next.js)
│   ├── app/                     # Next.js App Router
│   │   ├── globals.css         # 全局样式
│   │   ├── layout.tsx          # 根布局组件
│   │   ├── page.tsx            # 主页面
│   │   └── loading.tsx         # 加载组件
│   ├── components/             # React 组件
│   │   ├── ui/                 # shadcn/ui 基础组件
│   │   │   ├── button.tsx      # 按钮组件
│   │   │   ├── input.tsx       # 输入框组件
│   │   │   ├── dialog.tsx      # 对话框组件
│   │   │   ├── card.tsx        # 卡片组件
│   │   │   └── ...             # 其他 UI 组件
│   │   ├── sidebar.tsx         # 侧边栏组件
│   │   ├── main-content.tsx    # 主内容区域
│   │   └── ...                 # 其他业务组件
│   ├── lib/                    # 前端工具函数
│   │   ├── api-client.ts       # API 客户端
│   │   ├── utils.ts            # 通用工具函数
│   │   └── types.ts            # 类型定义
│   ├── hooks/                  # 自定义 Hooks
│   ├── styles/                 # 样式文件
│   ├── public/                 # 静态资源
│   ├── next.config.mjs         # Next.js 配置
│   ├── tailwind.config.js      # Tailwind CSS 配置
│   ├── tsconfig.json           # TypeScript 配置
│   └── package.json            # 前端依赖
│
├── backend/                     # 后端项目 (Go)
│   ├── cmd/                    # 应用程序入口
│   │   └── server/
│   │       └── main.go         # 主程序入口
│   ├── internal/               # 内部包 (私有代码)
│   │   ├── config/             # 配置管理
│   │   │   ├── config.go       # 配置结构
│   │   │   └── env.go          # 环境变量
│   │   ├── handlers/           # HTTP 处理器
│   │   │   ├── articles.go     # 文章相关 API
│   │   │   ├── rss.go          # RSS 相关 API
│   │   │   ├── ai.go           # AI 分析 API
│   │   │   └── auth.go         # 认证相关 API
│   │   ├── services/           # 业务逻辑层
│   │   │   ├── article_service.go
│   │   │   ├── rss_service.go
│   │   │   ├── ai_service.go
│   │   │   └── auth_service.go
│   │   ├── models/             # 数据模型
│   │   │   ├── article.go      # 文章模型
│   │   │   ├── user.go         # 用户模型
│   │   │   ├── rss_feed.go     # RSS源模型
│   │   │   ├── category.go     # 分类模型
│   │   │   └── tag.go          # 标签模型
│   │   ├── repository/         # 数据访问层
│   │   │   ├── interfaces/     # 接口定义
│   │   │   └── mysql/          # MySQL 实现
│   │   ├── middleware/         # 中间件
│   │   │   ├── auth.go         # 认证中间件
│   │   │   ├── cors.go         # CORS 中间件
│   │   │   ├── rate_limit.go   # 限流中间件
│   │   │   └── logger.go       # 日志中间件
│   │   ├── routes/             # 路由定义
│   │   │   ├── api.go          # API 路由
│   │   │   └── middleware.go   # 路由中间件
│   │   ├── utils/              # 工具函数
│   │   │   ├── response.go     # 响应工具
│   │   │   ├── validation.go   # 验证工具
│   │   │   └── crypto.go       # 加密工具
│   │   └── workers/            # 后台任务
│   │       ├── rss_crawler.go  # RSS 爬虫
│   │       ├── ai_analyzer.go  # AI 分析器
│   │       └── scheduler.go    # 任务调度器
│   ├── pkg/                    # 公共包 (可被外部引用)
│   │   ├── database/           # 数据库连接
│   │   │   ├── mysql.go        # MySQL 连接
│   │   │   └── redis.go        # Redis 连接
│   │   ├── logger/             # 日志包
│   │   │   └── logger.go       # 日志配置
│   │   └── errors/             # 错误处理
│   │       └── errors.go       # 自定义错误
│   ├── migrations/             # 数据库迁移文件
│   │   ├── 001_create_users.sql
│   │   ├── 002_create_articles.sql
│   │   ├── 003_create_categories.sql
│   │   ├── 004_create_tags.sql
│   │   └── 005_create_rss_feeds.sql
│   ├── configs/                # 配置文件
│   │   ├── app.yaml            # 应用配置
│   │   └── database.yaml       # 数据库配置
│   ├── scripts/                # 脚本文件
│   │   ├── migrate.sh          # 迁移脚本
│   │   └── seed.sh             # 数据种子
│   ├── docs/                   # 后端文档
│   │   ├── api.md              # API 文档
│   │   └── deployment.md       # 部署文档
│   ├── tests/                  # 测试文件
│   │   ├── integration/        # 集成测试
│   │   └── unit/               # 单元测试
│   ├── Dockerfile              # Docker 配置
│   ├── go.mod                  # Go 模块
│   ├── go.sum                  # Go 依赖校验
│   └── Makefile                # 构建脚本
│
├── deployment/                  # 部署配置
│   ├── docker/                 # Docker 配置
│   │   ├── docker-compose.yml  # 容器编排
│   │   └── nginx.conf          # Nginx 配置
│   ├── k8s/                    # Kubernetes 配置
│   └── terraform/              # 基础设施代码
│
├── docs/                       # 项目文档
│   ├── README.md               # 项目介绍
│   ├── FEATURES.md             # 功能特性
│   ├── ARCHITECTURE.md         # 技术架构
│   ├── API.md                  # API 文档
│   └── DATABASE.md             # 数据库设计
│
└── scripts/                    # 项目脚本
    ├── setup.sh                # 环境搭建
    ├── build.sh                # 构建脚本
    └── deploy.sh               # 部署脚本
```

## 🎨 前端架构

### 组件层次结构

```mermaid
graph TD
    A[App Layout] --> B[ThemeProvider]
    B --> C[HomePage]
    C --> D[Sidebar]
    C --> E[MainContent]
    
    D --> F[SearchInput]
    D --> G[RSSFeedList]
    D --> H[CategoryList]
    D --> I[TagCloud]
    
    E --> J[Tabs]
    J --> K[AICurated]
    J --> L[TodayArticles]
    
    K --> M[ArticleCard]
    L --> M
    
    M --> N[ArticleHeader]
    M --> O[ArticleContent]
    M --> P[ArticleActions]
    
    O --> Q[AISummary]
    O --> R[TagList]
```

### API 客户端设计

```typescript
// lib/api-client.ts
class APIClient {
  private baseURL: string
  private token: string | null = null

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  setToken(token: string) {
    this.token = token
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    }

    const response = await fetch(url, { ...options, headers })
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    return response.json()
  }

  // 文章相关 API
  async getArticles(params?: ArticleQueryParams): Promise<PaginatedResponse<Article>> {
    const searchParams = new URLSearchParams(params as any)
    return this.request(`/api/articles?${searchParams}`)
  }

  async createArticle(article: CreateArticleRequest): Promise<Article> {
    return this.request('/api/articles', {
      method: 'POST',
      body: JSON.stringify(article),
    })
  }

  // RSS 源相关 API
  async getRSSFeeds(): Promise<RSSFeed[]> {
    return this.request('/api/rss-feeds')
  }

  async createRSSFeed(feed: CreateRSSFeedRequest): Promise<RSSFeed> {
    return this.request('/api/rss-feeds', {
      method: 'POST',
      body: JSON.stringify(feed),
    })
  }

  // AI 分析相关 API
  async analyzeArticle(articleId: number): Promise<AIAnalysisResult> {
    return this.request(`/api/articles/${articleId}/analyze`, {
      method: 'POST',
    })
  }
}

export const apiClient = new APIClient(process.env.NEXT_PUBLIC_API_BASE_URL!)
```

## 🏭 后端架构

### 分层架构设计

InfoMind 后端采用经典的分层架构模式：

```mermaid
graph TD
    A[HTTP Layer / Gin Router] --> B[Handler Layer]
    B --> C[Service Layer]
    C --> D[Repository Layer]
    D --> E[Database Layer / MySQL]
    
    B --> F[Middleware Layer]
    F --> G[Auth Middleware]
    F --> H[CORS Middleware]
    F --> I[Rate Limit Middleware]
    F --> J[Logger Middleware]
    
    C --> K[External Services]
    K --> L[AI/LLM APIs]
    K --> M[RSS Feeds]
    K --> N[Email Service]
    
    C --> O[Cache Layer / Redis]
    
    P[Background Workers] --> C
    P --> Q[RSS Crawler]
    P --> R[AI Analyzer]
    P --> S[Scheduler]
```

### 核心服务层

#### 1. 文章服务 (Article Service)

```go
// internal/services/article_service.go
package services

import (
    "context"
    "fmt"
    "time"
    
    "infomind/internal/models"
    "infomind/internal/repository/interfaces"
    "infomind/pkg/logger"
)

type ArticleService struct {
    repo        interfaces.ArticleRepository
    cacheRepo   interfaces.CacheRepository
    aiService   *AIService
    logger      logger.Logger
}

func NewArticleService(
    repo interfaces.ArticleRepository,
    cacheRepo interfaces.CacheRepository,
    aiService *AIService,
    logger logger.Logger,
) *ArticleService {
    return &ArticleService{
        repo:      repo,
        cacheRepo: cacheRepo,
        aiService: aiService,
        logger:    logger,
    }
}

func (s *ArticleService) GetArticles(ctx context.Context, params GetArticlesParams) (*PaginatedResponse[*models.Article], error) {
    // 尝试从缓存获取
    cacheKey := fmt.Sprintf("articles:%s", params.Hash())
    if cached, err := s.cacheRepo.Get(ctx, cacheKey); err == nil {
        var result PaginatedResponse[*models.Article]
        if err := json.Unmarshal(cached, &result); err == nil {
            return &result, nil
        }
    }
    
    // 从数据库获取
    articles, total, err := s.repo.GetArticlesPaginated(ctx, params)
    if err != nil {
        s.logger.Error("failed to get articles", "error", err)
        return nil, err
    }
    
    result := &PaginatedResponse[*models.Article]{
        Data:    articles,
        Total:   total,
        Page:    params.Page,
        PerPage: params.PerPage,
    }
    
    // 缓存结果
    if data, err := json.Marshal(result); err == nil {
        s.cacheRepo.Set(ctx, cacheKey, data, 5*time.Minute)
    }
    
    return result, nil
}

func (s *ArticleService) CreateArticle(ctx context.Context, req CreateArticleRequest) (*models.Article, error) {
    article := &models.Article{
        Title:       req.Title,
        Summary:     req.Summary,
        Content:     req.Content,
        URL:         req.URL,
        Author:      req.Author,
        Source:      req.Source,
        CategoryID:  req.CategoryID,
        PublishedAt: req.PublishedAt,
    }
    
    // 保存文章
    if err := s.repo.Create(ctx, article); err != nil {
        s.logger.Error("failed to create article", "error", err)
        return nil, err
    }
    
    // 异步进行 AI 分析
    go func() {
        if err := s.aiService.AnalyzeArticle(context.Background(), article.ID); err != nil {
            s.logger.Error("failed to analyze article", "articleID", article.ID, "error", err)
        }
    }()
    
    // 清除相关缓存
    s.cacheRepo.DeletePattern(ctx, "articles:*")
    
    return article, nil
}

func (s *ArticleService) GetRecommendedArticles(ctx context.Context, userID uint, limit int) ([]*models.Article, error) {
    // 获取用户偏好
    preferences, err := s.getUserPreferences(ctx, userID)
    if err != nil {
        return nil, err
    }
    
    // 基于偏好推荐文章
    return s.repo.GetRecommendedArticles(ctx, preferences, limit)
}
```

#### 2. RSS 服务 (RSS Service)

```go
// internal/services/rss_service.go
package services

import (
    "context"
    "encoding/xml"
    "fmt"
    "net/http"
    "time"
    
    "infomind/internal/models"
    "infomind/internal/repository/interfaces"
)

type RSSService struct {
    repo          interfaces.RSSRepository
    articleRepo   interfaces.ArticleRepository
    httpClient    *http.Client
    logger        logger.Logger
}

type RSSFeed struct {
    XMLName xml.Name `xml:"rss"`
    Channel Channel  `xml:"channel"`
}

type Channel struct {
    Title       string `xml:"title"`
    Description string `xml:"description"`
    Items       []Item `xml:"item"`
}

type Item struct {
    Title       string `xml:"title"`
    Description string `xml:"description"`
    Link        string `xml:"link"`
    PubDate     string `xml:"pubDate"`
    Author      string `xml:"author"`
}

func (s *RSSService) FetchAndProcessFeed(ctx context.Context, feedID uint) error {
    feed, err := s.repo.GetByID(ctx, feedID)
    if err != nil {
        return err
    }
    
    // 获取 RSS 内容
    resp, err := s.httpClient.Get(feed.URL)
    if err != nil {
        s.updateFeedStatus(ctx, feedID, "error", err.Error())
        return err
    }
    defer resp.Body.Close()
    
    // 解析 RSS
    var rssFeed RSSFeed
    if err := xml.NewDecoder(resp.Body).Decode(&rssFeed); err != nil {
        s.updateFeedStatus(ctx, feedID, "error", err.Error())
        return err
    }
    
    // 处理文章
    var newArticles []*models.Article
    for _, item := range rssFeed.Channel.Items {
        // 检查文章是否已存在
        exists, err := s.articleRepo.ExistsByURL(ctx, item.Link)
        if err != nil {
            continue
        }
        if exists {
            continue
        }
        
        // 解析发布时间
        pubDate, _ := time.Parse(time.RFC1123, item.PubDate)
        
        article := &models.Article{
            Title:       item.Title,
            Summary:     item.Description,
            URL:         item.Link,
            Author:      item.Author,
            Source:      feed.Name,
            CategoryID:  feed.CategoryID,
            PublishedAt: pubDate,
        }
        
        newArticles = append(newArticles, article)
    }
    
    // 批量保存文章
    if len(newArticles) > 0 {
        if err := s.articleRepo.BatchCreate(ctx, newArticles); err != nil {
            s.logger.Error("failed to batch create articles", "error", err)
            return err
        }
    }
    
    // 更新 RSS 源状态
    s.updateFeedStatus(ctx, feedID, "active", "")
    s.repo.UpdateLastFetched(ctx, feedID, time.Now())
    
    return nil
}
```

#### 3. AI 分析服务 (AI Service)

```go
// internal/services/ai_service.go
package services

import (
    "bytes"
    "context"
    "encoding/json"
    "fmt"
    "net/http"
    "strings"
    
    "infomind/internal/models"
    "infomind/internal/repository/interfaces"
)

type AIService struct {
    articleRepo interfaces.ArticleRepository
    apiKey      string
    apiURL      string
    httpClient  *http.Client
    logger      logger.Logger
}

type AIAnalysisRequest struct {
    Content string `json:"content"`
    Prompt  string `json:"prompt"`
}

type AIAnalysisResponse struct {
    Summary   string   `json:"summary"`
    Tags      []string `json:"tags"`
    Sentiment string   `json:"sentiment"`
    KeyPoints []string `json:"key_points"`
}

func (s *AIService) AnalyzeArticle(ctx context.Context, articleID uint) error {
    // 获取文章
    article, err := s.articleRepo.GetByID(ctx, articleID)
    if err != nil {
        return err
    }
    
    // 准备分析请求
    prompt := `请分析以下文章内容，提供以下信息：
1. 简洁的摘要 (100-200字)
2. 相关标签 (3-8个)
3. 情感倾向 (positive/neutral/negative)
4. 关键要点 (3-5个)

文章内容：`
    
    req := AIAnalysisRequest{
        Content: article.Content,
        Prompt:  prompt,
    }
    
    // 调用 AI API
    analysis, err := s.callAIAPI(ctx, req)
    if err != nil {
        s.logger.Error("AI analysis failed", "articleID", articleID, "error", err)
        return err
    }
    
    // 更新文章
    updateData := map[string]interface{}{
        "ai_summary": analysis.Summary,
        "sentiment":  analysis.Sentiment,
    }
    
    if err := s.articleRepo.Update(ctx, articleID, updateData); err != nil {
        return err
    }
    
    // 保存标签
    if err := s.saveTags(ctx, articleID, analysis.Tags); err != nil {
        s.logger.Error("failed to save tags", "articleID", articleID, "error", err)
    }
    
    return nil
}

func (s *AIService) callAIAPI(ctx context.Context, req AIAnalysisRequest) (*AIAnalysisResponse, error) {
    // 构建请求
    jsonData, err := json.Marshal(req)
    if err != nil {
        return nil, err
    }
    
    httpReq, err := http.NewRequestWithContext(ctx, "POST", s.apiURL, bytes.NewBuffer(jsonData))
    if err != nil {
        return nil, err
    }
    
    httpReq.Header.Set("Content-Type", "application/json")
    httpReq.Header.Set("Authorization", "Bearer "+s.apiKey)
    
    // 发送请求
    resp, err := s.httpClient.Do(httpReq)
    if err != nil {
        return nil, err
    }
    defer resp.Body.Close()
    
    if resp.StatusCode != http.StatusOK {
        return nil, fmt.Errorf("AI API returned status %d", resp.StatusCode)
    }
    
    // 解析响应
    var analysis AIAnalysisResponse
    if err := json.NewDecoder(resp.Body).Decode(&analysis); err != nil {
        return nil, err
    }
    
    return &analysis, nil
}
```

## 🔄 核心组件

### 1. 主布局组件 (layout.tsx)

```typescript
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'InfoMind - AI信息聚合平台',
  description: '基于AI的智能信息聚合和分析平台',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

### 2. 主页组件 (page.tsx)

```typescript
import { Sidebar } from "@/components/sidebar"
import { MainContent } from "@/components/main-content"

export default function HomePage() {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <MainContent />
    </div>
  )
}
```

### 3. 侧边栏组件 (sidebar.tsx)

**核心功能**：
- RSS 源管理
- 分类和标签展示
- 搜索功能
- 设置对话框

**关键实现**：
```typescript
export function Sidebar() {
  const [searchQuery, setSearchQuery] = useState("")
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<string[]>([])

  // RSS 源管理
  const handleAddRSSFeed = useCallback((feed: RSSFeed) => {
    // RSS 源添加逻辑
  }, [])

  // 搜索功能
  const handleSearch = useCallback((query: string) => {
    // 搜索逻辑
  }, [])

  return (
    <div className="w-80 bg-sidebar border-r">
      {/* 搜索框 */}
      <SearchInput 
        value={searchQuery}
        onChange={setSearchQuery}
        onSearch={handleSearch}
      />
      
      {/* RSS 源列表 */}
      <RSSFeedList 
        feeds={rssFeeds}
        onAdd={handleAddRSSFeed}
      />
      
      {/* 分类列表 */}
      <CategoryList categories={categories} />
      
      {/* 标签云 */}
      <TagCloud tags={tags} />
    </div>
  )
}
```

### 4. 主内容组件 (main-content.tsx)

**核心功能**：
- 文章列表展示
- AI 精选功能
- 视图模式切换
- 文章操作

**状态管理**：
```typescript
export function MainContent() {
  const [articles, setArticles] = useState<Article[]>([])
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [activeTab, setActiveTab] = useState("ai-curated")
  const [isRefreshing, setIsRefreshing] = useState(false)

  // AI 精选算法
  const getAICuratedArticles = useCallback(() => {
    return articles
      .filter(article => {
        // 应用 AI 精选规则
        return matchesUserPreferences(article)
      })
      .sort((a, b) => calculateScore(b) - calculateScore(a))
      .slice(0, 6)
  }, [articles, userPreferences])

  return (
    <div className="flex-1 flex flex-col">
      {/* 头部工具栏 */}
      <Toolbar 
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onRefresh={handleRefresh}
      />
      
      {/* 标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsContent value="ai-curated">
          <ArticleGrid articles={getAICuratedArticles()} />
        </TabsContent>
        <TabsContent value="today">
          <ArticleGrid articles={getTodayArticles()} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
```

## 📊 数据流设计

### 状态管理策略

InfoMind 采用基于 React Hooks 的状态管理方案：

#### 1. 本地状态 (useState)
```typescript
// 组件内部状态
const [articles, setArticles] = useState<Article[]>([])
const [isLoading, setIsLoading] = useState(false)
const [error, setError] = useState<string | null>(null)
```

#### 2. 副作用处理 (useEffect)
```typescript
// RSS 数据获取
useEffect(() => {
  const fetchRSSData = async () => {
    setIsLoading(true)
    try {
      const feeds = await Promise.all(
        rssFeeds.map(feed => fetchRSSFeed(feed.url))
      )
      setArticles(processFeeds(feeds))
    } catch (error) {
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  fetchRSSData()
}, [rssFeeds])
```

#### 3. 自定义 Hooks
```typescript
// useLocalStorage Hook
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error)
    }
  }

  return [storedValue, setValue] as const
}
```

### 数据流向图

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant State
    participant Storage
    participant RSS
    participant AI

    User->>UI: 添加 RSS 源
    UI->>State: 更新 RSS 列表
    State->>Storage: 保存到本地存储
    State->>RSS: 获取 RSS 内容
    RSS-->>State: 返回文章数据
    State->>AI: 发送文章进行分析
    AI-->>State: 返回分析结果
    State->>UI: 更新文章列表
    UI-->>User: 显示文章
```

### RSS 解析器实现

```typescript
// lib/rss-parser.ts
export interface ParsedArticle {
  title: string
  summary: string
  author: string
  publishedAt: string
  url: string
  content?: string
}

export interface ParsedFeed {
  title: string
  description: string
  articles: ParsedArticle[]
}

export async function fetchRSSFeed(url: string): Promise<ParsedFeed> {
  try {
    // 使用代理服务器避免 CORS 问题
    const response = await fetch(`/api/rss-proxy?url=${encodeURIComponent(url)}`)
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    
    const xmlText = await response.text()
    const parser = new DOMParser()
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml')
    
    return parseRSSXML(xmlDoc)
  } catch (error) {
    console.error('Failed to fetch RSS feed:', error)
    throw error
  }
}

function parseRSSXML(xmlDoc: Document): ParsedFeed {
  const channel = xmlDoc.querySelector('channel') || xmlDoc.querySelector('feed')
  
  if (!channel) {
    throw new Error('Invalid RSS/Atom feed format')
  }
  
  const title = getTextContent(channel, 'title')
  const description = getTextContent(channel, 'description') || 
                     getTextContent(channel, 'subtitle')
  
  const items = Array.from(
    xmlDoc.querySelectorAll('item, entry')
  ).map(parseArticleItem)
  
  return {
    title,
    description,
    articles: items
  }
}
```

## ⚡ 性能优化

### 1. 代码分割

Next.js 自动进行代码分割，同时可以手动优化：

```typescript
// 动态导入组件
const ArticleManagement = dynamic(
  () => import('@/components/article-management'),
  { 
    loading: () => <div>Loading...</div>,
    ssr: false 
  }
)

// 懒加载 AI 分析组件
const AIAnalysis = dynamic(
  () => import('@/components/ai-analysis'),
  { 
    loading: () => <Spinner />,
    ssr: false 
  }
)
```

### 2. 图片优化

```typescript
import Image from 'next/image'

function ArticleCard({ article }: { article: Article }) {
  return (
    <div className="article-card">
      <Image
        src={article.thumbnail}
        alt={article.title}
        width={300}
        height={200}
        placeholder="blur"
        blurDataURL="data:image/jpeg;base64,..."
        priority={false}
      />
    </div>
  )
}
```

### 3. 虚拟滚动

对于大量文章的展示，实现虚拟滚动：

```typescript
import { FixedSizeList as List } from 'react-window'

function VirtualizedArticleList({ articles }: { articles: Article[] }) {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      <ArticleCard article={articles[index]} />
    </div>
  )

  return (
    <List
      height={600}
      itemCount={articles.length}
      itemSize={200}
      width="100%"
    >
      {Row}
    </List>
  )
}
```

### 4. 缓存策略

```typescript
// 实现 SWR 模式的数据获取
export function useArticles() {
  const [articles, setArticles] = useState<Article[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        // 首先尝试从缓存获取
        const cached = localStorage.getItem('articles')
        if (cached) {
          setArticles(JSON.parse(cached))
          setIsLoading(false)
        }

        // 后台更新数据
        const fresh = await fetchFreshArticles()
        setArticles(fresh)
        localStorage.setItem('articles', JSON.stringify(fresh))
      } catch (err) {
        setError(err as Error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchArticles()
  }, [])

  return { articles, isLoading, error }
}
```

## 🔒 安全考虑

### 1. XSS 防护

```typescript
// 内容清理
import DOMPurify from 'dompurify'

function SafeHTMLContent({ content }: { content: string }) {
  const cleanContent = DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'a'],
    ALLOWED_ATTR: ['href', 'target']
  })

  return (
    <div 
      dangerouslySetInnerHTML={{ __html: cleanContent }}
      className="prose"
    />
  )
}
```

### 2. URL 验证

```typescript
// RSS URL 验证
export function isValidRSSUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return ['http:', 'https:'].includes(urlObj.protocol)
  } catch {
    return false
  }
}

// 防止开放重定向
export function validateRedirectUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    const allowedDomains = ['trusted-domain.com', 'api.example.com']
    return allowedDomains.includes(urlObj.hostname)
  } catch {
    return false
  }
}
```

### 3. 内容安全策略

```typescript
// next.config.mjs
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https:",
              "connect-src 'self' https://api.example.com"
            ].join('; ')
          }
        ]
      }
    ]
  }
}
```

## 🚀 部署策略

### 1. Vercel 部署（推荐）

```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署到 Vercel
vercel

# 生产环境部署
vercel --prod
```

### 2. Docker 部署

```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

# Build the application
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm install -g pnpm && pnpm build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

### 3. 静态导出

```javascript
// next.config.mjs
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
}
```

### 4. 环境变量配置

```bash
# .env.local
NEXT_PUBLIC_APP_NAME=InfoMind
NEXT_PUBLIC_API_BASE_URL=https://api.example.com
AI_SERVICE_API_KEY=your_ai_api_key
RSS_PROXY_URL=https://proxy.example.com
```

## 📈 监控和分析

### 1. 性能监控

```typescript
// lib/analytics.ts
export function trackPageView(url: string) {
  if (typeof window !== 'undefined') {
    // Google Analytics
    gtag('config', 'GA_TRACKING_ID', {
      page_location: url,
    })
  }
}

export function trackEvent(action: string, category: string, label?: string) {
  if (typeof window !== 'undefined') {
    gtag('event', action, {
      event_category: category,
      event_label: label,
    })
  }
}
```

### 2. 错误监控

```typescript
// lib/error-tracking.ts
export function reportError(error: Error, context?: string) {
  console.error('Application Error:', error, context)
  
  // 发送到错误监控服务
  if (process.env.NODE_ENV === 'production') {
    fetch('/api/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: error.message,
        stack: error.stack,
        context,
        timestamp: new Date().toISOString(),
      }),
    })
  }
}
```

---

这份技术架构文档提供了 InfoMind 平台的完整技术实现细节。随着项目的发展，我们将持续更新和优化架构设计。