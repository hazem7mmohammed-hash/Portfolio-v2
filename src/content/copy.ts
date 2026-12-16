import type { Lang, Localized } from './types'

const en = {
  langToggle: 'العربية',
  langToggleLabel: 'Switch language to Arabic',

  hero: {
    brand: 'Hazem Mohamed',
    status: 'Cairo, Egypt · Available for freelance',
    greeting: "Hey, I'm",
    firstName: 'Hazem',
    lastName: 'Mohamed',
    role: 'Video Editor & Motion Designer',
    bio: 'Freelance video editor with 3+ years of hands-on experience in short-form and long-form content. Strong motion graphics in After Effects and an AI-driven, multidisciplinary approach to every project.',
    cta: 'Start a project',
    enter: 'Watch the showreel',
    toolsLabel: 'Editing tools',
    stats: [
      { value: '3+', label: ['Years', 'of editing'] },
      { value: '1', label: ['After Effects', 'plugin built'] },
      { value: 'AI', label: ['Driven creative', 'workflow'] },
    ],
  },

  video: {
    play: 'Play',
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
    subtitle: 'Latest frames from recent edits. Click any frame to watch it with sound.',
    frame: 'Frame',
  },

  beforeAfter: {
    eyebrow: '04 · Before & After',
    title: 'The same footage, twice',
    subtitle:
      'Three comparison cuts. Sweep across a still to cross the seam: flat, ungraded footage on one side, the finished pass on the other.',
    hint: 'Sweep to compare · open to watch',
  },

  sound: {
    eyebrow: '05 · Sound Design',
    title: 'The edit you hear',
    subtitle:
      'Short cuts carried by impact: whooshes, hits, and the silence between them. Every waveform is that clip’s own audio.',
    runtime: 'Runtime',
  },

  certificates: {
    eyebrow: '06 · Verified Credentials',
    inspect: 'Inspect',
    close: 'Close',
  },

  process: {
    eyebrow: '07 · Work Process',
    title: 'Work Process',
    subtitle: 'A clear path from first conversation to final delivery.',
  },

  philosophy: {
    eyebrow: '08 · Creative Philosophy',
    lead: 'The goal isn’t a video.',
    punch: 'It’s a clearer message.',
    body: 'I don’t just cut footage. I start by understanding what the client needs, analyze what is already there, contribute creative ideas, and bring an AI-assisted, multidisciplinary approach across learning, research, production support, editing, and delivery.',
    cut: 'Cut',
  },

  contact: {
    eyebrow: '09 · Contact',
    // The headline breaks after the first part; the portrait sits in front of it.
    titleLead: "Let's work",
    titleEnd: 'together',
    cta: 'Get in touch',
    ctaLabel: 'Message Hazem on WhatsApp about your project',
    whatsapp: 'WhatsApp',
    copy: 'Copy',
    copied: 'Copied',
    statusLabel: 'Status',
    availability: 'Available for freelance',
    localTime: 'Local time',
    city: 'Cairo',
    socials: 'Socials',
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    cv: 'CV',
  },

  meta: {
    year: 'Year',
    duration: 'Duration',
    copyright: 'All rights reserved.',
    backToTop: 'Back to top',
  },
}

export type Copy = typeof en

const ar: Copy = {
  langToggle: 'EN',
  langToggleLabel: 'التبديل إلى الإنجليزية',

  hero: {
    brand: 'حازم محمد',
    status: 'القاهرة، مصر · متاح للعمل الحر',
    greeting: 'أهلاً، أنا',
    firstName: 'حازم',
    lastName: 'محمد',
    role: 'مونتير فيديو ومصمم موشن جرافيك',
    bio: 'مونتير فيديو مستقل بخبرة تزيد عن ٣ سنوات في المحتوى القصير والطويل. مهارة قوية في الموشن جرافيك على After Effects وأسلوب عمل يعتمد على الذكاء الاصطناعي وتعدد التخصصات في كل مشروع.',
    cta: 'ابدأ مشروعك',
    enter: 'شاهد الشوريل',
    toolsLabel: 'أدوات المونتاج',
    stats: [
      { value: '3+', label: ['سنوات', 'من المونتاج'] },
      { value: '1', label: ['إضافة After Effects', 'مطوّرة'] },
      { value: 'AI', label: ['أسلوب عمل إبداعي', 'بالذكاء الاصطناعي'] },
    ],
  },

  video: {
    play: 'تشغيل',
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
    subtitle: 'أحدث اللقطات من مونتاجات حديثة. اضغط على أي لقطة لمشاهدتها بالصوت.',
    frame: 'إطار',
  },

  beforeAfter: {
    eyebrow: '04 · قبل وبعد',
    title: 'نفس اللقطات، مرتين',
    subtitle: 'ثلاثة مقاطع مقارنة. مرّر على اللقطة لتعبر الخط الفاصل: مادة خام بلا معالجة على جانب، والنسخة النهائية على الجانب الآخر.',
    hint: 'مرّر للمقارنة · واضغط للمشاهدة',
  },

  sound: {
    eyebrow: '05 · تصميم الصوت',
    title: 'المونتاج الذي تسمعه',
    subtitle: 'مقاطع قصيرة تحملها الصدمة: انزلاقات وضربات، والصمت بينها. كل موجة هنا هي صوت المقطع نفسه.',
    runtime: 'المدة',
  },

  certificates: {
    eyebrow: '06 · شهادات موثقة',
    inspect: 'Inspect',
    close: 'إغلاق',
  },

  process: {
    eyebrow: '07 · مسار العمل',
    title: 'مسار العمل',
    subtitle: 'مسار واضح من أول محادثة حتى التسليم.',
  },

  philosophy: {
    eyebrow: '08 · الفلسفة الإبداعية',
    lead: 'الهدف ليس فيديو.',
    punch: 'بل رسالة أوضح.',
    body: 'لا أكتفي بقص اللقطات. أبدأ بفهم احتياجات العميل، وتحليل ما هو موجود، وتقديم أفكار إبداعية، واستخدام أسلوب متعدد التخصصات بمساعدة الذكاء الاصطناعي في التعلم والبحث ودعم الإنتاج والمونتاج والتسليم.',
    cut: 'قص',
  },

  contact: {
    eyebrow: '09 · تواصل',
    titleLead: 'لنعمل',
    titleEnd: 'معًا',
    cta: 'تواصل معي',
    ctaLabel: 'راسل حازم عن مشروعك',
    whatsapp: 'واتساب',
    copy: 'نسخ',
    copied: 'تم النسخ',
    statusLabel: 'الحالة',
    availability: 'متاح للعمل الحر',
    localTime: 'التوقيت المحلي',
    city: 'القاهرة',
    socials: 'تابعني',
    instagram: 'إنستغرام',
    linkedin: 'لينكدإن',
    cv: 'السيرة الذاتية',
  },

  meta: {
    year: 'السنة',
    duration: 'المدة',
    copyright: 'جميع الحقوق محفوظة.',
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
