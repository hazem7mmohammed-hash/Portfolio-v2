import { useEffect } from 'react'
import { useLang } from './i18n'
import { ScrollTrigger } from './lib/gsap'
import { Fog } from './components/fog/Fog'
import { Hero } from './components/hero/Hero'
import { LangToggle } from './components/ui/LangToggle'
import { ScrollBar } from './components/ui/ScrollBar'
import { VideoPlayer } from './components/video/VideoPlayer'
import { Showreel } from './components/sections/Showreel'
import { FullVideos } from './components/sections/FullVideos'
import { RecentFrames } from './components/sections/RecentFrames'
import { BeforeAfter } from './components/sections/BeforeAfter'
import { SoundDesign } from './components/sections/SoundDesign'
import { Certificates } from './components/sections/Certificates'
import { Process } from './components/sections/Process'
import { Philosophy } from './components/sections/Philosophy'
import { Contact } from './components/sections/Contact'

export function App() {
  const { lang } = useLang()

  // Text length changes with the language (and once web fonts land), which moves
  // every section below the hero. Re-measure the pinned scroll triggers then.
  useEffect(() => {
    let cancelled = false
    void document.fonts.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh()
    })
    return () => {
      cancelled = true
    }
  }, [lang])

  return (
    <>
      <Fog />
      <LangToggle />
      <ScrollBar />
      <VideoPlayer />
      {/* A new language is a new layout, mirrored: everything that measured itself starts over. */}
      <main key={lang} className="site">
        <Hero />
        <Showreel />
        <FullVideos />
        <RecentFrames />
        <BeforeAfter />
        <SoundDesign />
        <Certificates />
        <Process />
        <Philosophy />
        <Contact />
      </main>
    </>
  )
}
