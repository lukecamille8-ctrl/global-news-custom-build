import type { Where } from 'payload'

export type ReaderIdentity = {
  id: number
  collection: 'readers'
}

export function getReaderIdentity(user: unknown): ReaderIdentity | null {
  if (typeof user !== 'object' || user === null) return null
  const candidate = user as Record<string, unknown>
  if (candidate.collection !== 'readers') return null
  if (typeof candidate.id !== 'number' || !Number.isSafeInteger(candidate.id) || candidate.id < 1) return null
  return { id: candidate.id, collection: 'readers' }
}

export function readerOwnRecordWhere(user: unknown): boolean | Where {
  const reader = getReaderIdentity(user)
  return reader ? { reader: { equals: reader.id } } : false
}

export function canCreateReaderRecord(user: unknown): boolean {
  return getReaderIdentity(user) !== null
}
