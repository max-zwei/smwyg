import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { types } from './schema'

export default defineConfig({
  name: 'portfolio',
  title: 'zwei.berlin',
  projectId: '9d8q1wf6',
  dataset: 'production',
  plugins: [structureTool()],
  schema: { types },
})
