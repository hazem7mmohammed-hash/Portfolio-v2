import { RECENT_FRAMES } from '../../content/media'
import { useLang } from '../../i18n'
import { Depth } from '../depth/Depth'
import { SectionHeader } from '../ui/SectionHeader'
import { ClipRow } from '../video/ClipRow'

/** The newest work, as big as the screen allows and in full colour. Nothing in front of it. */
export function RecentFrames() {
  const { copy } = useLang()
  return (
    <Depth id="recent" labelledBy="recent-title">
      <div className="shell clip-stage">
        <SectionHeader id="recent-title" title={copy.recent.title} />
        <ClipRow videos={RECENT_FRAMES} />
      </div>
    </Depth>
  )
}
