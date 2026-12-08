// Only the variables the app reads. The Sanity CLI loads them from .env files, and Vite replaces
// SANITY_APP_* references in the browser bundle.
declare const process: {
  env: {
    readonly SANITY_APP_ORGANIZATION_ID?: string
    readonly SANITY_APP_PROJECT_ID?: string
    readonly SANITY_APP_DATASET?: string
  }
}
