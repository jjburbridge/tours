// Only the variables the Studio reads. The Sanity CLI loads them from .env files, and the Studio
// build replaces SANITY_STUDIO_* references in the browser bundle.
declare const process: {
  env: {
    readonly SANITY_STUDIO_PROJECT_ID?: string
    readonly SANITY_STUDIO_DATASET?: string
  }
}
