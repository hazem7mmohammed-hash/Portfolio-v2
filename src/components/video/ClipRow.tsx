import type { ReactNode } from 'react'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { Reveal } from '../ui/Reveal'
import { Clip } from './Clip'
import './ClipRow.css'

interface ClipRowProps<T extends VideoItem> {
  videos: T[]
  /** Drawn over each clip's footage. */
  overlay?: (video: T) => ReactNode
}

/** Clips side by side, all the same height, together as wide as the page. On a phone, a strip to swipe. */
export function ClipRow<T extends VideoItem>({ videos, overlay }: ClipRowProps<T>) {
  const { lang } = useLang()
  const aspects = videos.map((video) => video.aspect ?? 9 / 16)
  const total = aspects.reduce((sum, aspect) => sum + aspect, 0)

  return (
    <ol className="clip-row" style={{ '--total': total, '--gaps': videos.length - 1 } as React.CSSProperties}>
      {videos.map((video, index) => (
        <li key={video.id} style={{ '--aspect': aspects[index] } as React.CSSProperties}>
          <Reveal delay={index * 90}>
            <Clip video={video} title={video.title[lang]}>
              {overlay?.(video)}
            </Clip>
          </Reveal>
        </li>
      ))}
    </ol>
  )
}
