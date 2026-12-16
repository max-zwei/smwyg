import { rename, writeFile } from 'node:fs/promises'
import { checkCopy } from '../apps/web/src/copy.ts'

const key = process.env.TOLGEE_API_KEY
if (!key) throw new Error('Run only in a trusted environment with a read-only Tolgee key')
async function download(language: string) {
  const url = new URL('https://app.tolgee.io/v2/projects/37298/export')
  url.search = new URLSearchParams({
    languages: language, format: 'JSON', filterState: 'REVIEWED', filterTag: 'portfolio-ui', zip: 'false',
  }).toString()
  const result = await fetch(url, {
    headers: { 'X-API-Key': key! }, redirect: 'error', signal: AbortSignal.timeout(20000),
  })
  if (!result.ok) {
    const error = await result.json().catch(() => null)
    if (error?.code === 'no_exported_result') {
      throw new Error(`Tolgee ${language}: review projects with tag portfolio-ui before exporting`)
    }
    throw new Error(`Tolgee ${language}: HTTP ${result.status}`)
  }
  return result.json()
}
const [en, de] = await Promise.all(['en', 'de'].map(download))
const snapshot = checkCopy({ source: 'reviewed', en, de }, 'published')
const path = 'apps/web/src/locales.json'
const temporary = `${path}.${process.pid}.tmp`
await writeFile(temporary, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' })
await rename(temporary, path)
