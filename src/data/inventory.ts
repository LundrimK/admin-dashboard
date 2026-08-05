import type { InventoryItem } from "@/types"
import { resetSeed, randInt, pick, randomDate, randomId } from "./mock-data"
import { products } from "./products"

const WAREHOUSES = ["Main Warehouse", "West Coast Hub", "East Coast Hub", "Overflow Storage"] as const

export function generateInventory(): InventoryItem[] {
  resetSeed(606)
  return products.map((product, i) => ({
    id: randomId("INV", i + 1),
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    warehouse: pick(WAREHOUSES),
    quantity: product.stock,
    reorderLevel: randInt(10, 40),
    lastRestocked: randomDate(120, 0),
  }))
}

export const inventory = generateInventory()
