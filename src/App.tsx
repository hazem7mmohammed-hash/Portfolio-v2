import { Hero } from './components/Hero'
import { SiteBackdrop } from './components/SiteBackdrop'
import { SiteSections } from './components/SiteSections'

export function App() {
  return (
    <>
      <SiteBackdrop />
      <main className="site-main">
        <Hero />
        <SiteSections />
      </main>
    </>
  )
}
