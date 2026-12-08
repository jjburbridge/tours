import {describe, expect, it} from 'vitest'
import {extractUnits} from './extract-units'

const block = (key: string, spans: [string, string][]) => ({
  _type: 'block',
  _key: key,
  style: 'normal',
  markDefs: [],
  children: spans.map(([spanKey, text]) => ({_type: 'span', _key: spanKey, text, marks: []})),
})

describe('extractUnits', () => {
  it('extracts plain string fields and skips empty ones', () => {
    const units = extractUnits(
      {_id: 'a', _type: 'roomDoc', name: 'Reception', description: '  '},
      {fields: ['name', 'description', 'missing'], sourceLanguage: 'en'},
    )

    expect(units).toEqual([{id: 'name', field: 'name', kind: 'string', source: 'Reception'}])
  })

  it('extracts one unit per portable text span, grouped by block', () => {
    const units = extractUnits(
      {_id: 'a', _type: 'tourDoc', content: [block('b1', [['s1', 'Hello '], ['s2', 'world']])]},
      {fields: ['content'], sourceLanguage: 'en'},
    )

    expect(units).toEqual([
      {
        id: 'content[_key=="b1"].children[_key=="s1"].text',
        field: 'content',
        kind: 'portableText',
        group: 'content[_key=="b1"]',
        source: 'Hello ',
      },
      {
        id: 'content[_key=="b1"].children[_key=="s2"].text',
        field: 'content',
        kind: 'portableText',
        group: 'content[_key=="b1"]',
        source: 'world',
      },
    ])
  })

  it('extracts image alt text from portable text', () => {
    const units = extractUnits(
      {_id: 'a', _type: 'tourDoc', content: [{_type: 'image', _key: 'i1', alt: 'A scanner'}]},
      {fields: ['content'], sourceLanguage: 'en'},
    )

    expect(units).toEqual([
      {id: 'content[_key=="i1"].alt', field: 'content', kind: 'portableText', source: 'A scanner'},
    ])
  })

  it('extracts the source language value from internationalized arrays', () => {
    const title = [
      {_key: 'x1', _type: 'internationalizedArrayStringValue', language: 'es', value: 'Hola'},
      {_key: 'x2', _type: 'internationalizedArrayStringValue', language: 'en', value: 'Hello'},
    ]

    const units = extractUnits(
      {_id: 'a', _type: 'roomObjectDoc', title},
      {fields: ['title'], sourceLanguage: 'en'},
    )

    expect(units).toEqual([
      {id: 'title', field: 'title', kind: 'internationalizedArray', source: 'Hello'},
    ])
  })

  it('falls back to _key for internationalized arrays stored in the legacy format', () => {
    const units = extractUnits(
      {
        _id: 'a',
        _type: 'roomObjectDoc',
        title: [{_key: 'en', _type: 'internationalizedArrayStringValue', value: 'Hello'}],
      },
      {fields: ['title'], sourceLanguage: 'en'},
    )

    expect(units[0]?.source).toBe('Hello')
  })
})
