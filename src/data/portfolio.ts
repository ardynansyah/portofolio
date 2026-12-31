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
  readonly backHeading: string
  readonly description: string
  readonly exampleNote: string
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
    category: 'Kasir & Asisten Suara',
    metricHighlight: 'Voice POS',
    metricLabel: 'input transaksi warung',
    summary:
      'Kasir web dan asisten toko berbasis perintah suara untuk warung. Penjual cukup menyebut nama barang dan jumlah agar langsung tercatat ke nota.',
    engineeringNote:
      'Input keranjang lewat perintah suara, perhitungan total nota deterministik, dan tampilan kasir yang cepat dipakai di layar kecil.',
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
    category: 'Progressive Web App',
    metricHighlight: 'Offline PWA',
    metricLabel: 'filter kategori & ekspor',
    summary:
      'PWA pencatat pengeluaran pribadi yang tetap jalan saat offline. Pengguna bisa menyaring transaksi per kategori, membaca grafik Recharts, dan menyimpan kartu ringkasan bulanan.',
    engineeringNote:
      'Penyimpanan lokal offline-first, grafik pengeluaran dengan Recharts, dan ekspor kartu ringkasan siap bagikan.',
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
    category: 'Pencatat Latihan Gym',
    metricHighlight: 'Web Audio',
    metricLabel: 'timer & IndexedDB',
    summary:
      'Pencatat set dan beban latihan gym dengan floating rest timer yang tetap berjalan saat berpindah gerakan. Alarm dibangkitkan lewat Web Audio API dengan file audio kustom di IndexedDB.',
    engineeringNote:
      'Rest timer persisten antar latihan, sintesis sinyal suara lewat Web Audio API, dan simpan file alarm kustom di IndexedDB.',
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
    category: 'Website Komersial',
    metricHighlight: 'Cloudflare',
    metricLabel: 'Pages & SEO teknis',
    summary:
      'Website katalog dan pemesanan untuk supplier grosir dan eceran semangka di ud-tresnojoyo.com. Dibangun dengan React, Vite, dan metadata SEO teknis lalu dirilis di Cloudflare Pages.',
    engineeringNote:
      'Halaman katalog ringan dengan metadata SEO teknis dan akses langsung ke kontak pemesanan grosir.',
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
    metricLabel: 'WebRTC tanpa server',
    summary:
      'Photobooth web yang memproses foto sepenuhnya di browser tanpa upload ke server. Kamera diambil lewat WebRTC, diberi filter piksel kustom, lalu disusun menjadi photo strip lewat HTML5 Canvas.',
    engineeringNote:
      'Pemrosesan frame kamera langsung di browser menggunakan WebRTC, filter piksel kustom, dan render strip resolusi tinggi di HTML5 Canvas.',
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
    kicker: 'Komponen dan kontrak tipe',
    title: 'Core Frontend',
    description:
      'Menulis komponen React dengan TypeScript strict tanpa any, custom hooks untuk logika state, dan manipulasi grafis 2D langsung lewat HTML5 Canvas.',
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
      'Menyusun layout responsif dari layar 320px hingga desktop dengan Tailwind CSS, serta animasi scroll GSAP dan Lenis yang hanya menganimasikan transform dan opacity.',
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
      'Memakai langsung API browser tanpa bergantung pada server tambahan: tangkapan kamera WebRTC, audio timer Web Audio API, penyimpanan lokal IndexedDB, dan cache offline PWA.',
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
    kicker: 'Build dan rilis produksi',
    title: 'Tooling & Deploy',
    description:
      'Bundling dengan Vite, pengecekan tipe tsc dan oxlint sebelum commit di Git, lalu deploy otomatis ke Vercel dan Cloudflare Pages.',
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
    title: 'Tipe data dan struktur komponen',
    description:
      'Menentukan bentuk state, antarmuka TypeScript, dan pembagian komponen terlebih dahulu supaya fitur mudah ditambah tanpa merusak bagian lain.',
  },
  {
    step: 'STEP 02',
    timeframe: 'Implementasi',
    title: 'Bangun UI dan logika browser',
    description:
      'Menyusun tampilan responsif dengan Tailwind CSS, menyambungkan WebRTC, Web Audio, atau IndexedDB sesuai kebutuhan fitur, dan menambahkan transisi yang fungsional.',
  },
  {
    step: 'STEP 03',
    timeframe: 'Produksi',
    title: 'Cek build dan rilis',
    description:
      'Menjalankan pengecekan tipe, linting, dan uji tampilan dari layar 320px hingga desktop sebelum di-deploy ke Vercel atau Cloudflare Pages.',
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
    sublabel: 'Kontrak tipe eksplisit tanpa any',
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
    label: 'Platform rilis aktif',
    sublabel: 'Vercel dan Cloudflare Pages',
  },
]

export const MANIFESTO_TEXT =
  'Saya membangun aplikasi web dengan React, TypeScript, dan API bawaan browser: dari kasir suara untuk warung, pencatat pengeluaran offline, sampai photobooth kamera tanpa server.'

export const MANIFESTO_ACCENT_WORDS: readonly string[] = [
  'React,',
  'TypeScript,',
  'kasir',
  'suara',
  'offline,',
  'tanpa',
  'server.',
]

export const ENGINEERING_PRINCIPLES: readonly EngineeringPrinciple[] = [
  {
    code: 'P-01',
    title: 'Bundle ringan dan cepat dimuat',
    backHeading: 'Cara diterapkan',
    description:
      'Memilih dependensi seperlunya, mengompres aset gambar, dan menjaga animasi hanya memakai transform dan opacity agar tetap lancar di ponsel kelas menengah.',
    exampleNote: 'Diterapkan pada build Vite di UD Tresnojoyo dan portofolio ini',
  },
  {
    code: 'P-02',
    title: 'Kontrak tipe jelas di TypeScript',
    backHeading: 'Cara diterapkan',
    description:
      'Setiap props komponen, struktur data, dan state ditulis dalam strict mode sehingga bug tertangkap saat kompilasi sebelum sampai ke pengguna.',
    exampleNote: 'Diterapkan pada state keranjang Notara dan timer Repulse',
  },
  {
    code: 'P-03',
    title: 'Kerjakan di browser bila memungkinkan',
    backHeading: 'Cara diterapkan',
    description:
      'Tugas seperti tangkapan kamera WebRTC, olah gambar Canvas, alarm Web Audio, dan simpan data IndexedDB dijalankan langsung di sisi klien tanpa biaya server tambahan.',
    exampleNote: 'Diterapkan pada strip kamera GoPhotobooth dan alarm lokal Repulse',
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
      'Berpartisipasi pada kategori lomba Web Development dengan tema "Innovation for a Better Future" yang diselenggarakan oleh Garda Tech.',
    isDummy: false,
    imageUrl: '/certificates/gtnic-2026.jpg',
  },
  {
    id: 'sertifikat-2',
    label: 'Sertifikat 2',
    placement: 'Finalis · Frontend Challenge',
    competition: 'Hackathon Aplikasi Web Modern',
    organizer: 'Komunitas Developer Indonesia',
    year: '2025',
    category: 'Hackathon',
    summary:
      'Template sertifikat dummy kedua untuk kebutuhan tampilan meja putar. Siap diganti dengan data dan scan sertifikat asli.',
    isDummy: true,
  },
  {
    id: 'sertifikat-3',
    label: 'Sertifikat 3',
    placement: 'Best Technical Implementation',
    competition: 'Festival Inovasi Teknologi Web',
    organizer: 'Panitia Festival Teknologi',
    year: '2025',
    category: 'Inovasi Web',
    summary:
      'Template sertifikat dummy ketiga yang mengikuti rotasi setengah lingkaran di sisi kanan saat halaman digulir.',
    isDummy: true,
  },
  {
    id: 'sertifikat-4',
    label: 'Sertifikat 4',
    placement: 'Peserta Terbaik · React Track',
    competition: 'Kompetisi Pemrograman Frontend',
    organizer: 'Penyelenggara Kompetisi Web',
    year: '2024',
    category: 'Frontend',
    summary:
      'Template sertifikat dummy keempat. Dapat ditambah, dikurangi, atau diisi foto sertifikat lomba asli kapan saja.',
    isDummy: true,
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
