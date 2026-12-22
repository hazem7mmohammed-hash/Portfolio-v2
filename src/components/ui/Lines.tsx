/** Text that runs on one line on a desktop and breaks between its parts on a phone. */
export function Lines({ parts }: { parts: string[] }) {
  return parts.map((part, index) => (
    <span className="line" key={part}>
      {part}
      {index < parts.length - 1 && ' '}
    </span>
  ))
}
