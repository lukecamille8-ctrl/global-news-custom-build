import { describe, expect, it } from 'vitest'
import { canCreateReaderRecord, getReaderIdentity, readerOwnRecordWhere } from './readers'

describe('reader identity boundaries', () => {
  it('accepts reader accounts and does not confuse newsroom staff with readers', () => {
    expect(getReaderIdentity({ id: 21, collection: 'readers' })).toEqual({ id: 21, collection: 'readers' })
    expect(getReaderIdentity({ id: 21, collection: 'users', role: 'administrator' })).toBeNull()
    expect(getReaderIdentity(null)).toBeNull()
  })

  it('limits reader-owned data to the authenticated reader', () => {
    expect(readerOwnRecordWhere({ id: 21, collection: 'readers' })).toEqual({
      reader: { equals: 21 },
    })
    expect(readerOwnRecordWhere({ id: 21, collection: 'users' })).toBe(false)
    expect(canCreateReaderRecord({ id: 21, collection: 'users' })).toBe(false)
    expect(canCreateReaderRecord({ id: 21, collection: 'readers' })).toBe(true)
  })
})
