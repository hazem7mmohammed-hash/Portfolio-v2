import { useEffect, useRef } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { PORTRAITS, TOOLS } from '../../content/profile'
import { useLang } from '../../i18n'
import { hasFinePointer, prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import type { ScrollTrigger } from '../../lib/gsap'
import { useKineticWord } from '../../hooks/useKineticWord'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { IconArrow, STAR_PATH } from '../ui/icons'
import { useEmbers } from './useEmbers'
import { useHeroSmoke } from './useHeroSmoke'
import './Hero.css'

const WORD = 'PORTFOLIO'
const RING = 52
const HALF = RING / 2
const DISC = HALF - 0.5
/** Every portal transform pivots on the ring's centre, in SVG units (1 unit = 1 CSS px). */
const ORIGIN = `${HALF} ${HALF}`

const blockContextMenu = (event: { preventDefault: () => void }) => event.preventDefault()

export function Hero() {
  const { copy } = useLang()
  const hero = copy.hero
  const spacerRef = useRef<HTMLDivElement>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const embersRef = useRef<HTMLCanvasElement>(null)
  const smokeRef = useRef<HTMLCanvasElement>(null)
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
  useKineticWord(sectionRef, wordRef, '--word-size')
  usePointerParallax(sectionRef)
  useEmbers(embersRef, sectionRef)
  useHeroSmoke(smokeRef, sectionRef)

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

      // On phones the hero is taller than the screen: pin it once its bottom arrives.
      const tall = section.offsetHeight > window.innerHeight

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
            end: hasFinePointer() ? '+=155%' : '+=105%',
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
        .to('.hero__note-copy', { autoAlpha: 0, x: 28, duration: 0.32 }, 0)
        .to('.hero__ring-glow', { autoAlpha: 0, duration: 0.2 }, 0)
        .to('.hero__topbar', { yPercent: -45, autoAlpha: 0, duration: 0.52 }, 0)
        .to('.hero__intro', { yPercent: -18, x: -28, autoAlpha: 0, duration: 0.62 }, 0)
        .to('.hero__stats', { yPercent: 18, x: 28, autoAlpha: 0, duration: 0.62 }, 0)
        .to('.hero__word', { yPercent: -14, scale: 1.1, autoAlpha: 0, duration: 0.78 }, 0)
        .to('.hero__portrait', { yPercent: 8, scale: 1.14, duration: 0.82 }, 0)
        .to(['.hero__portrait', '.hero__smoke'], { autoAlpha: 0, duration: 0.45 }, 0.38)
        .to('.hero__embers', { scale: 1.08, autoAlpha: 0, duration: 0.78 }, 0.08)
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

      <canvas className="hero__smoke" ref={smokeRef} aria-hidden="true" />
      <canvas className="hero__embers" ref={embersRef} aria-hidden="true" />

      <div className="hero__stage">
        <span className="hero__word kinetic-word" ref={wordRef} aria-hidden="true">
          {WORD.split('').map((char, i) => (
            <span className="kinetic-word__char" key={i}>
              <span className="kinetic-word__glyph" style={{ '--i': i } as CSSProperties}>
                {char}
              </span>
            </span>
          ))}
        </span>

        <div className="hero__portrait">
          <div className="hero__portrait-inner" data-depth="52">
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
          <p className="hero__greeting">{hero.greeting}</p>
          <h1 className="hero__name">
            <span>{hero.firstName}</span>
            <span>{hero.lastName}</span>
          </h1>
          <p className="hero__role">{hero.role}</p>
          <p className="hero__bio" dir="auto">
            {hero.bio}
          </p>
          <a className="hero__cta" href="#contact">
            {hero.cta}
            <IconArrow size={15} />
          </a>
        </div>

        <a className="hero__note" href="#showreel" onClick={enterWork} aria-label={hero.enter}>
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
                  <path d={STAR_PATH} transform="translate(15.5 15.5) scale(0.875)" />
                </g>
              </g>
            </svg>
          </span>
          <span className="hero__note-copy" aria-hidden="true">
            <span className="hero__note-long">{hero.enter}</span>
            <span className="hero__note-short">{hero.enterShort}</span>
          </span>
        </a>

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
          <ul>
            {hero.stats.map((stat) => (
              <li className="hero__stat" key={stat.value}>
                <strong className="hero__stat-value">{stat.value}</strong>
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
