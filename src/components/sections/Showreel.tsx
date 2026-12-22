import { useEffect, useRef, useState } from 'react'
import { SHOWREELS } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { measureDepth, openAt, travelTo } from '../../lib/depth'
import type { Travel } from '../../lib/depth'
import { Depth } from '../depth/Depth'
import { StarFace } from '../mascot/StarFace'
import { Clip } from '../video/Clip'
import { planJourney } from './journey'
import type { Box, Journey } from './journey'
import './Showreel.css'

/** Where an element sits on the track, counted from the side you start reading from. */
const boxOf = (el: HTMLElement, track: HTMLElement, dir: 1 | -1): Box => ({
  left: dir === 1 ? el.offsetLeft : track.offsetWidth - el.offsetLeft - el.offsetWidth,
  top: el.offsetTop,
  width: el.offsetWidth,
  height: el.offsetHeight,
})

/**
 * "My work, in one cut": one unbroken brush stroke underlines the title and
 * then travels from video to video as you scroll, always behind the footage.
 * The stills hang at different heights and sizes, in black and white, and come
 * to life when the stroke reaches them. In Arabic the whole journey is mirrored.
 */
export function Showreel() {
  const { copy, lang, dir } = useLang()
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const headRef = useRef<HTMLSpanElement>(null)
  const scrollToCard = useRef<(index: number) => void>(() => {})
  const move = useRef<(travel: Travel) => void>(() => {})
  const length = useRef(0)
  const still = prefersReducedMotion()
  const [reached, setReached] = useState(still ? SHOWREELS.length : 0)

  useGSAP(
    () => {
      const section = sectionRef.current
      const track = trackRef.current
      const canvas = canvasRef.current
      const ctx = canvas?.getContext('2d')
      if (!section || !track || !canvas || !ctx || prefersReducedMotion()) return

      const title = track.querySelector<HTMLElement>('.showreel__title')
      const slots = Array.from(track.querySelectorAll<HTMLElement>('.showreel__slot'))
      if (!title) return

      let journey: Journey
      let width = 0
      let height = 0
      let scale = 1
      const measure = () => {
        width = section.clientWidth
        height = section.clientHeight
        scale = Math.min(window.devicePixelRatio || 1, 1.5)
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(height * scale)
        // The stroke is planned around the frames, not the captions under them.
        const frames = slots.map((slot) => {
          const box = boxOf(slot, track, dir)
          const frame = slot.querySelector<HTMLElement>('.video-tile')
          return { ...box, height: frame?.offsetHeight ?? box.height }
        })
        journey = planJourney(boxOf(title, track, dir), frames, { width, height })
        length.current = journey.distance * 1.1
      }
      measure()

      const state = { enter: 0, progress: 0 }
      const draw = () => {
        const camera = state.progress * journey.distance
        track.style.transform = `translate3d(${-camera * dir}px, 0, 0)`
        const head = state.progress > 0 ? journey.headAt(state.progress) : journey.headAt(0) * state.enter
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        // The path is planned left to right; for Arabic the picture is flipped.
        ctx.setTransform(scale * dir, 0, 0, scale, (dir === 1 ? -camera : width + camera) * scale, 0)
        journey.stroke.paint(ctx, head, camera, camera + width)
        // The star runs ahead of the brush.
        const tip = journey.pointAt(head)
        if (headRef.current) {
          const x = dir === 1 ? tip.x - camera : width - tip.x + camera
          headRef.current.style.transform = `translate(${x.toFixed(1)}px, ${tip.y.toFixed(1)}px)`
        }
        setReached(journey.arrivals.filter((arrival) => head >= arrival).length)
      }

      // The title is underlined while the room arrives; holding still, the scroll drives the journey.
      move.current = ({ enter, hold }) => {
        const drawn = Math.min(1, Math.max(0, (enter - 0.55) / 0.45))
        if (drawn === state.enter && hold === state.progress) return
        state.enter = drawn
        state.progress = hold
        draw()
      }
      const resize = new ResizeObserver(() => {
        measure()
        draw()
        measureDepth()
      })
      resize.observe(section)
      resize.observe(title)
      draw()

      // Tabbing to a video further along brings the track to it.
      scrollToCard.current = (index) => {
        const room = section.closest('section')
        if (!room || journey.distance <= 0) return
        const card = boxOf(slots[index], track, dir)
        const progress = gsap.utils.clamp(0, 1, (card.left + card.width / 2 - width / 2) / journey.distance)
        travelTo(openAt(room) + length.current * progress)
      }

      return () => {
        resize.disconnect()
        move.current = () => {}
        scrollToCard.current = () => {}
      }
    },
    { scope: sectionRef },
  )

  // A sideways trackpad swipe scrolls the page, which is what drives the journey.
  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      window.scrollBy(0, event.deltaX * dir)
    }
    section.addEventListener('wheel', onWheel, { passive: false })
    return () => section.removeEventListener('wheel', onWheel)
  }, [dir])

  return (
    <Depth id="showreel" labelledBy="showreel-title" hold={() => `${length.current}px`} onTravel={(travel) => move.current(travel)}>
      <div className="showreel" ref={sectionRef}>
      <canvas className="showreel__stroke" ref={canvasRef} aria-hidden="true" />
      <div className="showreel__track" ref={trackRef}>
        <h2 id="showreel-title" className="showreel__title">
          {copy.showreel.title.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h2>
        {SHOWREELS.map((reel, index) => (
          <div
            className="showreel__slot"
            key={reel.id}
            data-reached={index < reached || undefined}
            onFocus={(event) => {
              if (event.target.matches(':focus-visible')) scrollToCard.current(index)
            }}
          >
            <Clip video={reel} title={reel.title[lang]} live={index < reached} />
          </div>
        ))}
      </div>
      {/* Behind the footage: the star peeks out from under every still it passes. */}
      <span className="showreel__head" ref={headRef} data-perch="lead">
        <svg viewBox="0 0 24 24" width={56} height={56} aria-hidden="true">
          <StarFace />
        </svg>
      </span>
      </div>
    </Depth>
  )
}
