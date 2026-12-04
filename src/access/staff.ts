export const STAFF_ROLES = ['reporter', 'editor', 'managing_editor', 'administrator'] as const

export type StaffRole = (typeof STAFF_ROLES)[number]

export type StaffIdentity = {
  id: string | number
  role: StaffRole
  collection: 'users'
}

const roleRank: Record<StaffRole, number> = {
  reporter: 0,
  editor: 1,
  managing_editor: 2,
  administrator: 3,
}

export function isStaffRole(value: unknown): value is StaffRole {
  return typeof value === 'string' && STAFF_ROLES.includes(value as StaffRole)
}

export function getStaffIdentity(user: unknown): StaffIdentity | null {
  if (typeof user !== 'object' || user === null) return null

  const candidate = user as Record<string, unknown>
  if (candidate.collection !== 'users' || !isStaffRole(candidate.role)) return null
  if (typeof candidate.id !== 'string' && typeof candidate.id !== 'number') return null

  return {
    id: candidate.id,
    role: candidate.role,
    collection: 'users',
  }
}

export function hasMinimumRole(role: StaffRole | null | undefined, minimum: StaffRole): boolean {
  return role !== null && role !== undefined && roleRank[role] >= roleRank[minimum]
}

export function canManageStaff(role: StaffRole | null | undefined): boolean {
  return hasMinimumRole(role, 'managing_editor')
}

export function canPublish(role: StaffRole | null | undefined): boolean {
  return hasMinimumRole(role, 'editor')
}
