"use client"

import { useState, useEffect, useCallback } from "react"
import { Article } from "@/types"
import { apiClient } from "@/lib/api-client"

interface UseArticlesOptions {
  page?: number
  pageSize?: number
  category?: string
  tags?: string[]
  bookmarked?: boolean
}

interface UseArticlesReturn {
  articles: Article[]
  loading: boolean
  error: string | null
  hasMore: boolean
  totalCount: number
  refetch: () => Promise<void>
  loadMore: () => Promise<void>
  toggleBookmark: (id: string) => Promise<void>
}

export function useArticles(options: UseArticlesOptions = {}): UseArticlesReturn {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)
  const [totalCount, setTotalCount] = useState(0)
  const [currentPage, setCurrentPage] = useState(options.page || 1)

  const fetchArticles = useCallback(async (page: number = 1, append: boolean = false) => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.getArticles({
        ...options,
        page,
        pageSize: options.pageSize || 12,
      })

      if (response.success && response.data) {
        const newArticles = response.data.articles || []
        const pagination = response.data.pagination

        if (append) {
          setArticles(prev => [...prev, ...newArticles])
        } else {
          setArticles(newArticles)
        }

        setHasMore(pagination?.hasMore || false)
        setTotalCount(pagination?.total || 0)
        setCurrentPage(page)
      } else {
        setError(response.error || "Failed to fetch articles")
      }
    } catch (err) {
      console.error("Error fetching articles:", err)
      setError("Failed to fetch articles")
    } finally {
      setLoading(false)
    }
  }, [options])

  const refetch = useCallback(() => {
    return fetchArticles(1, false)
  }, [fetchArticles])

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      return fetchArticles(currentPage + 1, true)
    }
    return Promise.resolve()
  }, [fetchArticles, loading, hasMore, currentPage])

  const toggleBookmark = useCallback(async (id: string) => {
    try {
      const response = await apiClient.toggleBookmark(id)
      if (response.success) {
        setArticles(prev =>
          prev.map(article =>
            article.id === id
              ? { ...article, isBookmarked: !article.isBookmarked }
              : article
          )
        )
      }
    } catch (err) {
      console.error("Error toggling bookmark:", err)
    }
  }, [])

  useEffect(() => {
    fetchArticles(1, false)
  }, [fetchArticles])

  return {
    articles,
    loading,
    error,
    hasMore,
    totalCount,
    refetch,
    loadMore,
    toggleBookmark,
  }
}