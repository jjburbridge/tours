import {useDocuments} from '@sanity/sdk-react'
import type {TourHandle} from '../handles'
import {Button, Card, Stack, Text} from '@sanity/ui'
import {Suspense} from 'react'
import {PERSPECTIVE, SOURCE_LANGUAGE} from '../config'
import {TOUR_FILTER} from '../queries'
import {resources} from '../resources'
import type {Filters} from './TourFilters'
import {TourListItem, TourListItemFallback} from './TourListItem'

interface TourListProps {
  filters: Filters
  chosenTourIds: readonly string[]
  onToggle: (handle: TourHandle) => void
}

export function TourList({filters, chosenTourIds, onToggle}: TourListProps) {
  const procedure = filters.procedure.trim()
  const {data, count, hasMore, loadMore, isPending} = useDocuments({
    ...resources.production,
    documentType: 'tourDoc',
    perspective: PERSPECTIVE,
    filter: TOUR_FILTER,
    params: {
      sourceLanguage: SOURCE_LANGUAGE.id,
      tourType: filters.tourType,
      cognitiveLevel: filters.cognitiveLevel,
      procedure: procedure ? `${procedure}*` : '',
    },
    orderings: [{field: 'name', direction: 'asc'}],
    batchSize: 30,
  })

  return (
    <Stack gap={2} style={{opacity: isPending ? 0.6 : 1}}>
      <Text size={1} muted>
        {count} {count === 1 ? 'tour' : 'tours'}
      </Text>
      {data.length === 0 && (
        <Card padding={3} radius={2} tone="transparent" border>
          <Text size={1} muted>
            No tours match these filters.
          </Text>
        </Card>
      )}
      {data.map((handle) => (
        <Suspense key={handle.documentId} fallback={<TourListItemFallback />}>
          <TourListItem
            handle={handle}
            chosen={chosenTourIds.includes(handle.documentId)}
            onToggle={onToggle}
          />
        </Suspense>
      ))}
      {hasMore && (
        <Button mode="ghost" text="Load more" onClick={loadMore} disabled={isPending} />
      )}
    </Stack>
  )
}
