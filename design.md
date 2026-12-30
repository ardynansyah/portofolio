# Design System & Architecture — Portofolio Muhammad Ardy Nansyah

Dokumen ini menjadi panduan utama arsitektur, token warna, tipografi, koreografi motion berbasis scroll, dan standar engineering untuk aplikasi web portofolio personal **Muhammad Ardy Nansyah (`ardynansyah.`)**.

---

## 1. Arah Visual & Posisi Profil

- **Gaya Desain:** Swiss Editorial Dark Mode dengan koreografi motion interaktif (*scroll-scrubbed shared-element flight*, *chaos-to-grid dot lattice*, *sticky stacking cards*, *kinetic marquee*, dan *scroll-lit typography*).
- **Posisi Profil:** Murni **Frontend Web Developer** (Jakarta, Indonesia). Fokus pada arsitektur antarmuka modern dengan React, TypeScript, Browser API native, dan performa tinggi.
- **Batasan Ketat:**
  - Tidak menggunakan gradasi warna ungu, efek neon glow berlebihan, glassmorphism berlebihan, maupun blob dekoratif generik.
  - Tidak memposisikan profil sebagai UI/UX Designer dan tidak mencantumkan tools desain UI/grafis.

---

## 2. Token Warna (*Color Tokens*)

| Token | Nilai Hex / RGBA | Peran |
| :--- | :--- | :--- |
| `--bg-primary` | `#09090B` | Latar belakang utama kanvas halaman (Zinc 950 / Obsidian) |
| `--bg-surface` | `#121215` | Permukaan kartu, panel preview proyek, kartu sticky, dan terminal diagram |
| `--bg-surface-elevated` | `#18181C` | Permukaan interaktif saat *hover* |
| `--border-subtle` | `rgba(39, 39, 42, 0.6)` (`#27272A` 60%) | Garis grid editorial, pemisah section, border kartu |
| `--border-active` | `#3F3F46` | Penegasan border saat elemen fokus atau *hover* |
| `--text-primary` | `#FAFAFA` | Headline, teks utama, tombol CTA utama |
| `--text-secondary` | `#A1A1AA` | Deskripsi proyek, paragraf bio, teks pendukung |
| `--text-muted` | `#71717A` | Metadata sekunder & indeks |
| `--accent` | `#64DFDF` | Crisp Cyan-Teal — aksen presisi untuk titik headline, scroll progress bar, marquee solid, pulsa SVG, garis timeline, kata kunci manifesto, dan border *hover* |

---

## 3. Aturan Tipografi

| Peran | Font Family | Weight | Sumber | Karakteristik & Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Headline** | `Clash Display` | `600`, `700` | Fontshare CDN | Wordmark, headline Hero (`Muhammad Ardy Nansyah.`), marquee raksasa, judul section, judul kartu sticky, dan angka metrik (`tracking-[-0.03em]`, `leading-[0.94–0.95]`). |
| **Body / UI** | `Satoshi` | `400`, `500`, `700` | Fontshare CDN | Navigasi, bio, deskripsi proyek, manifesto, tombol, dan teks UI (`14px–18px`). |
| **Monospace / Metadata** | `JetBrains Mono` | `400`, `500` | Google Fonts | Nomor urut (`01`–`05`), badge teknologi, indikator vertikal `CLARITY`, label step timeline, log terminal diagram, dan jam lokal Jakarta (`uppercase`, `tracking-widest`). |

---

## 4. Arsitektur Koreografi Motion & Komponen

1. **Smooth Inertia Scroll (`src/hooks/useSmoothScroll.ts`)**
   - Menggunakan `Lenis` (`duration: 1.12`, *smooth wheel*) agar seluruh animasi *scroll-scrubbed* terasa halus di 60–120fps. Otomatis nonaktif saat `prefers-reduced-motion: reduce`.
2. **Navbar + Top Scroll Progress Bar (`src/components/Navbar.tsx`)**
   - Sticky header minimalis: kiri `ardynansyah.` (`#64DFDF` dot), tengah navigasi (`Karya`, `Tech Stack`, `Proses`, `Tentang`, `Kontak`), kanan CTA pill solid `Hubungi →`.
   - Garis progress `2px` warna `#64DFDF` di tepi bawah navbar menggunakan `useScroll()` + `useSpring()`.
3. **Chaos → Ordered Dot Matrix Canvas (`src/components/ParticleCanvas.tsx`)**
   - HTML5 `<canvas>` 2D full-screen (`z-0`, `pointer-events-none`, *Retina DPR scaling*) dengan dua koordinat per partikel: posisi acak (*chaos starfield*) dan koordinat kisi teratur (*ordered dot lattice*).
   - Saat user scroll dari Hero ke `Karya Pilihan`, partikel berinterpolasi (`lerp`) membentuk grid teratur sekaligus menggerakkan indikator vertikal `CLARITY 000% → 100%` di tepi kanan desktop (`xl+`). Tetap mendukung *mouse repulsion* radius `130px` dan garis konstelasi tipis.
4. **Hero Hand Orbit → Flying Cards + Marquee + Selected Work (`src/components/HeroWorkShowcase.tsx`, `src/components/KineticMarquee.tsx`)**
   - **Hero Kiri:** `MaskedHeading` menampilkan **`Muhammad Ardy Nansyah.`** dengan titik `#64DFDF`, bio 2 baris sebagai Frontend Web Developer, dan dua tombol pill (`Lihat Karya →`, `GitHub ↗`).
   - **Hero Kanan (Tangan + Orbit Elips 3D) → Selected Work Grid (`#karya`):** Aset tangan transparan `/hand.png` masuk dari kanan bawah tanpa bingkai dengan gradasi fade di ujung pergelangan. Di atas cekungan telapak tangan, 5 kartu proyek (`Notara`, `Dompet Recap`, `Repulse`, `UD Tresnojoyo`, `GoPhotobooth`) dan 5 badge tech stack (`React`, `TypeScript`, `Tailwind`, `Vite`, `Framer`) terus **mengorbit dalam perspektif elips 3D** lengkap dengan *depth scaling*, *hover slowdown* `#64DFDF`, dan *drag horizontal* berinersia. Pada desktop (`>= 1024px`), begitu user scroll turun, 5 kartu proyek terlepas langsung dari posisi orbitnya secara *staggered*, membesar ke skala penuh, terbang melintasi `KineticMarquee`, lalu mendarat presisi ke slot masing-masing di grid `#karya` (3 kolom stagger + 2 kolom) dengan *handoff* mulus tanpa jeda.
   - **Kinetic Marquee:** Pita teks raksasa bergantian solid `#64DFDF` dan *outlined stroke* yang responsif terhadap kecepatan & arah scroll (`useVelocity`).
5. **Sticky Stacking Tech Stack + Animated SVG Schematics (`src/components/TechStackSticky.tsx`, `#tech-stack`)**
   - 4 kartu full-width (`Core Frontend`, `Styling & Motion`, `Browser APIs`, `Tooling & Deploy`) memakai `position: sticky` dengan offset bertingkat. Kartu di belakang mengecil (`scale`) dan meredup halus saat kartu berikutnya naik menumpuk.
   - Masing-masing kartu memuat diagram SVG teknis teranimasi (jalur pulsa sinyal komponen, kurva easing + token, runtime Web Audio/WebRTC/PWA, serta pipeline + terminal build).
6. **Scroll-Linked Step Timeline & Count-Up KPI (`src/components/ProcessMetrics.tsx`, `#proses`)**
   - Garis horizontal 3 langkah (`STEP 01 Arsitektur` → `STEP 02 Implementasi` → `STEP 03 Produksi`) terisi mengikuti scroll progress (`scaleX`), diikuti 4 angka metrik engineering (`05+`, `100%`, `60fps`, `04+`) yang menghitung naik saat masuk viewport.
7. **Scroll-Scrubbed Word-by-Word Manifesto (`src/components/AboutManifesto.tsx`, `#tentang`)**
   - Paragraf manifesto engineering menyala kata demi kata (`opacity: 0.18 → 1`) persis mengikuti scroll progress dengan kata kunci beraksen `#64DFDF`, diikuti 3 kartu prinsip engineering.
8. **Massive Masked-Reveal Footer (`src/components/Footer.tsx`, `#kontak`)**
   - Headline `"Mari bangun sesuatu yang tajam."`, tombol **Salin Email** sekali klik (`mardynansyah@gmail.com` → `"Tersalin!"`), grid tautan GitHub/Instagram/Email, serta hak cipta `© 2026 Muhammad Ardy Nansyah` dan jam lokal Jakarta (WIB) real-time.

---

## 5. Standar Kode & Aksesibilitas

- **Strict TypeScript:** `strict: true`, zero `any`, tipe eksplisit untuk seluruh konfigurasi geometri, scroll progress, partikel, dan data proyek.
- **Reduced Motion:** Root `App` dibungkus `<MotionConfig reducedMotion="user">`; `Lenis`, *flying cards*, *marquee*, *particle morph*, *count-up*, dan *word-by-word highlight* seluruhnya menghormati `prefers-reduced-motion: reduce`.
