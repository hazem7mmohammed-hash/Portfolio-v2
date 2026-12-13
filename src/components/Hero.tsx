import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

const PORTRAIT = import.meta.env.BASE_URL + 'portrait.png'
const WORD = 'PORTFOLIO'

const STATS = [
  { value: '3+', label: ['Years', 'of editing'] },
  { value: '1', label: ['After Effects', 'plugin built'] },
  { value: 'AI', label: ['Driven creative', 'workflow'] },
]

function Star({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 0c.72 6.37 5.63 11.28 12 12-6.37.72-11.28 5.63-12 12-.72-6.37-5.63-11.28-12-12C6.37 11.28 11.28 6.37 12 0Z"
        fill="currentColor"
      />
    </svg>
  )
}
/**
 * Starts the floating-ember canvas. Returns controls so the caller can pause it
 * whenever the hero leaves the screen or the tab is hidden.
 */
function createEmbers(canvas: HTMLCanvasElement, host: HTMLElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  let width = 0
  let height = 0

  const resize = () => {
    width = host.clientWidth
    height = host.clientHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()

  type Ember = {
    x: number
    y: number
    r: number
    vy: number
    vx: number
    phase: number
    sway: number
    flicker: number
    alpha: number
    bokeh: boolean
  }

  const spawn = (anywhere = false): Ember => {
    const bokeh = Math.random() < 0.22
    return {
      x: Math.random() * width,
      y: anywhere ? height * (0.2 + Math.random() * 0.85) : height + 8 + Math.random() * 48,
      r: bokeh ? 2.2 + Math.random() * 2.2 : 0.7 + Math.random() * 1.4,
      vy: bokeh ? 0.22 + Math.random() * 0.35 : 0.35 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.28,
      phase: Math.random() * Math.PI * 2,
      sway: 0.18 + Math.random() * 0.45,
      flicker: 2.5 + Math.random() * 5.5,
      alpha: bokeh ? 0.18 + Math.random() * 0.22 : 0.45 + Math.random() * 0.5,
      bokeh,
    }
  }

  const embers = Array.from({ length: 48 }, () => spawn(true))

  let frame = 0
  let last = 0
  const step = (now: number) => {
    const dt = last ? Math.min(48, now - last) / 16.67 : 1
    last = now
    const t = now * 0.001

    ctx.clearRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'lighter'

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i]
      e.phase += 0.018 * dt
      const dx = (e.vx + Math.sin(e.phase) * e.sway + Math.cos(e.phase * 0.47) * 0.15) * dt
      const dy = -e.vy * dt
      e.x += dx
      e.y += dy

      if (e.y < -16 || e.x < -32 || e.x > width + 32) {
        embers[i] = spawn(false)
        continue
      }

      const fadeIn = Math.min(1, (height - e.y + 36) / 90)
      const fadeOut = Math.min(1, Math.max(0, (e.y - height * 0.1) / (height * 0.42)))
      const pulse = 0.72 + 0.28 * Math.sin(t * e.flicker + e.phase)
      const a = e.alpha * fadeIn * fadeOut * pulse
      if (a <= 0.01) continue

      const outerR = e.bokeh ? e.r * 5.2 : e.r * 4.2
      const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, outerR)
      if (e.bokeh) {
        grad.addColorStop(0, `rgba(255, 70, 30, ${(a * 0.65).toFixed(3)})`)
        grad.addColorStop(0.45, `rgba(225, 16, 6, ${(a * 0.35).toFixed(3)})`)
        grad.addColorStop(1, 'rgba(180, 0, 0, 0)')
      } else {
        grad.addColorStop(0, `rgba(255, 225, 175, ${a.toFixed(3)})`)
        grad.addColorStop(0.22, `rgba(255, 95, 35, ${(a * 0.8).toFixed(3)})`)
        grad.addColorStop(0.55, `rgba(225, 16, 6, ${(a * 0.28).toFixed(3)})`)
        grad.addColorStop(1, 'rgba(180, 0, 0, 0)')
      }

      ctx.fillStyle = grad
      ctx.beginPath()
      if (e.bokeh) {
        ctx.arc(e.x, e.y, outerR, 0, Math.PI * 2)
      } else {
        const angle = Math.atan2(dx, -dy)
        ctx.ellipse(e.x, e.y, outerR * 0.85, outerR * 1.25, angle, 0, Math.PI * 2)
      }
      ctx.fill()
    }

    frame = requestAnimationFrame(step)
  }

  return {
    start() {
      if (frame) return
      last = 0
      frame = requestAnimationFrame(step)
    },
    stop() {
      cancelAnimationFrame(frame)
      frame = 0
    },
    resize,
  }
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const embersRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)
    const ring = section.querySelector<HTMLElement>('.hero__note-ring')
    const star = section.querySelector<HTMLElement>('.hero__note-star')

    const getPortalMetrics = () => {
      if (!ring) return { dx: 0, dy: 0, targetScale: 40 }
      const ringRect = ring.getBoundingClientRect()
      const secRect = section.getBoundingClientRect()
      const ringInSecX = ringRect.left - secRect.left + ringRect.width / 2
      const ringInSecY = ringRect.top - secRect.top + ringRect.height / 2
      const pinnedSecTop =
        section.offsetHeight > window.innerHeight ? window.innerHeight - section.offsetHeight : 0
      const dx = window.innerWidth / 2 - ringInSecX
      const dy = window.innerHeight / 2 - (pinnedSecTop + ringInSecY)
      const diag = Math.hypot(window.innerWidth, window.innerHeight)
      const targetScale = (diag / (ringRect.width || 52)) * 1.4
      return { dx, dy, targetScale }
    }

      const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: () => (section.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top'),
          end: '+=165%',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      tl.to('.hero__note-copy', { autoAlpha: 0, x: 28, duration: 0.32 }, 0)
        .to('.topbar', { yPercent: -45, autoAlpha: 0, duration: 0.52 }, 0)
        .to('[data-depth="copy"]', { yPercent: -18, x: -28, autoAlpha: 0, duration: 0.62 }, 0)
        .to('.hero__stats', { yPercent: 18, x: 28, autoAlpha: 0, duration: 0.62 }, 0)
        .to('.hero__word', { yPercent: -14, scale: 1.1, autoAlpha: 0, duration: 0.78 }, 0)
        .to('[data-depth="person"]', { yPercent: 8, scale: 1.14, duration: 0.82 }, 0)
        .to('[data-depth="person"]', { autoAlpha: 0, duration: 0.45 }, 0.38)
        .to(['.hero__embers', '.hero__atmosphere'], { scale: 1.08, autoAlpha: 0, duration: 0.78 }, 0.08)

      if (ring) {
        tl.to(
          ring,
          {
            x: () => getPortalMetrics().dx,
            y: () => getPortalMetrics().dy,
            scale: () => getPortalMetrics().targetScale,
            ease: 'power2.in',
            duration: 0.88,
          },
          0,
        )
      }

      if (star) {
        tl.to(star, { rotation: 135, ease: 'power1.inOut', duration: 0.76 }, 0).to(
          star,
          { autoAlpha: 0, scale: 1.7, duration: 0.24 },
          0.64,
        )
      }

      tl.to(section, { autoAlpha: 0, duration: 0.18 }, 0.82)
    }, section)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const word = wordRef.current
    if (!section || !word) return

    const chars = Array.from(word.querySelectorAll<HTMLElement>('.hero__word-char'))
    if (!chars.length) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches
    const REST_W = 70
    const REST_G = 860
    const kin = chars.map(() => ({ w: REST_W, g: REST_G, lw: REST_W, lg: REST_G, cx: 0, prox: 0 }))
    const pointer = { x: 0, y: 0, active: false, lastMove: 0 }
    let titleMid = 0
    let frame = 0
    let last = 0

    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
    const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt))
    const smoothstep = (e0: number, e1: number, x: number) => {
      const t = clamp((x - e0) / (e1 - e0), 0, 1)
      return t * t * (3 - 2 * t)
    }

    const fitTitle = () => {
      const sectionRect = section.getBoundingClientRect()
      chars.forEach((c) => {
        c.style.fontStretch = `${REST_W}%`
        c.style.fontWeight = `${REST_G}`
      })
      kin.forEach((k) => {
        k.w = REST_W
        k.g = REST_G
        k.lw = REST_W
        k.lg = REST_G
        k.prox = 0
      })
      section.style.setProperty('--hero-fs', '100px')
      // The word box is full-width, so measure the glyphs themselves (sum of
      // character widths) to know the rendered width at 100px.
      const textWidth = chars.reduce((sum, c) => sum + c.getBoundingClientRect().width, 0)
      // Size to the section width so the word spans the full screen/hero width.
      const fs = (sectionRect.width / (textWidth || 330)) * 100
      section.style.setProperty('--hero-fs', `${fs.toFixed(2)}px`)
      chars.forEach((c, i) => {
        const r = c.getBoundingClientRect()
        kin[i].cx = r.left + r.width / 2
      })
      const tr = word.getBoundingClientRect()
      titleMid = tr.top - sectionRect.top + tr.height * 0.32
    }

    const tickKinetic = (_t: number, dt: number) => {
      const rect = section.getBoundingClientRect()
      const idle = isTouch || !pointer.active || performance.now() - pointer.lastMove > 6000
      const n = kin.length
      const sig = Math.max(120, rect.width * 0.1)
      const strength = idle ? 0 : 1 - smoothstep(rect.height * 0.18, rect.height * 0.8, Math.abs(pointer.y - titleMid))
      let mean = 0
      for (let i = 0; i < n; i++) {
        const k = kin[i]
        if (idle) k.prox = 0
        else {
          const dx = (pointer.x - k.cx) / sig
          k.prox = strength * Math.exp(-dx * dx)
        }
        mean += k.prox
      }
      mean /= n
      const amp = reduced ? 0 : idle ? 0 : 50
      for (let i = 0; i < n; i++) {
        const k = kin[i]
        const d = k.prox - mean
        const tw = clamp(REST_W + amp * d, 62, 122)
        const tg = clamp(REST_G + (idle ? 0 : 110) * d, 700, 900)
        k.w = damp(k.w, tw, 6.5, dt)
        k.g = damp(k.g, tg, 6.5, dt)
        if (Math.abs(k.w - k.lw) > 0.06 || Math.abs(k.g - k.lg) > 0.6) {
          k.lw = k.w
          k.lg = k.g
          const s = chars[i].style
          s.fontStretch = `${k.w.toFixed(1)}%`
          s.fontWeight = `${Math.round(k.g)}`
        }
      }
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) / 1000 : 1 / 60
      last = now
      if (!reduced) tickKinetic(now / 1000, dt)
      frame = requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = section.getBoundingClientRect()
      pointer.x = event.clientX
      pointer.y = event.clientY - rect.top
      pointer.active = true
      pointer.lastMove = performance.now()
    }

    const onLeave = () => {
      pointer.active = false
      pointer.lastMove = 0
    }

    const onResize = () => fitTitle()

    fitTitle()
    void document.fonts.ready.then(fitTitle).catch(() => {})
    section.addEventListener('pointermove', onMove, { passive: true })
    section.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onResize, { passive: true })
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      section.removeEventListener('pointermove', onMove)
      section.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const layers = Array.from(section.querySelectorAll<HTMLElement>('[data-pointer]')).map((el) => ({
      el,
      depth: Number(el.dataset.pointer) || 0,
    }))
    if (!layers.length) return

    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let frame = 0
    let baseGamma: number | null = null
    let baseBeta: number | null = null
    let baseAx: number | null = null
    let baseAy: number | null = null
    let hasOrientation = false
    let gyroAttached = false

    const render = () => {
      current.x += (target.x - current.x) * 0.08
      current.y += (target.y - current.y) * 0.08
      for (const { el, depth } of layers) {
        el.style.transform = `translate3d(${(-current.x * depth).toFixed(2)}px, ${(-current.y * depth * 0.55).toFixed(2)}px, 0)`
      }
      const settling = Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001
      frame = settling ? requestAnimationFrame(render) : 0
    }

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(render)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      const rect = section.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      target.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      target.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
      kick()
    }

    const onLeave = () => {
      target.x = 0
      target.y = 0
      kick()
    }

    const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma == null || event.beta == null) return
      if (baseGamma === null && baseBeta === null && event.gamma === 0 && event.beta === 0) return
      hasOrientation = true
      if (baseGamma === null) baseGamma = event.gamma
      if (baseBeta === null) baseBeta = event.beta
      target.x = clamp((event.gamma - baseGamma) / 16, -1, 1)
      target.y = clamp((event.beta - baseBeta) / 16, -1, 1)
      kick()
    }

    const onMotion = (event: DeviceMotionEvent) => {
      if (hasOrientation) return
      const g = event.accelerationIncludingGravity
      if (!g || g.x == null || g.y == null) return
      if (baseAx === null) baseAx = g.x
      if (baseAy === null) baseAy = g.y
      target.x = clamp(-(g.x - baseAx) / 4.2, -1, 1)
      target.y = clamp((g.y - baseAy) / 4.2, -1, 1)
      kick()
    }

    const attachGyro = () => {
      if (gyroAttached) return
      gyroAttached = true
      window.addEventListener('deviceorientation', onOrientation, { passive: true })
      window.addEventListener('deviceorientationabsolute', onOrientation as EventListener, { passive: true })
      window.addEventListener('devicemotion', onMotion, { passive: true })
    }

    const OrientationEvent = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> })
      | undefined

    const onUserTap = () => {
      if (OrientationEvent && typeof OrientationEvent.requestPermission === 'function') {
        void OrientationEvent.requestPermission()
          .then((res) => {
            if (res === 'granted') attachGyro()
          })
          .catch(() => {})
      }
    }

    if (finePointer) {
      section.addEventListener('pointermove', onMove, { passive: true })
      section.addEventListener('pointerleave', onLeave)
    }

    if (OrientationEvent) {
      if (typeof OrientationEvent.requestPermission === 'function') {
        window.addEventListener('click', onUserTap, { once: true })
        window.addEventListener('touchend', onUserTap, { once: true, passive: true })
      } else {
        attachGyro()
      }
    } else if ('DeviceMotionEvent' in window) {
      attachGyro()
    }

    return () => {
      cancelAnimationFrame(frame)
      if (finePointer) {
        section.removeEventListener('pointermove', onMove)
        section.removeEventListener('pointerleave', onLeave)
      }
      window.removeEventListener('click', onUserTap)
      window.removeEventListener('touchend', onUserTap)
      if (gyroAttached) {
        window.removeEventListener('deviceorientation', onOrientation)
        window.removeEventListener('deviceorientationabsolute', onOrientation as EventListener)
        window.removeEventListener('devicemotion', onMotion)
      }
      for (const { el } of layers) {
        el.style.transform = ''
      }
    }
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let visible = true
    const embers = !reduceMotion && embersRef.current ? createEmbers(embersRef.current, section) : null

    const syncEmbers = () => {
      if (!embers) return
      if (visible && document.visibilityState === 'visible') embers.start()
      else embers.stop()
    }

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncEmbers()
    })
    io.observe(section)

    const onVisibility = () => syncEmbers()
    const onResize = () => embers?.resize()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('resize', onResize, { passive: true })
    syncEmbers()

    return () => {
      io.disconnect()
      embers?.stop()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return (
    <section className="hero" ref={sectionRef}>
      <header className="topbar">
        <div className="topbar__brand">
          <span className="topbar__title">Hazem Mohamed</span>
          <span className="topbar__subtitle">Video Editor &amp; Motion Designer</span>
        </div>
        <div className="topbar__status">
          <Star className="topbar__star" />
          <span>Cairo, Egypt · Available</span>
        </div>
      </header>

      <div className="hero__atmosphere" aria-hidden="true">
        <div className="hero__atmosphere-parallax" data-pointer="18" />
      </div>
      <div className="hero__vignette" aria-hidden="true" />
      <canvas className="hero__embers" ref={embersRef} aria-hidden="true" />

      <div className="hero__stage">
        <span className="hero__word" ref={wordRef} aria-hidden="true">
          {WORD.split('').map((ch, i) => (
            <span className="hero__word-char" key={i}>
              <span className="hero__word-char-in" style={{ '--i': i } as CSSProperties}>
                {ch}
              </span>
            </span>
          ))}
        </span>

        <div className="hero__portrait-wrap">
          <div className="hero__portrait-parallax" data-depth="person">
            <div className="hero__portrait-pointer" data-pointer="52">
              <img className="hero__portrait" src={PORTRAIT} alt="Hazem Mohamed" />
            </div>
          </div>
        </div>

        <div className="hero__content" data-depth="copy">
          <p className="hero__greeting">Hey, I&apos;m</p>
          <h1 className="hero__name">
            <span>Hazem</span>
            <span>Mohamed</span>
          </h1>
          <p className="hero__role">Video Editor &amp; Motion Designer</p>
          <p className="hero__copy">
            Freelance video editor with 3+ years of hands-on experience in short-form and long-form content &mdash;
            strong motion graphics in After Effects and an AI-driven, multidisciplinary approach to every project.
          </p>
          <div className="hero__available">
            <span className="hero__available-icon" aria-hidden="true">
              <svg viewBox="0 0 12 12" fill="none">
                <path
                  d="M2.2 6.3 4.8 8.8 9.8 3.2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>Available for freelance projects</span>
          </div>
          <div className="hero__tools" aria-label="Editing tools">
            <span className="hero__tool" title="Adobe Premiere Pro">
              <span className="hero__tool-badge" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none">
                  <rect x="2" y="2" width="32" height="32" rx="7.5" fill="url(#ccBgPr)" stroke="url(#ccRim)" strokeWidth="1.4" />
                  <path
                    d="M10.4 24.5V11.3h5.1c1.7 0 3 .4 3.9 1.2.9.8 1.3 1.9 1.3 3.3 0 1.4-.4 2.5-1.3 3.3-.9.8-2.2 1.2-3.9 1.2h-2.5v4.2h-2.6Zm2.6-6.3h2.3c.9 0 1.6-.2 2.1-.6.5-.4.7-1 .7-1.8 0-.8-.2-1.4-.7-1.8-.5-.4-1.2-.6-2.1-.6H13v4.8Zm9.2 6.3v-9.6h2.3l.1 1.4c.3-.5.7-.9 1.2-1.2.5-.3 1.1-.4 1.7-.4.3 0 .6 0 .8.1l-.2 2.3c-.3-.1-.6-.1-.9-.1-.7 0-1.3.2-1.8.6-.5.4-.7 1-.7 1.8v5.1h-2.5Z"
                    fill="#fff4f2"
                  />
                  <defs>
                    <linearGradient id="ccBgPr" x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#260508" />
                      <stop offset="1" stopColor="#090102" />
                    </linearGradient>
                    <linearGradient id="ccRim" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ff4638" />
                      <stop offset="1" stopColor="#8c0400" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
              <span className="hero__tool-label">Premiere Pro</span>
            </span>

            <span className="hero__tool" title="Adobe After Effects">
              <span className="hero__tool-badge" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none">
                  <rect x="2" y="2" width="32" height="32" rx="7.5" fill="url(#ccBgAe)" stroke="url(#ccRimAe)" strokeWidth="1.4" />
                  <path
                    d="M17.2 24.5 16 21.1h-4.7l-1.2 3.4H7.5l4.9-13.2h2.7l4.8 13.2h-2.7Zm-5.2-5.5h3.3l-1.6-4.9-1.7 4.9Zm11.7 5.7c-1.5 0-2.6-.4-3.5-1.3-.9-.9-1.3-2.1-1.3-3.6v-.3c0-1 .2-1.9.6-2.7.4-.8 1-1.4 1.7-1.8.7-.4 1.5-.6 2.4-.6 1.4 0 2.5.4 3.2 1.3.8.9 1.2 2.1 1.2 3.6v1h-6.6c.1.8.4 1.4.8 1.9.5.4 1.1.7 1.8.7.9 0 1.7-.3 2.3-1l1.2 1.4c-.4.5-.9.8-1.5 1.1-.7.2-1.4.3-2.3.3Zm-.1-8.5c-.6 0-1.1.2-1.5.6-.4.4-.6 1-.7 1.8h4.1v-.2c0-.7-.2-1.3-.5-1.6-.3-.4-.8-.6-1.4-.6Z"
                    fill="#fff4f2"
                  />
                  <defs>
                    <linearGradient id="ccBgAe" x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#260508" />
                      <stop offset="1" stopColor="#090102" />
                    </linearGradient>
                    <linearGradient id="ccRimAe" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ff4638" />
                      <stop offset="1" stopColor="#8c0400" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
              <span className="hero__tool-label">After Effects</span>
            </span>

            <span className="hero__tool" title="CapCut">
              <span className="hero__tool-badge" aria-hidden="true">
                <svg viewBox="0 0 36 36" fill="none">
                  <rect x="2" y="2" width="32" height="32" rx="7.5" fill="url(#ccBgCap)" stroke="url(#ccRimCap)" strokeWidth="1.4" />
                  <path
                    d="M9.5 11.4c0-.9.7-1.6 1.6-1.6h4.2l11.2 6.8v2.7l-11.2-6.8H12v11h3.3l11.2-6.8v2.7l-11.2 6.8h-4.2c-.9 0-1.6-.7-1.6-1.6V11.4Z"
                    fill="#fff4f2"
                  />
                  <path
                    d="M26.5 11.4c0-.9-.7-1.6-1.6-1.6h-2.1l-3.4 2.1 2.4 1.5 2.2-1.3v11.8l-2.2-1.3-2.4 1.5 3.4 2.1h2.1c.9 0 1.6-.7 1.6-1.6V11.4Z"
                    fill="#ff5c4d"
                  />
                  <defs>
                    <linearGradient id="ccBgCap" x1="4" y1="2" x2="32" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#260508" />
                      <stop offset="1" stopColor="#090102" />
                    </linearGradient>
                    <linearGradient id="ccRimCap" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#ff4638" />
                      <stop offset="1" stopColor="#8c0400" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
              <span className="hero__tool-label">CapCut</span>
            </span>
          </div>
        </div>

        <div className="hero__note">
          <div className="hero__note-ring" aria-hidden="true">
            <Star className="hero__note-star" />
          </div>
          <p className="hero__note-copy">Rhythmic cuts, punchy color &amp; custom motion systems.</p>
        </div>

        <div className="hero__stats">
          {STATS.map((stat) => (
            <div className="hero__stat" key={stat.value}>
              <span className="hero__stat-value">{stat.value}</span>
              <span className="hero__stat-label">
                {stat.label.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
