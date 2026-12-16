import { memo, useEffect, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode, SyntheticEvent } from 'react'
import { drivePreviewUrl } from '../../content/media'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { observe } from '../../lib/observe'
import { IconPlay } from '../ui/icons'
import { useIsActiveVideo, useIsWarmVideo, videoStore } from './videoStore'
import './VideoTile.css'

interface VideoTileProps {
  video: VideoItem
  title: string
  className?: string
  /**
   * How long (ms) the tile must stay near the screen before its player
   * preloads, or false to not preload it (and drop a preloaded player; an open
   * one stays). Defaults to PRELOAD_DWELL_MS.
   */
  preloadAfter?: number | false
  /**
   * Mount the player when a mouse enters the tile (default). Off for tiles whose
   * hover belongs to the section — a before/after seam that the player would
   * otherwise cover after a couple of seconds.
   */
  warmOnHover?: boolean
  /** Drawn over the poster and under the controls; the player still covers it. */
  children?: ReactNode
}

/** Drive's player lays out for at least ~300px; narrower tiles get this width, scaled down to fit. */
const FRAME_MIN_WIDTH = 320
/**
 * Drive's page fires load before its player is ready: for a couple of seconds it
 * shows a spinner and ignores clicks. The player is only revealed after this.
 */
const SETTLE_MS = 2500
/**
 * Players preload while their tile is within this zone: a little behind the
 * screen and well ahead of it, so they are ready by the time the visitor gets there.
 */
const PRELOAD_ZONE = '40% 0px 150% 0px'
/** ...after staying in it this long, so a fast fling past a section loads nothing. */
const PRELOAD_DWELL_MS = 300

/** Visitors who asked their browser to save data get no speculative preloads. */
const saveData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

const blockContextMenu = (event: SyntheticEvent) => event.preventDefault()

const setFlag = (el: HTMLElement | null, name: 'hover' | 'loaded', on: boolean) => {
  if (!el) return
  if (on) el.dataset[name] = ''
  else delete el.dataset[name]
}

/**
 * Poster card backed by Google Drive's embedded player.
 *
 * Drive answers every cross-site request for its raw file URLs with 403, so a
 * <video src> pointing at Drive cannot work on any site but Google's own. The
 * /preview page is Drive's supported embed and plays inside the site.
 *
 * Loading: a player preloads as its tile comes near the screen (if a slot is
 * free), or at once on intent (mouse hover, keyboard focus). videoStore caps
 * how many exist; a tile that moves well away drops its preloaded player. On
 * desktop a ready player fades in under the pointer, so one click lands on
 * Drive's own play button. While a player is still loading, Drive shows its
 * own loader over the poster.
 *
 * Playing: clicking into a player makes it the active video (videoStore
 * watches focus moving into the iframe). Starting another or scrolling it off
 * screen unmounts the player, which is what stops it.
 *
 * Controls are Drive's own (play, seek, volume, fullscreen); nothing of ours
 * sits on top of an open player.
 */
export const VideoTile = memo(function VideoTile({
  video,
  title,
  className,
  preloadAfter = PRELOAD_DWELL_MS,
  warmOnHover = true,
  children,
}: VideoTileProps) {
  const { copy } = useLang()
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const active = useIsActiveVideo(video.id)
  const warm = useIsWarmVideo(video.id)
  const mounted = active || warm

  // While open, close once the tile leaves the screen (unless the player is fullscreen).
  useEffect(() => {
    const root = rootRef.current
    if (!active || !root) return
    return observe(
      root,
      (entry) => {
        if (entry.isIntersecting || document.fullscreenElement) return
        videoStore.release(video.id)
      },
      { threshold: 0.15 },
    )
  }, [active, video.id])

  // Preload while the tile is near the screen; drop the preloaded player once it has moved away.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (preloadAfter === false) videoStore.cool(video.id)
    const preload = preloadAfter !== false && !saveData()
    let timer = 0
    const unobserve = observe(
      root,
      (entry) => {
        window.clearTimeout(timer)
        if (!entry.isIntersecting) videoStore.cool(video.id)
        else if (preload) timer = window.setTimeout(() => videoStore.warm(video.id, { evict: false }), preloadAfter)
      },
      { rootMargin: PRELOAD_ZONE },
    )
    return () => {
      unobserve()
      window.clearTimeout(timer)
    }
  }, [preloadAfter, video.id])

  // Size the player (full tile, or FRAME_MIN_WIDTH scaled down so Drive never crops it) and track when it is ready.
  useEffect(() => {
    const root = rootRef.current
    const frame = frameRef.current
    if (!mounted || !root || !frame) return
    const fit = () => {
      const scale = Math.min(1, root.clientWidth / FRAME_MIN_WIDTH)
      frame.style.width = `${root.clientWidth / scale}px`
      frame.style.height = `${root.clientHeight / scale}px`
      frame.style.scale = scale < 1 ? String(scale) : ''
    }
    fit()
    const resizeObserver = new ResizeObserver(fit)
    resizeObserver.observe(root)
    let settle = 0
    const onLoad = () => {
      window.clearTimeout(settle)
      settle = window.setTimeout(() => setFlag(root, 'loaded', true), SETTLE_MS)
    }
    frame.addEventListener('load', onLoad)
    return () => {
      resizeObserver.disconnect()
      frame.removeEventListener('load', onLoad)
      window.clearTimeout(settle)
      setFlag(root, 'loaded', false)
    }
  }, [mounted])

  const onPointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setFlag(rootRef.current, 'hover', true)
    if (warmOnHover) videoStore.warm(video.id)
  }

  const onPointerLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    setFlag(rootRef.current, 'hover', false)
    // Backstop: if the pointer leaves a player the visitor clicked into, keep it open.
    if (frameRef.current && document.activeElement === frameRef.current) videoStore.activate(video.id)
  }

  const play = () => videoStore.activate(video.id)

  return (
    <div
      ref={rootRef}
      className={`video-tile${active ? ' is-active' : ''}${className ? ` ${className}` : ''}`}
      data-video-id={video.id}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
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

      {children && <div className="video-tile__overlay">{children}</div>}

      {mounted && (
        <iframe
          ref={frameRef}
          className="video-tile__frame"
          src={drivePreviewUrl(video.driveId)}
          title={title}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          tabIndex={active ? 0 : -1}
        />
      )}

      {!active && (
        <button
          type="button"
          className="video-tile__hit"
          onClick={play}
          onFocus={() => videoStore.warm(video.id)}
          aria-label={`${copy.video.play}: ${title}`}
        >
          <span className="video-tile__play" aria-hidden="true">
            <IconPlay />
          </span>
          <span className="video-tile__duration">{video.duration}</span>
        </button>
      )}
    </div>
  )
})
