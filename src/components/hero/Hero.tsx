import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { PORTRAITS, TOOLS } from '../../content/profile'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { useKineticWord } from '../../hooks/useKineticWord'
import { usePointerParallax } from '../../hooks/usePointerParallax'
import { IconCheck, IconStar, STAR_PATH } from '../ui/icons'
import { useEmbers } from './useEmbers'
import { useHeroSmoke } from './useHeroSmoke'
import type { SmokeState } from './useHeroSmoke'
import './Hero.css'

const WORD = 'PORTFOLIO'
const RING = 52
const HALF = RING / 2

const blockContextMenu = (event: { preventDefault: () => void }) => event.preventDefault()

export function Hero() {
  const { copy } = useLang()
  const hero = copy.hero
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const embersRef = useRef<HTMLCanvasElement>(null)
  const smokeRef = useRef<HTMLCanvasElement>(null)
  // Plain object tweened by GSAP and read by the smoke's render loop: no re-renders.
  const smoke = useRef<SmokeState>({ swell: 0 }).current

  useKineticWord(sectionRef, wordRef, '--word-size')
  usePointerParallax(sectionRef)
  useEmbers(embersRef, sectionRef)
  useHeroSmoke(smokeRef, sectionRef, smoke)

  /*
   * Hand-off to the rest of the page. No pin: the hero scrolls away normally
   * while the smoke in front of the portrait swells around the seam, the
   * portrait sinks into it, the word drifts up and the copy fades. Every
   * frame of the scroll shows something, and nothing is left hidden at the end.
   */
  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section || prefersReducedMotion()) return

      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        })
        // Thickest while the seam crosses mid-screen, thinner as it leaves the top.
        .to(smoke, { swell: 1, duration: 0.6, ease: 'power1.out' }, 0)
        .to(smoke, { swell: 0.35, duration: 0.4, ease: 'power1.in' }, 0.6)
        .to('.hero__topbar', { yPercent: -40, autoAlpha: 0, duration: 0.3 }, 0)
        .to('.hero__word', { yPercent: -32, autoAlpha: 0.2, duration: 1 }, 0)
        .to('.hero__portrait', { yPercent: 16, scale: 1.05, duration: 1 }, 0)
        .to('.hero__intro', { y: -70, autoAlpha: 0, duration: 0.55 }, 0.05)
        .to('.hero__stats', { y: -50, autoAlpha: 0, duration: 0.55 }, 0.05)
        .to(['.hero__note-copy', '.hero__ring'], { autoAlpha: 0, duration: 0.4 }, 0)
        .to('.hero__embers', { autoAlpha: 0.35, duration: 1 }, 0)
    },
    { scope: sectionRef },
  )

  return (
    <section className="hero" ref={sectionRef} aria-label={hero.brand}>
      <header className="hero__topbar">
        <div className="hero__brand">
          <span className="hero__brand-name">{hero.brand}</span>
          <span className="hero__brand-role">{hero.subtitle}</span>
        </div>
        <p className="hero__status">
          <IconStar size={14} />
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
          <p className="hero__available">
            <span className="hero__available-icon">
              <IconCheck />
            </span>
            {hero.available}
          </p>
        </div>

        <div className="hero__note">
          <span className="hero__ring">
            <span className="hero__ring-glow" aria-hidden="true" />
            <svg className="hero__ring-mark" width={RING} height={RING} viewBox={`0 0 ${RING} ${RING}`} aria-hidden="true">
              <circle className="hero__ring-halo" cx={HALF} cy={HALF} r={HALF} />
              <circle className="hero__ring-disc" cx={HALF} cy={HALF} r={HALF - 0.5} />
              <path className="hero__ring-star" d={STAR_PATH} transform="translate(15.5 15.5) scale(0.875)" />
            </svg>
          </span>
          <p className="hero__note-copy" dir="auto">
            {hero.note}
          </p>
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
  )
}
