import { PROFILE } from '../../content/profile'
import { useLang } from '../../i18n'
import { IconStar } from '../ui/icons'
import { Reveal } from '../ui/Reveal'
import './Philosophy.css'

export function Philosophy() {
  const { copy } = useLang()

  return (
    <section id="philosophy" className="section philosophy" aria-labelledby="philosophy-title">
      <div className="shell">
        <Reveal className="philosophy__panel">
          <span className="philosophy__mark" aria-hidden="true">
            “
          </span>
          <div>
            <p className="eyebrow">{copy.philosophy.eyebrow}</p>
            <h2 id="philosophy-title" className="section-title philosophy__title">
              {copy.philosophy.title}
            </h2>
            <blockquote className="philosophy__quote" dir="auto">
              {copy.philosophy.body}
            </blockquote>
            <p className="philosophy__small" dir="auto">
              {copy.philosophy.small}
            </p>
          </div>
          <p className="philosophy__signature">
            <IconStar />
            <strong>{PROFILE.name}</strong>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
