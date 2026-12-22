import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { useLang } from '../../i18n'
import { hasFinePointer } from '../../lib/env'
import { STAR_PATH } from './icons'
import './ScrollBar.css'

/** Degrees the star turns per pixel scrolled. */
const SPIN = 0.18

interface Mark {
  id: string
  name: string
  /** Where the section starts, 0..1 down the page. */
  at: number
}

/** Pinned sections sit inside a taller box that GSAP adds: that box is where they really start. */
const topOf = (section: HTMLElement) => (section.closest('.pin-spacer') ?? section).getBoundingClientRect().top + window.scrollY

const nameOf = (section: HTMLElement) =>
  section.getAttribute('aria-label') ??
  document.getElementById(section.getAttribute('aria-labelledby') ?? '')?.getAttribute('aria-label') ??
  document.getElementById(section.getAttribute('aria-labelledby') ?? '')?.textContent ??
  ''

/**
 * The page's red line, running down the edge of the screen: Hazem's star draws
 * it as you scroll, turning as it goes. Drag the star, or click anywhere on the
 * line; pointing at it names the sections along the way. Only with a mouse:
 * touch screens keep their own. The native bar is hidden only once this one is
 * running, so without JavaScript the page still scrolls normally.
 */
export function ScrollBar() {
  const { lang } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const starRef = useRef<SVGSVGElement>(null)
  // Set by the effect; read by the pointer handlers.
  const geometry = useRef({ max: 0, length: 0 })
  const [marks, setMarks] = useState<Mark[]>([])

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const line = lineRef.current
    const thumb = thumbRef.current
    const star = starRef.current
    if (!root || !track || !line || !thumb || !star || !hasFinePointer()) return

    const html = document.documentElement
    html.dataset.scrollbar = ''
    root.hidden = false

    let frame = 0
    let measuring = 0

    const update = () => {
      frame = 0
      const { max, length } = geometry.current
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      thumb.style.transform = `translate3d(0, ${(length * progress).toFixed(1)}px, 0)`
      line.style.transform = `scaleY(${progress.toFixed(4)})`
      star.style.rotate = `${(window.scrollY * SPIN).toFixed(1)}deg`
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const measure = () => {
      const max = Math.max(0, html.scrollHeight - window.innerHeight)
      geometry.current = { max, length: track.clientHeight }
      root.toggleAttribute('data-empty', max === 0)
      schedule()
      // Content grows as images, fonts and pinned sections settle: name the sections once it has.
      window.clearTimeout(measuring)
      measuring = window.setTimeout(() => {
        const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'))
        setMarks(
          sections
            .map((section) => ({ id: section.id, name: nameOf(section), at: max ? Math.min(1, Math.max(0, topOf(section) / max)) : 0 }))
            // A sentence is not a name: the philosophy speaks for itself.
            .filter((mark) => mark.name && mark.name.length < 32),
        )
      }, 400)
    }

    const resize = new ResizeObserver(measure)
    resize.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    measure()

    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(measuring)
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      delete html.dataset.scrollbar
      root.hidden = true
    }
  }, [lang])

  /** Drag the star: the page follows the pointer one to one along the line. */
  const grab = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()
    const thumb = event.currentTarget
    const root = rootRef.current
    const startY = event.clientY
    const startScroll = window.scrollY
    const { max, length } = geometry.current
    const ratio = length > 0 ? max / length : 0

    thumb.setPointerCapture(event.pointerId)
    root?.setAttribute('data-dragging', '')

    const move = (e: PointerEvent) => window.scrollTo({ top: startScroll + (e.clientY - startY) * ratio, behavior: 'instant' })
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

  const glide = (at: number) => window.scrollTo({ top: Math.round(at * geometry.current.max), behavior: 'smooth' })

  /** Click the line: glide there. */
  const jump = (event: ReactPointerEvent<HTMLDivElement>) => {
    const track = trackRef.current
    if (event.button !== 0 || !track) return
    const box = track.getBoundingClientRect()
    glide(Math.min(1, Math.max(0, (event.clientY - box.top) / box.height)))
  }

  return (
    <div ref={rootRef} className="scrollbar" aria-hidden="true" hidden onPointerDown={jump}>
      <div ref={trackRef} className="scrollbar__track">
        <div ref={lineRef} className="scrollbar__line" />
        {marks.map((mark) => (
          <button
            key={mark.id}
            type="button"
            tabIndex={-1}
            className="scrollbar__mark"
            style={{ '--at': mark.at } as CSSProperties}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => glide(mark.at)}
          >
            {mark.name}
          </button>
        ))}
        <div ref={thumbRef} className="scrollbar__thumb" onPointerDown={grab}>
          <svg ref={starRef} viewBox="0 0 24 24" width="30" height="30">
            <path d={STAR_PATH} />
          </svg>
        </div>
      </div>
    </div>
  )
}
