import { useEffect } from 'react'
import type { RefObject } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../lib/env'
import { observe } from '../lib/observe'

/**
 * Depth for every `[data-depth]` element inside `containerRef`: the number is
 * how many pixels the layer slides when the view leans all the way to one side.
 *
 * The view leans with the mouse and never quite stands still, like a camera on
 * someone's shoulder, so phones see the depth too. It writes the individual
 * `translate` property, which composes with GSAP's `transform` on the same
 * elements, and only runs while the container is on screen.
 */
export function usePointerParallax(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current
    if (!container || prefersReducedMotion()) return

    const layers = Array.from(container.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
      el,
      depth: Number(el.dataset.depth) || 0,
    }))
    if (!layers.length) return

    const mouse = hasFinePointer()
    const sway = mouse ? 0.16 : 0.34
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let frame = 0
    let last = 0

    const render = (now: number) => {
      frame = requestAnimationFrame(render)
      const t = now / 1000
      // By time, not by frame: it follows the mouse equally fast on every screen.
      const follow = 1 - Math.exp(-5 * (last ? Math.min(0.1, t - last) : 1 / 60))
      last = t
      current.x += (target.x - current.x) * follow
      current.y += (target.y - current.y) * follow
      const x = current.x + Math.sin(t * 0.33) * sway
      const y = current.y + Math.sin(t * 0.47 + 1) * sway * 0.5
      for (const { el, depth } of layers) {
        el.style.translate = `${(-x * depth).toFixed(2)}px ${(-y * depth * 0.55).toFixed(2)}px`
      }
    }

    const unobserve = observe(container, (entry) => {
      cancelAnimationFrame(frame)
      last = 0
      frame = entry.isIntersecting ? requestAnimationFrame(render) : 0
    })

    // Normalise against the viewport: no layout reads inside the handler.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      target.x = (event.clientX / window.innerWidth) * 2 - 1
      target.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    const onPointerLeave = () => {
      target.x = 0
      target.y = 0
    }
    if (mouse) {
      container.addEventListener('pointermove', onPointerMove, { passive: true })
      container.addEventListener('pointerleave', onPointerLeave)
    }

    return () => {
      cancelAnimationFrame(frame)
      unobserve()
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      for (const { el } of layers) el.style.translate = ''
    }
  }, [containerRef])
}
