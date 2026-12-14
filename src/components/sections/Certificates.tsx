import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { CERTIFICATES } from '../../content/certificates'
import type { Certificate } from '../../content/certificates'
import { PORTRAITS } from '../../content/profile'
import { useLang } from '../../i18n'
import { isCompactLayout, prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { observe } from '../../lib/observe'
import { useKineticWord } from '../../hooks/useKineticWord'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import './Certificates.css'

const WORD = 'CERTIFICATE'

const blockContextMenu = (event: MouseEvent) => event.preventDefault()

export function Certificates() {
  const { copy, lang } = useLang()
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<Certificate | null>(null)

  useKineticWord(sectionRef, wordRef, '--word-size')
  usePointerParallax(sectionRef)

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section || prefersReducedMotion()) return
      const compact = isCompactLayout()

      gsap.fromTo(
        '.certs__word',
        { y: 50, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger: section, start: 'top 85%', end: 'top 25%', scrub: 0.6 },
        },
      )
      gsap.fromTo(
        '.certs__portrait',
        compact ? { x: 120, autoAlpha: 0 } : { y: 70, scale: 0.96, autoAlpha: 0 },
        {
          x: 0,
          y: 0,
          scale: 1,
          autoAlpha: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger: section, start: 'top 82%', end: 'top 20%', scrub: 0.6 },
        },
      )
    },
    { scope: sectionRef },
  )

  // Each caption types itself in while its certificate is in the middle of the screen.
  useEffect(() => {
    const items = Array.from(listRef.current?.children ?? []) as HTMLElement[]
    const stops = items.map((item) =>
      observe(
        item,
        (entry) => {
          if (entry.isIntersecting) item.dataset.active = ''
          else delete item.dataset.active
        },
        { rootMargin: '-12% 0px -18% 0px', threshold: 0.2 },
      ),
    )
    return () => stops.forEach((stop) => stop())
  }, [])

  const open = (cert: Certificate) => {
    setSelected(cert)
    dialogRef.current?.showModal()
  }

  const close = () => dialogRef.current?.close()

  return (
    <section id="certificates" className="certs" ref={sectionRef} aria-label={copy.certificates.eyebrow}>
      <div className="certs__stage">
        <p className="eyebrow certs__eyebrow">{copy.certificates.eyebrow}</p>

        <span className="kinetic-word certs__word" ref={wordRef} aria-hidden="true">
          {WORD.split('').map((char, i) => (
            <span className="kinetic-word__char" key={i}>
              <span className="kinetic-word__glyph">{char}</span>
            </span>
          ))}
        </span>

        <div className="certs__portrait">
          <div className="certs__portrait-inner" data-depth="40">
            <img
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
        </div>
      </div>

      <ol className="certs__list" ref={listRef}>
        {CERTIFICATES.map((cert, index) => (
          <li key={cert.id} className="certs__item" data-side={cert.side}>
            <button
              type="button"
              className="cert-card"
              style={{ '--tilt': `${cert.tilt}deg` } as CSSProperties}
              onClick={() => open(cert)}
              aria-label={`${cert.title}, ${cert.level}`}
            >
              <span className="cert-card__frame">
                <img
                  src={cert.image}
                  width={900}
                  height={630}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  onContextMenu={blockContextMenu}
                />
              </span>
              <span className="cert-card__footer">
                <span className="cert-card__meta">
                  <strong className="cert-card__title">{cert.title}</strong>
                  <span className="cert-card__sub">
                    {cert.issuer} · {cert.level} · {cert.date}
                  </span>
                </span>
                <span className="cert-card__action">{copy.certificates.inspect}</span>
              </span>
            </button>

            <div className="certs__caption">
              <span className="certs__caption-num">{String(index + 1).padStart(2, '0')}</span>
              <p className="certs__caption-text" dir="auto">
                {cert.caption[lang].split(' ').map((word, i) => (
                  <span key={i} style={{ '--w': i } as CSSProperties}>
                    {word}{' '}
                  </span>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <dialog
        ref={dialogRef}
        className="cert-dialog"
        aria-label={selected ? `${selected.title}, ${selected.level}` : undefined}
        onClick={(event) => {
          // Clicks on the backdrop land on the <dialog> itself.
          if (event.target === event.currentTarget) close()
        }}
      >
        {selected && (
          <div className="cert-dialog__panel">
            <button type="button" className="cert-dialog__close" onClick={close}>
              {copy.certificates.close}
            </button>
            <img src={selected.image} alt={`${selected.title}, ${selected.level}`} draggable={false} onContextMenu={blockContextMenu} />
            <div className="cert-dialog__body">
              <h3>{selected.title}</h3>
              <p>
                {selected.issuer} · {selected.level} · {selected.date}
              </p>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
