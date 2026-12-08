import {CloseIcon} from '@sanity/icons/Close'
import {useDocumentProjection} from '@sanity/sdk-react'
import type {TourHandle} from '../handles'
import {Badge, Button, Card, Checkbox, Flex, Stack, Text} from '@sanity/ui'
import {useEffect, useMemo} from 'react'
import {DOCUMENT_TYPE_TITLES, PERSPECTIVE, TARGET_LANGUAGE_IDS, TARGET_LANGUAGES} from '../config'
import {TOUR_TREE_PROJECTION} from '../queries'
import {groupState, isSelected, type Selection} from '../selection'
import {GroupCheckbox} from './GroupCheckbox'
import {MatrixRow} from './MatrixRow'

interface TourGroupProps {
  handle: TourHandle
  selection: Selection
  onSelect: (documentIds: readonly string[], languages: readonly string[], checked: boolean) => void
  onDocuments: (tourId: string, documentIds: string[]) => void
  onRemove: (tourId: string) => void
}

export function TourGroupFallback() {
  return <Card padding={4} radius={2} border style={{height: 160}} />
}

export function TourGroup({handle, selection, onSelect, onDocuments, onRemove}: TourGroupProps) {
  const {data} = useDocumentProjection({
    ...handle,
    perspective: PERSPECTIVE,
    projection: TOUR_TREE_PROJECTION,
  })

  const documents = useMemo(() => {
    const seen = new Set<string>()
    return (data?.documents ?? []).filter((document) => {
      if (seen.has(document._id)) return false
      seen.add(document._id)
      return true
    })
  }, [data?.documents])

  const documentIds = useMemo(() => documents.map((document) => document._id), [documents])

  useEffect(() => {
    onDocuments(handle.documentId, documentIds)
  }, [handle.documentId, documentIds, onDocuments])

  const tourName = data?.name ?? 'Untitled tour'

  return (
    <Card radius={2} border overflow="hidden">
      <MatrixRow
        tone="transparent"
        label={
          <Flex gap={3} align="center">
            <GroupCheckbox
              label={`Select every document in ${tourName} for every language`}
              state={groupState(selection, documentIds, TARGET_LANGUAGE_IDS)}
              onChange={(checked) => onSelect(documentIds, TARGET_LANGUAGE_IDS, checked)}
            />
            <Stack gap={2} flex={1}>
              <Text size={1} weight="semibold" textOverflow="ellipsis">
                {tourName}
              </Text>
              <Text size={0} muted>
                {documents.length} documents
              </Text>
            </Stack>
          </Flex>
        }
        type={
          <Button
            icon={CloseIcon}
            mode="bleed"
            fontSize={1}
            padding={2}
            text="Remove"
            onClick={() => onRemove(handle.documentId)}
          />
        }
        cells={TARGET_LANGUAGES.map((language) => (
          <GroupCheckbox
            key={language.id}
            label={`Select every document in ${tourName} for ${language.title}`}
            state={groupState(selection, documentIds, [language.id])}
            onChange={(checked) => onSelect(documentIds, [language.id], checked)}
          />
        ))}
      />
      {documents.map((document) => (
        <MatrixRow
          key={document._id}
          borderTop
          label={
            <Text size={1} textOverflow="ellipsis">
              {document.label ?? 'Untitled'}
            </Text>
          }
          type={<Badge fontSize={0}>{DOCUMENT_TYPE_TITLES[document._type] ?? document._type}</Badge>}
          cells={TARGET_LANGUAGES.map((language) => (
            <Checkbox
              key={language.id}
              aria-label={`Translate ${document.label ?? document._id} to ${language.title}`}
              checked={isSelected(selection, document._id, language.id)}
              onChange={(event) =>
                onSelect([document._id], [language.id], event.currentTarget.checked)
              }
            />
          ))}
        />
      ))}
    </Card>
  )
}
