import { useEffect, useRef } from 'react'

/**
 * Full-page ambient cinema backdrop: organic topographic contours, anamorphic
 * crimson light streaks, and softly drifting bokeh dust motes.
 */
export function SiteBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let width = 0
    let height = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    type Mote = {
      x: number
      y: number
      r: number
      vx: number
      vy: number
      phase: number
      alpha: number
      crimson: boolean
    }

    const motes: Mote[] = Array.from({ length: 34 }, () => {
      const crimson = Math.random() < 0.65
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: crimson ? 1.8 + Math.random() * 4.5 : 0.7 + Math.random() * 1.4,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -(0.08 + Math.random() * 0.22),
        phase: Math.random() * Math.PI * 2,
        alpha: crimson ? 0.12 + Math.random() * 0.18 : 0.18 + Math.random() * 0.25,
        crimson,
      }
    })

    let frame = 0
    let last = 0

    const drawFrame = (now: number) => {
      const dt = last ? Math.min(48, now - last) / 16.67 : 1
      last = now
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = 'lighter'

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i]
        if (!reduced) {
          m.phase += 0.012 * dt
          m.x += (m.vx + Math.sin(m.phase) * 0.14) * dt
          m.y += m.vy * dt
          if (m.y < -24) m.y = height + 24
          if (m.x < -24) m.x = width + 24
          if (m.x > width + 24) m.x = -24
        }

        const pulse = 0.78 + 0.22 * Math.sin(m.phase * 1.7)
        const a = m.alpha * pulse
        const outerR = m.crimson ? m.r * 6 : m.r * 3.5
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, outerR)

        if (m.crimson) {
          grad.addColorStop(0, `rgba(255, 38, 18, ${(a * 0.7).toFixed(3)})`)
          grad.addColorStop(0.45, `rgba(225, 6, 0, ${(a * 0.28).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(120, 0, 0, 0)')
        } else {
          grad.addColorStop(0, `rgba(244, 238, 233, ${a.toFixed(3)})`)
          grad.addColorStop(0.5, `rgba(244, 238, 233, ${(a * 0.2).toFixed(3)})`)
          grad.addColorStop(1, 'rgba(244, 238, 233, 0)')
        }

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(m.x, m.y, outerR, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduced) frame = requestAnimationFrame(drawFrame)
    }

    const sync = () => {
      if (reduced) {
        drawFrame(performance.now())
        return
      }
      if (document.visibilityState === 'visible') {
        if (!frame) {
          last = 0
          frame = requestAnimationFrame(drawFrame)
        }
      } else {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', sync)
    sync()

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <div className="site-backdrop" aria-hidden="true">
      <div className="site-backdrop__glow" />
      <div className="site-backdrop__streaks" />
      <svg className="site-backdrop__contours" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="contour-red" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff1c0a" stopOpacity="0" />
            <stop offset="48%" stopColor="#e10600" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ff1c0a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="contour-bone" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f4eee9" stopOpacity="0" />
            <stop offset="50%" stopColor="#f4eee9" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#f4eee9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g fill="none" strokeWidth="1.15">
          <path d="M-120 190 C 220 70, 520 320, 880 180 S 1340 40, 1580 170" stroke="url(#contour-red)" />
          <path d="M-140 280 C 260 150, 560 410, 920 260 S 1360 120, 1600 250" stroke="url(#contour-bone)" />
          <path d="M-100 440 C 280 560, 620 310, 980 460 S 1360 580, 1580 420" stroke="url(#contour-red)" />
          <path d="M-120 560 C 240 690, 640 440, 1020 580 S 1380 680, 1600 540" stroke="url(#contour-bone)" />
          <path d="M-80 730 C 310 620, 680 830, 1060 700 S 1390 590, 1580 740" stroke="url(#contour-red)" />
        </g>
      </svg>
      <canvas ref={canvasRef} className="site-backdrop__canvas" />
      <div className="site-backdrop__grain" />
    </div>
  )
}
