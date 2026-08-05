import { Lock, Trophy } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ACHIEVEMENTS } from "@/lib/achievements"
import { useAchievementStore } from "@/store"
import { cn } from "@/lib/utils"

export function AchievementsPanel() {
  const { unlocked, totalPoints } = useAchievementStore()
  const points = totalPoints()
  const percent = (unlocked.length / ACHIEVEMENTS.length) * 100

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-primary" />
              Achievements
            </CardTitle>
            <CardDescription>
              {unlocked.length} of {ACHIEVEMENTS.length} unlocked &middot; {points} points
            </CardDescription>
          </div>
        </div>
        <Progress value={percent} className="mt-2" />
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {ACHIEVEMENTS.map((achievement) => {
            const isUnlocked = unlocked.includes(achievement.id)
            const Icon = achievement.icon
            return (
              <div
                key={achievement.id}
                className={cn(
                  "flex items-start gap-3 rounded-md border border-border p-3 transition-opacity",
                  !isUnlocked && "opacity-50"
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
                    isUnlocked ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                  )}
                >
                  {isUnlocked ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{achievement.title}</p>
                  <p className="text-xs text-muted-foreground">{achievement.description}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-primary">+{achievement.points} pts</p>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
