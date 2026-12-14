import { useEffect, useRef } from 'react'
import { hasFinePointer } from '../../lib/env'
import { startFogLayer } from './fogLayer'
import { backFogFragment } from './fogShader'
import './Fog.css'

/**
 * Site-wide red smoke behind the content (replaces the old animated, blurred
 * red backdrop), lit by a slowly swinging projector beam with dust glinting in
 * it. It drifts on its own, rises with the page at a quarter of the scroll
 * speed and is stirred by the pointer. Without WebGL a static CSS haze stands in.
 */
export function Fog() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const fine = hasFinePointer()
    const stop = startFogLayer(canvas, {
      fragment: backFogFragment(fine ? 5 : 4),
      scale: fine ? 0.5 : 0.34,
      maxWidth: fine ? 960 : 520,
      update: (uniforms) => uniforms.set1f('uScroll', window.scrollY / Math.max(1, window.innerHeight)),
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
    </div>
  )
}
