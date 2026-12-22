import { asset } from './types'
import type { Localized } from './types'

export interface VideoItem {
  id: string
  title: Localized
  duration: string
  year: string
  /** Google Drive file id. The file must be shared as "anyone with the link". */
  driveId: string
  poster: string
  /** Width over height of the footage, when it is not 9:16. */
  aspect?: number
}

/** Part of the frame, in percent of its width and height. */
export interface Region {
  x: number
  y: number
  w: number
  h: number
}

/** A video that shows the raw footage and the finished cut at the same time, and where each of them sits in the frame. */
export interface Comparison extends VideoItem {
  before: Region
  after: Region
}

/**
 * Drive's embeddable player, told to start by itself. The raw download URL
 * cannot be used as a <video> source: Drive rejects cross-site requests for it (403).
 */
export const drivePlayerUrl = (id: string, autoplay = true) =>
  `https://drive.google.com/file/d/${id}/preview${autoplay ? '?autoplay=1' : ''}`

type Entry = [id: string, en: string, ar: string, duration: string, driveId: string]

const build = (folder: string, entries: Entry[]): VideoItem[] =>
  entries.map(([id, en, ar, duration, driveId]) => ({
    id,
    title: { en, ar },
    duration,
    year: '2026',
    driveId,
    poster: asset(`posters/${folder}/${id}.webp`),
  }))

export const SHOWREELS = build('showreel', [
  ['showreel', 'Main Showreel', 'الشوريل الرئيسي', '1:06', '12LeEeFZnSTHZ3gnh7wnsDgafuhYtg4Je'],
  ['showreel-f', 'Showreel Cut II', 'شوريل 2', '0:33', '16yuduU_u3Ju-x5Sut1SNMn8AQR-rl-Z4'],
  ['showreel-1', 'Showreel Cut III', 'شوريل 3', '0:34', '1MohhMovdH3lzsQg2mu514_yLObR46H-B'],
  ['ramadan-recap-v2', 'Ramadan Recap', 'ملخص رمضان', '0:44', '1KxoS6Rc_eOgde4SSDTJ1GDH4XDHD6I11'],
  ['why-should-you-hire-me', 'Why Hire Me', 'لماذا توظفني؟', '0:19', '1qnt_zqRpYdNOYXcDqBaKVObWaMmalVzX'],
  ['show', 'Showreel Cut IV', 'شوريل 4', '0:51', '174sd12k_L1h-k2pL5_Reo4ou8gb-z4AO'],
])

export const FULL_VIDEOS = build('full', [
  ['video-1', 'Full Edit 01', 'فيديو كامل 1', '0:40', '14Y-Je2gG3KuonBdxIrRYzXAcpbNvgl6m'],
  ['video-2', 'Full Edit 02', 'فيديو كامل 2', '0:44', '1PdYtzj46804fAD-7ljVQ54od3WJ3OScr'],
  ['video-5', 'Full Edit 03', 'فيديو كامل 3', '1:02', '10K6Uwwv1FSRfS1DvLFvVRs5rnOszHgVH'],
  ['video-6', 'Full Edit 04', 'فيديو كامل 4', '0:56', '1_kzU8qEec2JO6eo0rit8dbJk-AGx3Sgu'],
  ['fonts-reel', 'Typography & Fonts', 'الخطوط والتايبوجرافي', '0:28', '1KjYFlcf-v878SyQR8r9XU6_SsSbgrRbD'],
  ['editor-mind', 'Inside the Editor’s Mind', 'داخل عقل المونتير', '1:10', '1FRb5LFRMqDCXoCTvVDgaVSIQ_x8ZoGlR'],
  ['your-actions', 'Your Actions', 'أفعالك', '0:41', '1aiTFDWIN_0qbLHlmY9J9buJnomQ57sL7'],
  ['most-people', 'Most People', 'أكثر الناس', '0:26', '17-_p5ryoyXx5dQz1CyEdXc3fzJ9Moj12'],
  ['arrogance-sfx', 'Arrogance (SFX Edit)', 'الكبر (تصميم صوت)', '0:27', '1-6XPUP0C60xPCLFXEvgSPiU5plp_8BrI'],
  ['cut-00', 'Cut 00', 'مونتاج 00', '0:22', '1fSvMMaUQeXTMyx-jhZ2nUm4io2mnzco6'],
  ['cut-05', 'Cut 05', 'مونتاج 05', '0:36', '12vhD3sQhvLDFakLesAqR1spQEc22sMRo'],
  ['bb-edit', 'BB Edit', 'مونتاج BB', '0:27', '12iiMKhhSG_fTLLX4_cd5JRdqFjI5jt5z'],
  ['before-edit', 'Before & After Cut', 'قبل المونتاج وبعده', '0:40', '1LXRG8DonaJsfq9xEs2-C1UR8cb7G12rH'],
  ['beforee-edit', 'Before Cut II', 'قبل المونتاج 2', '0:22', '12jfRZ9tN7CoGEHeFPZF69S9ray2oqDoi'],
  ['chess-restaurants', 'Chess & Restaurants', 'شطرنج ومطاعم', '0:37', '1VAVLX9ELgwCqKwisObhfwkRzxBbpsoQ-'],
])

const COMPARISONS: Record<string, Pick<Comparison, 'aspect' | 'before' | 'after'>> = {
  'ba-1': { before: { x: 6.8, y: 16.6, w: 41.9, h: 41.2 }, after: { x: 48.9, y: 16.6, w: 41.9, h: 41.2 } },
  'ba-2': { aspect: 480 / 684, before: { x: 4.4, y: 19.3, w: 34.2, h: 53.6 }, after: { x: 38.6, y: 12, w: 52, h: 65 } },
  'ba-3': { before: { x: 22.6, y: 51.6, w: 53.4, h: 17.1 }, after: { x: 8.8, y: 17.2, w: 81.4, h: 26 } },
}

export const BEFORE_AFTER: Comparison[] = build('before-after', [
  ['ba-1', 'Before & After 01', 'قبل وبعد 1', '1:01', '1fIS4EfJKww8rZdupAKM3DYRW6P2ZPUwn'],
  ['ba-2', 'Before & After 02', 'قبل وبعد 2', '0:17', '174bdeLcaA0xSBAAeWtA539iaMEzTr_8d'],
  ['ba-3', 'Before & After 03', 'قبل وبعد 3', '0:34', '1xdoN1w8oIfJuVYCJeodG0sAGgQDpDs8W'],
]).map((video) => ({ ...video, ...COMPARISONS[video.id] }))

export const SFX_EDITS = build('sfx', [
  ['asfx', 'SFX Study 01', 'مؤثرات صوتية 1', '0:06', '1LFL9UaGxaYbTQk-I1ovF34daXdKnJ5fL'],
  ['sfx', 'SFX Study 02', 'مؤثرات صوتية 2', '0:17', '1RqN6cGY2x1W78xZVxBJ-MU_wNkeQVJt-'],
  ['timeline', 'Timeline Build', 'بناء التايم لاين', '0:09', '1daZAhIGOtb15CRykcdYHg79-6xR_mcwq'],
])

export const RECENT_FRAMES = build('recent-frames', [
  ['frame-1', 'Frame 01', 'لقطات 1', '0:26', '1q3lLIHngk09YTAnmaYMtrw6qGiqIQZzS'],
  ['frame-2', 'Frame 02', 'لقطات 2', '0:26', '1nr-Moybd8Azz5PaWfCOXOnbnWN-WeIni'],
  ['frame-3', 'Frame 03', 'لقطات 3', '0:27', '1o_l1mnNgtl_spXAtRTSy70_I3q_xBG9G'],
])

const SETS: VideoItem[][] = [SHOWREELS, FULL_VIDEOS, RECENT_FRAMES, BEFORE_AFTER, SFX_EDITS]

/** The videos shown together with this one, in page order: what "next" steps through in the player. */
export const setOf = (video: VideoItem) => SETS.find((set) => set.includes(video)) ?? [video]
