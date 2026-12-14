import { useEffect } from 'react'
import type { RefObject } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../lib/env'

/**
 * Mouse parallax for every `[data-depth]` element inside `containerRef`.
 *
 * Writes the individual `translate` property, so it composes with GSAP, which
 * owns `transform` on the same elements. The loop only runs while layers are
 * still easing toward the cursor.
 */
export function usePointerParallax(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current
    if (!container || !hasFinePointer() || prefersReducedMotion()) return

    const layers = Array.from(container.querySelectorAll<HTMLElement>('[data-depth]')).map((el) => ({
      el,
      depth: Number(el.dataset.depth) || 0,
    }))
    if (!layers.length) return

    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let frame = 0

    const render = () => {
      current.x += (target.x - current.x) * 0.08
      current.y += (target.y - current.y) * 0.08
      for (const { el, depth } of layers) {
        el.style.translate = `${(-current.x * depth).toFixed(2)}px ${(-current.y * depth * 0.55).toFixed(2)}px`
      }
      const settling = Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001
      frame = settling ? requestAnimationFrame(render) : 0
    }

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }

    // Normalise against the viewport: no layout reads inside the handler.
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      target.x = (event.clientX / window.innerWidth) * 2 - 1
      target.y = (event.clientY / window.innerHeight) * 2 - 1
      kick()
    }

    const onPointerLeave = () => {
      target.x = 0
      target.y = 0
      kick()
    }

    container.addEventListener('pointermove', onPointerMove, { passive: true })
    container.addEventListener('pointerleave', onPointerLeave)

    return () => {
      cancelAnimationFrame(frame)
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
      for (const { el } of layers) el.style.translate = ''
    }
  }, [containerRef])
}
