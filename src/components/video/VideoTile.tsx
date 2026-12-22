import { memo } from 'react'
import type { ReactNode, SyntheticEvent } from 'react'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { IconPlay } from '../ui/icons'
import { useIsActiveVideo, videoStore } from './videoStore'
import './VideoTile.css'

interface VideoTileProps {
  video: VideoItem
  title: string
  className?: string
  /** Drawn over the footage and under the play button. */
  children?: ReactNode
}

const blockContextMenu = (event: SyntheticEvent) => event.preventDefault()

/**
 * Custom-themed poster preview card.
 *
 * Cards never embed Google Drive's iframe directly—hovering or tapping stays
 * inside the portfolio's dark crimson editorial theme, and activating a card
 * opens the shared `VideoModal` player sized cleanly for both desktop and
 * phone viewports.
 */
export const VideoTile = memo(function VideoTile({
  video,
  title,
  className,
  children,
}: VideoTileProps) {
  const { copy } = useLang()
  const active = useIsActiveVideo(video.id)

  const play = () => videoStore.activate(video, title)

  return (
    <div
      className={`video-tile${active ? ' is-active' : ''}${className ? ` ${className}` : ''}`}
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
        onClick={play}
        aria-label={`${copy.video.play}: ${title}`}
      >
        <span className="video-tile__play" aria-hidden="true">
          <IconPlay />
        </span>
      </button>
    </div>
  )
})
