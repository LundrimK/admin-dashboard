import type { Product } from "@/types"
import { formatCurrency, formatNumber } from "@/lib/format"
import { Progress } from "@/components/ui/progress"

interface TopProductsProps {
  products: Product[]
  maxItems?: number
}

export function TopProducts({ products, maxItems = 5 }: TopProductsProps) {
  const top = [...products].sort((a, b) => b.sales - a.sales).slice(0, maxItems)
  const maxSales = Math.max(...top.map((p) => p.sales), 1)

  return (
    <div className="space-y-4">
      {top.map((product) => (
        <div key={product.id} className="flex items-center gap-3">
          <img
            src={product.image}
            alt={product.name}
            className="h-10 w-10 shrink-0 rounded-md border border-border object-cover"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-medium text-foreground">{product.name}</p>
              <p className="shrink-0 font-mono text-sm text-muted-foreground">
                {formatCurrency(product.price)}
              </p>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <Progress value={(product.sales / maxSales) * 100} className="h-1.5 flex-1" />
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatNumber(product.sales)} sold
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
