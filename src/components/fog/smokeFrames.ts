/** Depths drawn under one another in the fire's canvas: far, between, near. */
export const LAYERS = 3

/**
 * Lets another part of the page borrow the fire's nearer depths. The hero hangs
 * one between its word and the portrait and one in front of him, so a single
 * simulation fills the whole room.
 */
type Listener = (canvas: HTMLCanvasElement, rows: number) => void

const listeners = new Set<Listener>()

export const announceSmoke = (canvas: HTMLCanvasElement, rows: number) =>
  listeners.forEach((listener) => listener(canvas, rows))

export const someoneListens = () => listeners.size > 0

export function onSmoke(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
