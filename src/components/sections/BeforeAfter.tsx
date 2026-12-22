import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { BEFORE_AFTER } from '../../content/media'
import type { Comparison } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { observe } from '../../lib/observe'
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
  const sectionRef = useRef<HTMLElement>(null)
  const [side, setSide] = useState<Side>('before')
  // Once someone picks a side it stays where they put it.
  const [picked, setPicked] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || picked || prefersReducedMotion()) return
    let timer = 0
    const unobserve = observe(
      section,
      (entry) => {
        window.clearTimeout(timer)
        if (!entry.isIntersecting) return
        const flip = () => {
          setSide((now) => (now === 'before' ? 'after' : 'before'))
          timer = window.setTimeout(flip, HOLD_MS)
        }
        timer = window.setTimeout(flip, FIRST_MS)
      },
      { threshold: 0.2 },
    )
    return () => {
      window.clearTimeout(timer)
      unobserve()
    }
  }, [picked])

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
    <section id="before-after" className="section compare" ref={sectionRef} data-side={side} aria-labelledby="before-after-title">
      <div className="shell clip-stage">
        <h2 id="before-after-title" className="compare__title" aria-label={text.title}>
          <button type="button" aria-pressed={side === 'before'} onClick={() => pick('before')}>
            {text.before}
          </button>
          <button type="button" aria-pressed={side === 'after'} onClick={() => pick('after')}>
            {text.after}
          </button>
        </h2>
        <ClipRow videos={BEFORE_AFTER} overlay={marker} />
      </div>
    </section>
  )
}
