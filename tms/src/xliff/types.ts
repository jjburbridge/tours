export type UnitKind = 'string' | 'portableText' | 'internationalizedArray'

export interface TranslationUnit {
  /** Sanity path to the translated value, used to write the translation back */
  id: string
  field: string
  kind: UnitKind
  source: string
  /** Portable Text block path, so the spans of one block stay together for translators */
  group?: string
}

export interface SourceDocument {
  _id: string
  _type: string
  _rev?: string
  [field: string]: unknown
}

export interface XliffDocument {
  document: SourceDocument
  units: TranslationUnit[]
}
