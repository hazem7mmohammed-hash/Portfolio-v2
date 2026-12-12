import { Hero } from './components/Hero'
import { SiteSections } from './components/SiteSections'

export function App() {
  return (
    <>
      <div className="site-backdrop" aria-hidden="true">
        <div className="site-backdrop__glow" />
        <div className="site-backdrop__grid" />
        <div className="site-backdrop__grain" />
      </div>
      <main className="site-main">
        <Hero />
        <SiteSections />
      </main>
    </>
  )
}
