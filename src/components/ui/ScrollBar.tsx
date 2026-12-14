import { useEffect, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { hasFinePointer } from '../../lib/env'
import './ScrollBar.css'

/** The whole page reads as one minute of footage at 24 fps. */
const PAGE_SECONDS = 60
const FPS = 24
const MIN_THUMB = 48
const IDLE_MS = 1100

const pad = (n: number) => String(n).padStart(2, '0')

/** 0..1 -> "00:42:13" (minutes:seconds:frames). */
const timecode = (progress: number) => {
  const frames = Math.round(progress * PAGE_SECONDS * FPS)
  const seconds = Math.floor(frames / FPS)
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}:${pad(frames % FPS)}`
}

/**
 * The page's scrollbar as an edit timeline: a hairline track down the right
 * edge, a red playhead for the thumb and a timecode beside it while you scroll.
 * Drag the playhead or click the track to jump. Only with a mouse: touch
 * screens keep their own overlay scrollbar. The native bar is hidden only once
 * this one is running, so without JavaScript the page still scrolls normally.
 */
export function ScrollBar() {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const codeRef = useRef<HTMLSpanElement>(null)
  // Set by the effect; read by the pointer handlers.
  const geometry = useRef({ max: 0, travel: 0, thumb: 0 })

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const thumb = thumbRef.current
    const code = codeRef.current
    if (!root || !track || !thumb || !code || !hasFinePointer()) return

    const html = document.documentElement
    html.dataset.scrollbar = ''
    root.hidden = false

    let frame = 0
    let idle = 0

    const update = () => {
      frame = 0
      const view = window.innerHeight
      const total = html.scrollHeight
      const max = Math.max(0, total - view)
      const trackLength = track.clientHeight
      const thumbLength = Math.min(trackLength, Math.max(MIN_THUMB, (trackLength * view) / Math.max(total, 1)))
      const travel = trackLength - thumbLength
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0

      geometry.current = { max, travel, thumb: thumbLength }
      if (max > 0) delete root.dataset.empty
      else root.dataset.empty = ''
      thumb.style.height = `${thumbLength}px`
      thumb.style.transform = `translate3d(0, ${travel * progress}px, 0)`
      code.textContent = timecode(progress)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const wake = () => {
      root.dataset.active = ''
      window.clearTimeout(idle)
      idle = window.setTimeout(() => delete root.dataset.active, IDLE_MS)
    }

    const onScroll = () => {
      schedule()
      wake()
    }

    // Content grows as images, fonts and pinned sections settle.
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', schedule)
    update()

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(idle)
      resize.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', schedule)
      delete html.dataset.scrollbar
      root.hidden = true
    }
  }, [])

  const scrollTo = (top: number, smooth = false) =>
    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })

  /** Drag the playhead: the page follows the pointer one to one along the track. */
  const grab = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    const thumb = event.currentTarget
    const root = rootRef.current
    const startY = event.clientY
    const startScroll = window.scrollY
    const { max, travel } = geometry.current
    const ratio = travel > 0 ? max / travel : 0

    thumb.setPointerCapture(event.pointerId)
    root?.setAttribute('data-dragging', '')

    const move = (e: PointerEvent) => scrollTo(startScroll + (e.clientY - startY) * ratio)
    const release = () => {
      thumb.removeEventListener('pointermove', move)
      thumb.removeEventListener('pointerup', release)
      thumb.removeEventListener('pointercancel', release)
      root?.removeAttribute('data-dragging')
    }
    thumb.addEventListener('pointermove', move)
    thumb.addEventListener('pointerup', release)
    thumb.addEventListener('pointercancel', release)
  }

  /** Click the track: glide there, with the playhead centred on the click. */
  const jump = (event: ReactPointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (event.button !== 0 || !track) return
    const { max, travel, thumb } = geometry.current
    if (travel <= 0) return
    const box = track.getBoundingClientRect()
    const at = (event.clientY - box.top - thumb / 2) / travel
    scrollTo(Math.min(1, Math.max(0, at)) * max, true)
  }

  return (
    <div ref={rootRef} className="scrollbar" aria-hidden="true" hidden>
      <div ref={trackRef} className="scrollbar__track" onPointerDown={jump}>
        <div ref={thumbRef} className="scrollbar__thumb" onPointerDown={grab}>
          <span ref={codeRef} className="scrollbar__code" />
        </div>
      </div>
    </div>
  )
}
