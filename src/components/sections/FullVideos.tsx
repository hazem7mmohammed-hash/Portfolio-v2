import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import { FULL_VIDEOS } from '../../content/media'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { observe } from '../../lib/observe'
import { IconArrow } from '../ui/icons'
import { SectionHeader } from '../ui/SectionHeader'
import { Clip } from '../video/Clip'
import { videoStore } from '../video/videoStore'
import './FullVideos.css'

const AUTO_ADVANCE_MS = 4000
const SWIPE_PX = 48
const VISIBLE_RADIUS = 3
/** Videos the wheel flips through before the page scrolls on. */
const WHEEL_VIDEOS = 4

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
  const swipeRef = useRef<{ x: number; swiped: boolean }>({ x: 0, swiped: false })
  const total = items.length
  const ids = useMemo(() => new Set(items.map((item) => item.id)), [items])

  const isPlayingHere = useCallback(() => {
    const playing = videoStore.get()
    return playing !== null && ids.has(playing)
  }, [ids])

  // Moving the carousel stops a video that is playing with sound inside it.
  const stopPlayingHere = useCallback(() => {
    const playing = videoStore.get()
    if (playing && ids.has(playing)) videoStore.release(playing)
  }, [ids])

  const select = useCallback(
    (index: number) => {
      stopPlayingHere()
      setActive(index)
    },
    [stopPlayingHere],
  )

  const step = useCallback(
    (delta: number) => {
      stopPlayingHere()
      setActive((current) => (((current + delta) % total) + total) % total)
    },
    [stopPlayingHere, total],
  )

  // One interval for the lifetime of the section; it reads live conditions on each tick.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || prefersReducedMotion()) return
    let inView = false
    const stopObserving = observe(stage, (entry) => (inView = entry.isIntersecting), { threshold: 0.25 })
    const timer = window.setInterval(() => {
      if (!inView || engagedRef.current || document.hidden || isPlayingHere()) return
      setActive((current) => (current + 1) % total)
    }, AUTO_ADVANCE_MS)
    return () => {
      stopObserving()
      window.clearInterval(timer)
    }
  }, [isPlayingHere, total])

  /*
   * Scrolling down over the carousel flips a few videos, then lets go: the page
   * scrolls on, and stays free until the section has left the screen. Scrolling
   * up is never held. A sideways swipe always flips, it cannot trap anyone.
   */
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let left = WHEEL_VIDEOS
    let accumulated = 0
    let lockedUntil = 0
    const unobserve = observe(stage, (entry) => {
      if (!entry.isIntersecting) left = WHEEL_VIDEOS
    })
    const onWheel = (event: WheelEvent) => {
      const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      if (!sideways) {
        const box = stage.getBoundingClientRect()
        const inView = box.top >= -8 && box.bottom <= window.innerHeight + 8
        if (event.deltaY <= 0 || left <= 0 || !inView) return
      }
      event.preventDefault()
      const now = performance.now()
      if (now < lockedUntil) return
      accumulated += sideways ? event.deltaX * dir : event.deltaY
      if (Math.abs(accumulated) < 40) return
      step(accumulated > 0 ? 1 : -1)
      if (!sideways) left--
      accumulated = 0
      lockedUntil = now + 260
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      unobserve()
      stage.removeEventListener('wheel', onWheel)
    }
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
    <section id="full-videos" className="section full-videos" aria-labelledby="full-videos-title">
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
                    onClick={() => select(index)}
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
    </section>
  )
}
