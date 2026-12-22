import type { ReactNode } from 'react'
import type { VideoItem } from '../../content/media'
import { VideoTile } from './VideoTile'
import './Clip.css'

interface ClipProps {
  video: VideoItem
  title: string
  /** In colour. Otherwise the footage rests in black and white. */
  live?: boolean
  /** Drawn over the footage. */
  children?: ReactNode
}

/** A clip, the same everywhere on the page: the frame, then its title and runtime under it. */
export function Clip({ video, title, live = true, children }: ClipProps) {
  return (
    <article className="clip" data-live={live || undefined}>
      <VideoTile video={video} title={title}>
        {children}
      </VideoTile>
      <div className="clip__foot">
        <h3 className="clip__title">{title}</h3>
        <p className="clip__time">{video.duration}</p>
      </div>
    </article>
  )
}
