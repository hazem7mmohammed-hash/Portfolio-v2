import { PROCESS } from '../../content/copy'
import { useLang } from '../../i18n'
import { IconStar } from '../ui/icons'
import { Reveal } from '../ui/Reveal'
import { SectionHeader } from '../ui/SectionHeader'
import './Process.css'

export function Process() {
  const { copy, lang } = useLang()

  return (
    <section id="process" className="section process" aria-labelledby="process-title">
      <div className="shell">
        <SectionHeader
          id="process-title"
          eyebrow={copy.process.eyebrow}
          title={copy.process.title}
          subtitle={copy.process.subtitle}
        />
        <ol className="process__list">
          {PROCESS.map((step, index) => (
            <li key={step.id} className="process__item">
              <Reveal className="process__row" delay={index * 70}>
                <span className="process__icon" aria-hidden="true">
                  <IconStar size={13} />
                </span>
                <span className="process__number">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="process__title">{step.title[lang]}</h3>
                  <p className="process__body" dir="auto">
                    {step.body[lang]}
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
