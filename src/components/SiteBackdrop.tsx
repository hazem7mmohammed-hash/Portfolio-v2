/**
 * Full-page blurred red-to-black atmospheric backdrop matching the Hero theme.
 */
export function SiteBackdrop() {
  return (
    <div className="site-backdrop" aria-hidden="true">
      <div className="site-backdrop__glow" />
      <div className="site-backdrop__vignette" />
      <div className="site-backdrop__grain" />
    </div>
  )
}
