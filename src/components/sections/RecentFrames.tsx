import { RECENT_FRAMES } from '../../content/media'
import { useLang } from '../../i18n'
import { Reveal } from '../ui/Reveal'
import { SectionHeader } from '../ui/SectionHeader'
import { VideoTile } from '../video/VideoTile'
import './RecentFrames.css'

export function RecentFrames() {
  const { copy, lang } = useLang()

  return (
    <section id="recent" className="section recent" aria-labelledby="recent-title">
      <div className="shell">
        <SectionHeader
          id="recent-title"
          eyebrow={copy.recent.eyebrow}
          title={copy.recent.title}
          subtitle={copy.recent.subtitle}
          align="center"
        />

        <ol className="recent__list">
          {RECENT_FRAMES.map((frame, index) => {
            const title = frame.title[lang]
            const number = String(index + 1).padStart(2, '0')
            return (
              <li key={frame.id} className="recent__item">
                <Reveal delay={index * 80}>
                  <div className="recent__media">
                    <VideoTile video={frame} title={title} />
                    <span className="recent__number">{number}</span>
                  </div>
                  <div className="recent__caption">
                    <div>
                      <p className="recent__label">
                        {copy.recent.frame} {number}
                      </p>
                      <h3 className="recent__title">{title}</h3>
                    </div>
                    <dl className="meta-list">
                      <div>
                        <dt>{copy.meta.year}</dt>
                        <dd>{frame.year}</dd>
                      </div>
                      <div>
                        <dt>{copy.meta.duration}</dt>
                        <dd>{frame.duration}</dd>
                      </div>
                    </dl>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
