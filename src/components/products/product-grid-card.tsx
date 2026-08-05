import { MoreHorizontal, Pencil, Star, Trash2 } from "lucide-react"

import type { Product } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Checkbox } from "@/components/ui/checkbox"
import { StatusBadge } from "@/components/common/status-badge"
import { formatCurrency } from "@/lib/format"

interface ProductGridCardProps {
  product: Product
  selected: boolean
  onToggleSelect: () => void
  onEdit: () => void
  onDelete: () => void
}

export function ProductGridCard({ product, selected, onToggleSelect, onEdit, onDelete }: ProductGridCardProps) {
  return (
    <Card className="group relative overflow-hidden transition-shadow hover:shadow-md">
      <div className="absolute left-2 top-2 z-10">
        <Checkbox
          checked={selected}
          onCheckedChange={onToggleSelect}
          className="bg-background/90 shadow-sm"
        />
      </div>
      <div className="absolute right-2 top-2 z-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="icon" className="h-7 w-7 bg-background/90 shadow-sm" aria-label="Open actions menu">
              <MoreHorizontal className="h-3.5 w-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <img src={product.image} alt={product.name} className="aspect-square w-full object-cover" />
      <CardContent className="space-y-1.5 p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
        </div>
        <p className="text-xs text-muted-foreground">{product.sku}</p>
        <div className="flex items-center justify-between">
          <span className="font-mono text-sm font-semibold">{formatCurrency(product.price)}</span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Star className="h-3 w-3 fill-warning text-warning" />
            {product.rating.toFixed(1)}
          </span>
        </div>
        <StatusBadge status={product.status} />
      </CardContent>
    </Card>
  )
}
