import { PROFILE } from '../../content/profile'
import { useLang } from '../../i18n'
import {
  IconArrow,
  IconDocument,
  IconInstagram,
  IconLinkedIn,
  IconMail,
  IconStar,
  IconUp,
  IconWhatsApp,
} from '../ui/icons'
import { Reveal } from '../ui/Reveal'
import './Contact.css'

const stripProtocol = (url: string) => url.replace(/^https?:\/\//, '')

export function Contact() {
  const { copy } = useLang()
  const c = copy.contact

  const links = [
    { id: 'email', name: c.email, href: `mailto:${PROFILE.email}`, value: PROFILE.email, Icon: IconMail },
    { id: 'whatsapp', name: c.whatsapp, href: PROFILE.socials.whatsapp, value: stripProtocol(PROFILE.socials.whatsapp), Icon: IconWhatsApp },
    { id: 'instagram', name: c.instagram, href: PROFILE.socials.instagram, value: stripProtocol(PROFILE.socials.instagram), Icon: IconInstagram },
    { id: 'linkedin', name: c.linkedin, href: PROFILE.socials.linkedin, value: stripProtocol(PROFILE.socials.linkedin), Icon: IconLinkedIn },
    { id: 'cv', name: c.cv, href: PROFILE.cv, value: 'Hazem_MohamedCV.pdf', Icon: IconDocument },
  ]

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="shell">
        <Reveal className="contact__grid">
          <div className="contact__intro">
            <p className="eyebrow">{c.eyebrow}</p>
            <h2 id="contact-title" className="contact__title">
              {c.title}
            </h2>
            <p className="section-subtitle" dir="auto">
              {c.subtitle}
            </p>
            <p className="contact__available">
              <IconStar size={12} />
              {c.availability}
            </p>
            <a className="contact__cta" href={`mailto:${PROFILE.email}`}>
              {c.email} <IconArrow size={20} />
            </a>
          </div>

          <ul className="contact__links">
            {links.map(({ id, name, href, value, Icon }) => {
              const external = !href.startsWith('mailto:')
              return (
                <li key={id}>
                  <a
                    className="contact__link"
                    href={href}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noreferrer' : undefined}
                  >
                    <Icon />
                    <span className="contact__link-name">{name}</span>
                    <span className="contact__link-value">{value}</span>
                    <IconArrow size={15} className="contact__link-arrow" />
                  </a>
                </li>
              )
            })}
          </ul>
        </Reveal>
      </div>

      <footer className="footer">
        <div className="shell footer__inner">
          <p>
            © {new Date().getFullYear()} {PROFILE.name}. {copy.meta.copyright}
          </p>
          <span>{copy.meta.builtWith}</span>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            {copy.meta.backToTop} <IconUp />
          </button>
        </div>
      </footer>
    </section>
  )
}
