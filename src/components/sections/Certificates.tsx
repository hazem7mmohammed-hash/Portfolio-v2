import { useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react'
import { CERTIFICATES } from '../../content/certificates'
import { PORTRAITS } from '../../content/profile'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { SectionHeader } from '../ui/SectionHeader'
import './Certificates.css'

const SWIPE_PX = 40

const blockContextMenu = (event: MouseEvent) => event.preventDefault()

/**
 * Hazem on one side, his certificates on the other. One certificate is shown
 * large enough to read; all three stay listed under it, so going back to an
 * earlier one is a click, a swipe or an arrow key away.
 */
export function Certificates() {
  const { copy, lang, dir } = useLang()
  const sectionRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const swipe = useRef({ x: 0, swiped: false })
  const [current, setCurrent] = useState(0)
  const cert = CERTIFICATES[current]

  usePointerParallax(sectionRef)

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section || prefersReducedMotion()) return
      gsap.fromTo(
        '.certs__portrait',
        { x: 90 * dir, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: { trigger: section, start: 'top 82%', end: 'top 20%', scrub: 0.6 } },
      )
    },
    { scope: sectionRef },
  )

  const move = (by: number) => setCurrent((now) => Math.min(CERTIFICATES.length - 1, Math.max(0, now + by)))

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') move(dir)
    else if (event.key === 'ArrowLeft') move(-dir)
  }

  const onPointerUp = (event: PointerEvent) => {
    const travelled = event.clientX - swipe.current.x
    swipe.current.swiped = Math.abs(travelled) > SWIPE_PX
    if (swipe.current.swiped) move(travelled < 0 ? dir : -dir)
  }

  const close = () => dialogRef.current?.close()

  return (
    <section id="certificates" className="certs" ref={sectionRef} aria-labelledby="certificates-title">
      <div className="certs__portrait">
        <img
          data-depth="24"
          src={PORTRAITS.certificates.src}
          srcSet={PORTRAITS.certificates.srcSet}
          sizes="(max-width: 700px) 70vw, 60vw"
          width={1280}
          height={1280}
          loading="lazy"
          decoding="async"
          draggable={false}
          onContextMenu={blockContextMenu}
          alt=""
        />
      </div>

      <div className="shell certs__shell">
        <div className="certs__desk" onKeyDown={onKeyDown}>
          <SectionHeader id="certificates-title" title={copy.certificates.title} />

          <button
            type="button"
            className="certs__sheet"
            aria-label={`${copy.certificates.enlarge}: ${cert.title}, ${cert.level}`}
            onPointerDown={(event) => (swipe.current = { x: event.clientX, swiped: false })}
            onPointerUp={onPointerUp}
            onClick={() => {
              if (!swipe.current.swiped) dialogRef.current?.showModal()
            }}
          >
            {CERTIFICATES.map((item, index) => (
              <img
                key={item.id}
                src={item.image}
                data-place={Math.sign(index - current)}
                width={900}
                height={636}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                onContextMenu={blockContextMenu}
              />
            ))}
          </button>

          <p className="certs__caption" key={cert.id}>
            {cert.caption[lang]}
          </p>

          <ol className="certs__index">
            {CERTIFICATES.map((item, index) => (
              <li key={item.id}>
                <button type="button" aria-pressed={index === current} onClick={() => setCurrent(index)}>
                  {/* The certificates are printed in English, so their names stay in English. */}
                  <span className="certs__name" lang="en" dir="ltr">
                    {item.title}
                  </span>
                  <span className="certs__date" lang="en" dir="ltr">
                    {item.level} · {item.date}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="cert-dialog"
        aria-label={`${cert.title}, ${cert.level}`}
        onKeyDown={onKeyDown}
        onClick={(event) => {
          // Clicks on the backdrop land on the <dialog> itself.
          if (event.target === event.currentTarget) close()
        }}
      >
        <button type="button" className="cert-dialog__close" onClick={close}>
          {copy.certificates.close}
        </button>
        <img src={cert.image} alt={`${cert.title}, ${cert.level}`} draggable={false} onContextMenu={blockContextMenu} />
      </dialog>
    </section>
  )
}
