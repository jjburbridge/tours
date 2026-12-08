export interface FacetOption {
  value: string
  title: string
  count: number
}

export function formatValue(value: string | null | undefined): string {
  if (!value) return ''
  const words = value.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function facetOptions(values: readonly (string | null)[]): FacetOption[] {
  const counts = new Map<string, number>()
  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }

  return [...counts]
    .map(([value, count]) => ({value, title: formatValue(value), count}))
    .sort((a, b) => a.title.localeCompare(b.title))
}
