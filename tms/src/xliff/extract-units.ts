import type {SourceDocument, TranslationUnit} from './types'

interface ExtractOptions {
  fields: readonly string[]
  sourceLanguage: string
}

type Item = Record<string, unknown>

const isItem = (value: unknown): value is Item => typeof value === 'object' && value !== null

const hasText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0

const keyPath = (field: string, key: unknown) => `${field}[_key=="${String(key)}"]`

function isInternationalizedArray(items: Item[]): boolean {
  return items.length > 0 && items.every((item) => 'value' in item && item._type !== 'block')
}

function extractPortableText(field: string, items: Item[]): TranslationUnit[] {
  return items.flatMap((item): TranslationUnit[] => {
    const blockPath = keyPath(field, item._key)

    if (item._type === 'block' && Array.isArray(item.children)) {
      return item.children
        .filter(isItem)
        .filter((child) => child._type === 'span' && hasText(child.text))
        .map((span) => ({
          id: `${blockPath}.children[_key=="${String(span._key)}"].text`,
          field,
          kind: 'portableText',
          group: blockPath,
          source: span.text as string,
        }))
    }

    if (hasText(item.alt)) {
      return [{id: `${blockPath}.alt`, field, kind: 'portableText', source: item.alt}]
    }

    return []
  })
}

export function extractUnits(
  document: SourceDocument,
  {fields, sourceLanguage}: ExtractOptions,
): TranslationUnit[] {
  return fields.flatMap((field): TranslationUnit[] => {
    const value = document[field]

    if (hasText(value)) {
      return [{id: field, field, kind: 'string', source: value}]
    }

    if (!Array.isArray(value)) return []

    const items = value.filter(isItem)

    if (isInternationalizedArray(items)) {
      const source = items.find(
        (item) => item.language === sourceLanguage || (!item.language && item._key === sourceLanguage),
      )
      return hasText(source?.value)
        ? [{id: field, field, kind: 'internationalizedArray', source: source.value}]
        : []
    }

    return extractPortableText(field, items)
  })
}
