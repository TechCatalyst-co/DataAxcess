import { X } from '@phosphor-icons/react'
import type { RefObject } from 'react'

type SearchClearButtonProps = {
  /** Hidden when the search box is empty. */
  visible: boolean
  onClear: () => void
  /** Search input to refocus after clearing, so the user can type again. */
  inputRef?: RefObject<HTMLInputElement | null>
  className?: string
}

export function SearchClearButton({ visible, onClear, inputRef, className = 'search-clear' }: SearchClearButtonProps) {
  if (!visible) return null
  return (
    <button
      type="button"
      className={className}
      aria-label="Clear search"
      title="Clear search"
      onClick={() => {
        onClear()
        inputRef?.current?.focus()
      }}
    >
      <X aria-hidden="true" weight="bold" />
    </button>
  )
}
