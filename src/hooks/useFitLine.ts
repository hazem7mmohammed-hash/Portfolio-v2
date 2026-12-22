import { useLayoutEffect } from 'react'
import type { RefObject } from 'react'

/**
 * Sizes a headline so its widest line fills its container's width exactly.
 *
 * Text width grows in step with font size, so one measurement is enough: the
 * result is written to `--fit` in cqi and CSS keeps it right at every width.
 * It measures again at the breakpoint, where the text breaks differently.
 * The container needs `container-type: inline-size`.
 */
export function useFitLine(ref: RefObject<HTMLElement | null>, text: string) {
  useLayoutEffect(() => {
    const line = ref.current
    if (!line) return
    let disposed = false
    const fit = () => {
      if (disposed) return
      line.style.fontSize = '100px'
      const width = line.getBoundingClientRect().width
      line.style.fontSize = ''
      if (width > 0) line.style.setProperty('--fit', `${(10000 / width).toFixed(3)}cqi`)
    }
    fit()
    void document.fonts.ready.then(fit)
    const breakpoint = window.matchMedia('(max-width: 900px)')
    breakpoint.addEventListener('change', fit)
    return () => {
      disposed = true
      breakpoint.removeEventListener('change', fit)
    }
  }, [ref, text])
}
