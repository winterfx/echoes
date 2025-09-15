import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from "date-fns"
import { zhCN } from "date-fns/locale"

export function formatDate(date: string | Date): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date
  return format(dateObj, "yyyy年MM月dd日", { locale: zhCN })
}

export function formatDateTime(date: string | Date): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date
  return format(dateObj, "yyyy年MM月dd日 HH:mm", { locale: zhCN })
}

export function formatRelativeTime(date: string | Date): string {
  const dateObj = typeof date === "string" ? parseISO(date) : date

  if (isToday(dateObj)) {
    return format(dateObj, "今天 HH:mm", { locale: zhCN })
  }

  if (isYesterday(dateObj)) {
    return format(dateObj, "昨天 HH:mm", { locale: zhCN })
  }

  return formatDistanceToNow(dateObj, {
    addSuffix: true,
    locale: zhCN
  })
}

export function formatReadTime(minutes: number): string {
  if (minutes < 1) {
    return "不到1分钟"
  }
  if (minutes < 60) {
    return `${minutes}分钟阅读`
  }
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (remainingMinutes === 0) {
    return `${hours}小时阅读`
  }
  return `${hours}小时${remainingMinutes}分钟阅读`
}

export function isRecent(date: string | Date, hoursThreshold: number = 24): boolean {
  const dateObj = typeof date === "string" ? parseISO(date) : date
  const now = new Date()
  const diffInHours = (now.getTime() - dateObj.getTime()) / (1000 * 60 * 60)
  return diffInHours <= hoursThreshold
}