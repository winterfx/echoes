// Article data model
export interface Article {
  id: string
  title: string
  summary: string
  aiSummary?: string
  content?: string
  url: string
  author: string
  source: string
  publishedAt: string
  readTime: number
  tags: string[]
  category?: string
  sentiment?: "positive" | "neutral" | "negative"
  isBookmarked: boolean
  createdAt: string
  updatedAt: string
}

// RSS Feed data model
export interface RSSFeed {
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

// Category data model
export interface Category {
  id: string
  name: string
  description?: string
  articleCount: number
  color?: string
}

// User Preferences data model
export interface UserPreferences {
  theme: "light" | "dark" | "system"
  viewMode: "grid" | "list"
  articlesPerPage: number
  autoRefreshInterval: number
  defaultCategory?: string
}

// AI Analysis result
export interface AIAnalysis {
  id: string
  articleId: string
  summary: string
  keyPoints: string[]
  tags: string[]
  sentiment: "positive" | "neutral" | "negative"
  sentimentScore: number
  confidence: number
  language: string
  createdAt: string
}

// Search result
export interface SearchResult {
  articles: Article[]
  total: number
  query: string
  filters?: SearchFilters
  pagination: {
    page: number
    pageSize: number
    hasMore: boolean
  }
}

// Search filters
export interface SearchFilters {
  categories?: string[]
  tags?: string[]
  sources?: string[]
  sentiment?: ("positive" | "neutral" | "negative")[]
  dateRange?: {
    start: string
    end: string
  }
  readTime?: {
    min: number
    max: number
  }
}

// RSS Feed creation form
export interface CreateRSSFeedForm {
  name: string
  url: string
  category: string
  fetchInterval: number
}

// Article creation form
export interface CreateArticleForm {
  title: string
  summary?: string
  content?: string
  url?: string
  author?: string
  source?: string
  category?: string
  tags?: string[]
}

// API Response wrapper
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Pagination info
export interface PaginationInfo {
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasMore: boolean
}

// Tag with count
export interface TagCount {
  name: string
  count: number
  color?: string
}

// Article with AI analysis
export interface ArticleWithAnalysis extends Article {
  aiAnalysis?: AIAnalysis
}

// Dashboard stats
export interface DashboardStats {
  totalArticles: number
  unreadArticles: number
  bookmarkedArticles: number
  activeFeeds: number
  dailyArticles: number
  weeklyGrowth: number
  topCategories: Array<{
    category: string
    count: number
  }>
  recentActivity: Array<{
    type: "feed_added" | "article_added" | "article_bookmarked" | "ai_analysis"
    description: string
    timestamp: string
  }>
}

// Export all types
export type {
  Article,
  RSSFeed,
  Category,
  UserPreferences,
  AIAnalysis,
  SearchResult,
  SearchFilters,
  CreateRSSFeedForm,
  CreateArticleForm,
  ApiResponse,
  PaginationInfo,
  TagCount,
  ArticleWithAnalysis,
  DashboardStats
}