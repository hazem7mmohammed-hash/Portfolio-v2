import { lazy, Suspense, useEffect, useState } from 'react'
import { Hero } from './components/Hero'
import { SiteBackdrop } from './components/SiteBackdrop'

const SiteSections = lazy(() =>
  import('./components/SiteSections').then((m) => ({ default: m.SiteSections })),
)

export function App() {
  const [mountRest, setMountRest] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.scrollY > 10 || Boolean(window.location.hash)
  })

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
      <main className="site-main">
        <Hero />
        {mountRest && (
          <Suspense fallback={null}>
            <SiteSections />
          </Suspense>
        )}
      </main>
    </>
  )
}
