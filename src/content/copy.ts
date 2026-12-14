import type { Lang, Localized } from './types'

const en = {
  langToggle: 'العربية',
  langToggleLabel: 'Switch language to Arabic',

  hero: {
    brand: 'Hazem Mohamed',
    subtitle: 'Video Editor & Motion Designer',
    status: 'Cairo, Egypt · Available',
    greeting: "Hey, I'm",
    firstName: 'Hazem',
    lastName: 'Mohamed',
    role: 'Video Editor & Motion Designer',
    bio: 'Freelance video editor with 3+ years of hands-on experience in short-form and long-form content. Strong motion graphics in After Effects and an AI-driven, multidisciplinary approach to every project.',
    available: 'Available for freelance projects',
    note: 'Rhythmic cuts, punchy color & custom motion systems.',
    toolsLabel: 'Editing tools',
    stats: [
      { value: '3+', label: ['Years', 'of editing'] },
      { value: '1', label: ['After Effects', 'plugin built'] },
      { value: 'AI', label: ['Driven creative', 'workflow'] },
    ],
  },

  video: {
    play: 'Play',
    close: 'Close video',
    fullscreen: 'Fullscreen',
  },

  showreel: {
    eyebrow: '01 · Showreel',
    title: 'My work, in one cut',
    subtitle: 'A minute of my favorite edits: cut, colored and finished by me.',
  },

  fullVideos: {
    eyebrow: '02 · Full Videos',
    title: 'Full Videos',
    subtitle: 'Complete edits in full vertical format. Pick a card to bring it forward, then play it with sound.',
    prev: 'Previous video',
    next: 'Next video',
    focus: 'Show',
  },

  recent: {
    eyebrow: '03 · Recent Frames',
    title: 'Fresh cuts, straight off the timeline',
    subtitle: 'Latest frames from recent edits. Hover to preview, click to watch with sound.',
    frame: 'Frame',
  },

  certificates: {
    eyebrow: '04 · Verified Credentials',
    inspect: 'Inspect',
    close: 'Close',
  },

  process: {
    eyebrow: '05 · Work Process',
    title: 'Work Process',
    subtitle: 'A clear path from first conversation to final delivery.',
  },

  philosophy: {
    eyebrow: '06 · Creative Philosophy',
    title: 'Creative Philosophy',
    body: 'I don’t just cut footage. I start by understanding what the client needs, analyze what is already there, contribute creative ideas, and bring an AI-assisted, multidisciplinary approach across learning, research, production support, editing, and delivery.',
    small: 'The goal is not simply a video. It is clearer communication that serves the audience.',
  },

  contact: {
    eyebrow: '07 · Contact',
    title: "Let's work together",
    subtitle:
      'Available for freelance. Tell me about your project: short-form, long-form, motion graphics, sound design, or content creative direction.',
    availability: 'Available for freelance',
    email: 'Email',
    whatsapp: 'WhatsApp',
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    cv: 'View CV',
  },

  meta: {
    year: 'Year',
    duration: 'Duration',
    copyright: 'All rights reserved.',
    builtWith: 'Designed & built with React',
    backToTop: 'Back to top',
  },
}

export type Copy = typeof en

const ar: Copy = {
  langToggle: 'EN',
  langToggleLabel: 'التبديل إلى الإنجليزية',

  hero: {
    brand: 'حازم محمد',
    subtitle: 'مونتير فيديو ومصمم موشن جرافيك',
    status: 'القاهرة، مصر · متاح للعمل',
    greeting: 'أهلاً، أنا',
    firstName: 'حازم',
    lastName: 'محمد',
    role: 'مونتير فيديو ومصمم موشن جرافيك',
    bio: 'مونتير فيديو مستقل بخبرة تزيد عن ٣ سنوات في المحتوى القصير والطويل. مهارة قوية في الموشن جرافيك على After Effects وأسلوب عمل يعتمد على الذكاء الاصطناعي وتعدد التخصصات في كل مشروع.',
    available: 'متاح لمشاريع العمل الحر',
    note: 'قصات إيقاعية، ألوان قوية وأنظمة حركة مخصصة.',
    toolsLabel: 'أدوات المونتاج',
    stats: [
      { value: '3+', label: ['سنوات', 'من المونتاج'] },
      { value: '1', label: ['إضافة After Effects', 'مطوّرة'] },
      { value: 'AI', label: ['أسلوب عمل إبداعي', 'بالذكاء الاصطناعي'] },
    ],
  },

  video: {
    play: 'تشغيل',
    close: 'إغلاق الفيديو',
    fullscreen: 'ملء الشاشة',
  },

  showreel: {
    eyebrow: '01 · الشوريل',
    title: 'أعمالي في مقطع واحد',
    subtitle: 'دقيقة من أفضل مقاطعي: قص وتلوين وتجهيز نهائي مني.',
  },

  fullVideos: {
    eyebrow: '02 · فيديوهات كاملة',
    title: 'فيديوهات كاملة',
    subtitle: 'مونتاجات كاملة بالوضع الرأسي. اختر أي فيديو ليظهر في المقدمة، ثم شغّله بالصوت.',
    prev: 'الفيديو السابق',
    next: 'الفيديو التالي',
    focus: 'عرض',
  },

  recent: {
    eyebrow: '03 · لقطات حديثة',
    title: 'لقطات جديدة من شريط الزمن',
    subtitle: 'أحدث اللقطات من مونتاجات حديثة. مرّر للمعاينة واضغط للمشاهدة بالصوت.',
    frame: 'إطار',
  },

  certificates: {
    eyebrow: '04 · شهادات موثقة',
    inspect: 'Inspect',
    close: 'إغلاق',
  },

  process: {
    eyebrow: '05 · مسار العمل',
    title: 'مسار العمل',
    subtitle: 'مسار واضح من أول محادثة حتى التسليم.',
  },

  philosophy: {
    eyebrow: '06 · الفلسفة الإبداعية',
    title: 'الفلسفة الإبداعية',
    body: 'لا أكتفي بقص اللقطات. أبدأ بفهم احتياجات العميل، وتحليل ما هو موجود، وتقديم أفكار إبداعية، واستخدام أسلوب متعدد التخصصات بمساعدة الذكاء الاصطناعي في التعلم والبحث ودعم الإنتاج والمونتاج والتسليم.',
    small: 'الهدف ليس فيديو فقط، بل تواصل أوضح يخدم الجمهور.',
  },

  contact: {
    eyebrow: '07 · تواصل',
    title: 'لنعمل معًا',
    subtitle:
      'متاح للعمل الحر. أخبرني عن مشروعك: محتوى قصير أو طويل، موشن جرافيك، تصميم صوت، أو إخراج إبداعي.',
    availability: 'متاح للعمل الحر',
    email: 'البريد',
    whatsapp: 'واتساب',
    instagram: 'إنستغرام',
    linkedin: 'لينكدإن',
    cv: 'عرض السيرة الذاتية',
  },

  meta: {
    year: 'السنة',
    duration: 'المدة',
    copyright: 'جميع الحقوق محفوظة.',
    builtWith: 'صُمم وبُني بـ React',
    backToTop: 'العودة إلى الأعلى',
  },
}

export const COPY: Record<Lang, Copy> = { en, ar }

export const PROCESS: { id: string; title: Localized; body: Localized }[] = [
  {
    id: 'discovery',
    title: { en: 'Discovery', ar: 'الاكتشاف' },
    body: {
      en: 'Understanding the client’s goals, audience, content, and requirements.',
      ar: 'فهم أهداف العميل وجمهوره ومحتواه ومتطلباته.',
    },
  },
  {
    id: 'planning',
    title: { en: 'Planning', ar: 'التخطيط' },
    body: {
      en: 'Analyzing the footage and defining the editing direction, structure, and visual approach.',
      ar: 'تحليل اللقطات وتحديد اتجاه المونتاج والبنية والأسلوب البصري.',
    },
  },
  {
    id: 'editing',
    title: { en: 'Editing', ar: 'المونتاج' },
    body: {
      en: 'Building the edit, arranging footage, creating pacing, and developing motion graphics.',
      ar: 'بناء المونتاج وترتيب اللقطات وإيجاد الإيقاع وتطوير الموشن جرافيك.',
    },
  },
  {
    id: 'refinement',
    title: { en: 'Refinement', ar: 'التحسين' },
    body: {
      en: 'Refining timing, transitions, sound design, visual consistency, and final details.',
      ar: 'تحسين التوقيت والانتقالات والمؤثرات الصوتية والاتساق البصري والتفاصيل النهائية.',
    },
  },
  {
    id: 'delivery',
    title: { en: 'Delivery', ar: 'التسليم' },
    body: {
      en: 'Reviewing, optimizing, exporting, and delivering the final project.',
      ar: 'المراجعة والتحسين والتصدير وتسليم المشروع النهائي.',
    },
  },
]
