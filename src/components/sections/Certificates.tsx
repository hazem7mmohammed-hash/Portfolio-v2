import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { CERTIFICATES } from '../../content/certificates'
import { PORTRAITS } from '../../content/profile'
import { useKineticWord } from '../../hooks/useKineticWord'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { useLang } from '../../i18n'
import type { Travel } from '../../lib/depth'
import { splitWord } from '../../lib/letters'
import { Depth } from '../depth/Depth'
import { IconArrow, IconClose, IconZoom } from '../ui/icons'
import { WarpWord } from '../ui/WarpWord'
import './Certificates.css'

const blockContextMenu = (event: MouseEvent) => event.preventDefault()

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** Room the giant word leaves for him and the certificates, in px. */
const CLEAR = 430

/**
 * Hazem stands in front of the word while his certificates fly up to you, one
 * side and then the other, and on past you. He steps aside for each: it gets
 * half the screen, large enough to read, and never covers him or another one.
 */
export function Certificates() {
  const { copy, lang, dir } = useLang()
  const sectionRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  // The one in the middle of the screen; before the first, he stands in the centre.
  const [current, setCurrent] = useState(-1)
  const [open, setOpen] = useState(0)
  const cert = CERTIFICATES[open]
  const word = copy.certificates.title

  useKineticWord(stageRef, wordRef, '--word-size', { tallest: 2.1, clear: CLEAR })
  usePointerParallax(sectionRef)

  // While the room holds, the certificates come from far away, stay to be read, and pass the camera.
  const onTravel = ({ hold }: Travel) => {
    const items = Array.from(listRef.current?.children ?? []) as HTMLElement[]
    const along = hold * (items.length + 0.12) - 0.36
    items.forEach((item, index) => {
      const t = along - index
      const coming = smooth(-0.36, 0.06, t)
      // The last one stays until you leave the room.
      const going = index < items.length - 1 ? smooth(0.68, 1, t) : 0
      const shown = smooth(0.15, 0.8, coming) * (1 - smooth(0.1, 0.75, going))
      const away = (1 - coming) * 46
      const card = item.firstElementChild as HTMLElement
      item.style.visibility = shown > 0.01 ? 'visible' : 'hidden'
      item.toggleAttribute('data-perch-now', shown > 0.6)
      card.style.opacity = shown < 1 ? Math.max(0.001, shown).toFixed(3) : ''
      card.style.transform =
        coming < 1 || going
          ? `translateX(calc(var(--inward) * ${away.toFixed(2)}%)) scale(${((1 / (1 + 2.6 * (1 - coming))) * (1 + going * 0.9)).toFixed(4)})`
          : ''
    })
    const next = Math.floor(along + 0.22)
    setCurrent(along < -0.22 ? -1 : Math.min(items.length - 1, Math.max(0, next)))
  }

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
    <Depth id="certificates" labelledBy="certificates-title" hold={CERTIFICATES.length * 0.95} onTravel={onTravel}>
      <div className="certs" ref={sectionRef} data-side={current < 0 ? undefined : current % 2 === 0 ? 'start' : 'end'}>
      <div className="certs__stage" ref={stageRef}>
        <h2 id="certificates-title" className="visually-hidden">
          {word}
        </h2>
        {dir === 1 ? (
          <span className="kinetic-word certs__word" ref={wordRef} aria-hidden="true">
            {splitWord(word).map((piece, i) => (
              <span className="kinetic-word__char" key={i}>
                <span className="kinetic-word__glyph">{piece}</span>
              </span>
            ))}
          </span>
        ) : (
          <div className="certs__word">
            <WarpWord word="certificates" tallest={1.25} clear={CLEAR} />
          </div>
        )}
        <span className="certs__perch" data-perch />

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
              <span className="certs__corner" data-perch />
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
      </div>
    </Depth>
  )
}
