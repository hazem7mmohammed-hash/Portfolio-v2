/**
 * One smoothed pointer shared by every fog layer: a single passive window
 * listener, and one update per animation frame however many layers read it.
 *
 * x/y are CSS pixels in the viewport. vx/vy are the smoothed point's velocity
 * in viewport heights per second; they ease to zero once the pointer stops,
 * which is what lets the stirred smoke settle back. presence fades in on
 * movement and out after a couple of idle seconds (or when the pointer leaves).
 */
export interface PointerSample {
  x: number
  y: number
  vx: number
  vy: number
  presence: number
}

const IDLE_MS = 2500

const sample: PointerSample = { x: 0, y: 0, vx: 0, vy: 0, presence: 0 }
let targetX = 0
let targetY = 0
let seen = false
let lastInput = -Infinity
let lastSample = -1
let users = 0

const onMove = (event: PointerEvent) => {
  targetX = event.clientX
  targetY = event.clientY
  lastInput = performance.now()
  if (!seen) {
    seen = true
    sample.x = targetX
    sample.y = targetY
  }
}

const onLeave = () => {
  lastInput = -Infinity
}

/** Start listening (ref-counted). Returns the matching release. */
export function retainPointer() {
  if (users++ === 0) {
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
  }
  return () => {
    if (--users > 0) return
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
  }
}

/** Advance the smoothing to `now` (an rAF timestamp) and return the result. */
export function samplePointer(now: number): PointerSample {
  if (now === lastSample) return sample
  const dt = lastSample < 0 ? 0 : Math.min(0.1, (now - lastSample) / 1000)
  lastSample = now
  if (!seen || dt === 0) return sample

  const follow = 1 - Math.exp(-dt * 10)
  const x = sample.x + (targetX - sample.x) * follow
  const y = sample.y + (targetY - sample.y) * follow
  const height = window.innerHeight || 1

  const ease = 1 - Math.exp(-dt * 6)
  sample.vx += ((x - sample.x) / height / dt - sample.vx) * ease
  sample.vy += ((y - sample.y) / height / dt - sample.vy) * ease
  sample.x = x
  sample.y = y

  const active = now - lastInput < IDLE_MS ? 1 : 0
  sample.presence += (active - sample.presence) * (1 - Math.exp(-dt * 3))
  return sample
}
