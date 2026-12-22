import { Reveal } from './Reveal'

/** A section opens with its title and nothing else. */
export function SectionHeader({ id, title }: { id: string; title: string }) {
  return (
    <Reveal className="section-header">
      <h2 id={id} className="section-title">
        {title}
      </h2>
    </Reveal>
  )
}
