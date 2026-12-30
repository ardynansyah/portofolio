# Design System & Architecture: Portofolio Muhammad Ardy Nansyah

Panduan struktur halaman, token warna, tipografi, animasi, dan standar penulisan anti-slop untuk aplikasi web portofolio personal **Muhammad Ardy Nansyah (`ardynansyah.`)**.

---

## 1. Arah Desain & Posisi Profil

- **Gaya Desain:** Swiss Editorial Dark Mode berbasis grid dengan animasi scroll terukur (*hand orbit to grid flight*, *chaos-to-grid dot lattice*, *sticky stacking cards*, *velocity marquee*, dan *word-by-word glass magnifier*).
- **Posisi Profil:** Murni **Frontend Web Developer** di Jakarta, Indonesia. Fokus pada pengembangan aplikasi web dengan React, TypeScript, Tailwind CSS, dan API bawaan browser (Canvas, WebRTC, Web Audio, IndexedDB, PWA).
- **Skill Workspace:** Dilengkapi skill `unslop` di `.agents/skills/unslop/` (dari `heydamir/unslop`, CC BY 4.0) sebagai acuan audit visual dan copywriting.
- **Batasan Ketat:**
  - Tanpa gradasi warna ungu, neon glow, maupun blob dekoratif generik.
  - Tanpa klaim peran UI/UX Designer dan tanpa penyebutan tools desain UI/grafis.
  - Copywriting lugas tanpa buzzword AI, tanpa pola *"bukan sekadar X, melainkan Y"*, tanpa em dash (`—`), tanpa tanda seru pada teks UI, dan tanpa penomoran dekoratif (`01 //`, `STEP 01`, `P-01`).

---

## 2. Token Warna

| Token | Nilai Hex / RGBA | Peran |
| :--- | :--- | :--- |
| `--bg-primary` | `#09090B` | Latar belakang utama halaman (Zinc 950 / Obsidian) |
| `--bg-surface` | `#121215` | Permukaan kartu, panel preview proyek, kartu sticky, dan terminal diagram |
| `--bg-surface-elevated` | `#18181C` | Permukaan saat *hover* |
| `--border-subtle` | `rgba(39, 39, 42, 0.6)` (`#27272A` 60%) | Garis pemisah section dan border kartu |
| `--border-active` | `#3F3F46` | Penegasan border saat elemen fokus atau *hover* |
| `--text-primary` | `#FAFAFA` | Headline, teks utama, tombol CTA utama |
| `--text-secondary` | `#A1A1AA` | Deskripsi proyek, bio, teks pendukung |
| `--text-muted` | `#71717A` | Metadata dan label sekunder |
| `--accent` | `#64DFDF` | Cyan-Teal sebagai aksen tunggal untuk titik headline, scroll progress bar, marquee solid, sinyal SVG, garis timeline, kata kunci manifesto, dan border *hover* |

---

## 3. Aturan Tipografi

| Peran | Font Family | Weight | Sumber | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Headline** | `Clash Display` | `600`, `700` | Fontshare CDN | Wordmark, headline Hero (`Muhammad Ardy Nansyah.`), marquee, judul section, judul kartu sticky, dan angka ringkasan (`tracking-[-0.03em]`, `leading-[0.94–0.95]`). |
| **Body / UI** | `Satoshi` | `400`, `500`, `700` | Fontshare CDN | Navigasi, bio, deskripsi proyek, pernyataan di Tentang, tombol, dan teks UI (`14px–18px`). |
| **Monospace / Metadata** | `JetBrains Mono` | `400`, `500` | Google Fonts | Label kategori, tag teknologi, indikator `CLARITY`, log terminal diagram, dan jam lokal Jakarta (`tabular-nums`). |

---

## 4. Arsitektur Komponen & Animasi

1. **Smooth Scroll (`src/hooks/useSmoothScroll.ts`)**
   - Menggunakan `Lenis` (`duration: 1.12`) dengan penonaktifan otomatis saat `prefers-reduced-motion: reduce`.
2. **Navbar + Scroll Progress Bar (`src/components/Navbar.tsx`)**
   - Sticky header minimalis: kiri `ardynansyah.`, tengah navigasi (`Karya`, `Tech Stack`, `Proses`, `Tentang`, `Kontak`), kanan CTA `Hubungi →`, dilengkapi garis progress `2px` warna `#64DFDF` di tepi bawah.
3. **Chaos → Ordered Dot Matrix Canvas (`src/components/ParticleCanvas.tsx`)**
   - HTML5 `<canvas>` 2D full-screen (`z-0`, `pointer-events-none`, *Retina DPR scaling*) yang menginterpolasi partikel acak di Hero menjadi kisi dot-matrix teratur saat scroll ke `Karya pilihan`, disertai indikator vertikal `CLARITY 000% → 100%` di tepi kanan desktop serta *mouse repulsion*.
4. **Hero Hand Orbit → Flying Cards + Marquee + Karya Pilihan (`src/components/HeroWorkShowcase.tsx`, `src/components/KineticMarquee.tsx`)**
   - **Hero Kiri:** `MaskedHeading` menampilkan `Muhammad Ardy Nansyah.`, bio singkat spesifik peran dan stack, serta dua tombol (`Lihat Karya →` dan `GitHub ↗`).
   - **Hero Kanan → Grid `#karya`:** Aset tangan transparan `/hand.png` masuk dari kanan bawah tanpa bingkai dengan fade pada ujung pergelangan. Lima kartu proyek (**Notara**, **Dompet Recap**, **Repulse**, **UD Tresnojoyo**, **GoPhotobooth**) dan lima badge tech stack mengorbit di atas telapak tangan. Saat scroll pada desktop (`>= 1024px`), kartu proyek terlepas dari orbit secara bertahap, terbang melintasi `KineticMarquee`, dan mendarat presisi ke grid `#karya`.
5. **Full-Bleed Book-Tab Stacking Sheets (`src/components/TechStackSticky.tsx`, `#tech-stack`)**
   - Empat halaman sticky penuh selebar viewport (`w-full`, tanpa spasi tepi kiri-kanan) dengan penanda tab pembatas buku melengkung (*S-curve SVG shoulder*) yang bergeser berurutan di tepi atas (`Core Frontend`, `Styling & Motion`, `Browser APIs`, `Tooling & Deploy`) serta empat diagram SVG teknis.
6. **Alur Kerja & Ringkasan Fakta (`src/components/ProcessMetrics.tsx`, `#proses`)**
   - Garis progress horizontal 3 tahap (`Arsitektur`, `Implementasi`, `Produksi`) diikuti empat angka faktual (`5` proyek, `100%` TypeScript strict, `4` API browser, `2` platform rilis) dalam format integer seragam (`tabular-nums`).
7. **Pernyataan & Kaca Pembesar Glassmorphism (`src/components/AboutManifesto.tsx`, `#tentang`)**
   - Teks pernyataan menyala kata demi kata mengikuti scroll sambil dilintasi lensa kaca pembesar glassmorphism bulat (`1.28x` optical zoom), diikuti atribusi profil dan tiga kartu prinsip kerja.
8. **Footer & Kontak (`src/components/Footer.tsx`, `#kontak`)**
   - Ajakan kontak langsung (`Butuh Frontend Web Developer?`), tombol **Salin Email** (`mardynansyah@gmail.com` → `Email tersalin`), tautan GitHub, Instagram, Email, hak cipta `© 2026 Muhammad Ardy Nansyah`, serta jam Jakarta (WIB) real-time.

---

## 5. Standar Kode & Aksesibilitas

- **Strict TypeScript:** `strict: true`, tanpa `any`, tipe eksplisit untuk seluruh konfigurasi geometri, scroll, partikel, dan data proyek.
- **Reduced Motion:** Root `App` dibungkus `<MotionConfig reducedMotion="user">`; `Lenis`, animasi orbit/flight, marquee, morphing partikel, count-up, dan kaca pembesar seluruhnya menghormati `prefers-reduced-motion: reduce`.
