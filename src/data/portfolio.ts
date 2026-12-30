export type ProjectId =
  | 'notara'
  | 'dompet-recap'
  | 'repulse'
  | 'ud-tresnojoyo'
  | 'gophotobooth'

export type DisciplineSchematicId =
  | 'core-frontend'
  | 'styling-motion'
  | 'browser-apis'
  | 'tooling-deploy'

export interface NavItem {
  readonly label: string
  readonly href: string
}

export interface Project {
  readonly id: ProjectId
  readonly number: string
  readonly title: string
  readonly category: string
  readonly metricHighlight: string
  readonly metricLabel: string
  readonly summary: string
  readonly engineeringNote: string
  readonly stack: readonly string[]
  readonly year: string
  readonly domainLabel: string
  readonly liveUrl?: string
  readonly repoUrl?: string
  /**
   * Isi properti `screenshotUrl` (misalnya '/screenshots/notara.webp')
   * untuk mengganti preview mockup otomatis dengan tangkapan layar asli.
   */
  readonly screenshotUrl?: string
  readonly screenshotAlt: string
}

export interface StickyDisciplineCard {
  readonly id: DisciplineSchematicId
  readonly index: string
  readonly kicker: string
  readonly title: string
  readonly description: string
  readonly tags: readonly string[]
  readonly caption: string
}

export interface ProcessStep {
  readonly step: string
  readonly timeframe: string
  readonly title: string
  readonly description: string
}

export interface EngineeringMetric {
  readonly value: number
  readonly prefix?: string
  readonly suffix: string
  readonly label: string
  readonly sublabel: string
}

export interface EngineeringPrinciple {
  readonly code: string
  readonly title: string
  readonly description: string
}

export interface SocialLink {
  readonly label: string
  readonly handle: string
  readonly href: string
  readonly external: boolean
}

export const PROFILE = {
  wordmark: 'ardynansyah.',
  fullName: 'Muhammad Ardy Nansyah',
  role: 'Frontend Web Developer',
  location: 'Jakarta, ID',
  email: 'mardynansyah@gmail.com',
  githubUrl: 'https://github.com/ardynansyah',
  instagramUrl: 'https://instagram.com/_ardynns',
  copyrightYear: 2026,
} as const

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Karya', href: '#karya' },
  { label: 'Tech Stack', href: '#tech-stack' },
  { label: 'Proses', href: '#proses' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Kontak', href: '#kontak' },
]

export const PROJECTS: readonly Project[] = [
  {
    id: 'notara',
    number: '01',
    title: 'Notara',
    category: 'Kasir & Asisten Suara',
    metricHighlight: 'Voice POS',
    metricLabel: 'input transaksi UMKM',
    summary:
      'Aplikasi web kasir dan asisten toko berbasis suara untuk operasional UMKM/warung.',
    engineeringNote:
      'Alur input transaksi cepat berbasis perintah suara, state keranjang deterministik, dan antarmuka kasir responsif untuk transaksi harian.',
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
    year: '2026',
    domainLabel: 'POS / VOICE ASSISTANT',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview antarmuka aplikasi kasir suara Notara',
  },
  {
    id: 'dompet-recap',
    number: '02',
    title: 'Dompet Recap',
    category: 'Progressive Web App',
    metricHighlight: 'Offline',
    metricLabel: 'PWA & kartu ringkasan',
    summary:
      'Progressive Web App (PWA) pelacak pengeluaran pribadi dengan filter kategori dan kartu ringkasan yang siap dibagikan.',
    engineeringNote:
      'Arsitektur offline-first, visualisasi pengeluaran per kategori yang ringan dengan Recharts, dan ekspor kartu ringkasan siap pakai.',
    stack: ['React', 'Vite', 'PWA', 'Recharts'],
    year: '2026',
    domainLabel: 'FINANCE / PWA',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview antarmuka pelacak pengeluaran PWA Dompet Recap',
  },
  {
    id: 'repulse',
    number: '03',
    title: 'Repulse',
    category: 'Web App Pencatat Latihan',
    metricHighlight: 'Web Audio',
    metricLabel: 'timer & IndexedDB alarm',
    summary:
      'Aplikasi web pencatat latihan gym dengan floating rest timer berbasis Web Audio API dan alarm kustom via IndexedDB.',
    engineeringNote:
      'Timer istirahat persisten tanpa jeda antar set, sintesis dan pemutaran sinyal audio melalui Web Audio API, serta penyimpanan audio lokal via IndexedDB.',
    stack: ['React', 'TypeScript', 'Web Audio API'],
    year: '2025',
    domainLabel: 'TRAINING / AUDIO API',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview antarmuka pencatat latihan gym Repulse',
  },
  {
    id: 'ud-tresnojoyo',
    number: '04',
    title: 'UD Tresnojoyo',
    category: 'Website Komersial',
    metricHighlight: 'Edge CDN',
    metricLabel: 'Cloudflare Pages & SEO',
    summary:
      'Website komersial yang di-deploy di Cloudflare Pages (ud-tresnojoyo.com) untuk supplier grosir dan eceran semangka.',
    engineeringNote:
      'Dibangun dengan fokus kecepatan muat halaman, struktur metadata SEO teknis, dan presentasi katalog produk grosir yang langsung dapat dihubungi.',
    stack: ['React', 'Vite', 'Tailwind CSS', 'SEO'],
    year: '2025',
    domainLabel: 'ud-tresnojoyo.com',
    liveUrl: 'https://ud-tresnojoyo.com',
    screenshotAlt: 'Preview website komersial supplier semangka UD Tresnojoyo',
  },
  {
    id: 'gophotobooth',
    number: '05',
    title: 'GoPhotobooth',
    category: 'Kamera Web Client-Side',
    metricHighlight: 'Canvas 2D',
    metricLabel: 'WebRTC tanpa upload server',
    summary:
      'Aplikasi photobooth web client-side dengan tangkapan kamera WebRTC, rendering strip HTML5 Canvas, dan filter kustom.',
    engineeringNote:
      'Pemrosesan frame kamera real-time sepenuhnya di browser tanpa upload server, komposisi strip foto resolusi tinggi, dan pipeline filter piksel kustom.',
    stack: ['React', 'WebRTC', 'HTML5 Canvas'],
    year: '2025',
    domainLabel: 'WEBRTC / CANVAS',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview aplikasi kamera browser GoPhotobooth',
  },
]

export const STICKY_DISCIPLINES: readonly StickyDisciplineCard[] = [
  {
    id: 'core-frontend',
    index: '01',
    kicker: 'FONDASI KOMPONEN & TIPE',
    title: 'Core Frontend',
    description:
      'Membangun aplikasi React dan TypeScript dengan arsitektur komponen modular, kontrak data ketat tanpa celah, dan siklus render yang terukur.',
    tags: ['React', 'TypeScript', 'JavaScript (ES6+)', 'HTML5 / Canvas'],
    caption: 'strict typing · modular state · zero any',
  },
  {
    id: 'styling-motion',
    index: '02',
    kicker: 'GRID EDITORIAL & KOREOGRAFI',
    title: 'Styling & Motion',
    description:
      'Sistem layout berbasis grid Swiss yang responsif di seluruh perangkat, dipadukan dengan koreografi animasi berbasis scroll dan fisika yang halus.',
    tags: ['Tailwind CSS', 'Framer Motion', 'Layout Responsif', 'Scroll Choreography'],
    caption: 'gpu transforms · 60-120fps · reduced-motion ready',
  },
  {
    id: 'browser-apis',
    index: '03',
    kicker: 'KAPABILITAS BROWSER NATIVE',
    title: 'Browser APIs',
    description:
      'Memaksimalkan fitur native browser—dari tangkapan kamera WebRTC, grafis HTML5 Canvas, sintesis Web Audio API, hingga penyimpanan lokal IndexedDB dan PWA.',
    tags: ['PWA / Offline', 'WebRTC', 'Web Audio API', 'IndexedDB'],
    caption: 'client-side processing · zero unnecessary bloat',
  },
  {
    id: 'tooling-deploy',
    index: '04',
    kicker: 'BUILD CEPAT & RILIS EDGE',
    title: 'Tooling & Deploy',
    description:
      'Pipeline pengembangan modern dengan build Vite super cepat, linting ketat, alur Git terstruktur, dan distribusi otomatis di jaringan edge global.',
    tags: ['Vite', 'Git & GitHub', 'Vercel', 'Cloudflare Pages'],
    caption: 'vite build · strict tsc · edge cdn',
  },
]

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    step: 'STEP 01',
    timeframe: 'Arsitektur',
    title: 'Struktur & Kontrak Tipe',
    description:
      'Memecah kebutuhan fitur menjadi hirarki komponen bersih, definisi TypeScript ketat, dan alur state yang mudah diprediksi sebelum menulis UI.',
  },
  {
    step: 'STEP 02',
    timeframe: 'Implementasi',
    title: 'UI Presisi & Motion Halus',
    description:
      'Menerjemahkan layout grid responsif dengan Tailwind CSS, interaksi Framer Motion berbasis GPU, serta pemanfaatan Browser API yang tepat guna.',
  },
  {
    step: 'STEP 03',
    timeframe: 'Produksi',
    title: 'Audit Performa & Deploy',
    description:
      'Memastikan build bersih tanpa error, responsif dari 320px hingga desktop lebar, lalu merilis otomatis ke Vercel atau Cloudflare Pages.',
  },
]

export const ENGINEERING_METRICS: readonly EngineeringMetric[] = [
  {
    value: 5,
    prefix: '0',
    suffix: '+',
    label: 'proyek web produksi',
    sublabel: 'dari kasir suara hingga photobooth',
  },
  {
    value: 100,
    suffix: '%',
    label: 'TypeScript strict',
    sublabel: 'kontrak tipe aman tanpa any',
  },
  {
    value: 60,
    suffix: 'fps',
    label: 'target kelancaran gerak',
    sublabel: 'GPU transform & canvas 2D',
  },
  {
    value: 4,
    prefix: '0',
    suffix: '+',
    label: 'Browser API native',
    sublabel: 'Canvas, WebRTC, Web Audio, PWA',
  },
]

export const MANIFESTO_TEXT =
  'Antarmuka yang baik bukan sekadar rapi di permukaan—melainkan cepat dimuat, terstruktur kuat dengan TypeScript, halus saat digulir, dan andal dipakai untuk kebutuhan operasional nyata setiap hari.'

export const MANIFESTO_ACCENT_WORDS: readonly string[] = [
  'cepat',
  'TypeScript,',
  'halus',
  'operasional',
  'nyata',
]

export const ENGINEERING_PRINCIPLES: readonly EngineeringPrinciple[] = [
  {
    code: 'P-01',
    title: 'Performa dari Baris Pertama',
    description:
      'Setiap interaksi, aset, dan render siklus komponen dijaga tetap ringan agar aplikasi terasa instan bahkan pada perangkat mobile menengah.',
  },
  {
    code: 'P-02',
    title: 'TypeScript Tanpa Kompromi',
    description:
      'Struktur data dan state didefinisikan eksplisit tanpa celah, mempermudah pemeliharaan jangka panjang dan kolaborasi tim.',
  },
  {
    code: 'P-03',
    title: 'Browser API sebagai Kekuatan',
    description:
      'Memaksimalkan kapabilitas native browser—Canvas, WebRTC, Web Audio API, IndexedDB, hingga PWA—tanpa membebani bundle dengan dependensi berlebih.',
  },
]

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    label: 'GitHub',
    handle: 'github.com/ardynansyah',
    href: 'https://github.com/ardynansyah',
    external: true,
  },
  {
    label: 'Instagram',
    handle: '@_ardynns',
    href: 'https://instagram.com/_ardynns',
    external: true,
  },
  {
    label: 'Email',
    handle: 'mardynansyah@gmail.com',
    href: 'mailto:mardynansyah@gmail.com',
    external: false,
  },
]
