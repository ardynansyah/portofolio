# Design System & Architecture — Portofolio Muhammad Ardy Nansyah

Dokumen ini menjadi panduan utama arsitektur, token visual, aturan tipografi, adegan 3D interaktif, dan standar engineering untuk aplikasi web portofolio personal **Muhammad Ardy Nansyah (`ardynansyah.`)**.

---

## 1. Arah Visual & Posisi Profil

- **Gaya Desain:** Swiss Editorial Dark Mode — tajam, terstruktur berbasis grid 12 kolom dengan garis tipis (*hairline borders*), minimalis, kontras tinggi, dan berorientasi pada kualitas *engineering*.
- **Posisi Profil:** Murni **Frontend Web Developer** (Jakarta, Indonesia). Fokus pada arsitektur antarmuka modern dengan React, TypeScript, performa web, dan kualitas implementasi kode.
- **Batasan Ketat (Dilarang):**
  - Tidak menggunakan gradasi warna ungu atau aksen neon/cyberpunk.
  - Tidak menggunakan efek *neon glow*, *drop shadow* berpendar, atau *glassmorphism* berlebihan.
  - Tidak menggunakan *blob* dekoratif generik bergaya template SaaS.
  - Tidak memposisikan profil sebagai UI/UX Designer dan tidak mencantumkan tools desain grafis/UI pada daftar keahlian maupun teks profil.

---

## 2. Token Warna (*Color Tokens*)

Seluruh antarmuka dibangun di atas spektrum monokrom gelap berpresisi tinggi dengan satu aksen fungsional.

| Token | Nilai Hex / RGBA | Peran |
| :--- | :--- | :--- |
| `--bg-primary` | `#09090B` | Latar belakang utama kanvas halaman (Zinc 950 / Obsidian) |
| `--bg-surface` | `#121215` | Permukaan kartu, panel preview proyek, kartu 3D, dan kontainer sekunder |
| `--bg-surface-elevated` | `#18181C` | Permukaan interaktif saat *hover* |
| `--border-subtle` | `rgba(39, 39, 42, 0.6)` (`#27272A` 60%) | Garis grid editorial, pemisah section, border kartu |
| `--border-active` | `#3F3F46` | Penegasan border saat elemen fokus atau *hover* |
| `--text-primary` | `#FAFAFA` | Headline, teks utama, tombol CTA utama |
| `--text-secondary` | `#A1A1AA` | Deskripsi proyek, paragraf bio, teks pendukung |
| `--text-muted` | `#71717A` | Metadata sekunder, penanda struktur non-utama |
| `--accent` | `#FF4D00` | International Orange — digunakan secara hemat untuk indikator status aktif (`● TERSEDIA`), titik penekanan akhir headline, titik pusat orbit 3D, dan border aksen *hover* |

**Aturan Rasio Aksen:** `#FF4D00` tidak pernah dipakai sebagai latar besar atau blok penuh. Fungsinya sebatas penanda presisi (*precision indicator*).

---

## 3. Aturan Tipografi

Tiga keluarga font dimuat di `index.html` — **Clash Display** & **Satoshi** melalui Fontshare CDN, serta **JetBrains Mono** melalui Google Fonts:

| Peran | Font Family | Weight | Sumber | Karakteristik & Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Headline** | `Clash Display` | `600`, `700` | Fontshare CDN | Wordmark, headline Hero (`tracking-[-0.03em]`, `leading-[0.95]`), judul section, judul proyek, dan CTA besar Footer. |
| **Body / UI** | `Satoshi` | `400`, `500`, `700` | Fontshare CDN | Navigasi, bio, deskripsi proyek, daftar keahlian teknis, tombol, dan teks UI (`14px–18px`, `line-height: 1.55–1.65`). |
| **Monospace / Metadata** | `JetBrains Mono` | `400`, `500` | Google Fonts | Kicker, badge status (`● TERSEDIA`), angka indeks (`01`–`05`), badge teknologi, label HUD 3D (`uppercase`, `tracking-widest`), dan jam lokal Jakarta. |

---

## 4. Sistem Grid & Arsitektur Layout

- **Kontainer Editorial:** `max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12` untuk menjaga keselarasan tepi kiri dan kanan yang identik di seluruh section.
- **Pemisah Struktural:** Setiap section dipisahkan secara tegas oleh garis tipis `1px` (`border-[#27272A]/60`).
- **Struktur Section & Anchor Navigasi:**
  1. **`Navbar` (`src/components/Navbar.tsx`)** — Sticky header minimalis (`bg-[#09090B]/90`, `border-b border-[#27272A]/60`). Kiri: wordmark `ardynansyah.` huruf kecil bold tanpa ikon. Tengah: navigasi `Karya` (`#karya`), `Tech Stack` (`#tech-stack`), `Tentang` (`#tentang`), `Kontak` (`#kontak`). Kanan: badge monospace `● TERSEDIA` + tombol CTA pill putih solid `Hubungi →`. Dilengkapi menu drawer responsif di mobile.
  2. **`Hero` (`src/components/Hero.tsx`)** — Grid asimetris 12 kolom (`lg:grid-cols-12`), bertumpuk rapi di layar kecil.
     - **Kolom Kiri (`lg:col-span-7`):** Kicker monospace, headline `Clash Display` `"Antarmuka cepat, rapi, dan fungsional."` dengan titik akhir `#FF4D00`, bio 2 baris tentang Muhammad Ardy Nansyah, dua tombol aksi (`Lihat Karya →` dan `GitHub`), serta strip metadata ringkas.
     - **Kolom Kanan (`lg:col-span-5`):** `HandOrbit3D` — visualisasi orbit 3D interaktif melayang di atas tangan menengadah.
  3. **`SelectedWork` (`src/components/SelectedWork.tsx`, `#karya`)** — Daftar 5 proyek pilihan bergaya editorial berbasis grid garis tipis:
     - `01` **Notara** — Kasir & asisten toko berbasis suara untuk operasional UMKM/warung.
     - `02` **Dompet Recap** — PWA pelacak pengeluaran pribadi dengan filter kategori dan kartu ringkasan siap dibagikan.
     - `03` **Repulse** — Pencatat latihan gym dengan floating rest timer Web Audio API dan alarm kustom via IndexedDB.
     - `04` **UD Tresnojoyo** — Website komersial di Cloudflare Pages (`ud-tresnojoyo.com`) untuk supplier grosir dan eceran semangka.
     - `05` **GoPhotobooth** — Aplikasi photobooth web client-side dengan WebRTC, rendering strip HTML5 Canvas, dan filter kustom.
     - Setiap proyek dilengkapi preview mockup dark/monokrom melalui `ProjectPreviewMockup.tsx` dan properti opsional `screenshotUrl` di `src/data/portfolio.ts` agar mudah diganti tangkapan layar asli.
  4. **`TechStack` (`src/components/TechStack.tsx`, `#tech-stack`)** — Grid 3 kolom bergaris tipis bergaya Swiss:
     - **Core Frontend:** React, TypeScript, JavaScript (ES6+), HTML5 / Canvas
     - **Styling & Animasi:** Tailwind CSS, Framer Motion, Layout Responsif & Editorial
     - **Tooling & Deployment:** Vite, Git & GitHub, Vercel, Cloudflare Pages
  5. **`About` (`src/components/About.tsx`, `#tentang`)** — Ringkasan pendekatan *frontend engineering*, standar performa, arsitektur komponen, dan domisili operasional Jakarta, ID.
  6. **`Footer` (`src/components/Footer.tsx`, `#kontak`)** — Headline kolaborasi `"Mari bangun sesuatu yang tajam."`, tombol **Salin Email** sekali klik untuk `mardynansyah@gmail.com` dengan notifikasi instan `"Tersalin!"`, tautan GitHub, Instagram, dan Email, serta bottom bar berisi hak cipta `© 2026 Muhammad Ardy Nansyah` dan jam lokal Jakarta (WIB) real-time.

---

## 5. Spesifikasi 3D Orbit Interaktif (`src/components/HandOrbit3D.tsx`)

Dibangun menggunakan `three`, `@react-three/fiber`, dan `@react-three/drei`:

- **Komposisi & Layering:**
  - Lapisan dasar (`z-10`): Gambar tangan menengadah berformat PNG transparan dari `/hand.png` (`public/hand.png`) di sisi kanan-bawah kontainer, disesuaikan dengan *brightness/contrast tuning* dark mode (`brightness-[0.86] contrast-[1.12] saturate-[0.88]`).
  - *Fallback:* Jika `public/hand.png` belum tersedia, komponen menampilkan siluet SVG tangan menengadah bergaya dark blueprint agar komposisi tetap utuh tanpa merusak layout.
  - Lapisan vignette (`z-15`): *Gradient mask* gelap halus dari sisi bawah dan kanan menuju `#09090B` agar pergelangan tangan menyatu mulus dengan latar belakang.
  - Lapisan 3D (`z-20`): `<Canvas gl={{ alpha: true, antialias: true }}>` transparan dengan kamera perspektif miring (`position: [0, 2.25, 7.6]`, `fov: 37`) melayang tepat di atas telapak tangan, dilindungi `WebGLErrorBoundary` agar aman jika konteks WebGL tidak tersedia.
- **Lintasan & Objek Orbit:**
  - **2 Cincin Elips Minimalis:** Dua `THREE.LineLoop` tipis warna `#FAFAFA` (`opacity: 0.17` pada orbit dalam, `0.13` pada orbit luar) dengan sudut kemiringan berbeda.
  - **Orbit Utama (4 Kartu Mini Proyek):** **Notara**, **Dompet Recap**, **Repulse**, dan **UD Tresnojoyo** dirender menggunakan `<Html transform sprite center>` bertema dark Swiss (`#121215`, border `#27272A`, teks tajam) dengan *depth scaling* dan *opacity* alami sesuai kedalaman sumbu Z.
  - **Orbit Luar (5 Node Tech Stack):** **React**, **TypeScript**, **Tailwind**, **Vite**, dan **Framer** berputar berlawanan arah secara perlahan dengan *floating bobbing* sinusoidal lembut.
- **Interaksi & Fisika:**
  - **Auto-Orbit:** Seluruh kartu dan badge berputar kontinu secara halus secara default.
  - **Hover:** Kecepatan orbit melambat drastis secara mulus (*smooth lerp*), kartu/badge yang di-hover sedikit membesar dan mendapat border aksen `#FF4D00`. Klik kartu proyek langsung menggulir mulus ke baris proyek terkait di `#karya`.
  - **Drag Horizontal:** Pengguna dapat menyeret (*drag*) secara horizontal untuk memutar orbit manual; saat dilepas, kecepatan sudut mengalami *inertia/damping* mulus sebelum kembali ke kecepatan *auto-orbit*.
- **HUD Metadata Monospace (`z-30`):**
  - Kiri atas: `PROJECTS & TECH STACK`
  - Kiri bawah: `MOTION // INTERACTIVE 3D` (`MOTION // REDUCED` saat reduced motion aktif)
  - Kanan bawah: `DRAG OR HOVER TO SPIN`
- **Responsivitas & Aksesibilitas:**
  - `ResizeObserver` menyesuaikan skala rig 3D (`rigScale` dari `0.56` di layar sempit hingga `0.96` di desktop) agar tidak terpotong di layar mobile.
  - Menghormati `prefers-reduced-motion: reduce` dengan menghentikan *auto-orbit* dan *bobbing* otomatis.

---

## 6. Spesifikasi Background Partikel (`src/components/ParticleCanvas.tsx`)

- **Implementasi:** HTML5 `<canvas>` 2D API murni tanpa library eksternal (`fixed inset-0 z-0 pointer-events-none`).
- **Event & Retina:** Mendengarkan `mousemove`, `mouseleave`, dan `resize` di `window` dengan scaling `window.devicePixelRatio` (maks `2x`).
- **Partikel:** `75` titik di desktop (`>= 768px`), `35` titik di mobile (`< 768px`), ukuran `1px–2px`, warna `#FAFAFA` (`opacity: 0.15–0.45`), drift pelan saat idle.
- **Interaksi Mouse:** Radius `130px` mendorong partikel secara halus (*repulsion* + *damping* `0.92`) dan menarik garis tipis `rgba(250, 250, 250, 0.08)` antar partikel di sekitar kursor.
- **Reduced Motion & Cleanup:** Menggambar frame statis bila `prefers-reduced-motion: reduce` aktif, serta membersihkan `requestAnimationFrame` dan seluruh event listener saat *unmount*.

---

## 7. Standar Animasi & Produksi

- **Kurva Gerak Global (Framer Motion):** `cubic-bezier(0.22, 1, 0.36, 1)` dibungkus `<MotionConfig reducedMotion="user">` pada `src/App.tsx`.
- **TypeScript Ketat:** `strict: true`, zero `any`, tipe eksplisit untuk seluruh data, props komponen, state fisika drag, dan struktur scene Three.js.
- **Aksesibilitas:** Skip-to-content link, fokus keyboard jelas (`focus-visible:outline-[#FF4D00]`), hierarki heading teratur (`h1` → `h2` → `h3`), serta ukuran sentuh ramah mobile (`min-h-[44px]`).
