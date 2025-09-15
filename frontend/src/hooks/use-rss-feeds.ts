"use client"

import { useState, useEffect, useCallback } from "react"
import { RSSFeed, CreateRSSFeedForm } from "@/types"
import { apiClient } from "@/lib/api-client"

interface UseRSSFeedsReturn {
  feeds: RSSFeed[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  createFeed: (feed: CreateRSSFeedForm) => Promise<void>
  updateFeed: (id: string, feed: Partial<CreateRSSFeedForm>) => Promise<void>
  deleteFeed: (id: string) => Promise<void>
  refreshFeed: (id: string) => Promise<void>
  toggleFeed: (id: string) => Promise<void>
}

export function useRSSFeeds(): UseRSSFeedsReturn {
  const [feeds, setFeeds] = useState<RSSFeed[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchFeeds = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.getRSSFeeds()

      if (response.success && response.data) {
        setFeeds(response.data)
      } else {
        setError(response.error || "Failed to fetch RSS feeds")
      }
    } catch (err) {
      console.error("Error fetching RSS feeds:", err)
      setError("Failed to fetch RSS feeds")
    } finally {
      setLoading(false)
    }
  }, [])

  const refetch = useCallback(() => {
    return fetchFeeds()
  }, [fetchFeeds])

  const createFeed = useCallback(async (feed: CreateRSSFeedForm) => {
    try {
      const response = await apiClient.createRSSFeed(feed)
      if (response.success && response.data) {
        setFeeds(prev => [...prev, response.data!])
      } else {
        throw new Error(response.error || "Failed to create RSS feed")
      }
    } catch (err) {
      console.error("Error creating RSS feed:", err)
      throw err
    }
  }, [])

  const updateFeed = useCallback(async (id: string, feed: Partial<CreateRSSFeedForm>) => {
    try {
      const response = await apiClient.updateRSSFeed(id, feed)
      if (response.success) {
        setFeeds(prev =>
          prev.map(f => (f.id === id ? { ...f, ...feed } : f))
        )
      } else {
        throw new Error(response.error || "Failed to update RSS feed")
      }
    } catch (err) {
      console.error("Error updating RSS feed:", err)
      throw err
    }
  }, [])

  const deleteFeed = useCallback(async (id: string) => {
    try {
      const response = await apiClient.deleteRSSFeed(id)
      if (response.success) {
        setFeeds(prev => prev.filter(f => f.id !== id))
      } else {
        throw new Error(response.error || "Failed to delete RSS feed")
      }
    } catch (err) {
      console.error("Error deleting RSS feed:", err)
      throw err
    }
  }, [])

  const refreshFeed = useCallback(async (id: string) => {
    try {
      const response = await apiClient.refreshRSSFeed(id)
      if (response.success) {
        setFeeds(prev =>
          prev.map(f =>
            f.id === id
              ? { ...f, lastFetched: new Date().toISOString(), status: "active" as const }
              : f
          )
        )
      } else {
        throw new Error(response.error || "Failed to refresh RSS feed")
      }
    } catch (err) {
      console.error("Error refreshing RSS feed:", err)
      throw err
    }
  }, [])

  const toggleFeed = useCallback(async (id: string) => {
    try {
      const feed = feeds.find(f => f.id === id)
      if (!feed) return

      const updatedFeed = {
        ...feed,
        isActive: !feed.isActive,
        status: !feed.isActive ? ("pending" as const) : ("active" as const)
      }

      setFeeds(prev =>
        prev.map(f => (f.id === id ? updatedFeed : f))
      )

      // In real implementation, you might want to call an API endpoint to toggle the feed
      // For now, we'll just update the local state
    } catch (err) {
      console.error("Error toggling RSS feed:", err)
      throw err
    }
  }, [feeds])

  useEffect(() => {
    fetchFeeds()
  }, [fetchFeeds])

  return {
    feeds,
    loading,
    error,
    refetch,
    createFeed,
    updateFeed,
    deleteFeed,
    refreshFeed,
    toggleFeed,
  }
}