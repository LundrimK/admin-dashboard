import type { ReactNode } from "react"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface ShowcaseBlockProps {
  title: string
  description?: string
  children: ReactNode
  className?: string
}

/**
 * A consistent card wrapper for each component demo in the UI Elements
 * showcase — title + description header, content area below.
 */
export function ShowcaseBlock({ title, description, children, className }: ShowcaseBlockProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}
