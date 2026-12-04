import { describe, expect, it } from 'vitest'
import {
  articleCreateAccess,
  articleDeleteAccess,
  articleReadAccess,
  articleUpdateAccess,
  canEditCorrectionHistory,
  hasValidCorrectionAppend,
  publicArticleWhere,
} from './articles'
import { canManageStaff, canPublish, hasMinimumRole, STAFF_ROLES } from './staff'

const staff = (role: string, id = 1) => ({ id, collection: 'users', role })

describe('staff role authorization', () => {
  it('orders newsroom roles from reporter through administrator', () => {
    expect(STAFF_ROLES).toEqual(['reporter', 'editor', 'managing_editor', 'administrator'])
    expect(hasMinimumRole('reporter', 'editor')).toBe(false)
    expect(hasMinimumRole('editor', 'editor')).toBe(true)
    expect(hasMinimumRole('managing_editor', 'editor')).toBe(true)
    expect(hasMinimumRole('administrator', 'managing_editor')).toBe(true)
  })

  it('limits publishing, correction history, and staff management to the right roles', () => {
    expect(articleCreateAccess(null)).toBe(false)
    expect(articleCreateAccess(staff('reporter'))).toBe(true)
    expect(articleDeleteAccess()).toBe(false)
    expect(canPublish('reporter')).toBe(false)
    expect(canEditCorrectionHistory('reporter')).toBe(false)
    expect(canPublish('editor')).toBe(true)
    expect(canEditCorrectionHistory('editor')).toBe(true)
    expect(canManageStaff('editor')).toBe(false)
    expect(canManageStaff('managing_editor')).toBe(true)
  })

  it('allows anonymous reads only for published non-archived articles', () => {
    expect(articleReadAccess(null)).toEqual(publicArticleWhere())
  })

  it('limits reporters to their own drafts plus published articles', () => {
    expect(articleReadAccess(staff('reporter', 12))).toEqual({
      or: [publicArticleWhere(), { createdBy: { equals: 12 } }],
    })
    expect(articleUpdateAccess(staff('reporter', 12))).toEqual({
      and: [
        { createdBy: { equals: 12 } },
        { _status: { equals: 'draft' } },
        { editorialStatus: { not_equals: 'archived' } },
      ],
    })
  })

  it('allows editors and above to edit all articles but does not permit deletion', () => {
    expect(articleReadAccess(staff('editor'))).toBe(true)
    expect(articleUpdateAccess(staff('editor'))).toBe(true)
    expect(articleReadAccess(staff('managing_editor'))).toBe(true)
    expect(articleUpdateAccess(staff('administrator'))).toBe(true)
  })

  it('rejects unknown and non-staff identities', () => {
    expect(articleReadAccess(staff('reader'))).toEqual(publicArticleWhere())
    expect(articleUpdateAccess({ id: 1, collection: 'readers', role: 'administrator' })).toBe(false)
    expect(articleUpdateAccess(null)).toBe(false)
  })

  it('requires exactly one new correction and preserves every previous audit entry', () => {
    const previous = [{ id: 'existing', note: 'Fixed a spelling error', correctedAt: '2026-01-02T03:04:05.000Z', correctedBy: 7 }]
    const append = {
      note: 'Corrected the reported figure',
      correctedAt: '2026-02-02T03:04:05.000Z',
      correctedBy: { id: 8 },
    }

    expect(hasValidCorrectionAppend(previous, [...previous, append], 8)).toBe(true)
    expect(hasValidCorrectionAppend(previous, [append, { ...previous[0] }], 8)).toBe(false)
    expect(hasValidCorrectionAppend(previous, [...previous, { ...append, correctedBy: 9 }], 8)).toBe(false)
    expect(hasValidCorrectionAppend(previous, [...previous, { ...append, note: ' ' }], 8)).toBe(false)
    expect(hasValidCorrectionAppend(previous, [...previous, append, append], 8)).toBe(false)
  })
})
