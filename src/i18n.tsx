import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { COPY } from './content/copy'
import type { Copy } from './content/copy'
import type { Lang } from './content/types'

const STORAGE_KEY = 'portfolio-lang'

export function readStoredLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

interface LangValue {
  lang: Lang
  copy: Copy
  toggle: () => void
}

const LangContext = createContext<LangValue | null>(null)

export function LangProvider({ initialLang, children }: { initialLang: Lang; children: ReactNode }) {
  const [lang, setLang] = useState(initialLang)

  // Sync with systems outside React: the <html lang> attribute (drives the
  // Arabic font tokens in CSS) and the persisted preference.
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Storage can be unavailable (private mode); the toggle still works.
    }
  }, [lang])

  const value = useMemo<LangValue>(
    () => ({
      lang,
      copy: COPY[lang],
      toggle: () => setLang((current) => (current === 'en' ? 'ar' : 'en')),
    }),
    [lang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const value = useContext(LangContext)
  if (!value) throw new Error('useLang must be used inside <LangProvider>')
  return value
}
