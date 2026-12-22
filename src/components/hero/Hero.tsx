import { useEffect, useRef } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { PORTRAITS, STUDIO, TOOLS } from '../../content/profile'
import { useLang } from '../../i18n'
import { hasFinePointer, prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import type { ScrollTrigger } from '../../lib/gsap'
import { splitWord } from '../../lib/letters'
import { useKineticWord } from '../../hooks/useKineticWord'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { IconArrow, STAR_PATH } from '../ui/icons'
import { useEmbers } from './useEmbers'
import { useHeroSmoke } from './useHeroSmoke'
import './Hero.css'

const RING = 56
const HALF = RING / 2
const DISC = HALF - 0.5
/** Every portal transform pivots on the ring's centre, in SVG units (1 unit = 1 CSS px). */
const ORIGIN = `${HALF} ${HALF}`

const blockContextMenu = (event: { preventDefault: () => void }) => event.preventDefault()

export function Hero() {
  const { copy, dir } = useLang()
  const hero = copy.hero
  const spacerRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const farEmbersRef = useRef<HTMLCanvasElement>(null)
  const nearEmbersRef = useRef<HTMLCanvasElement>(null)
  const midSmokeRef = useRef<HTMLCanvasElement>(null)
  const nearSmokeRef = useRef<HTMLCanvasElement>(null)
  const ringRef = useRef<SVGSVGElement>(null)
  const portalTrigger = useRef<ScrollTrigger | null>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const timer = window.setTimeout(() => {
      section.dataset.introDone = ''
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [])
  // The letters stop above his name and the numbers. Arabic letters do not take much stretching.
  useKineticWord(sectionRef, wordRef, '--word-size', { tallest: dir === 1 ? 2.25 : 1.25, clear: 410 })
  usePointerParallax(sectionRef)
  useEmbers(farEmbersRef, nearEmbersRef, sectionRef)
  useHeroSmoke(midSmokeRef, 1)
  useHeroSmoke(nearSmokeRef, 2)

  /*
   * The portal hand-off (restored from the original design). The hero pins;
   * the copy, word and portrait fall away while the ring flies to the centre
   * of the screen and grows until its dark disc swallows the page, its star
   * spinning a quarter-turn and bursting; then the hero fades into the site.
   *
   * The original scaled a CSS box with will-change: transform about 40 times,
   * so the browser stretched a 52px bitmap and the ring pixelated. Here the
   * ring is SVG and GSAP writes its scale to the SVG transform attribute, so
   * the circles and star are re-drawn as vectors every frame and stay sharp at
   * any size; the rim keeps a 1px stroke (non-scaling-stroke).
   */
  useGSAP(
    () => {
      const section = sectionRef.current
      const ring = ringRef.current
      if (!section || !ring || prefersReducedMotion()) return

      // On a very short screen the hero is taller than the view: pin it once its bottom arrives.
      const tall = section.offsetHeight > window.innerHeight + 1

      /** From the ring's resting centre to the centre of the pinned viewport, and the scale that covers every corner. */
      const portal = () => {
        const ringBox = ring.getBoundingClientRect()
        const sectionBox = section.getBoundingClientRect()
        const pinnedTop = tall ? window.innerHeight - section.offsetHeight : 0
        const centerX = ringBox.left - sectionBox.left + ringBox.width / 2
        const centerY = pinnedTop + ringBox.top - sectionBox.top + ringBox.height / 2
        return {
          dx: window.innerWidth / 2 - centerX,
          dy: window.innerHeight / 2 - centerY,
          scale: (Math.hypot(window.innerWidth, window.innerHeight) / 2 / DISC) * 1.12,
        }
      }

      const timeline = gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: tall ? 'bottom bottom' : 'top top',
            end: hasFinePointer() ? '+=140%' : '+=70%',
            pin: true,
            pinSpacer: spacerRef.current ?? undefined,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            // The scrub trails the scroll by up to 0.7s. On a fast scroll the pin can
            // release first and a half-open portal would slide away with a hard edge,
            // so finish the trailing animation the moment the pin is left.
            onLeave: (self) => {
              self.getTween()?.progress(1)
            },
          },
        })
        .to('.hero__note-copy', { autoAlpha: 0, x: 28 * dir, duration: 0.32 }, 0)
        .to('.hero__ring-glow', { autoAlpha: 0, duration: 0.2 }, 0)
        .to('.hero__topbar', { yPercent: -45, autoAlpha: 0, duration: 0.52 }, 0)
        .to(['.hero__who', '.hero__start'], { y: -40, x: -28 * dir, autoAlpha: 0, duration: 0.5 }, 0)
        .to('.hero__stats', { yPercent: 18, x: 28 * dir, autoAlpha: 0, duration: 0.62 }, 0)
        // The camera pushes into the room: the nearer a layer is, the faster it comes.
        .to('.hero__room', { scale: 1.08, duration: 0.88 }, 0)
        .to('.hero__word', { scale: 1.14, duration: 0.88 }, 0)
        .to('.hero__gear', { scale: 1.42, duration: 0.88 }, 0)
        .to('.hero__portrait', { yPercent: 6, scale: 1.24, duration: 0.88 }, 0)
        .to('.hero__smoke--near', { scale: 1.6, duration: 0.88 }, 0)
        .to(
          '.hero__portal',
          {
            x: () => portal().dx,
            y: () => portal().dy,
            scale: () => portal().scale,
            svgOrigin: ORIGIN,
            ease: 'power2.in',
            duration: 0.88,
          },
          0,
        )
        .to('.hero__portal-star', { rotation: 135, svgOrigin: ORIGIN, ease: 'power1.inOut', duration: 0.76 }, 0)
        .to('.hero__portal-star', { autoAlpha: 0, scale: 1.7, svgOrigin: ORIGIN, duration: 0.24 }, 0.64)
        .to(section, { autoAlpha: 0, duration: 0.18 }, 0.82)

      portalTrigger.current = timeline.scrollTrigger ?? null
      return () => {
        portalTrigger.current = null
      }
    },
    { scope: sectionRef },
  )

  /**
   * "Watch the showreel": glide to the end of the pin slowly enough for the
   * whole portal transition to play (the browser's smooth scroll rushes it in
   * half a second), then on to the showreel. Any scroll by the visitor takes over.
   */
  const enterWork = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('showreel')
    if (!target) return
    event.preventDefault()
    const trigger = portalTrigger.current
    if (!trigger) {
      target.scrollIntoView()
      return
    }
    const glide = gsap.timeline()
    const stop = () => {
      glide.kill()
    }
    glide
      .to(window, { scrollTo: { y: trigger.end, autoKill: true, onAutoKill: stop }, duration: 1.7, ease: 'power2.inOut' })
      .to(window, { scrollTo: { y: target, autoKill: true, onAutoKill: stop }, duration: 0.9, ease: 'power2.inOut' })
  }

  return (
    <div ref={spacerRef}>
      <section className="hero" ref={sectionRef} aria-label={hero.brand}>
      <header className="hero__topbar">
        <p className="hero__status">
          <span className="rec-dot" aria-hidden="true" />
          {hero.status}
        </p>
      </header>

      <div className="hero__stage">
        {/* Back to front: the studio, the word, the equipment, smoke and far embers, him, smoke at his feet, near embers. */}
        <div className="hero__room" aria-hidden="true">
          <img
            src={STUDIO.room}
            srcSet={STUDIO.roomSet}
            sizes="max(106vw, 189vh)"
            data-depth="10" width={2000} height={1125} fetchPriority="high" decoding="async" draggable={false} alt="" />
          <span className="hero__horizon" data-depth="12" />
        </div>

        <span className="hero__word kinetic-word" ref={wordRef} aria-hidden="true">
          {splitWord(hero.word).map((char, i, all) => (
            // How far the letter stands from the light in the middle, 0 to 1.
            <span className="kinetic-word__char" key={i} style={{ '--away': Math.abs((2 * i) / Math.max(1, all.length - 1) - 1) } as CSSProperties}>
              <span className="kinetic-word__glyph" style={{ '--i': i } as CSSProperties}>
                {char}
              </span>
            </span>
          ))}
        </span>

        <div className="hero__gear" aria-hidden="true">
          <img src={STUDIO.gear} data-depth="30" width={1600} height={900} decoding="async" draggable={false} alt="" />
        </div>
        <canvas className="hero__smoke hero__smoke--mid" ref={midSmokeRef} data-depth="22" aria-hidden="true" />
        <canvas className="hero__embers hero__embers--far" ref={farEmbersRef} aria-hidden="true" />
        <canvas className="hero__smoke hero__smoke--near" ref={nearSmokeRef} data-depth="90" aria-hidden="true" />
        <canvas className="hero__embers hero__embers--near" ref={nearEmbersRef} aria-hidden="true" />

        <div className="hero__portrait">
          <div className="hero__portrait-inner" data-depth="46">
            <img
              src={PORTRAITS.hero.src}
              srcSet={PORTRAITS.hero.srcSet}
              sizes="(max-width: 900px) 100vw, 60vw"
              width={1280}
              height={1280}
              fetchPriority="high"
              decoding="async"
              draggable={false}
              onContextMenu={blockContextMenu}
              alt={hero.brand}
            />
          </div>
        </div>

        <div className="hero__intro">
          {/* Wrapped: the scroll timeline fades the wrappers, the entrance animates what is inside. */}
          <div className="hero__who">
            <p className="hero__greeting">{hero.greeting}</p>
            <h1 className="hero__name">
              {hero.firstName} {hero.lastName}
            </h1>
            <p className="hero__role">{hero.role}</p>
          </div>
          <div className="hero__actions">
            <div className="hero__start">
              <a className="hero__cta" href="#contact">
                {hero.cta}
                <IconArrow size={20} />
              </a>
            </div>
            <a className="hero__note" href="#showreel" onClick={enterWork}>
              <span className="hero__ring">
                <span className="hero__ring-glow" aria-hidden="true" />
                <svg
                  ref={ringRef}
                  className="hero__ring-mark"
                  width={RING}
                  height={RING}
                  viewBox={`0 0 ${RING} ${RING}`}
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="hero-portal-glow">
                      <stop offset="0.72" stopColor="#ff2814" stopOpacity="0" />
                      <stop offset="0.77" stopColor="#ff2814" stopOpacity="0.42" />
                      <stop offset="1" stopColor="#ff2814" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <g className="hero__portal">
                    <circle className="hero__portal-glow" cx={HALF} cy={HALF} r={HALF + 7} fill="url(#hero-portal-glow)" />
                    <circle className="hero__portal-disc" cx={HALF} cy={HALF} r={DISC} />
                    <g className="hero__portal-star">
                      <path d={STAR_PATH} transform="translate(17 17) scale(0.9167)" />
                    </g>
                  </g>
                </svg>
              </span>
              <span className="hero__note-copy">{hero.enter}</span>
            </a>
          </div>
        </div>

        <div className="hero__stats">
          <ul className="hero__tools" aria-label={hero.toolsLabel}>
            {TOOLS.map((tool) => (
              <li key={tool.name}>
                <img
                  src={tool.icon}
                  width={72}
                  height={72}
                  decoding="async"
                  draggable={false}
                  alt={tool.name}
                  title={tool.name}
                />
              </li>
            ))}
          </ul>
          <ul className="hero__facts">
            {hero.stats.map((stat) => (
              <li className="hero__stat" key={stat.value}>
                <strong className="hero__stat-value" dir="ltr">{stat.value}</strong>
                <span className="hero__stat-label">
                  {stat.label.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
    </div>
  )
}
