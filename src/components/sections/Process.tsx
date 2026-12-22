import { useRef } from 'react'
import { PROCESS } from '../../content/copy'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { IconDeliver, IconDiscover, IconEdit, IconPlan, IconRefine } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import './Process.css'

const ICONS = [IconDiscover, IconPlan, IconEdit, IconRefine, IconDeliver]

/** Five steps, one at a time: a red line comes down through their icons and lights each one as it gets there. */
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
            const drawn = this.progress() * list.offsetHeight
            steps.forEach((step) => step.toggleAttribute('data-lit', drawn > step.offsetTop))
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
          {PROCESS.map((step, index) => {
            const Icon = ICONS[index]
            return (
              <li key={step.id} className="process__step" data-lit>
                <span className="process__icon">
                  <Icon size={36} />
                </span>
                <div>
                  <h3 className="process__title">{step.title[lang]}</h3>
                  <p className="process__body">{step.body[lang]}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
