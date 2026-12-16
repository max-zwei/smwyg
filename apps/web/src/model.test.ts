import { expect, test } from 'vitest'
import fixture from './fixture.json'
import { projects } from './model'

const [sample] = fixture

test('changing a title keeps identity, categories and path stable', () => {
  const [before] = projects(fixture, 'fixture')
  const title = { en: 'New', de: 'Neu' }
  expect(projects([{ ...sample, title }], 'fixture')).toEqual([{ ...before, title }])
})

test('published builds reject empty results and local assets', () => {
  expect(() => projects([], 'published')).toThrow(/publish/i)
  expect(() => projects(fixture, 'published')).toThrow(/image/)
})

test('reject ambiguous slugs', () => {
  expect(() => projects([sample, { ...sample, _id: 'second' }], 'fixture')).toThrow(/slug/)
})

test.each([
  ['categories', { categories: [null] }],
  ['categories', { categories: [{ ...sample.categories[0], weak: true }] }],
  ['image.alt', { image: { ...sample.image, alt: { en: ' ' } } }],
  ['sections', { sections: [{ _type: 'unknown' }] }],
  ['slug', { slug: '../unsafe' }],
  ['_id', { _id: 'drafts.secret' }],
] as const)('identify the invalid field %s', (field, invalid) => {
  expect(() => projects([{ ...sample, ...invalid }], 'fixture')).toThrow(field)
})
