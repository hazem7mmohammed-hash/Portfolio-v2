import { useEffect, useMemo, useRef, useState } from 'react'
import { PORTRAITS, PROFILE } from '../../content/profile'
import type { Lang } from '../../content/types'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { IconArrow } from '../ui/icons'
import './Contact.css'

/**
 * The last frame. The red line that has run through the page is drawn once
 * more, then opens until red fills the screen. Against it the stroke across
 * Hazem's eyes disappears into the background: he has become the poster.
 */
export function Contact() {
  const { copy, lang } = useLang()
  const c = copy.contact
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section || prefersReducedMotion()) return
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: section, start: 'top 78%', end: 'top 4%', scrub: 0.4 },
        })
        .fromTo(section, { '--draw': 0 }, { '--draw': 1, duration: 0.38, ease: 'power2.out' })
        .fromTo(section, { '--open': 0 }, { '--open': 1, duration: 0.62, ease: 'power2.inOut' })
        .fromTo('.finale__portrait', { yPercent: 14 }, { yPercent: 0, duration: 0.62, ease: 'power2.out' }, '<')
    },
    { scope: sectionRef },
  )

  // The page's fixed controls are red: they switch to black while they sit on red.
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const root = document.documentElement
    const watcher = new IntersectionObserver(([entry]) => root.toggleAttribute('data-on-red', entry.isIntersecting), {
      rootMargin: '-45% 0px -45% 0px',
    })
    watcher.observe(section)
    return () => {
      watcher.disconnect()
      root.removeAttribute('data-on-red')
    }
  }, [])

  const links = [
    { id: 'instagram', name: c.instagram, href: PROFILE.socials.instagram },
    { id: 'linkedin', name: c.linkedin, href: PROFILE.socials.linkedin },
    { id: 'cv', name: c.cv, href: PROFILE.cv },
  ]

  return (
    <section id="contact" className="finale" ref={sectionRef} aria-labelledby="contact-title">
      <div className="finale__field">
        <h2 id="contact-title" className="finale__title">
          {c.title.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h2>

        <img
          className="finale__portrait"
          src={PORTRAITS.hero.src}
          srcSet={PORTRAITS.hero.srcSet}
          sizes="(max-width: 900px) 100vw, 60vw"
          width={1280}
          height={1280}
          loading="lazy"
          decoding="async"
          draggable={false}
          onContextMenu={(event) => event.preventDefault()}
          alt=""
        />

        <div className="finale__reach">
          <a className="finale__cta" href={PROFILE.socials.whatsapp} target="_blank" rel="noreferrer" aria-label={c.ctaLabel}>
            {c.cta}
            <IconArrow size={20} />
          </a>
          <MailLink copy={c.copy} copied={c.copied} />
        </div>

        <footer className="finale__credits">
          <p>
            © {new Date().getFullYear()} {copy.hero.brand}
          </p>
          <LocalTime lang={lang} city={c.city} />
          <ul>
            {links.map(({ id, name, href }) => (
              <li key={id}>
                <a href={href} target="_blank" rel="noreferrer">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </footer>
      </div>
    </section>
  )
}

/** The address opens the mail app; the word beside it copies the address and says so for a moment. */
function MailLink({ copy, copied }: { copy: string; copied: string }) {
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!done) return
    const timer = window.setTimeout(() => setDone(false), 1800)
    return () => window.clearTimeout(timer)
  }, [done])

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setDone(true)
    } catch {
      // No clipboard access (old browser or insecure page): the address itself still opens the mail app.
    }
  }

  return (
    <p className="finale__mail">
      <a href={`mailto:${PROFILE.email}`} dir="ltr">
        {PROFILE.email}
      </a>
      <button type="button" onClick={copyAddress}>
        <span aria-live="polite">{done ? copied : copy}</span>
      </button>
    </p>
  )
}

/** The time in Cairo, so a client knows when to expect a reply. Re-renders once a minute, on the minute. */
function LocalTime({ lang, city }: { lang: Lang; city: string }) {
  const format = useMemo(
    () =>
      new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Africa/Cairo',
      }),
    [lang],
  )
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let interval = 0
    const timeout = window.setTimeout(
      () => {
        setNow(Date.now())
        interval = window.setInterval(() => setNow(Date.now()), 60_000)
      },
      60_000 - (Date.now() % 60_000),
    )
    return () => {
      window.clearTimeout(timeout)
      window.clearInterval(interval)
    }
  }, [])

  return (
    <p>
      {city} <time>{format.format(now)}</time>
    </p>
  )
}
