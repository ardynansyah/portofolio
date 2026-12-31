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

export interface TechStackIconItem {
  readonly name: string
  readonly iconSrc?: string
  readonly fallbackIcon?: 'audio' | 'database'
}

export interface StickyDisciplineCard {
  readonly id: DisciplineSchematicId
  readonly index: string
  readonly kicker: string
  readonly title: string
  readonly description: string
  readonly icons: readonly TechStackIconItem[]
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
  readonly suffix: string
  readonly label: string
  readonly sublabel: string
}

export interface EngineeringPrinciple {
  readonly code: string
  readonly title: string
  readonly description: string
  readonly exampleNote: string
}

export type AwardSurfaceTone = 'dark' | 'cyan' | 'light'

export interface AwardTheme {
  readonly bgBase: string
  readonly bgHighlight: string
  readonly bgDeep: string
  readonly tone: AwardSurfaceTone
}

export interface AwardCertificate {
  readonly id: string
  readonly label: string
  readonly placement: string
  readonly competition: string
  readonly organizer: string
  readonly year: string
  readonly category: string
  readonly summary: string
  readonly isDummy: boolean
  readonly theme: AwardTheme
  /**
   * Isi `imageUrl` (misalnya '/certificates/lomba-1.webp') untuk menampilkan
   * scan atau foto sertifikat asli menggantikan template dummy.
   */
  readonly imageUrl?: string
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
  { label: 'Prestasi', href: '#prestasi' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Kontak', href: '#kontak' },
]

export const PROJECTS: readonly Project[] = [
  {
    id: 'notara',
    number: '01',
    title: 'Notara',
    category: 'Kasir suara',
    metricHighlight: 'Voice POS',
    metricLabel: 'input transaksi warung',
    summary:
      'Aplikasi kasir web untuk warung. Penjual cukup menyebutkan nama barang dan jumlahnya lewat mikrofon, lalu daftar belanja langsung masuk ke nota.',
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
    year: '2026',
    domainLabel: 'Notara POS',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview antarmuka aplikasi kasir suara Notara',
  },
  {
    id: 'dompet-recap',
    number: '02',
    title: 'Dompet Recap',
    category: 'Aplikasi web offline',
    metricHighlight: 'Offline PWA',
    metricLabel: 'filter kategori & ekspor',
    summary:
      'Catatan pengeluaran pribadi berbentuk PWA yang tetap bisa dibuka saat tidak ada sinyal. Transaksi bisa disaring per kategori, dilihat lewat grafik bulanan, lalu disimpan sebagai gambar ringkasan.',
    stack: ['React', 'Vite', 'PWA', 'Recharts'],
    year: '2026',
    domainLabel: 'Dompet Recap PWA',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview antarmuka pelacak pengeluaran PWA Dompet Recap',
  },
  {
    id: 'repulse',
    number: '03',
    title: 'Repulse',
    category: 'Pencatat latihan gym',
    metricHighlight: 'Web Audio',
    metricLabel: 'timer & IndexedDB',
    summary:
      'Aplikasi pencatat set dan beban gym dengan rest timer mengambang yang tidak berhenti saat pindah menu. Suara alarm diputar lewat Web Audio API dan file audionya disimpan di IndexedDB.',
    stack: ['React', 'TypeScript', 'Web Audio API'],
    year: '2025',
    domainLabel: 'Repulse Web App',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview antarmuka pencatat latihan gym Repulse',
  },
  {
    id: 'ud-tresnojoyo',
    number: '04',
    title: 'UD Tresnojoyo',
    category: 'Website toko grosir',
    metricHighlight: 'Cloudflare',
    metricLabel: 'Pages & SEO',
    summary:
      'Website katalog dan pemesanan untuk grosir serta eceran semangka UD Tresnojoyo. Struktur SEO-nya dirapikan supaya mudah dicari di Google dan dirilis di Cloudflare Pages.',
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
    category: 'Photobooth browser',
    metricHighlight: 'Canvas 2D',
    metricLabel: 'WebRTC tanpa server',
    summary:
      'Photobooth web yang mengolah foto langsung di perangkat pengguna tanpa mengirim file ke server. Tangkapan kamera WebRTC diberi filter lalu digabung jadi photo strip lewat HTML5 Canvas.',
    stack: ['React', 'WebRTC', 'HTML5 Canvas'],
    year: '2025',
    domainLabel: 'GoPhotobooth',
    repoUrl: 'https://github.com/ardynansyah',
    screenshotAlt: 'Preview aplikasi kamera browser GoPhotobooth',
  },
]

export const STICKY_DISCIPLINES: readonly StickyDisciplineCard[] = [
  {
    id: 'core-frontend',
    index: '01',
    kicker: 'Komponen dan tipe data',
    title: 'Core Frontend',
    description:
      'Sebagian besar antarmuka saya bangun dengan React dan TypeScript strict tanpa any. Untuk grafis 2D seperti strip foto atau partikel, saya pakai HTML5 Canvas langsung.',
    icons: [
      { name: 'React', iconSrc: '/icons/tech/react.svg' },
      { name: 'TypeScript', iconSrc: '/icons/tech/typescript.svg' },
      { name: 'JavaScript', iconSrc: '/icons/tech/javascript.svg' },
      { name: 'HTML5', iconSrc: '/icons/tech/html5.svg' },
    ],
    caption: 'TypeScript strict · custom hooks · Canvas 2D',
  },
  {
    id: 'styling-motion',
    index: '02',
    kicker: 'Layout responsif dan animasi',
    title: 'Styling & Motion',
    description:
      'Styling memakai Tailwind CSS dengan layout yang dites dari layar 320px sampai desktop. Gerakan scroll dan transisi memakai GSAP serta Lenis dengan fokus pada transform dan opacity.',
    icons: [
      { name: 'Tailwind CSS', iconSrc: '/icons/tech/tailwindcss.svg' },
      { name: 'Framer Motion', iconSrc: '/icons/tech/framer.svg' },
      { name: 'CSS3', iconSrc: '/icons/tech/css3.svg' },
    ],
    caption: 'Tailwind CSS · GSAP · Lenis · reduced-motion',
  },
  {
    id: 'browser-apis',
    index: '03',
    kicker: 'Fitur bawaan browser',
    title: 'Browser APIs',
    description:
      'Kalau fitur cukup selesai di sisi klien, saya pakai API bawaan browser: WebRTC untuk kamera, Web Audio untuk alarm timer, serta IndexedDB dan cache PWA supaya tetap jalan offline.',
    icons: [
      { name: 'PWA', iconSrc: '/icons/tech/pwa.svg' },
      { name: 'WebRTC', iconSrc: '/icons/tech/webrtc.svg' },
      { name: 'Web Audio API', fallbackIcon: 'audio' },
      { name: 'IndexedDB', fallbackIcon: 'database' },
    ],
    caption: 'WebRTC · Web Audio · IndexedDB · PWA',
  },
  {
    id: 'tooling-deploy',
    index: '04',
    kicker: 'Build dan rilis',
    title: 'Tooling & Deploy',
    description:
      'Build proyek memakai Vite dengan pengecekan tsc dan oxlint sebelum commit ke Git. Rilis produksinya berjalan otomatis di Vercel dan Cloudflare Pages.',
    icons: [
      { name: 'Vite', iconSrc: '/icons/tech/vite.svg' },
      { name: 'Git', iconSrc: '/icons/tech/git.svg' },
      { name: 'GitHub', iconSrc: '/icons/tech/github.svg' },
      { name: 'Vercel', iconSrc: '/icons/tech/vercel.svg' },
      { name: 'Cloudflare Pages', iconSrc: '/icons/tech/cloudflarepages.svg' },
    ],
    caption: 'Vite · GitHub · Vercel · Cloudflare Pages',
  },
]

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    step: 'STEP 01',
    timeframe: 'Arsitektur',
    title: 'Susun data dan komponen',
    description:
      'Sebelum menulis tampilan, saya rapikan dulu bentuk data, tipe TypeScript, dan pembagian komponennya supaya gampang dikembangkan nanti.',
  },
  {
    step: 'STEP 02',
    timeframe: 'Implementasi',
    title: 'Kerjakan tampilan dan fitur',
    description:
      'Tampilan dikerjakan dengan Tailwind CSS, lalu fitur browser seperti WebRTC, Web Audio, atau IndexedDB disambungkan dan diuji langsung di perangkat.',
  },
  {
    step: 'STEP 03',
    timeframe: 'Produksi',
    title: 'Uji build lalu deploy',
    description:
      'Cek error TypeScript, linting, dan kerapian layar HP sampai desktop. Setelah build bersih, proyek langsung dirilis ke Vercel atau Cloudflare Pages.',
  },
]

export const ENGINEERING_METRICS: readonly EngineeringMetric[] = [
  {
    value: 5,
    suffix: '',
    label: 'Proyek web selesai',
    sublabel: 'Notara, Dompet Recap, Repulse, UD Tresnojoyo, GoPhotobooth',
  },
  {
    value: 100,
    suffix: '%',
    label: 'TypeScript strict',
    sublabel: 'Mode strict aktif tanpa any',
  },
  {
    value: 4,
    suffix: '',
    label: 'API browser dipakai',
    sublabel: 'Canvas, WebRTC, Web Audio, IndexedDB',
  },
  {
    value: 2,
    suffix: '',
    label: 'Platform deploy',
    sublabel: 'Vercel dan Cloudflare Pages',
  },
]

export const MANIFESTO_TEXT =
  'Saya membuat aplikasi web yang ringan, cepat dibuka di HP, dan langsung berjalan di browser dengan React serta TypeScript.'

export const MANIFESTO_ACCENT_WORDS: readonly string[] = [
  'ringan,',
  'cepat',
  'HP,',
  'browser',
  'React',
  'TypeScript.',
]

export const ENGINEERING_PRINCIPLES: readonly EngineeringPrinciple[] = [
  {
    code: 'P-01',
    title: 'Ringan dan cepat dibuka',
    description:
      'Library yang dipasang cuma yang benar-benar dipakai. Aset gambar dikompres dan animasi dibatasi di transform serta opacity supaya tetap lancar di HP biasa.',
    exampleNote: 'Dipakai di build Vite UD Tresnojoyo dan portofolio ini',
  },
  {
    code: 'P-02',
    title: 'TypeScript strict sejak awal',
    description:
      'Props, struktur data, dan state ditulis pakai strict mode tanpa any. Kalau ada data yang meleset, error-nya langsung ketahuan saat compile sebelum naik ke produksi.',
    exampleNote: 'Dipakai di state keranjang Notara dan timer Repulse',
  },
  {
    code: 'P-03',
    title: 'Maksimalkan API browser',
    description:
      'Kamera WebRTC, olah gambar Canvas, alarm Web Audio, sampai simpan data IndexedDB bisa langsung jalan di browser pengguna tanpa perlu server tambahan.',
    exampleNote: 'Dipakai di strip kamera GoPhotobooth dan alarm lokal Repulse',
  },
]

export const AWARD_CERTIFICATES: readonly AwardCertificate[] = [
  {
    id: 'gtnic-2026',
    label: 'Sertifikat 1',
    placement: 'Peserta · Web Development',
    competition: 'Garda Tech National Innovation Competition (GTNIC) 2026',
    organizer: 'Garda Tech',
    year: '14 November 2026',
    category: 'Web Development',
    summary:
      'Mengikuti lomba kategori Web Development bertema "Innovation for a Better Future" yang diadakan oleh Garda Tech.',
    isDummy: false,
    imageUrl: '/certificates/gtnic-2026.jpg',
    theme: {
      bgBase: '#0A0B0E',
      bgHighlight: '#111318',
      bgDeep: '#09090B',
      tone: 'dark',
    },
  },
  {
    id: 'sertifikat-2',
    label: 'Sertifikat 2',
    placement: 'Finalis · Frontend Challenge',
    competition: 'Hackathon Aplikasi Web Modern',
    organizer: 'Komunitas Developer Indonesia',
    year: '2025',
    category: 'Hackathon',
    summary: 'Slot sementara untuk sertifikat lomba berikutnya.',
    isDummy: true,
    imageUrl: '/certificates/dummy-cert-2.jpg',
    theme: {
      bgBase: '#113A40',
      bgHighlight: '#1A545C',
      bgDeep: '#0B282C',
      tone: 'cyan',
    },
  },
  {
    id: 'sertifikat-3',
    label: 'Sertifikat 3',
    placement: 'Best Technical Implementation',
    competition: 'Festival Inovasi Teknologi Web',
    organizer: 'Panitia Festival Teknologi',
    year: '2025',
    category: 'Inovasi Web',
    summary: 'Slot sementara untuk sertifikat lomba berikutnya.',
    isDummy: true,
    imageUrl: '/certificates/dummy-cert-3.jpg',
    theme: {
      bgBase: '#F4F6F6',
      bgHighlight: '#FAFAFA',
      bgDeep: '#ECEFEF',
      tone: 'light',
    },
  },
  {
    id: 'sertifikat-4',
    label: 'Sertifikat 4',
    placement: 'Peserta Terbaik · React Track',
    competition: 'Kompetisi Pemrograman Frontend',
    organizer: 'Penyelenggara Kompetisi Web',
    year: '2024',
    category: 'Frontend',
    summary: 'Slot sementara untuk sertifikat lomba berikutnya.',
    isDummy: true,
    imageUrl: '/certificates/dummy-cert-4.jpg',
    theme: {
      bgBase: '#0E0F13',
      bgHighlight: '#16181F',
      bgDeep: '#09090B',
      tone: 'dark',
    },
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
