import { useEffect, useRef } from 'react'
import { SHOWREELS } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { VideoTile } from '../video/VideoTile'
import './Showreel.css'

/** Where the last card comes to rest, as a fraction of the viewport width. */
const END_ANCHOR = 0.5

/** Pinned section whose track slides sideways as the page scrolls. */
export function Showreel() {
  const { copy, lang } = useLang()
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      const track = trackRef.current
      if (!section || !track || prefersReducedMotion()) return

      // Travel until the last card comes to rest just past the middle of the viewport,
      // so the section stays pinned past the final video instead of leaving while it is
      // still off to the side. Falls back to the track's overflow when there is no card
      // to measure.
      const distance = () => {
        const last = track.lastElementChild as HTMLElement | null
        if (!last) return Math.max(0, track.offsetWidth - section.clientWidth)
        const centre = last.offsetLeft + last.offsetWidth / 2
        // Never park it so far over that its right edge would run off the screen.
        const rest = Math.min(section.clientWidth * END_ANCHOR, section.clientWidth - last.offsetWidth / 2)
        return Math.max(0, centre - rest)
      }
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })
    },
    { scope: sectionRef },
  )

  // A sideways trackpad swipe scrolls the page, which is what drives the gallery.
  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      window.scrollBy(0, event.deltaX)
    }
    section.addEventListener('wheel', onWheel, { passive: false })
    return () => section.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <section id="showreel" className="showreel" ref={sectionRef} aria-labelledby="showreel-title">
      <div className="showreel__track" ref={trackRef}>
        <header className="showreel__intro">
          <p className="eyebrow">{copy.showreel.eyebrow}</p>
          <h2 id="showreel-title" className="showreel__title">
            {copy.showreel.title}
          </h2>
          <p className="showreel__subtitle" dir="auto">
            {copy.showreel.subtitle}
          </p>
        </header>

        {SHOWREELS.map((reel) => {
          const title = reel.title[lang]
          return (
            <article className="showreel__slot" key={reel.id}>
              <p className="showreel__meta">
                {title}, {reel.year}
              </p>
              <VideoTile video={reel} title={title} className="showreel__tile" />
            </article>
          )
        })}
      </div>
    </section>
  )
}
