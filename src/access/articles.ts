import type { Where } from 'payload'
import type { StaffRole } from './staff'
import { canPublish, getStaffIdentity, hasMinimumRole } from './staff'

function relationID(value: unknown): string | number | undefined {
  if (typeof value === 'string' || typeof value === 'number') return value
  if (typeof value !== 'object' || value === null || !('id' in value)) return undefined
  const id = (value as { id?: unknown }).id
  return typeof id === 'string' || typeof id === 'number' ? id : undefined
}

function isUnchangedCorrection(previous: unknown, submitted: unknown): boolean {
  if (typeof previous !== 'object' || previous === null || typeof submitted !== 'object' || submitted === null) {
    return false
  }
  const oldEntry = previous as Record<string, unknown>
  const newEntry = submitted as Record<string, unknown>
  return (
    oldEntry.note === newEntry.note &&
    oldEntry.correctedAt === newEntry.correctedAt &&
    relationID(oldEntry.correctedBy) === relationID(newEntry.correctedBy)
  )
}

export function articleCreateAccess(user: unknown): boolean {
  return getStaffIdentity(user) !== null
}

export function publicArticleWhere(): Where {
  return {
    and: [
      { _status: { equals: 'published' } },
      { editorialStatus: { not_equals: 'archived' } },
    ],
  }
}

export function articleReadAccess(user: unknown): boolean | Where {
  const staff = getStaffIdentity(user)
  if (!staff) return publicArticleWhere()
  if (hasMinimumRole(staff.role, 'editor')) return true

  return {
    or: [
      publicArticleWhere(),
      { createdBy: { equals: staff.id } },
    ],
  }
}

export function articleUpdateAccess(user: unknown): boolean | Where {
  const staff = getStaffIdentity(user)
  if (!staff) return false
  if (canPublish(staff.role)) return true

  return {
    and: [
      { createdBy: { equals: staff.id } },
      { _status: { equals: 'draft' } },
      { editorialStatus: { not_equals: 'archived' } },
    ],
  }
}

export function articleDeleteAccess(): false {
  return false
}

export function hasValidCorrectionAppend(
  previous: unknown,
  submitted: unknown,
  staffID: string | number,
): boolean {
  const previousEntries: unknown[] = Array.isArray(previous) ? previous : []
  const submittedEntries: unknown[] = Array.isArray(submitted) ? submitted : []
  if (submittedEntries.length !== previousEntries.length + 1) return false
  if (!previousEntries.every((entry, index) => isUnchangedCorrection(entry, submittedEntries[index]))) return false

  const appended = submittedEntries[previousEntries.length]
  if (typeof appended !== 'object' || appended === null) return false
  const correction = appended as Record<string, unknown>
  return (
    typeof correction.note === 'string' &&
    correction.note.trim().length > 0 &&
    relationID(correction.correctedBy) === staffID
  )
}

export function canEditCorrectionHistory(role: StaffRole | null | undefined): boolean {
  return canPublish(role)
}
