import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './Certificates.css'

const WORD = 'CERTIFICATE'
const PORTRAIT = import.meta.env.BASE_URL + 'portrait-cert.png'

type CertItem = {
  id: string
  title: string
  issuer: string
  level: string
  date: string
  src: string
  tilt: number
  lane: 'left' | 'right' | 'left-low'
}

const CERTIFICATES: CertItem[] = [
  {
    id: 'level-1',
    title: 'Marketing Strategy & Fundamentals',
    issuer: 'Swiss Education',
    level: 'Level 1',
    date: '21/10/2026',
    src: import.meta.env.BASE_URL + 'certificates/cert-level-1.jpg',
    tilt: -5.5,
    lane: 'left',
  },
  {
    id: 'level-2',
    title: 'Digital Marketing & Growth Strategy',
    issuer: 'Swiss Education',
    level: 'Level 2',
    date: '02/11/2026',
    src: import.meta.env.BASE_URL + 'certificates/cert-level-2.jpg',
    tilt: 4.5,
    lane: 'right',
  },
  {
    id: 'level-3',
    title: 'Performance Marketing & Media Buying',
    issuer: 'Swiss Education',
    level: 'Level 3',
    date: '31/10/2026',
    src: import.meta.env.BASE_URL + 'certificates/cert-level-3.jpg',
    tilt: -3.5,
    lane: 'left-low',
  },
]

export function Certificates() {
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const [entered, setEntered] = useState(false)
  const [activeCert, setActiveCert] = useState<CertItem | null>(null)

  // Trigger entry animation when section reaches viewport
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true)
          io.disconnect()
        }
      },
      { threshold: 0.12 },
    )
    io.observe(section)
    return () => io.disconnect()
  }, [])

  // Kinetic variable-font word + portrait pointer/gyro parallax (mirrors Hero)
  useEffect(() => {
    const section = sectionRef.current
    const word = wordRef.current
    if (!section || !word) return

    const chars = Array.from(word.querySelectorAll<HTMLElement>('.cert-word__char'))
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
      section.style.setProperty('--cert-fs', '100px')
      const textWidth = chars.reduce((sum, c) => sum + c.getBoundingClientRect().width, 0)
      const fs = (sectionRect.width / (textWidth || 380)) * 100
      section.style.setProperty('--cert-fs', `${fs.toFixed(2)}px`)
      chars.forEach((c, i) => {
        const r = c.getBoundingClientRect()
        kin[i].cx = r.left + r.width / 2
      })
      const tr = word.getBoundingClientRect()
      titleMid = tr.top - sectionRect.top + tr.height * 0.35
    }

    const pointerTargets = Array.from(section.querySelectorAll<HTMLElement>('[data-cert-pointer]')).map((el) => ({
      el,
      depth: Number(el.dataset.certPointer) || 0,
    }))
    const pState = { tx: 0, ty: 0, x: 0, y: 0 }

    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) / 1000 : 1 / 60
      last = now
      const rect = section.getBoundingClientRect()
      const idle = isTouch || !pointer.active || performance.now() - pointer.lastMove > 6000
      const n = kin.length
      const sig = Math.max(120, rect.width * 0.1)
      const strength = idle ? 0 : 1 - smoothstep(rect.height * 0.18, rect.height * 0.85, Math.abs(pointer.y - titleMid))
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
      const amp = reduced || idle ? 0 : 50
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

      if (!reduced) {
        pState.x += (pState.tx - pState.x) * Math.min(1, 1 - Math.exp(-9 * dt))
        pState.y += (pState.ty - pState.y) * Math.min(1, 1 - Math.exp(-9 * dt))
        for (const t of pointerTargets) {
          const x = pState.x * t.depth
          const y = pState.y * t.depth * 0.55
          const rot = pState.x * t.depth * 0.055
          t.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`
        }
      }

      frame = requestAnimationFrame(tick)
    }

    const onPointerMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect()
      pointer.x = e.clientX
      pointer.y = e.clientY - r.top
      pointer.active = true
      pointer.lastMove = performance.now()
      pState.tx = clamp((e.clientX - r.left) / Math.max(1, r.width) - 0.5, -0.5, 0.5) * 2
      pState.ty = clamp((e.clientY - r.top) / Math.max(1, r.height) - 0.5, -0.5, 0.5) * 2
    }

    const onPointerLeave = () => {
      pointer.active = false
      pState.tx = 0
      pState.ty = 0
    }

    fitTitle()
    document.fonts?.ready.then(fitTitle)
    const ro = new ResizeObserver(fitTitle)
    ro.observe(section)

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          if (!frame) {
            last = 0
            frame = requestAnimationFrame(tick)
          }
        } else {
          cancelAnimationFrame(frame)
          frame = 0
        }
      },
      { threshold: 0.01 },
    )
    io.observe(section)

    section.addEventListener('pointermove', onPointerMove, { passive: true })
    section.addEventListener('pointerleave', onPointerLeave, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      section.removeEventListener('pointermove', onPointerMove)
      section.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  // Pinned scroll: red-shade background morph + certificate cards appear & scroll up
  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=220%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      // Shift through rich red shades while scrolling
      tl.to('.cert-bg--crimson', { autoAlpha: 1, duration: 0.35 }, 0.05)
        .to('.cert-bg--scarlet', { autoAlpha: 1, duration: 0.35 }, 0.38)
        .to('.cert-bg--burgundy', { autoAlpha: 1, duration: 0.35 }, 0.7)

      // Subtle depth drift on the centered portrait & word
      tl.to('.cert-portrait-wrap', { scale: 1.05, duration: 1 }, 0)

      // Certificate cards appear from below and scroll upward across the stage
      const cards = gsap.utils.toArray<HTMLElement>('.cert-card')
      cards.forEach((card, i) => {
        const startAt = i * 0.22
        const travelDur = 0.62
        tl.fromTo(
          card,
          { y: () => window.innerHeight * 0.78, autoAlpha: 0, scale: 0.9 },
          { y: 0, autoAlpha: 1, scale: 1, ease: 'power2.out', duration: 0.22 },
          startAt,
        ).to(
          card,
          { y: () => -window.innerHeight * 0.88, autoAlpha: 0.15, ease: 'power1.in', duration: travelDur - 0.22 },
          startAt + 0.22,
        )
      })
    }, section)

    return () => ctx.revert()
  }, [])

  // Close lightbox on Escape
  useEffect(() => {
    if (!activeCert) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCert(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeCert])

  return (
    <section
      id="certificate"
      ref={sectionRef}
      className={`rest-section rest-section--certificates ${entered ? 'is-entered' : ''}`}
      aria-label="Certificates"
    >
      {/* Seamless multi-shade red background layers (feathered top & bottom) */}
      <div className="cert-bgs" aria-hidden="true">
        <div className="cert-bg cert-bg--base" />
        <div className="cert-bg cert-bg--crimson" />
        <div className="cert-bg cert-bg--scarlet" />
        <div className="cert-bg cert-bg--burgundy" />
      </div>

      <div className="cert-stage">
        <div className="cert-atmosphere" aria-hidden="true">
          <div className="cert-atmosphere-parallax" data-cert-pointer="18" />
        </div>

        <div className="cert-header">
          <p className="rest-eyebrow">Verified Credentials</p>
        </div>

        {/* Giant kinetic word behind Hazem (same design & animation as Hero PORTFOLIO) */}
        <span className="cert-word" ref={wordRef} data-cert-pointer="-14" aria-hidden="true">
          {WORD.split('').map((ch, i) => (
            <span className="cert-word__char" key={i}>
              <span className="cert-word__char-in" style={{ '--i': i } as CSSProperties}>
                {ch}
              </span>
            </span>
          ))}
        </span>

        {/* Centered Hazem cutout portrait (same treatment & parallax as Hero) */}
        <div className="cert-portrait-wrap">
          <div className="cert-portrait-pointer" data-cert-pointer="52">
            <img className="cert-portrait" src={PORTRAIT} alt="Hazem Mohamed" loading="lazy" />
          </div>
        </div>

        {/* Floating editorial certificate cards beside Hazem */}
        <div className="cert-cards" data-cert-pointer="26">
          {CERTIFICATES.map((cert) => (
            <button
              key={cert.id}
              type="button"
              className={`cert-card cert-card--${cert.lane}`}
              style={{ '--cert-tilt': `${cert.tilt}deg` } as CSSProperties}
              onClick={() => setActiveCert(cert)}
              aria-label={`${cert.title} (${cert.level})`}
            >
              <div className="cert-card__frame">
                <img src={cert.src} alt={`${cert.title} - ${cert.level}`} loading="lazy" />
              </div>
              <div className="cert-card__footer">
                <div className="cert-card__meta">
                  <strong className="cert-card__title">{cert.title}</strong>
                  <span className="cert-card__sub">
                    {cert.issuer} · {cert.level} · {cert.date}
                  </span>
                </div>
                <span className="cert-card__action">Inspect</span>
              </div>
              <span className="cert-card__corner" aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {activeCert && (
        <div
          className="rest-modal"
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title}
          onClick={() => setActiveCert(null)}
        >
          <div className="rest-modal__panel cert-modal__panel" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="rest-modal__close" onClick={() => setActiveCert(null)}>
              Close
            </button>
            <div className="cert-modal__media">
              <img src={activeCert.src} alt={`${activeCert.title} - ${activeCert.level}`} />
            </div>
            <div className="rest-modal__body">
              <h3>{activeCert.title}</h3>
              <p>
                {activeCert.issuer} · {activeCert.level} · {activeCert.date}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
