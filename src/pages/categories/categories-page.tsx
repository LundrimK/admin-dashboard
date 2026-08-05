import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { Loader2, MoreHorizontal, Pencil, Plus, Tags, Trash2 } from "lucide-react"

import type { Category } from "@/types"
import { PageHeader } from "@/components/common/page-header"
import { EmptyState } from "@/components/common/empty-state"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { CharacterCounterTextarea, ImageUpload } from "@/components/forms"
import { categories as seedCategories } from "@/data"
import { formatNumber } from "@/lib/format"

const categorySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().max(160, "Description must be 160 characters or fewer"),
  image: z.string().optional(),
})

type CategoryFormValues = z.infer<typeof categorySchema>

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>(seedCategories)
  const [search, setSearch] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "", description: "", image: undefined },
  })

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  )

  function openCreate() {
    setEditingCategory(null)
    form.reset({ name: "", description: "", image: undefined })
    setFormOpen(true)
  }

  function openEdit(category: Category) {
    setEditingCategory(category)
    form.reset({ name: category.name, description: category.description, image: category.image })
    setFormOpen(true)
  }

  function onSubmit(values: CategoryFormValues) {
    setIsSubmitting(true)
    setTimeout(() => {
      if (editingCategory) {
        setCategories((prev) =>
          prev.map((c) => (c.id === editingCategory.id ? { ...c, ...values } : c))
        )
        toast.success("Category updated successfully")
      } else {
        const newCategory: Category = {
          id: `CAT-${String(categories.length + 1).padStart(3, "0")}`,
          slug: values.name.toLowerCase().replace(/\s+/g, "-"),
          productCount: 0,
          ...values,
        }
        setCategories((prev) => [...prev, newCategory])
        toast.success("Category created successfully")
      }
      setIsSubmitting(false)
      setFormOpen(false)
    }, 500)
  }

  function handleDelete() {
    if (!deleteTarget) return
    setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id))
    toast.success(`${deleteTarget.name} was removed`)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description={`${categories.length} categories organizing your catalog.`}
        actions={
          <Button size="sm" onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Add category
          </Button>
        }
      />

      <Input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search categories..."
        className="max-w-64"
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories found"
          description="Try a different search, or create a new category."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((category) => (
            <Card key={category.id} className="overflow-hidden">
              <div className="relative">
                <img src={category.image} alt={category.name} className="h-32 w-full object-cover" />
                <div className="absolute right-2 top-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" size="icon" className="h-7 w-7 bg-background/90 shadow-sm" aria-label="Open actions menu">
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(category)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setDeleteTarget(category)}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardContent className="space-y-1.5 p-4">
                <p className="font-medium text-foreground">{category.name}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{category.description}</p>
                <p className="text-xs font-medium text-primary">
                  {formatNumber(category.productCount)} products
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingCategory ? "Edit category" : "Create category"}</DialogTitle>
            <DialogDescription>
              {editingCategory ? "Update this category's details." : "Add a new category to organize your products."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category image</FormLabel>
                    <FormControl>
                      <ImageUpload value={field.value} onChange={field.onChange} aspectClassName="aspect-video" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Electronics" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <CharacterCounterTextarea maxLength={160} rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingCategory ? "Save changes" : "Create category"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete category"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? Products in this category will need to be recategorized.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
      />
    </div>
  )
}
