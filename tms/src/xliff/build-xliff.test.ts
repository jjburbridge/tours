import {describe, expect, it} from 'vitest'
import {buildXliff} from './build-xliff'

describe('buildXliff', () => {
  it('writes one file element per document with escaped content', () => {
    const xliff = buildXliff({
      sourceLanguage: 'en',
      targetLanguage: 'es',
      documents: [
        {
          document: {_id: 'seed-tour-001', _type: 'tourDoc', _rev: 'rev1'},
          units: [
            {id: 'name', field: 'name', kind: 'string', source: 'MRI & CT <scans>'},
            {
              id: 'content[_key=="b1"].children[_key=="s1"].text',
              field: 'content',
              kind: 'portableText',
              group: 'content[_key=="b1"]',
              source: 'Lie "still"',
            },
          ],
        },
      ],
    })

    expect(xliff).toMatchInlineSnapshot(`
      "<?xml version="1.0" encoding="UTF-8"?>
      <xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2" xmlns:sanity="urn:sanity:xliff:1">
        <file original="seed-tour-001" source-language="en" target-language="es" datatype="plaintext" sanity:document-type="tourDoc" sanity:revision="rev1">
          <body>
            <trans-unit id="name" sanity:kind="string">
              <source>MRI &amp; CT &lt;scans&gt;</source>
            </trans-unit>
            <group id="content[_key==&quot;b1&quot;]" restype="x-sanity-block">
              <trans-unit id="content[_key==&quot;b1&quot;].children[_key==&quot;s1&quot;].text" sanity:kind="portableText">
                <source>Lie &quot;still&quot;</source>
              </trans-unit>
            </group>
          </body>
        </file>
      </xliff>
      "
    `)
  })

  it('skips documents with nothing to translate', () => {
    const xliff = buildXliff({
      sourceLanguage: 'en',
      targetLanguage: 'fr',
      documents: [{document: {_id: 'empty', _type: 'roomDoc'}, units: []}],
    })

    expect(xliff).not.toContain('<file')
  })

  it('strips characters that are not allowed in XML', () => {
    const xliff = buildXliff({
      sourceLanguage: 'en',
      targetLanguage: 'fr',
      documents: [
        {
          document: {_id: 'a', _type: 'roomDoc'},
          units: [{id: 'name', field: 'name', kind: 'string', source: 'Bad\u0001char'}],
        },
      ],
    })

    expect(xliff).toContain('<source>Badchar</source>')
  })
})
