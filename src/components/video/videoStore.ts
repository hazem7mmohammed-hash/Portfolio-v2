import { useSyncExternalStore } from 'react'
import { hasFinePointer } from '../../lib/env'

/**
 * Site-wide video state, shared by every tile.
 *
 * - active: the one video whose player is open (playing or about to). Only one
 *   at a time; opening another closes the previous, which unmounts its player
 *   and so stops it.
 * - warm: players loaded ahead of time so they are ready when clicked. Capped
 *   (fewer on phones), because each Drive player is a full page.
 *
 * Tiles subscribe through useSyncExternalStore with boolean selectors, so a
 * change only re-renders the tiles whose answer changed.
 */
let activeId: string | null = null
let warm: string[] = []
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())

/** Each Drive player is a full Google page in memory; phones get fewer. */
const maxWarm = () => (hasFinePointer() ? 8 : 4)

const dropWarm = (id: string) => {
  warm = warm.filter((warmId) => warmId !== id)
}

export const videoStore = {
  get: () => activeId,
  activate(id: string) {
    if (activeId === id) return
    // The previous player closes completely; a warm but hidden player would keep playing.
    if (activeId) dropWarm(activeId)
    activeId = id
    emit()
  },
  /** Close the active video, but only if `id` is still the one open. */
  release(id: string) {
    if (activeId !== id) return
    dropWarm(id)
    activeId = null
    emit()
  },
  /**
   * Start loading a player before it is needed. A clear signal of intent
   * (hover, focus) makes room by dropping the least recently warmed player;
   * a speculative preload (`evict: false`) only takes a free slot.
   */
  warm(id: string, { evict = true }: { evict?: boolean } = {}) {
    const at = warm.indexOf(id)
    if (at !== -1 && at === warm.length - 1) return
    if (at === -1 && !evict && warm.length >= maxWarm()) return
    warm = [...warm.filter((warmId) => warmId !== id), id]
    while (warm.length > maxWarm()) {
      warm.splice(warm.findIndex((warmId) => warmId !== activeId), 1)
    }
    emit()
  },
  /** Drop a preloaded player that is no longer needed. Never closes the open one. */
  cool(id: string) {
    if (id === activeId || !warm.includes(id)) return
    dropWarm(id)
    emit()
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    startFocusWatch()
    return () => {
      listeners.delete(listener)
    }
  },
}

export function useIsActiveVideo(id: string) {
  return useSyncExternalStore(
    videoStore.subscribe,
    () => activeId === id,
    () => false,
  )
}

export function useIsWarmVideo(id: string) {
  return useSyncExternalStore(
    videoStore.subscribe,
    () => warm.includes(id),
    () => false,
  )
}

/*
 * A click inside a Drive player happens in another document, so the page sees
 * no click. It does see focus move into the iframe: the window blurs and
 * document.activeElement becomes that iframe. Focus can then hop from one
 * player to another with no further event on this page, so while focus is
 * inside a player the active element is checked a few times a second.
 */
let watching = false
let poll = 0

const syncFromFocus = () => {
  const frame = document.activeElement
  if (!(frame instanceof HTMLIFrameElement)) return
  const id = frame.closest<HTMLElement>('[data-video-id]')?.dataset.videoId
  if (id) videoStore.activate(id)
}

function startFocusWatch() {
  if (watching || typeof window === 'undefined') return
  watching = true
  window.addEventListener('blur', () => {
    // Some browsers move activeElement just after the blur event.
    window.setTimeout(syncFromFocus, 0)
    window.clearInterval(poll)
    poll = window.setInterval(syncFromFocus, 300)
  })
  window.addEventListener('focus', () => window.clearInterval(poll))
}
