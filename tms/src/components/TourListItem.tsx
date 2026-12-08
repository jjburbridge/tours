import {useDocumentProjection} from '@sanity/sdk-react'
import type {TourHandle} from '../handles'
import {Badge, Card, Checkbox, Flex, Stack, Text} from '@sanity/ui'
import {Tooltip} from '@sanity/ui/tooltip'
import {Suspense, useRef, useState} from 'react'
import {COGNITIVE_LEVELS, PERSPECTIVE, TOUR_TYPES, titleFor} from '../config'
import {TOUR_ROW_PROJECTION} from '../queries'
import {TourHoverCard, TourHoverCardFallback} from './TourHoverCard'

interface TourListItemProps {
  handle: TourHandle
  chosen: boolean
  onToggle: (handle: TourHandle) => void
}

export function TourListItemFallback() {
  return <Card padding={3} radius={2} border style={{height: 74}} />
}

export function TourListItem({handle, chosen, onToggle}: TourListItemProps) {
  const ref = useRef<HTMLLabelElement>(null)
  // Tooltip pre-renders hidden content, so only mount the details once someone shows interest
  const [showDetails, setShowDetails] = useState(false)
  const {data} = useDocumentProjection({
    ...handle,
    perspective: PERSPECTIVE,
    ref,
    projection: TOUR_ROW_PROJECTION,
  })

  return (
    <Tooltip
      placement="right"
      fallbackPlacements={['left', 'bottom']}
      portal
      padding={3}
      delay={{open: 400, close: 100}}
      content={
        showDetails ? (
          <Suspense fallback={<TourHoverCardFallback />}>
            <TourHoverCard handle={handle} />
          </Suspense>
        ) : (
          <TourHoverCardFallback />
        )
      }
    >
      <div onMouseEnter={() => setShowDetails(true)} onFocus={() => setShowDetails(true)}>
        <Card
          ref={ref}
          as="label"
          padding={3}
          radius={2}
          border
          tone={chosen ? 'primary' : 'default'}
          style={{cursor: 'pointer'}}
        >
          <Flex gap={3} align="flex-start">
            <Checkbox checked={chosen} onChange={() => onToggle(handle)} />
            <Stack gap={2} flex={1}>
              <Text size={1} weight="medium" textOverflow="ellipsis">
                {data?.name ?? 'Untitled tour'}
              </Text>
              <Text size={1} muted textOverflow="ellipsis">
                {data?.procedureName ?? 'No procedure'}
              </Text>
              <Flex gap={1} wrap="wrap">
                <Badge fontSize={0}>{titleFor(TOUR_TYPES, data?.tourType)}</Badge>
                <Badge fontSize={0} tone="primary">
                  {titleFor(COGNITIVE_LEVELS, data?.cognitiveLevel)}
                </Badge>
              </Flex>
            </Stack>
          </Flex>
        </Card>
      </div>
    </Tooltip>
  )
}
