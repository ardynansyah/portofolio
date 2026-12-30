import type { Project } from '../data/portfolio'

interface ProjectPreviewMockupProps {
  readonly project: Project
  readonly variant: 'deck' | 'editorial'
}

export function ProjectPreviewMockup({ project, variant }: ProjectPreviewMockupProps) {
  if (project.screenshotUrl) {
    return (
      <img
        src={project.screenshotUrl}
        alt={project.screenshotAlt}
        loading="lazy"
        className="h-full w-full object-cover object-top"
      />
    )
  }

  const isCompact = variant === 'deck'

  switch (project.id) {
    case 'notara':
      return <NotaraMockup compact={isCompact} />
    case 'dompet-recap':
      return <DompetRecapMockup compact={isCompact} />
    case 'repulse':
      return <RepulseMockup compact={isCompact} />
    case 'ud-tresnojoyo':
      return <UdTresnojoyoMockup compact={isCompact} />
    case 'gophotobooth':
      return <GoPhotoboothMockup compact={isCompact} />
  }
}

interface MockupProps {
  readonly compact: boolean
}

function NotaraMockup({ compact }: MockupProps) {
  const voiceBars = [32, 68, 95, 52, 84, 40, 74, 58, 90, 44, 62, 30]
  const items = [
    { name: 'Beras Pandan 5kg', qty: '1x', price: '74.000' },
    { name: 'Minyak Goreng 2L', qty: '2x', price: '72.000' },
    { name: 'Telur Ayam 1kg', qty: '1x', price: '29.000' },
  ]

  return (
    <div className="editorial-blueprint-grid flex h-full w-full flex-col justify-between bg-[#0C0C0F] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#64DFDF]" />
          <span className="font-mono-meta text-[10px] tracking-[0.12em] text-[#FAFAFA] uppercase">
            NOTARA POS
          </span>
        </div>
        <span className="font-mono-meta text-[10px] text-[#A1A1AA]">VOICE INPUT AKTIF</span>
      </div>

      <div className="my-3 border border-[#27272A]/80 bg-[#121215] p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono-meta text-[9px] tracking-[0.12em] text-[#A1A1AA] uppercase">
            TRANSKRIP SUARA
          </span>
          <div className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
            {voiceBars.map((barHeight, idx) => (
              <span
                key={idx}
                style={{ height: `${barHeight}%` }}
                className={`w-[2px] ${idx === 2 || idx === 8 ? 'bg-[#64DFDF]' : 'bg-[#FAFAFA]/70'}`}
              />
            ))}
          </div>
        </div>
        <p className="font-mono-meta text-[11px] leading-snug text-[#FAFAFA]">
          &ldquo;Beras 5 kilo satu, minyak 2 liter dua, telur sekilo.&rdquo;
        </p>
      </div>

      <div className="space-y-1.5 border border-[#27272A]/70 bg-[#111114] p-3">
        {(compact ? items.slice(0, 2) : items).map((row) => (
          <div
            key={row.name}
            className="flex items-center justify-between border-b border-[#27272A]/50 pb-1.5 text-[11px] last:border-b-0 last:pb-0"
          >
            <div className="flex items-center gap-2 text-[#E4E4E7]">
              <span className="font-mono-meta text-[10px] text-[#A1A1AA]">{row.qty}</span>
              <span className="truncate">{row.name}</span>
            </div>
            <span className="font-mono-meta tabular-nums text-[#FAFAFA]">Rp {row.price}</span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-[#27272A] pt-2">
          <span className="font-mono-meta text-[10px] tracking-[0.1em] text-[#A1A1AA] uppercase">
            TOTAL NOTA
          </span>
          <span className="font-mono-meta text-xs font-medium tabular-nums text-[#FAFAFA]">
            Rp 175.000
          </span>
        </div>
      </div>
    </div>
  )
}

function DompetRecapMockup({ compact }: MockupProps) {
  const categories = ['Semua', 'Makan', 'Transport', 'Tagihan']
  const chartData = [
    { label: 'MKN', height: 82, highlight: true },
    { label: 'TRN', height: 54, highlight: false },
    { label: 'TGH', height: 68, highlight: false },
    { label: 'KOP', height: 34, highlight: false },
    { label: 'LNN', height: 42, highlight: false },
  ]

  return (
    <div className="editorial-blueprint-grid flex h-full w-full flex-col justify-between bg-[#0C0C0F] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5">
        <span className="font-mono-meta text-[10px] tracking-[0.12em] text-[#FAFAFA] uppercase">
          DOMPET RECAP · PWA
        </span>
        <span className="border border-[#27272A] bg-[#121215] px-2 py-0.5 font-mono-meta text-[9px] text-[#A1A1AA]">
          OFFLINE READY
        </span>
      </div>

      <div className="my-2.5 flex flex-wrap gap-1.5">
        {categories.map((cat, idx) => (
          <span
            key={cat}
            className={`border px-2 py-0.5 font-mono-meta text-[10px] ${
              idx === 0
                ? 'border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B]'
                : 'border-[#27272A] bg-[#121215] text-[#A1A1AA]'
            }`}
          >
            {cat}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-3 border border-[#27272A]/80 bg-[#121215] p-3">
        <div className="col-span-6 flex flex-col justify-between">
          <div>
            <span className="font-mono-meta text-[9px] tracking-[0.1em] text-[#A1A1AA] uppercase">
              REKAP BULANAN
            </span>
            <p className="mt-1 font-mono-meta text-sm font-medium tabular-nums text-[#FAFAFA] sm:text-base">
              Rp 3.420.000
            </p>
          </div>
          {!compact && (
            <div className="mt-3 border-t border-[#27272A]/70 pt-2">
              <span className="font-mono-meta text-[9px] text-[#A1A1AA]">
                KARTU RINGKASAN · PNG
              </span>
            </div>
          )}
        </div>

        <div
          className="col-span-6 flex h-20 items-end justify-between gap-1.5 border-l border-[#27272A]/70 pl-3"
          aria-hidden="true"
        >
          {chartData.map((bar) => (
            <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div
                style={{ height: `${bar.height}%` }}
                className={`w-full ${bar.highlight ? 'bg-[#64DFDF]' : 'bg-[#FAFAFA]/75'}`}
              />
              <span className="font-mono-meta text-[8px] text-[#71717A]">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function RepulseMockup({ compact }: MockupProps) {
  const sets = [
    { num: '01', load: '60 kg', reps: '10 rep', done: true },
    { num: '02', load: '65 kg', reps: '8 rep', done: true },
    { num: '03', load: '65 kg', reps: '8 rep', done: false },
  ]

  return (
    <div className="editorial-blueprint-grid flex h-full w-full flex-col justify-between bg-[#0C0C0F] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5">
        <div>
          <span className="font-mono-meta text-[10px] tracking-[0.12em] text-[#FAFAFA] uppercase">
            REPULSE &middot; PUSH DAY
          </span>
        </div>
        <span className="font-mono-meta text-[10px] text-[#A1A1AA]">SET 3/4</span>
      </div>

      <div className="my-2.5 space-y-1.5">
        <p className="text-xs font-medium tracking-tight text-[#FAFAFA]">Incline Dumbbell Press</p>
        <div className="space-y-1">
          {(compact ? sets.slice(0, 2) : sets).map((set) => (
            <div
              key={set.num}
              className="flex items-center justify-between border border-[#27272A]/70 bg-[#121215] px-2.5 py-1.5 font-mono-meta text-[10px]"
            >
              <span className="text-[#71717A]">SET {set.num}</span>
              <span className="tabular-nums text-[#FAFAFA]">
                {set.load} × {set.reps}
              </span>
              <span className={set.done ? 'text-[#FAFAFA]' : 'text-[#64DFDF]'}>
                {set.done ? 'SELESAI' : 'AKTIF'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="border border-[#3F3F46] bg-[#141418] p-2.5">
        <div className="flex items-center justify-between">
          <div>
            <span className="block font-mono-meta text-[9px] tracking-[0.1em] text-[#A1A1AA] uppercase">
              FLOATING REST TIMER
            </span>
            <span className="font-mono-meta text-base font-medium tabular-nums text-[#FAFAFA]">
              01:24
            </span>
          </div>
          <div className="text-right font-mono-meta text-[9px] text-[#A1A1AA]">
            <span className="block text-[#FAFAFA]">WEB AUDIO API</span>
            <span>ALARM · INDEXEDDB</span>
          </div>
        </div>
        <div className="mt-2 h-[2px] w-full bg-[#27272A]">
          <div className="h-full w-2/3 bg-[#64DFDF]" />
        </div>
      </div>
    </div>
  )
}

function UdTresnojoyoMockup({ compact }: MockupProps) {
  return (
    <div className="editorial-blueprint-grid flex h-full w-full flex-col justify-between bg-[#0C0C0F] p-4 sm:p-5">
      <div className="flex items-center justify-between border border-[#27272A]/80 bg-[#121215] px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#52525B]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#52525B]" />
          <span className="font-mono-meta text-[10px] text-[#FAFAFA]">ud-tresnojoyo.com</span>
        </div>
        <span className="font-mono-meta text-[9px] text-[#A1A1AA]">CLOUDFLARE PAGES</span>
      </div>

      <div className="my-2.5 border border-[#27272A]/80 bg-[#121215] p-3">
        <span className="font-mono-meta text-[9px] tracking-[0.14em] text-[#64DFDF] uppercase">
          GROSIR &amp; ECERAN SEMANGKA
        </span>
        <p className="font-display mt-1 text-base font-bold tracking-tight text-[#FAFAFA] sm:text-lg">
          UD Tresnojoyo
        </p>
        {!compact && (
          <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">
            Distribusi harian semangka pilihan langsung dari petani ke pasar dan mitra ritel.
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="border border-[#27272A]/70 bg-[#111114] p-2">
          <span className="block font-mono-meta text-[8px] text-[#71717A] uppercase">GRADE</span>
          <span className="font-mono-meta text-[11px] text-[#FAFAFA]">Non-Biji A</span>
        </div>
        <div className="border border-[#27272A]/70 bg-[#111114] p-2">
          <span className="block font-mono-meta text-[8px] text-[#71717A] uppercase">SEO</span>
          <span className="font-mono-meta text-[11px] text-[#FAFAFA]">Terindeks</span>
        </div>
        <div className="border border-[#27272A]/70 bg-[#111114] p-2">
          <span className="block font-mono-meta text-[8px] text-[#71717A] uppercase">EDGE</span>
          <span className="font-mono-meta text-[11px] text-[#FAFAFA]">CDN Aktif</span>
        </div>
      </div>
    </div>
  )
}

function GoPhotoboothMockup({ compact }: MockupProps) {
  return (
    <div className="editorial-blueprint-grid flex h-full w-full flex-col justify-between bg-[#0C0C0F] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#64DFDF]" />
          <span className="font-mono-meta text-[10px] tracking-[0.12em] text-[#FAFAFA] uppercase">
            GOPHOTOBOOTH &middot; WEBRTC
          </span>
        </div>
        <span className="font-mono-meta text-[10px] text-[#A1A1AA]">CLIENT-SIDE</span>
      </div>

      <div className="my-2.5 grid flex-1 grid-cols-12 gap-2.5">
        <div className="relative col-span-8 flex flex-col justify-between border border-[#27272A] bg-[#121215] p-2.5">
          <div className="flex items-center justify-between font-mono-meta text-[9px] text-[#A1A1AA]">
            <span>CAM 01 · 1080P</span>
            <span>FILTER: MONO</span>
          </div>
          <div className="relative mx-auto my-2 h-14 w-20 border border-[#3F3F46] bg-[#18181C]">
            <span className="absolute -top-px -left-px h-2 w-2 border-t border-l border-[#FAFAFA]" />
            <span className="absolute -top-px -right-px h-2 w-2 border-t border-r border-[#FAFAFA]" />
            <span className="absolute -bottom-px -left-px h-2 w-2 border-b border-l border-[#FAFAFA]" />
            <span className="absolute -bottom-px -right-px h-2 w-2 border-b border-r border-[#FAFAFA]" />
            <span className="absolute inset-0 flex items-center justify-center font-mono-meta text-[10px] text-[#A1A1AA]">
              3 · 2 · 1
            </span>
          </div>
          <div className="flex items-center justify-between font-mono-meta text-[9px] text-[#71717A]">
            <span>RAW</span>
            <span className="text-[#FAFAFA]">B&amp;W</span>
            <span>GRAIN</span>
          </div>
        </div>

        <div className="col-span-4 flex flex-col justify-between border border-[#27272A] bg-[#FAFAFA] p-1.5">
          <div className="space-y-1">
            <div className="h-5 w-full bg-[#18181B]" />
            <div className="h-5 w-full bg-[#27272A]" />
            {!compact && <div className="h-5 w-full bg-[#18181B]" />}
          </div>
          <span className="mt-1 block text-center font-mono-meta text-[7px] font-medium tracking-[0.14em] text-[#09090B] uppercase">
            CANVAS STRIP
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between font-mono-meta text-[9px] text-[#A1A1AA]">
        <span>HTML5 CANVAS RENDER</span>
        <span className="text-[#FAFAFA]">ZERO UPLOAD</span>
      </div>
    </div>
  )
}
