import { useEffect, useMemo, useRef, useState } from 'react'
import { PORTRAITS, PROFILE } from '../../content/profile'
import type { Lang } from '../../content/types'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { gsap, useGSAP } from '../../lib/gsap'
import { IconArrow, IconCheck, IconCopy, IconDocument, IconInstagram, IconLinkedIn, IconMail, IconWhatsApp } from '../ui/icons'
import './Contact.css'

/**
 * The last frame. The red line that has run through the page is drawn once
 * more, then opens until red fills the screen. The stroke across his eyes is
 * gone: he shows his face, turned towards the words and the ways to reach him.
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
    { id: 'instagram', name: c.instagram, href: PROFILE.socials.instagram, Icon: IconInstagram },
    { id: 'linkedin', name: c.linkedin, href: PROFILE.socials.linkedin, Icon: IconLinkedIn },
    { id: 'cv', name: c.cv, href: PROFILE.cv, Icon: IconDocument },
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
          src={PORTRAITS.footer.src}
          srcSet={PORTRAITS.footer.srcSet}
          sizes="(max-width: 900px) 80vw, 45vw"
          width={1000}
          height={1636}
          loading="lazy"
          decoding="async"
          draggable={false}
          onContextMenu={(event) => event.preventDefault()}
          alt=""
        />

        <div className="finale__reach">
          <a className="finale__whatsapp" href={PROFILE.socials.whatsapp} target="_blank" rel="noreferrer" aria-label={c.ctaLabel}>
            <IconWhatsApp className="finale__logo" size={38} />
            {c.cta}
            <IconArrow size={28} />
          </a>
          <MailLink copy={c.copy} copied={c.copied} />
          <ul className="finale__links">
            {links.map(({ id, name, href, Icon }) => (
              <li key={id}>
                <a href={href} target="_blank" rel="noreferrer">
                  <Icon size={24} />
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <footer className="finale__credits">
          <p>
            © {new Date().getFullYear()} {copy.hero.brand}
          </p>
          <LocalTime lang={lang} city={c.city} />
        </footer>
      </div>
    </section>
  )
}

/** The address opens the mail app; the button beside it copies the address and shows a tick for a moment. */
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
      <a href={`mailto:${PROFILE.email}`}>
        <IconMail size={26} />
        <span dir="ltr">{PROFILE.email}</span>
      </a>
      <button type="button" onClick={copyAddress} aria-label={copy} title={copy}>
        {done ? <IconCheck size={24} /> : <IconCopy size={24} />}
        <span className="visually-hidden" aria-live="polite">
          {done ? copied : ''}
        </span>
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
