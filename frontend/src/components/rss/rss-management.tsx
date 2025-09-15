"use client"

import { useState, useEffect } from "react"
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
  Clock
} from "lucide-react"
import { RSSFeed, CreateRSSFeedForm } from "@/types"
// Switched to API-driven variant in /app/rss/page.tsx

interface RSSManagementProps {
  className?: string
}

export function RSSManagement({ className }: RSSManagementProps) {
  const [feeds, setFeeds] = useState<RSSFeed[]>([])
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

  const handleAddFeed = async (newFeed: CreateRSSFeedForm) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    const feed: RSSFeed = {
      id: `feed-${Date.now()}`,
      name: newFeed.name,
      url: newFeed.url,
      category: newFeed.category,
      isActive: true,
      articleCount: 0,
      status: "pending",
      fetchInterval: newFeed.fetchInterval
    }

    setFeeds(prev => [...prev, feed])
  }

  const handleToggleFeed = async (feed: RSSFeed) => {
    setFeeds(prev => prev.map(f =>
      f.id === feed.id
        ? { ...f, isActive: !f.isActive, status: !f.isActive ? "pending" : "active" }
        : f
    ))
  }

  const handleRefreshFeed = async (feed: RSSFeed) => {
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 2000))

    setFeeds(prev => prev.map(f =>
      f.id === feed.id
        ? { ...f, lastFetched: new Date().toISOString(), status: "active" }
        : f
    ))
  }

  const handleDeleteFeed = async (feed: RSSFeed) => {
    if (confirm(`确定要删除RSS源"${feed.name}"吗？`)) {
      setFeeds(prev => prev.filter(f => f.id !== feed.id))
    }
  }

  const handleRefreshAll = async () => {
    setIsRefreshingAll(true)
    // Simulate refreshing all active feeds
    await new Promise(resolve => setTimeout(resolve, 3000))

    const now = new Date().toISOString()
    setFeeds(prev => prev.map(f =>
      f.isActive && f.status !== "error"
        ? { ...f, lastFetched: now, status: "active" }
        : f
    ))
    setIsRefreshingAll(false)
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
