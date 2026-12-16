import type { ReactNode } from 'react'
import type { VideoItem } from '../../content/media'
import { VideoTile } from '../video/VideoTile'
import './MediaCard.css'

interface MediaCardProps {
  video: VideoItem
  title: string
  /** Two digits, printed above the title. */
  index: string
  /** Label for the runtime, so each section can word it its own way. */
  runtimeLabel: string
  /** Extra line under the title, e.g. the sound section's waveform. */
  children?: ReactNode
}

/**
 * The sleeve shared by the Before & After and Sound Design rows: a still, then
 * a foot with the cut's index, runtime and title. Sections that carry extra
 * data (a waveform) pass it as children. Nothing here moves or reacts beyond
 * the tile's own hover, which keeps the two rows quiet next to the Showreel.
 */
export function MediaCard({ video, title, index, runtimeLabel, children }: MediaCardProps) {
  return (
    <article className="media-card">
      <VideoTile video={video} title={title} className="media-card__tile" />

      <div className="media-card__foot">
        <div className="media-card__head">
          <p className="media-card__index">{index}</p>
          <p className="media-card__runtime">
            <span>{runtimeLabel}</span> {video.duration}
          </p>
        </div>

        <h3 className="media-card__title">{title}</h3>

        {children}
      </div>
    </article>
  )
}
