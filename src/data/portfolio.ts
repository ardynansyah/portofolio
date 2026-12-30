export type ProjectId =
  | 'notara'
  | 'dompet-recap'
  | 'repulse'
  | 'ud-tresnojoyo'
  | 'gophotobooth'

export interface NavItem {
  readonly label: string
  readonly href: string
}

export interface Project {
  readonly id: ProjectId
  readonly number: string
  readonly title: string
  readonly category: string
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

export interface TechCategory {
  readonly index: string
  readonly title: string
  readonly description: string
  readonly items: readonly {
    readonly name: string
    readonly detail: string
  }[]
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
  kicker: 'FRONTEND WEB DEVELOPER // JAKARTA, ID',
  availabilityLabel: 'TERSEDIA',
  email: 'mardynansyah@gmail.com',
  githubUrl: 'https://github.com/ardynansyah',
  instagramUrl: 'https://instagram.com/_ardynns',
  copyrightYear: 2026,
} as const

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Karya', href: '#karya' },
  { label: 'Tech Stack', href: '#tech-stack' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Kontak', href: '#kontak' },
]

export const PROJECTS: readonly Project[] = [
  {
    id: 'notara',
    number: '01',
    title: 'Notara',
    category: 'Aplikasi Web Kasir & Suara',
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
    category: 'Aplikasi Kamera Client-Side',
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

export const TECH_STACK_CATEGORIES: readonly TechCategory[] = [
  {
    index: '01',
    title: 'Core Frontend',
    description:
      'Fondasi aplikasi web dengan struktur tipe ketat, modularitas komponen, dan pemanfaatan API browser modern.',
    items: [
      { name: 'React', detail: 'Arsitektur komponen, custom hooks, dan state management bersih' },
      { name: 'TypeScript', detail: 'Strict typing, kontrak data aman, minim runtime error' },
      { name: 'JavaScript (ES6+)', detail: 'Async flows, Web Audio API, WebRTC, IndexedDB' },
      { name: 'HTML5 / Canvas', detail: 'Semantik aksesibel dan rendering grafis 2D presisi' },
    ],
  },
  {
    index: '02',
    title: 'Styling & Animasi',
    description:
      'Sistem antarmuka berbasis grid yang konsisten, tajam di seluruh ukuran layar, dengan transisi terukur.',
    items: [
      { name: 'Tailwind CSS', detail: 'Token sistem desain terstruktur dan utilitas produksi' },
      { name: 'Framer Motion', detail: 'Transisi fisika halus dan micro-interaction responsif' },
      {
        name: 'Layout Responsif & Editorial',
        detail: 'Grid proporsional, tipografi terukur, mobile hingga desktop lebar',
      },
    ],
  },
  {
    index: '03',
    title: 'Tooling & Deployment',
    description:
      'Alur kerja pengembangan yang cepat, rilis produksi otomatis, dan distribusi edge berlatensi rendah.',
    items: [
      { name: 'Vite', detail: 'Build cepat, code splitting optimal, dan HMR instan' },
      { name: 'Git & GitHub', detail: 'Kontrol versi terstruktur, review rapi, manajemen rilis' },
      { name: 'Vercel', detail: 'Preview deployment otomatis dan distribusi aplikasi React' },
      { name: 'Cloudflare Pages', detail: 'Hosting edge cepat dengan konfigurasi domain kustom' },
    ],
  },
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
