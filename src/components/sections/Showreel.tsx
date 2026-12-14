import { useEffect, useRef } from 'react'
import { SHOWREELS } from '../../content/media'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { VideoTile } from '../video/VideoTile'
import './Showreel.css'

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

      const distance = () => Math.max(0, track.offsetWidth - section.clientWidth)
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
