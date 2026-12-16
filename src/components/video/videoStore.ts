import { useSyncExternalStore } from 'react'
import type { VideoItem } from '../../content/media'

export interface ActiveVideo {
  video: VideoItem
  title: string
}

/**
 * Site-wide video state, shared by every tile and the player modal.
 *
 * Only one video can be open at a time. Opening a tile opens the custom
 * portfolio player modal (`VideoModal`) rather than mounting an inline Google
 * Drive iframe inside narrow or scaled cards, which keeps cards in the
 * portfolio's own theme and fixes cramped/clipped playback on phones.
 */
let active: ActiveVideo | null = null
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())

export const videoStore = {
  get: () => active?.video.id ?? null,
  getActive: () => active,
  activate(video: VideoItem, title: string) {
    if (active?.video.id === video.id) return
    active = { video, title }
    emit()
  },
  /** Close the active video, optionally only when `id` matches the open one. */
  release(id?: string) {
    if (!active) return
    if (id && active.video.id !== id) return
    active = null
    emit()
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

export function useActiveVideo() {
  return useSyncExternalStore(
    videoStore.subscribe,
    () => active,
    () => null,
  )
}

export function useIsActiveVideo(id: string) {
  return useSyncExternalStore(
    videoStore.subscribe,
    () => active?.video.id === id,
    () => false,
  )
}
