import { lazy, Suspense, useEffect, useState } from 'react'
import { Hero } from './components/Hero'
import { SiteBackdrop } from './components/SiteBackdrop'
import type { Lang } from './siteContent'

const SiteSections = lazy(() =>
  import('./components/SiteSections').then((m) => ({ default: m.SiteSections })),
)

export function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('portfolio-lang') === 'ar' ? 'ar' : 'en'
    } catch {
      return 'en'
    }
  })

  const toggleLang = () => {
    setLang((curr) => {
      const next: Lang = curr === 'en' ? 'ar' : 'en'
      try {
        localStorage.setItem('portfolio-lang', next)
      } catch {
        // ignore storage errors
      }
      return next
    })
  }

  const [mountRest, setMountRest] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.scrollY > 10 || Boolean(window.location.hash)
  })

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    if (mountRest) return

    let done = false
    const activate = () => {
      if (done) return
      done = true
      setMountRest(true)
      cleanup()
    }

    const onScroll = () => {
      if (window.scrollY > 4) activate()
    }

    const timer =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(activate, { timeout: 1500 })
        : window.setTimeout(activate, 1200)
    const cleanup = () => {
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(timer)
      else window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', activate)
      window.removeEventListener('touchmove', activate)
      window.removeEventListener('keydown', activate)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('wheel', activate, { passive: true, once: true })
    window.addEventListener('touchmove', activate, { passive: true, once: true })
    window.addEventListener('keydown', activate, { passive: true, once: true })
    return cleanup
  }, [mountRest])

  return (
    <>
      <SiteBackdrop />
      <button
        type="button"
        className="floating-lang"
        onClick={toggleLang}
        aria-label={lang === 'en' ? 'Switch language to Arabic' : 'التبديل إلى الإنجليزية'}
      >
        {lang === 'en' ? 'العربية' : 'EN'}
      </button>
      <main className="site-main">
        <Hero lang={lang} />
        {mountRest && (
          <Suspense fallback={null}>
            <SiteSections lang={lang} />
          </Suspense>
        )}
      </main>
    </>
  )
}
