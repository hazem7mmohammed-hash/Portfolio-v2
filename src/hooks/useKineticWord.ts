import { useEffect } from 'react'
import type { RefObject } from 'react'
import { hasFinePointer, prefersReducedMotion } from '../lib/env'

const DEFAULT_REST_STRETCH = 70
const REST_WEIGHT = 860
const STRETCH_RANGE = 50
const WEIGHT_RANGE = 110

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const damp = (from: number, to: number, lambda: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-lambda * dt))
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/**
 * A giant variable-font word that:
 *  1. is sized so its glyphs span the word's own width (written to `sizeVar` on
 *     `containerRef`), so CSS can give it side margins on small screens, and
 *  2. on a mouse, widens the letters near the cursor and narrows the others.
 *
 * `restStretch` is the letters' width at rest (font-stretch, %). A shorter word
 * can rest wider so it fills the same width without growing taller.
 *
 * Fitting only runs when the container width changes. The animation loop only
 * runs while letters are moving and stops itself once they settle.
 */
export function useKineticWord(
  containerRef: RefObject<HTMLElement | null>,
  wordRef: RefObject<HTMLElement | null>,
  sizeVar: string,
  { restStretch = DEFAULT_REST_STRETCH }: { restStretch?: number } = {},
) {
  useEffect(() => {
    const container = containerRef.current
    const word = wordRef.current
    if (!container || !word) return
    const chars = Array.from(word.children) as HTMLElement[]
    if (!chars.length) return

    const animate = hasFinePointer() && !prefersReducedMotion()
    const letters = chars.map(() => ({
      stretch: restStretch,
      weight: REST_WEIGHT,
      drawnStretch: restStretch,
      drawnWeight: REST_WEIGHT,
      center: 0,
    }))
    const proximity = new Float32Array(chars.length)
    const pointer = { x: 0, y: 0, inside: false }
    let fittedWidth = -1
    let frame = 0
    let last = 0

    const resetLetters = () => {
      letters.forEach((letter, i) => {
        letter.stretch = letter.drawnStretch = restStretch
        letter.weight = letter.drawnWeight = REST_WEIGHT
        chars[i].style.fontStretch = `${restStretch}%`
        chars[i].style.fontWeight = `${REST_WEIGHT}`
      })
    }

    const fit = (force = false) => {
      const width = word.clientWidth
      if (!width || (!force && width === fittedWidth)) return
      fittedWidth = width
      cancelAnimationFrame(frame)
      frame = 0
      resetLetters()
      container.style.setProperty(sizeVar, '100px')
      const span = chars[chars.length - 1].getBoundingClientRect().right - chars[0].getBoundingClientRect().left
      if (span > 0) container.style.setProperty(sizeVar, `${((width / span) * 100).toFixed(2)}px`)
      if (animate) {
        for (let i = 0; i < chars.length; i++) {
          const rect = chars[i].getBoundingClientRect()
          letters[i].center = rect.left + rect.width / 2
        }
      }
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(0.064, (now - last) / 1000) : 1 / 60
      last = now

      // Read phase first, then only writes, so the loop never forces a layout.
      const rect = word.getBoundingClientRect()
      const viewport = window.innerHeight
      const sigma = Math.max(120, fittedWidth * 0.1)
      const strength = pointer.inside
        ? 1 - smoothstep(viewport * 0.18, viewport * 0.8, Math.abs(pointer.y - (rect.top + rect.height * 0.35)))
        : 0

      let mean = 0
      for (let i = 0; i < letters.length; i++) {
        const dx = (pointer.x - letters[i].center) / sigma
        proximity[i] = strength * Math.exp(-dx * dx)
        mean += proximity[i]
      }
      mean /= letters.length

      let moving = false
      for (let i = 0; i < letters.length; i++) {
        const letter = letters[i]
        const offset = proximity[i] - mean
        const targetStretch = clamp(restStretch + STRETCH_RANGE * offset, 62, 125)
        const targetWeight = clamp(REST_WEIGHT + WEIGHT_RANGE * offset, 700, 900)
        letter.stretch = damp(letter.stretch, targetStretch, 6.5, dt)
        letter.weight = damp(letter.weight, targetWeight, 6.5, dt)
        if (Math.abs(letter.stretch - targetStretch) > 0.08 || Math.abs(letter.weight - targetWeight) > 0.8) {
          moving = true
        }
        if (
          Math.abs(letter.stretch - letter.drawnStretch) > 0.06 ||
          Math.abs(letter.weight - letter.drawnWeight) > 0.6
        ) {
          letter.drawnStretch = letter.stretch
          letter.drawnWeight = letter.weight
          chars[i].style.fontStretch = `${letter.stretch.toFixed(1)}%`
          chars[i].style.fontWeight = `${Math.round(letter.weight)}`
        }
      }

      frame = moving ? requestAnimationFrame(tick) : 0
    }

    const kick = () => {
      if (frame) return
      last = 0
      frame = requestAnimationFrame(tick)
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.inside = true
      kick()
    }

    const onPointerLeave = () => {
      pointer.inside = false
      kick()
    }

    let disposed = false
    const resizeObserver = new ResizeObserver(() => fit())
    resizeObserver.observe(container)
    resizeObserver.observe(word)
    void document.fonts.ready.then(() => {
      if (!disposed) fit(true)
    })

    if (animate) {
      container.addEventListener('pointermove', onPointerMove, { passive: true })
      container.addEventListener('pointerleave', onPointerLeave)
    }

    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      container.removeEventListener('pointermove', onPointerMove)
      container.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [containerRef, wordRef, sizeVar, restStretch])
}
