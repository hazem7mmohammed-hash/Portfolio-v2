import { useEffect, useMemo, useRef, useState } from 'react'
import { PROFILE } from '../../content/profile'
import { asset } from '../../content/types'
import type { Lang } from '../../content/types'
import { useLang } from '../../i18n'
import { prefersReducedMotion } from '../../lib/env'
import { useKineticWord } from '../../hooks/useKineticWord'
import { IconArrow, IconMail, IconUp, IconWhatsApp } from '../ui/icons'
import { Reveal } from '../ui/Reveal'
import './Contact.css'

/** The signature at the foot of the page, set like the hero's PORTFOLIO. */
const SIGN = 'HAZEM MOHAMED'

/** wa.me/201123368374 -> +20 112 336 8374 */
const formatPhone = (link: string) => {
  const digits = link.replace(/\D/g, '')
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
}

/**
 * The page ends like the last frames of a reel: a strip of film, the
 * headline, the two ways to reach Hazem as wide rows (WhatsApp first, as the
 * main button), the credits (status, local time, socials) and his name in
 * the tall red letters the page opened with, fading out at the bottom.
 */
export function Contact() {
  const { copy, lang } = useLang()
  const c = copy.contact
  const signRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)

  useKineticWord(signRef, wordRef, '--word-size')

  const phone = formatPhone(PROFILE.socials.whatsapp)
  const socials = [
    { id: 'instagram', name: c.instagram, href: PROFILE.socials.instagram },
    { id: 'linkedin', name: c.linkedin, href: PROFILE.socials.linkedin },
    { id: 'cv', name: c.cv, href: PROFILE.cv },
  ]

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="contact__strip" aria-hidden="true" />

      <div className="shell">
        <p className="eyebrow">{c.eyebrow}</p>

        <Reveal>
          <h2 id="contact-title" className="contact__title">
            <span dir="auto">{c.titleLead}</span>{' '}
            <span className="contact__title-end" dir="auto">
              {c.titleEnd}
            </span>
          </h2>
        </Reveal>

        <Reveal className="contact__channels" delay={100}>
          <a className="contact__channel contact__channel--main" href={PROFILE.socials.whatsapp} target="_blank" rel="noreferrer">
            <span className="contact__channel-label">
              <IconWhatsApp size={16} />
              {c.whatsapp}
            </span>
            <span className="contact__channel-value" dir="ltr">
              {phone}
            </span>
            <span className="contact__go">
              <span className="contact__go-text">{c.cta}</span>
              <IconArrow size={18} />
            </span>
          </a>

          <div className="contact__channel">
            <span className="contact__channel-label">
              <IconMail size={16} />
              {c.email}
            </span>
            <a className="contact__channel-value contact__mail" href={`mailto:${PROFILE.email}`} dir="ltr">
              {PROFILE.email}
            </a>
            <CopyButton value={PROFILE.email} label={c.copy} done={c.copied} />
          </div>
        </Reveal>

        <footer className="contact__footer">
          <dl className="contact__credits">
            <div>
              <dt>{c.statusLabel}</dt>
              <dd className="contact__status">
                <span className="rec-dot" aria-hidden="true" />
                {c.availability}
              </dd>
            </div>
            <div>
              <dt>{c.localTime}</dt>
              <dd>
                <LocalTime lang={lang} city={c.city} />
              </dd>
            </div>
            <div className="contact__credits-socials">
              <dt>{c.socials}</dt>
              <dd>
                <ul className="contact__socials">
                  {socials.map(({ id, name, href }) => (
                    <li key={id}>
                      <a href={href} target="_blank" rel="noreferrer">
                        {name}
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          <div className="contact__end">
            <p className="contact__copyright">
              <img
                className="contact__avatar"
                src={asset('avatar-256.webp')}
                alt=""
                width={256}
                height={256}
                loading="lazy"
                decoding="async"
              />
              © {new Date().getFullYear()} {copy.hero.brand}
            </p>
            <button
              type="button"
              className="contact__top"
              onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
            >
              {copy.meta.backToTop}
              <IconUp />
            </button>
          </div>

          <div className="contact__sign" ref={signRef} aria-hidden="true">
            <span className="kinetic-word contact__word" ref={wordRef}>
              {SIGN.split('').map((char, i) => (
                <span className="kinetic-word__char" key={i}>
                  <span className="kinetic-word__glyph">{char}</span>
                </span>
              ))}
            </span>
          </div>
        </footer>
      </div>
    </section>
  )
}

/** Copies the address and says so for a moment. */
function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copyValue = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
    } catch {
      // No clipboard access (old browser or insecure page): the address still opens the mail app.
    }
  }

  return (
    <button type="button" className="contact__copy" data-copied={copied || undefined} onClick={copyValue}>
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  )
}

/**
 * The time in Cairo with its offset from GMT, so a client knows when to expect
 * a reply. Re-renders once a minute, on the minute, and only this line.
 */
function LocalTime({ lang, city }: { lang: Lang; city: string }) {
  const format = useMemo(
    () =>
      new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'Africa/Cairo',
        timeZoneName: 'shortOffset',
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
    <span className="contact__time">
      <time dir="auto">{format.format(now)}</time>
      <span className="contact__city">{city}</span>
    </span>
  )
}
