import {Box, Card, type CardTone} from '@sanity/ui'
import type {ReactNode} from 'react'
import {TARGET_LANGUAGES} from '../config'

const GRID_TEMPLATE = `minmax(0, 1fr) 120px repeat(${TARGET_LANGUAGES.length}, 96px)`

interface MatrixRowProps {
  label: ReactNode
  type?: ReactNode
  cells: ReactNode[]
  tone?: CardTone
  borderTop?: boolean
}

export function MatrixRow({label, type, cells, tone = 'default', borderTop}: MatrixRowProps) {
  return (
    <Card
      tone={tone}
      paddingX={3}
      paddingY={2}
      borderTop={borderTop}
      style={{display: 'grid', gridTemplateColumns: GRID_TEMPLATE, alignItems: 'center', gap: 12}}
    >
      <Box style={{minWidth: 0}}>{label}</Box>
      <Box>{type}</Box>
      {TARGET_LANGUAGES.map((language, index) => (
        <Box key={language.id} style={{justifySelf: 'center'}}>
          {cells[index]}
        </Box>
      ))}
    </Card>
  )
}
