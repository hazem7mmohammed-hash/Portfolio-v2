import { memo, useEffect, useRef } from 'react'
import type { SyntheticEvent } from 'react'
import { drivePreviewUrl } from '../../content/media'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { observe } from '../../lib/observe'
import { IconClose, IconFullscreen, IconPlay } from '../ui/icons'
import { useIsActiveVideo, videoStore } from './videoStore'
import './VideoTile.css'

interface VideoTileProps {
  video: VideoItem
  title: string
  className?: string
}

const blockContextMenu = (event: SyntheticEvent) => event.preventDefault()

/**
 * Poster card that turns into Google Drive's embedded player when played.
 *
 * Drive answers every cross-site request for its raw file URLs with 403, so a
 * <video src> pointing at Drive cannot work on any site but Google's own. The
 * /preview page is Drive's supported embed and plays inside the site.
 *
 * Only the active tile mounts an iframe (see videoStore). Starting another
 * video, closing this one or scrolling it off screen unmounts the frame, which
 * stops playback and frees the player. Nothing is fetched from Drive before
 * the first click.
 */
export const VideoTile = memo(function VideoTile({ video, title, className }: VideoTileProps) {
  const { copy } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  const active = useIsActiveVideo(video.id)

  // While playing, stop once the tile leaves the screen (unless it is fullscreen).
  useEffect(() => {
    const root = rootRef.current
    if (!active || !root) return
    return observe(
      root,
      (entry) => {
        if (entry.isIntersecting || document.fullscreenElement === root) return
        videoStore.release(video.id)
      },
      { threshold: 0.15 },
    )
  }, [active, video.id])

  const play = () => videoStore.activate(video.id)
  const close = () => videoStore.release(video.id)

  const toggleFullscreen = () => {
    const root = rootRef.current
    if (!root) return
    if (document.fullscreenElement === root) {
      void document.exitFullscreen()
      return
    }
    videoStore.activate(video.id)
    // iPhone has no element fullscreen; the Drive player's own button covers it there.
    if (root.requestFullscreen) void root.requestFullscreen().catch(() => {})
  }

  return (
    <div ref={rootRef} className={`video-tile${active ? ' is-active' : ''}${className ? ` ${className}` : ''}`}>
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

      {active ? (
        <>
          {/* Sits under the iframe and shows until the player paints over it. */}
          <span className="video-tile__spinner" aria-hidden="true" />
          <iframe
            className="video-tile__frame"
            src={drivePreviewUrl(video.driveId)}
            title={title}
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
          />
          <button type="button" className="video-tile__icon-btn video-tile__close" onClick={close} aria-label={copy.video.close}>
            <IconClose size={16} />
          </button>
        </>
      ) : (
        <button type="button" className="video-tile__hit" onClick={play} aria-label={`${copy.video.play}: ${title}`}>
          <span className="video-tile__play" aria-hidden="true">
            <IconPlay />
          </span>
          <span className="video-tile__duration">{video.duration}</span>
        </button>
      )}

      <button
        type="button"
        className="video-tile__icon-btn video-tile__fullscreen"
        onClick={toggleFullscreen}
        aria-label={`${copy.video.fullscreen}: ${title}`}
      >
        <IconFullscreen />
      </button>
    </div>
  )
})
