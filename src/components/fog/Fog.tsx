import { useEffect, useRef } from 'react'
import { hasFinePointer } from '../../lib/env'
import { Studio } from '../studio/Studio'
import { startSmoke } from './smoke'
import { announceSmoke, someoneListens } from './smokeFrames'
import './Fog.css'

/**
 * What stands behind the whole site: the studio, and a little fire and smoke in
 * it (see smoke.ts). Where the simulation cannot run, a static CSS haze stands in.
 */
export function Fog() {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return

    const fine = hasFinePointer()
    const stop = startSmoke(canvas, {
      airRows: fine ? 112 : 80,
      smokeRows: fine ? 460 : 360,
      wantsDepth: someoneListens,
      onFrame: announceSmoke,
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
      <Studio />
      <canvas ref={canvasRef} className="fog__canvas" />
    </div>
  )
}
