interface JwtPayload {
  nameid?: string
  email?: string
  unique_name?: string
  role?: string | string[]
  tenantId?: string
  exp?: number
  [key: string]: unknown
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split(".")[1]
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    )
    return decoded
  } catch {
    return null
  }
}

export function extractUserFromJwt(token: string) {
  const payload = decodeJwt(token)
  if (!payload) return null

  // .NET JWT claims can use long URI format or short names
  const id =
    (payload.nameid as string) ||
    (payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"] as string) ||
    ""

  const email =
    (payload.email as string) ||
    (payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] as string) ||
    ""

  const name =
    (payload.unique_name as string) ||
    (payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] as string) ||
    ""

  const roleClaim =
    (payload.role as string | string[]) ||
    (payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] as string | string[]) ||
    ""

  const role = Array.isArray(roleClaim) ? roleClaim[0] : roleClaim

  return { id, email, name, role }
}