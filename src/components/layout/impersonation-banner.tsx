import { Eye, X } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useImpersonationStore } from "@/store"
import { getInitials } from "@/lib/format"

export function ImpersonationBanner() {
  const { impersonatedUser, stopImpersonation } = useImpersonationStore()

  if (!impersonatedUser) return null

  return (
    <div className="flex items-center justify-center gap-3 bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground">
      <Eye className="h-3.5 w-3.5 shrink-0" />
      <span className="flex items-center gap-1.5">
        Viewing as
        <Avatar className="h-4 w-4 shrink-0">
          <AvatarImage src={impersonatedUser.avatar} alt={impersonatedUser.name} />
          <AvatarFallback className="text-[7px]">{getInitials(impersonatedUser.name)}</AvatarFallback>
        </Avatar>
        <span className="font-semibold">{impersonatedUser.name}</span>
        <span className="capitalize opacity-80">({impersonatedUser.role})</span>
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={stopImpersonation}
        className="h-6 gap-1 px-2 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
      >
        <X className="h-3 w-3" />
        Exit
      </Button>
    </div>
  )
}
