/** A section opens with its title and nothing else. The star waits at the end of it. */
export function SectionHeader({ id, title }: { id: string; title: string }) {
  return (
    <div className="section-header">
      <h2 id={id} className="section-title">
        {title}
        <span className="perch" data-perch aria-hidden="true" />
      </h2>
    </div>
  )
}
