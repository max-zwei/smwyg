import { defineCliConfig } from 'sanity/cli'

export default defineCliConfig({
  api: { projectId: '9d8q1wf6', dataset: 'production' },
  deployment: { autoUpdates: false },
})
