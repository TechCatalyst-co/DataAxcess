type PaginationProps = {
  page: number
  totalPages: number | undefined
  /** Disables every control, e.g. while a page is loading or before data arrives. */
  disabled?: boolean
  onPageChange: (page: number) => void
  className?: string
  buttonClassName?: string
  labelClassName?: string
}

export function Pagination({
  page,
  totalPages,
  disabled = false,
  onPageChange,
  className = 'pagination',
  buttonClassName = 'button secondary',
  labelClassName,
}: PaginationProps) {
  const lastPage = Math.max(1, totalPages ?? 1)
  const atFirst = disabled || page <= 1
  const atLast = disabled || totalPages === undefined || page >= lastPage

  return (
    <nav className={className} aria-label="Pagination">
      <button type="button" className={buttonClassName} disabled={atFirst} onClick={() => onPageChange(1)} aria-label="First page">« First</button>
      <button type="button" className={buttonClassName} disabled={atFirst} onClick={() => onPageChange(Math.max(1, page - 1))} aria-label="Previous page">← Previous</button>
      <span className={labelClassName} aria-current="page">Page {page} of {lastPage}</span>
      <button type="button" className={buttonClassName} disabled={atLast} onClick={() => onPageChange(Math.min(lastPage, page + 1))} aria-label="Next page">Next →</button>
      <button type="button" className={buttonClassName} disabled={atLast} onClick={() => onPageChange(lastPage)} aria-label="Last page">Last »</button>
    </nav>
  )
}
