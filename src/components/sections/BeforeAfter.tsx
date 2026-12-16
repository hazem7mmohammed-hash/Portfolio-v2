import type { PointerEvent as ReactPointerEvent } from 'react'
import { BEFORE_AFTER } from '../../content/media'
import { useLang } from '../../i18n'
import { Reveal } from '../ui/Reveal'
import { SectionHeader } from '../ui/SectionHeader'
import { VideoTile } from '../video/VideoTile'
import './BeforeAfter.css'

/** Where the seam sits until someone reaches for it. */
const SEAM_REST = 50
/** Keep a sliver of each side visible so the seam never leaves the frame. */
const SEAM_MIN = 6
const SEAM_MAX = 94

/**
 * The comparison cuts, each shown as a seam you can scrub. Every still is the
 * finished frame; left of the seam the same frame is drained to flat, ungraded
 * footage, so moving across a card replays the grade.
 *
 * The seam is a custom property written straight to the element: scrubbing never
 * re-renders React. It rides inside the tile's overlay slot, above the poster and
 * below the play button, so the badge stays clean while the line runs behind it.
 * Players stay unloaded until a click is meant (preloadAfter/warmOnHover off) so
 * hovering a card can never end with Drive's player covering the comparison.
 */
export function BeforeAfter() {
  const { copy, lang } = useLang()

  const moveSeam = (event: ReactPointerEvent<HTMLDivElement>) => {
    const stage = event.currentTarget
    const rect = stage.getBoundingClientRect()
    if (!rect.width) return
    const percent = ((event.clientX - rect.left) / rect.width) * 100
    const seam = Math.min(SEAM_MAX, Math.max(SEAM_MIN, percent))
    stage.style.setProperty('--seam', `${seam.toFixed(2)}%`)
  }

  const restSeam = (event: ReactPointerEvent<HTMLDivElement>) => {
    // Touch has no hover to leave, and a finger lifting should keep its seam.
    if (event.pointerType !== 'mouse') return
    event.currentTarget.style.setProperty('--seam', `${SEAM_REST}%`)
  }

  return (
    <section id="before-after" className="section ba" aria-labelledby="ba-title">
      <div className="shell">
        <SectionHeader
          id="ba-title"
          eyebrow={copy.beforeAfter.eyebrow}
          title={copy.beforeAfter.title}
          subtitle={copy.beforeAfter.subtitle}
        />

        <ol className="ba__grid">
          {BEFORE_AFTER.map((item, index) => {
            const title = item.title[lang]
            const number = String(index + 1).padStart(2, '0')
            return (
              <li className="ba__cell" key={item.id}>
                <Reveal delay={index * 90}>
                  <div
                    className="ba__stage"
                    onPointerMove={moveSeam}
                    onPointerDown={moveSeam}
                    onPointerLeave={restSeam}
                  >
                    <VideoTile
                      video={item}
                      title={title}
                      className="ba__tile"
                      preloadAfter={false}
                      warmOnHover={false}
                    >
                      <img className="ba__before" src={item.poster} alt="" aria-hidden="true" />
                      <span className="ba__seam" aria-hidden="true" />
                    </VideoTile>
                  </div>

                  <div className="ba__caption">
                    <div>
                      <p className="ba__index">{number}</p>
                      <h3 className="ba__title">{title}</h3>
                    </div>
                    <dl className="meta-list">
                      <div>
                        <dt>{copy.meta.duration}</dt>
                        <dd>{item.duration}</dd>
                      </div>
                    </dl>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>

        <p className="ba__hint">{copy.beforeAfter.hint}</p>
      </div>
    </section>
  )
}
