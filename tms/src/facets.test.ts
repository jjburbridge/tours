import {describe, expect, it} from 'vitest'
import {facetOptions, formatValue} from './facets'

describe('formatValue', () => {
  it('turns stored camelCase values into readable labels', () => {
    expect(formatValue('dayOfProcedure')).toBe('Day of procedure')
    expect(formatValue('easyRead')).toBe('Easy read')
    expect(formatValue('standard')).toBe('Standard')
  })

  it('keeps hyphens and handles empty values', () => {
    expect(formatValue('pre-procedure')).toBe('Pre-procedure')
    expect(formatValue(null)).toBe('')
  })
})

describe('facetOptions', () => {
  it('lists each distinct value once with how many documents use it, sorted by label', () => {
    expect(facetOptions(['recovery', 'preProcedure', 'recovery', null, ''])).toEqual([
      {value: 'preProcedure', title: 'Pre procedure', count: 1},
      {value: 'recovery', title: 'Recovery', count: 2},
    ])
  })
})
