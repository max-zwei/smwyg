import { globSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { load } from 'cheerio'
import { HtmlValidate } from 'html-validate'

const root = process.argv[2]
if (root === 'apps/web/dist' && globSync('**/sample*.svg', { cwd: root }).length) {
  throw new Error('Pilot contains the local sample SVG; exclude fixture assets before deploying')
}
const files = globSync('**/*.html', { cwd: root })
if (!files.includes('index.html') || !files.some(f => f.startsWith('projects/'))) {
  throw new Error('Build must contain an index and project detail pages')
}
const validator = new HtmlValidate({ extends: ['html-validate:recommended'] })
for (const file of files) {
  const html = readFileSync(join(root, file), 'utf8')
  const report = await validator.validateString(html)
  if (!report.valid) throw new Error(`${file}: ${JSON.stringify(report.results[0].messages)}`)
  const $ = load(html)
  if (!$('meta[name=robots]').attr('content')?.includes('noindex')) throw new Error(`${file}: missing noindex`)
  for (const element of $('[href], [src]')) {
    const link = $(element).attr('href') ?? $(element).attr('src')
    const url = new URL(link, `https://local.invalid/${file}`)
    if (url.origin !== 'https://local.invalid') throw new Error(`${file}: not a local asset or route: ${link}`)
    const target = join(root, decodeURIComponent(url.pathname))
    const path = url.pathname.endsWith('/') ? join(target, 'index.html') : target
    if (!statSync(path, { throwIfNoEntry: false })?.isFile()) throw new Error(`${file}: broken link ${link}`)
  }
}
console.log(`Checked HTML, links and local assets on ${files.length} pages`)
