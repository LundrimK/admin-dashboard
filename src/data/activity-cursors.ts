import type { RecordTouch, CommentableResourceType } from "@/types"
import { randInt, pick, randomDate, randomId, resetSeed } from "./mock-data"
import { users } from "./users"

const SEED_ACTIONS = [
  "updated the status",
  "edited the details",
  "reviewed this record",
  "added a note",
  "flagged this for follow-up",
]

/**
 * Deterministically generates a single plausible "last touched" event for
 * a given record, so activity cursors always show something meaningful
 * even before any real session activity has occurred on that record.
 * Seeded by resourceId so the same record always shows the same fallback
 * touch across reloads, rather than randomizing every render.
 */
export function getSeededTouch(resourceType: CommentableResourceType, resourceId: string): RecordTouch {
  // Derive a stable numeric seed from the resourceId so results are
  // consistent per-record without needing to store anything.
  const numericSeed = resourceId
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0)
  resetSeed(numericSeed)

  const actor = pick(users)

  return {
    id: randomId("TOUCH", numericSeed),
    resourceType,
    resourceId,
    actorId: actor.id,
    actorName: actor.name,
    actorAvatar: actor.avatar,
    action: pick(SEED_ACTIONS),
    timestamp: randomDate(randInt(1, 10), 0),
  }
}
