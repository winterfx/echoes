import {
  Article,
  RSSFeed,
  CreateRSSFeedForm,
  CreateArticleForm,
  ApiResponse,
  SearchResult,
  SearchFilters,
  Category,
  TagCount
} from "@/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080"

class APIClient {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`

    const defaultHeaders = {
      "Content-Type": "application/json",
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    }

    try {
      const response = await fetch(url, config)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error("API request failed:", error)
      throw error
    }
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ status: string; message: string }>> {
    return this.request("/health")
  }

  // RSS Feeds API
  async getRSSFeeds(): Promise<ApiResponse<RSSFeed[]>> {
    return this.request("/api/v1/rss/feeds")
  }

  async createRSSFeed(feed: CreateRSSFeedForm): Promise<ApiResponse<RSSFeed>> {
    return this.request("/api/v1/rss/feeds", {
      method: "POST",
      body: JSON.stringify({
        name: feed.name,
        url: feed.url,
        category: feed.category,
        fetchInterval: feed.fetchInterval,
      }),
    })
  }

  async updateRSSFeed(id: string, feed: Partial<CreateRSSFeedForm>): Promise<ApiResponse<RSSFeed>> {
    return this.request(`/api/v1/rss/feeds/${id}`, {
      method: "PUT",
      body: JSON.stringify(feed),
    })
  }

  async deleteRSSFeed(id: string): Promise<ApiResponse<void>> {
    return this.request(`/api/v1/rss/feeds/${id}`, {
      method: "DELETE",
    })
  }

  async refreshRSSFeed(id: string): Promise<ApiResponse<void>> {
    return this.request(`/api/v1/rss/feeds/${id}/refresh`, {
      method: "POST",
    })
  }

  // Articles API
  async getArticles(params?: {
    page?: number
    pageSize?: number
    category?: string
    tags?: string[]
    bookmarked?: boolean
  }): Promise<ApiResponse<{
    articles: Article[]
    pagination: {
      page: number
      pageSize: number
      total: number
      hasMore: boolean
    }
  }>> {
    const searchParams = new URLSearchParams()

    if (params?.page) searchParams.append("page", params.page.toString())
    if (params?.pageSize) searchParams.append("pageSize", params.pageSize.toString())
    if (params?.category) searchParams.append("category", params.category)
    if (params?.tags) params.tags.forEach(tag => searchParams.append("tags", tag))
    if (params?.bookmarked !== undefined) searchParams.append("bookmarked", params.bookmarked.toString())

    const queryString = searchParams.toString()
    const endpoint = `/api/v1/articles${queryString ? `?${queryString}` : ""}`

    return this.request(endpoint)
  }

  async getArticle(id: string): Promise<ApiResponse<Article>> {
    return this.request(`/api/v1/articles/${id}`)
  }

  async createArticle(article: CreateArticleForm): Promise<ApiResponse<Article>> {
    return this.request("/api/v1/articles", {
      method: "POST",
      body: JSON.stringify(article),
    })
  }

  async updateArticle(id: string, article: Partial<CreateArticleForm>): Promise<ApiResponse<Article>> {
    return this.request(`/api/v1/articles/${id}`, {
      method: "PUT",
      body: JSON.stringify(article),
    })
  }

  async deleteArticle(id: string): Promise<ApiResponse<void>> {
    return this.request(`/api/v1/articles/${id}`, {
      method: "DELETE",
    })
  }

  async toggleBookmark(id: string): Promise<ApiResponse<Article>> {
    return this.request(`/api/v1/articles/${id}/bookmark`, {
      method: "POST",
    })
  }

  // AI Analysis API
  async analyzeArticle(articleId: string): Promise<ApiResponse<void>> {
    return this.request("/api/v1/ai/analyze", {
      method: "POST",
      body: JSON.stringify({ articleId }),
    })
  }

  async getAIAnalysis(articleId: string): Promise<ApiResponse<{
    articleId: string
    summary: string
    tags: string[]
    sentiment: string
  }>> {
    return this.request(`/api/v1/ai/analysis/${articleId}`)
  }

  // Search API
  async searchArticles(query: string, filters?: SearchFilters): Promise<ApiResponse<SearchResult>> {
    const searchParams = new URLSearchParams()
    searchParams.append("q", query)

    if (filters?.categories) {
      filters.categories.forEach(cat => searchParams.append("categories", cat))
    }
    if (filters?.tags) {
      filters.tags.forEach(tag => searchParams.append("tags", tag))
    }
    if (filters?.sources) {
      filters.sources.forEach(source => searchParams.append("sources", source))
    }
    if (filters?.sentiment) {
      filters.sentiment.forEach(sentiment => searchParams.append("sentiment", sentiment))
    }
    if (filters?.dateRange) {
      searchParams.append("dateStart", filters.dateRange.start)
      searchParams.append("dateEnd", filters.dateRange.end)
    }
    if (filters?.readTime) {
      searchParams.append("readTimeMin", filters.readTime.min.toString())
      searchParams.append("readTimeMax", filters.readTime.max.toString())
    }

    return this.request(`/api/v1/search?${searchParams.toString()}`)
  }

  // Categories API
  async getCategories(): Promise<ApiResponse<Category[]>> {
    return this.request("/api/v1/categories")
  }

  // Tags API
  async getTags(): Promise<ApiResponse<TagCount[]>> {
    return this.request("/api/v1/tags")
  }
}

// Create and export a singleton instance
export const apiClient = new APIClient()

// Export the class for testing or custom instances
export { APIClient }