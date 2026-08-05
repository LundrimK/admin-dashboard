import { useState } from "react"
import { toast } from "sonner"
import { Laptop, Lock, Shield, ShieldCheck, Smartphone, X } from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Session {
  id: string
  device: string
  location: string
  lastActive: string
  current: boolean
  icon: typeof Laptop
}

const SESSIONS: Session[] = [
  { id: "1", device: "MacBook Pro — Chrome", location: "New York, NY", lastActive: "Active now", current: true, icon: Laptop },
  { id: "2", device: "iPhone 15 — Safari", location: "New York, NY", lastActive: "2 hours ago", current: false, icon: Smartphone },
  { id: "3", device: "Windows PC — Edge", location: "Chicago, IL", lastActive: "3 days ago", current: false, icon: Laptop },
]

export default function SecurityPage() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [setupOpen, setSetupOpen] = useState(false)
  const [verificationCode, setVerificationCode] = useState("")
  const [sessions, setSessions] = useState(SESSIONS)

  function handleToggle2fa(checked: boolean) {
    if (checked) {
      setSetupOpen(true)
    } else {
      setTwoFactorEnabled(false)
      toast.success("Two-factor authentication disabled")
    }
  }

  function handleVerify() {
    if (verificationCode.length !== 6) {
      toast.error("Enter the 6-digit code from your authenticator app")
      return
    }
    setTwoFactorEnabled(true)
    setSetupOpen(false)
    setVerificationCode("")
    toast.success("Two-factor authentication enabled")
  }

  function revokeSession(id: string) {
    setSessions((prev) => prev.filter((s) => s.id !== id))
    toast.success("Session revoked")
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Security" description="Manage your account and organization security." />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10">
              {twoFactorEnabled ? (
                <ShieldCheck className="h-4 w-4 text-primary" />
              ) : (
                <Shield className="h-4 w-4 text-primary" />
              )}
            </div>
            <div>
              <CardTitle>Two-factor authentication</CardTitle>
              <CardDescription>Add an extra layer of security to your account.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                Authenticator app
                {twoFactorEnabled && <Badge variant="success">Enabled</Badge>}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Use an app like Google Authenticator or 1Password to generate codes.
              </p>
            </div>
            <Switch checked={twoFactorEnabled} onCheckedChange={handleToggle2fa} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active sessions</CardTitle>
          <CardDescription>Devices currently signed in to your account.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-1">
          {sessions.map((session, i) => {
            const Icon = session.icon
            return (
              <div key={session.id}>
                {i > 0 && <Separator className="my-1" />}
                <div className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                        {session.device}
                        {session.current && <Badge variant="outline">This device</Badge>}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {session.location} &middot; {session.lastActive}
                      </p>
                    </div>
                  </div>
                  {!session.current && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => revokeSession(session.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <X className="h-3.5 w-3.5" />
                      Revoke
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-destructive/10">
              <Lock className="h-4 w-4 text-destructive" />
            </div>
            <div>
              <CardTitle>Danger zone</CardTitle>
              <CardDescription>Irreversible and destructive actions.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between rounded-lg border border-destructive/30 p-4">
            <div>
              <p className="text-sm font-medium text-foreground">Delete account</p>
              <p className="text-xs text-muted-foreground">Permanently delete your account and all associated data.</p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => toast.error("This is a demo — account not deleted")}>
              Delete account
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={setupOpen} onOpenChange={setSetupOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Set up two-factor authentication</DialogTitle>
            <DialogDescription>
              Scan this QR code with your authenticator app, then enter the 6-digit code below.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-2">
            <div className="flex h-40 w-40 items-center justify-center rounded-lg border border-border bg-secondary">
              <div
                className="h-32 w-32 bg-foreground"
                style={{
                  maskImage:
                    "repeating-conic-gradient(#000 0% 25%, transparent 0% 50%)",
                  maskSize: "12px 12px",
                }}
              />
            </div>
            <div className="w-full space-y-1.5">
              <Label htmlFor="verification-code">Verification code</Label>
              <Input
                id="verification-code"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                className="text-center font-mono text-lg tracking-widest"
                maxLength={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSetupOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleVerify}>Verify and enable</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
