import { z } from 'zod'

const text = z.string().trim().min(1, 'Enter text')
const localized = z.object({ en: text, de: text.optional() })
const id = text.regex(/^(?!drafts\.|versions\.)[\w.-]+$/, 'Use a published document')
const asset = z.string().regex(
  /^https:\/\/cdn\.sanity\.io\/images\/9d8q1wf6\/production\/[\w-]+\.(jpg|jpeg|png|webp|avif)$/,
  'Select a published raster image from this dataset',
)

export function projects(data: unknown, source: 'fixture' | 'published') {
  const image = z.object({
    url: source === 'fixture' ? z.literal('fixture') : asset,
    alt: localized,
    caption: localized.nullish(),
  })
  const project = z.object({
    _id: id,
    slug: text.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase words separated by hyphens'),
    title: localized,
    image,
    categories: z.array(z.object({ _id: id, title: localized, weak: z.literal(false).optional() }))
      .min(1, 'Select a published category'),
    sections: z.array(z.discriminatedUnion('_type', [
      z.object({ _type: z.literal('story'), text: localized }),
      z.object({ _type: z.literal('figure'), image }),
    ])).min(1, 'Add a section'),
  })
  const result = z.array(project).min(1, 'Publish at least one project before building').safeParse(data)
  if (!result.success) {
    throw new Error(result.error.issues.map(i => `${['projects', ...i.path].join('.')}: ${i.message}`).join('\n'))
  }
  const slugs = new Set<string>()
  for (const { slug, _id } of result.data) {
    if (slugs.has(slug)) throw new Error(`${_id}.slug: choose a unique slug instead of ${slug}`)
    slugs.add(slug)
  }
  return result.data
}

export type Project = ReturnType<typeof projects>[number]
