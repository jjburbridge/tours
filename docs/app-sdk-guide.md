# Building with the Sanity App SDK

This guide explains the Sanity App SDK through the translation export app in [`tms/`](../tms). It walks through the five things the app does:

1. Fetch a list of documents.
2. Filter and search that list.
3. Show a preview of each document, and a richer card on hover.
4. Select documents with checkboxes, including "select all" options.
5. Trigger an export that turns the selection into files.

Every example is taken from the code in `tms/src/`, so you can open the file next to each section and see it running. File paths in this guide are relative to `tms/` unless they start with `studio/`.

## How long it takes

These estimates are for one developer who is comfortable with React and TypeScript but new to the App SDK. They assume the content schema already exists in a Studio, and that the developer can use this app as a reference. Someone who has built an App SDK app before can expect roughly half the time.

| Step                                                                       | Estimate                | What takes the time                                                                                                                        |
| -------------------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Setting up: scaffold, resources, TypeGen, `SanityApp`                      | 1 to 2 hours            | Extracting the schema and getting the first typed result                                                                                   |
| 1. Fetching documents with `useDocuments`, Suspense and "load more"        | 2 to 3 hours            | Getting Suspense boundaries and fallbacks right                                                                                            |
| 2. Filters and procedure search                                            | 3 to 4 hours            | Writing one GROQ filter with optional params, and testing it against real data                                                             |
| 3. Row preview with `useDocumentProjection`                                | 1 to 2 hours            | Little; projections are the simplest part                                                                                                  |
| 3. Hover card                                                              | 2 to 4 hours            | Working around Tooltip's ref handling and its hidden pre-rendering                                                                         |
| 3. Tour document tree projection                                           | 2 to 4 hours            | Flattening several levels of references in GROQ, and handling broken ones                                                                  |
| 4. Selection model, checkboxes and every level of "select all", with tests | 4 to 8 hours            | Partly-selected states, and documents shared between tours                                                                                 |
| 5. Export button with `useClient`, toasts, download and zip                | 2 to 3 hours            | Little; it's a standard async click handler                                                                                                |
| 5. XLIFF builder with tests                                                | 1 to 1.5 days           | Agreeing the format with the translation vendor, splitting Portable Text into units, XML escaping, and validating against the XLIFF schema |
| Testing in the Dashboard, polish and code review                           | 0.5 to 1 day            | Trying real tours end to end and fixing layout details                                                                                     |
| Deploying with `npm run deploy`                                            | Under 1 hour            | Plus any time for internal approval                                                                                                        |
| **Total**                                                                  | **4 to 6 working days** |                                                                                                                                            |

### What isn't built yet

This app only exports. A complete translation workflow usually needs these as well:

| Addition                                                                        | Estimate     | Notes                                                                                                                                                                  |
| ------------------------------------------------------------------------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Importing translated XLIFF back into Sanity                                     | 2 to 4 days  | Reading files, creating or updating the translated documents, and linking them to the original. The paths and revisions in the export are there to make this possible. |
| Sending files to the translation system through its API, instead of downloading | 3 to 5 days  | Depends heavily on the vendor's API and how it reports progress                                                                                                        |
| Tracking status: what was sent, when, and whether the source changed since      | 2 to 3 days  | Usually stored as Sanity documents, so editors can see it in the Studio too                                                                                            |
| Moving this app into the Studio as a tool                                       | 0.5 to 1 day | See [Running it as a Studio tool instead](#running-it-as-a-studio-tool-instead). Mostly moving files and removing app-only setup.                                      |

These are planning estimates, not commitments. The biggest unknown is the translation vendor: their XLIFF requirements and API can easily add or remove days.

## What the App SDK is

The App SDK (`@sanity/sdk-react`) is a set of React hooks for reading and writing content in a Sanity project from your own app. It is not a Studio: there is no schema-driven form, no desk structure and no plugins. You build the interface yourself, usually with [Sanity UI](https://www.sanity.io/ui), and the SDK handles authentication, caching, real-time updates and batching requests.

Apps run inside the Sanity Dashboard, both locally and once deployed. Users sign in through the Dashboard, so the app never handles tokens.

| Package             | Used for                                                              |
| ------------------- | --------------------------------------------------------------------- |
| `@sanity/sdk-react` | Hooks such as `useDocuments`, `useDocumentProjection` and `useClient` |
| `@sanity/ui`        | Layout and form components (`Card`, `Stack`, `Checkbox`, `Tooltip`)   |
| `groq`              | `defineQuery`, which marks queries for TypeGen                        |
| `fflate`            | Zipping several export files into one download                        |

## Setting up

### Declare the datasets once

The organization, project and dataset come from environment variables, so the same code can point at a different project or a staging dataset without edits. Copy `.env.example` to `.env.local` and fill it in:

```sh
SANITY_APP_ORGANIZATION_ID=odu4V93Dz
SANITY_APP_PROJECT_ID=zoi8jqly
SANITY_APP_DATASET=production
```

The Sanity CLI loads `.env`, `.env.local` and mode-specific files such as `.env.production` before every command, including `dev`, `build`, `deploy` and `typegen`. Variables starting with `SANITY_APP_` are also built into the browser bundle. `.env.local` is ignored by git, so each developer and each deploy environment keeps its own.

`src/resources.ts` reads them once and names every dataset the app reads. The same object is passed to `SanityApp` and spread into every hook, so the project and dataset are never repeated:

```ts
const projectId = process.env.SANITY_APP_PROJECT_ID;
const dataset = process.env.SANITY_APP_DATASET;

if (!projectId || !dataset) {
  throw new Error(
    "Set SANITY_APP_PROJECT_ID and SANITY_APP_DATASET. Copy .env.example to .env.local and fill it in.",
  );
}

export const resources = {
  production: { projectId, dataset },
} as const satisfies Record<string, DocumentResource>;
```

Some details:

- **Read each variable by its full name.** Vite replaces `process.env.SANITY_APP_PROJECT_ID` with its value at build time. A dynamic lookup such as `process.env[name]` isn't replaced, and would be undefined in the browser.
- **Types:** `src/env.d.ts` declares just these three variables, rather than adding Node's types to browser code.
- **TypeGen still works.** The IDs are typed as plain strings rather than literals, and the SDK then matches results against every dataset registered in the generated types. With one dataset, that's exact. If the app ever reads two datasets with different schemas, give each its own entry in `resources` so their types stay separate.
- `sanity.cli.ts` reads `SANITY_APP_ORGANIZATION_ID` for `defineApplication`, and spreads `resources.production` into the TypeGen config.
- **Missing variables:** both files print a clear message before failing, because the CLI otherwise only reports "CLI config cannot be loaded".

### Wrap the app in `SanityApp`

All SDK hooks must run inside `SanityApp` (`src/App.tsx`). The `fallback` shows while the user is signed in and the first data loads.

```tsx
<SanityUI>
  <SanityApp config={[resources.production]} fallback={<Loading />}>
    <TranslationDashboard />
  </SanityApp>
</SanityUI>
```

### Generate types

TypeGen reads the schema and every `defineQuery` and `defineProjection` call, then writes `src/sanity.types.production.ts`. After that, hooks return typed data without you passing type parameters.

- `schema.production.json` is extracted from the Studio with `npx sanity schema extract --path schema.production.json`.
- `sanity.cli.ts` points TypeGen at it under `typegen.resources`.
- Run `npm run typegen` after changing the schema, a query or a projection. `npm run dev` does not do it for you.

## Two ideas to understand first

### Document handles

Most SDK hooks work with **handles**, not documents. A handle is a small object that says which document you mean:

```ts
{documentId: 'seed-tour-001', documentType: 'tourDoc', projectId: 'zoi8jqly', dataset: 'production'}
```

The usual pattern is to fetch a list of handles, then give each handle to a child component that loads only the fields it displays. That keeps list queries cheap, and lets the SDK batch and cache the per-document requests.

### Suspense

Data hooks suspend while their first result loads. Every component that fetches data needs a `<Suspense>` boundary above it with a `fallback`. Keep one fetching hook per component, so each piece of the screen loads independently. Give fallbacks the same size as the real content, so the layout doesn't jump.

## 1. Fetching documents

`useDocuments` returns handles for every document that matches. It's in `src/components/TourList.tsx`.

```tsx
const { data, count, hasMore, loadMore, isPending } = useDocuments({
  ...resources.production,
  documentType: "tourDoc",
  perspective: "published",
  orderings: [{ field: "name", direction: "asc" }],
  batchSize: 30,
});
```

- `data` is an array of handles for the current batch.
- `count` is the total number of matches, not just the ones loaded.
- `hasMore` and `loadMore` give you infinite loading. The app shows a "Load more" button. Use `usePaginatedDocuments` instead if you want numbered pages.
- `isPending` is true while a new result is loading. The previous results stay on screen, so the app fades them rather than showing a spinner.
- `perspective: 'published'` reads only published content. Without it the SDK shows drafts where they exist, which is right for editing apps but wrong for sending text to translators.

Render each handle in its own Suspense boundary, keyed by `documentId`. Never key by array index: real-time updates reorder lists, and index keys attach the wrong state to the wrong row.

```tsx
{
  data.map((handle) => (
    <Suspense key={handle.documentId} fallback={<TourListItemFallback />}>
      <TourListItem
        handle={handle}
        chosen={chosenTourIds.includes(handle.documentId)}
        onToggle={onToggle}
      />
    </Suspense>
  ));
}
```

## 2. Filtering documents

`useDocuments` takes a GROQ `filter` and `params`. The filter lives in `src/queries.ts`:

```ts
export const TOUR_FILTER = `
  language == $sourceLanguage
  && ($tourType == "" || tourType == $tourType)
  && ($cognitiveLevel == "" || cognitiveLevel == $cognitiveLevel)
  && ($procedure == "" || procedure[0]->name match $procedure)
`;
```

The filter is written once and never changes. Only the params change as the user picks options:

```tsx
const procedure = filters.procedure.trim();

useDocuments({
  ...resources.production,
  documentType: "tourDoc",
  filter: TOUR_FILTER,
  params: {
    sourceLanguage: "en",
    tourType: filters.tourType,
    cognitiveLevel: filters.cognitiveLevel,
    procedure: procedure ? `${procedure}*` : "",
  },
});
```

Some details worth copying:

- **Optional filters:** `($tourType == "" || tourType == $tourType)` turns a filter off when its param is an empty string. One filter string then covers every combination, so you never build GROQ by joining strings.
- **Never interpolate user input into GROQ.** Pass it as a param. That's what keeps the search box safe.
- **Prefix search:** GROQ's `match` compares whole words. Adding `*` to the term makes "knee" find "Knee replacement" while the user is still typing.
- **Searching through a reference:** `procedure[0]->name` follows the reference to the procedure, so the user can search tours by the name of the procedure they point to.
- **Translated copies:** translations of a tour are separate documents that point at the same procedure. `language == $sourceLanguage` keeps the list to the English originals.
- **Free-text search:** `useDocuments` also has a `search` option for general text search across a document. The app uses a filter instead because it searches one specific referenced field.

### Filter options come from the content

The Type and Cognitive level dropdowns list the values that English tours actually use, with a count for each, rather than a hard-coded list. A new value in the schema then shows up as soon as a tour uses it, and options that no tour uses never appear. One query collects every value:

```ts
export const TOUR_FILTER_VALUES_QUERY = defineQuery(`{
  "tourTypes": *[_type == "tourDoc" && language == $sourceLanguage].tourType,
  "cognitiveLevels": *[_type == "tourDoc" && language == $sourceLanguage].cognitiveLevel
}`);
```

`useQuery` is the right hook here. The result is a summary across many documents, not fields of one document, so there's no handle to project from.

```tsx
const {data} = useQuery({
  ...resources.production,
  perspective: 'published',
  query: TOUR_FILTER_VALUES_QUERY,
  params: {sourceLanguage: 'en'},
})

<FilterSelect label="Type" options={facetOptions(data.tourTypes)} ... />
```

`facetOptions` in `src/facets.ts` is a plain, tested function. It counts each distinct value, skips empty ones (tours where the field hasn't been filled in yet), and sorts the options by label. `formatValue` turns the stored value into a label, so `dayOfProcedure` reads "Day of procedure". The same function labels the badges in the list and hover card. The dropdowns sit in their own Suspense boundary, so the search box works straight away while the options load.

The filter controls are plain Sanity UI `Select` and `TextInput` components (`src/components/TourFilters.tsx`) that update a `filters` object in state. The dashboard passes the list a deferred copy:

```tsx
const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
const deferredFilters = useDeferredValue(filters)

<TourList filters={deferredFilters} ... />
```

`useDeferredValue` keeps typing responsive. React updates the input immediately and refetches the list in the background, rather than suspending the whole panel on every keystroke.

### Adding another filter

Every dropdown filter is made of the same parts, in four files. This walk-through adds a **Room** filter that shows only tours visiting a chosen room, such as "Radiology reception". Rooms already exist in the content, so it needs no schema change.

| Step | File                             | What you add                                                                      |
| ---- | -------------------------------- | --------------------------------------------------------------------------------- |
| 1    | `src/components/TourFilters.tsx` | The new key in `Filters` and `EMPTY_FILTERS`                                      |
| 2    | `src/queries.ts`                 | A condition in `TOUR_FILTER`, and the option values in `TOUR_FILTER_VALUES_QUERY` |
| 3    | `src/components/TourList.tsx`    | The new param                                                                     |
| 4    | `src/components/TourFilters.tsx` | The dropdown, and its disabled placeholder                                        |

Then run `npm run typegen`, so the new part of the query is typed.

#### 1. Add the filter to the state

```ts
export interface Filters {
  tourType: string;
  cognitiveLevel: string;
  room: string;
  procedure: string;
}

export const EMPTY_FILTERS: Filters = {
  tourType: "",
  cognitiveLevel: "",
  room: "",
  procedure: "",
};
```

An empty string means "All". Use it rather than `undefined`, because every param named in the filter must be sent to the query, even when the filter is off.

#### 2. Add the condition and collect the options

Add one line to `TOUR_FILTER`, following the same "off when empty" pattern as the others:

```ts
export const TOUR_FILTER = `
  language == $sourceLanguage
  && ($tourType == "" || tourType == $tourType)
  && ($cognitiveLevel == "" || cognitiveLevel == $cognitiveLevel)
  && ($room == "" || $room in rooms[]->name)
  && ($procedure == "" || procedure[0]->name match text::query($procedure))
`;
```

Use the comparison that fits the field:

| The field is                                     | Condition                                                            |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| A single value, such as `tourType`               | `tourType == $tourType`                                              |
| A list, or a list of references, such as `rooms` | `$room in rooms[]->name`                                             |
| Free text you search inside                      | `name match $search`, with `*` added to the term for prefix matching |
| A single reference                               | `procedure[0]->name == $procedure`                                   |

Then add the values to `TOUR_FILTER_VALUES_QUERY`. `rooms[]->name` across all tours gives one flat list of room names, with a name repeated once for every tour that visits it, which is what `facetOptions` needs to count them:

```ts
export const TOUR_FILTER_VALUES_QUERY = defineQuery(`{
  "tourTypes": *[_type == "tourDoc" && language == $sourceLanguage].tourType,
  "cognitiveLevels": *[_type == "tourDoc" && language == $sourceLanguage].cognitiveLevel,
  "rooms": *[_type == "tourDoc" && language == $sourceLanguage].rooms[]->name
}`);
```

#### 3. Send the param

In `TourList`, add the new value to `params`:

```ts
params: {
  sourceLanguage: SOURCE_LANGUAGE.id,
  tourType: filters.tourType,
  cognitiveLevel: filters.cognitiveLevel,
  room: filters.room,
  procedure: procedure ? `${procedure}*` : '',
},
```

If you forget this step, the list shows an error rather than ignoring the filter, because `$room` would be undefined.

#### 4. Show the dropdown

In `FilterSelects`, add a `FilterSelect` next to the others:

```tsx
<FilterSelect
  label="Room"
  value={filters.room}
  options={facetOptions(data.rooms, (name) => name)}
  onChange={(room) => onChange({ ...filters, room })}
/>
```

Add a matching disabled `<FilterSelect label="Room" value="" options={[]} disabled />` to `FilterSelectsFallback`, so the panel doesn't jump when the options arrive.

Room names are already readable, and `formatValue` would lower-case them ("MRI suite" would become "Mri suite"). So `facetOptions` needs to accept a label function, with `formatValue` as the default for stored values like `dayOfProcedure`:

```ts
export function facetOptions(
  values: readonly (string | null)[],
  label: (value: string) => string = formatValue,
): FacetOption[] {
  // ...count as before, then:
  return [...counts]
    .map(([value, count]) => ({ value, title: label(value), count }))
    .sort((a, b) => a.title.localeCompare(b.title));
}
```

Add a test for the new argument to `src/facets.test.ts`.

#### Check it works

1. Run `npm run typegen`, then `npx tsc --noEmit` and `npm test`.
2. Try the condition against real data from `studio/` before opening the app. For example, this should return the number of tours that visit that room:
   ```sh
    npx sanity documents query 'count(*[_type == "tourDoc" && language == "en" && "Radiology reception" in rooms[]->name])'
   ```
3. In the app, choose a room, check the count above the list matches the number in the dropdown, then set it back to "All".

#### Variations

- **A filter for a new field.** Add the field to the tour schema in `studio/` first, with an `options.list` of values. Then extract the schema into this app with `npx sanity schema extract --path ../tms/schema.production.json` (run in `studio/`), and follow the steps above. Until tours use the new field, its dropdown is empty apart from "All".
- **Filtering by ID instead of name.** Names are easy to read, but two rooms with the same name would be merged into one option. To keep them apart, collect `rooms[]._ref` as the values, look up each room's name for the label, and filter with `$room in rooms[]._ref`.
- **Counts that follow the other filters.** The counts are across all English tours. To make them reflect the other dropdowns, for example "how many simplified tours visit each room", add the other filters' conditions and params to `TOUR_FILTER_VALUES_QUERY`.
- **Free-text filters** use a `TextInput` instead of a `FilterSelect` and need no options query, like the procedure search.

## 3. Showing a preview

### The row preview

Each row turns its handle into displayable fields with `useDocumentProjection` (`src/components/TourListItem.tsx`). A projection is the `{...}` part of a GROQ query. It can follow references with `->`, so one request gets the tour and its procedure name.

```ts
export const TOUR_ROW_PROJECTION = defineProjection(
  "tourDoc",
  `{
    name,
    tourType,
    cognitiveLevel,
    "procedureName": procedure[0]->name
  }`,
);
```

```tsx
export function TourListItem({ handle, chosen, onToggle }: TourListItemProps) {
  const ref = useRef<HTMLLabelElement>(null);
  const { data } = useDocumentProjection({
    ...handle,
    perspective: "published",
    ref,
    projection: TOUR_ROW_PROJECTION,
  });

  return (
    <Card ref={ref} as="label" padding={3} radius={2} border>
      <Text size={1} weight="medium">
        {data?.name ?? "Untitled tour"}
      </Text>
      <Text size={1} muted>
        {data?.procedureName ?? "No procedure"}
      </Text>
    </Card>
  );
}
```

- `defineProjection('tourDoc', ...)` registers the projection with TypeGen for that one document type, so `data.tourType` is typed as `"preProcedure" | "dayOfProcedure" | "recovery" | null`.
- Passing `ref` makes the projection load only when the row scrolls into view. Long lists stay fast.
- The SDK batches the projections for all visible rows into a few requests, and keeps them up to date in real time.

### The hover card

Hovering over a tour opens a card with its description, rooms and the languages it exists in (`src/components/TourHoverCard.tsx`). It uses a second, larger projection, which can include a sub-query:

```ts
export const TOUR_DETAIL_PROJECTION = defineProjection(
  "tourDoc",
  `{
    name,
    description,
    "rooms": rooms[]->{_id, name},
    "updatedAt": _updatedAt,
    "languages": *[_type == "translation.metadata" && references(^._id)][0].translations[].value->language
  }`,
);
```

`^._id` refers to the tour being projected. The sub-query finds the translation record that links the tour to its translated copies, and lists their languages.

The card sits in a Sanity UI `Tooltip`. Two things weren't obvious and are worth knowing:

- **Tooltip replaces its child's** `ref`**.** The row card already has a ref for lazy loading, so the Tooltip wraps a plain `div` around it instead.
- **Tooltip renders its content in advance, hidden.** Putting the fetching component straight into `content` would load details for every row as soon as the list appeared. The row instead tracks whether it has ever been hovered or focused, and mounts the details only after that.

```tsx
const [showDetails, setShowDetails] = useState(false)

<Tooltip
  placement="right"
  portal
  delay={{open: 400, close: 100}}
  content={
    showDetails ? (
      <Suspense fallback={<TourHoverCardFallback />}>
        <TourHoverCard handle={handle} />
      </Suspense>
    ) : (
      <TourHoverCardFallback />
    )
  }
>
  <div onMouseEnter={() => setShowDetails(true)} onFocus={() => setShowDetails(true)}>
    <Card ref={ref} ...>...</Card>
  </div>
</Tooltip>
```

### Following a document tree

When a tour is chosen, the main panel lists every document that belongs to it: the tour, its procedure, rooms, stories, room objects and animations. That's one projection on the tour handle (`src/components/TourGroup.tsx`), using GROQ's `...` to flatten each level of references into one array:

```ts
export const TOUR_TREE_PROJECTION = defineProjection(
  "tourDoc",
  `{
    name,
    "documents": [
      {_id, _type, "label": name},
      ...procedure[]->{_id, _type, "label": name},
      ...rooms[]->{_id, _type, "label": name},
      ...rooms[]->story->{_id, _type, "label": title},
      ...rooms[]->story->objects[]->{_id, _type, "label": title[language == "en" || _key == "en"][0].value},
      ...rooms[]->story->objects[]->animations[]->{_id, _type, "label": title}
    ][defined(_id)]
  }`,
);
```

`[defined(_id)]` drops broken references, such as a room with no story. The `_key == "en"` check reads room object titles stored in the older format of the per-field translation plugin. Documents can appear more than once (two rooms can share an object), so the component removes duplicates by `_id` before rendering.

Using a projection here, rather than `useQuery` with a full GROQ query, keeps the app on the SDK's recommended path. Projections are cached per document and update live. Save `useQuery` for results that aren't about a single document.

## 4. Checkboxes and select all

### Keep the selection outside the components

The user picks a set of document-and-language pairs: "translate this room into Spanish", "translate this procedure into French". The app stores that as a `Set` of strings like `seed-room-001::es`, held in state at the top of the dashboard (`src/components/TranslationDashboard.tsx`).

This is local interface state, not content. The SDK's rule about not copying document fields into `useState` is about editing; a selection of which documents to export belongs in React state.

All the logic lives in plain functions in `src/selection.ts`, which makes it easy to test without rendering anything:

```ts
// Tick or untick many documents for many languages in one go
setSelection(selection, documentIds, languages, checked): Selection

// Is this one box ticked?
isSelected(selection, documentId, language): boolean

// For a "select all" box: are all, some or none of these pairs ticked?
groupState(selection, documentIds, languages): 'all' | 'some' | 'none'

// For the export: which documents were chosen for each language?
documentsByLanguage(selection): Map<string, string[]>
```

`setSelection` always returns a new `Set`, so React sees the change and re-renders.

### One checkbox component for every "select all"

Every "select all" box is the same component (`src/components/GroupCheckbox.tsx`). It shows a tick when everything in its group is selected, and a dash when only some is. Clicking it selects everything, unless everything is already selected, in which case it clears the group.

```tsx
export function GroupCheckbox({ label, state, onChange }: GroupCheckboxProps) {
  return (
    <Checkbox
      aria-label={label}
      checked={state === "all"}
      indeterminate={state === "some"}
      onChange={() => onChange(state !== "all")}
    />
  );
}
```

### The levels of "select all"

The same two functions, `groupState` and `setSelection`, cover every level. The only difference between levels is which documents and languages are passed in:

| Checkbox                          | Documents                           | Languages            |
| --------------------------------- | ----------------------------------- | -------------------- |
| One cell                          | One document                        | One language         |
| Whole tour, one language          | Every document in the tour          | One language         |
| Whole tour, every language        | Every document in the tour          | All target languages |
| One language, every tour (header) | Every document in every chosen tour | One language         |

For example, the per-language box in a tour's header row:

```tsx
<GroupCheckbox
  label={`Select every document in ${tourName} for ${language.title}`}
  state={groupState(selection, documentIds, [language.id])}
  onChange={(checked) => onSelect(documentIds, [language.id], checked)}
/>
```

The header boxes need the documents of every chosen tour, but each tour loads its own tree in its own component. Each `TourGroup` reports its document IDs up to the dashboard in an effect, and the dashboard combines them:

```tsx
useEffect(() => {
  onDocuments(handle.documentId, documentIds);
}, [handle.documentId, documentIds, onDocuments]);
```

Because the selection is keyed by document ID, a document shared by two tours, such as a procedure, is ticked in both places at once and exported only once. Removing a tour clears only the documents that no other chosen tour still shows.

## 5. Triggering the export

The export happens when the user clicks a button, so it doesn't fit a hook that loads on render. `useClient` gives you an authenticated Sanity client to call yourself (`src/components/ExportButton.tsx`):

```tsx
const client = useClient({ ...resources.production, apiVersion: "2026-12-01" });

async function handleExport() {
  const ids = [...new Set([...documentsByLanguage(selection).values()].flat())];
  const documents = await client.fetch(
    EXPORT_DOCUMENTS_QUERY,
    { ids },
    { perspective: "published" },
  );
  const files = createExportFiles({ documents, selection, date: new Date() });
  downloadExportFiles(files, date);
}
```

The query is wrapped in `defineQuery`, so TypeGen types the result and `documents` needs no cast:

```ts
export const EXPORT_DOCUMENTS_QUERY = defineQuery(`
  *[_id in $ids]{_id, _type, _rev, name, title, description, content}
`);
```

The button also:

- is disabled while nothing is selected, and shows the number of selected pairs;
- shows a loading state while the export runs;
- reports success, nothing to translate, or failure with a toast from `useToast` (`@sanity/ui/toast`).

### Turning documents into XLIFF

The file building is deliberately separate from React, in `src/xliff/` and `src/export.ts`. Scripts, tests or a server could use it unchanged.

- `extractUnits(document, {fields, sourceLanguage})` pulls out every piece of translatable text, with the exact Sanity path to put the translation back. Plain strings become one unit. Portable Text becomes one unit per span, plus image alt text. Per-field translated arrays use the English entry.
- `buildXliff({sourceLanguage, targetLanguage, documents})` writes an XLIFF 1.2 file, escaping text for XML.
- `createExportFiles` produces one file per target language, containing only the documents chosen for it.
- `downloadExportFiles` downloads one file directly, or zips several with `fflate`.

The fields translated for each document type are listed in `TRANSLATABLE_FIELDS` in `src/config.ts`.

Each document in a file looks like this:

```xml
<file original="seed-animation-001" source-language="en" target-language="es"
      datatype="plaintext" sanity:document-type="animationDoc" sanity:revision="VQGMfYtN0hq0kV7x1nP21a">
  <body>
    <trans-unit id="title" sanity:kind="string">
      <source>Using the check-in kiosk</source>
    </trans-unit>
    <group id="content[_key=="b1"]" restype="x-sanity-block">
      <trans-unit id="content[_key=="b1"].children[_key=="s1"].text" sanity:kind="portableText">
        <source>Tap the screen, scan your appointment letter or enter your date of birth, then take a seat.</source>
      </trans-unit>
    </group>
  </body>
</file>
```

- `original` is the document ID, and `sanity:revision` is the version that was sent. Together they show which document a translation belongs to, and whether it changed since.
- Each `trans-unit` `id` is a Sanity path, ready to write the translation back.
- `group` keeps the spans of one paragraph together so translators see them in context.

## Running it as a Studio tool instead

Everything above can also run inside the Studio, as a tool in the top navigation next to Structure and Vision, rather than as a separate app in the Dashboard. The components barely change, because the Studio runs the same App SDK underneath.

### Why the same hooks work in the Studio

App SDK hooks need a provider above them that says which project and dataset to use, and how to sign in. In the standalone app, that's `SanityApp`. The Studio wraps every workspace in the SDK's `ResourceProvider` itself, passing the workspace's project, dataset and the user's Studio login. A tool rendered inside the Studio can therefore call `useDocuments`, `useDocumentProjection` and `useClient` with no setup.

The Studio also already provides Sanity UI's theme and toasts, and both use Sanity UI v4, so the same components look the same.

### Choosing between the two

|                      | Standalone Dashboard app (current)                                         | Studio tool                                                                   |
| -------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Where people find it | The Sanity Dashboard, next to the Studio                                   | The Studio's top navigation                                                   |
| Who can use it       | Anyone in the organization you give access to                              | Anyone who can open the Studio                                                |
| Project and dataset  | Set by env vars, and can read several projects                             | Follows the Studio workspace the user is in                                   |
| Deploying            | `npm run deploy` in `tms/`, on its own schedule                            | Ships with every Studio deploy                                                |
| Linking to documents | Dashboard hooks such as `useNavigateToStudioDocument`                      | Studio links, such as opening a document in the editor directly               |
| Studio context       | Not available                                                              | Studio hooks, such as the current user, the schema and the perspective picker |
| Best when            | The tool serves people who don't edit content, such as a localization team | The tool is part of editors' everyday work                                    |

### What changes

Taking this app as the starting point:

1. **Drop** `SanityApp` **and the** `SanityUI` **wrapper.** The Studio provides both. `App.tsx`, `SanityUI.tsx` and `sanity.cli.ts` from `tms/` aren't needed.
2. **Stop spreading** `resources.production` **into hooks.** Hooks default to the workspace's project and dataset, so `useDocuments({documentType: 'tourDoc', ...})` is enough. `resources.ts` and the `SANITY_APP_`_ variables go away; the Studio's own `SANITY*STUDIO*_` variables already decide the project and dataset.
3. **Size the layout to the tool area.** A tool fills the space below the Studio's navigation bar, so use `height="fill"` on the outer `Flex` instead of `minHeight: '100vh'`.
4. **Keep the plain modules as they are.** `xliff/`, `selection.ts`, `export.ts` and `config.ts` have no React or app dependencies, so they move over unchanged with their tests.
5. **Add the dependencies to the Studio.** `npm install @sanity/sdk-react groq fflate` in `studio/`. Keep `@sanity/sdk-react` on the same version the `sanity` package uses (3.19 here), so the tool and the Studio share one SDK instance rather than bundling two.

A layout that works for the Studio:

```
studio/
├── plugins/
│   └── translation-export/
│       ├── index.ts                 # definePlugin, registers the tool
│       ├── TranslationTool.tsx      # the tool's root component
│       ├── components/              # TourList, TourGroup, ExportButton…
│       ├── xliff/                   # unchanged
│       ├── selection.ts             # unchanged
│       ├── export.ts                # unchanged
│       ├── config.ts                # unchanged
│       └── queries.ts               # unchanged
└── sanity.config.ts
```

### Registering the tool

A tool is an object with a `name` (used in the URL), a `title`, an `icon` and a `component`. Wrapping it in a plugin keeps the Studio config tidy, and makes it easy to share between Studios later:

```ts
// studio/plugins/translation-export/index.ts
import { TranslateIcon } from "@sanity/icons/Translate";
import { definePlugin } from "sanity";
import { TranslationTool } from "./TranslationTool";

export const translationExport = definePlugin({
  name: "translation-export",
  tools: [
    {
      name: "translations",
      title: "Translations",
      icon: TranslateIcon,
      component: TranslationTool,
    },
  ],
});
```

```ts
// studio/sanity.config.ts
import { translationExport } from "./plugins/translation-export";

export default defineConfig({
  // ...
  plugins: [
    structureTool(),
    visionTool(),
    translationExport(),
    // ...
  ],
});
```

The tool then appears at `/translations` in the Studio.

The tool's root component is the dashboard with a Suspense boundary, since there's no `SanityApp` fallback above it any more:

```tsx
// studio/plugins/translation-export/TranslationTool.tsx
import { Flex, Spinner } from "@sanity/ui";
import { Suspense } from "react";
import { TranslationDashboard } from "./components/TranslationDashboard";

export function TranslationTool() {
  return (
    <Suspense
      fallback={
        <Flex justify="center" align="center" height="fill">
          <Spinner muted />
        </Flex>
      }
    >
      <TranslationDashboard />
    </Suspense>
  );
}
```

### Showing the tool only to some people

`tools` can also be a function that receives the current user, which lets you limit the tool to particular roles. For example, to show it only to administrators and a custom `translator` role:

```ts
const translationTool = {
  name: "translations",
  title: "Translations",
  icon: TranslateIcon,
  component: TranslationTool,
};

export const translationExport = definePlugin({
  name: "translation-export",
  tools: (previous, { currentUser }) => {
    const allowed = currentUser?.roles.some((role) =>
      ["administrator", "translator"].includes(role.name),
    );
    return allowed ? [...previous, translationTool] : previous;
  },
});
```

This only hides the tool. What people can read is still decided by their roles in the project.

### What the Studio gives you on top

These are optional improvements that only make sense inside the Studio:

- **Open a document from the matrix.** `IntentLink` from `sanity/router` links straight to the document in the editor, which is handy for checking text before sending it:

  ```tsx
  import { IntentLink } from "sanity/router";

  <IntentLink intent="edit" params={{ id: document._id, type: document._type }}>
    {document.label}
  </IntentLink>;
  ```

- **Follow the Studio's perspective.** The Studio has a perspective picker for drafts, published content and releases. `usePerspective()` from `sanity` returns the selected one as `perspectiveStack`. That lets the export send content from an upcoming release instead of always using published content. Pass the same value to every hook and to the export query, so the matrix and the files always agree.
- **Read languages from one place.** The Studio's translation plugins are already configured with the language list. Moving that list into a shared file that both the plugins and `config.ts` import keeps them from drifting apart.
- **Use the Studio's client if you prefer.** `useClient({apiVersion})` from `sanity` is the usual choice in Studio code, and is scoped to the current workspace. The SDK's `useClient` also works, so the export button doesn't have to change.

### TypeGen in the Studio

The same setup works from the Studio's `sanity.cli.ts`. Extract the schema in the Studio folder, then add a `typegen.resources` entry using the Studio's env values:

```ts
// studio/sanity.cli.ts
export default defineCliConfig({
  api: { projectId: env.projectId, dataset: env.dataset },
  typegen: {
    resources: [
      {
        projectId: env.projectId,
        dataset: env.dataset,
        schema: "./schema.json",
        generates: "./plugins/translation-export/sanity.types.ts",
      },
    ],
  },
});
```

Run `npx sanity schema extract` and then `npx sanity typegen generate` in `studio/` after changing the schema or a query.

### Things to watch for

- **Dashboard hooks don't exist in the Studio.** Anything imported from `@sanity/sdk-react/dashboard` (this app doesn't use any yet) needs a Studio equivalent, such as `IntentLink` instead of `useNavigateToStudioDocument`.
- **Several workspaces.** If the Studio gains a second workspace, for example staging, the tool follows whichever workspace is open. That's usually what you want, but the exported file names should then include the dataset, so files from different datasets can't be confused.
- **Studio deploys carry the tool.** A change to the export ships when the Studio is deployed, and an export bug can only be fixed by redeploying the Studio.
- **Bundle size.** The tool's code loads with the Studio for every editor. It's small here, but heavy dependencies, such as a large XML library, belong in a lazily loaded component.

## Quick reference

### Which hook to use

| You want to                                         | Use                                      |
| --------------------------------------------------- | ---------------------------------------- |
| List documents, with filters and infinite loading   | `useDocuments`                           |
| List documents with numbered pages                  | `usePaginatedDocuments`                  |
| Show some fields of one document                    | `useDocumentProjection`                  |
| Read and edit one document live                     | `useDocument` with `useEditDocument`     |
| Run a query that isn't about one document           | `useQuery` (sparingly)                   |
| Fetch or write on demand, such as on a button click | `useClient`                              |
| Talk to the Dashboard (navigation, open in Studio)  | Hooks from `@sanity/sdk-react/dashboard` |

### Rules of thumb

- Wrap every fetching component in `<Suspense>` with a fallback the same size as the content.
- Keep one fetching hook per component.
- Key list items by `documentId`, never by array index.
- Pass user input as GROQ params. Never build query strings from it.
- Assign queries to variables with `defineQuery`, and projections with `defineProjection`, then run `npm run typegen`.
- Choose a perspective on purpose. Use `published` for anything leaving the system.
- Keep logic that doesn't need React (selection, file formats) in plain modules with tests.

### Sanity UI v4 details that catch people out

- `Stack` and `Flex` use `gap`, not `space`.
- Icons are imported from their own path: `import {SearchIcon} from '@sanity/icons/Search'`.
- `Tooltip` comes from `@sanity/ui/tooltip`, and `useToast` from `@sanity/ui/toast`.

## Commands

| Command           | What it does                                                              |
| ----------------- | ------------------------------------------------------------------------- |
| `npm run dev`     | Runs the app in the Dashboard at `http://localhost:3334/applications/tms` |
| `npm run typegen` | Regenerates types after a schema, query or projection change              |
| `npm test`        | Runs the unit tests for selection, XLIFF and export                       |
| `npm run build`   | Builds the app                                                            |
| `npm run deploy`  | Deploys the app to the organization's Dashboard                           |

## Further reading

- [App SDK introduction](https://www.sanity.io/docs/app-sdk/sdk-introduction)
- [Fetching and handling content](https://www.sanity.io/docs/app-sdk/fetching-and-handling-content)
- [Document handles](https://www.sanity.io/docs/app-sdk/document-handles)
- [TypeGen for the App SDK](https://www.sanity.io/docs/app-sdk/sdk-typegen)
- [Best practices](https://www.sanity.io/docs/app-sdk/sdk-best-practices)
- [API reference](https://reference.sanity.io/_sanity/sdk-react/)
