# Tours

Content and tooling for patient guides to clinical procedures: tours that walk patients through what happens before, on the day of, and after a procedure, written at different cognitive levels and translated into several languages.

The content lives in the Sanity project `zoi8jqly`, dataset `production`.

## What's here

| Folder | What it is |
| --- | --- |
| [`studio/`](studio) | The Sanity Studio where editors write tours, procedures, rooms, stories, room objects and animations, in English, Spanish and French. |
| [`tms/`](tms) | A Sanity App SDK app in the Sanity Dashboard. It lets you choose tours, pick which of their documents to translate into each language, and exports XLIFF files for a translation management system. |
| [`docs/`](docs) | Guides for working on the project. |

## Documentation

- [Building with the Sanity App SDK](docs/app-sdk-guide.md) explains the App SDK through the `tms/` app: fetching and filtering documents, previews and hover cards, checkboxes with "select all", and the XLIFF export. It also has time estimates, and shows how the app could run as a tool inside the Studio instead.

## Getting started

You need Node.js 22.12 or later, and a Sanity account with access to the project.

Each folder is its own npm project with its own environment file. Copy the example file and fill in the values first:

```sh
cd studio
cp .env.example .env.local   # SANITY_STUDIO_PROJECT_ID, SANITY_STUDIO_DATASET
npm install
npm run dev                  # http://localhost:3333
```

```sh
cd tms
cp .env.example .env.local   # SANITY_APP_ORGANIZATION_ID, SANITY_APP_PROJECT_ID, SANITY_APP_DATASET
npm install
npm run dev                  # opens the app in the Sanity Dashboard at http://localhost:3334
```

`.env.local` files are ignored by git.

## Common commands

| Command | Studio | App |
| --- | --- | --- |
| `npm run dev` | Runs the Studio locally | Runs the app in the Dashboard locally |
| `npm run build` | Builds the Studio | Builds the app |
| `npm run deploy` | Deploys the Studio | Deploys the app to the Dashboard |
| `npm test` | | Runs the selection, XLIFF and export tests |
| `npm run typegen` | | Regenerates query and projection types |

After changing the schema in `studio/`, run `npx sanity schema extract --path ../tms/schema.production.json` in `studio/`, then `npm run typegen` in `tms/`, so the app's types stay in step.
