import { CreateRSSFeedForm, CreateArticleForm } from "@/types"

// URL validation
export function isValidURL(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

// RSS URL validation
export function isValidRSSURL(url: string): boolean {
  if (!isValidURL(url)) return false

  const rssPatterns = [
    /\/rss\/?$/i,
    /\/feed\/?$/i,
    /\/atom\/?$/i,
    /\.rss$/i,
    /\.xml$/i,
    /rss/i,
    /feed/i,
    /atom/i
  ]

  return rssPatterns.some(pattern => pattern.test(url))
}

// Email validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// RSS Feed form validation
export function validateRSSFeedForm(form: CreateRSSFeedForm): {
  isValid: boolean
  errors: Record<string, string>
} {
  const errors: Record<string, string> = {}

  if (!form.name.trim()) {
    errors.name = "RSS源名称不能为空"
  } else if (form.name.length > 100) {
    errors.name = "RSS源名称不能超过100个字符"
  }

  if (!form.url.trim()) {
    errors.url = "RSS源URL不能为空"
  } else if (!isValidURL(form.url)) {
    errors.url = "请输入有效的URL"
  }

  if (!form.category.trim()) {
    errors.category = "请选择分类"
  }

  if (form.fetchInterval < 5) {
    errors.fetchInterval = "抓取间隔不能少于5分钟"
  } else if (form.fetchInterval > 1440) {
    errors.fetchInterval = "抓取间隔不能超过24小时"
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

// Article form validation
export function validateArticleForm(form: CreateArticleForm): {
  isValid: boolean
  errors: Record<string, string>
} {
  const errors: Record<string, string> = {}

  if (!form.title.trim()) {
    errors.title = "文章标题不能为空"
  } else if (form.title.length > 200) {
    errors.title = "文章标题不能超过200个字符"
  }

  if (form.url && !isValidURL(form.url)) {
    errors.url = "请输入有效的URL"
  }

  if (form.author && form.author.length > 100) {
    errors.author = "作者名称不能超过100个字符"
  }

  if (form.source && form.source.length > 100) {
    errors.source = "来源名称不能超过100个字符"
  }

  if (form.summary && form.summary.length > 500) {
    errors.summary = "摘要不能超过500个字符"
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

// Search query validation
export function validateSearchQuery(query: string): {
  isValid: boolean
  error?: string
} {
  if (!query.trim()) {
    return {
      isValid: false,
      error: "搜索关键词不能为空"
    }
  }

  if (query.length > 100) {
    return {
      isValid: false,
      error: "搜索关键词不能超过100个字符"
    }
  }

  return { isValid: true }
}

// Tag validation
export function validateTag(tag: string): boolean {
  return tag.trim().length > 0 && tag.length <= 50 && !/[<>\"&]/.test(tag)
}

// Category name validation
export function validateCategoryName(name: string): {
  isValid: boolean
  error?: string
} {
  if (!name.trim()) {
    return {
      isValid: false,
      error: "分类名称不能为空"
    }
  }

  if (name.length > 50) {
    return {
      isValid: false,
      error: "分类名称不能超过50个字符"
    }
  }

  if (!/^[a-zA-Z0-9\u4e00-\u9fa5\s&-]+$/.test(name)) {
    return {
      isValid: false,
      error: "分类名称只能包含字母、数字、中文、空格、&和-"
    }
  }

  return { isValid: true }
}