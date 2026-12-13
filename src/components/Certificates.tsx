import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Lang } from '../siteContent'
import './Certificates.css'

const WORD = 'CERTIFICATE'
const PORTRAIT = import.meta.env.BASE_URL + 'portrait-cert-960.webp'
const PORTRAIT_540 = import.meta.env.BASE_URL + 'portrait-cert-540.webp'

type CertItem = {
  id: string
  title: { en: string; ar: string }
  issuer: { en: string; ar: string }
  level: { en: string; ar: string }
  date: string
  src: string
  tilt: number
  lane: 'left' | 'right' | 'left-low'
  caption: { en: string; ar: string }
}

const CERTIFICATES: CertItem[] = [
  {
    id: 'level-1',
    title: {
      en: 'Marketing Strategy & Fundamentals',
      ar: 'استراتيجية التسويق والأساسيات',
    },
    issuer: { en: 'Swiss Education', ar: 'سويس إديوكيشن' },
    level: { en: 'Level 1', ar: 'المستوى ١' },
    date: '21/10/2026',
    src: import.meta.env.BASE_URL + 'certificates/cert-level-1.webp',
    tilt: -5.5,
    lane: 'left',
    caption: {
      en: "Yeah, I'm not just an editor",
      ar: 'نعم، أنا لست مجرد مونتير',
    },
  },
  {
    id: 'level-2',
    title: {
      en: 'Digital Marketing & Growth Strategy',
      ar: 'التسويق الرقمي واستراتيجيات النمو',
    },
    issuer: { en: 'Swiss Education', ar: 'سويس إديوكيشن' },
    level: { en: 'Level 2', ar: 'المستوى ٢' },
    date: '02/11/2026',
    src: import.meta.env.BASE_URL + 'certificates/cert-level-2.webp',
    tilt: 4.5,
    lane: 'right',
    caption: {
      en: 'Digital marketing diploma with verified certificate',
      ar: 'دبلومة تسويق رقمي بشهادة موثقة',
    },
  },
  {
    id: 'level-3',
    title: {
      en: 'Performance Marketing & Media Buying',
      ar: 'تسويق الأداء وشراء الإعلانات',
    },
    issuer: { en: 'Swiss Education', ar: 'سويس إديوكيشن' },
    level: { en: 'Level 3', ar: 'المستوى ٣' },
    date: '31/10/2026',
    src: import.meta.env.BASE_URL + 'certificates/cert-level-3.webp',
    tilt: -3.5,
    lane: 'left-low',
    caption: {
      en: "I can also work as an organic marketer, but I'm still learning because I love this niche",
      ar: 'أستطيع أيضاً العمل كمسوّق أورجانيك، وما زلت أتعلم لأني أحب هذا المجال',
    },
  },
]

export function Certificates({ lang = 'en' }: { lang?: Lang }) {
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const [activeCert, setActiveCert] = useState<CertItem | null>(null)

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
    let secW = section.clientWidth || 1000
    let secH = section.clientHeight || 800
    let visible = false
    let frame = 0
    let last = 0

    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
    const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt))
    const smoothstep = (e0: number, e1: number, x: number) => {
      const t = clamp((x - e0) / (e1 - e0), 0, 1)
      return t * t * (3 - 2 * t)
    }

    const fitTitle = () => {
      secW = section.clientWidth || 1000
      secH = section.clientHeight || 800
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
      const firstRect = chars[0].getBoundingClientRect()
      const lastRect = chars[chars.length - 1].getBoundingClientRect()
      const textWidth = lastRect.right - firstRect.left
      const fs = (secW / (textWidth || 380)) * 100
      section.style.setProperty('--cert-fs', `${fs.toFixed(2)}px`)
      if (!isTouch && !reduced) {
        const sectionRect = section.getBoundingClientRect()
        const tr = word.getBoundingClientRect()
        const rects = chars.map((c) => c.getBoundingClientRect())
        rects.forEach((r, i) => {
          kin[i].cx = r.left + r.width / 2
        })
        titleMid = tr.top - sectionRect.top + tr.height * 0.35
      }
    }

    const pointerTargets = Array.from(section.querySelectorAll<HTMLElement>('[data-cert-pointer]')).map((el) => ({
      el,
      depth: Number(el.dataset.certPointer) || 0,
    }))
    const pState = { tx: 0, ty: 0, x: 0, y: 0 }

    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) / 1000 : 1 / 60
      last = now
      const idle = isTouch || !pointer.active || performance.now() - pointer.lastMove > 6000
      const n = kin.length
      const sig = Math.max(120, secW * 0.1)
      const strength = idle ? 0 : 1 - smoothstep(secH * 0.18, secH * 0.85, Math.abs(pointer.y - titleMid))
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
      let settled = idle
      for (let i = 0; i < n; i++) {
        const k = kin[i]
        const d = k.prox - mean
        const tw = clamp(REST_W + amp * d, 62, 122)
        const tg = clamp(REST_G + (idle ? 0 : 110) * d, 700, 900)
        k.w = damp(k.w, tw, 6.5, dt)
        k.g = damp(k.g, tg, 6.5, dt)
        if (Math.abs(k.w - REST_W) > 0.08 || Math.abs(k.g - REST_G) > 0.8) settled = false
        if (Math.abs(k.w - k.lw) > 0.06 || Math.abs(k.g - k.lg) > 0.6) {
          k.lw = k.w
          k.lg = k.g
          const s = chars[i].style
          s.fontStretch = `${k.w.toFixed(1)}%`
          s.fontWeight = `${Math.round(k.g)}`
        }
      }

      if (!reduced) {
        pState.x += (pState.tx - pState.x) * 0.08
        pState.y += (pState.ty - pState.y) * 0.08
        if (Math.abs(pState.tx - pState.x) > 0.002 || Math.abs(pState.ty - pState.y) > 0.002) settled = false
        for (const t of pointerTargets) {
          const x = -pState.x * t.depth
          const y = -pState.y * t.depth * 0.55
          t.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`
        }
      }

      frame = visible && !settled ? requestAnimationFrame(tick) : 0
    }

    const kick = () => {
      if (!frame && visible && !reduced && !isTouch) {
        last = 0
        frame = requestAnimationFrame(tick)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      const r = section.getBoundingClientRect()
      pointer.x = e.clientX
      pointer.y = e.clientY - r.top
      pointer.active = true
      pointer.lastMove = performance.now()
      pState.tx = clamp((e.clientX - r.left) / Math.max(1, r.width) - 0.5, -0.5, 0.5) * 2
      pState.ty = clamp((e.clientY - r.top) / Math.max(1, r.height) - 0.5, -0.5, 0.5) * 2
      kick()
    }

    const onPointerLeave = () => {
      pointer.active = false
      pState.tx = 0
      pState.ty = 0
      kick()
    }

    fitTitle()
    document.fonts?.ready.then(fitTitle)
    const ro = new ResizeObserver(fitTitle)
    ro.observe(section)

    const io = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting)
        if (!visible) {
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

  // Natural scroll-driven parallax & subtle entry/exit (no pinning)
  useEffect(() => {
    const section = sectionRef.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    gsap.registerPlugin(ScrollTrigger)
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '.cert-word',
          { y: 50, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: section, start: 'top 85%', end: 'top 25%', scrub: 0.6 },
          },
        )

        const isMobile = window.matchMedia('(max-width: 900px)').matches

        gsap.fromTo(
          '.cert-portrait-wrap',
          isMobile ? { x: 140, scale: 0.96, autoAlpha: 0 } : { y: 70, scale: 0.96, autoAlpha: 0 },
          {
            x: 0,
            y: 0,
            scale: 1,
            autoAlpha: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: section, start: 'top 82%', end: 'top 20%', scrub: 0.6 },
          },
        )

        gsap.to('.cert-bg--crimson', {
          autoAlpha: 1,
          scrollTrigger: { trigger: section, start: 'top 50%', end: '45% center', scrub: true },
        })
        gsap.to('.cert-bg--scarlet', {
          autoAlpha: 1,
          scrollTrigger: { trigger: section, start: '35% center', end: '70% center', scrub: true },
        })
        gsap.to('.cert-bg--burgundy', {
          autoAlpha: 1,
          scrollTrigger: { trigger: section, start: '65% center', end: 'bottom 80%', scrub: true },
        })
      }, section)

      return () => ctx.revert()
    }, [])

    // Word-by-word caption reveal when each certificate reaches the middle of the screen
    useEffect(() => {
      const section = sectionRef.current
      if (!section) return
      const slots = Array.from(section.querySelectorAll<HTMLElement>('.cert-slot'))
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-active')
            } else {
              entry.target.classList.remove('is-active')
            }
          }
        },
        { threshold: 0.2, rootMargin: '-10% 0px -15% 0px' },
      )
      slots.forEach((slot) => io.observe(slot))
      return () => io.disconnect()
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
      className="rest-section rest-section--certificates"
      aria-label="Certificates"
    >
      {/* Seamless multi-shade red background layers (feathered top & bottom) */}
      <div className="cert-bgs" aria-hidden="true">
        <div className="cert-bg cert-bg--base" />
        <div className="cert-bg cert-bg--crimson" />
        <div className="cert-bg cert-bg--scarlet" />
        <div className="cert-bg cert-bg--burgundy" />
      </div>

      <div className="cert-sticky-stage">
        <div className="cert-atmosphere" aria-hidden="true">
          <div className="cert-atmosphere-parallax" data-cert-pointer="18" />
        </div>

        <div className="cert-header">
          <p className="rest-eyebrow">{lang === 'ar' ? 'شهادات موثقة' : 'Verified Credentials'}</p>
        </div>

        {/* Giant kinetic word behind Hazem (same design & animation as Hero PORTFOLIO) */}
        <span className="cert-word" ref={wordRef} data-cert-pointer="-14" dir="ltr" aria-hidden="true">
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
              <img
              className="cert-portrait"
              src={PORTRAIT}
              srcSet={`${PORTRAIT_540} 540w, ${PORTRAIT} 960w`}
              sizes="(max-width: 900px) 65vw, 45vw"
              width={960}
              height={1280}
              loading="lazy"
              decoding="async"
              draggable={false}
              onContextMenu={(e) => e.preventDefault()}
              alt="Hazem Mohamed"
            />
          </div>
        </div>
      </div>

      {/* Certificate cards + tracking sentences scrolling normally beside Hazem */}
      <div className="cert-flow" data-cert-pointer="24" dir="ltr">
        {CERTIFICATES.map((cert, idx) => (
          <div key={cert.id} className={`cert-slot cert-slot--${cert.lane}`}>
            <button
              type="button"
              className="cert-card"
              style={{ '--cert-tilt': `${cert.tilt}deg` } as CSSProperties}
              onClick={() => setActiveCert(cert)}
              aria-label={`${cert.title[lang]} (${cert.level[lang]})`}
              dir={lang === 'ar' ? 'rtl' : 'ltr'}
            >
              <div className="cert-card__frame">
                <img src={cert.src} width={900} height={634} alt={`${cert.title[lang]} - ${cert.level[lang]}`} loading="lazy" decoding="async" draggable={false} onContextMenu={(e) => e.preventDefault()} />
              </div>
              <div className="cert-card__footer">
                <div className="cert-card__meta">
                  <strong className="cert-card__title">{cert.title[lang]}</strong>
                  <span className="cert-card__sub">
                    {cert.issuer[lang]} · {cert.level[lang]} · {cert.date}
                  </span>
                </div>
                <span className="cert-card__action">{lang === 'ar' ? 'معاينة' : 'Inspect'}</span>
              </div>
              <span className="cert-card__corner" aria-hidden="true" />
            </button>

            <div className="cert-caption" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <span className="cert-caption__num">0{idx + 1}</span>
              <p className="cert-caption__text">
                {cert.caption[lang].split(' ').map((word, wIdx) => (
                  <span
                    key={wIdx}
                    className="cert-caption__word"
                    style={{ '--wi': wIdx } as CSSProperties}
                  >
                    {word}{' '}
                  </span>
                ))}
              </p>
            </div>
          </div>
        ))}
      </div>

      {activeCert && (
        <div
          className="rest-modal"
          role="dialog"
          aria-modal="true"
          aria-label={activeCert.title[lang]}
          onClick={() => setActiveCert(null)}
        >
          <div className="rest-modal__panel cert-modal__panel" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="rest-modal__close" onClick={() => setActiveCert(null)}>
              {lang === 'ar' ? 'إغلاق' : 'Close'}
            </button>
            <div className="cert-modal__media">
              <img src={activeCert.src} alt={`${activeCert.title[lang]} - ${activeCert.level[lang]}`} draggable={false} onContextMenu={(e) => e.preventDefault()} />
            </div>
            <div className="rest-modal__body">
              <h3>{activeCert.title[lang]}</h3>
              <p>
                {activeCert.issuer[lang]} · {activeCert.level[lang]} · {activeCert.date}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
