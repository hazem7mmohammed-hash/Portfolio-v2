import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { addRoom } from '../../lib/depth'
import type { Travel } from '../../lib/depth'
import './Depth.css'

interface DepthProps {
  id: string
  className?: string
  /** The id of the title inside. */
  labelledBy?: string
  label?: string
  /** How long the room holds still: in screens, or a function that measures it in px ("1200px"). */
  hold?: number | (() => string)
  /** The opening frame: nothing to arrive from, and it leaves through a portal of its own. */
  first?: boolean
  /** The star does not open: its red fills the screen, and that is the room. */
  flood?: boolean
  onTravel?: (travel: Travel) => void
  data?: Record<`data-${string}`, string | undefined>
  children: ReactNode
}

/** A section you travel to. See lib/depth.ts for how the page moves. */
export function Depth({ id, className, labelledBy, label, hold = 0.6, first = false, flood = false, onTravel, data, children }: DepthProps) {
  const trackRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const portalRef = useRef<SVGSVGElement>(null)
  const latest = useRef({ hold, onTravel })
  latest.current = { hold, onTravel }

  useLayoutEffect(() => {
    const [track, stage, body] = [trackRef.current, stageRef.current, bodyRef.current]
    if (!track || !stage || !body) return
    return addRoom({
      track,
      stage,
      body,
      portal: portalRef.current,
      leaves: first,
      floods: flood,
      hold: () => {
        const wanted = latest.current.hold
        return typeof wanted === 'function' ? wanted() : wanted
      },
      onTravel: (travel) => latest.current.onTravel?.(travel),
    })
  }, [first, flood])

  return (
    <section id={id} ref={trackRef} className="depth" aria-labelledby={labelledBy} aria-label={label} {...data}>
      <div className={flood ? 'depth__stage depth__stage--flood' : 'depth__stage'} ref={stageRef}>
        {!first && (
          <svg className="depth__portal" ref={portalRef} aria-hidden="true">
            <path className="depth__band" />
            {!flood && <path className="depth__hole" />}
          </svg>
        )}
        {flood && <div className="depth__flood" />}
        <div className={`depth__body${className ? ` ${className}` : ''}`} ref={bodyRef}>
          {children}
        </div>
      </div>
    </section>
  )
}
