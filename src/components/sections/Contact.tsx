import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { PROFILE } from '../../content/profile'
import { asset } from '../../content/types'
import type { Lang } from '../../content/types'
import { useLang } from '../../i18n'
import { hasFinePointer, prefersReducedMotion } from '../../lib/env'
import { IconArrow, IconMail, IconUp, IconWhatsApp } from '../ui/icons'
import { Reveal } from '../ui/Reveal'
import './Contact.css'

/** wa.me/201123368374 -> +20 112 336 8374 */
const formatPhone = (link: string) => {
  const digits = link.replace(/\D/g, '')
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`
}

/**
 * The page ends like a call sheet: a big line with Hazem's face in it, a red
 * "Get in touch" button sitting on a thin rule, the two ways to reach him as
 * pills, and a labelled footer with his local time and socials.
 */
export function Contact() {
  const { copy, lang } = useLang()
  const c = copy.contact

  const socials = [
    { id: 'instagram', name: c.instagram, href: PROFILE.socials.instagram },
    { id: 'linkedin', name: c.linkedin, href: PROFILE.socials.linkedin },
    { id: 'cv', name: c.cv, href: PROFILE.cv },
  ]

  return (
    <section id="contact" className="contact" aria-labelledby="contact-title">
      <div className="shell">
        <p className="eyebrow">{c.eyebrow}</p>

        <Reveal className="contact__head">
          <h2 id="contact-title" className="contact__title">
            <span className="contact__line">
              <img
                className="contact__avatar"
                src={asset('avatar-256.webp')}
                alt=""
                width={256}
                height={256}
                loading="lazy"
                decoding="async"
              />
              <span dir="auto">{c.titleLead}</span>
            </span>{' '}
            <span className="contact__line">
              <span dir="auto">{c.titleEnd}</span>
            </span>
          </h2>
          <IconArrow className="contact__arrow" size={30} />
        </Reveal>

        <div className="contact__rule">
          <MagneticLink className="contact__cta" href={PROFILE.socials.whatsapp} label={c.ctaLabel}>
            {c.cta}
          </MagneticLink>
        </div>

        <Reveal className="contact__pills" delay={120}>
          <span className="contact__pill-group">
            <a className="contact__pill" href={`mailto:${PROFILE.email}`} dir="ltr">
              <IconMail size={16} />
              {PROFILE.email}
            </a>
            <CopyButton value={PROFILE.email} label={c.copy} done={c.copied} />
          </span>
          <a
            className="contact__pill"
            href={PROFILE.socials.whatsapp}
            target="_blank"
            rel="noreferrer"
            aria-label={`${c.whatsapp} ${formatPhone(PROFILE.socials.whatsapp)}`}
          >
            <IconWhatsApp size={16} />
            <span dir="ltr">{formatPhone(PROFILE.socials.whatsapp)}</span>
          </a>
        </Reveal>

        <footer className="contact__footer">
          <div className="contact__meta">
            <div>
              <p className="contact__label">{c.statusLabel}</p>
              <p className="contact__value">
                <span className="rec-dot" aria-hidden="true" />
                {c.availability}
              </p>
            </div>
            <div>
              <p className="contact__label">{c.localTime}</p>
              <LocalTime lang={lang} city={c.city} />
            </div>
          </div>

          <div className="contact__meta contact__meta--end">
            <div>
              <p className="contact__label">{c.socials}</p>
              <ul className="contact__socials">
                {socials.map(({ id, name, href }) => (
                  <li key={id}>
                    <a href={href} target="_blank" rel="noreferrer">
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="contact__label">
                © {new Date().getFullYear()} {copy.hero.brand}
              </p>
              <button
                type="button"
                className="contact__top-link"
                onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })}
              >
                {copy.meta.backToTop} <IconUp />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </section>
  )
}

/**
 * The round button leans toward a mouse that comes near it and settles back
 * when it leaves. Touch screens and reduced motion get a still button.
 */
function MagneticLink({
  className,
  href,
  label,
  children,
}: {
  className: string
  href: string
  label: string
  children: string
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const enabled = useMemo(() => hasFinePointer() && !prefersReducedMotion(), [])

  const move = (event: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current
    if (!enabled || !el) return
    const box = el.getBoundingClientRect()
    const x = (event.clientX - (box.left + box.width / 2)) / box.width
    const y = (event.clientY - (box.top + box.height / 2)) / box.height
    el.style.setProperty('--pull-x', `${(x * 34).toFixed(1)}px`)
    el.style.setProperty('--pull-y', `${(y * 34).toFixed(1)}px`)
  }

  const leave = () => {
    ref.current?.style.removeProperty('--pull-x')
    ref.current?.style.removeProperty('--pull-y')
  }

  return (
    <a
      ref={ref}
      className={className}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <span className="contact__cta-text">{children}</span>
    </a>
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
      // No clipboard access (old browser or insecure page): the pill still opens the mail app.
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
    <p className="contact__value contact__time">
      <time dir="auto">{format.format(now)}</time>
      <span className="contact__city">{city}</span>
    </p>
  )
}
