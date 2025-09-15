"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface NavLinkProps {
  href: string
  children: React.ReactNode
  variant?: "ghost" | "default"
  className?: string
}

export function NavLink({ href, children, variant = "ghost", className }: NavLinkProps) {
  const pathname = usePathname()
  const isActive = pathname === href

  return (
    <Button
      asChild
      variant={isActive ? "default" : variant}
      className={cn("w-full justify-start", className)}
    >
      <Link href={href}>
        {children}
      </Link>
    </Button>
  )
}