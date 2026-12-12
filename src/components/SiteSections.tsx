import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent as ReactMouseEvent, ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './SiteSections.css'
import {
  BEFORE_AFTERS,
  COPY,
  EDUCATION,
  FRAMES,
  FREELANCE_EXPERIENCE,
  FULL_VIDEOS,
  PROCESS,
  PROFILE,
  SFX_CLIPS,
  SHOWREELS,
  SKILL_GROUPS,
  asset,
  translate,
} from '../siteContent'
import type { FrameItem, Lang, LocalizedString, RestKey } from '../siteContent'

const FULL_VIDEO_SOURCES = FULL_VIDEOS.map((item) => item.src)
const FRAME_SOURCES = FRAMES.map((frame) => frame.src)
const BA_SOURCES = BEFORE_AFTERS.map((item) => item.src)
const SFX_SOURCES = SFX_CLIPS.map((item) => item.src)
const CV_SRC = asset('cv/Hazem_MohamedCV.pdf')

interface RestI18nValue {
  lang: Lang
  t: (key: RestKey) => string
}

const RestI18nContext = createContext<RestI18nValue | null>(null)

function useRestI18n() {
  const context = useContext(RestI18nContext)
  if (!context) throw new Error('Rest i18n context is unavailable')
  return context
}

function Reveal({ children, className = '', delay }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`rest-reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={delay != null ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}

function IconArrow({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconUp() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 15 6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconPlay() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" />
    </svg>
  )
}

function IconClose() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function IconMail() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

function IconWhatsApp() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.6-1.2A9 9 0 1 0 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8.7 9.4c.2-.4.5-.4.8-.4h.5c.2 0 .4.1.5.4l.5 1.2c.1.3.1.5-.1.7l-.4.5c.5 1 1.3 1.8 2.3 2.3l.5-.4c.2-.2.4-.2.7-.1l1.2.5c.3.1.4.3.4.5v.5c0 .3-.1.6-.4.8-.4.3-1 .5-1.5.4-2.8-.5-5-2.8-5.4-5.6-.1-.5.1-1.1.4-1.4Z" fill="currentColor" />
    </svg>
  )
}

function IconInstagram() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" />
    </svg>
  )
}

function IconLinkedIn() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="7.5" cy="8" r="1" fill="currentColor" />
      <path d="M7.5 11v6m4.5-6v6m0-3.5A3.5 3.5 0 0 1 15.5 10 3.5 3.5 0 0 1 18 13.5V17" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function IconStar() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0c.72 6.37 5.63 11.28 12 12-6.37.72-11.28 5.63-12 12-.72-6.37-5.63-11.28-12-12C6.37 11.28 11.28 6.37 12 0Z" fill="currentColor" />
    </svg>
  )
}

function SectionHead({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <Reveal className="rest-section-head">
      <div className="rest-heading-row">
        <div>
          <p className="rest-eyebrow">{eyebrow}</p>
          <h2 className="rest-title">{title}</h2>
        </div>
        {subtitle && <p className="rest-subtitle">{subtitle}</p>}
      </div>
    </Reveal>
  )
}

function MediaPlaceholder({ title, source, text }: { title: string; source: string; text: string }) {
  return (
    <span className="rest-media-placeholder" role="note">
      <span className="rest-media-placeholder__icon" aria-hidden="true">
        <IconPlay />
      </span>
      <strong>{title}</strong>
      <span>{text}</span>
      <code>{source}</code>
    </span>
  )
}

function fileExists(src: string): Promise<boolean> {
  return fetch(src, { method: 'HEAD' })
    .then((res) => {
      if (!res.ok) return false
      const contentType = (res.headers.get('content-type') || '').toLowerCase()
      return !contentType.includes('text/html') && !contentType.includes('application/json')
    })
    .catch(() => false)
}

function useFileExists(src: string): boolean | null {
  const [exists, setExists] = useState<boolean | null>(null)

  useEffect(() => {
    let alive = true
    if (!src) return
    fileExists(src).then((value) => {
      if (alive) setExists(value)
    })
    return () => {
      alive = false
    }
  }, [src])

  return exists
}

function useExistingVideos(srcs: string[]): boolean[] | null {
  const [flags, setFlags] = useState<boolean[] | null>(null)
  const key = srcs.join('|')

  useEffect(() => {
    let alive = true
    if (srcs.length === 0) return
    Promise.all(srcs.map(fileExists)).then((values) => {
      if (alive) setFlags(values)
    })
    return () => {
      alive = false
    }
  }, [key])

  return flags
}

function sourceName(src: string) {
  if (src.startsWith('./')) return src.slice(2)
  return src
}

function PreviewVideo({
  src,
  className,
  title,
  previewOnHover = false,
  controls = false,
  muted = true,
  loop = true,
  preload = 'metadata',
  playing = false,
  onEnded,
}: {
  src: string
  className?: string
  title: string
  previewOnHover?: boolean
  controls?: boolean
  muted?: boolean
  loop?: boolean
  preload?: 'none' | 'metadata' | 'auto'
  playing?: boolean
  onEnded?: () => void
}) {
  const ref = useRef<HTMLVideoElement | null>(null)
  const [failed, setFailed] = useState(false)
  const [warmPreload, setWarmPreload] = useState(preload)

  useEffect(() => {
    setWarmPreload(preload)
  }, [preload])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !video.paused) {
          video.pause()
          if (playing) onEnded?.()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [playing, onEnded])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (playing) {
      video.muted = false
      video.volume = 1
      void video.play().catch(() => {})
    } else if (previewOnHover && !controls) {
      video.muted = true
      video.pause()
    }
  }, [playing, previewOnHover, controls])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && !video.paused) {
          video.pause()
          if (playing) onEnded?.()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [playing, onEnded])

  useEffect(() => {
    const video = ref.current
    const host = video?.parentElement
    if (!video || !host || !previewOnHover) return

    const onEnter = () => {
      if (playing) return
      setWarmPreload('auto')
      video.muted = true
      void video.play().catch(() => {})
    }

    const onLeave = () => {
      if (playing) return
      video.pause()
      video.currentTime = 0.1
    }

    host.addEventListener('mouseenter', onEnter)
    host.addEventListener('mouseleave', onLeave)
    return () => {
      host.removeEventListener('mouseenter', onEnter)
      host.removeEventListener('mouseleave', onLeave)
    }
  }, [previewOnHover, playing])

  const playPreview = () => {
    if (!previewOnHover || playing) return
    setWarmPreload('auto')
    const video = ref.current
    if (!video) return
    video.muted = true
    void video.play().catch(() => {})
  }

  const stopPreview = () => {
    if (!previewOnHover || playing) return
    const video = ref.current
    if (!video) return
    video.pause()
    video.currentTime = 0.1
  }

  if (failed) return <MediaPlaceholder title={title} source={sourceName(src)} text="Media unavailable" />

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      title={title}
      aria-label={title}
      muted={playing ? false : muted}
      loop={playing ? false : loop}
      controls={playing ? true : controls}
      playsInline
      preload={playing ? 'auto' : warmPreload}
      onLoadedMetadata={(e) => {
        if (!controls && !playing && e.currentTarget.currentTime === 0) {
          e.currentTarget.currentTime = 0.1
        }
      }}
      onMouseEnter={playPreview}
      onMouseLeave={stopPreview}
      onFocus={playPreview}
      onBlur={stopPreview}
      onEnded={onEnded}
      onError={() => setFailed(true)}
    />
  )
}

function shuffleReels(items: FrameItem[]): FrameItem[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

interface ReelPlacement {
  left: number
  alignTop: boolean
  offsetY: number
  width: number
  wiggleDur: number
  wiggleDelay: number
  wiggleDeg: number
}

function buildRandomPlacements(count: number): ReelPlacement[] {
  const placements: ReelPlacement[] = []
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1440
  const heroSlot = 1 + Math.floor(Math.random() * Math.max(1, count - 1))
  let cursorX = 0

  for (let i = 0; i < count; i++) {
    const isHero = i === heroSlot
    const width = isHero ? Math.round(310 + Math.random() * 45) : Math.round(240 + Math.random() * 45)
    if (i === 0) {
      cursorX = Math.max(360, Math.round(viewportW * 0.5 - width / 2))
    }
    // Strictly alternate bottom -> top -> bottom so slot 0 sits cleanly in the center
    const alignTop = i % 2 === 1
    const staggerStep = (i * 11) % 20
    const offsetY = isHero ? Math.round(4 + Math.random() * 10) : Math.round(8 + staggerStep + Math.random() * 12)
    placements.push({
      left: cursorX,
      alignTop,
      offsetY,
      width,
      wiggleDur: Number((4.4 + Math.random() * 2.6).toFixed(2)),
      wiggleDelay: Number((-Math.random() * 5).toFixed(2)),
      wiggleDeg: Number(((Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.55)).toFixed(2)),
    })
    cursorX += width + Math.round(180 + Math.random() * 120)
  }

  return placements
}

function Showreel() {
  const { t, lang } = useRestI18n()
  const sectionRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [reels] = useState<FrameItem[]>(() => shuffleReels(SHOWREELS))
  const [placements] = useState<ReelPlacement[]>(() => buildRandomPlacements(SHOWREELS.length))
  const flags = useExistingVideos(reels.map((reel) => reel.src))
  const [playingIndex, setPlayingIndex] = useState<number | null>(null)

  const lastPlacement = placements[placements.length - 1]
  const lastCenter = lastPlacement ? lastPlacement.left + lastPlacement.width / 2 : 1800
  const trackWidth = lastPlacement ? lastPlacement.left + lastPlacement.width + 120 : 2000

  useEffect(() => {
    if (playingIndex === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPlayingIndex(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [playingIndex])

  useEffect(() => {
    const section = sectionRef.current
    const stage = stageRef.current
    const track = trackRef.current
    if (!section || !stage || !track) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(min-width: 768px)').matches) return

    gsap.registerPlugin(ScrollTrigger)
    const ctx = gsap.context(() => {
      const getDistance = () =>
        Math.max(0, lastCenter - stage.clientWidth * 0.5, track.scrollWidth - stage.clientWidth)
      const isRtl = () => getComputedStyle(section).direction === 'rtl'
      gsap.to(track, {
        x: () => {
          const dist = getDistance()
          return isRtl() ? dist : -dist
        },
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(400, getDistance())}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })
    }, section)

    const ro = new ResizeObserver(() => ScrollTrigger.refresh())
    ro.observe(stage)
    ro.observe(track)

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && Math.abs(event.deltaX) > 0) {
        event.preventDefault()
        window.scrollBy({ top: event.deltaX, behavior: 'auto' })
      }
    }
    section.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      section.removeEventListener('wheel', onWheel)
      ro.disconnect()
      ctx.revert()
    }
  }, [])

  return (
    <section id="showreel" ref={sectionRef} className="rest-section rest-section--showreel">
      <svg className="reel-contours" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g fill="none" stroke="rgba(244, 238, 233, 0.055)" strokeWidth="1">
          <path d="M-80 180 C 180 40, 460 280, 760 140 S 1240 20, 1520 160" />
          <path d="M-120 420 C 160 280, 480 560, 820 380 S 1260 260, 1540 430" />
          <path d="M-60 690 C 240 540, 560 820, 920 650 S 1300 520, 1520 710" />
          <ellipse cx="260" cy="640" rx="220" ry="130" transform="rotate(-14 260 640)" />
          <ellipse cx="1180" cy="280" rx="260" ry="150" transform="rotate(18 1180 280)" />
        </g>
      </svg>

      <div ref={stageRef} className="reel-gallery-stage">
        <div ref={trackRef} className="reel-gallery-track" style={{ '--track-width': `${trackWidth}px` } as CSSProperties}>
          <header className="reel-editorial">
            <p className="rest-eyebrow">{t('showreelEyebrow')}</p>
            <h2 className="reel-editorial__quote">{t('showreelTitle')}</h2>
            <p className="reel-editorial__sub">{t('showreelSubtitle')}</p>
          </header>

          {reels.map((reel, index) => {
            const title = translate(reel.title, lang)
            const available = flags?.[index] === true
            const isPlaying = playingIndex === index
            const place = placements[index]
            const slotStyle = {
              '--slot-left': `${place.left}px`,
              '--slot-width': `${place.width}px`,
              '--slot-top': place.alignTop ? `${place.offsetY}px` : 'auto',
              '--slot-bottom': place.alignTop ? 'auto' : `${place.offsetY}px`,
              '--wiggle-dur': `${place.wiggleDur}s`,
              '--wiggle-delay': `${place.wiggleDelay}s`,
              '--wiggle-deg': `${place.wiggleDeg}deg`,
            } as CSSProperties
            return (
              <article key={reel.id} className={`reel-slot reel-slot--${index + 1} ${isPlaying ? 'is-playing' : ''}`} style={slotStyle}>
                <p className="reel-slot__meta">
                  <span>{title}, {reel.year}</span>
                </p>
                <div className={`reel-slot__media ${isPlaying ? 'is-playing' : ''}`}>
                  {available ? (
                    <PreviewVideo
                      src={reel.src}
                      title={title}
                      previewOnHover
                      muted
                      loop
                      playing={isPlaying}
                      className="reel-slot__video"
                      onEnded={() => setPlayingIndex(null)}
                    />
                  ) : (
                    <MediaPlaceholder title={title} source={sourceName(reel.src)} text={t('missingMedia')} />
                  )}
                  {isPlaying && available ? (
                    <button
                      type="button"
                      className="inline-video-close"
                      onClick={() => setPlayingIndex(null)}
                      aria-label={t('close')}
                    >
                      <IconClose />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="inline-video-hit"
                        onClick={() => setPlayingIndex(index)}
                        aria-label={`${t('showreelPlay')}: ${title}`}
                      />
                      <span className="reel-slot__play" aria-hidden="true"><IconPlay /></span>
                      <span className="reel-slot__dur">{reel.duration}</span>
                    </>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function FullVideos() {
  const { t, lang } = useRestI18n()
  const flags = useExistingVideos(FULL_VIDEO_SOURCES)
  const [activeIndex, setActiveIndex] = useState(2)
  const [playingIndex, setPlayingIndex] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const arcRef = useRef<HTMLDivElement | null>(null)
  const dragStartX = useRef<number | null>(null)
  const wheelAccum = useRef(0)
  const wheelLockUntil = useRef(0)

  const total = FULL_VIDEOS.length
  const prev = useCallback(() => {
    setPlayingIndex(null)
    setActiveIndex((i) => (i - 1 + total) % total)
  }, [total])
  const next = useCallback(() => {
    setPlayingIndex(null)
    setActiveIndex((i) => (i + 1) % total)
  }, [total])

  useEffect(() => {
    if (paused || playingIndex !== null) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') next()
    }, 3600)

    return () => window.clearInterval(id)
  }, [paused, playingIndex, next])

  useEffect(() => {
    const arc = arcRef.current
    if (!arc) return

    const onWheel = (event: WheelEvent) => {
      const primary = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (!primary) return
      event.preventDefault()

      const now = performance.now()
      if (now < wheelLockUntil.current) return

      wheelAccum.current += primary
      if (Math.abs(wheelAccum.current) >= 40) {
        if (wheelAccum.current > 0) next()
        else prev()
        wheelAccum.current = 0
        wheelLockUntil.current = now + 220
      }
    }

    arc.addEventListener('wheel', onWheel, { passive: false })
    return () => arc.removeEventListener('wheel', onWheel)
  }, [next, prev])

  const handleCardClick = (index: number) => {
    if (index === activeIndex) {
      setPlayingIndex((curr) => (curr === index ? null : index))
    } else {
      setPlayingIndex(null)
      setActiveIndex(index)
    }
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = event.clientX
  }

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return
    const delta = event.clientX - dragStartX.current
    dragStartX.current = null
    if (Math.abs(delta) > 48) {
      if (delta < 0) next()
      else prev()
    }
  }

  return (
    <section id="full-videos" className="rest-section rest-section--full-videos">
      <div className="rest-shell">
        <SectionHead eyebrow={t('fullVideosEyebrow')} title={t('fullVideosTitle')} subtitle={t('fullVideosSubtitle')} />
      </div>
      <div
        ref={stageRef}
        className="fv-stage"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <div ref={arcRef} className="fv-arc">
          {FULL_VIDEOS.map((item, index) => {
            let offset = index - activeIndex
            const half = total / 2
            if (offset > half) offset -= total
            if (offset < -half) offset += total
            const absOffset = Math.abs(offset)
            const title = translate(item.title, lang)
            const available = flags?.[index] === true
            const isCenter = offset === 0
            const isHiddenEdge = absOffset >= 3
            const isPlaying = isCenter && playingIndex === index
            const cardStyle = {
              '--fv-offset': offset,
              '--fv-abs': absOffset,
              zIndex: isHiddenEdge ? 0 : 20 - absOffset,
            } as CSSProperties

            return (
              <div
                key={item.id}
                className={`fv-card ${isCenter ? 'is-center' : ''} ${isHiddenEdge ? 'is-edge' : ''} ${isPlaying ? 'is-playing' : ''}`}
                style={cardStyle}
              >
                {available ? (
                  <PreviewVideo
                    src={item.src}
                    title={title}
                    previewOnHover
                    muted
                    loop
                    preload={isCenter ? 'auto' : 'metadata'}
                    playing={isPlaying}
                    className="fv-card__video"
                    onEnded={() => setPlayingIndex(null)}
                  />
                ) : (
                  <MediaPlaceholder title={title} source={sourceName(item.src)} text={t('missingMedia')} />
                )}
                {isPlaying && available ? (
                  <button
                    type="button"
                    className="inline-video-close"
                    onClick={() => setPlayingIndex(null)}
                    aria-label={t('close')}
                  >
                    <IconClose />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className="inline-video-hit"
                      onClick={() => handleCardClick(index)}
                      aria-label={`${title} — ${item.duration}`}
                    />
                    <span className="fv-card__overlay" aria-hidden="true">
                      <span className="fv-card__title">{title}</span>
                      <span className="fv-card__dur">{item.duration}</span>
                    </span>
                    {isCenter && <span className="fv-card__play" aria-hidden="true"><IconPlay /></span>}
                  </>
                )}
              </div>
            )
          })}
        </div>

        <div className="fv-nav">
          <button type="button" className="fv-nav__btn" onClick={prev} aria-label={t('fullVideosPrev')}>
            <IconArrow />
          </button>
          <span className="fv-nav__count">{String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          <button type="button" className="fv-nav__btn fv-nav__btn--next" onClick={next} aria-label={t('fullVideosNext')}>
            <IconArrow />
          </button>
        </div>
      </div>
    </section>
  )
}

function formatTimecode(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const frames = Math.floor((seconds % 1) * 24)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}:${String(frames).padStart(2, '0')}`
}

function FrameCard({
  item,
  index,
  available,
  isPlaying,
  onPlay,
  onStop,
  onScrubReport,
}: {
  item: FrameItem
  index: number
  available: boolean
  isPlaying: boolean
  onPlay: () => void
  onStop: () => void
  onScrubReport: (index: number | null, progress: number) => void
}) {
  const { t, lang } = useRestI18n()
  const number = String(index + 1).padStart(2, '0')
  const title = translate(item.title, lang)
  const mediaRef = useRef<HTMLDivElement | null>(null)
  const lastSeekRef = useRef(0)
  const [scrubbing, setScrubbing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [timecode, setTimecode] = useState('00:00:00')

  useEffect(() => {
    if (!isPlaying) return
    setScrubbing(false)
    const box = mediaRef.current
    if (box) {
      box.style.setProperty('--fc-rx', '0deg')
      box.style.setProperty('--fc-ry', '0deg')
    }
  }, [isPlaying])

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || isPlaying || !available) return
    const box = mediaRef.current
    if (!box) return
    const rect = box.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))

    box.style.setProperty('--fc-rx', `${((0.5 - ny) * 6).toFixed(2)}deg`)
    box.style.setProperty('--fc-ry', `${((nx - 0.5) * 8).toFixed(2)}deg`)
    box.style.setProperty('--fc-mx', `${(nx * 100).toFixed(1)}%`)
    box.style.setProperty('--fc-my', `${(ny * 100).toFixed(1)}%`)

    const now = performance.now()
    const video = box.querySelector('video')
    if (video && video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0 && now - lastSeekRef.current > 55) {
      lastSeekRef.current = now
      const targetTime = nx * video.duration
      if (Math.abs(video.currentTime - targetTime) > 0.05) {
        video.currentTime = targetTime
      }
      setTimecode(formatTimecode(targetTime))
    }

    setScrubbing(true)
    setProgress(nx)
    onScrubReport(index, nx)
  }

  const handlePointerLeave = () => {
    const box = mediaRef.current
    if (box) {
      box.style.setProperty('--fc-rx', '0deg')
      box.style.setProperty('--fc-ry', '0deg')
    }
    if (!isPlaying) {
      setScrubbing(false)
      onScrubReport(null, 0)
    }
  }

  return (
    <Reveal className={`frame-card ${scrubbing ? 'is-scrubbing' : ''} ${isPlaying ? 'is-playing' : ''}`} delay={index * 70}>
      <article className="frame-card__inner">
        <div
          ref={mediaRef}
          className="frame-card__media"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {available ? (
            <>
              <PreviewVideo
                src={item.src}
                title={title}
                previewOnHover={false}
                muted
                loop
                preload="auto"
                playing={isPlaying}
                className="frame-card__video"
                onEnded={onStop}
              />
              {isPlaying ? (
                <button type="button" className="inline-video-close" onClick={onStop} aria-label={t('close')}>
                  <IconClose />
                </button>
              ) : (
                <button type="button" className="inline-video-hit" onClick={onPlay} aria-label={`${t('showreelPlay')}: ${title}`}>
                  <span className="fv-card__play" aria-hidden="true"><IconPlay /></span>
                </button>
              )}
            </>
          ) : (
            <MediaPlaceholder title={title} source={sourceName(item.src)} text={t('missingMedia')} />
          )}
          <div className="frame-card__sheen" aria-hidden="true" />
          {!isPlaying && (
            <>
              <span className="frame-card__tc" aria-hidden="true">{scrubbing ? timecode : `24FPS · ${item.duration}`}</span>
              <span
                className="frame-card__playhead"
                style={{ left: `${(progress * 100).toFixed(2)}%` }}
                aria-hidden="true"
              />
              <span className="frame-card__bar" aria-hidden="true">
                <i style={{ width: `${(progress * 100).toFixed(2)}%` }} />
              </span>
            </>
          )}
          <span className="frame-card__num">{number}</span>
          {!isPlaying && <span className="frame-card__duration">{item.duration}</span>}
        </div>
        <div className="frame-card__caption">
          <div><p>{t('frameNumber')} {number}</p><h3>{title}</h3></div>
          <dl><div><dt>{t('year')}</dt><dd>{item.year}</dd></div><div><dt>{t('duration')}</dt><dd>{item.duration}</dd></div></dl>
        </div>
      </article>
    </Reveal>
  )
}

function RecentFrames() {
  const { t, lang } = useRestI18n()
  const flags = useExistingVideos(FRAME_SOURCES)
  const [playingIndex, setPlayingIndex] = useState<number | null>(null)
  const [scrubInfo, setScrubInfo] = useState<{ index: number | null; progress: number }>({ index: null, progress: 0 })

  const activeClip = playingIndex ?? scrubInfo.index
  const activeProgress = playingIndex !== null ? 0.5 : scrubInfo.progress
  const totalClips = FRAMES.length
  const playheadPercent =
    activeClip !== null
      ? ((activeClip + activeProgress) / totalClips) * 100
      : 0

  return (
    <section id="recent" className="rest-section rest-section--frames">
      <div className="rest-shell">
        <SectionHead eyebrow={t('recentEyebrow')} title={t('recentTitle')} subtitle={t('recentSubtitle')} />
        <div className="recent-track">
          {FRAMES.map((frame, index) => (
            <FrameCard
              key={frame.id}
              item={frame}
              index={index}
              available={flags?.[index] === true}
              isPlaying={playingIndex === index}
              onPlay={() => setPlayingIndex(index)}
              onStop={() => setPlayingIndex(null)}
              onScrubReport={(idx, prog) => setScrubInfo({ index: idx, progress: prog })}
            />
          ))}
        </div>

        <div className="nle-timeline" aria-label="Interactive NLE timeline">
          <div className="nle-ruler" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className={i % 4 === 0 ? 'is-major' : ''} />
            ))}
          </div>
          <div className="nle-tracks">
            <span
              className={`nle-playhead ${activeClip !== null ? 'is-active' : ''}`}
              style={{ left: `calc(34px + (100% - 34px) * ${(playheadPercent / 100).toFixed(4)})` }}
              aria-hidden="true"
            />
            <div className="nle-track-row">
              <span className="nle-track-label">V1</span>
              <div className="nle-clips">
                {FRAMES.map((frame, index) => {
                  const isActive = activeClip === index
                  const isPlaying = playingIndex === index
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      className={`nle-clip ${isActive ? 'is-active' : ''} ${isPlaying ? 'is-playing' : ''}`}
                      onClick={() => setPlayingIndex((curr) => (curr === index ? null : index))}
                    >
                      <span>{String(index + 1).padStart(2, '0')} · {translate(frame.title, lang)}</span>
                      <em>{frame.duration}</em>
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="nle-track-row nle-track-row--audio">
              <span className="nle-track-label">A1</span>
              <div className="nle-clips">
                {FRAMES.map((frame, index) => {
                  const isActive = activeClip === index
                  return (
                    <div key={frame.id} className={`nle-wave ${isActive ? 'is-active' : ''}`} aria-hidden="true">
                      {Array.from({ length: 16 }).map((_, bar) => (
                        <i key={bar} />
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function BeforeAfter() {
  const { t, lang } = useRestI18n()
  const flags = useExistingVideos(BA_SOURCES)

  return (
    <section id="before-after" className="rest-section rest-section--muted rest-section--before">
      <div className="rest-shell">
        <SectionHead eyebrow={t('beforeEyebrow')} title={t('beforeTitle')} subtitle={t('beforeSubtitle')} />
        <div className="ba-grid">
          {BEFORE_AFTERS.map((item, index) => {
            const title = translate(item.title, lang)
            return (
              <Reveal key={item.id} className="ba-card" delay={index * 100}>
                <article className="ba-card__inner">
                  <div className="ba-card__media">
                    {flags?.[index] === true ? <PreviewVideo src={item.src} title={title} controls muted loop={false} className="ba-card__video" /> : <MediaPlaceholder title={title} source={sourceName(item.src)} text={t('missingMedia')} />}
                    <span className="ba-card__tag">{t('beforeTag')}</span>
                  </div>
                  <div className="ba-card__body">
                    <h3>{title}</h3><p>{t('beforeDescription')}</p>
                    <dl><div><dt>{t('duration')}</dt><dd>{item.duration}</dd></div><div><dt>{t('year')}</dt><dd>{item.year}</dd></div></dl>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function SoundDesign() {
  const { t, lang } = useRestI18n()
  const flags = useExistingVideos(SFX_SOURCES)

  return (
    <section id="sfx" className="rest-section rest-section--sfx">
      <div className="rest-shell">
        <SectionHead eyebrow={t('sfxEyebrow')} title={t('sfxTitle')} subtitle={t('sfxSubtitle')} />
        <div className="sfx-grid">
          {SFX_CLIPS.map((item, index) => {
            const title = translate(item.title, lang)
            return (
              <Reveal key={item.id} className="sfx-card" delay={index * 100}>
                <article className="sfx-card__inner">
                  <div className="sfx-card__wave" aria-hidden="true">{Array.from({ length: 18 }).map((_, bar) => <span key={bar} />)}</div>
                  <div className="sfx-card__media">
                    {flags?.[index] === true ? <PreviewVideo src={item.src} title={title} controls muted={false} loop={false} className="sfx-card__video" /> : <MediaPlaceholder title={title} source={sourceName(item.src)} text={t('missingMedia')} />}
                    <span className="sfx-card__tag">{t('sfxTag')}</span>
                  </div>
                  <div className="sfx-card__body">
                    <p className="rest-eyebrow">{t('soundDesign')}</p><h3>{title}</h3><p>{t('sfxDescription')}</p>
                    <dl><div><dt>{t('duration')}</dt><dd>{item.duration}</dd></div><div><dt>{t('year')}</dt><dd>{item.year}</dd></div></dl>
                  </div>
                </article>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function EducationSkills() {
  const { t, lang } = useRestI18n()

  return (
    <section id="education" className="rest-section rest-section--muted">
      <div className="rest-shell">
        <SectionHead eyebrow={t('educationEyebrow')} title={t('educationTitle')} subtitle={t('educationSubtitle')} />
        <div className="education-grid">
          <Reveal className="education-column">
            <h3 className="rest-column-title">{t('education')}</h3>
            <div className="education-card">
              <span className="education-card__num">01</span>
              <h4>{translate(EDUCATION.role, lang)}</h4><p className="education-card__org">{translate(EDUCATION.org, lang)}</p>
              <p className="education-card__meta">{translate(EDUCATION.location, lang)}</p><span className="education-card__status">{translate(EDUCATION.period, lang)}</span>
              <p className="education-card__note">{t('selfTaught')}</p><p className="education-card__note">{t('selfTaughtBody')}</p>
              <ul>{EDUCATION.points.map((point) => <li key={translate(point, lang)}>{translate(point, lang)}</li>)}</ul>
            </div>
          </Reveal>
          <Reveal className="education-column" delay={100}>
            <h3 className="rest-column-title">{t('skills')}</h3>
            <div className="skill-groups">
              {SKILL_GROUPS.map((group) => <div className="skill-group" key={group.id}><h4>{translate(group.label, lang)}</h4><ul>{group.items.map((skill) => <li key={skill.name}>{skill.name}</li>)}</ul></div>)}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function WorkProcess() {
  const { t, lang } = useRestI18n()

  return (
    <section id="process" className="rest-section rest-section--process">
      <div className="rest-shell">
        <SectionHead eyebrow={t('processEyebrow')} title={t('processTitle')} subtitle={t('processSubtitle')} />
        <ol className="rest-process">
          {PROCESS.map((step, index) => (
            <li key={step.id} className="rest-process__item">
              <Reveal className="rest-process__reveal" delay={index * 70}>
                <span className="rest-process__icon" aria-hidden="true"><IconStar /></span>
                <span className="rest-process__number">{step.number}</span>
                <div className="rest-process__text"><h3>{translate(step.title, lang)}</h3><p>{translate(step.body, lang)}</p></div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function CreativePhilosophy() {
  const { t } = useRestI18n()

  return (
    <section id="philosophy" className="rest-section rest-section--philosophy">
      <div className="rest-shell">
        <Reveal className="philosophy-panel">
          <div className="philosophy-panel__inner">
            <span className="philosophy-panel__quote" aria-hidden="true">“</span>
            <div className="philosophy-panel__main">
              <p className="rest-eyebrow">{t('philosophyEyebrow')}</p><h2 className="rest-title">{t('philosophyTitle')}</h2>
              <blockquote>{t('philosophyBody')}</blockquote><p className="philosophy-panel__small">{t('philosophySmall')}</p>
            </div>
            <div className="philosophy-panel__signature"><span aria-hidden="true"><IconStar /></span><strong>{t('signature')}</strong></div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function LocalizedPoints({ points, lang }: { points: LocalizedString[]; lang: Lang }) {
  return <ul className="experience__points">{points.map((point) => <li key={translate(point, lang)}>{translate(point, lang)}</li>)}</ul>
}

function Experience() {
  const { t, lang } = useRestI18n()

  return (
    <section id="experience" className="rest-section rest-section--muted">
      <div className="rest-shell">
        <SectionHead eyebrow={t('experienceEyebrow')} title={t('experienceTitle')} subtitle={t('experienceSubtitle')} />
        <div className="experience-grid">
          <Reveal className="experience-card">
            <span className="experience-card__number">01</span>
            <div className="experience-card__head"><div><h3>{translate(FREELANCE_EXPERIENCE.role, lang)}</h3><p>{translate(FREELANCE_EXPERIENCE.org, lang)} · {translate(FREELANCE_EXPERIENCE.location, lang)}</p></div><span>{translate(FREELANCE_EXPERIENCE.period, lang)}</span></div>
            <LocalizedPoints points={FREELANCE_EXPERIENCE.points} lang={lang} />
          </Reveal>
          <Reveal className="experience-card experience-card--education" delay={100}>
            <span className="experience-card__number">02</span>
            <div className="experience-card__head"><div><h3>{translate(EDUCATION.role, lang)}</h3><p>{translate(EDUCATION.org, lang)} · {translate(EDUCATION.location, lang)}</p></div><span>{translate(EDUCATION.period, lang)}</span></div>
            <LocalizedPoints points={EDUCATION.points} lang={lang} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function ContactAndFooter() {
  const { t, lang } = useRestI18n()
  const [year] = useState(() => new Date().getFullYear())
  const cvExists = useFileExists(CV_SRC)
  const location = translate(PROFILE.location, lang)

  const contactLinks = [
    { id: 'email', name: t('email'), href: `mailto:${PROFILE.email}`, value: PROFILE.email, Icon: IconMail, external: false },
    { id: 'whatsapp', name: t('whatsapp'), href: PROFILE.socials.whatsapp, value: PROFILE.socials.whatsapp.replace('https://', ''), Icon: IconWhatsApp, external: true },
    { id: 'instagram', name: t('instagram'), href: PROFILE.socials.instagram, value: PROFILE.socials.instagram.replace('https://', ''), Icon: IconInstagram, external: true },
    { id: 'linkedin', name: t('linkedin'), href: PROFILE.socials.linkedin, value: PROFILE.socials.linkedin.replace('https://', ''), Icon: IconLinkedIn, external: true },
  ]

  return (
    <section id="contact" className="rest-section rest-section--contact">
      <div className="rest-shell">
        <Reveal className="contact-grid">
          <div className="contact-intro">
            <p className="rest-eyebrow">{t('contactEyebrow')}</p><h2 className="contact-title">{t('contactTitle')}</h2>
            <p className="rest-subtitle">{t('contactSubtitle')}</p><span className="contact-available"><IconStar />{t('availability')}</span>
            <a className="contact-arrow-link" href={`mailto:${PROFILE.email}`}>{t('email')} <IconArrow size={20} /></a>
          </div>
          <div className="contact-links">
            {contactLinks.map(({ id, name, href, value, Icon, external }) => (
              <a key={id} className="contact-link" href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
                <Icon /><span className="contact-link__name">{name}</span><span className="contact-link__value">{value}</span><IconArrow size={15} />
              </a>
            ))}
            {cvExists === true ? (
              <a className="contact-link contact-link--cv" href={CV_SRC} target="_blank" rel="noreferrer"><IconMail /><span className="contact-link__name">{t('viewCv')}</span><span className="contact-link__value">Hazem_MohamedCV.pdf</span><IconArrow size={15} /></a>
            ) : (
              <span className="contact-link contact-link--unverified" aria-disabled="true"><IconMail /><span className="contact-link__name">{t('viewCv')}</span><span className="contact-link__value">{t('needsVerification')}</span></span>
            )}
            <div className="contact-unverified" aria-label={t('otherLinks')}>
              <span>{t('otherLinks')}</span><span className="contact-unverified__item">YouTube <em>{t('needsVerification')}</em></span><span className="contact-unverified__item">X <em>{t('needsVerification')}</em></span>
            </div>
          </div>
          <div className="contact-visual" aria-label={t('workstation')}>
            <div className="workstation">
              <div className="workstation__laptop"><div className="workstation__screen"><span className="workstation__bar">PORTFOLIO</span><strong>{PROFILE.name}</strong><span>{translate(PROFILE.role, lang)}</span><div className="workstation__timeline"><i /><i /><i /><i /></div><small>{PROFILE.email}</small></div></div>
              <div className="workstation__base" />
            </div>
            <p className="contact-location">{location}</p>
          </div>
        </Reveal>
      </div>
      <footer className="rest-footer">
        <div className="rest-shell rest-footer__inner"><p>© {year} {PROFILE.name}. {t('copyright')}</p><span>{t('designedBuilt')}</span><button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>{t('backToTop')} <IconUp /></button></div>
      </footer>
    </section>
  )
}

export function SiteSections() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('portfolio-rest-lang') === 'ar' ? 'ar' : 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return

    const SELECTOR = '.reel-slot, .fv-card, .frame-card, .ba-card, .sfx-card'
    const RADIUS = 460
    const MAX_PUSH = 22
    const state = new Map<HTMLElement, { x: number; y: number }>()
    const mouse = { x: 0, y: 0, active: false }
    let frame = 0

    const tick = () => {
      const cards = Array.from(root.querySelectorAll<HTMLElement>(SELECTOR))
      let moving = false

      for (const el of cards) {
        let pos = state.get(el)
        if (!pos) {
          pos = { x: 0, y: 0 }
          state.set(el, pos)
        }

        let tx = 0
        let ty = 0

        if (mouse.active) {
          const rect = el.getBoundingClientRect()
          const inside =
            mouse.x >= rect.left &&
            mouse.x <= rect.right &&
            mouse.y >= rect.top &&
            mouse.y <= rect.bottom

          if (!inside && rect.width > 0 && rect.height > 0) {
            const cx = rect.left + rect.width * 0.5
            const cy = rect.top + rect.height * 0.5
            const dx = cx - mouse.x
            const dy = cy - mouse.y
            const dist = Math.hypot(dx, dy)
            if (dist > 1 && dist < RADIUS) {
              const strength = Math.pow(1 - dist / RADIUS, 1.6)
              tx = (dx / dist) * strength * MAX_PUSH
              ty = (dy / dist) * strength * MAX_PUSH * 0.65
            }
          }
        }

        pos.x += (tx - pos.x) * 0.12
        pos.y += (ty - pos.y) * 0.12

        if (Math.abs(tx - pos.x) > 0.08 || Math.abs(ty - pos.y) > 0.08 || Math.abs(pos.x) > 0.08 || Math.abs(pos.y) > 0.08) {
          moving = true
        }

        if (Math.abs(pos.x) < 0.05 && Math.abs(pos.y) < 0.05 && tx === 0 && ty === 0) {
          if (el.style.translate) el.style.translate = ''
        } else {
          el.style.translate = `${pos.x.toFixed(1)}px ${pos.y.toFixed(1)}px`
        }
      }

      frame = moving ? requestAnimationFrame(tick) : 0
    }

    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      mouse.x = event.clientX
      mouse.y = event.clientY
      mouse.active = true
      kick()
    }

    const onLeave = () => {
      mouse.active = false
      kick()
    }

    root.addEventListener('pointermove', onMove, { passive: true })
    root.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      for (const el of state.keys()) {
        el.style.translate = ''
      }
    }
  }, [])

  const t = useCallback((key: RestKey) => COPY[lang][key], [lang])
  const value = { lang, t }

  const setLanguage = (next: Lang) => {
    setLang(next)
    try {
      localStorage.setItem('portfolio-rest-lang', next)
    } catch {
      return
    }
  }

  const onClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const anchor = target.closest('a[href^="#"]')
    if (!anchor) return
    const href = anchor.getAttribute('href')
    if (!href || href === '#') return
    const id = href.slice(1)
    const destination = document.getElementById(id)
    if (!destination) return
    event.preventDefault()
    destination.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <RestI18nContext.Provider value={value}>
      <div ref={rootRef} className="site-rest" dir={lang === 'ar' ? 'rtl' : 'ltr'} lang={lang} onClick={onClick}>
        <div className="rest-language"><button type="button" onClick={() => setLanguage(lang === 'en' ? 'ar' : 'en')} aria-label={t('language')}>{t('language')}</button></div>
        <Showreel />
        <FullVideos />
        <RecentFrames />
        <BeforeAfter />
        <SoundDesign />
        <EducationSkills />
        <WorkProcess />
        <CreativePhilosophy />
        <Experience />
        <ContactAndFooter />
      </div>
    </RestI18nContext.Provider>
  )
}
