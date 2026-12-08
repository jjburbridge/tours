import {SearchIcon} from '@sanity/icons/Search'
import {Select, Stack, Text, TextInput} from '@sanity/ui'
import {COGNITIVE_LEVELS, TOUR_TYPES, type Option} from '../config'

export interface Filters {
  tourType: string
  cognitiveLevel: string
  procedure: string
}

export const EMPTY_FILTERS: Filters = {tourType: '', cognitiveLevel: '', procedure: ''}

interface TourFiltersProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: Option[]
  onChange: (value: string) => void
}) {
  return (
    <Stack gap={2}>
      <Text size={1} weight="medium">
        {label}
      </Text>
      <Select value={value} onChange={(event) => onChange(event.currentTarget.value)}>
        <option value="">All</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.title}
          </option>
        ))}
      </Select>
    </Stack>
  )
}

export function TourFilters({filters, onChange}: TourFiltersProps) {
  return (
    <Stack gap={3}>
      <Stack gap={2}>
        <Text size={1} weight="medium">
          Procedure
        </Text>
        <TextInput
          icon={SearchIcon}
          placeholder="Search by procedure name"
          value={filters.procedure}
          onChange={(event) => onChange({...filters, procedure: event.currentTarget.value})}
        />
      </Stack>
      <FilterSelect
        label="Type"
        value={filters.tourType}
        options={TOUR_TYPES}
        onChange={(tourType) => onChange({...filters, tourType})}
      />
      <FilterSelect
        label="Cognitive level"
        value={filters.cognitiveLevel}
        options={COGNITIVE_LEVELS}
        onChange={(cognitiveLevel) => onChange({...filters, cognitiveLevel})}
      />
    </Stack>
  )
}
