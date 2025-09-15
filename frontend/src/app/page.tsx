"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Clock, ExternalLink, Heart, MessageCircle, Eye, Loader2 } from "lucide-react"
import { useArticles } from "@/hooks/use-articles"
import { formatDistanceToNow } from "date-fns"
import { zhCN } from "date-fns/locale"

export default function Home() {
  const { articles: allArticles, loading: allLoading, error: allError, toggleBookmark } = useArticles()

  // Filter bookmarked articles from all articles to avoid duplicate API calls
  const bookmarkedArticles = allArticles.filter(article => article.isBookmarked)
  const bookmarkedLoading = allLoading

  const formatTimeAgo = (date: string) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true, locale: zhCN })
    } catch {
      return "未知时间"
    }
  }

  const renderArticleCard = (article: any) => (
    <Card key={article.id} className="group hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          {article.category && <Badge variant="secondary" className="mb-2">{article.category}</Badge>}
          <Button
            variant="ghost"
            size="sm"
            className="opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={() => toggleBookmark(article.id)}
          >
            <Heart className={`h-4 w-4 ${article.isBookmarked ? "fill-current text-red-500" : ""}`} />
          </Button>
        </div>
        <CardTitle className="text-lg leading-tight">
          {article.title}
        </CardTitle>
        <CardDescription className="text-sm">
          {article.summary || article.aiSummary}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-3 w-3" />
            <span>{formatTimeAgo(article.publishedAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-3 w-3" />
            <span>{article.readTime}分钟阅读</span>
          </div>
        </div>
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {article.tags.slice(0, 3).map((tag: string) => (
              <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            来源: {article.source} {article.author && `• ${article.author}`}
          </div>
          <div className="flex gap-2">
            {article.url && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => window.open(article.url, '_blank')}
              >
                <ExternalLink className="h-3 w-3" />
              </Button>
            )}
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MessageCircle className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <MainLayout>
      <div className="space-y-6">
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">所有文章</TabsTrigger>
            <TabsTrigger value="ai-selected">AI精选</TabsTrigger>
            <TabsTrigger value="bookmarked">收藏夹</TabsTrigger>
            <TabsTrigger value="archived">已归档</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {allLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                  <p className="text-muted-foreground">加载文章中...</p>
                </div>
              </div>
            ) : allError ? (
              <div className="text-center py-8">
                <h3 className="text-lg font-medium text-red-600">加载失败</h3>
                <p className="text-muted-foreground">{allError}</p>
              </div>
            ) : allArticles.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {allArticles.map(renderArticleCard)}
              </div>
            ) : (
              <div className="text-center py-8">
                <h3 className="text-lg font-medium">暂无文章</h3>
                <p className="text-muted-foreground">请添加RSS源或创建文章</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="ai-selected">
            <div className="text-center py-8">
              <h3 className="text-lg font-medium">AI精选内容</h3>
              <p className="text-muted-foreground">基于您的偏好智能推荐的高质量文章</p>
            </div>
          </TabsContent>

          <TabsContent value="bookmarked">
            {bookmarkedLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center space-y-4">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
                  <p className="text-muted-foreground">加载收藏文章中...</p>
                </div>
              </div>
            ) : bookmarkedArticles.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {bookmarkedArticles.map(renderArticleCard)}
              </div>
            ) : (
              <div className="text-center py-8">
                <h3 className="text-lg font-medium">收藏夹</h3>
                <p className="text-muted-foreground">您还没有收藏任何文章</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="archived">
            <div className="text-center py-8">
              <h3 className="text-lg font-medium">已归档</h3>
              <p className="text-muted-foreground">已归档的文章内容</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
