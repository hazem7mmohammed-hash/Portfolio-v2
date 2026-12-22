import { memo } from 'react'
import type { ReactNode, SyntheticEvent } from 'react'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { IconPlay } from '../ui/icons'
import { videoStore } from './videoStore'
import { warmDrive } from './warmDrive'
import './VideoTile.css'

interface VideoTileProps {
  video: VideoItem
  title: string
  className?: string
  /** Drawn over the footage and under the play button. */
  children?: ReactNode
}

const blockContextMenu = (event: SyntheticEvent) => event.preventDefault()

/** A video's still. Clicking it opens the player (see VideoPlayer). */
export const VideoTile = memo(function VideoTile({
  video,
  title,
  className,
  children,
}: VideoTileProps) {
  const { copy } = useLang()

  return (
    <div
      className={`video-tile${className ? ` ${className}` : ''}`}
      data-video-id={video.id}
      style={video.aspect ? { aspectRatio: video.aspect } : undefined}
    >
      <img
        className="video-tile__poster"
        src={video.poster}
        alt=""
        width={480}
        height={854}
        loading="lazy"
        decoding="async"
        draggable={false}
        onContextMenu={blockContextMenu}
      />

      {children}

      <button
        type="button"
        className="video-tile__hit"
        onPointerEnter={warmDrive}
        onClick={() => videoStore.open(video)}
        aria-label={`${copy.video.play}: ${title}`}
      >
        <span className="video-tile__play" aria-hidden="true">
          <IconPlay />
        </span>
      </button>
    </div>
  )
})
