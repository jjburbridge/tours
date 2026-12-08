import {describe, expect, it} from 'vitest'
import {documentsByLanguage, groupState, isSelected, setSelection} from './selection'

describe('selection', () => {
  it('selects and deselects every document and language pair', () => {
    const selected = setSelection(new Set(), ['a', 'b'], ['es', 'fr'], true)

    expect(selected.size).toBe(4)
    expect(isSelected(selected, 'b', 'fr')).toBe(true)

    const cleared = setSelection(selected, ['a'], ['es', 'fr'], false)
    expect([...cleared]).toEqual(['b::es', 'b::fr'])
  })

  it('reports whether a group is fully, partly or not selected', () => {
    const selected = setSelection(new Set(), ['a'], ['es'], true)

    expect(groupState(selected, ['a'], ['es'])).toBe('all')
    expect(groupState(selected, ['a', 'b'], ['es'])).toBe('some')
    expect(groupState(selected, ['b'], ['fr'])).toBe('none')
    expect(groupState(selected, [], ['fr'])).toBe('none')
  })

  it('groups selected documents by target language', () => {
    const selected = setSelection(
      setSelection(new Set(), ['a', 'b'], ['es'], true),
      ['b'],
      ['fr'],
      true,
    )

    expect(documentsByLanguage(selected)).toEqual(
      new Map([
        ['es', ['a', 'b']],
        ['fr', ['b']],
      ]),
    )
  })
})
