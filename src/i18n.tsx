import { createContext, useCallback, useContext, useMemo, useState } from 'react'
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

/** The font and the reading direction hang on <html>. Set before React renders, so everything that measures itself sees the right layout. */
export function applyLang(lang: Lang) {
  document.documentElement.lang = lang
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
}

interface LangValue {
  lang: Lang
  copy: Copy
  /** 1 when text runs left to right, -1 when it runs right to left. */
  dir: 1 | -1
  setLang: (lang: Lang) => void
}

const LangContext = createContext<LangValue | null>(null)

export function LangProvider({ initialLang, children }: { initialLang: Lang; children: ReactNode }) {
  const [lang, setState] = useState(initialLang)

  const setLang = useCallback((next: Lang) => {
    applyLang(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Storage can be unavailable (private mode); the switch still works.
    }
    setState(next)
  }, [])

  const value = useMemo<LangValue>(
    () => ({ lang, copy: COPY[lang], dir: lang === 'ar' ? -1 : 1, setLang }),
    [lang, setLang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  const value = useContext(LangContext)
  if (!value) throw new Error('useLang must be used inside <LangProvider>')
  return value
}
