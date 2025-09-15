"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Loader2, CheckCircle } from "lucide-react"
import { CreateRSSFeedForm } from "@/types"
import { validateRSSFeedForm, isValidRSSURL } from "@/lib/validation"
import { useEffect } from "react"
import { apiClient } from "@/lib/api-client"
import { Category } from "@/types"

interface AddRSSFeedDialogProps {
  onAdd?: (feed: CreateRSSFeedForm) => Promise<void>
  trigger?: React.ReactNode
}

export function AddRSSFeedDialog({ onAdd, trigger }: AddRSSFeedDialogProps) {
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [urlValidated, setUrlValidated] = useState(false)
  const [form, setForm] = useState<CreateRSSFeedForm>({
    name: "",
    url: "",
    category: "",
    fetchInterval: 60
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingCategories, setLoadingCategories] = useState(false)

  useEffect(() => {
    let mounted = true
    const load = async () => {
      try {
        setLoadingCategories(true)
        const res = await apiClient.getCategories()
        if (mounted && res.success && res.data) setCategories(res.data)
      } catch (e) {
        // ignore, fallback to empty
      } finally {
        if (mounted) setLoadingCategories(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const validation = validateRSSFeedForm(form)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setIsSubmitting(true)
    try {
      await onAdd?.(form)
      setOpen(false)
      resetForm()
    } catch (error) {
      setErrors({ general: "添加RSS源失败，请稍后重试" })
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setForm({
      name: "",
      url: "",
      category: "",
      fetchInterval: 60
    })
    setErrors({})
    setUrlValidated(false)
  }

  const handleUrlChange = async (url: string) => {
    setForm(prev => ({ ...prev, url }))
    setUrlValidated(false)

    if (url && isValidRSSURL(url)) {
      setIsValidating(true)
      // Simulate URL validation
      setTimeout(() => {
        setUrlValidated(true)
        setIsValidating(false)
        // Auto-fill name from URL domain if empty
        if (!form.name) {
          try {
            const domain = new URL(url).hostname
            setForm(prev => ({ ...prev, name: domain }))
          } catch {}
        }
      }, 1000)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-1" />
            添加RSS源
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>添加RSS源</DialogTitle>
            <DialogDescription>
              添加新的RSS源来自动获取文章内容
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Name field */}
            <div className="grid gap-2">
              <Label htmlFor="name">名称</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="例如：技术博客、新闻资讯"
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            {/* URL field */}
            <div className="grid gap-2">
              <Label htmlFor="url">RSS URL</Label>
              <div className="relative">
                <Input
                  id="url"
                  value={form.url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  placeholder="https://example.com/rss"
                  className={errors.url ? "border-red-500" : ""}
                />
                {isValidating && (
                  <Loader2 className="absolute right-2 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />
                )}
                {urlValidated && !isValidating && (
                  <CheckCircle className="absolute right-2 top-2.5 h-4 w-4 text-green-500" />
                )}
              </div>
              {errors.url && (
                <p className="text-sm text-red-500">{errors.url}</p>
              )}
              <p className="text-xs text-muted-foreground">
                支持 RSS 2.0、Atom 和其他标准格式
              </p>
            </div>

            {/* Category field */}
            <div className="grid gap-2">
              <Label htmlFor="category">分类</Label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value }))}
                className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.category ? "border-red-500" : ""
                }`}
              >
                <option value="">选择分类</option>
                {loadingCategories ? (
                  <option value="" disabled>加载中...</option>
                ) : (
                  categories.map((category) => (
                    <option key={category.id} value={category.name}>
                      {category.name}
                    </option>
                  ))
                )}
              </select>
              {errors.category && (
                <p className="text-sm text-red-500">{errors.category}</p>
              )}
            </div>

            {/* Fetch interval field */}
            <div className="grid gap-2">
              <Label htmlFor="interval">抓取间隔（分钟）</Label>
              <Input
                id="interval"
                type="number"
                min="5"
                max="1440"
                value={form.fetchInterval}
                onChange={(e) => setForm(prev => ({ ...prev, fetchInterval: parseInt(e.target.value) || 60 }))}
                className={errors.fetchInterval ? "border-red-500" : ""}
              />
              {errors.fetchInterval && (
                <p className="text-sm text-red-500">{errors.fetchInterval}</p>
              )}
              <p className="text-xs text-muted-foreground">
                建议设置为 30-120 分钟，过于频繁可能被目标网站限制
              </p>
            </div>

            {/* General error */}
            {errors.general && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{errors.general}</p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              取消
            </Button>
            <Button type="submit" disabled={isSubmitting || isValidating}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              添加RSS源
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
