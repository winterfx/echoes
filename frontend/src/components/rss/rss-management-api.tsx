"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { RSSFeedCard } from "./rss-feed-card"
import { AddRSSFeedDialog } from "./add-rss-feed-dialog"
import {
  Search,
  Filter,
  RefreshCw,
  Plus,
  Settings,
  CheckCircle,
  AlertCircle,
  Clock,
  Loader2
} from "lucide-react"
import { useRSSFeeds } from "@/hooks/use-rss-feeds"

interface RSSManagementProps {
  className?: string
}

export function RSSManagement({ className }: RSSManagementProps) {
  const {
    feeds,
    loading,
    error,
    refetch,
    createFeed,
    updateFeed,
    deleteFeed,
    refreshFeed,
    toggleFeed
  } = useRSSFeeds()

  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"all" | "active" | "error" | "pending">("all")
  const [isRefreshingAll, setIsRefreshingAll] = useState(false)

  const filteredFeeds = feeds.filter(feed => {
    const matchesSearch = feed.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         feed.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         feed.category.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesFilter = filterStatus === "all" || feed.status === filterStatus

    return matchesSearch && matchesFilter
  })

  const stats = {
    total: feeds.length,
    active: feeds.filter(f => f.status === "active").length,
    error: feeds.filter(f => f.status === "error").length,
    pending: feeds.filter(f => f.status === "pending").length
  }

  const handleAddFeed = async (newFeed: any) => {
    try {
      await createFeed(newFeed)
    } catch (error) {
      console.error("Failed to create RSS feed:", error)
      throw error
    }
  }

  const handleToggleFeed = async (feed: any) => {
    try {
      await toggleFeed(feed.id)
    } catch (error) {
      console.error("Failed to toggle RSS feed:", error)
    }
  }

  const handleRefreshFeed = async (feed: any) => {
    try {
      await refreshFeed(feed.id)
    } catch (error) {
      console.error("Failed to refresh RSS feed:", error)
    }
  }

  const handleDeleteFeed = async (feed: any) => {
    if (confirm(`确定要删除RSS源"${feed.name}"吗？`)) {
      try {
        await deleteFeed(feed.id)
      } catch (error) {
        console.error("Failed to delete RSS feed:", error)
      }
    }
  }

  const handleRefreshAll = async () => {
    setIsRefreshingAll(true)
    try {
      // Refresh all active feeds
      const activeFeeds = feeds.filter(f => f.isActive && f.status !== "error")
      await Promise.all(activeFeeds.map(feed => refreshFeed(feed.id)))
    } catch (error) {
      console.error("Failed to refresh all feeds:", error)
    } finally {
      setIsRefreshingAll(false)
    }
  }

  if (loading) {
    return (
      <div className={`flex items-center justify-center py-12 ${className}`}>
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
          <p className="text-muted-foreground">加载RSS源...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">RSS源管理</h2>
            <p className="text-muted-foreground">
              管理您的RSS订阅源，自动获取最新文章
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center space-y-4">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto" />
              <div>
                <h3 className="text-lg font-medium">加载失败</h3>
                <p className="text-muted-foreground">{error}</p>
              </div>
              <Button onClick={refetch}>
                <RefreshCw className="h-4 w-4 mr-2" />
                重试
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">RSS源管理</h2>
          <p className="text-muted-foreground">
            管理您的RSS订阅源，自动获取最新文章
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleRefreshAll}
            disabled={isRefreshingAll}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshingAll ? "animate-spin" : ""}`} />
            刷新全部
          </Button>
          <AddRSSFeedDialog onAdd={handleAddFeed} />
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总RSS源</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">运行中</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">错误</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.error}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">等待中</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="搜索RSS源..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={filterStatus === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("all")}
          >
            全部 ({stats.total})
          </Button>
          <Button
            variant={filterStatus === "active" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("active")}
          >
            运行中 ({stats.active})
          </Button>
          <Button
            variant={filterStatus === "error" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("error")}
          >
            错误 ({stats.error})
          </Button>
          <Button
            variant={filterStatus === "pending" ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterStatus("pending")}
          >
            等待中 ({stats.pending})
          </Button>
        </div>
      </div>

      {/* RSS Feeds Grid */}
      {filteredFeeds.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredFeeds.map((feed) => (
            <RSSFeedCard
              key={feed.id}
              feed={feed}
              onToggle={handleToggleFeed}
              onRefresh={handleRefreshFeed}
              onDelete={handleDeleteFeed}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                <Settings className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-lg font-medium">没有找到RSS源</h3>
                <p className="text-muted-foreground">
                  {searchQuery || filterStatus !== "all"
                    ? "请尝试调整搜索条件或筛选器"
                    : "开始添加您的第一个RSS源来获取文章内容"
                  }
                </p>
              </div>
              {!searchQuery && filterStatus === "all" && (
                <AddRSSFeedDialog
                  onAdd={handleAddFeed}
                  trigger={
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      添加RSS源
                    </Button>
                  }
                />
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}