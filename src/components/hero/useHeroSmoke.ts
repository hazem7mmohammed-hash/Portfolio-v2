import { useEffect } from 'react'
import type { RefObject } from 'react'
import { onSmoke } from '../fog/smokeFrames'
import { observe } from '../../lib/observe'

/** Hangs one depth of the page's fire inside the hero (1 between the word and the portrait, 2 in front of him). */
export function useHeroSmoke(canvasRef: RefObject<HTMLCanvasElement | null>, layer: 1 | 2) {
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const draw = (fire: HTMLCanvasElement, rows: number) => {
      if (canvas.width !== fire.width || canvas.height !== rows) {
        canvas.width = fire.width
        canvas.height = rows
      }
      ctx.clearRect(0, 0, canvas.width, rows)
      ctx.drawImage(fire, 0, layer * rows, fire.width, rows, 0, 0, fire.width, rows)
    }
    // Nobody listens while the hero is off screen, and then the nearer depths are not drawn at all.
    let release: (() => void) | null = null
    const unobserve = observe(canvas, (entry) => {
      if (entry.isIntersecting) release ??= onSmoke(draw)
      else {
        release?.()
        release = null
      }
    })
    return () => {
      unobserve()
      release?.()
    }
  }, [canvasRef, layer])
}
