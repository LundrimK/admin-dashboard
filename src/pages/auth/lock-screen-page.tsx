import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Loader2, Lock } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuthStore } from "@/store"
import { getInitials } from "@/lib/format"

export default function LockScreenPage() {
  const { user, unlock, logout } = useAuthStore()
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  if (!user) return null

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault()
    setIsLoading(true)
    await unlock(password)
    setIsLoading(false)
    navigate("/")
  }

  function handleLogout() {
    logout()
    navigate("/login")
  }

  return (
    <div className="space-y-6 text-center">
      <Avatar className="mx-auto h-16 w-16">
        <AvatarImage src={user.avatar} alt={user.name} />
        <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
      </Avatar>

      <div className="space-y-1">
        <h1 className="text-xl font-semibold tracking-tight">{user.name}</h1>
        <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
          <Lock className="h-3.5 w-3.5" />
          Your session is locked
        </p>
      </div>

      <form onSubmit={handleUnlock} className="space-y-4 text-left">
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
        </div>
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          Unlock
        </Button>
      </form>

      <button
        onClick={handleLogout}
        className="focus-ring rounded text-sm text-muted-foreground hover:text-foreground"
      >
        Not you? Sign out
      </button>
    </div>
  )
}
