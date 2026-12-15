import { expect, test } from 'vitest'
import { checkCopy } from './copy'
const snapshot = { source: 'fixture', en: { projects: 'Projects' }, de: { projects: 'Projekte' } }

test('requires a reviewed source for published output', () => {
  expect(() => checkCopy(snapshot, 'published')).toThrow(/reviewed/)
  expect(checkCopy({ ...snapshot, source: 'reviewed' }, 'published').de.projects).toBe('Projekte')
})

test.each([{}, { projects: '  ' }, { projects: 'Projekte {count}' }, { projects: 'OK', extra: 'No' }])(
  'reject invalid copy %o', de => {
    expect(() => checkCopy({ ...snapshot, de }, 'fixture')).toThrow(/de/)
  },
)
