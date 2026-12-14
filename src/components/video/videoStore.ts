import { useSyncExternalStore } from 'react'

/**
 * Site-wide "which video is playing with sound" state.
 *
 * Only one video may play with sound at a time. Tiles subscribe through
 * useSyncExternalStore with a boolean selector, so when the active id changes
 * only the tile that stopped and the tile that started re-render.
 */
let activeId: string | null = null
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())

export const videoStore = {
  get: () => activeId,
  activate(id: string) {
    if (activeId === id) return
    activeId = id
    emit()
  },
  /** Clear the active video, but only if `id` is still the one playing. */
  release(id: string) {
    if (activeId !== id) return
    activeId = null
    emit()
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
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
