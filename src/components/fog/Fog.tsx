import { useEffect, useRef } from 'react'
import { hasFinePointer } from '../../lib/env'
import { startFogLayer } from './fogLayer'
import { SMOKE_SCROLL_RISE, backFogFragment } from './fogShader'
import './Fog.css'

/** Spacing of the tracking marks; must match the pattern tile in Fog.css. */
const MARK_CELL = 96

/**
 * Site-wide red smoke behind the content (replaces the old animated, blurred
 * red backdrop). It drifts on its own, rises with the page at a quarter of the
 * scroll speed and is stirred by the pointer. Without WebGL a static CSS haze
 * stands in.
 *
 * A grid of tracking marks sits in the smoke: it moves with the smoke's scroll
 * drift (not its slow wander), so the smoke flows through a fixed structure.
 */
export function Fog() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const marksRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const marks = marksRef.current
    if (!root || !canvas || !marks) return

    const fine = hasFinePointer()
    const stop = startFogLayer(canvas, {
      fragment: backFogFragment(fine ? 5 : 4),
      scale: fine ? 0.5 : 0.34,
      maxWidth: fine ? 960 : 520,
      update: (uniforms) => {
        const scroll = window.scrollY
        uniforms.set1f('uScroll', scroll / Math.max(1, window.innerHeight))
        // Drawn on the smoke's own frames, so the marks never slide against it.
        marks.style.translate = `0 ${-((scroll * SMOKE_SCROLL_RISE) % MARK_CELL)}px`
      },
      onReady: () => {
        root.dataset.ready = ''
      },
      onFallback: () => {
        root.dataset.fallback = ''
      },
    })

    return () => {
      stop()
      delete root.dataset.ready
    }
  }, [])

  return (
    <div ref={rootRef} className="fog" aria-hidden="true">
      <canvas ref={canvasRef} className="fog__canvas" />
      <div ref={marksRef} className="fog__marks" />
    </div>
  )
}
