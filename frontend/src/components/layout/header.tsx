"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Search,
  Plus,
  Filter,
  RefreshCw,
  MoreVertical,
  Moon,
  Sun,
  Grid3X3,
  List
} from "lucide-react"

export function Header() {
  return (
    <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-6">
        {/* Left side - Search */}
        <div className="flex items-center gap-4 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索文章、标签、作者..."
              className="pl-8"
            />
          </div>
        </div>

        {/* Center - Status */}
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
            实时同步
          </Badge>
          <Badge variant="secondary" className="text-xs">
            24 篇新文章
          </Badge>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <RefreshCw className="h-4 w-4" />
          </Button>

          <Button variant="ghost" size="sm">
            <Filter className="h-4 w-4" />
          </Button>

          <div className="flex items-center border rounded-md">
            <Button variant="ghost" size="sm" className="rounded-r-none border-r">
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="rounded-l-none">
              <List className="h-4 w-4" />
            </Button>
          </div>

          <Button variant="ghost" size="sm">
            <Sun className="h-4 w-4" />
          </Button>

          <Button size="sm">
            <Plus className="h-4 w-4 mr-1" />
            添加文章
          </Button>

          <Button variant="ghost" size="sm">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}