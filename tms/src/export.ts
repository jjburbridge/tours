import {strToU8, zipSync} from 'fflate'
import {SOURCE_LANGUAGE, TRANSLATABLE_FIELDS} from './config'
import {documentsByLanguage, type Selection} from './selection'
import {buildXliff, extractUnits, type SourceDocument} from './xliff'

export interface ExportFile {
  filename: string
  content: string
}

interface ExportOptions {
  documents: SourceDocument[]
  selection: Selection
  date: Date
}

export function createExportFiles({documents, selection, date}: ExportOptions): ExportFile[] {
  const byId = new Map(documents.map((document) => [document._id, document]))
  const day = date.toISOString().slice(0, 10)

  return [...documentsByLanguage(selection)]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([language, ids]) => {
      const xliffDocuments = ids
        .map((id) => byId.get(id))
        .filter((document) => document !== undefined)
        .map((document) => ({
          document,
          units: extractUnits(document, {
            fields: TRANSLATABLE_FIELDS[document._type] ?? [],
            sourceLanguage: SOURCE_LANGUAGE.id,
          }),
        }))
        .filter(({units}) => units.length > 0)

      if (xliffDocuments.length === 0) return []

      return [
        {
          filename: `tours-${SOURCE_LANGUAGE.id}-${language}-${day}.xlf`,
          content: buildXliff({
            sourceLanguage: SOURCE_LANGUAGE.id,
            targetLanguage: language,
            documents: xliffDocuments,
          }),
        },
      ]
    })
}

function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function downloadExportFiles(files: ExportFile[], date: Date) {
  const [first] = files
  if (!first) return

  if (files.length === 1) {
    download(first.filename, new Blob([first.content], {type: 'application/xliff+xml'}))
    return
  }

  const zip = zipSync(
    Object.fromEntries(files.map((file) => [file.filename, strToU8(file.content)])),
  )
  download(
    `tours-xliff-${date.toISOString().slice(0, 10)}.zip`,
    new Blob([zip as BlobPart], {type: 'application/zip'}),
  )
}
