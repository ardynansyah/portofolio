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
          <span className="text-[11px] font-medium text-[#FAFAFA]">Notara POS</span>
        </div>
        <span className="text-[10px] text-[#A1A1AA]">Input suara aktif</span>
      </div>

      <div className="my-3 rounded-md border border-[#27272A]/80 bg-[#121215] p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-medium text-[#A1A1AA]">Transkrip suara</span>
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
        <p className="text-xs leading-snug text-[#FAFAFA]">
          &ldquo;Beras 5 kilo satu, minyak 2 liter dua, telur sekilo.&rdquo;
        </p>
      </div>

      <div className="space-y-1.5 rounded-md border border-[#27272A]/70 bg-[#111114] p-3">
        {(compact ? items.slice(0, 2) : items).map((row) => (
          <div
            key={row.name}
            className="flex items-center justify-between border-b border-[#27272A]/50 pb-1.5 text-[11px] last:border-b-0 last:pb-0"
          >
            <div className="flex items-center gap-2 text-[#E4E4E7]">
              <span className="text-[10px] tabular-nums text-[#A1A1AA]">{row.qty}</span>
              <span className="truncate">{row.name}</span>
            </div>
            <span className="tabular-nums text-[#FAFAFA]">Rp {row.price}</span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-[#27272A] pt-2">
          <span className="text-[10px] font-medium text-[#A1A1AA]">Total nota</span>
          <span className="text-xs font-medium tabular-nums text-[#FAFAFA]">Rp 175.000</span>
        </div>
      </div>
    </div>
  )
}

function DompetRecapMockup({ compact }: MockupProps) {
  const categories = ['Semua', 'Makan', 'Transport', 'Tagihan']
  const chartData = [
    { label: 'Mkn', height: 82, highlight: true },
    { label: 'Trn', height: 54, highlight: false },
    { label: 'Tgh', height: 68, highlight: false },
    { label: 'Kop', height: 34, highlight: false },
    { label: 'Lnn', height: 42, highlight: false },
  ]

  return (
    <div className="editorial-blueprint-grid flex h-full w-full flex-col justify-between bg-[#0C0C0F] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5">
        <span className="text-[11px] font-medium text-[#FAFAFA]">Dompet Recap &middot; PWA</span>
        <span className="rounded border border-[#27272A] bg-[#121215] px-2 py-0.5 text-[10px] text-[#A1A1AA]">
          Siap offline
        </span>
      </div>

      <div className="my-2.5 flex flex-wrap gap-1.5">
        {categories.map((cat, idx) => (
          <span
            key={cat}
            className={`rounded border px-2 py-0.5 text-[10px] font-medium ${
              idx === 0
                ? 'border-[#FAFAFA] bg-[#FAFAFA] text-[#09090B]'
                : 'border-[#27272A] bg-[#121215] text-[#A1A1AA]'
            }`}
          >
            {cat}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-3 rounded-md border border-[#27272A]/80 bg-[#121215] p-3">
        <div className="col-span-6 flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-[#A1A1AA]">Rekap bulanan</span>
            <p className="mt-1 text-sm font-medium tabular-nums text-[#FAFAFA] sm:text-base">
              Rp 3.420.000
            </p>
          </div>
          {!compact && (
            <div className="mt-3 border-t border-[#27272A]/70 pt-2">
              <span className="text-[10px] text-[#A1A1AA]">Kartu ringkasan &middot; PNG</span>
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
                className={`w-full rounded-t-[2px] ${bar.highlight ? 'bg-[#64DFDF]' : 'bg-[#FAFAFA]/75'}`}
              />
              <span className="text-[9px] text-[#71717A]">{bar.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function RepulseMockup({ compact }: MockupProps) {
  const sets = [
    { num: '1', load: '60 kg', reps: '10 rep', done: true },
    { num: '2', load: '65 kg', reps: '8 rep', done: true },
    { num: '3', load: '65 kg', reps: '8 rep', done: false },
  ]

  return (
    <div className="editorial-blueprint-grid flex h-full w-full flex-col justify-between bg-[#0C0C0F] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5">
        <span className="text-[11px] font-medium text-[#FAFAFA]">Repulse &middot; Push Day</span>
        <span className="text-[10px] tabular-nums text-[#A1A1AA]">Set 3/4</span>
      </div>

      <div className="my-2.5 space-y-1.5">
        <p className="text-xs font-medium text-[#FAFAFA]">Incline Dumbbell Press</p>
        <div className="space-y-1">
          {(compact ? sets.slice(0, 2) : sets).map((set) => (
            <div
              key={set.num}
              className="flex items-center justify-between rounded border border-[#27272A]/70 bg-[#121215] px-2.5 py-1.5 text-[11px]"
            >
              <span className="text-[#71717A]">Set {set.num}</span>
              <span className="tabular-nums text-[#FAFAFA]">
                {set.load} &times; {set.reps}
              </span>
              <span className={`font-medium ${set.done ? 'text-[#FAFAFA]' : 'text-[#64DFDF]'}`}>
                {set.done ? 'Selesai' : 'Aktif'}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-md border border-[#3F3F46] bg-[#141418] p-2.5">
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-[10px] text-[#A1A1AA]">Floating rest timer</span>
            <span className="text-base font-medium tabular-nums text-[#FAFAFA]">01:24</span>
          </div>
          <div className="text-right text-[10px] text-[#A1A1AA]">
            <span className="block font-medium text-[#FAFAFA]">Web Audio API</span>
            <span>Alarm &middot; IndexedDB</span>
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
      <div className="flex items-center justify-between rounded border border-[#27272A]/80 bg-[#121215] px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#52525B]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#52525B]" />
          <span className="text-[11px] font-medium text-[#FAFAFA]">ud-tresnojoyo.com</span>
        </div>
        <span className="text-[10px] text-[#A1A1AA]">Cloudflare Pages</span>
      </div>

      <div className="my-2.5 rounded-md border border-[#27272A]/80 bg-[#121215] p-3">
        <span className="text-[10px] font-medium text-[#64DFDF]">Grosir dan eceran semangka</span>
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
        <div className="rounded border border-[#27272A]/70 bg-[#111114] p-2">
          <span className="block text-[9px] text-[#71717A]">Grade</span>
          <span className="text-[11px] font-medium text-[#FAFAFA]">Non-Biji A</span>
        </div>
        <div className="rounded border border-[#27272A]/70 bg-[#111114] p-2">
          <span className="block text-[9px] text-[#71717A]">SEO</span>
          <span className="text-[11px] font-medium text-[#FAFAFA]">Terindeks</span>
        </div>
        <div className="rounded border border-[#27272A]/70 bg-[#111114] p-2">
          <span className="block text-[9px] text-[#71717A]">Edge</span>
          <span className="text-[11px] font-medium text-[#FAFAFA]">CDN Aktif</span>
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
          <span className="text-[11px] font-medium text-[#FAFAFA]">GoPhotobooth &middot; WebRTC</span>
        </div>
        <span className="text-[10px] text-[#A1A1AA]">Client-side</span>
      </div>

      <div className="my-2.5 grid flex-1 grid-cols-12 gap-2.5">
        <div className="relative col-span-8 flex flex-col justify-between rounded-md border border-[#27272A] bg-[#121215] p-2.5">
          <div className="flex items-center justify-between text-[10px] text-[#A1A1AA]">
            <span>Cam 01 &middot; 1080p</span>
            <span>Filter: Mono</span>
          </div>
          <div className="relative mx-auto my-2 h-14 w-20 border border-[#3F3F46] bg-[#18181C]">
            <span className="absolute -top-px -left-px h-2 w-2 border-t border-l border-[#FAFAFA]" />
            <span className="absolute -top-px -right-px h-2 w-2 border-t border-r border-[#FAFAFA]" />
            <span className="absolute -bottom-px -left-px h-2 w-2 border-b border-l border-[#FAFAFA]" />
            <span className="absolute -bottom-px -right-px h-2 w-2 border-b border-r border-[#FAFAFA]" />
            <span className="absolute inset-0 flex items-center justify-center text-[11px] tabular-nums text-[#A1A1AA]">
              3 &middot; 2 &middot; 1
            </span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#71717A]">
            <span>Raw</span>
            <span className="font-medium text-[#FAFAFA]">B&amp;W</span>
            <span>Grain</span>
          </div>
        </div>

        <div className="col-span-4 flex flex-col justify-between rounded border border-[#27272A] bg-[#FAFAFA] p-1.5">
          <div className="space-y-1">
            <div className="h-5 w-full bg-[#18181B]" />
            <div className="h-5 w-full bg-[#27272A]" />
            {!compact && <div className="h-5 w-full bg-[#18181B]" />}
          </div>
          <span className="mt-1 block text-center text-[8px] font-medium text-[#09090B]">
            Canvas strip
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[10px] text-[#A1A1AA]">
        <span>Render HTML5 Canvas</span>
        <span className="font-medium text-[#FAFAFA]">Tanpa upload</span>
      </div>
    </div>
  )
}
