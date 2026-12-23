import { useEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { GRADED_SHOTS } from '../../content/grading'
import type { GradedShot } from '../../content/grading'
import { useLang } from '../../i18n'
import type { Travel } from '../../lib/depth'
import { prefersReducedMotion } from '../../lib/env'
import { gsap } from '../../lib/gsap'
import { Depth } from '../depth/Depth'
import { SectionHeader } from '../ui/SectionHeader'
import './ColorGrading.css'

/** How much of the frame still shows the raw footage, in percent: all of it, almost none, and at rest. */
const RAW = 100
const GRADED = 10
const REST = 50

/**
 * The same frame before and after the grade, with a line between them. The
 * shots arrive as the camera recorded them, the line sweeps the grade across
 * and comes to rest in the middle; from then on it follows the pointer.
 */
export function ColorGrading() {
  const { copy } = useLang()
  const [here, setHere] = useState(false)

  const onTravel = ({ enter, exit }: Travel) => {
    if (enter > 0.8 && exit < 0.2) setHere(true)
    // Back to raw only once nobody can see it.
    else if (enter < 0.5 || exit > 0.5) setHere(false)
  }

  return (
    <Depth id="color-grading" labelledBy="color-grading-title" hold={0.9} onTravel={onTravel}>
      <div className="shell">
        <SectionHeader id="color-grading-title" title={copy.grading.title} />
        <ul className="grading">
          {GRADED_SHOTS.map((shot, index) => (
            <li key={shot.id}>
              <Shot shot={shot} here={here} delay={index * 0.22} />
            </li>
          ))}
        </ul>
      </div>
    </Depth>
  )
}

function Shot({ shot, here, delay }: { shot: GradedShot; here: boolean; delay: number }) {
  const { copy, lang, dir } = useLang()
  const text = copy.grading
  const frameRef = useRef<HTMLDivElement>(null)
  const rangeRef = useRef<HTMLInputElement>(null)
  const line = useRef({ at: REST })
  const sweep = useRef<gsap.core.Animation | null>(null)

  const draw = () => {
    const { at } = line.current
    frameRef.current?.style.setProperty('--raw', at.toFixed(2))
    if (rangeRef.current) rangeRef.current.value = String(at)
  }

  useEffect(() => {
    if (prefersReducedMotion()) return
    line.current.at = RAW
    draw()
    if (!here) return
    sweep.current = gsap
      .timeline({ delay, defaults: { ease: 'power2.inOut', onUpdate: draw } })
      .to(line.current, { at: GRADED, duration: 1.5 })
      .to(line.current, { at: REST, duration: 1 })
    return () => {
      sweep.current?.kill()
    }
  }, [here, delay])

  const moveTo = (at: number) => {
    sweep.current?.kill()
    line.current.at = Math.min(100, Math.max(0, at))
    draw()
  }

  const follow = (event: PointerEvent<HTMLInputElement>) => {
    const across = (event.nativeEvent.offsetX / event.currentTarget.clientWidth) * 100
    moveTo(dir === 1 ? across : 100 - across)
  }

  // Without a mouse on it, both halves show again. A finger leaves the line where it put it.
  const release = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    sweep.current?.kill()
    sweep.current = gsap.to(line.current, { at: REST, duration: prefersReducedMotion() ? 0 : 0.7, ease: 'power2.out', onUpdate: draw })
  }

  const sizes = '(max-width: 900px) and (orientation: portrait) 92vw, 46vw'
  return (
    <div className="grading__shot" ref={frameRef}>
      <img {...shot.after} sizes={sizes} width={1600} height={900} loading="lazy" decoding="async" draggable={false} alt={shot.title[lang]} />
      <img className="grading__raw" {...shot.before} sizes={sizes} width={1600} height={900} loading="lazy" decoding="async" draggable={false} alt="" />
      <span className="grading__label grading__label--before" aria-hidden="true">
        {text.before}
      </span>
      <span className="grading__label grading__label--after" aria-hidden="true">
        {text.after}
      </span>
      <span className="grading__line" aria-hidden="true">
        <svg viewBox="0 0 24 24" width={24} height={24}>
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
        </svg>
      </span>
      <input
        ref={rangeRef}
        className="grading__range"
        type="range"
        min={0}
        max={100}
        step="any"
        defaultValue={REST}
        aria-label={`${shot.title[lang]}: ${text.compare}`}
        onInput={(event) => moveTo(event.currentTarget.valueAsNumber)}
        onPointerDown={follow}
        onPointerMove={follow}
        onPointerLeave={release}
      />
    </div>
  )
}
