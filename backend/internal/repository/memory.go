package repository

import (
    "errors"
    "sync"
    "sync/atomic"
    "time"

    "infomind-backend/backend/internal/models"
)

var ErrNotFound = errors.New("not found")

type InMemoryStore struct {
    mu        sync.RWMutex
    feeds     map[string]*models.RSSFeed
    articles  map[string]*models.Article
    analyses  map[string]*models.AIAnalysis // key: articleId
    categories map[string]*models.Category
    tags      map[string]int // tag -> count
    seq       atomic.Uint64
}

func NewInMemoryStore() *InMemoryStore {
    return &InMemoryStore{
        feeds:     make(map[string]*models.RSSFeed),
        articles:  make(map[string]*models.Article),
        analyses:  make(map[string]*models.AIAnalysis),
        categories: make(map[string]*models.Category),
        tags:      make(map[string]int),
    }
}

// RSS Feeds
func (s *InMemoryStore) ListFeeds() []*models.RSSFeed {
    s.mu.RLock(); defer s.mu.RUnlock()
    res := make([]*models.RSSFeed, 0, len(s.feeds))
    for _, f := range s.feeds { res = append(res, f) }
    return res
}

func (s *InMemoryStore) CreateFeed(name, url, category string, interval int) *models.RSSFeed {
    s.mu.Lock(); defer s.mu.Unlock()
    id := s.newID("feed")
    feed := &models.RSSFeed{ID: id, Name: name, URL: url, Category: category, IsActive: true, ArticleCount: 0, Status: "pending", FetchInterval: interval}
    s.feeds[id] = feed
    return feed
}

func (s *InMemoryStore) UpdateFeed(id string, patch map[string]any) (*models.RSSFeed, error) {
    s.mu.Lock(); defer s.mu.Unlock()
    f, ok := s.feeds[id]
    if !ok { return nil, ErrNotFound }
    if v, ok := patch["name"].(string); ok { f.Name = v }
    if v, ok := patch["url"].(string); ok { f.URL = v }
    if v, ok := patch["category"].(string); ok { f.Category = v }
    if v, ok := patch["isActive"].(bool); ok { f.IsActive = v }
    if v, ok := patch["status"].(string); ok { f.Status = v }
    if v, ok := patch["fetchInterval"].(float64); ok { f.FetchInterval = int(v) }
    return f, nil
}

func (s *InMemoryStore) DeleteFeed(id string) error {
    s.mu.Lock(); defer s.mu.Unlock()
    if _, ok := s.feeds[id]; !ok { return ErrNotFound }
    delete(s.feeds, id)
    return nil
}

func (s *InMemoryStore) RefreshFeed(id string) error {
    s.mu.Lock(); defer s.mu.Unlock()
    f, ok := s.feeds[id]
    if !ok { return ErrNotFound }
    now := time.Now().UTC()
    f.LastFetched = &now
    f.Status = "active"
    return nil
}

// Articles
func (s *InMemoryStore) ListArticles() []*models.Article {
    s.mu.RLock(); defer s.mu.RUnlock()
    res := make([]*models.Article, 0, len(s.articles))
    for _, a := range s.articles { res = append(res, a) }
    return res
}

func (s *InMemoryStore) GetArticle(id string) (*models.Article, error) {
    s.mu.RLock(); defer s.mu.RUnlock()
    a, ok := s.articles[id]
    if !ok { return nil, ErrNotFound }
    return a, nil
}

func (s *InMemoryStore) CreateArticle(a *models.Article) *models.Article {
    s.mu.Lock(); defer s.mu.Unlock()
    now := time.Now().UTC()
    a.ID = s.newID("art")
    a.CreatedAt = now
    a.UpdatedAt = now
    s.articles[a.ID] = a
    for _, t := range a.Tags { s.tags[t]++ }
    return a
}

func (s *InMemoryStore) UpdateArticle(id string, patch map[string]any) (*models.Article, error) {
    s.mu.Lock(); defer s.mu.Unlock()
    a, ok := s.articles[id]
    if !ok { return nil, ErrNotFound }
    if v, ok := patch["title"].(string); ok { a.Title = v }
    if v, ok := patch["summary"].(string); ok { a.Summary = v }
    if v, ok := patch["content"].(string); ok { a.Content = &v }
    if v, ok := patch["aiSummary"].(string); ok { a.AISummary = &v }
    if v, ok := patch["url"].(string); ok { a.URL = v }
    if v, ok := patch["author"].(string); ok { a.Author = v }
    if v, ok := patch["source"].(string); ok { a.Source = v }
    if v, ok := patch["category"].(string); ok { a.Category = &v }
    if v, ok := patch["isBookmarked"].(bool); ok { a.IsBookmarked = v }
    if v, ok := patch["tags"].([]string); ok { a.Tags = v }
    a.UpdatedAt = time.Now().UTC()
    return a, nil
}

func (s *InMemoryStore) DeleteArticle(id string) error {
    s.mu.Lock(); defer s.mu.Unlock()
    if _, ok := s.articles[id]; !ok { return ErrNotFound }
    delete(s.articles, id)
    return nil
}

func (s *InMemoryStore) ToggleBookmark(id string) (*models.Article, error) {
    s.mu.Lock(); defer s.mu.Unlock()
    a, ok := s.articles[id]
    if !ok { return nil, ErrNotFound }
    a.IsBookmarked = !a.IsBookmarked
    a.UpdatedAt = time.Now().UTC()
    return a, nil
}

// AI
func (s *InMemoryStore) SaveAnalysis(analysis *models.AIAnalysis) {
    s.mu.Lock(); defer s.mu.Unlock()
    s.analyses[analysis.ArticleID] = analysis
}

func (s *InMemoryStore) GetAnalysis(articleID string) (*models.AIAnalysis, error) {
    s.mu.RLock(); defer s.mu.RUnlock()
    a, ok := s.analyses[articleID]
    if !ok { return nil, ErrNotFound }
    return a, nil
}

// Categories & Tags
func (s *InMemoryStore) ListCategories() []*models.Category {
    s.mu.RLock(); defer s.mu.RUnlock()
    res := make([]*models.Category, 0, len(s.categories))
    for _, c := range s.categories { res = append(res, c) }
    return res
}

func (s *InMemoryStore) ListTags() []models.TagCount {
    s.mu.RLock(); defer s.mu.RUnlock()
    res := make([]models.TagCount, 0, len(s.tags))
    for name, cnt := range s.tags { res = append(res, models.TagCount{Name: name, Count: cnt}) }
    return res
}

// Seed some demo data
func (s *InMemoryStore) Seed() {
    now := time.Now().UTC()

    // Categories
    s.categories["1"] = &models.Category{ID: "1", Name: "Technology", ArticleCount: 0}
    s.categories["2"] = &models.Category{ID: "2", Name: "AI & ML", ArticleCount: 0}
    s.categories["3"] = &models.Category{ID: "3", Name: "Programming", ArticleCount: 0}
    s.categories["4"] = &models.Category{ID: "4", Name: "Design", ArticleCount: 0}

    // RSS Feeds
    f1 := s.CreateFeed("Hacker News", "https://hnrss.org/frontpage", "Technology", 60)
    f1.Status = "active"
    f1.LastFetched = &now
    f1.ArticleCount = 25

    f2 := s.CreateFeed("Medium Tech", "https://medium.com/feed/topic/technology", "Technology", 120)
    f2.Status = "active"
    f2.LastFetched = &now
    f2.ArticleCount = 18

    f3 := s.CreateFeed("Dev.to", "https://dev.to/feed", "Programming", 90)
    f3.Status = "active"
    f3.LastFetched = &now
    f3.ArticleCount = 32

    f4 := s.CreateFeed("AI Research Papers", "https://arxiv.org/rss/cs.AI", "AI & ML", 240)
    f4.Status = "error"
    f4.ErrorMessage = strPtr("403 Forbidden - Rate limit exceeded")
    f4.ArticleCount = 15

    // Sample Articles
    articles := []*models.Article{
        {
            Title:       "Understanding Large Language Models: A Comprehensive Guide",
            Summary:     "深入探讨大语言模型的工作原理、训练过程和实际应用场景，包括GPT、BERT和最新的多模态模型发展趋势。",
            URL:         "https://example.com/llm-guide",
            Author:      "张三",
            Source:      "AI Research Blog",
            PublishedAt: now.Add(-5 * time.Minute),
            ReadTime:    8,
            Tags:        []string{"AI", "ML", "LLM", "Deep Learning"},
            Category:    strPtr("AI & ML"),
            Sentiment:   strPtr("positive"),
            IsBookmarked: false,
        },
        {
            Title:       "Next.js 14 App Router: 最佳实践和性能优化",
            Summary:     "全面介绍 Next.js 14 的新特性，包括 App Router、Server Components 和性能优化技巧，帮助开发者构建更快的 React 应用。",
            URL:         "https://example.com/nextjs-14-guide",
            Author:      "李四",
            Source:      "Frontend Weekly",
            PublishedAt: now.Add(-1 * time.Hour),
            ReadTime:    12,
            Tags:        []string{"Next.js", "React", "Web Development", "Performance"},
            Category:    strPtr("Programming"),
            Sentiment:   strPtr("positive"),
            IsBookmarked: true,
        },
        {
            Title:       "Design Systems in 2024: Component Architecture Evolution",
            Summary:     "探索现代设计系统的演进，组件架构的最新趋势和最佳实践，以及如何在大型团队中实施可扩展的设计解决方案。",
            URL:         "https://example.com/design-systems-2024",
            Author:      "王五",
            Source:      "Design Weekly",
            PublishedAt: now.Add(-3 * time.Hour),
            ReadTime:    6,
            Tags:        []string{"Design Systems", "UI/UX", "Component Design", "Frontend"},
            Category:    strPtr("Design"),
            Sentiment:   strPtr("neutral"),
            IsBookmarked: true,
        },
        {
            Title:       "The Future of Web Development: WASM and Edge Computing",
            Summary:     "WebAssembly 和边缘计算如何改变 Web 开发的未来，探讨新技术对性能、安全性和用户体验的影响。",
            URL:         "https://example.com/future-web-dev",
            Author:      "赵六",
            Source:      "Tech Insights",
            PublishedAt: now.Add(-24 * time.Hour),
            ReadTime:    10,
            Tags:        []string{"WebAssembly", "Edge Computing", "Performance", "Future Tech"},
            Category:    strPtr("Technology"),
            Sentiment:   strPtr("positive"),
            IsBookmarked: false,
        },
        {
            Title:       "Implementing Real-time Features with Socket.IO and Redis",
            Summary:     "深入指南：如何使用 Socket.IO 和 Redis 构建高性能的实时应用，包括聊天系统、实时通知和协作工具。",
            URL:         "https://example.com/realtime-socketio-redis",
            Author:      "刘七",
            Source:      "Backend Development",
            PublishedAt: now.Add(-25 * time.Hour),
            ReadTime:    15,
            Tags:        []string{"Socket.IO", "Redis", "Real-time", "Backend", "WebSocket"},
            Category:    strPtr("Programming"),
            Sentiment:   strPtr("positive"),
            IsBookmarked: false,
        },
        {
            Title:       "Machine Learning Operations: MLOps Best Practices",
            Summary:     "MLOps 的最佳实践指南，涵盖模型训练、部署、监控和维护的完整流程，助力企业构建可靠的机器学习系统。",
            URL:         "https://example.com/mlops-guide",
            Author:      "陈八",
            Source:      "ML Engineering",
            PublishedAt: now.Add(-2 * 24 * time.Hour),
            ReadTime:    14,
            Tags:        []string{"MLOps", "Machine Learning", "DevOps", "AI Infrastructure"},
            Category:    strPtr("AI & ML"),
            Sentiment:   strPtr("positive"),
            IsBookmarked: false,
        },
    }

    for _, article := range articles {
        s.CreateArticle(article)
    }

    // Sample AI Analysis
    analysis := &models.AIAnalysis{
        ID:             "analysis-1",
        ArticleID:      "art-20250915T091033-2", // This will be updated with actual IDs
        Summary:        "本文全面介绍了大语言模型的核心概念、技术原理和应用前景，重点讨论了Transformer架构、预训练方法和微调技术。",
        KeyPoints:      []string{"大语言模型基于Transformer架构", "预训练-微调范式", "模型规模和数据质量关键", "多模态融合趋势"},
        Tags:           []string{"LLM", "Transformer", "预训练", "微调", "多模态"},
        Sentiment:      "positive",
        SentimentScore: 0.8,
        Confidence:     0.92,
        Language:       "zh-CN",
        CreatedAt:      now,
    }
    s.SaveAnalysis(analysis)
}

// Helper function to create string pointers
func strPtr(s string) *string {
    return &s
}

func (s *InMemoryStore) newID(prefix string) string {
    n := s.seq.Add(1)
    return prefix + "-" + time.Now().UTC().Format("20060102T150405") + "-" + itoa(n)
}

func itoa(n uint64) string { return fmtUint(n) }

// minimal uint to string to avoid strconv import (could also use strconv)
func fmtUint(n uint64) string {
    if n == 0 { return "0" }
    var buf [20]byte
    i := len(buf)
    for n > 0 {
        i--
        buf[i] = byte('0' + n%10)
        n /= 10
    }
    return string(buf[i:])
}
