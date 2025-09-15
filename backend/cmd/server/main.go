package main

import (
    "log"
    "net/http"
    "strconv"
    "strings"
    "time"

    "github.com/gin-contrib/cors"
    "github.com/gin-gonic/gin"

    "infomind-backend/backend/internal/models"
    "infomind-backend/backend/internal/repository"
)

var store = repository.NewInMemoryStore()

func main() {
    // 初始化内存存储并注入一些演示数据
    store.Seed()

    // 创建 Gin 路由器
    r := gin.Default()

    // 配置 CORS - 允许所有来源在开发环境
    config := cors.DefaultConfig()
    config.AllowAllOrigins = true
    config.AllowMethods = []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"}
    config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization", "X-Requested-With"}
    config.AllowCredentials = true
    r.Use(cors.New(config))

    // 健康检查端点（与前端 ApiResponse 结构一致）
    r.GET("/health", func(c *gin.Context) {
        c.JSON(http.StatusOK, gin.H{"success": true, "data": gin.H{"status": "ok", "message": "InfoMind Backend is running"}})
    })

    // API 路由组
    api := r.Group("/api/v1")
    {
        // RSS 订阅相关路由
        rss := api.Group("/rss")
        {
            rss.GET("/feeds", getRSSFeeds)
            rss.POST("/feeds", createRSSFeed)
            rss.PUT("/feeds/:id", updateRSSFeed)
            rss.DELETE("/feeds/:id", deleteRSSFeed)
            rss.POST("/feeds/:id/refresh", refreshRSSFeed)
        }

        // 文章相关路由
        articles := api.Group("/articles")
        {
            articles.GET("", getArticles)
            articles.GET("/:id", getArticle)
            articles.POST("", createArticle)
            articles.PUT("/:id", updateArticle)
            articles.DELETE("/:id", deleteArticle)
            articles.POST("/:id/bookmark", toggleBookmark)
        }

        // AI 分析相关路由
        ai := api.Group("/ai")
        {
            ai.POST("/analyze", analyzeArticle)
            ai.GET("/analysis/:article_id", getAIAnalysis)
        }

        // 搜索与元数据
        api.GET("/search", searchArticles)
        api.GET("/categories", getCategories)
        api.GET("/tags", getTags)
    }

    // 启动服务器
    log.Println("Server starting on :8080")
    if err := r.Run(":8080"); err != nil {
        log.Fatal("Failed to start server:", err)
    }
}

// RSS Feeds handlers
func getRSSFeeds(c *gin.Context) {
    feeds := store.ListFeeds()
    c.JSON(http.StatusOK, gin.H{"success": true, "data": feeds})
}

func createRSSFeed(c *gin.Context) {
    var req struct {
        Name          string `json:"name" binding:"required"`
        URL           string `json:"url" binding:"required"`
        Category      string `json:"category" binding:"required"`
        FetchInterval int    `json:"fetchInterval" binding:"required"`
    }
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
        return
    }
    feed := store.CreateFeed(req.Name, req.URL, req.Category, req.FetchInterval)
    c.JSON(http.StatusCreated, gin.H{"success": true, "data": feed})
}

func updateRSSFeed(c *gin.Context) {
    id := c.Param("id")
    var patch map[string]any
    if err := c.ShouldBindJSON(&patch); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
        return
    }
    feed, err := store.UpdateFeed(id, patch)
    if err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true, "data": feed})
}

func deleteRSSFeed(c *gin.Context) {
    id := c.Param("id")
    if err := store.DeleteFeed(id); err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true})
}

func refreshRSSFeed(c *gin.Context) {
    id := c.Param("id")
    if err := store.RefreshFeed(id); err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true})
}

// Articles handlers
func getArticles(c *gin.Context) {
    category := c.Query("category")
    tags := c.QueryArray("tags")
    bookmarkedStr := c.Query("bookmarked")
    page, _ := strconv.Atoi(defaultIfEmpty(c.Query("page"), "1"))
    pageSize, _ := strconv.Atoi(defaultIfEmpty(c.Query("pageSize"), "10"))
    if page <= 0 { page = 1 }
    if pageSize <= 0 || pageSize > 100 { pageSize = 10 }

    all := store.ListArticles()
    filtered := make([]*models.Article, 0, len(all))
    var bookmarkedFilter *bool
    if bookmarkedStr != "" {
        b := strings.EqualFold(bookmarkedStr, "true")
        bookmarkedFilter = &b
    }
    for _, a := range all {
        if category != "" && (a.Category == nil || *a.Category != category) { continue }
        if len(tags) > 0 { if !hasAllTags(a.Tags, tags) { continue } }
        if bookmarkedFilter != nil && a.IsBookmarked != *bookmarkedFilter { continue }
        filtered = append(filtered, a)
    }

    total := len(filtered)
    start := (page - 1) * pageSize
    if start > total { start = total }
    end := start + pageSize
    if end > total { end = total }

    c.JSON(http.StatusOK, gin.H{"success": true, "data": gin.H{
        "articles": filtered[start:end],
        "pagination": gin.H{"page": page, "pageSize": pageSize, "total": total, "hasMore": end < total},
    }})
}

func getArticle(c *gin.Context) {
    id := c.Param("id")
    a, err := store.GetArticle(id)
    if err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true, "data": a})
}

func createArticle(c *gin.Context) {
    var req struct {
        Title    string   `json:"title" binding:"required"`
        Summary  *string  `json:"summary"`
        Content  *string  `json:"content"`
        URL      *string  `json:"url"`
        Author   *string  `json:"author"`
        Source   *string  `json:"source"`
        Category *string  `json:"category"`
        Tags     []string `json:"tags"`
    }
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
        return
    }
    now := time.Now().UTC()
    a := &models.Article{
        Title:       req.Title,
        Summary:     valueOr(req.Summary, ""),
        Content:     req.Content,
        URL:         valueOr(req.URL, ""),
        Author:      valueOr(req.Author, ""),
        Source:      valueOr(req.Source, ""),
        Category:    req.Category,
        Tags:        req.Tags,
        PublishedAt: now,
        ReadTime:    5,
        IsBookmarked:false,
    }
    created := store.CreateArticle(a)
    c.JSON(http.StatusCreated, gin.H{"success": true, "data": created})
}

func updateArticle(c *gin.Context) {
    id := c.Param("id")
    var patch map[string]any
    if err := c.ShouldBindJSON(&patch); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
        return
    }
    a, err := store.UpdateArticle(id, patch)
    if err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true, "data": a})
}

func deleteArticle(c *gin.Context) {
    id := c.Param("id")
    if err := store.DeleteArticle(id); err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true})
}

func toggleBookmark(c *gin.Context) {
    id := c.Param("id")
    a, err := store.ToggleBookmark(id)
    if err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true, "data": a})
}

// AI handlers
func analyzeArticle(c *gin.Context) {
    var req struct { ArticleID string `json:"articleId" binding:"required"` }
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": err.Error()})
        return
    }
    now := time.Now().UTC()
    analysis := &models.AIAnalysis{
        ID:             "analysis-" + req.ArticleID,
        ArticleID:      req.ArticleID,
        Summary:        "AI generated summary for article " + req.ArticleID,
        KeyPoints:      []string{"要点1", "要点2"},
        Tags:           []string{"AI", "Analysis"},
        Sentiment:      "positive",
        SentimentScore: 0.8,
        Confidence:     0.9,
        Language:       "zh",
        CreatedAt:      now,
    }
    store.SaveAnalysis(analysis)
    c.JSON(http.StatusOK, gin.H{"success": true})
}

func getAIAnalysis(c *gin.Context) {
    articleID := c.Param("article_id")
    analysis, err := store.GetAnalysis(articleID)
    if err != nil {
        status := http.StatusInternalServerError
        if err == repository.ErrNotFound { status = http.StatusNotFound }
        c.JSON(status, gin.H{"success": false, "error": err.Error()})
        return
    }
    c.JSON(http.StatusOK, gin.H{"success": true, "data": analysis})
}

// Search and categories handlers
func searchArticles(c *gin.Context) {
    q := strings.ToLower(strings.TrimSpace(c.Query("q")))
    page, _ := strconv.Atoi(defaultIfEmpty(c.Query("page"), "1"))
    pageSize, _ := strconv.Atoi(defaultIfEmpty(c.Query("pageSize"), "10"))
    if page <= 0 { page = 1 }
    if pageSize <= 0 || pageSize > 100 { pageSize = 10 }

    all := store.ListArticles()
    results := make([]*models.Article, 0)
    for _, a := range all {
        if q == "" || strings.Contains(strings.ToLower(a.Title), q) || strings.Contains(strings.ToLower(a.Summary), q) || hasAnyTag(a.Tags, q) {
            results = append(results, a)
        }
    }

    total := len(results)
    start := (page - 1) * pageSize
    if start > total { start = total }
    end := start + pageSize
    if end > total { end = total }

    c.JSON(http.StatusOK, gin.H{"success": true, "data": gin.H{
        "articles": results[start:end],
        "total": total,
        "query": q,
        "pagination": gin.H{"page": page, "pageSize": pageSize, "hasMore": end < total},
    }})
}

func getCategories(c *gin.Context) {
    cats := store.ListCategories()
    c.JSON(http.StatusOK, gin.H{"success": true, "data": cats})
}

func getTags(c *gin.Context) {
    tags := store.ListTags()
    c.JSON(http.StatusOK, gin.H{"success": true, "data": tags})
}

// helpers
func defaultIfEmpty(s, def string) string { if s == "" { return def }; return s }

func valueOr[T any](p *T, def T) T { if p != nil { return *p }; return def }

func hasAllTags(have, want []string) bool {
    if len(want) == 0 { return true }
    set := make(map[string]struct{}, len(have))
    for _, t := range have { set[t] = struct{}{} }
    for _, t := range want { if _, ok := set[t]; !ok { return false } }
    return true
}

func hasAnyTag(have []string, q string) bool {
    if q == "" { return true }
    for _, t := range have { if strings.Contains(strings.ToLower(t), q) { return true } }
    return false
}

