import { useLang } from '../../i18n'

export function LangToggle() {
  const { copy, toggle } = useLang()
  return (
    <button type="button" className="lang-toggle" onClick={toggle} aria-label={copy.langToggleLabel}>
      {copy.langToggle}
    </button>
  )
}
