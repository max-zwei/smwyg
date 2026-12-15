import { defineArrayMember, defineField, defineType } from 'sanity'

function localized(name: string, type: 'string' | 'text') {
  return defineType({
    name, type: 'object',
    fields: [
      defineField({ name: 'en', title: 'English', type,
        validation: r => r.required().regex(/\S/).error('Enter English text for the default language.') }),
      defineField({ name: 'de', title: 'Deutsch', type,
        validation: r => r.regex(/\S/).error('Enter text or clear the field for the English fallback.') }),
    ],
  })
}

const title = defineField({ name: 'title', type: 'label', validation: r => r.required() })
const image = defineField({
  name: 'image', type: 'image', options: { accept: 'image/jpeg,image/png,image/webp,image/avif' },
  description: 'Public-cleared images only. Even drafts have a public asset URL.',
  validation: r => r.required().assetRequired().error('Upload a public-cleared image.'),
  fields: [
    defineField({ name: 'alt', title: 'Alternative text', type: 'label',
      validation: r => r.required().error('Describe the image for non-visual readers.') }),
    defineField({ name: 'caption', type: 'label' }),
  ],
})

const category = defineType({
  name: 'category', type: 'document', fields: [title],
  preview: { select: { title: 'title.en' } },
})

const project = defineType({
  name: 'project', type: 'document',
  preview: { select: { title: 'title.en', subtitle: 'slug.current', media: 'image' } },
  fields: [
    title,
    defineField({
      name: 'slug', type: 'slug',
      description: 'Choose a unique, permanent URL. Do not regenerate it when editing a title.',
      validation: r => r.required().custom(async (slug, context) => {
        if (!slug?.current || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.current)) {
          return 'Use lowercase letters, numbers and single hyphens, e.g. first-project.'
        }
        const id = context.document?._id.replace(/^drafts\./, '')
        if (!id) return true
        const client = context.getClient({ apiVersion: '2025-02-19' }).withConfig({ perspective: 'published', useCdn: false })
        const original = await client.fetch<string | null>('*[_id == $id][0].slug.current', { id })
        return !original || original === slug.current || `Keep the published URL: ${original}`
      }),
    }),
    image,
    defineField({
      name: 'categories', type: 'array',
      description: 'Create a category here and publish it before publishing this project.',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'category' }], weak: false })],
      validation: r => r.required().min(1).unique().error('Select at least one published category; remove duplicates.'),
    }),
    defineField({
      name: 'sections', type: 'array',
      of: [
        defineArrayMember({ name: 'story', type: 'object', title: 'Story',
          fields: [defineField({ name: 'text', type: 'paragraph', validation: r => r.required() })],
          preview: { select: { title: 'text.en' } } }),
        defineArrayMember({ name: 'figure', type: 'object', title: 'Image with caption', fields: [image],
          preview: { select: { title: 'image.alt.en', media: 'image' } } }),
      ],
      validation: r => r.required().min(1).custom(items =>
        items?.every(item => item && typeof item === 'object' && '_type' in item &&
          (item._type === 'story' || item._type === 'figure')) || 'Use only Story or Image sections.'),
    }),
  ],
})

export const types = [localized('label', 'string'), localized('paragraph', 'text'), category, project]
