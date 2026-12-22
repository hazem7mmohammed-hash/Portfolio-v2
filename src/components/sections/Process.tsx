import { useRef } from 'react'
import { PROCESS } from '../../content/copy'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { SectionHeader } from '../ui/SectionHeader'
import './Process.css'

/** Five steps, one at a time: a red line comes down beside them and lights each one as it gets there. */
export function Process() {
  const { copy, lang } = useLang()
  const listRef = useRef<HTMLOListElement>(null)

  useGSAP(
    () => {
      const list = listRef.current
      if (!list || prefersReducedMotion()) return
      const steps = Array.from(list.children) as HTMLElement[]
      steps.forEach((step) => delete step.dataset.lit)
      gsap.fromTo(
        list,
        { '--drawn': 0 },
        {
          '--drawn': 1,
          ease: 'none',
          scrollTrigger: {
            trigger: list,
            start: 'top 70%',
            end: 'bottom 62%',
            scrub: 0.4,
          },
          onUpdate() {
            const drawn = this.progress() * steps.length
            steps.forEach((step, index) => step.toggleAttribute('data-lit', drawn > index + 0.25))
          },
        },
      )
    },
    { scope: listRef },
  )

  return (
    <section id="process" className="section" aria-labelledby="process-title">
      <div className="shell process__shell">
        <SectionHeader id="process-title" title={copy.process.title} />
        <ol className="process" ref={listRef}>
          {PROCESS.map((step) => (
            <li key={step.id} className="process__step" data-lit>
              <h3 className="process__title">{step.title[lang]}</h3>
              <p className="process__body">{step.body[lang]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
