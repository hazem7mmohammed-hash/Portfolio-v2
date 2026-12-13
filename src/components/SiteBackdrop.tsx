import { useEffect, useRef } from 'react'

/**
 * Full-page blurred dark-red-to-black atmospheric backdrop that smoothly shifts
 * between dark red shades and black as the user scrolls across sections.
 */
export function SiteBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    let frame = 0
    const update = () => {
      frame = 0
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll))

      // Smooth waves alternating between dark red shades and black across sections
      const waveA = 0.5 + 0.5 * Math.sin(p * Math.PI * 5)
      const waveB = 0.5 + 0.5 * Math.sin(p * Math.PI * 5 - 1.9)
      const waveC = 0.5 + 0.5 * Math.cos(p * Math.PI * 4)

      root.style.setProperty('--bd-crimson', (0.28 + waveA * 0.72).toFixed(3))
      root.style.setProperty('--bd-ruby', (waveB * 0.95).toFixed(3))
      root.style.setProperty('--bd-dark', (0.2 + waveC * 0.65).toFixed(3))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div ref={rootRef} className="site-backdrop" aria-hidden="true">
      <div className="site-backdrop__glow site-backdrop__glow--crimson" />
      <div className="site-backdrop__glow site-backdrop__glow--ruby" />
      <div className="site-backdrop__glow site-backdrop__glow--black" />
      <div className="site-backdrop__vignette" />
      <div className="site-backdrop__grain" />
    </div>
  )
}
