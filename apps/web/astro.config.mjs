import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'

const source = process.env.CONTENT_SOURCE
if (!['published', 'fixture'].includes(source)) throw new Error('Use a root build or dev command')
const local = source === 'fixture'
const site = local ? 'http://localhost:4321' : process.env.PILOT_ORIGIN
if (!local && (!site || !/^https:\/\/[a-z0-9.-]+\.workers\.dev$/.test(site))) {
  throw new Error('Set PILOT_ORIGIN to the approved HTTPS workers.dev origin (no trailing slash)')
}

export default defineConfig({
  site,
  output: 'static',
  outDir: local ? './dist-fixture' : './dist',
  vite: { define: { 'process.env.CONTENT_SOURCE': JSON.stringify(source) } },
  integrations: [react(), sitemap()],
  image: { remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: '/images/9d8q1wf6/production/**' }] },
  devToolbar: { enabled: false },
})
