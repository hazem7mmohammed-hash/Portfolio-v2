import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { PORTRAITS, TOOLS } from '../../content/profile'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import type { Travel } from '../../lib/depth'
import { splitWord } from '../../lib/letters'
import { useKineticWord } from '../../hooks/useKineticWord'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { Depth } from '../depth/Depth'
import { StarFace } from '../mascot/StarFace'
import { Prop } from '../studio/Prop'
import { IconArrow } from '../ui/icons'
import { WarpWord } from '../ui/WarpWord'
import { useEmbers } from './useEmbers'
import { useHeroSmoke } from './useHeroSmoke'
import './Hero.css'

const RING = 56
const HALF = RING / 2
const DISC = HALF - 0.5
/** Every portal transform pivots on the ring's centre, in SVG units (1 unit = 1 CSS px). */
const ORIGIN = `${HALF} ${HALF}`
/** Room the words above and below the giant one need, in px. */
const CLEAR = 410

const blockContextMenu = (event: { preventDefault: () => void }) => event.preventDefault()

export function Hero() {
  const { copy, dir } = useLang()
  const hero = copy.hero
  const sectionRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const farEmbersRef = useRef<HTMLCanvasElement>(null)
  const nearEmbersRef = useRef<HTMLCanvasElement>(null)
  const midSmokeRef = useRef<HTMLCanvasElement>(null)
  const nearSmokeRef = useRef<HTMLCanvasElement>(null)
  const ringRef = useRef<SVGSVGElement>(null)
  const leave = useRef<gsap.core.Timeline | null>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const timer = window.setTimeout(() => {
      section.dataset.introDone = ''
    }, 3000)
    return () => window.clearTimeout(timer)
  }, [])
  // The letters stop above his name and the numbers. The Arabic word warps by itself (see WarpWord).
  useKineticWord(sectionRef, wordRef, '--word-size', { tallest: 2.25, clear: CLEAR })
  usePointerParallax(sectionRef)
  useEmbers(farEmbersRef, nearEmbersRef, sectionRef)
  useHeroSmoke(midSmokeRef, 1)
  useHeroSmoke(nearSmokeRef, 2)

  /*
   * The portal hand-off (restored from the original design). The copy, word and
   * portrait fall away while the ring flies to the centre of the screen and
   * grows until its dark disc swallows the page, its star spinning a quarter
   * turn and bursting; the next room comes out of the dark. The camera of
   * lib/depth.ts drives it.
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

      /** From the ring's resting centre to the centre of the screen, and the scale that covers every corner. */
      const portal = () => {
        const ringBox = ring.getBoundingClientRect()
        const sectionBox = section.getBoundingClientRect()
        // Taller than the screen (very short phones), it leaves from its bottom.
        const past = Math.max(0, section.offsetHeight - window.innerHeight)
        return {
          dx: window.innerWidth / 2 - (ringBox.left - sectionBox.left + ringBox.width / 2),
          dy: window.innerHeight / 2 - (ringBox.top - sectionBox.top + ringBox.height / 2 - past),
          scale: (Math.hypot(window.innerWidth, window.innerHeight) / 2 / DISC) * 1.12,
        }
      }

      const timeline = gsap
        .timeline({ paused: true, defaults: { ease: 'none' } })
        .to('.hero__note-copy', { autoAlpha: 0, x: 28 * dir, duration: 0.24 }, 0)
        .to('.hero__ring-glow', { autoAlpha: 0, duration: 0.15 }, 0)
        .to('.hero__topbar', { yPercent: -45, autoAlpha: 0, duration: 0.38 }, 0)
        .to(['.hero__who', '.hero__start'], { y: -40, x: -28 * dir, autoAlpha: 0, duration: 0.36 }, 0)
        .to('.hero__stats', { yPercent: 18, x: 28 * dir, autoAlpha: 0, duration: 0.45 }, 0)
        // The camera pushes into the room: the nearer a layer is, the faster it comes. The studio moves by itself.
        .to('.hero__word', { scale: 1.2, duration: 0.64 }, 0)
        .to('.hero__portrait', { yPercent: 6, scale: 1.34, duration: 0.64 }, 0)
        .to('.hero__smoke--near', { scale: 1.6, duration: 0.64 }, 0)
        .to(
          '.hero__portal',
          {
            x: () => portal().dx,
            y: () => portal().dy,
            scale: () => portal().scale,
            svgOrigin: ORIGIN,
            ease: 'power2.in',
            duration: 0.64,
          },
          0,
        )
        .to('.hero__portal-star', { rotation: 135, svgOrigin: ORIGIN, ease: 'power1.inOut', duration: 0.54 }, 0)
        .to('.hero__portal-star', { autoAlpha: 0, scale: 1.7, svgOrigin: ORIGIN, duration: 0.16 }, 0.38)
        .to(section, { autoAlpha: 0, duration: 0.26 }, 0.68)
        .to({}, { duration: 0.06 }, 0.94)
      leave.current = timeline

      const resize = new ResizeObserver(() => {
        const at = timeline.progress()
        timeline.progress(0).invalidate().progress(at)
      })
      resize.observe(section)
      return () => {
        resize.disconnect()
        leave.current = null
      }
    },
    { scope: sectionRef },
  )
  const onTravel = ({ exit }: Travel) => {
    leave.current?.progress(exit)
  }

  return (
    <Depth id="top" first label={hero.brand} hold={0} onTravel={onTravel}>
      <div className="hero" ref={sectionRef}>
      <header className="hero__topbar">
        <p className="hero__status">
          <span className="rec-dot" aria-hidden="true" />
          {hero.status}
        </p>
      </header>

      <div className="hero__stage">
        {/* Back to front: the studio (behind the whole site), the word, the equipment, smoke and far embers, him, smoke at his feet, near embers. */}
        {dir === 1 ? (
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
        ) : (
          <div className="hero__word">
            <WarpWord word="portfolio" tallest={1.3} clear={CLEAR} />
          </div>
        )}

        <div className="hero__gear" aria-hidden="true">
          <div className="studio-frame">
            <Prop name="lamp-stand" manner="leans" />
            <Prop name="lamp" manner="turns" hinge={[0.42, 0.86]} glow={[0.44, 0.48, 2.1]} />
            <Prop name="tripod" manner="leans" />
            <Prop name="camera" manner="turns" hinge={[0.33, 0.95]} />
            <Prop name="case" manner="leans" />
          </div>
        </div>
        <canvas className="hero__smoke hero__smoke--mid" ref={midSmokeRef} data-depth="22" aria-hidden="true" />
        <canvas className="hero__embers hero__embers--far" ref={farEmbersRef} aria-hidden="true" />
        <canvas className="hero__smoke hero__smoke--near" ref={nearSmokeRef} data-depth="90" aria-hidden="true" />
        <canvas className="hero__embers hero__embers--near" ref={nearEmbersRef} aria-hidden="true" />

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
            <a className="hero__note" href="#showreel">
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
                      <g transform="translate(14.8 14.8) scale(1.1)">
                        <StarFace />
                      </g>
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
      </div>
    </Depth>
  )
}
