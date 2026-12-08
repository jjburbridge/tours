export const SOURCE_LANGUAGE = {id: 'en', title: 'English'} as const

export const TARGET_LANGUAGES = [
  {id: 'es', title: 'Spanish'},
  {id: 'fr', title: 'French'},
] as const

export const TARGET_LANGUAGE_IDS = TARGET_LANGUAGES.map((language) => language.id)

export const PERSPECTIVE = 'published'

export const DOCUMENT_TYPE_TITLES: Record<string, string> = {
  tourDoc: 'Tour',
  procedureDoc: 'Procedure',
  roomDoc: 'Room',
  storyDoc: 'Story',
  roomObjectDoc: 'Room object',
  animationDoc: 'Animation',
}

export const TRANSLATABLE_FIELDS: Record<string, readonly string[]> = {
  tourDoc: ['name', 'description', 'content'],
  procedureDoc: ['name', 'description', 'content'],
  roomDoc: ['name', 'description', 'content'],
  storyDoc: ['title', 'description', 'content'],
  roomObjectDoc: ['title', 'description', 'content'],
  animationDoc: ['title', 'description', 'content'],
}