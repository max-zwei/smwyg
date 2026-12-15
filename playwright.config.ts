import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: 'CONTENT_SOURCE=fixture ASTRO_TELEMETRY_DISABLED=1 npm exec -w web -- astro preview --host 127.0.0.1 --port 4173',
    url: 'http://127.0.0.1:4173',
  },
})
