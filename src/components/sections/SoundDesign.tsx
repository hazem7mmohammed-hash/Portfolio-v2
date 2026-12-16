import type { CSSProperties } from 'react'
import { SFX_EDITS } from '../../content/media'
import { SFX_WAVEFORMS } from '../../content/waveforms'
import { useLang } from '../../i18n'
import { Reveal } from '../ui/Reveal'
import { SectionHeader } from '../ui/SectionHeader'
import { VideoTile } from '../video/VideoTile'
import './SoundDesign.css'

/**
 * Three static cards, one per sound-led cut: still, index, runtime, and the
 * clip's own waveform along the foot. The waveform is real peak data (see
 * content/waveforms.ts) — quiet stretches flatten out because the audio is
 * quiet there, not because a bar was drawn short.
 */
export function SoundDesign() {
  const { copy, lang } = useLang()

  return (
    <section id="sound" className="section sound" aria-labelledby="sound-title">
      <div className="shell">
        <SectionHeader
          id="sound-title"
          eyebrow={copy.sound.eyebrow}
          title={copy.sound.title}
          subtitle={copy.sound.subtitle}
        />

        <ol className="sound__grid">
          {SFX_EDITS.map((item, index) => {
            const title = item.title[lang]
            const number = String(index + 1).padStart(2, '0')
            const peaks = SFX_WAVEFORMS[item.id] ?? []
            return (
              <li className="sound__cell" key={item.id}>
                <Reveal delay={index * 90}>
                  <article className="sound__card">
                    <VideoTile
                      video={item}
                      title={title}
                      className="sound__tile"
                      preloadAfter={false}
                      warmOnHover={false}
                    />

                    <div className="sound__foot">
                      <div className="sound__head">
                        <p className="sound__index">{number}</p>
                        <p className="sound__runtime">
                          <span>{copy.sound.runtime}</span> {item.duration}
                        </p>
                      </div>
                      <h3 className="sound__title">{title}</h3>

                      <div className="sound__wave" aria-hidden="true">
                        {peaks.map((peak, bar) => (
                          <span
                            className="sound__bar"
                            key={bar}
                            style={{ '--peak': peak } as CSSProperties}
                          />
                        ))}
                      </div>
                    </div>
                  </article>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
