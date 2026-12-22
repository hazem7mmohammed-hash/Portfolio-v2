import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { FULL_VIDEOS } from '../../content/media'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import type { Travel } from '../../lib/depth'
import { Depth } from '../depth/Depth'
import { IconArrow } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import { Clip } from '../video/Clip'
import './FullVideos.css'

const AUTO_ADVANCE_MS = 4000
const SWIPE_PX = 48
const VISIBLE_RADIUS = 3
/** Videos you scroll through before the page moves on. */
const SCROLL_VIDEOS = 4

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Signed distance from the active card, wrapped so the ring has no ends. */
function wrappedOffset(index: number, active: number, total: number) {
  let offset = index - active
  if (offset > total / 2) offset -= total
  if (offset < -total / 2) offset += total
  return offset
}

/** 3D arc carousel. Auto-advances while visible, idle and silent. */
export function FullVideos() {
  const { copy, lang, dir } = useLang()
  const [items] = useState<VideoItem[]>(() => shuffle(FULL_VIDEOS))
  const [active, setActive] = useState(0)
  const stageRef = useRef<HTMLDivElement>(null)
  const engagedRef = useRef(false)
  const here = useRef(false)
  const swipeRef = useRef<{ x: number; swiped: boolean }>({ x: 0, swiped: false })
  const total = items.length
  const step = useCallback(
    (delta: number) => setActive((current) => (((current + delta) % total) + total) % total),
    [total],
  )

  // One interval for the lifetime of the section; it reads live conditions on each tick.
  useEffect(() => {
    if (prefersReducedMotion()) return
    const timer = window.setInterval(() => {
      // It waits while a video is open in the player.
      if (!here.current || engagedRef.current || document.hidden || document.querySelector('dialog[open]')) return
      setActive((current) => (current + 1) % total)
    }, AUTO_ADVANCE_MS)
    return () => window.clearInterval(timer)
  }, [total])

  // While the room holds, scrolling flips through a few videos, either way; then the page moves on.
  const flipped = useRef(0)
  const onTravel = ({ enter, hold, exit }: Travel) => {
    here.current = enter > 0.9 && exit < 0.1
    const now = Math.round(hold * SCROLL_VIDEOS)
    if (now === flipped.current) return
    if (here.current) step(now - flipped.current)
    flipped.current = now
  }

  // A sideways swipe on a trackpad flips too.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let accumulated = 0
    let lockedUntil = 0
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      const now = performance.now()
      if (now < lockedUntil) return
      accumulated += event.deltaX * dir
      if (Math.abs(accumulated) < 40) return
      step(accumulated > 0 ? 1 : -1)
      accumulated = 0
      lockedUntil = now + 260
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => stage.removeEventListener('wheel', onWheel)
  }, [step, dir])

  const onPointerDown = (event: PointerEvent) => {
    swipeRef.current = { x: event.clientX, swiped: false }
  }

  const onPointerUp = (event: PointerEvent) => {
    const delta = event.clientX - swipeRef.current.x
    if (Math.abs(delta) < SWIPE_PX) return
    swipeRef.current.swiped = true
    step(delta < 0 ? dir : -dir)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(dir)
    else if (event.key === 'ArrowLeft') step(-dir)
  }

  return (
    <Depth id="full-videos" className="full-videos" labelledBy="full-videos-title" hold={1.7} onTravel={onTravel}>
      <div className="shell">
        <SectionHeader id="full-videos-title" title={copy.fullVideos.title} />
      </div>

      <div
        ref={stageRef}
        className="full-videos__stage"
        onPointerEnter={() => (engagedRef.current = true)}
        onPointerLeave={() => (engagedRef.current = false)}
        onFocusCapture={() => (engagedRef.current = true)}
        onBlurCapture={() => (engagedRef.current = false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onClickCapture={(event) => {
          // A swipe ends with a click on whatever was under the finger; swallow it.
          if (!swipeRef.current.swiped) return
          swipeRef.current.swiped = false
          event.preventDefault()
          event.stopPropagation()
        }}
        onKeyDown={onKeyDown}
      >
        <ol className="full-videos__arc">
          {items.map((item, index) => {
            const offset = wrappedOffset(index, active, total)
            const distance = Math.abs(offset)
            const hidden = distance > VISIBLE_RADIUS
            const title = item.title[lang]
            return (
              <li
                key={item.id}
                className="full-videos__card"
                data-position={offset === 0 ? 'center' : hidden ? 'hidden' : 'side'}
                style={{ '--offset': offset, '--distance': distance } as CSSProperties}
                aria-hidden={hidden || undefined}
                inert={hidden}
              >
                <Clip video={item} title={title} live={offset === 0} />
                {offset !== 0 && (
                  <button
                    type="button"
                    className="full-videos__focus"
                    onClick={() => setActive(index)}
                    aria-label={`${copy.fullVideos.focus}: ${title}`}
                  />
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="full-videos__nav">
        <button type="button" className="full-videos__nav-btn" onClick={() => step(-1)} aria-label={copy.fullVideos.prev}>
          <IconArrow style={{ rotate: '180deg' }} />
        </button>
        <span className="full-videos__count" aria-live="polite" dir="ltr">
          {active + 1} / {total}
        </span>
        <button type="button" className="full-videos__nav-btn" onClick={() => step(1)} aria-label={copy.fullVideos.next}>
          <IconArrow />
        </button>
      </div>
    </Depth>
  )
}
