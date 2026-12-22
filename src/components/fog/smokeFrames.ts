/**
 * Lets another part of the page borrow the smoke's picture. The hero copies it
 * in front of the portrait, so one simulation serves both layers.
 */
type Listener = (smoke: HTMLCanvasElement) => void

const listeners = new Set<Listener>()

export const announceSmoke = (canvas: HTMLCanvasElement) => listeners.forEach((listener) => listener(canvas))

export function onSmoke(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
