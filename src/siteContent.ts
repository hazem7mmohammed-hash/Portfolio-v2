export type Lang = 'en' | 'ar'
export type LocalizedString = Record<Lang, string>
export type ProjectCategory = 'commercials' | 'music' | 'social' | 'docs'

export interface Project {
  id: string
  title: LocalizedString
  category: ProjectCategory
  description: LocalizedString
  tools: string[]
  duration: string
  year: string
  src: string
  poster?: string
}

export interface FrameItem {
  id: string
  title: LocalizedString
  duration: string
  year: string
  src: string
}

export const asset = (path: string) => import.meta.env.BASE_URL + path
export const translate = (value: LocalizedString, lang: Lang) => value[lang]

export const PROFILE = {
  name: 'Hazem Mohamed',
  role: { en: 'Video Editor', ar: 'مونتير فيديو' } satisfies LocalizedString,
  email: 'hazem7mmohammed@gmail.com',
  location: { en: 'Cairo, Egypt', ar: 'القاهرة، مصر' } satisfies LocalizedString,
  socials: {
    instagram: 'https://instagram.com/hazem_mmohammedd',
    linkedin: 'https://linkedin.com/in/hazem-mohamed-3193542b3',
    whatsapp: 'https://wa.me/201123368374',
  },
}

export const PROJECTS: Project[] = [
  {
    id: 'summer-campaign',
    title: { en: 'Summer Campaign 25', ar: 'حملة الصيف 25' },
    category: 'commercials',
    description: {
      en: 'A high-energy product campaign — rhythmic cuts, punchy color and kinetic titles built to stop the scroll.',
      ar: 'حملة منتج عالية الطاقة — مونتاج إيقاعي وألوان قوية وعناوين حركية صُممت لتوقّف المتصفح.',
    },
    tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve'],
    duration: '0:30',
    year: '2025',
    src: asset('videos/project-1.mp4'),
  },
  {
    id: 'neon-nights',
    title: { en: 'Neon Nights', ar: 'ليالي النيون' },
    category: 'music',
    description: {
      en: 'Music video cut to the beat — contrast-driven color, speed ramps and a storyboard that breathes with the song.',
      ar: 'فيديو موسيقي على الإيقاع — ألوان عالية التباين ومنحنيات سرعة وقصة تتنفس مع الأغنية.',
    },
    tools: ['Premiere Pro', 'After Effects', 'Color Grading'],
    duration: '3:12',
    year: '2025',
    src: asset('videos/project-2.mp4'),
  },
  {
    id: 'daily-grind',
    title: { en: 'Daily Grind', ar: 'روتين اليوم' },
    category: 'social',
    description: {
      en: 'A vertical short-form series — tight pacing, clean captions and hook-first structure for the feed.',
      ar: 'سلسلة محتوى قصير بالوضع الرأسي — إيقاع محكم وعناوين نظيفة وبنية تبدأ بـ«الخطاف» للسوشيال ميديا.',
    },
    tools: ['Premiere Pro', 'CapCut', 'Motion Graphics'],
    duration: '0:45',
    year: '2024',
    src: asset('videos/project-3.mp4'),
  },
  {
    id: 'voices-of-the-city',
    title: { en: 'Voices of the City', ar: 'أصوات المدينة' },
    category: 'docs',
    description: {
      en: 'A short documentary — patient pacing, layered sound and a grade that lets the city speak for itself.',
      ar: 'فيلم وثائقي قصير — إيقاع هادئ وصوت متعدد الطبقات وتلوين يترك المدينة تتحدث عن نفسها.',
    },
    tools: ['Premiere Pro', 'DaVinci Resolve', 'Sound Design'],
    duration: '8:20',
    year: '2024',
    src: asset('videos/project-4.mp4'),
  },
  {
    id: 'launch-day',
    title: { en: 'Launch Day', ar: 'يوم الإطلاق' },
    category: 'commercials',
    description: {
      en: 'Product launch film — premium feel, cinematic transitions and a final edit that lands the promise.',
      ar: 'فيلم إطلاق منتج — طابع فاخر وانتقالات سينمائية ومونتاج نهائي يثبّت الوعد.',
    },
    tools: ['Premiere Pro', 'After Effects'],
    duration: '1:00',
    year: '2023',
    src: asset('videos/project-5.mp4'),
  },
  {
    id: 'behind-the-lens',
    title: { en: 'Behind the Lens', ar: 'خلف العدسة' },
    category: 'social',
    description: {
      en: 'Creator series — documentary-style handheld feel, interview driven, finished for multi-platform delivery.',
      ar: 'سلسلة صنّاع محتوى — إحساس وثائقي بالكاميرا اليدوية، تعتمد على اللقاءات، وتُجهّز لعدة منصات.',
    },
    tools: ['Premiere Pro', 'Color Grading', 'Audio Cleanup'],
    duration: '1:30',
    year: '2023',
    src: asset('videos/project-6.mp4'),
  },
]

export const SHOWREELS: FrameItem[] = [
  {
    id: 'showreel-main',
    title: { en: 'Main Showreel', ar: 'الشوريل الرئيسي' },
    duration: '1:06',
    year: '2026',
    src: asset('videos/showreel/showreel.mp4'),
  },
  {
    id: 'showreel-f',
    title: { en: 'Showreel Cut II', ar: 'شوريل — نسخة 2' },
    duration: '0:33',
    year: '2026',
    src: asset('videos/showreel/showreel-f.mp4'),
  },
  {
    id: 'showreel-1',
    title: { en: 'Showreel Cut III', ar: 'شوريل — نسخة 3' },
    duration: '0:34',
    year: '2026',
    src: asset('videos/showreel/showreel-1.mp4'),
  },
  {
    id: 'ramadan-recap',
    title: { en: 'Ramadan Recap', ar: 'ملخص رمضان' },
    duration: '0:44',
    year: '2026',
    src: asset('videos/showreel/ramadan-recap-v2.mp4'),
  },
  {
    id: 'why-hire-me',
    title: { en: 'Why Hire Me', ar: 'لماذا توظفني' },
    duration: '0:19',
    year: '2026',
    src: asset('videos/showreel/why-should-you-hire-me.mp4'),
  },
  {
    id: 'showreel-show',
    title: { en: 'Showreel Cut IV', ar: 'شوريل — نسخة 4' },
    duration: '0:51',
    year: '2026',
    src: asset('videos/showreel/show.mp4'),
  },
]

export const SHOWREEL_SRC = SHOWREELS[0].src

export const FULL_VIDEOS: FrameItem[] = [
  {
    id: 'full-video-1',
    title: { en: 'Full Edit 01', ar: 'فيديو كامل 01' },
    duration: '0:40',
    year: '2026',
    src: asset('videos/full/video-1.mp4'),
  },
  {
    id: 'full-video-2',
    title: { en: 'Full Edit 02', ar: 'فيديو كامل 02' },
    duration: '0:44',
    year: '2026',
    src: asset('videos/full/video-2.mp4'),
  },
  {
    id: 'full-video-5',
    title: { en: 'Full Edit 03', ar: 'فيديو كامل 03' },
    duration: '1:02',
    year: '2026',
    src: asset('videos/full/video-5.mp4'),
  },
  {
    id: 'full-video-6',
    title: { en: 'Full Edit 04', ar: 'فيديو كامل 04' },
    duration: '0:56',
    year: '2026',
    src: asset('videos/full/video-6.mp4'),
  },
  {
    id: 'full-fonts',
    title: { en: 'Typography & Fonts', ar: 'فونتات وتايبوجرافي' },
    duration: '0:28',
    year: '2026',
    src: asset('videos/full/fonts-reel.mp4'),
  },
  {
    id: 'full-editor-mind',
    title: { en: 'Inside the Editor’s Mind', ar: 'دماغ المونتير' },
    duration: '1:10',
    year: '2026',
    src: asset('videos/full/editor-mind.mp4'),
  },
  {
    id: 'full-your-actions',
    title: { en: 'Your Actions', ar: 'أفعالك' },
    duration: '0:41',
    year: '2026',
    src: asset('videos/full/your-actions.mp4'),
  },
  {
    id: 'full-most-people',
    title: { en: 'Most People', ar: 'أكثر الناس' },
    duration: '0:26',
    year: '2026',
    src: asset('videos/full/most-people.mp4'),
  },
  {
    id: 'full-arrogance-sfx',
    title: { en: 'Arrogance (SFX Edit)', ar: 'الكبر — مؤثرات صوتية' },
    duration: '0:27',
    year: '2026',
    src: asset('videos/full/arrogance-sfx.mp4'),
  },
  {
    id: 'full-cut-00',
    title: { en: 'Cut 00', ar: 'مونتاج 00' },
    duration: '0:22',
    year: '2026',
    src: asset('videos/full/cut-00.mp4'),
  },
  {
    id: 'full-cut-05',
    title: { en: 'Cut 05', ar: 'مونتاج 05' },
    duration: '0:36',
    year: '2026',
    src: asset('videos/full/cut-05.mp4'),
  },
  {
    id: 'full-bb-edit',
    title: { en: 'BB Edit', ar: 'مونتاج BB' },
    duration: '0:27',
    year: '2026',
    src: asset('videos/full/bb-edit.mp4'),
  },
  {
    id: 'full-before-edit',
    title: { en: 'Before & After Cut', ar: 'مونتاج قبل وبعد' },
    duration: '0:40',
    year: '2026',
    src: asset('videos/full/before-edit.mp4'),
  },
  {
    id: 'full-beforee-edit',
    title: { en: 'Before Cut II', ar: 'مونتاج قبل — نسخة 2' },
    duration: '0:22',
    year: '2026',
    src: asset('videos/full/beforee-edit.mp4'),
  },
  {
    id: 'full-chess-restaurants',
    title: { en: 'Chess & Restaurants', ar: 'مطاعم شطرنج' },
    duration: '0:37',
    year: '2026',
    src: asset('videos/full/chess-restaurants.mp4'),
  },
]

export const FRAMES: FrameItem[] = [
  {
    id: 'frame-1',
    title: { en: 'Frame 01', ar: 'إطار 01' },
    duration: '0:26',
    year: '2026',
    src: asset('videos/recent-frames/frame-1.mp4'),
  },
  {
    id: 'frame-2',
    title: { en: 'Frame 02', ar: 'إطار 02' },
    duration: '0:26',
    year: '2026',
    src: asset('videos/recent-frames/frame-2.mp4'),
  },
  {
    id: 'frame-3',
    title: { en: 'Frame 03', ar: 'إطار 03' },
    duration: '0:27',
    year: '2026',
    src: asset('videos/recent-frames/frame-3.mp4'),
  },
]

export const BEFORE_AFTERS: FrameItem[] = [
  {
    id: 'ba-1',
    title: { en: 'B&A 01', ar: 'قبل وبعد 01' },
    duration: '1:01',
    year: '2026',
    src: asset('videos/before-after.mp4'),
  },
  {
    id: 'ba-2',
    title: { en: 'B&A 02', ar: 'قبل وبعد 02' },
    duration: '0:34',
    year: '2026',
    src: asset('videos/before-after-2.mp4'),
  },
  {
    id: 'ba-3',
    title: { en: 'B&A 03', ar: 'قبل وبعد 03' },
    duration: '0:17',
    year: '2026',
    src: asset('videos/before-after-3.mp4'),
  },
]

export const SFX_CLIPS: FrameItem[] = [
  {
    id: 'sfx-1',
    title: { en: 'SFX — Zubair', ar: 'مؤثرات — الزبير' },
    duration: '0:17',
    year: '2026',
    src: asset('videos/sfx.mp4'),
  },
  {
    id: 'sfx-2',
    title: { en: 'SFX — Map Tutorial', ar: 'مؤثرات — درس الخريطة' },
    duration: '0:07',
    year: '2026',
    src: asset('videos/sfx-2.mp4'),
  },
]

export const SKILL_GROUPS = [
  {
    id: 'editing',
    label: { en: 'Editing', ar: 'المونتاج' } satisfies LocalizedString,
    items: [{ name: 'Adobe Premiere Pro' }, { name: 'After Effects' }, { name: 'CapCut' }],
  },
  {
    id: 'creative',
    label: { en: 'Creative', ar: 'العميل والإبداع' } satisfies LocalizedString,
    items: [
      { name: 'Content & Client Analysis' },
      { name: 'Creative Ideation' },
      { name: 'Cross-Team Collaboration' },
    ],
  },
]

export const FREELANCE_EXPERIENCE = {
  id: 'freelance',
  role: { en: 'Freelance Video Editor', ar: 'مونتير فيديو مستقل' } satisfies LocalizedString,
  org: { en: 'Self-employed', ar: 'عمل حر' } satisfies LocalizedString,
  period: { en: '3+ years', ar: 'أكثر من 3 سنوات' } satisfies LocalizedString,
  location: { en: 'Cairo, Egypt', ar: 'القاهرة، مصر' } satisfies LocalizedString,
  points: [
    {
      en: 'Edit short-form and long-form content for social media and digital platforms — footage selection, arrangement, pacing and timing.',
      ar: 'مونتاج المحتوى القصير والطويل لمواقع التواصل والمنصات الرقمية — اختيار اللقطات، ترتيبها، الإيقاع والتوقيت.',
    },
    {
      en: 'Design motion graphics and animated elements in After Effects that carry each video’s message and visual identity.',
      ar: 'تصميم موشن جرافيك وعناصر متحركة في أفتر إفكتس تدعم رسالة الفيديو وهويته البصرية.',
    },
    {
      en: 'Analyze client needs and existing content before editing; contribute ideas and visual directions to creators and social teams.',
      ar: 'تحليل احتياجات العميل والمحتوى الحالي قبل المونتاج؛ وتقديم أفكار واتجاهات بصرية لصنّاع المحتوى وفِرق السوشيال ميديا.',
    },
    {
      en: 'Work AI-first across learning, research and troubleshooting — including independently building a complete After Effects plugin via AI-assisted development.',
      ar: 'أعمل بأسلوب يعتمد الذكاء الاصطناعي في التعلم والبحث وحل المشكلات — بما في ذلك بناء إضافة أفتر إفكتس كاملة ذاتيًا من خلال تطوير بمساعدة الذكاء الاصطناعي.',
    },
  ] satisfies LocalizedString[],
}

export const EDUCATION = {
  id: 'education',
  role: {
    en: 'Information Systems — Fourth Year (in progress)',
    ar: 'نظم المعلومات — الفرقة الرابعة (جاري)',
  } satisfies LocalizedString,
  org: {
    en: 'Al Jazeera Higher Institute for Information Systems',
    ar: 'معهد الجزيرة العالي لنظم المعلومات',
  } satisfies LocalizedString,
  period: { en: 'In progress', ar: 'جاري' } satisfies LocalizedString,
  location: { en: 'Mokattam, Cairo, Egypt', ar: 'المقطم، القاهرة، مصر' } satisfies LocalizedString,
  points: [
    {
      en: 'Self-taught editor — skills built through real freelance work, practical experimentation and continuous research rather than formal courses.',
      ar: 'مونتير علّم نفسه — مهارات بُنيت عبر العمل الحر الحقيقي والتجربة العملية والبحث المستمر وليس عبر دورات رسمية.',
    },
    {
      en: 'Studies adjacent fields — content strategy, marketing, sales, graphic design and automation — to make sharper creative decisions.',
      ar: 'أدرس مجالات قريبة — استراتيجية المحتوى، التسويق، المبيعات، التصميم وأتمتة العمل — لاتخاذ قرارات إبداعية أدق.',
    },
  ] satisfies LocalizedString[],
}

export const PROCESS = [
  {
    id: 'discovery',
    number: '01',
    title: { en: 'Discovery', ar: 'الاكتشاف' } satisfies LocalizedString,
    body: {
      en: 'Understanding the client’s goals, audience, content, and requirements.',
      ar: 'فهم أهداف العميل وجمهوره ومحتواه ومتطلباته.',
    } satisfies LocalizedString,
  },
  {
    id: 'planning',
    number: '02',
    title: { en: 'Planning', ar: 'التخطيط' } satisfies LocalizedString,
    body: {
      en: 'Analyzing the footage and defining the editing direction, structure, and visual approach.',
      ar: 'تحليل اللقطات وتحديد اتجاه المونتاج والبنية والأسلوب البصري.',
    } satisfies LocalizedString,
  },
  {
    id: 'editing',
    number: '03',
    title: { en: 'Editing', ar: 'المونتاج' } satisfies LocalizedString,
    body: {
      en: 'Building the edit, arranging footage, creating pacing, and developing motion graphics.',
      ar: 'بناء المونتاج وترتيب اللقطات وإيجاد الإيقاع وتطوير الموشن جرافيك.',
    } satisfies LocalizedString,
  },
  {
    id: 'refinement',
    number: '04',
    title: { en: 'Refinement', ar: 'التحسين' } satisfies LocalizedString,
    body: {
      en: 'Refining timing, transitions, sound design, visual consistency, and final details.',
      ar: 'تحسين التوقيت والانتقالات والمؤثرات الصوتية والاتساق البصري والتفاصيل النهائية.',
    } satisfies LocalizedString,
  },
  {
    id: 'delivery',
    number: '05',
    title: { en: 'Delivery', ar: 'التسليم' } satisfies LocalizedString,
    body: {
      en: 'Reviewing, optimizing, exporting, and delivering the final project.',
      ar: 'المراجعة والتحسين والتصدير وتسليم المشروع النهائي.',
    } satisfies LocalizedString,
  },
]

export const COPY = {
  en: {
    projectsEyebrow: '02 — Selected Projects',
    projectsTitle: 'Selected Projects',
    viewAll: 'View All Projects',
    viewLess: 'Show Featured',
    openProject: 'Open project',
    watchProject: 'Watch project',
    missingMedia: 'Intentional placeholder — verified media not present',
    requiredFile: 'Required file',
    projectUnverified: 'Project media unverified',
    year: 'Year',
    duration: 'Duration',
    tools: 'Tools',
    close: 'Close',
    categoryCommercials: 'Commercials',
    categoryMusic: 'Music videos',
    categorySocial: 'Social',
    categoryDocs: 'Documentary',
    projectDescription: 'Project',
    showreelEyebrow: '03 — Showreel',
    showreelTitle: 'My work, in one cut',
    showreelSubtitle: 'A minute of my favorite edits — cut, colored and finished by me.',
    showreelLabel: 'Showreel',
    showreelPlay: 'Play showreel',
    showreelMissingSource: 'public/videos/showreel.mp4',
    fullVideosEyebrow: '03B — Full Videos',
    fullVideosTitle: 'Full Videos',
    fullVideosSubtitle: 'Complete edits in full vertical format — click any card to focus or watch with sound.',
    fullVideosLabel: 'Full Video',
    fullVideosPrev: 'Previous video',
    fullVideosNext: 'Next video',
    recentEyebrow: '04 — Recent Frames',
    recentTitle: 'Fresh cuts, straight off the timeline',
    recentSubtitle: 'Latest frames from recent edits — hover to play.',
    frameNumber: 'Frame',
    recentTag: 'Recent frame',
    beforeEyebrow: '05 — Before & After',
    beforeTitle: 'See the transformation',
    beforeSubtitle: 'Actual before & after clips from my existing repository. The source does not add a separate transformation claim.',
    beforeTag: 'Before & After',
    beforeDescription: 'Before & After clip supplied in the verified repository media.',
    sfxEyebrow: '06 — Sound Design / SFX',
    sfxTitle: 'Sound design, cut to the frame',
    sfxSubtitle: 'Cut-to-picture sound effects from recent edits. Audio plays only after you interact.',
    sfxTag: 'SFX',
    sfxDescription: 'Frame-synchronized sound effects from recent editing work.',
    soundDesign: 'Sound Design',
    educationEyebrow: '07 — Education & Skills',
    educationTitle: 'Education & Skills',
    educationSubtitle: 'Verified background and compact tools.',
    education: 'Education',
    selfTaught: 'Self-taught video editing background.',
    selfTaughtBody: 'Continuous practical learning and research.',
    skills: 'Skills',
    editing: 'Editing',
    creative: 'Creative',
    processEyebrow: '08 — Work Process',
    processTitle: 'Work Process',
    processSubtitle: 'A clear path from first conversation to final delivery.',
    philosophyEyebrow: '09 — Creative Philosophy',
    philosophyTitle: 'Creative Philosophy',
    philosophyBody:
      'I don’t just cut footage. I start by understanding what the client needs, analyze what is already there, contribute creative ideas, and bring an AI-assisted, multidisciplinary approach across learning, research, production support, editing, and delivery.',
    philosophySmall: 'The goal is not simply a video. It is clearer communication that serves the audience.',
    signature: PROFILE.name,
    experienceEyebrow: '10 — Experience',
    experienceTitle: 'Experience',
    experienceSubtitle: 'Verified work + education.',
    contactEyebrow: '11 — Contact & Footer',
    contactTitle: "LET'S WORK TOGETHER",
    contactSubtitle:
      'Available for freelance. Tell me about your project — short-form, long-form, motion graphics, sound design, or content creative direction.',
    availability: 'Available for freelance',
    email: 'Email',
    whatsapp: 'WhatsApp',
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    otherLinks: 'Other verified social links',
    needsVerification: 'Needs verified URL',
    viewCv: 'View CV',
    workstation: 'CSS workstation',
    copyright: 'All rights reserved.',
    designedBuilt: 'Designed & built with React',
    backToTop: 'Back to top',
    language: 'العربية',
  },
  ar: {
    projectsEyebrow: '02 — مشاريع مختارة',
    projectsTitle: 'مشاريع مختارة',
    viewAll: 'كل المشاريع',
    viewLess: 'المميزة فقط',
    openProject: 'فتح المشروع',
    watchProject: 'شاهد المشروع',
    missingMedia: 'عنصر نائب مقصود — لا توجد وسائط موثّقة',
    requiredFile: 'الملف المطلوب',
    projectUnverified: 'وسائط المشروع غير متحقق منها',
    year: 'السنة',
    duration: 'المدة',
    tools: 'الأدوات',
    close: 'إغلاق',
    categoryCommercials: 'إعلانات',
    categoryMusic: 'فيديوهات موسيقية',
    categorySocial: 'سوشيال ميديا',
    categoryDocs: 'أفلام وثائقية',
    projectDescription: 'المشروع',
    showreelEyebrow: '03 — الشوريل',
    showreelTitle: 'أعمالي في مقطع واحد',
    showreelSubtitle: 'دقيقة من أفضل مقاطعي — قص وتلوين وتجهيز نهائي مني.',
    showreelLabel: 'الشوريل',
    showreelPlay: 'تشغيل الشوريل',
    showreelMissingSource: 'public/videos/showreel.mp4',
    fullVideosEyebrow: '03B — فيديوهات كاملة',
    fullVideosTitle: 'فيديوهات كاملة',
    fullVideosSubtitle: 'مونتاجات كاملة بالوضع الرأسي — اضغط على أي فيديو للتركيز أو المشاهدة بالصوت.',
    fullVideosLabel: 'فيديو كامل',
    fullVideosPrev: 'الفيديو السابق',
    fullVideosNext: 'الفيديو التالي',
    recentEyebrow: '04 — لقطات حديثة',
    recentTitle: 'لقطات جديدة من شريط الزمن',
    recentSubtitle: 'أحدث اللقطات من مونتاجات حديثة — مرّر لمشاهدتها.',
    frameNumber: 'إطار',
    recentTag: 'لقطة حديثة',
    beforeEyebrow: '05 — قبل وبعد',
    beforeTitle: 'شاهد التحوّل',
    beforeSubtitle: 'مقاطع «قبل وبعد» فعلية من المستودع. المصدر لا يضيف ادعاءً منفصلًا عن التحول.',
    beforeTag: 'قبل وبعد',
    beforeDescription: 'مقطع «قبل وبعد» من الوسائط الموثّقة في المستودع.',
    sfxEyebrow: '06 — تصميم صوت / مؤثرات',
    sfxTitle: 'مؤثرات صوتية على الصورة',
    sfxSubtitle: 'مؤثرات صوتية مركّبة على اللقطات. لا يعمل الصوت إلا بعد تفاعلك.',
    sfxTag: 'مؤثرات',
    sfxDescription: 'مؤثرات صوتية على الصورة من أعمال مونتاج حديثة.',
    soundDesign: 'تصميم الصوت',
    educationEyebrow: '07 — التعليم والمهارات',
    educationTitle: 'التعليم والمهارات',
    educationSubtitle: 'خلفية موثّقة وأدوات مدمجة.',
    education: 'التعليم',
    selfTaught: 'مونتير علّم نفسه.',
    selfTaughtBody: 'تعلم عملي مستمر وبحث.',
    skills: 'المهارات',
    editing: 'المونتاج',
    creative: 'الإبداع',
    processEyebrow: '08 — مسار العمل',
    processTitle: 'مسار العمل',
    processSubtitle: 'مسار واضح من أول محادثة حتى التسليم.',
    philosophyEyebrow: '09 — الفلسفة الإبداعية',
    philosophyTitle: 'الفلسفة الإبداعية',
    philosophyBody:
      'لا أكتفي بقص اللقطات. أبدأ بفهم احتياجات العميل، وتحليل ما هو موجود، وتقديم أفكار إبداعية، واستخدام أسلوب متعدد التخصصات بمساعدة الذكاء الاصطناعي في التعلم والبحث ودعم الإنتاج والمونتاج والتسليم.',
    philosophySmall: 'الهدف ليس فيديو فقط، بل تواصل أوضح يخدم الجمهور.',
    signature: PROFILE.name,
    experienceEyebrow: '10 — الخبرة',
    experienceTitle: 'الخبرة',
    experienceSubtitle: 'عمل وتعليم موثّق.',
    contactEyebrow: '11 — تواصل وخاتمة',
    contactTitle: 'لنعمل معًا',
    contactSubtitle:
      'متاح للعمل الحر. أخبرني عن مشروعك — محتوى قصير أو طويل، موشن جرافيك، تصميم صوت، أو إخراج إبداعي.',
    availability: 'متاح للعمل الحر',
    email: 'البريد',
    whatsapp: 'واتساب',
    instagram: 'إنستغرام',
    linkedin: 'لينكدإن',
    otherLinks: 'روابط اجتماعية موثّقة أخرى',
    needsVerification: 'يحتاج رابطًا موثّقًا',
    viewCv: 'عرض السيرة الذاتية',
    workstation: 'محطة عمل CSS',
    copyright: 'جميع الحقوق محفوظة.',
    designedBuilt: 'صُمم وبُني بـ React',
    backToTop: 'العودة إلى الأعلى',
    language: 'English',
  },
} satisfies Record<Lang, Record<string, string>>

export type RestKey = keyof (typeof COPY)['en']
