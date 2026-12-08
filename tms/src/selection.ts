export type Selection = ReadonlySet<string>
export type GroupState = 'all' | 'some' | 'none'

const SEPARATOR = '::'

const selectionKey = (documentId: string, language: string) =>
  `${documentId}${SEPARATOR}${language}`

export function isSelected(selection: Selection, documentId: string, language: string): boolean {
  return selection.has(selectionKey(documentId, language))
}

export function setSelection(
  selection: Selection,
  documentIds: readonly string[],
  languages: readonly string[],
  checked: boolean,
): Selection {
  const next = new Set(selection)
  for (const documentId of documentIds) {
    for (const language of languages) {
      const key = selectionKey(documentId, language)
      if (checked) next.add(key)
      else next.delete(key)
    }
  }
  return next
}

export function groupState(
  selection: Selection,
  documentIds: readonly string[],
  languages: readonly string[],
): GroupState {
  const total = documentIds.length * languages.length
  if (total === 0) return 'none'

  let count = 0
  for (const documentId of documentIds) {
    for (const language of languages) {
      if (isSelected(selection, documentId, language)) count++
    }
  }

  if (count === 0) return 'none'
  return count === total ? 'all' : 'some'
}

export function documentsByLanguage(selection: Selection): Map<string, string[]> {
  const result = new Map<string, string[]>()
  for (const key of selection) {
    const index = key.lastIndexOf(SEPARATOR)
    const documentId = key.slice(0, index)
    const language = key.slice(index + SEPARATOR.length)
    result.set(language, [...(result.get(language) ?? []), documentId])
  }
  return result
}
