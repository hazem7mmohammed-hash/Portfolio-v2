import { useRef } from 'react'
import { PROCESS } from '../../content/copy'
import { useLang } from '../../i18n'
import type { Travel } from '../../lib/depth'
import { Depth } from '../depth/Depth'
import { IconDeliver, IconDiscover, IconEdit, IconPlan, IconRefine } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import './Process.css'

const ICONS = [IconDiscover, IconPlan, IconEdit, IconRefine, IconDeliver]

/** Five steps, one at a time: a red line comes down through their icons and lights each one as it gets there. */
export function Process() {
  const { copy, lang } = useLang()
  const listRef = useRef<HTMLOListElement>(null)

  // The line comes down as the room arrives and goes on while it holds.
  const onTravel = ({ enter, hold }: Travel) => {
    const list = listRef.current
    if (!list) return
    const drawn = Math.max(0, (enter - 0.7) / 0.3) * 0.12 + Math.min(1, hold / 0.86) * 0.88
    list.style.setProperty('--drawn', drawn.toFixed(4))
    const reached = drawn * list.offsetHeight
    for (const step of Array.from(list.children) as HTMLElement[]) step.toggleAttribute('data-lit', reached > step.offsetTop)
  }

  return (
    <Depth id="process" labelledBy="process-title" hold={1.4} onTravel={onTravel}>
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
          <li className="process__head" data-perch="lead" aria-hidden="true" />
        </ol>
      </div>
    </Depth>
  )
}
