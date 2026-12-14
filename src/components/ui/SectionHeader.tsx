import { Reveal } from './Reveal'

interface SectionHeaderProps {
  id: string
  eyebrow: string
  title: string
  subtitle?: string
  align?: 'split' | 'center'
}

export function SectionHeader({ id, eyebrow, title, subtitle, align = 'split' }: SectionHeaderProps) {
  return (
    <Reveal className={`section-header section-header--${align}`}>
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="section-title">
          {title}
        </h2>
      </div>
      {subtitle && (
        <p className="section-subtitle" dir="auto">
          {subtitle}
        </p>
      )}
    </Reveal>
  )
}
