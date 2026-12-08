import {describe, expect, it} from 'vitest'
import {createExportFiles} from './export'
import {setSelection} from './selection'

const documents = [
  {_id: 'tour', _type: 'tourDoc', _rev: 'r1', name: 'MRI tour', description: 'What to expect'},
  {_id: 'room', _type: 'roomDoc', _rev: 'r2', name: 'Scanner room'},
]

describe('createExportFiles', () => {
  it('creates one XLIFF file per target language with only the selected documents', () => {
    const selection = setSelection(
      setSelection(new Set(), ['tour', 'room'], ['es'], true),
      ['room'],
      ['fr'],
      true,
    )

    const files = createExportFiles({documents, selection, date: new Date('2026-12-08T10:00:00Z')})

    expect(files.map((file) => file.filename)).toEqual([
      'tours-en-es-2026-12-08.xlf',
      'tours-en-fr-2026-12-08.xlf',
    ])
    expect(files[0]?.content).toContain('original="tour"')
    expect(files[0]?.content).toContain('original="room"')
    expect(files[1]?.content).not.toContain('original="tour"')
    expect(files[1]?.content).toContain('target-language="fr"')
  })

  it('skips languages whose documents have nothing to translate', () => {
    const selection = setSelection(new Set(), ['missing'], ['es'], true)

    expect(createExportFiles({documents, selection, date: new Date()})).toEqual([])
  })
})
