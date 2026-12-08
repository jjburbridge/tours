import type {TourHandle} from '../handles'
import {Box, Card, Flex, Heading, Spinner, Stack, Text} from '@sanity/ui'
import {Suspense, useCallback, useDeferredValue, useMemo, useState} from 'react'
import {SOURCE_LANGUAGE, TARGET_LANGUAGE_IDS} from '../config'
import {setSelection, type Selection} from '../selection'
import {ExportButton} from './ExportButton'
import {SelectionMatrix} from './SelectionMatrix'
import {EMPTY_FILTERS, TourFilters, type Filters} from './TourFilters'
import {TourList} from './TourList'

function Loading() {
  return (
    <Flex justify="center" padding={4}>
      <Spinner muted />
    </Flex>
  )
}

export function TranslationDashboard() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const deferredFilters = useDeferredValue(filters)
  const [tours, setTours] = useState<TourHandle[]>([])
  const [selection, setSelectionState] = useState<Selection>(new Set())
  const [documentsByTour, setDocumentsByTour] = useState<Record<string, string[]>>({})

  const chosenTourIds = useMemo(() => tours.map((tour) => tour.documentId), [tours])

  const documentIds = useMemo(
    () => [...new Set(chosenTourIds.flatMap((tourId) => documentsByTour[tourId] ?? []))],
    [chosenTourIds, documentsByTour],
  )

  const handleSelect = useCallback(
    (ids: readonly string[], languages: readonly string[], checked: boolean) =>
      setSelectionState((current) => setSelection(current, ids, languages, checked)),
    [],
  )

  const handleDocuments = useCallback((tourId: string, ids: string[]) => {
    setDocumentsByTour((current) => ({...current, [tourId]: ids}))
  }, [])

  const removeTour = useCallback(
    (tourId: string) => {
      const stillShown = new Set(
        chosenTourIds
          .filter((id) => id !== tourId)
          .flatMap((id) => documentsByTour[id] ?? []),
      )
      const orphaned = (documentsByTour[tourId] ?? []).filter((id) => !stillShown.has(id))

      setSelectionState((current) => setSelection(current, orphaned, TARGET_LANGUAGE_IDS, false))
      setTours((current) => current.filter((tour) => tour.documentId !== tourId))
      setDocumentsByTour(({[tourId]: _removed, ...rest}) => rest)
    },
    [chosenTourIds, documentsByTour],
  )

  const toggleTour = useCallback(
    (handle: TourHandle) => {
      if (chosenTourIds.includes(handle.documentId)) removeTour(handle.documentId)
      else setTours((current) => [...current, handle])
    },
    [chosenTourIds, removeTour],
  )

  return (
    <Flex height="fill" style={{minHeight: '100vh'}}>
      <Card borderRight style={{width: 360, flexShrink: 0}} overflow="auto">
        <Stack gap={4} padding={4}>
          <Stack gap={3}>
            <Heading size={1}>Tours</Heading>
            <Text size={1} muted>
              Source language: {SOURCE_LANGUAGE.title}
            </Text>
          </Stack>
          <TourFilters filters={filters} onChange={setFilters} />
          <Suspense fallback={<Loading />}>
            <TourList filters={deferredFilters} chosenTourIds={chosenTourIds} onToggle={toggleTour} />
          </Suspense>
        </Stack>
      </Card>
      <Box flex={1} overflow="auto">
        <Stack gap={4} padding={4}>
          <Flex align="center" justify="space-between" gap={3}>
            <Stack gap={3}>
              <Heading size={1}>Translation export</Heading>
              <Text size={1} muted>
                Tick the documents to send to each language. Each language becomes one XLIFF 1.2
                file.
              </Text>
            </Stack>
            <ExportButton selection={selection} />
          </Flex>
          <SelectionMatrix
            tours={tours}
            documentIds={documentIds}
            selection={selection}
            onSelect={handleSelect}
            onDocuments={handleDocuments}
            onRemove={removeTour}
          />
        </Stack>
      </Box>
    </Flex>
  )
}
