import { useRef } from 'react'
import { useFitLine } from '../../hooks/useFitLine'
import { useLang } from '../../i18n'
import { Lines } from '../ui/Lines'
import { Reveal } from '../ui/Reveal'
import './Philosophy.css'

/**
 * The philosophy as one statement, set like an edit: the first line is sliced
 * by a razor cut (the halves slip apart as it scrolls in), and the second line
 * is what the cut leaves you with. Hazem's paragraph and signature follow.
 */
export function Philosophy() {
  const { copy } = useLang()
  const p = copy.philosophy
  const leadRef = useRef<HTMLSpanElement>(null)
  const punchRef = useRef<HTMLSpanElement>(null)

  useFitLine(leadRef, p.lead.join(' '))
  useFitLine(punchRef, p.punch.join(' '))

  return (
    <section id="philosophy" className="section philosophy" aria-labelledby="philosophy-title">
      <div className="shell philosophy__shell">
        <Reveal className="philosophy__statement">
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
              </span>
            </span>{' '}
            <span className="philosophy__punch" ref={punchRef}>
              <Lines parts={p.punch} />
            </span>
          </h2>
        </Reveal>

        <Reveal className="philosophy__note" delay={140}>
          <p className="philosophy__signature">{copy.hero.brand}</p>
          <p className="philosophy__body">
            {p.body}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
