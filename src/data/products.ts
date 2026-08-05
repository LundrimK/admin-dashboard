import type { Product, Category } from "@/types"
import { resetSeed, randInt, randFloat, pick, randomDate, randomId } from "./mock-data"

export const CATEGORY_DEFS = [
  { name: "Electronics", slug: "electronics", description: "Phones, laptops, audio, and smart devices." },
  { name: "Apparel", slug: "apparel", description: "Clothing, footwear, and accessories." },
  { name: "Home & Kitchen", slug: "home-kitchen", description: "Furniture, cookware, and home essentials." },
  { name: "Beauty & Health", slug: "beauty-health", description: "Skincare, wellness, and personal care." },
  { name: "Sports & Outdoors", slug: "sports-outdoors", description: "Fitness gear and outdoor equipment." },
  { name: "Books & Media", slug: "books-media", description: "Books, journals, and digital media." },
  { name: "Toys & Games", slug: "toys-games", description: "Toys, board games, and puzzles." },
  { name: "Office Supplies", slug: "office-supplies", description: "Stationery, organizers, and office tech." },
] as const

const PRODUCT_ADJECTIVES = [
  "Pro", "Ultra", "Classic", "Compact", "Premium", "Essential", "Portable",
  "Wireless", "Smart", "Deluxe", "Eco", "Modern", "Everyday", "Studio",
] as const

const PRODUCT_NOUNS: Record<string, string[]> = {
  Electronics: ["Headphones", "Speaker", "Smartwatch", "Charger", "Monitor", "Keyboard", "Mouse", "Webcam", "Router", "Tablet"],
  Apparel: ["Jacket", "T-Shirt", "Sneakers", "Hoodie", "Jeans", "Cap", "Scarf", "Backpack"],
  "Home & Kitchen": ["Blender", "Cookware Set", "Lamp", "Pillow", "Vacuum", "Kettle", "Chair", "Organizer"],
  "Beauty & Health": ["Serum", "Moisturizer", "Massager", "Diffuser", "Trimmer", "Toothbrush"],
  "Sports & Outdoors": ["Yoga Mat", "Water Bottle", "Tent", "Dumbbell Set", "Bike Helmet", "Backpack"],
  "Books & Media": ["Notebook Journal", "Planner", "Puzzle Book", "Sketchbook"],
  "Toys & Games": ["Board Game", "Puzzle Set", "Building Blocks", "Action Figure"],
  "Office Supplies": ["Desk Organizer", "Notebook", "Pen Set", "Monitor Stand", "Desk Lamp"],
}

export function generateCategories(): Category[] {
  resetSeed(404)
  return CATEGORY_DEFS.map((c, i) => ({
    id: randomId("CAT", i + 1),
    name: c.name,
    slug: c.slug,
    description: c.description,
    productCount: 0, // filled in after products are generated
    image: `https://picsum.photos/seed/${c.slug}/400/300`,
  }))
}

export function generateProducts(count = 100): Product[] {
  resetSeed(505)
  const categories = CATEGORY_DEFS.map((c) => c.name)

  return Array.from({ length: count }, (_, i) => {
    const category = pick(categories)
    const nouns = PRODUCT_NOUNS[category] ?? ["Item"]
    const name = `${pick(PRODUCT_ADJECTIVES)} ${pick(nouns)}`
    const stock = randInt(0, 500)
    const price = randFloat(9.99, 899.99, 2)

    let status: Product["status"] = "in_stock"
    if (stock === 0) status = "out_of_stock"
    else if (stock < 20) status = "low_stock"
    if (randInt(0, 100) < 4) status = "discontinued"

    return {
      id: randomId("PRD", i + 1),
      name,
      sku: `SKU-${randInt(10000, 99999)}`,
      category,
      price,
      cost: parseFloat((price * randFloat(0.4, 0.7, 2)).toFixed(2)),
      stock,
      status,
      image: `https://picsum.photos/seed/prod${i + 1}/400/400`,
      description: `${name} — a top-rated pick in ${category.toLowerCase()}, built for everyday reliability and comfort.`,
      rating: randFloat(3, 5, 1),
      sales: randInt(0, 3000),
      createdAt: randomDate(700, 0),
    }
  })
}

export const products = generateProducts()

export const categories: Category[] = generateCategories().map((cat) => ({
  ...cat,
  productCount: products.filter((p) => p.category === cat.name).length,
}))
