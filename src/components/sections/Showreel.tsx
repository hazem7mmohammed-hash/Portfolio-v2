import { useEffect, useRef, useState } from 'react'
import { SHOWREELS } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap'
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
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const scrollToCard = useRef<(index: number) => void>(() => {})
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
        setReached(journey.arrivals.filter((arrival) => head >= arrival).length)
      }

      // The title is underlined while the section slides into place.
      gsap.to(state, {
        enter: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: { trigger: section, start: 'top 45%', end: 'top top', scrub: 0.4 },
      })
      const travel = gsap.to(state, {
        progress: 1,
        ease: 'none',
        onUpdate: draw,
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${journey.distance * 1.1}`,
          pin: true,
          scrub: 0.5,
        },
      })

      const remeasure = () => {
        measure()
        draw()
      }
      ScrollTrigger.addEventListener('refreshInit', remeasure)
      draw()

      // Tabbing to a video further along brings the track to it.
      scrollToCard.current = (index) => {
        const trigger = travel.scrollTrigger
        if (!trigger || journey.distance <= 0) return
        const card = boxOf(slots[index], track, dir)
        const progress = gsap.utils.clamp(0, 1, (card.left + card.width / 2 - width / 2) / journey.distance)
        window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: 'smooth' })
      }

      return () => {
        ScrollTrigger.removeEventListener('refreshInit', remeasure)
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
    <section id="showreel" className="showreel" ref={sectionRef} aria-labelledby="showreel-title">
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
    </section>
  )
}
