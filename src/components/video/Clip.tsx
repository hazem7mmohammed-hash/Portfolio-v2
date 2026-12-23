import type { VideoItem } from '../../content/media'
import { VideoTile } from './VideoTile'
import './Clip.css'

interface ClipProps {
  video: VideoItem
  title: string
  /** In colour. Otherwise the footage rests in black and white. */
  live?: boolean
}

/** A clip, the same everywhere on the page. Its name is only spoken, by screen readers. */
export function Clip({ video, title, live = true }: ClipProps) {
  return (
    <article className="clip" data-live={live || undefined}>
      <VideoTile video={video} title={title} />
    </article>
  )
}
