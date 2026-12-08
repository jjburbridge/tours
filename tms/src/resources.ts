import type {DocumentResource} from '@sanity/sdk-react'

// Each variable is read by its full name so Vite can replace it in the browser bundle
const projectId = process.env.SANITY_APP_PROJECT_ID
const dataset = process.env.SANITY_APP_DATASET

if (!projectId || !dataset) {
  const message =
    'Set SANITY_APP_PROJECT_ID and SANITY_APP_DATASET. Copy .env.example to .env.local and fill it in.'
  // The CLI replaces errors thrown while loading its config with a generic message
  console.error(message)
  throw new Error(message)
}

export const resources = {
  production: {projectId, dataset},
} as const satisfies Record<string, DocumentResource>
