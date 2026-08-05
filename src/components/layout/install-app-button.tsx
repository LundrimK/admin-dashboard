import { Download } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { usePwaInstall } from "@/hooks/use-pwa-install"

export function InstallAppButton() {
  const { canInstall, promptInstall } = usePwaInstall()

  if (!canInstall) return null

  async function handleInstall() {
    const outcome = await promptInstall()
    if (outcome === "accepted") {
      toast.success("Northline installed \u2014 launch it from your desktop or home screen.")
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={handleInstall} className="hidden lg:flex">
      <Download className="h-3.5 w-3.5" />
      Install app
    </Button>
  )
}
