import { lazy, Suspense } from 'react'
import { Hero } from './components/Hero'
import { SiteBackdrop } from './components/SiteBackdrop'

const SiteSections = lazy(() =>
  import('./components/SiteSections').then((m) => ({ default: m.SiteSections })),
)

export function App() {
  return (
    <>
      <SiteBackdrop />
      <main className="site-main">
        <Hero />
        <Suspense fallback={null}>
          <SiteSections />
        </Suspense>
      </main>
    </>
  )
}
