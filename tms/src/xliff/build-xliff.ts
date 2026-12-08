import type {TranslationUnit, XliffDocument} from './types'

interface BuildOptions {
  sourceLanguage: string
  targetLanguage: string
  documents: XliffDocument[]
}

const INVALID_XML_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g

function escapeXml(value: string): string {
  return value
    .replace(INVALID_XML_CHARS, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

const indent = (depth: number) => '  '.repeat(depth)

function transUnit(unit: TranslationUnit, depth: number): string[] {
  return [
    `${indent(depth)}<trans-unit id="${escapeXml(unit.id)}" sanity:kind="${unit.kind}">`,
    `${indent(depth + 1)}<source>${escapeXml(unit.source)}</source>`,
    `${indent(depth)}</trans-unit>`,
  ]
}

function body(units: TranslationUnit[]): string[] {
  const lines: string[] = []
  let openGroup: string | undefined

  for (const unit of units) {
    if (unit.group !== openGroup) {
      if (openGroup) lines.push(`${indent(3)}</group>`)
      if (unit.group) {
        lines.push(`${indent(3)}<group id="${escapeXml(unit.group)}" restype="x-sanity-block">`)
      }
      openGroup = unit.group
    }
    lines.push(...transUnit(unit, openGroup ? 4 : 3))
  }

  if (openGroup) lines.push(`${indent(3)}</group>`)
  return lines
}

export function buildXliff({sourceLanguage, targetLanguage, documents}: BuildOptions): string {
  const files = documents
    .filter(({units}) => units.length > 0)
    .flatMap(({document, units}) => {
      const revision = document._rev ? ` sanity:revision="${escapeXml(document._rev)}"` : ''
      return [
        `${indent(1)}<file original="${escapeXml(document._id)}" source-language="${sourceLanguage}" target-language="${targetLanguage}" datatype="plaintext" sanity:document-type="${escapeXml(document._type)}"${revision}>`,
        `${indent(2)}<body>`,
        ...body(units),
        `${indent(2)}</body>`,
        `${indent(1)}</file>`,
      ]
    })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2" xmlns:sanity="urn:sanity:xliff:1">',
    ...files,
    '</xliff>',
    '',
  ].join('\n')
}
