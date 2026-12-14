import { useEffect, useMemo, useRef, useState } from 'react'
import { PROFILE } from '../../content/profile'
import type { Lang } from '../../content/types'
import { useKineticWord } from '../../hooks/useKineticWord'
import { useLang } from '../../i18n'
import { IconArrow, IconDocument, IconInstagram, IconLinkedIn, IconMail, IconUp, IconWhatsApp } from '../ui/icons'
import { Reveal } from '../ui/Reveal'
import './Contact.css'

/** Closes the page the way the hero opens it: a giant word that answers the cursor. */
const WORD = "LET'S TALK"

/** wa.me/201123368374 -> +20 112 336 8374 */
const formatPhone = (link: string) => {
  const digits = link.replace(/\D/g, '')
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
}

export function Contact() {
  const { copy, lang } = useLang()
  const c = copy.contact
  const sectionRef = useRef<HTMLElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)

  useKineticWord(sectionRef, wordRef, '--word-size')

  const more = [
    { id: 'instagram', name: c.instagram, href: PROFILE.socials.instagram, Icon: IconInstagram },
    { id: 'linkedin', name: c.linkedin, href: PROFILE.socials.linkedin, Icon: IconLinkedIn },
    { id: 'cv', name: c.cv, href: PROFILE.cv, Icon: IconDocument },
  ]

  return (
    <section id="contact" className="contact" ref={sectionRef} aria-labelledby="contact-title">
      <div className="shell">
        <div className="contact__top">
          <p className="eyebrow">{c.eyebrow}</p>
          <p className="contact__status">
            <span className="rec-dot" aria-hidden="true" />
            {c.availability}
          </p>
        </div>

        <Reveal className="contact__grid">
          <div className="contact__intro">
            <h2 id="contact-title" className="contact__title">
              {c.title}
            </h2>
            <p className="contact__subtitle" dir="auto">
              {c.subtitle}
            </p>
          </div>

          <div className="contact__channels">
            <article className="contact__channel">
              <p className="contact__channel-label">
                <IconMail size={16} />
                {c.email}
              </p>
              {/* Stretched link: the whole card opens the mail app; Copy sits above it. */}
              <a className="contact__channel-value" href={`mailto:${PROFILE.email}`} dir="ltr">
                {PROFILE.email}
              </a>
              <div className="contact__channel-foot">
                <CopyButton value={PROFILE.email} label={c.copy} done={c.copied} />
                <span className="contact__channel-go" aria-hidden="true">
                  {c.sendEmail}
                  <IconArrow size={15} />
                </span>
              </div>
            </article>

            <article className="contact__channel">
              <p className="contact__channel-label">
                <IconWhatsApp size={16} />
                {c.whatsapp}
              </p>
              <a
                className="contact__channel-value"
                href={PROFILE.socials.whatsapp}
                target="_blank"
                rel="noreferrer"
                dir="ltr"
              >
                {formatPhone(PROFILE.socials.whatsapp)}
              </a>
              <div className="contact__channel-foot">
                <span className="contact__channel-go" aria-hidden="true">
                  {c.message}
                  <IconArrow size={15} />
                </span>
              </div>
            </article>

            <ul className="contact__more">
              {more.map(({ id, name, href, Icon }) => (
                <li key={id}>
                  <a href={href} target="_blank" rel="noreferrer">
                    <Icon size={15} />
                    {name}
                    <IconArrow size={13} className="contact__more-arrow" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <footer className="contact__footer">
          <p>
            © {new Date().getFullYear()} {copy.hero.brand}. {copy.meta.copyright}
          </p>
          <LocalTime lang={lang} label={c.localTime} />
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            {copy.meta.backToTop} <IconUp />
          </button>
        </footer>
      </div>

      <span className="contact__word kinetic-word" ref={wordRef} aria-hidden="true">
        {WORD.split('').map((char, i) => (
          <span className="kinetic-word__char" key={i}>
            <span className="kinetic-word__glyph">{char === ' ' ? ' ' : char}</span>
          </span>
        ))}
      </span>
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
      // No clipboard access (old browser or insecure page): the card still opens the mail app.
    }
  }

  return (
    <button type="button" className="contact__copy" data-copied={copied || undefined} onClick={copyValue}>
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  )
}

/**
 * The time in Cairo, so a client knows when to expect a reply. Re-renders once
 * a minute, on the minute, and only this line.
 */
function LocalTime({ lang, label }: { lang: Lang; label: string }) {
  const format = useMemo(
    () =>
      new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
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
    <p className="contact__time">
      {label} <time>{format.format(now)}</time>
    </p>
  )
}
