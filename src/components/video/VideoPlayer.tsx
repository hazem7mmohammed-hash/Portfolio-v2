import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { drivePlayerUrl, setOf } from '../../content/media'
import type { VideoItem } from '../../content/media'
import { useLang } from '../../i18n'
import { IconArrow, IconClose } from '../ui/icons'
import { useActiveVideo, videoStore } from './videoStore'
import { warmDrive } from './warmDrive'
import './VideoPlayer.css'

/** Drive's player draws its first frame about this long after its page has loaded. */
const FIRST_FRAME_MS = 650
/** If the page never reports back, show whatever is there. */
const GIVE_UP_MS = 9000
/** Below this width Drive's controls get cramped: lay it out at this size and scale the whole thing down. */
const FRAME_MIN_WIDTH = 560

/**
 * The screening room. The still you clicked grows into the middle of the
 * screen and becomes the video: Drive's player loads behind it, starts by
 * itself, and the still fades once there is a picture. Next to it stand the
 * other videos from the same part of the page, one click away.
 */
export function VideoPlayer() {
  const { copy, lang, dir } = useLang()
  const video = useActiveVideo()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const queueRef = useRef<HTMLOListElement>(null)
  const set = video ? setOf(video) : []
  const index = video ? set.indexOf(video) : 0

  // Drive's code is fetched ahead of time, once the page itself has settled.
  useEffect(() => {
    let timer = 0
    const later = () => (timer = window.setTimeout(warmDrive, 2500))
    if (document.readyState === 'complete') later()
    else window.addEventListener('load', later, { once: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('load', later)
    }
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (video && !dialog.open) dialog.showModal()
    else if (!video && dialog.open) dialog.close()
    // Drive's frame would take the keyboard, and with it the arrow keys and Escape.
    if (video && (document.activeElement === document.body || document.activeElement?.tagName === 'IFRAME')) {
      dialog.focus({ preventScroll: true })
    }
    // The page behind stays where it is.
    document.documentElement.toggleAttribute('data-screening', Boolean(video))
    queueRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [video])

  const go = useCallback((to: number) => videoStore.open(set[(to + set.length) % set.length]), [set])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') go(index + dir)
    else if (event.key === 'ArrowLeft') go(index - dir)
  }

  return (
    <dialog
      ref={dialogRef}
      className="player"
      tabIndex={-1}
      aria-label={video?.title[lang] ?? copy.video.play}
      onClose={videoStore.close}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        if ((event.target as HTMLElement).matches('.player, .player__room')) videoStore.close()
      }}
    >
      {video && (
        <div className="player__room">
          {/* The room takes on the colour of what is playing. */}
          <img className="player__light" key={`light-${video.id}`} src={video.poster} alt="" aria-hidden="true" />

          <header className="player__info">
            <h2 className="player__title">{video.title[lang]}</h2>
            <p className="player__time" dir="ltr">
              {video.duration}
            </p>
          </header>

          <Screen key={video.id} video={video} title={video.title[lang]} loading={copy.video.loading} />

          {set.length > 1 && (
            <nav className="player__set">
              <button type="button" className="player__step" onClick={() => go(index - 1)} aria-label={copy.fullVideos.prev}>
                <IconArrow size={24} style={{ rotate: '180deg' }} />
              </button>
              <ol ref={queueRef}>
                {set.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={item === video || undefined}
                      aria-label={item.title[lang]}
                      onClick={() => videoStore.open(item)}
                    >
                      <img src={item.poster} alt="" width={480} height={854} decoding="async" draggable={false} />
                    </button>
                  </li>
                ))}
              </ol>
              <button type="button" className="player__step" onClick={() => go(index + 1)} aria-label={copy.fullVideos.next}>
                <IconArrow size={24} />
              </button>
            </nav>
          )}

          <button type="button" className="player__close" onClick={videoStore.close} aria-label={copy.video.close}>
            <IconClose size={26} />
          </button>
        </div>
      )}
    </dialog>
  )
}

function Screen({ video, title, loading }: { video: VideoItem; title: string; loading: string }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLIFrameElement>(null)
  const timer = useRef(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    timer.current = window.setTimeout(() => setReady(true), GIVE_UP_MS)
    return () => window.clearTimeout(timer.current)
  }, [])

  useLayoutEffect(() => {
    const stage = stageRef.current
    const frame = frameRef.current
    if (!stage || !frame) return
    const fit = () => {
      const { clientWidth: width, clientHeight: height } = stage
      if (!width || !height) return
      const scale = Math.min(1, width / FRAME_MIN_WIDTH)
      frame.style.width = `${width / scale}px`
      frame.style.height = `${height / scale}px`
      frame.style.transform = scale < 1 ? `scale(${scale})` : ''
    }
    const observer = new ResizeObserver(fit)
    observer.observe(stage)
    fit()
    return () => observer.disconnect()
  }, [])

  const onLoad = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setReady(true), FIRST_FRAME_MS)
  }

  return (
    <div
      className="player__stage"
      ref={stageRef}
      data-ready={ready || undefined}
      style={{ '--aspect': video.aspect ?? 9 / 16 } as CSSProperties}
    >
      <iframe
        ref={frameRef}
        src={drivePlayerUrl(video.driveId)}
        title={title}
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        onLoad={onLoad}
      />
      <img className="player__still" src={video.poster} alt="" aria-hidden="true" />
      <span className="player__wait" role="status">
        <span>{ready ? '' : loading}</span>
      </span>
    </div>
  )
}
