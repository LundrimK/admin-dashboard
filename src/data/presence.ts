export interface SimulatedTeammate {
  id: string
  name: string
  avatarSeed: string
}

/**
 * A small fixed cast of simulated teammates who "wander" between pages to
 * make the dashboard feel like a live, multiplayer workspace. Names are
 * distinct from the logged-in user (Alex Morgan) and from mock data seeds
 * used elsewhere, so they read as consistent recurring characters.
 */
export const SIMULATED_TEAMMATES: SimulatedTeammate[] = [
  { id: "TEAM-1", name: "Priya Shah", avatarSeed: "PriyaShahTeam" },
  { id: "TEAM-2", name: "Marcus Reed", avatarSeed: "MarcusReedTeam" },
  { id: "TEAM-3", name: "Sofia Chen", avatarSeed: "SofiaChenTeam" },
  { id: "TEAM-4", name: "Diego Alvarez", avatarSeed: "DiegoAlvarezTeam" },
]

/** Routes teammates are allowed to "visit" during simulation. */
export const PRESENCE_ROUTES = [
  "/",
  "/users",
  "/customers",
  "/products",
  "/orders",
  "/invoices",
  "/analytics",
  "/finance",
  "/tickets",
  "/automations",
] as const
