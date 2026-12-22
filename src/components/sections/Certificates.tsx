import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { CERTIFICATES } from '../../content/certificates'
import { PORTRAITS } from '../../content/profile'
import { useKineticWord } from '../../hooks/useKineticWord'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { splitWord } from '../../lib/letters'
import { observe } from '../../lib/observe'
import { IconArrow, IconClose, IconZoom } from '../ui/icons'
import './Certificates.css'

const blockContextMenu = (event: MouseEvent) => event.preventDefault()

/**
 * Hazem stands in front of the word while his certificates come up past him,
 * one side and then the other. He steps aside for each: it gets half the
 * screen, large enough to read, and never covers him or another certificate.
 */
export function Certificates() {
  const { copy, lang, dir } = useLang()
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  // The one in the middle of the screen; before the first, he stands in the centre.
  const [current, setCurrent] = useState(-1)
  const [open, setOpen] = useState(0)
  const cert = CERTIFICATES[open]
  const word = copy.certificates.title

  useKineticWord(stageRef, wordRef, '--word-size', { tallest: dir === 1 ? 2.1 : 1.2, clear: 430 })
  usePointerParallax(sectionRef)

  useEffect(() => {
    const items = Array.from(listRef.current?.children ?? [])
    const stops = items.map((item, index) =>
      observe(
        item,
        (entry) => {
          if (entry.isIntersecting) setCurrent(index)
          // Back above the first one: he returns to the centre.
          else if (index === 0 && entry.boundingClientRect.top > 0) setCurrent(-1)
        },
        { rootMargin: '-52% 0px -47% 0px' },
      ),
    )
    return () => stops.forEach((stop) => stop())
  }, [])

  useGSAP(
    () => {
      const stage = stageRef.current
      if (!stage || prefersReducedMotion()) return
      const arrive = { trigger: stage, start: 'top 85%', end: 'top 15%', scrub: 0.6 }
      gsap.fromTo('.certs__word', { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: arrive })
      gsap.fromTo('.certs__portrait', { y: 120, autoAlpha: 0 }, { y: 0, autoAlpha: 1, ease: 'power2.out', scrollTrigger: arrive })
      gsap.utils.toArray<HTMLElement>('.certs__item').forEach((item, index) => {
        const side = index % 2 === 0 ? -dir : dir
        gsap.fromTo(
          item.firstElementChild,
          { xPercent: 26 * side, rotation: 9 * side },
          { xPercent: 0, rotation: 0, ease: 'power2.out', scrollTrigger: { trigger: item, start: 'top bottom', end: 'top 42%', scrub: 0.5 } },
        )
      })
    },
    { scope: sectionRef },
  )

  const show = (index: number) => {
    setOpen(index)
    if (!dialogRef.current?.open) dialogRef.current?.showModal()
  }

  const step = (by: number) => setOpen((now) => (now + by + CERTIFICATES.length) % CERTIFICATES.length)

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(dir)
    else if (event.key === 'ArrowLeft') step(-dir)
  }

  const close = () => dialogRef.current?.close()

  return (
    <section
      id="certificates"
      className="certs"
      ref={sectionRef}
      data-side={current < 0 ? undefined : current % 2 === 0 ? 'start' : 'end'}
      aria-labelledby="certificates-title"
    >
      <div className="certs__stage" ref={stageRef}>
        <h2 id="certificates-title" className="visually-hidden">
          {word}
        </h2>
        <span className="kinetic-word certs__word" ref={wordRef} aria-hidden="true">
          {splitWord(word).map((piece, i) => (
            <span className="kinetic-word__char" key={i}>
              <span className="kinetic-word__glyph">{piece}</span>
            </span>
          ))}
        </span>

        <div className="certs__portrait">
          <div className="certs__him">
            <img
              data-depth="34"
              src={PORTRAITS.certificates.src}
              srcSet={PORTRAITS.certificates.srcSet}
              sizes="(max-width: 900px) 90vw, 95vh"
              width={1280}
              height={1280}
              loading="lazy"
              decoding="async"
              draggable={false}
              onContextMenu={blockContextMenu}
              alt=""
            />
          </div>
        </div>
      </div>

      <ol className="certs__list" ref={listRef}>
        {CERTIFICATES.map((item, index) => (
          <li key={item.id} className="certs__item" data-current={index === current || undefined}>
            <div className="certs__entry">
              <button
                type="button"
                className="cert-card"
                style={{ '--tilt': `${item.tilt}deg` } as CSSProperties}
                onClick={() => show(index)}
                aria-label={`${copy.certificates.enlarge}: ${item.title}, ${item.level}`}
              >
                <img
                  src={item.image}
                  width={900}
                  height={636}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onContextMenu={blockContextMenu}
                />
                {/* The certificates are printed in English, so their names stay in English. */}
                <span className="cert-card__foot" lang="en" dir="ltr">
                  <span>
                    <strong>{item.title}</strong>
                    <span className="cert-card__sub">
                      {item.issuer} · {item.level} · {item.date}
                    </span>
                  </span>
                  <span className="cert-card__zoom">
                    <IconZoom size={26} />
                  </span>
                </span>
              </button>
              <p className="certs__caption">{item.caption[lang]}</p>
            </div>
          </li>
        ))}
      </ol>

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
        <img src={cert.image} alt={`${cert.title}, ${cert.level}`} width={900} height={636} draggable={false} onContextMenu={blockContextMenu} />
        <div className="cert-dialog__bar">
          <button type="button" onClick={() => step(-1)} aria-label={copy.fullVideos.prev}>
            <IconArrow size={24} style={{ rotate: '180deg' }} />
          </button>
          <button type="button" onClick={() => step(1)} aria-label={copy.fullVideos.next}>
            <IconArrow size={24} />
          </button>
          <button type="button" onClick={close} aria-label={copy.certificates.close}>
            <IconClose size={24} />
          </button>
        </div>
      </dialog>
    </section>
  )
}
