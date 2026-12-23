import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { Clip } from './Clip'
import './ClipRow.css'

/** Clips side by side, all the same height, together as wide as the page. On a phone, a strip to swipe. */
export function ClipRow({ videos }: { videos: VideoItem[] }) {
  const { lang } = useLang()
  const aspects = videos.map((video) => video.aspect ?? 9 / 16)
  const total = aspects.reduce((sum, aspect) => sum + aspect, 0)

  return (
    <ol className="clip-row" style={{ '--total': total, '--gaps': videos.length - 1 } as React.CSSProperties}>
      {videos.map((video, index) => (
        <li key={video.id} style={{ '--aspect': aspects[index] } as React.CSSProperties}>
          <Clip video={video} title={video.title[lang]} />
        </li>
      ))}
    </ol>
  )
}
