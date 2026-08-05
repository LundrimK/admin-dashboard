interface IllustrationProps {
  className?: string
}

function BoxIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className}>
      <path d="M12 24l20-10 20 10-20 10-20-10z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.5" />
      <path d="M12 24v18l20 10 20-10V24" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.35" />
      <path d="M32 34v18" stroke="currentColor" strokeWidth="2" opacity="0.35" />
    </svg>
  )
}

function GhostIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className}>
      <path
        d="M20 46V28a12 12 0 0124 0v18l-4-4-4 4-4-4-4 4-4-4-4 4z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        opacity="0.45"
      />
      <circle cx="27" cy="27" r="1.6" fill="currentColor" opacity="0.6" />
      <circle cx="37" cy="27" r="1.6" fill="currentColor" opacity="0.6" />
    </svg>
  )
}

function TelescopeIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className}>
      <path d="M14 38l28-14 4 8-28 14z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.45" />
      <circle cx="16" cy="39" r="4" stroke="currentColor" strokeWidth="2" opacity="0.5" />
      <path d="M40 30l8-4" stroke="currentColor" strokeWidth="2" opacity="0.35" />
      <path d="M18 46l-4 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
    </svg>
  )
}

function CoffeeIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className}>
      <path d="M18 26h22v14a11 11 0 01-11 11h0a11 11 0 01-11-11V26z" stroke="currentColor" strokeWidth="2" opacity="0.45" />
      <path d="M40 30h4a5 5 0 010 10h-4" stroke="currentColor" strokeWidth="2" opacity="0.4" />
      <path d="M24 20c0-2 2-2 2-4s-2-2-2-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
      <path d="M32 20c0-2 2-2 2-4s-2-2-2-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.3" />
    </svg>
  )
}

function PlantIllustration({ className }: IllustrationProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className}>
      <path d="M22 46h20l-3 12H25l-3-12z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.45" />
      <path d="M32 46V30" stroke="currentColor" strokeWidth="2" opacity="0.4" />
      <path d="M32 34c-6 0-10-4-10-10 6 0 10 4 10 10z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.4" />
      <path d="M32 30c6 0 10-5 10-11-6 0-10 5-10 11z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" opacity="0.4" />
    </svg>
  )
}

export type IllustrationName = "box" | "ghost" | "telescope" | "coffee" | "plant"

const ILLUSTRATIONS: Record<IllustrationName, (props: IllustrationProps) => React.JSX.Element> = {
  box: BoxIllustration,
  ghost: GhostIllustration,
  telescope: TelescopeIllustration,
  coffee: CoffeeIllustration,
  plant: PlantIllustration,
}

export function EmptyStateIllustration({ name, className }: { name: IllustrationName; className?: string }) {
  const Component = ILLUSTRATIONS[name]
  return <Component className={className} />
}
