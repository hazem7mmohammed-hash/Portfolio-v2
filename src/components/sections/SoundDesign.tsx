import type { CSSProperties } from 'react'
import { SFX_EDITS } from '../../content/media'
import { SFX_WAVEFORMS } from '../../content/waveforms'
import { useLang } from '../../i18n'
import { MediaCard } from '../ui/MediaCard'
import { Reveal } from '../ui/Reveal'
import { SectionHeader } from '../ui/SectionHeader'
import './SoundDesign.css'

/**
 * Three static sleeves for the sound-led cuts. Each carries the clip's own
 * waveform under its title — real peak data (see content/waveforms.ts), so a
 * quiet stretch flattens out because the audio is quiet there, not because a
 * bar was drawn short.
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
            const peaks = SFX_WAVEFORMS[item.id] ?? []
            return (
              <li className="sound__cell" key={item.id}>
                <Reveal delay={index * 90}>
                  <MediaCard
                    video={item}
                    title={item.title[lang]}
                    index={String(index + 1).padStart(2, '0')}
                    runtimeLabel={copy.sound.runtime}
                  >
                    <div className="sound__wave" aria-hidden="true">
                      {peaks.map((peak, bar) => (
                        <span
                          className="sound__bar"
                          key={bar}
                          style={{ '--peak': peak } as CSSProperties}
                        />
                      ))}
                    </div>
                  </MediaCard>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
