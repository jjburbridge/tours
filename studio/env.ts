// Each variable is read by its full name so the Studio build can replace it in the browser bundle
const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET

if (!projectId || !dataset) {
  const message =
    'Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET. Copy .env.example to .env.local and fill it in.'
  // The CLI replaces errors thrown while loading its config with a generic message
  console.error(message)
  throw new Error(message)
}

export const env = {projectId, dataset}
