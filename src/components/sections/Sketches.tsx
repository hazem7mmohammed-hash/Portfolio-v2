import { SKETCHES } from '../../content/media'
import { useLang } from '../../i18n'
import { Depth } from '../depth/Depth'
import { SectionHeader } from '../ui/SectionHeader'
import { Clip } from '../video/Clip'
import './Sketches.css'

/** Few of them, and it says so itself: one clip as tall as the screen allows, and a line in his own hand. */
export function Sketches() {
  const { copy, lang } = useLang()
  return (
    <Depth id="sketches" labelledBy="sketches-title">
      <div className="shell sketches">
        <div className="sketches__words">
          <SectionHeader id="sketches-title" title={copy.sketches.title} />
          <p className="sketches__line">{copy.sketches.line}</p>
        </div>
        <ul className="sketches__clips">
          {SKETCHES.map((video) => (
            <li key={video.id}>
              <Clip video={video} title={video.title[lang]} />
            </li>
          ))}
        </ul>
      </div>
    </Depth>
  )
}
