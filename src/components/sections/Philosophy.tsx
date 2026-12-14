import { useLang } from '../../i18n'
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

  return (
    <section id="philosophy" className="section philosophy" aria-labelledby="philosophy-title">
      <div className="shell philosophy__shell">
        <p className="eyebrow">{p.eyebrow}</p>

        <Reveal className="philosophy__statement">
          <h2 id="philosophy-title" className="philosophy__title">
            <span className="philosophy__cut">
              {/* The line is drawn twice: each copy shows one half of the slice. */}
              <span className="philosophy__half philosophy__half--top" aria-hidden="true">
                {p.lead}
              </span>
              <span className="philosophy__half philosophy__half--bottom">{p.lead}</span>
              <span className="philosophy__razor" aria-hidden="true">
                <span>{p.cut}</span>
              </span>
            </span>{' '}
            <span className="philosophy__punch">{p.punch}</span>
          </h2>
        </Reveal>

        <Reveal className="philosophy__note" delay={140}>
          <p className="philosophy__signature">{copy.hero.brand}</p>
          <p className="philosophy__body" dir="auto">
            {p.body}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
