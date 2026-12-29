import { describe, expect, it } from 'vitest'
import { isSavedSession } from '~/utils/SessionUtils'

/** A made-up login answer (fake data only). */
const FAKE_SESSION = {
  employee: {
    id: 1,
    employeeCode: 'EMP-TEST',
    fullName: 'Test Person',
    fullNameEn: null,
    username: 'test.person',
    role: { id: 1, code: 'OWNER', name: 'ម្ចាស់', nameEn: 'Owner' },
    images: []
  },
  business: null,
  branches: [],
  currentBranch: null
}

describe('isSavedSession', () => {
  it('accepts a full login answer', () => {
    expect(isSavedSession(FAKE_SESSION)).toBe(true)
  })

  it('rejects nothing saved, text and empty objects', () => {
    expect(isSavedSession(null)).toBe(false)
    expect(isSavedSession('signed-in')).toBe(false)
    expect(isSavedSession({})).toBe(false)
  })

  it('accepts an employee without a role, so a refresh keeps them signed in', () => {
    const withoutRole = { ...FAKE_SESSION, employee: { ...FAKE_SESSION.employee, role: null } }
    expect(isSavedSession(withoutRole)).toBe(true)
  })

  it('rejects a missing or broken role', () => {
    const { role: _role, ...employeeWithoutRoleField } = FAKE_SESSION.employee
    expect(isSavedSession({ ...FAKE_SESSION, employee: employeeWithoutRoleField })).toBe(false)
    expect(isSavedSession({ ...FAKE_SESSION, employee: { ...FAKE_SESSION.employee, role: {} } })).toBe(false)
  })

  it('rejects a saved value without the branch list', () => {
    const { branches: _branches, ...withoutBranches } = FAKE_SESSION
    expect(isSavedSession(withoutBranches)).toBe(false)
  })
})
