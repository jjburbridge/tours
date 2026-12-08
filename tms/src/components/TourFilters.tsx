import {SearchIcon} from '@sanity/icons/Search'
import {useQuery} from '@sanity/sdk-react'
import {Select, Stack, Text, TextInput} from '@sanity/ui'
import {Suspense} from 'react'
import {PERSPECTIVE, SOURCE_LANGUAGE} from '../config'
import {facetOptions, type FacetOption} from '../facets'
import {TOUR_FILTER_VALUES_QUERY} from '../queries'
import {resources} from '../resources'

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
  disabled,
  onChange,
}: {
  label: string
  value: string
  options: FacetOption[]
  disabled?: boolean
  onChange?: (value: string) => void
}) {
  return (
    <Stack gap={2}>
      <Text size={1} weight="medium">
        {label}
      </Text>
      <Select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange?.(event.currentTarget.value)}
      >
        <option value="">All</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.title} ({option.count})
          </option>
        ))}
      </Select>
    </Stack>
  )
}

function FilterSelectsFallback() {
  return (
    <>
      <FilterSelect label="Type" value="" options={[]} disabled />
      <FilterSelect label="Cognitive level" value="" options={[]} disabled />
    </>
  )
}

function FilterSelects({filters, onChange}: TourFiltersProps) {
  const {data} = useQuery({
    ...resources.production,
    perspective: PERSPECTIVE,
    query: TOUR_FILTER_VALUES_QUERY,
    params: {sourceLanguage: SOURCE_LANGUAGE.id},
  })

  return (
    <>
      <FilterSelect
        label="Type"
        value={filters.tourType}
        options={facetOptions(data.tourTypes)}
        onChange={(tourType) => onChange({...filters, tourType})}
      />
      <FilterSelect
        label="Cognitive level"
        value={filters.cognitiveLevel}
        options={facetOptions(data.cognitiveLevels)}
        onChange={(cognitiveLevel) => onChange({...filters, cognitiveLevel})}
      />
    </>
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
      <Suspense fallback={<FilterSelectsFallback />}>
        <FilterSelects filters={filters} onChange={onChange} />
      </Suspense>
    </Stack>
  )
}
