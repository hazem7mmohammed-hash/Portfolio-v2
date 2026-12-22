import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { BEFORE_AFTER } from '../../content/media'
import type { Comparison } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import type { Travel } from '../../lib/depth'
import { Depth } from '../depth/Depth'
import { ClipRow } from '../video/ClipRow'
import './BeforeAfter.css'

/** The first switch comes at once, so nobody scrolls past without seeing that something happens here. */
const FIRST_MS = 450
const HOLD_MS = 1500

type Side = 'before' | 'after'

/**
 * Every one of these videos shows the raw footage and the finished cut in the
 * same frame. A marker in each still points at one and then the other, in step
 * with the title: "Before" lights up and all three show the raw footage, then
 * "After" lights up and they show what became of it.
 */
export function BeforeAfter() {
  const { copy } = useLang()
  const text = copy.beforeAfter
  const [here, setHere] = useState(false)
  const [side, setSide] = useState<Side>('before')
  // Once someone picks a side it stays where they put it.
  const [picked, setPicked] = useState(false)

  useEffect(() => {
    if (!here || picked || prefersReducedMotion()) return
    const flip = () => {
      setSide((now) => (now === 'before' ? 'after' : 'before'))
      timer = window.setTimeout(flip, HOLD_MS)
    }
    let timer = window.setTimeout(flip, FIRST_MS)
    return () => window.clearTimeout(timer)
  }, [here, picked])

  const pick = (next: Side) => {
    setPicked(true)
    setSide(next)
  }

  const marker = (video: Comparison) => {
    const { x, y, w, h } = video[side]
    return (
      <span
        className="compare__marker"
        style={{ '--x': `${x}%`, '--y': `${y}%`, '--w': `${w}%`, '--h': `${h}%` } as CSSProperties}
        aria-hidden="true"
      >
        <span>{text[side]}</span>
      </span>
    )
  }

  return (
    <Depth
      id="before-after"
      className="compare"
      labelledBy="before-after-title"
      hold={0.8}
      onTravel={({ enter, exit }: Travel) => setHere(enter > 0.8 && exit < 0.2)}
    >
      <div className="shell clip-stage" data-side={side}>
        <h2 id="before-after-title" className="compare__title" aria-label={text.title}>
          <button type="button" aria-pressed={side === 'before'} data-perch-now={side === 'before' || undefined} onClick={() => pick('before')}>
            {text.before}
            <span className="compare__perch" data-perch />
          </button>
          <button type="button" aria-pressed={side === 'after'} data-perch-now={side === 'after' || undefined} onClick={() => pick('after')}>
            {text.after}
            <span className="compare__perch" data-perch />
          </button>
        </h2>
        <ClipRow videos={BEFORE_AFTER} overlay={marker} />
      </div>
    </Depth>
  )
}
