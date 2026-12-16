import { useCallback, useLayoutEffect, useRef, useState, type SetStateAction } from 'react'

const MIN_ROWS = 3
const MAX_ROWS = 100 // the API rejects larger pages

/**
 * Picks a page size so a paged table fills the space it's given without the page scrolling.
 * Attach `tableRef` to the table's scroll container: a box whose height comes from the layout
 * (flex: 1; min-height: 0), not from its rows. `pageSize` is null until the first measurement.
 * When the window resizes, the page changes so the first row on screen stays in view.
 */
export function useFitPaging(fallbackRowHeight = 60) {
  const tableRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<{ page: number; pageSize: number | null }>({ page: 1, pageSize: null })

  useLayoutEffect(() => {
    const box = tableRef.current
    if (!box) return
    const measure = () => {
      const headerHeight = box.querySelector('thead')?.getBoundingClientRect().height ?? 0
      const rowHeight = box.querySelector<HTMLElement>('tbody tr[data-row]')?.getBoundingClientRect().height || fallbackRowHeight
      const size = Math.min(MAX_ROWS, Math.max(MIN_ROWS, Math.floor((box.clientHeight - headerHeight) / rowHeight)))
      setState((current) => current.pageSize === size ? current : {
        pageSize: size,
        page: current.pageSize ? Math.floor(((current.page - 1) * current.pageSize) / size) + 1 : current.page,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    // Re-measure once real rows render, in case they're taller or shorter than the fallback.
    const table = box.querySelector('table')
    if (table) observer.observe(table)
    return () => observer.disconnect()
  }, [fallbackRowHeight])

  const setPage = useCallback((update: SetStateAction<number>) => {
    setState((current) => ({ ...current, page: typeof update === 'function' ? update(current.page) : update }))
  }, [])

  return { tableRef, page: state.page, pageSize: state.pageSize, setPage }
}
