import { useCallback, useRef } from 'react'
import { useFitLine } from '../../hooks/useFitLine'
import { useLang } from '../../i18n'
import type { Travel } from '../../lib/depth'
import { Depth } from '../depth/Depth'
import { Lines } from '../ui/Lines'
import './Philosophy.css'

/**
 * The philosophy as one statement, set like an edit: the first line is sliced
 * by a razor cut (the halves slip apart as you arrive), and the second line
 * is what the cut leaves you with. Hazem's paragraph and signature follow.
 */
export function Philosophy() {
  const { copy } = useLang()
  const p = copy.philosophy
  const leadRef = useRef<HTMLSpanElement>(null)
  const punchRef = useRef<HTMLSpanElement>(null)
  const statementRef = useRef<HTMLDivElement>(null)

  useFitLine(leadRef, p.lead.join(' '))
  useFitLine(punchRef, p.punch.join(' '))

  const onTravel = useCallback(({ enter }: Travel) => {
    statementRef.current?.toggleAttribute('data-cut', enter > 0.8)
  }, [])

  return (
    <Depth id="philosophy" labelledBy="philosophy-title" onTravel={onTravel}>
      <div className="shell philosophy__shell">
        <div className="philosophy__statement" ref={statementRef}>
          <h2 id="philosophy-title" className="philosophy__title">
            <span className="philosophy__cut" ref={leadRef}>
              {/* The line is drawn twice: each copy shows one half of the slice. */}
              <span className="philosophy__half philosophy__half--top" aria-hidden="true">
                <Lines parts={p.lead} />
              </span>
              <span className="philosophy__half philosophy__half--bottom">
                <Lines parts={p.lead} />
              </span>
              <span className="philosophy__razor" aria-hidden="true">
                <span>{p.cut}</span>
                <i className="philosophy__perch" data-perch />
              </span>
            </span>{' '}
            <span className="philosophy__punch" ref={punchRef}>
              <Lines parts={p.punch} />
            </span>
          </h2>
        </div>

        <div className="philosophy__note">
          <p className="philosophy__signature">
            {copy.hero.brand}
            <span className="perch" data-perch aria-hidden="true" />
          </p>
          <p className="philosophy__body">
            {p.body}
          </p>
        </div>
      </div>
    </Depth>
  )
}
