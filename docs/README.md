# InfoMind - AI信息聚合平台

![InfoMind](https://img.shields.io/badge/InfoMind-AI%20Powered-blue)
![Next.js](https://img.shields.io/badge/Next.js-14.2.16-black)
![React](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4.1.9-06B6D4)

InfoMind是一个基于AI的智能信息聚合平台，帮助用户高效管理、分析和筛选来自各种源的文章内容。通过先进的AI技术，平台能够自动分析文章内容、提取关键信息，并根据用户偏好推荐高质量文章。

## 🌟 核心特性

### 📖 智能内容聚合
- **RSS订阅管理**：支持添加和管理多个RSS源
- **手动文章添加**：支持用户手动添加文章链接
- **自动内容抓取**：自动从RSS源获取最新文章

### 🤖 AI驱动分析
- **智能摘要生成**：AI自动生成文章摘要和关键要点
- **情感分析**：分析文章的情感倾向（正面/中性/负面）
- **标签自动提取**：AI自动提取文章相关标签
- **内容质量评估**：评估文章的技术深度和价值

### 🎯 个性化推荐
- **AI精选**：基于用户偏好的智能文章推荐
- **自定义筛选规则**：用户可设定个性化的文章筛选条件
- **预设推荐模板**：技术前沿、商业洞察、深度研究等模板

### 📊 内容管理
- **分类系统**：技术、AI&ML、编程、设计等多维度分类
- **标签管理**：灵活的标签系统便于内容组织
- **书签功能**：收藏重要文章便于后续查看
- **搜索功能**：快速检索文章内容

### 🔧 用户体验
- **多视图模式**：网格视图和列表视图随意切换
- **主题切换**：支持明暗主题模式
- **响应式设计**：完美适配各种设备屏幕
- **实时刷新**：支持手动和自动刷新RSS源

## 🛠️ 技术栈

### 前端技术栈
- **Next.js 14.2.16** - React全栈框架，提供SSR/SSG支持
- **React 18** - 用户界面库，支持并发特性
- **TypeScript 5** - 类型安全的JavaScript超集

### 后端技术栈
- **Go 1.21+** - 高性能后端编程语言
- **Gin** - 轻量级高性能Web框架
- **GORM** - 强大的Go ORM库
- **JWT** - JSON Web Token身份认证

### 数据库
- **MySQL 8.0+** - 主要数据存储，支持JSON和全文搜索
- **Redis 7.0+** - 缓存和会话存储

### UI组件库
- **shadcn/ui** - 基于 Radix UI 构建的完整组件系统
- **Tailwind CSS 4.1.9** - 实用优先的CSS框架
- **Lucide React** - 美观的图标库

### 状态管理
- **React Hooks** - 前端状态管理
- **Axios** - HTTP客户端

### 工具库
- **date-fns** - 日期处理
- **clsx & tailwind-merge** - 样式合并
- **zod** - 数据验证
- **react-hook-form** - 表单处理

## 📁 项目结构

```
infomind/
├── frontend/                    # 前端项目 (Next.js)
│   ├── app/                    # Next.js App Router
│   │   ├── layout.tsx         # 根布局组件
│   │   └── page.tsx           # 主页面
│   ├── components/            # React组件
│   │   ├── ui/               # 基础UI组件
│   │   ├── sidebar.tsx       # 侧边栏组件
│   │   ├── main-content.tsx  # 主内容区域
│   │   └── ai-analysis.tsx   # AI分析组件
│   ├── lib/                  # 前端工具函数
│   │   ├── api-client.ts     # API客户端
│   │   └── utils.ts          # 通用工具
│   ├── hooks/                # 自定义Hooks
│   ├── styles/               # 样式文件
│   └── public/              # 静态资源
│
├── backend/                     # 后端项目 (Go)
│   ├── cmd/server/             # 应用程序入口
│   ├── internal/               # 内部包
│   │   ├── handlers/          # HTTP处理器
│   │   ├── services/          # 业务逻辑层
│   │   ├── models/            # 数据模型
│   │   ├── repository/        # 数据访问层
│   │   └── middleware/        # 中间件
│   ├── pkg/                   # 公共包
│   ├── migrations/            # 数据库迁移
│   └── configs/              # 配置文件
│
├── docs/                       # 项目文档
│   ├── README.md              # 项目介绍
│   ├── API.md                 # API文档
│   ├── DATABASE.md            # 数据库设计
│   └── ARCHITECTURE.md        # 技术架构
│
└── deployment/                 # 部署配置
    ├── docker/                # Docker配置
    └── k8s/                   # Kubernetes配置
```

## 🚀 快速开始

### 环境要求

#### 前端环境
- **Node.js** 18.0 或更高版本
- **pnpm** 7.0 或更高版本

#### 后端环境
- **Go** 1.21 或更高版本
- **MySQL** 8.0 或更高版本
- **Redis** 7.0 或更高版本

### 数据库设置

1. **安装MySQL和Redis**
```bash
# macOS (使用 Homebrew)
brew install mysql redis

# Ubuntu/Debian
sudo apt-get install mysql-server redis-server

# 启动服务
brew services start mysql redis
# 或
sudo systemctl start mysql redis
```

2. **创建数据库**
```sql
CREATE DATABASE infomind CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'infomind'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON infomind.* TO 'infomind'@'localhost';
FLUSH PRIVILEGES;
```

### 后端启动

1. **克隆项目并进入后端目录**
```bash
git clone <repository-url>
cd infomind/backend
```

2. **安装Go依赖**
```bash
go mod download
```

3. **配置环境变量**
```bash
cp configs/app.yaml.example configs/app.yaml
# 编辑配置文件，设置数据库连接等信息
```

4. **运行数据库迁移**
```bash
make migrate
# 或手动执行
./scripts/migrate.sh
```

5. **启动后端服务**
```bash
# 开发模式
make dev

# 或直接运行
go run cmd/server/main.go
```

后端服务将在 [http://localhost:8080](http://localhost:8080) 启动

### 前端启动

1. **进入前端目录**
```bash
cd infomind/frontend
```

2. **安装依赖**
```bash
pnpm install
```

3. **初始化 shadcn/ui 组件库**
```bash
# 初始化 shadcn/ui
npx shadcn-ui@latest init

# 添加所需的组件
npx shadcn-ui@latest add button input dialog tabs card badge scroll-area separator
```

4. **配置环境变量**
```bash
cp .env.local.example .env.local
# 设置API基础URL: NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

5. **启动开发服务器**
```bash
pnpm dev
```

前端应用将在 [http://localhost:3000](http://localhost:3000) 启动

### 使用Docker Compose（推荐）

1. **使用Docker Compose一键启动**
```bash
cd infomind
docker-compose up -d
```

这将启动：
- MySQL数据库 (端口: 3306)
- Redis缓存 (端口: 6379)
- 后端API服务 (端口: 8080)
- 前端Web应用 (端口: 3000)

### 生产部署

#### 后端构建
```bash
cd backend
make build
# 或
go build -o bin/server cmd/server/main.go
```

#### 前端构建
```bash
cd frontend
pnpm build
pnpm start
```

## 📖 使用指南

### 1. 用户注册和登录
1. 访问 `http://localhost:3000`
2. 点击"注册"按钮创建账户
3. 使用邮箱和密码登录系统
4. 完善个人资料和偏好设置

### 2. 添加RSS源
1. 点击侧边栏"RSS Feeds"旁的"+"按钮
2. 输入RSS源的URL和名称
3. 选择分类并设置抓取间隔
4. 系统将自动从RSS源获取文章

### 3. 手动添加文章
1. 点击主页面右上角的"Add Article"按钮
2. 输入文章URL或直接粘贴内容
3. 设置标题、分类和标签
4. 保存后文章将出现在列表中

### 4. AI分析文章
1. 在文章卡片中点击AI分析按钮
2. 系统自动生成摘要、提取标签和分析情感
3. 查看详细的AI分析报告
4. 支持批量分析和自定义分析提示

### 5. 自定义AI推荐
1. 在"AI精选"标签页点击"自定义筛选"
2. 输入您的偏好描述
3. 选择预设模板或自定义规则
4. AI将根据规则推荐相关文章

### 6. API使用
1. 获取API访问令牌：`POST /api/v1/auth/login`
2. 查看API文档：访问 `docs/API.md`
3. 使用API客户端或curl进行接口调用
4. 参考在线API文档获取详细信息



## 🤝 贡献指南

我们欢迎社区贡献！请遵循以下步骤：

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系我们

如有问题或建议，请通过以下方式联系：

- 提交 [Issue](../../issues)
- 发起 [讨论](../../discussions)
- 邮箱：[your-email@example.com](mailto:your-email@example.com)

---

⭐ 如果这个项目对您有帮助，请给它一个星标！