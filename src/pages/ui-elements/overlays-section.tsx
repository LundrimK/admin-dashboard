import { useState } from "react"
import { toast } from "sonner"
import { MoreHorizontal, Pencil, Settings, Trash2, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { ShowcaseBlock } from "./showcase-block"

export function OverlaysSection() {
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ShowcaseBlock title="Dialog" description="Modal for focused tasks">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Open dialog</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>Make changes to your profile here.</DialogDescription>
            </DialogHeader>
            <p className="text-sm text-muted-foreground">
              This is a standard dialog — used throughout the app for create/edit forms.
            </p>
            <DialogFooter>
              <Button variant="outline">Cancel</Button>
              <Button>Save changes</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ShowcaseBlock>

      <ShowcaseBlock title="Confirm dialog" description="Destructive-action confirmation, used for all deletes">
        <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="h-4 w-4" />
          Delete item
        </Button>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Delete this item?"
          description="This is a demo confirmation — nothing will actually be deleted."
          confirmLabel="Delete"
          onConfirm={() => {
            toast.success("Demo item deleted")
            setConfirmOpen(false)
          }}
        />
      </ShowcaseBlock>

      <ShowcaseBlock title="Sheet (drawer)" description="Slide-in panel for details and forms">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">Open sheet</Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Order details</SheetTitle>
              <SheetDescription>Used for order, ticket, and record detail views.</SheetDescription>
            </SheetHeader>
            <p className="py-4 text-sm text-muted-foreground">
              Sheets slide in from the side and are ideal for showing detail without
              leaving the current page context.
            </p>
          </SheetContent>
        </Sheet>
      </ShowcaseBlock>

      <ShowcaseBlock title="Popover" description="Lightweight floating content, anchored to a trigger">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Open popover</Button>
          </PopoverTrigger>
          <PopoverContent>
            <p className="text-sm font-medium text-foreground">Quick settings</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Popovers are used for filters, quick actions, and compact forms.
            </p>
          </PopoverContent>
        </Popover>
      </ShowcaseBlock>

      <ShowcaseBlock title="Tooltip" description="Hover for contextual hints">
        <div className="flex items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Settings">
                <Settings className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Settings</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Profile">
                <User className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>View profile</TooltipContent>
          </Tooltip>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock title="Dropdown menu" description="Contextual actions, used in every table row">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" aria-label="Open menu">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive focus:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ShowcaseBlock>
    </div>
  )
}
