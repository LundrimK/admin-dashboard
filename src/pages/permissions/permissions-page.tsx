import { useMemo } from "react"
import { KeyRound } from "lucide-react"

import { PageHeader } from "@/components/common/page-header"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { usePermissions } from "@/hooks/use-permissions"
import { useRoles } from "@/hooks/use-roles"

export default function PermissionsPage() {
  const { permissions, isLoading: permLoading } = usePermissions()
  const { roles, isLoading: rolesLoading } = useRoles()

  const groups = useMemo(
    () => Array.from(new Set(permissions.map((p) => p.group))),
    [permissions]
  )

  if (permLoading || rolesLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        Loading permissions...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Permissions"
        description="Fine-grained access controls available across your organization."
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {groups.map((group) => (
          <Card key={group}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                  <KeyRound className="h-4 w-4 text-primary" />
                </div>
                <CardTitle>{group}</CardTitle>
              </div>
              <CardDescription>
                {permissions.filter((p) => p.group === group).length} permissions in this group
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {permissions
                .filter((p) => p.group === group)
                .map((perm) => {
                  const rolesWithPerm = roles.filter((r) =>
                    r.permissions.includes(perm.key)
                  )
                  return (
                    <div key={perm.id} className="rounded-md border border-border p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground">{perm.label}</p>
                        <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          {perm.key}
                        </code>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{perm.description}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {rolesWithPerm.map((r) => (
                          <Badge key={r.id} variant="outline">
                            {r.name}
                          </Badge>
                        ))}
                        {rolesWithPerm.length === 0 && (
                          <span className="text-xs text-muted-foreground">No roles assigned</span>
                        )}
                      </div>
                    </div>
                  )
                })}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}