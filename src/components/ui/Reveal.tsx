import { useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { observe } from '../../lib/observe'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Stagger in milliseconds. */
  delay?: number
}

/**
 * Fades its children in the first time they scroll into view.
 * Toggles a data attribute directly: revealing never re-renders React.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const stop = observe(
      el,
      (entry) => {
        if (!entry.isIntersecting) return
        el.dataset.revealed = ''
        stop()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    return stop
  }, [])

  return (
    <div
      ref={ref}
      className={className ? `reveal ${className}` : 'reveal'}
      style={delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined}
    >
      {children}
    </div>
  )
}
