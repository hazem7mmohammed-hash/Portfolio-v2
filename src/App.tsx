import { useEffect } from 'react'
import { useLang } from './i18n'
import { measureDepth } from './lib/depth'
import { Fog } from './components/fog/Fog'
import { Hero } from './components/hero/Hero'
import { Mascot } from './components/mascot/Mascot'
import { LangToggle } from './components/ui/LangToggle'
import { ScrollBar } from './components/ui/ScrollBar'
import { VideoPlayer } from './components/video/VideoPlayer'
import { ColorGrading } from './components/sections/ColorGrading'
import { Showreel } from './components/sections/Showreel'
import { FullVideos } from './components/sections/FullVideos'
import { RecentFrames } from './components/sections/RecentFrames'
import { Sketches } from './components/sections/Sketches'
import { SoundDesign } from './components/sections/SoundDesign'
import { Certificates } from './components/sections/Certificates'
import { Process } from './components/sections/Process'
import { Philosophy } from './components/sections/Philosophy'
import { Contact } from './components/sections/Contact'

export function App() {
  const { lang } = useLang()

  // Text length changes with the language (and once web fonts land), which moves
  // everything that measured itself. Lay the rooms out again then.
  useEffect(() => {
    let cancelled = false
    void document.fonts.ready.then(() => {
      if (!cancelled) measureDepth()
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
      <Mascot />
      <VideoPlayer />
      {/* A new language is a new layout, mirrored: everything that measured itself starts over. */}
      <main key={lang} className="site">
        <Hero />
        <ColorGrading />
        <Showreel />
        <FullVideos />
        <RecentFrames />
        <Sketches />
        <SoundDesign />
        <Certificates />
        <Process />
        <Philosophy />
        <Contact />
      </main>
    </>
  )
}
