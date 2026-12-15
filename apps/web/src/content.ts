import { createClient } from '@sanity/client'
import { projects } from './model'
import { checkCopy } from './copy'
import snapshot from './locales.json'

const image = `image{ "url": asset->url, alt, caption }`
const query = `*[_type == "project"] | order(_id asc) {
  _id, "slug": slug.current, title, ${image},
  categories[]{ "_id": @->._id, "title": @->title, "weak": coalesce(_weak, false) },
  sections[]{ _type, text, ${image} }
}`

async function load() {
  const source = process.env.CONTENT_SOURCE
  if (source !== 'published' && source !== 'fixture') throw new Error('Choose an explicit content source')
  const data = source === 'fixture'
    ? (await import('./fixture.json')).default
    : await createClient({
        projectId: '9d8q1wf6', dataset: 'production', apiVersion: '2025-02-19',
        useCdn: false, perspective: 'published',
      }).fetch<unknown>(query)
  return { records: projects(data, source), labels: checkCopy(snapshot, source) }
}

export const content = load()
export const locales = ['en', 'de'] as const
export type Locale = typeof locales[number]
export const home = (lang: Locale) => lang === 'en' ? '/' : '/de/'
