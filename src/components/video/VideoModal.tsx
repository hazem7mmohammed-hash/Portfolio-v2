import { useEffect, useRef, useState } from 'react'
import { drivePreviewUrl } from '../../content/media'
import { useLang } from '../../i18n'
import { useActiveVideo, videoStore } from './videoStore'
import './VideoModal.css'

/**
 * Drive's embed fires `load` before its player UI settles. Keeping our custom
 * poster loader visible for a moment hides Drive's gray spinner flash.
 */
const SETTLE_MS = 1600

/**
 * Custom-themed player modal shared by all video tiles.
 *
 * Opening playback in a dedicated dialog keeps every card on the page in the
 * portfolio's own theme and prevents cramped, scaled-down iframes on phones.
 */
export function VideoModal() {
  const { copy } = useLang()
  const active = useActiveVideo()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [ready, setReady] = useState(false)
  const settleTimer = useRef(0)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    window.clearTimeout(settleTimer.current)
    setReady(false)

    if (active) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }

    return () => window.clearTimeout(settleTimer.current)
  }, [active])

  const close = () => videoStore.release()

  const onFrameLoad = () => {
    window.clearTimeout(settleTimer.current)
    settleTimer.current = window.setTimeout(() => setReady(true), SETTLE_MS)
  }

  return (
    <dialog
      ref={dialogRef}
      className="video-dialog"
      aria-label={active?.title ?? copy.video.play}
      onClose={close}
      onClick={(event) => {
        if (event.target === dialogRef.current) close()
      }}
    >
      {active && (
        <div className="video-dialog__panel">
          <header className="video-dialog__head">
            <div className="video-dialog__meta">
              <h3 className="video-dialog__title">{active.title}</h3>
              <p className="video-dialog__sub">
                <span>{active.video.duration}</span>
                <span aria-hidden="true">·</span>
                <span>{active.video.year}</span>
              </p>
            </div>
            <button type="button" className="video-dialog__close" onClick={close}>
              {copy.video.close}
            </button>
          </header>

          <div className="video-dialog__stage">
            <div className={`video-dialog__cover${ready ? ' is-ready' : ''}`} aria-hidden={ready}>
              <img
                className="video-dialog__poster"
                src={active.video.poster}
                alt=""
                draggable={false}
              />
              <div className="video-dialog__loader">
                <span className="video-dialog__spinner" aria-hidden="true" />
                <span className="video-dialog__loading-text">{copy.video.loading}</span>
              </div>
            </div>

            <iframe
              key={active.video.id}
              className={`video-dialog__frame${ready ? ' is-ready' : ''}`}
              src={drivePreviewUrl(active.video.driveId)}
              title={active.title}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              onLoad={onFrameLoad}
            />
          </div>
        </div>
      )}
    </dialog>
  )
}
