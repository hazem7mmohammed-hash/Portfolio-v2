import { useEffect } from 'react'
import type { RefObject } from 'react'
import { onSmoke } from '../fog/smokeFrames'
import { observe } from '../../lib/observe'

/** The page's smoke, drawn once more in front of the portrait's feet (masked in CSS), so he stands in it. */
export function useHeroSmoke(canvasRef: RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let onScreen = true
    const unobserve = observe(canvas, (entry) => (onScreen = entry.isIntersecting))
    const release = onSmoke((smoke) => {
      if (!onScreen) return
      if (canvas.width !== smoke.width || canvas.height !== smoke.height) {
        canvas.width = smoke.width
        canvas.height = smoke.height
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(smoke, 0, 0)
    })
    return () => {
      unobserve()
      release()
    }
  }, [canvasRef])
}
