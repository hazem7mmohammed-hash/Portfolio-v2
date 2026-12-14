import { useEffect } from 'react'
import type { RefObject } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../../lib/env'
import { observe } from '../../lib/observe'

interface Ember {
  x: number
  y: number
  radius: number
  rise: number
  driftX: number
  phase: number
  sway: number
  flicker: number
  alpha: number
  bokeh: boolean
}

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
 * Embers rising through the hero haze. Runs only while the hero is on screen
 * and the tab is visible; skipped entirely for reduced motion.
 */
export function useEmbers(canvasRef: RefObject<HTMLCanvasElement | null>, hostRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current
    const host = hostRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx || prefersReducedMotion()) return

    const fine = hasFinePointer()
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
    const frameInterval = fine ? 0 : 1000 / 30
    let width = 0
    let height = 0

    const resize = () => {
      width = host.clientWidth
      height = host.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = (anywhere: boolean): Ember => {
      const bokeh = Math.random() < 0.22
      return {
        x: Math.random() * width,
        y: anywhere ? height * (0.2 + Math.random() * 0.85) : height + 8 + Math.random() * 48,
        radius: bokeh ? 2.2 + Math.random() * 2.2 : 0.7 + Math.random() * 1.4,
        rise: bokeh ? 0.22 + Math.random() * 0.35 : 0.35 + Math.random() * 0.85,
        driftX: (Math.random() - 0.5) * 0.28,
        phase: Math.random() * Math.PI * 2,
        sway: 0.18 + Math.random() * 0.45,
        flicker: 2.5 + Math.random() * 5.5,
        alpha: bokeh ? 0.18 + Math.random() * 0.22 : 0.45 + Math.random() * 0.5,
        bokeh,
      }
    }

    const bokehSprite = makeSprite(48, [
      [0, 'rgba(255, 70, 30, 0.65)'],
      [0.45, 'rgba(225, 16, 6, 0.35)'],
      [1, 'rgba(180, 0, 0, 0)'],
    ])
    const emberSprite = makeSprite(28, [
      [0, 'rgba(255, 225, 175, 1)'],
      [0.22, 'rgba(255, 95, 35, 0.8)'],
      [0.55, 'rgba(225, 16, 6, 0.28)'],
      [1, 'rgba(180, 0, 0, 0)'],
    ])

    resize()
    const embers = Array.from({ length: fine ? 30 : 14 }, () => spawn(true))

    let frame = 0
    let last = 0
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      if (frameInterval && last && now - last < frameInterval) return
      const dt = last ? Math.min(48, now - last) / 16.67 : 1
      last = now
      const t = now / 1000

      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i]
        e.phase += 0.018 * dt
        e.x += (e.driftX + Math.sin(e.phase) * e.sway + Math.cos(e.phase * 0.47) * 0.15) * dt
        e.y -= e.rise * dt
        if (e.y < -16 || e.x < -32 || e.x > width + 32) {
          embers[i] = spawn(false)
          continue
        }
        const fadeIn = Math.min(1, (height - e.y + 36) / 90)
        const fadeOut = Math.min(1, Math.max(0, (e.y - height * 0.1) / (height * 0.42)))
        const pulse = 0.72 + 0.28 * Math.sin(t * e.flicker + e.phase)
        const alpha = e.alpha * fadeIn * fadeOut * pulse
        if (alpha <= 0.01) continue
        const outer = e.radius * (e.bokeh ? 5.2 : 4.2)
        ctx.globalAlpha = alpha
        ctx.drawImage(e.bokeh ? bokehSprite : emberSprite, e.x - outer, e.y - outer, outer * 2, outer * 2)
      }
      ctx.globalAlpha = 1
    }

    let onScreen = false
    const sync = () => {
      const run = onScreen && document.visibilityState === 'visible'
      if (run && !frame) {
        last = 0
        frame = requestAnimationFrame(step)
      } else if (!run && frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const stopObserving = observe(host, (entry) => {
      onScreen = entry.isIntersecting
      sync()
    })
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    document.addEventListener('visibilitychange', sync)

    return () => {
      cancelAnimationFrame(frame)
      stopObserving()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [canvasRef, hostRef])
}
