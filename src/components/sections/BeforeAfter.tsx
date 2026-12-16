import { BEFORE_AFTER } from '../../content/media'
import { useLang } from '../../i18n'
import { MediaCard } from '../ui/MediaCard'
import { Reveal } from '../ui/Reveal'
import { SectionHeader } from '../ui/SectionHeader'
import './BeforeAfter.css'

/**
 * The comparison cuts, shown as the same sleeve the sound row uses. Each clip
 * already carries both versions inside the frame, so the section only has to
 * present them: no seam, no scrub, nothing layered over the still.
 *
 * The middle card hangs lower than its neighbours so this row does not read as
 * a repeat of the aligned grid directly above it.
 */
export function BeforeAfter() {
  const { copy, lang } = useLang()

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
          {BEFORE_AFTER.map((item, index) => (
            <li className="ba__cell" key={item.id}>
              <Reveal delay={index * 90}>
                <MediaCard
                  video={item}
                  title={item.title[lang]}
                  index={String(index + 1).padStart(2, '0')}
                  runtimeLabel={copy.meta.duration}
                />
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
