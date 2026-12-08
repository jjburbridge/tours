import {Checkbox} from '@sanity/ui'
import type {GroupState} from '../selection'

interface GroupCheckboxProps {
  label: string
  state: GroupState
  disabled?: boolean
  onChange: (checked: boolean) => void
}

export function GroupCheckbox({label, state, disabled, onChange}: GroupCheckboxProps) {
  return (
    <Checkbox
      aria-label={label}
      title={label}
      checked={state === 'all'}
      indeterminate={state === 'some'}
      disabled={disabled}
      onChange={() => onChange(state !== 'all')}
    />
  )
}
