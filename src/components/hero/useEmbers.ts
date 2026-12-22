import { useEffect } from 'react'
import type { RefObject } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../../lib/env'
import { observe } from '../../lib/observe'

interface Ember {
  x: number
  y: number
  /** 0 is by the horizon, 1 is right in front of the lens. */
  z: number
  size: number
  rise: number
  phase: number
  sway: number
  flicker: number
  life: number
}

const FAR_LIMIT = 0.55

/** Radial gradients are pre-rendered once; per-frame work is just drawImage. */
function makeSprite(size: number, stops: Array<[number, string]>) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const half = size / 2
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half)
    for (const [offset, color] of stops) gradient.addColorStop(offset, color)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  return canvas
}

/**
 * Embers thrown up by the fire, at every distance from the lens. The far ones
 * are pinpricks that climb slowly behind the portrait; the near ones are large,
 * out of focus, fast, and slide furthest when the pointer or the scroll moves
 * the view. Runs only while the hero is on screen; skipped for reduced motion.
 */
export function useEmbers(
  farRef: RefObject<HTMLCanvasElement | null>,
  nearRef: RefObject<HTMLCanvasElement | null>,
  hostRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const host = hostRef.current
    const far = farRef.current?.getContext('2d')
    const near = nearRef.current?.getContext('2d')
    if (!host || !far || !near || prefersReducedMotion()) return

    const fine = hasFinePointer()
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    const frameInterval = fine ? 0 : 1000 / 30
    let width = 0
    let height = 0

    const resize = () => {
      width = host.clientWidth
      height = host.clientHeight
      for (const ctx of [far, near]) {
        ctx.canvas.width = Math.round(width * dpr)
        ctx.canvas.height = Math.round(height * dpr)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
    }

    const spawn = (anywhere: boolean): Ember => {
      // Many far, few near: that is what gives the room its depth.
      const z = Math.pow(Math.random(), 1.9)
      // Most leave the middle of the fire, behind him; the near ones come from anywhere.
      const spread = 0.24 + z * 0.4
      const x = 0.5 + (Math.random() + Math.random() - 1) * spread * 1.5
      return {
        x: x * width,
        y: anywhere ? height * Math.random() : height * (0.94 - (1 - z) * 0.08) + Math.random() * 40,
        z,
        size: 0.7 + z * z * 5.4 + Math.random() * 0.7,
        rise: (26 + z * 120) * (0.7 + Math.random() * 0.7),
        phase: Math.random() * Math.PI * 2,
        sway: (10 + z * 34) * (0.6 + Math.random() * 0.8),
        flicker: 3 + Math.random() * 7,
        life: 0.5 + Math.random() * 0.5,
      }
    }

    const spark = makeSprite(32, [
      [0, 'rgba(255, 236, 190, 1)'],
      [0.16, 'rgba(255, 140, 50, 0.95)'],
      [0.42, 'rgba(236, 30, 8, 0.4)'],
      [1, 'rgba(180, 0, 0, 0)'],
    ])
    // Out of focus: an even disc with a soft edge.
    const disc = makeSprite(64, [
      [0, 'rgba(255, 92, 34, 0.5)'],
      [0.62, 'rgba(240, 38, 12, 0.42)'],
      [0.82, 'rgba(214, 14, 6, 0.2)'],
      [1, 'rgba(180, 0, 0, 0)'],
    ])

    resize()
    const embers = Array.from({ length: fine ? 110 : 46 }, () => spawn(true))

    let frame = 0
    let last = 0
    let lastScroll = window.scrollY
    const view = { x: 0, y: 0, toX: 0, toY: 0 }
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      if (frameInterval && last && now - last < frameInterval) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      const t = now / 1000
      const scroll = window.scrollY
      const scrolled = scroll - lastScroll
      lastScroll = scroll
      view.x += (view.toX - view.x) * 0.07
      view.y += (view.toY - view.y) * 0.07

      for (const ctx of [far, near]) {
        ctx.globalAlpha = 1
        ctx.clearRect(0, 0, width, height)
        ctx.globalCompositeOperation = 'lighter'
      }
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i]
        e.phase += dt * (0.9 + e.z)
        // The hot column in the middle pulls them in low down and throws them apart higher up.
        const lift = 1 - e.y / height
        const pull = (width / 2 - e.x) * (0.1 - lift * 0.16)
        e.x += (Math.sin(e.phase) * e.sway + Math.sin(e.phase * 2.3 + i) * e.sway * 0.4 + pull) * dt
        e.y -= e.rise * (0.75 + 0.5 * Math.sin(e.phase * 0.7 + i)) * dt + scrolled * e.z * 0.35
        if (e.y < -40 || e.x < -80 || e.x > width + 80) {
          embers[i] = spawn(false)
          continue
        }
        // They burn out on the way up, some sooner than others.
        const left = Math.min(1, Math.max(0, (e.life * 1.15 - lift) / 0.3))
        const alpha = (0.55 + 0.45 * Math.sin(t * e.flicker + e.phase)) * left * (e.z > FAR_LIMIT ? 0.62 : 0.5 + e.z)
        if (alpha <= 0.02) continue
        const outOfFocus = e.z > FAR_LIMIT
        const outer = e.size * (outOfFocus ? 2.6 : 3.4)
        const ctx = outOfFocus ? near : far
        ctx.globalAlpha = alpha
        ctx.drawImage(
          outOfFocus ? disc : spark,
          e.x - outer - view.x * e.z * 120,
          e.y - outer - view.y * e.z * 60,
          outer * 2,
          outer * 2,
        )
      }
    }

    let onScreen = false
    const sync = () => {
      const run = onScreen && document.visibilityState === 'visible'
      if (run && !frame) {
        last = 0
        lastScroll = window.scrollY
        frame = requestAnimationFrame(step)
      } else if (!run && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      view.toX = event.clientX / window.innerWidth - 0.5
      view.toY = event.clientY / window.innerHeight - 0.5
    }

    const stopObserving = observe(host, (entry) => {
      onScreen = entry.isIntersecting
      sync()
    })
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    host.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', sync)

    return () => {
      cancelAnimationFrame(frame)
      stopObserving()
      resizeObserver.disconnect()
      host.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [farRef, nearRef, hostRef])
}
