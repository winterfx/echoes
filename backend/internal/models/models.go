package models

import "time"

type Article struct {
    ID           string    `json:"id"`
    Title        string    `json:"title"`
    Summary      string    `json:"summary"`
    AISummary    *string   `json:"aiSummary,omitempty"`
    Content      *string   `json:"content,omitempty"`
    URL          string    `json:"url"`
    Author       string    `json:"author"`
    Source       string    `json:"source"`
    PublishedAt  time.Time `json:"publishedAt"`
    ReadTime     int       `json:"readTime"`
    Tags         []string  `json:"tags"`
    Category     *string   `json:"category,omitempty"`
    Sentiment    *string   `json:"sentiment,omitempty"`
    IsBookmarked bool      `json:"isBookmarked"`
    CreatedAt    time.Time `json:"createdAt"`
    UpdatedAt    time.Time `json:"updatedAt"`
}

type RSSFeed struct {
    ID            string    `json:"id"`
    Name          string    `json:"name"`
    URL           string    `json:"url"`
    Category      string    `json:"category"`
    IsActive      bool      `json:"isActive"`
    LastFetched   *time.Time `json:"lastFetched,omitempty"`
    ArticleCount  int       `json:"articleCount"`
    Status        string    `json:"status"`
    ErrorMessage  *string   `json:"errorMessage,omitempty"`
    FetchInterval int       `json:"fetchInterval"`
}

type Category struct {
    ID           string  `json:"id"`
    Name         string  `json:"name"`
    Description  *string `json:"description,omitempty"`
    ArticleCount int     `json:"articleCount"`
    Color        *string `json:"color,omitempty"`
}

type TagCount struct {
    Name  string  `json:"name"`
    Count int     `json:"count"`
    Color *string `json:"color,omitempty"`
}

type AIAnalysis struct {
    ID             string    `json:"id"`
    ArticleID      string    `json:"articleId"`
    Summary        string    `json:"summary"`
    KeyPoints      []string  `json:"keyPoints"`
    Tags           []string  `json:"tags"`
    Sentiment      string    `json:"sentiment"`
    SentimentScore float64   `json:"sentimentScore"`
    Confidence     float64   `json:"confidence"`
    Language       string    `json:"language"`
    CreatedAt      time.Time `json:"createdAt"`
}

type Pagination struct {
    Page     int  `json:"page"`
    PageSize int  `json:"pageSize"`
    Total    int  `json:"total"`
    HasMore  bool `json:"hasMore"`
}

