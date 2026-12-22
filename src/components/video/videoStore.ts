import { useSyncExternalStore } from 'react'
import type { VideoItem } from '../../content/media'

/** The one video that is open in the player, shared by every tile and the player itself. */
let active: VideoItem | null = null
const listeners = new Set<() => void>()

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const set = (next: VideoItem | null) => {
  if (active === next) return
  active = next
  listeners.forEach((listener) => listener())
}

export const videoStore = {
  open: (video: VideoItem) => set(video),
  close: () => set(null),
}

export const useActiveVideo = () =>
  useSyncExternalStore(
    subscribe,
    () => active,
    () => null,
  )
