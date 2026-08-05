import { useState } from "react"
import { toast } from "sonner"
import { CreditCard, Loader2 } from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useThemeStore } from "@/store"
import { AccentColorPicker } from "@/components/layout/accent-color-picker"

export default function SettingsPage() {
  const { theme, setTheme } = useThemeStore()
  const [isSaving, setIsSaving] = useState(false)

  const [notifPrefs, setNotifPrefs] = useState({
    emailOrders: true,
    emailTickets: true,
    emailMarketing: false,
    pushOrders: true,
    pushMessages: true,
    weeklyDigest: true,
  })

  function toggle(key: keyof typeof notifPrefs) {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  function handleSave(section: string) {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      toast.success(`${section} settings saved`)
    }, 600)
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your organization and account preferences." />

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        {/* General */}
        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Organization details</CardTitle>
              <CardDescription>Update your organization's basic information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="org-name">Organization name</Label>
                  <Input id="org-name" defaultValue="Northline, Inc." />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="org-url">Website</Label>
                  <Input id="org-url" defaultValue="https://northline.example.com" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org-desc">Description</Label>
                <Textarea id="org-desc" rows={3} defaultValue="A modern SaaS admin platform for growing businesses." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="org-timezone">Timezone</Label>
                  <Select defaultValue="utc">
                    <SelectTrigger id="org-timezone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="et">Eastern Time (ET)</SelectItem>
                      <SelectItem value="pt">Pacific Time (PT)</SelectItem>
                      <SelectItem value="cet">Central European Time (CET)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="org-currency">Currency</Label>
                  <Select defaultValue="usd">
                    <SelectTrigger id="org-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usd">USD ($)</SelectItem>
                      <SelectItem value="eur">EUR (&euro;)</SelectItem>
                      <SelectItem value="gbp">GBP (&pound;)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
            <CardFooter className="justify-end border-t border-border pt-5">
              <Button onClick={() => handleSave("General")} disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save changes
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Appearance */}
        <TabsContent value="appearance">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>Customize how the dashboard looks for you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="mb-2 block">Theme</Label>
                <div className="grid grid-cols-3 gap-3">
                  {(["light", "dark", "system"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setTheme(t)}
                      className={`focus-ring rounded-lg border-2 p-3 text-left transition-colors ${
                        theme === t ? "border-primary bg-primary/5" : "border-border hover:bg-surface-hover"
                      }`}
                    >
                      <div
                        className={`mb-2 h-12 w-full rounded-md border border-border ${
                          t === "dark" ? "bg-neutral-900" : t === "light" ? "bg-white" : "bg-gradient-to-br from-white to-neutral-900"
                        }`}
                      />
                      <span className="text-sm font-medium capitalize text-foreground">{t}</span>
                    </button>
                  ))}
                </div>
              </div>
              <Separator />
              <div>
                <Label className="mb-2 block">Accent color</Label>
                <AccentColorPicker />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Compact sidebar by default</p>
                  <p className="text-xs text-muted-foreground">Start with the sidebar collapsed on new sessions</p>
                </div>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Reduce animations</p>
                  <p className="text-xs text-muted-foreground">Minimize motion throughout the interface</p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification preferences</CardTitle>
              <CardDescription>Choose what you want to be notified about.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="mb-3 text-sm font-semibold text-foreground">Email notifications</p>
                <div className="space-y-3">
                  <NotifRow
                    label="New orders"
                    description="Get notified when a new order is placed"
                    checked={notifPrefs.emailOrders}
                    onCheckedChange={() => toggle("emailOrders")}
                  />
                  <NotifRow
                    label="Support tickets"
                    description="Get notified about new and updated tickets"
                    checked={notifPrefs.emailTickets}
                    onCheckedChange={() => toggle("emailTickets")}
                  />
                  <NotifRow
                    label="Product updates & marketing"
                    description="News about new features and promotions"
                    checked={notifPrefs.emailMarketing}
                    onCheckedChange={() => toggle("emailMarketing")}
                  />
                </div>
              </div>
              <Separator />
              <div>
                <p className="mb-3 text-sm font-semibold text-foreground">Push notifications</p>
                <div className="space-y-3">
                  <NotifRow
                    label="Orders"
                    description="Real-time alerts for order activity"
                    checked={notifPrefs.pushOrders}
                    onCheckedChange={() => toggle("pushOrders")}
                  />
                  <NotifRow
                    label="Messages"
                    description="Real-time alerts for new messages"
                    checked={notifPrefs.pushMessages}
                    onCheckedChange={() => toggle("pushMessages")}
                  />
                </div>
              </div>
              <Separator />
              <NotifRow
                label="Weekly digest"
                description="A summary of activity sent every Monday"
                checked={notifPrefs.weeklyDigest}
                onCheckedChange={() => toggle("weeklyDigest")}
              />
            </CardContent>
            <CardFooter className="justify-end border-t border-border pt-5">
              <Button onClick={() => handleSave("Notification")} disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save preferences
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* Billing */}
        <TabsContent value="billing">
          <div className="space-y-4">
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Current plan</CardTitle>
                  <CardDescription>You're on the Growth plan</CardDescription>
                </div>
                <Badge>Active</Badge>
              </CardHeader>
              <CardContent className="flex items-end justify-between">
                <div>
                  <p className="font-mono text-3xl font-semibold">$79<span className="text-base font-normal text-muted-foreground">/mo</span></p>
                  <p className="mt-1 text-sm text-muted-foreground">Renews on August 9, 2026</p>
                </div>
                <Button variant="outline">Change plan</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment method</CardTitle>
                <CardDescription>Manage your billing information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-12 items-center justify-center rounded-md bg-secondary">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">Visa ending in 4242</p>
                      <p className="text-xs text-muted-foreground">Expires 08/2028</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Update
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function NotifRow({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string
  description: string
  checked: boolean
  onCheckedChange: () => void
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
}
