import type {TourHandle} from '../handles'
import {Card, Flex, Stack, Text} from '@sanity/ui'
import {Suspense} from 'react'
import {TARGET_LANGUAGES} from '../config'
import {groupState, type Selection} from '../selection'
import {GroupCheckbox} from './GroupCheckbox'
import {MatrixRow} from './MatrixRow'
import {TourGroup, TourGroupFallback} from './TourGroup'

interface SelectionMatrixProps {
  tours: TourHandle[]
  documentIds: readonly string[]
  selection: Selection
  onSelect: (documentIds: readonly string[], languages: readonly string[], checked: boolean) => void
  onDocuments: (tourId: string, documentIds: string[]) => void
  onRemove: (tourId: string) => void
}

export function SelectionMatrix({
  tours,
  documentIds,
  selection,
  onSelect,
  onDocuments,
  onRemove,
}: SelectionMatrixProps) {
  if (tours.length === 0) {
    return (
      <Card padding={5} radius={2} border tone="transparent">
        <Stack gap={3}>
          <Text weight="semibold">No tours chosen</Text>
          <Text size={1} muted>
            Choose one or more tours on the left to pick which of their documents to send for
            translation.
          </Text>
        </Stack>
      </Card>
    )
  }

  return (
    <Stack gap={3}>
      <Card radius={2} border>
        <MatrixRow
          label={
            <Text size={1} weight="semibold">
              {documentIds.length} documents in {tours.length}{' '}
              {tours.length === 1 ? 'tour' : 'tours'}
            </Text>
          }
          cells={TARGET_LANGUAGES.map((language) => (
            <Flex key={language.id} direction="column" align="center" gap={2}>
              <Text size={1} weight="semibold">
                {language.title}
              </Text>
              <GroupCheckbox
                label={`Select every document for ${language.title}`}
                state={groupState(selection, documentIds, [language.id])}
                onChange={(checked) => onSelect(documentIds, [language.id], checked)}
              />
            </Flex>
          ))}
        />
      </Card>
      {tours.map((tour) => (
        <Suspense key={tour.documentId} fallback={<TourGroupFallback />}>
          <TourGroup
            handle={tour}
            selection={selection}
            onSelect={onSelect}
            onDocuments={onDocuments}
            onRemove={onRemove}
          />
        </Suspense>
      ))}
    </Stack>
  )
}
