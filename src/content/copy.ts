import type { Lang, Localized } from './types'

const en = {
  langToggle: 'العربية',
  langToggleLabel: 'Switch language to Arabic',

  hero: {
    word: 'PORTFOLIO',
    brand: 'Hazem Mohamed',
    status: 'Cairo, Egypt · Available for freelance',
    greeting: "Hey, I'm",
    firstName: 'Hazem',
    lastName: 'Mohamed',
    role: 'Video Editor & Motion Designer',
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
    close: 'Close',
    loading: 'Loading cut…',
  },

  grading: {
    title: 'Color grading',
    before: 'Before',
    after: 'After',
    compare: 'slide between before and after',
  },

  showreel: {
    title: ['My work,', 'in one cut'],
  },

  fullVideos: {
    title: 'Start to finish',
    prev: 'Previous video',
    next: 'Next video',
    focus: 'Show',
  },

  recent: {
    title: 'Fresh cuts',
  },

  sketches: {
    title: 'Sketches',
    line: 'Not many sketches but yeah I can make it also',
  },

  sound: {
    title: 'Sound design',
    listen: 'Play with sound',
  },

  certificates: {
    title: 'Certificates',
    enlarge: 'Enlarge',
    close: 'Close',
  },

  process: {
    title: 'How I work',
  },

  philosophy: {
    // Each line breaks here on a phone.
    lead: ['The goal', 'isn’t a video.'],
    punch: ['It’s a clearer', 'message.'],
    body: 'I don’t just cut footage. I start by understanding what the client needs, analyze what is already there, contribute creative ideas, and bring an AI-assisted, multidisciplinary approach across learning, research, production support, editing, and delivery.',
    cut: 'Cut',
  },

  contact: {
    title: ["Let's", 'work', 'together'],
    cta: 'Message me on WhatsApp',
    ctaLabel: 'Message Hazem on WhatsApp about your project',
    whatsapp: 'WhatsApp',
    copy: 'Copy',
    copied: 'Copied',
    city: 'Cairo',
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    cv: 'CV',
  },
}

export type Copy = typeof en

const ar: Copy = {
  langToggle: 'EN',
  langToggleLabel: 'التبديل إلى الإنجليزية',

  hero: {
    word: 'بورتفوليو',
    brand: 'حازم محمد',
    status: 'القاهرة، مصر · متاح للعمل الحر',
    greeting: 'أهلًا، أنا',
    firstName: 'حازم',
    lastName: 'محمد',
    role: 'مونتير ومصمم موشن جرافيك',
    cta: 'ابدأ مشروعك',
    enter: 'شاهد الشوريل',
    toolsLabel: 'أدوات المونتاج',
    stats: [
      { value: '3+', label: ['سنوات خبرة', 'في المونتاج'] },
      { value: '1', label: ['إضافة من تطويري', 'لـ After Effects'] },
      { value: 'AI', label: ['عمل إبداعي', 'بالذكاء الاصطناعي'] },
    ],
  },

  video: {
    play: 'تشغيل',
    close: 'إغلاق',
    loading: 'جارٍ تحميل المقطع…',
  },

  grading: {
    title: 'تصحيح الألوان',
    before: 'قبل',
    after: 'بعد',
    compare: 'حرّك بين قبل وبعد',
  },

  showreel: {
    title: ['أعمالي،', 'في لقطة واحدة'],
  },

  fullVideos: {
    title: 'فيديوهات كاملة',
    prev: 'الفيديو السابق',
    next: 'الفيديو التالي',
    focus: 'عرض',
  },

  recent: {
    title: 'أحدث الأعمال',
  },

  sketches: {
    title: 'اسكتشات',
    line: 'مش اسكتشات كتير، بس آه أقدر أعملها كمان',
  },

  sound: {
    title: 'تصميم الصوت',
    listen: 'شغّل بالصوت',
  },

  certificates: {
    title: 'الشهادات',
    enlarge: 'تكبير',
    close: 'إغلاق',
  },

  process: {
    title: 'كيف أعمل',
  },

  philosophy: {
    lead: ['الهدف', 'ليس الفيديو،'],
    punch: ['بل رسالة', 'أوضح.'],
    body: 'لا أكتفي بقصّ اللقطات. أبدأ بفهم ما يحتاجه العميل، وأراجع المادة المتاحة، وأقترح أفكارًا جديدة، ثم أتابع المشروع من البحث والتحضير إلى المونتاج والتسليم، مستعينًا بأدوات الذكاء الاصطناعي.',
    cut: 'قص',
  },

  contact: {
    title: ['لنعمل', 'معًا'],
    cta: 'راسلني على واتساب',
    ctaLabel: 'راسل حازم عن مشروعك',
    whatsapp: 'واتساب',
    copy: 'نسخ',
    copied: 'تم النسخ',
    city: 'القاهرة',
    instagram: 'إنستغرام',
    linkedin: 'لينكدإن',
    cv: 'السيرة الذاتية',
  },
}

export const COPY: Record<Lang, Copy> = { en, ar }

export const PROCESS: { id: string; title: Localized; body: Localized }[] = [
  {
    id: 'discovery',
    title: { en: 'Discovery', ar: 'فهم المشروع' },
    body: {
      en: 'Understanding the client’s goals, audience, content, and requirements.',
      ar: 'أتعرّف على أهداف العميل وجمهوره والمحتوى المطلوب.',
    },
  },
  {
    id: 'planning',
    title: { en: 'Planning', ar: 'التخطيط' },
    body: {
      en: 'Analyzing the footage and defining the editing direction, structure, and visual approach.',
      ar: 'أراجع اللقطات وأحدد اتجاه المونتاج وبناءه وأسلوبه البصري.',
    },
  },
  {
    id: 'editing',
    title: { en: 'Editing', ar: 'المونتاج' },
    body: {
      en: 'Building the edit, arranging footage, creating pacing, and developing motion graphics.',
      ar: 'أرتّب اللقطات وأبني الإيقاع وأضيف الموشن جرافيك.',
    },
  },
  {
    id: 'refinement',
    title: { en: 'Refinement', ar: 'التحسين' },
    body: {
      en: 'Refining timing, transitions, sound design, visual consistency, and final details.',
      ar: 'أضبط التوقيت والانتقالات وتصميم الصوت وكل التفاصيل الأخيرة.',
    },
  },
  {
    id: 'delivery',
    title: { en: 'Delivery', ar: 'التسليم' },
    body: {
      en: 'Reviewing, optimizing, exporting, and delivering the final project.',
      ar: 'أراجع النسخة النهائية وأصدّرها وأسلّمها جاهزة للنشر.',
    },
  },
]
