import {DownloadIcon} from '@sanity/icons/Download'
import {useClient} from '@sanity/sdk-react'
import {Button} from '@sanity/ui'
import {useToast} from '@sanity/ui/toast'
import {useState} from 'react'
import {PERSPECTIVE} from '../config'
import {createExportFiles, downloadExportFiles} from '../export'
import {EXPORT_DOCUMENTS_QUERY} from '../queries'
import {resources} from '../resources'
import {documentsByLanguage, type Selection} from '../selection'

interface ExportButtonProps {
  selection: Selection
}

export function ExportButton({selection}: ExportButtonProps) {
  const client = useClient({...resources.production, apiVersion: '2026-12-01'})
  const toast = useToast()
  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      const ids = [...new Set([...documentsByLanguage(selection).values()].flat())]
      const documents = await client.fetch(
        EXPORT_DOCUMENTS_QUERY,
        {ids},
        {perspective: PERSPECTIVE},
      )
      const date = new Date()
      const files = createExportFiles({documents, selection, date})

      if (files.length === 0) {
        toast.push({status: 'warning', title: 'The selected documents have no text to translate'})
        return
      }

      downloadExportFiles(files, date)
      toast.push({
        status: 'success',
        title: `Exported ${files.length} XLIFF ${files.length === 1 ? 'file' : 'files'}`,
        description: files.map((file) => file.filename).join(', '),
      })
    } catch (error) {
      toast.push({
        status: 'error',
        title: 'Export failed',
        description: error instanceof Error ? error.message : String(error),
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <Button
      icon={DownloadIcon}
      tone="primary"
      text={`Export XLIFF (${selection.size})`}
      disabled={selection.size === 0 || exporting}
      loading={exporting}
      onClick={handleExport}
    />
  )
}
