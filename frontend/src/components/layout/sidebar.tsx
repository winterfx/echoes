"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  BookOpen,
  Rss,
  Star,
  Search,
  Settings,
  Plus,
  TrendingUp,
  Archive
} from "lucide-react"
import { NavLink } from "./nav-link"

export function Sidebar() {
  return (
    <div className="w-64 bg-card border-r border-border">
      <div className="p-6">
        <h1 className="text-xl font-bold text-foreground">InfoMind</h1>
        <p className="text-xs text-muted-foreground">AI信息聚合平台</p>
      </div>

      <ScrollArea className="h-full px-3 pb-6">
        <div className="space-y-4">
          {/* Navigation */}
          <div>
            <h3 className="mb-2 px-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              导航
            </h3>
            <div className="space-y-1">
              <Button variant="ghost" className="w-full justify-start">
                <BookOpen className="mr-2 h-4 w-4" />
                所有文章
                <Badge variant="secondary" className="ml-auto">24</Badge>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Star className="mr-2 h-4 w-4" />
                收藏夹
                <Badge variant="secondary" className="ml-auto">5</Badge>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <TrendingUp className="mr-2 h-4 w-4" />
                AI精选
                <Badge variant="secondary" className="ml-auto">8</Badge>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Archive className="mr-2 h-4 w-4" />
                已归档
                <Badge variant="secondary" className="ml-auto">12</Badge>
              </Button>
            </div>
          </div>

          <Separator />

          {/* Categories */}
          <div>
            <h3 className="mb-2 px-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              分类
            </h3>
            <div className="space-y-1">
              <Button variant="ghost" className="w-full justify-start">
                Technology
                <Badge variant="outline" className="ml-auto">8</Badge>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                AI & ML
                <Badge variant="outline" className="ml-auto">6</Badge>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                Programming
                <Badge variant="outline" className="ml-auto">12</Badge>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                Design
                <Badge variant="outline" className="ml-auto">4</Badge>
              </Button>
            </div>
          </div>

          <Separator />

          {/* RSS Sources */}
          <div>
            <div className="flex items-center justify-between mb-2 px-3">
              <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                RSS源
              </h3>
              <Button size="sm" variant="ghost" className="h-4 w-4 p-0">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <div className="space-y-1">
              <Button variant="ghost" className="w-full justify-start">
                <Rss className="mr-2 h-3 w-3" />
                Hacker News
                <div className="ml-auto flex items-center gap-1">
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                  <Badge variant="outline" className="text-xs">3</Badge>
                </div>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Rss className="mr-2 h-3 w-3" />
                Medium Tech
                <div className="ml-auto flex items-center gap-1">
                  <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                  <Badge variant="outline" className="text-xs">5</Badge>
                </div>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Rss className="mr-2 h-3 w-3" />
                Dev.to
                <div className="ml-auto flex items-center gap-1">
                  <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                  <Badge variant="outline" className="text-xs">2</Badge>
                </div>
              </Button>
            </div>
          </div>

          <Separator />

          {/* Tools */}
          <div>
            <h3 className="mb-2 px-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
              工具
            </h3>
            <div className="space-y-1">
              <Button variant="ghost" className="w-full justify-start">
                <Search className="mr-2 h-4 w-4" />
                搜索
              </Button>
              <NavLink href="/rss">
                <Rss className="mr-2 h-4 w-4" />
                RSS管理
              </NavLink>
              <Button variant="ghost" className="w-full justify-start">
                <Settings className="mr-2 h-4 w-4" />
                设置
              </Button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}