import { z } from 'zod'

// The only control in the pilot accepts no interpolation arguments.
const labels = z.strictObject({ projects: z.string().trim().min(1).regex(/^[^{}]+$/) })

export function checkCopy(data: unknown, source: 'published' | 'fixture') {
  return z.strictObject({
    source: source === 'published' ? z.literal('reviewed') : z.enum(['fixture', 'reviewed']),
    en: labels,
    de: labels,
  }).parse(data)
}
