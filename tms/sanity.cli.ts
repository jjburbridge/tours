import {defineApplication, defineCliConfig} from 'sanity/cli'
import {resources} from './src/resources'

const organizationId = process.env.SANITY_APP_ORGANIZATION_ID

if (!organizationId) {
  const message = 'Set SANITY_APP_ORGANIZATION_ID. Copy .env.example to .env.local and fill it in.'
  // The CLI replaces errors thrown while loading its config with a generic message
  console.error(message)
  throw new Error(message)
}

export default defineCliConfig({
  app: defineApplication({
    title: 'tours',
    name: 'tms',
    slug: 'tms',
    organizationId,
    entry: './src/App.tsx',
  }),
  typegen: {
    resources: [
      {
        ...resources.production,
        schema: './schema.production.json',
        generates: './src/sanity.types.production.ts',
      },
    ],
  },
})
