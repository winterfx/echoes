"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Rss,
  Settings,
  Trash2,
  RefreshCw,
  ExternalLink,
  MoreVertical,
  Play,
  Pause,
  AlertCircle
} from "lucide-react"
import { RSSFeed } from "@/types"
import { formatRelativeTime } from "@/lib/date-utils"

interface RSSFeedCardProps {
  feed: RSSFeed
  onEdit?: (feed: RSSFeed) => void
  onDelete?: (feed: RSSFeed) => void
  onToggle?: (feed: RSSFeed) => void
  onRefresh?: (feed: RSSFeed) => void
}

export function RSSFeedCard({
  feed,
  onEdit,
  onDelete,
  onToggle,
  onRefresh
}: RSSFeedCardProps) {
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = async () => {
    if (onRefresh) {
      setIsRefreshing(true)
      try {
        await onRefresh(feed)
      } finally {
        setIsRefreshing(false)
      }
    }
  }

  const getStatusIcon = () => {
    switch (feed.status) {
      case "active":
        return <div className="w-2 h-2 bg-green-500 rounded-full" />
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />
      case "pending":
        return <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
      default:
        return <div className="w-2 h-2 bg-gray-500 rounded-full" />
    }
  }

  const getStatusColor = () => {
    switch (feed.status) {
      case "active":
        return "text-green-600"
      case "error":
        return "text-red-600"
      case "pending":
        return "text-yellow-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Rss className="w-4 h-4 text-muted-foreground" />
            <div className="flex items-center gap-2">
              {getStatusIcon()}
              <span className={`text-xs font-medium ${getStatusColor()}`}>
                {feed.status === "active" && "运行中"}
                {feed.status === "error" && "错误"}
                {feed.status === "pending" && "等待中"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onToggle?.(feed)}
              className="h-8 w-8 p-0"
            >
              {feed.isActive ? (
                <Pause className="h-3 w-3" />
              ) : (
                <Play className="h-3 w-3" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing || !feed.isActive}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className={`h-3 w-3 ${isRefreshing ? "animate-spin" : ""}`} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit?.(feed)}
              className="h-8 w-8 p-0"
            >
              <Settings className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete?.(feed)}
              className="h-8 w-8 p-0 text-red-500 hover:text-red-600"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <CardTitle className="text-lg">{feed.name}</CardTitle>
        <CardDescription className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {feed.category}
          </Badge>
          <span className="text-xs text-muted-foreground">
            间隔 {feed.fetchInterval} 分钟
          </span>
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {/* URL */}
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">URL:</span>
            <a
              href={feed.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 hover:underline flex items-center gap-1 truncate"
            >
              <span className="truncate">{feed.url}</span>
              <ExternalLink className="w-3 h-3 flex-shrink-0" />
            </a>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-4">
              <div>
                <span className="text-muted-foreground">文章数量:</span>
                <span className="ml-1 font-medium">{feed.articleCount}</span>
              </div>
              <div>
                <span className="text-muted-foreground">最后抓取:</span>
                <span className="ml-1">
                  {feed.lastFetched ? formatRelativeTime(feed.lastFetched) : "从未"}
                </span>
              </div>
            </div>
          </div>

          {/* Error message */}
          {feed.status === "error" && feed.errorMessage && (
            <div className="p-2 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500" />
                <span className="text-xs text-red-700">错误信息</span>
              </div>
              <p className="text-xs text-red-600 mt-1">{feed.errorMessage}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}