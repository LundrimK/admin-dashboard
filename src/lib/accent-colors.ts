export type AccentColorId = "indigo" | "blue" | "emerald" | "amber" | "rose" | "violet" | "teal"

interface AccentColorVariant {
  primary: string
  primaryHover: string
  ring: string
  sidebarActive: string
  chart1: string
}

export interface AccentColorDef {
  id: AccentColorId
  label: string
  swatch: string
  light: AccentColorVariant
  dark: AccentColorVariant
}

// Each entry mirrors the structure of the default indigo values already
// baked into index.css, just with the hue/saturation shifted. Values are
// raw "H S% L%" triples (no hsl() wrapper) since that's how the CSS
// variables are consumed via var(--primary) inside hsl(var(--primary)).
export const ACCENT_COLORS: AccentColorDef[] = [
  {
    id: "indigo",
    label: "Indigo",
    swatch: "hsl(239 84% 67%)",
    light: { primary: "239 84% 67%", primaryHover: "239 75% 60%", ring: "239 84% 67%", sidebarActive: "239 84% 67%", chart1: "239 84% 67%" },
    dark: { primary: "239 84% 67%", primaryHover: "239 90% 74%", ring: "239 84% 67%", sidebarActive: "239 84% 67%", chart1: "239 84% 67%" },
  },
  {
    id: "blue",
    label: "Blue",
    swatch: "hsl(217 91% 60%)",
    light: { primary: "217 91% 60%", primaryHover: "217 82% 53%", ring: "217 91% 60%", sidebarActive: "217 91% 60%", chart1: "217 91% 60%" },
    dark: { primary: "217 91% 60%", primaryHover: "217 95% 68%", ring: "217 91% 60%", sidebarActive: "217 91% 60%", chart1: "217 91% 60%" },
  },
  {
    id: "emerald",
    label: "Emerald",
    swatch: "hsl(158 64% 40%)",
    light: { primary: "158 64% 40%", primaryHover: "158 70% 34%", ring: "158 64% 40%", sidebarActive: "158 64% 40%", chart1: "158 64% 40%" },
    dark: { primary: "158 64% 45%", primaryHover: "158 70% 52%", ring: "158 64% 45%", sidebarActive: "158 64% 45%", chart1: "158 64% 45%" },
  },
  {
    id: "amber",
    label: "Amber",
    swatch: "hsl(38 92% 50%)",
    light: { primary: "38 92% 50%", primaryHover: "38 92% 43%", ring: "38 92% 50%", sidebarActive: "38 92% 50%", chart1: "38 92% 50%" },
    dark: { primary: "38 92% 55%", primaryHover: "38 92% 63%", ring: "38 92% 55%", sidebarActive: "38 92% 55%", chart1: "38 92% 55%" },
  },
  {
    id: "rose",
    label: "Rose",
    swatch: "hsl(347 77% 50%)",
    light: { primary: "347 77% 50%", primaryHover: "347 77% 43%", ring: "347 77% 50%", sidebarActive: "347 77% 50%", chart1: "347 77% 50%" },
    dark: { primary: "347 77% 56%", primaryHover: "347 82% 64%", ring: "347 77% 56%", sidebarActive: "347 77% 56%", chart1: "347 77% 56%" },
  },
  {
    id: "violet",
    label: "Violet",
    swatch: "hsl(270 65% 60%)",
    light: { primary: "270 65% 60%", primaryHover: "270 65% 53%", ring: "270 65% 60%", sidebarActive: "270 65% 60%", chart1: "270 65% 60%" },
    dark: { primary: "270 65% 65%", primaryHover: "270 70% 73%", ring: "270 65% 65%", sidebarActive: "270 65% 65%", chart1: "270 65% 65%" },
  },
  {
    id: "teal",
    label: "Teal",
    swatch: "hsl(173 80% 36%)",
    light: { primary: "173 80% 36%", primaryHover: "173 80% 30%", ring: "173 80% 36%", sidebarActive: "173 80% 36%", chart1: "173 80% 36%" },
    dark: { primary: "173 70% 45%", primaryHover: "173 75% 53%", ring: "173 70% 45%", sidebarActive: "173 70% 45%", chart1: "173 70% 45%" },
  },
]

export const ACCENT_COLOR_MAP: Record<AccentColorId, AccentColorDef> = ACCENT_COLORS.reduce(
  (map, c) => ({ ...map, [c.id]: c }),
  {} as Record<AccentColorId, AccentColorDef>
)

export const DEFAULT_ACCENT_COLOR: AccentColorId = "indigo"

/** Applies the given accent color's CSS variables to the document root for the given mode. */
export function applyAccentColor(id: AccentColorId, isDark: boolean) {
  const def = ACCENT_COLOR_MAP[id] ?? ACCENT_COLOR_MAP[DEFAULT_ACCENT_COLOR]
  const variant = isDark ? def.dark : def.light
  const root = document.documentElement.style
  root.setProperty("--primary", variant.primary)
  root.setProperty("--primary-hover", variant.primaryHover)
  root.setProperty("--ring", variant.ring)
  root.setProperty("--sidebar-active", variant.sidebarActive)
  root.setProperty("--chart-1", variant.chart1)
}
