import {useDocumentProjection} from '@sanity/sdk-react'
import type {TourHandle} from '../handles'
import {Badge, Flex, Spinner, Stack, Text} from '@sanity/ui'
import {
  COGNITIVE_LEVELS,
  PERSPECTIVE,
  SOURCE_LANGUAGE,
  TARGET_LANGUAGES,
  TOUR_TYPES,
  titleFor,
} from '../config'
import {TOUR_DETAIL_PROJECTION} from '../queries'

const LANGUAGES = [SOURCE_LANGUAGE, ...TARGET_LANGUAGES]
const CARD_WIDTH = 320

interface TourHoverCardProps {
  handle: TourHandle
}

export function TourHoverCardFallback() {
  return (
    <Flex justify="center" padding={4} style={{width: CARD_WIDTH}}>
      <Spinner muted />
    </Flex>
  )
}

function Section({label, children}: {label: string; children: React.ReactNode}) {
  return (
    <Stack gap={2}>
      <Text size={0} weight="semibold" muted>
        {label}
      </Text>
      {children}
    </Stack>
  )
}

export function TourHoverCard({handle}: TourHoverCardProps) {
  const {data} = useDocumentProjection({
    ...handle,
    perspective: PERSPECTIVE,
    projection: TOUR_DETAIL_PROJECTION,
  })

  const rooms = [
    ...new Map((data?.rooms ?? []).filter((room) => room !== null).map((room) => [room._id, room])).values(),
  ]
  const languages = new Set([SOURCE_LANGUAGE.id, ...(data?.languages ?? [])])
  const updatedAt = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleDateString(undefined, {dateStyle: 'medium'})
    : undefined

  return (
    <Stack gap={4} padding={2} style={{width: CARD_WIDTH}}>
      <Stack gap={2}>
        <Text size={1} weight="semibold">
          {data?.name ?? 'Untitled tour'}
        </Text>
        <Text size={1} muted>
          {data?.procedureName ?? 'No procedure'}
        </Text>
      </Stack>

      <Flex gap={1} wrap="wrap">
        <Badge fontSize={0}>{titleFor(TOUR_TYPES, data?.tourType)}</Badge>
        <Badge fontSize={0} tone="primary">
          {titleFor(COGNITIVE_LEVELS, data?.cognitiveLevel)}
        </Badge>
      </Flex>

      {data?.description && (
        <Section label="Description">
          <Text size={1}>{data.description}</Text>
        </Section>
      )}

      <Section label={`Rooms (${rooms.length})`}>
        {rooms.length > 0 ? (
          <Stack gap={2} as="ol" style={{margin: 0, paddingLeft: 16}}>
            {rooms.map((room) => (
              <Text key={room._id} as="li" size={1}>
                {room.name ?? 'Untitled room'}
              </Text>
            ))}
          </Stack>
        ) : (
          <Text size={1} muted>
            No rooms yet
          </Text>
        )}
      </Section>

      <Section label="Languages">
        <Flex gap={1} wrap="wrap">
          {LANGUAGES.map((language) => (
            <Badge
              key={language.id}
              fontSize={0}
              tone={languages.has(language.id) ? 'positive' : 'default'}
            >
              {language.title}
              {languages.has(language.id) ? '' : ' (not translated)'}
            </Badge>
          ))}
        </Flex>
      </Section>

      {updatedAt && (
        <Text size={0} muted>
          Last updated {updatedAt}
        </Text>
      )}
    </Stack>
  )
}
