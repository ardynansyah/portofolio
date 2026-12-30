import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import {
  STICKY_DISCIPLINES,
  type DisciplineSchematicId,
  type StickyDisciplineCard,
} from '../data/portfolio'
import { MaskedHeading } from './MaskedHeading'

function DisciplineSchematic({ id }: { readonly id: DisciplineSchematicId }) {
  switch (id) {
    case 'core-frontend':
      return (
        <div className="relative flex w-full max-w-[360px] flex-col items-center">
          <svg
            viewBox="0 0 360 190"
            fill="none"
            className="h-auto w-full"
            aria-hidden="true"
          >
            {/* Jalur alur data dari root ke 3 cabang lalu menyatu ke output render */}
            <path
              id="cf-path-top"
              d="M36 95 C80 95, 92 38, 138 38 L224 38 C264 38, 280 95, 324 95"
              stroke="#27272A"
              strokeWidth="1.25"
            />
            <path
              id="cf-path-mid"
              d="M36 95 L324 95"
              stroke="#3F3F46"
              strokeWidth="1.25"
            />
            <path
              id="cf-path-bot"
              d="M36 95 C80 95, 92 152, 138 152 L224 152 C264 152, 280 95, 324 95"
              stroke="#27272A"
              strokeWidth="1.25"
            />

            {/* Jalur aktif aksen #64DFDF */}
            <path
              d="M224 38 C264 38, 280 95, 324 95"
              stroke="#64DFDF"
              strokeOpacity="0.55"
              strokeWidth="1.25"
            />
            <path
              d="M224 152 C264 152, 280 95, 324 95"
              stroke="#64DFDF"
              strokeOpacity="0.55"
              strokeWidth="1.25"
            />

            {/* Node kotak modul */}
            <rect x="132" y="20" width="96" height="36" rx="6" fill="#0C0C0F" stroke="#3F3F46" />
            <text x="180" y="42" textAnchor="middle" fill="#A1A1AA" fontSize="10" fontFamily="JetBrains Mono, monospace">
              REACT UI
            </text>

            <rect x="132" y="77" width="96" height="36" rx="6" fill="#121215" stroke="#64DFDF" strokeOpacity="0.7" />
            <text x="180" y="99" textAnchor="middle" fill="#FAFAFA" fontSize="10" fontFamily="JetBrains Mono, monospace">
              STRICT TS
            </text>

            <rect x="132" y="134" width="96" height="36" rx="6" fill="#0C0C0F" stroke="#3F3F46" />
            <text x="180" y="156" textAnchor="middle" fill="#A1A1AA" fontSize="10" fontFamily="JetBrains Mono, monospace">
              HOOKS
            </text>

            {/* Titik input & output */}
            <circle cx="36" cy="95" r="5" fill="#121215" stroke="#52525B" strokeWidth="1.5" />
            <circle cx="324" cy="95" r="5.5" fill="#64DFDF" />
            <text x="304" y="80" textAnchor="end" fill="#71717A" fontSize="9" fontFamily="JetBrains Mono, monospace">
              render
            </text>

            {/* Pulsa sinyal berjalan di sepanjang jalur */}
            <circle r="3" fill="#64DFDF">
              <animateMotion dur="3.4s" repeatCount="indefinite" path="M36 95 C80 95, 92 38, 138 38 L224 38 C264 38, 280 95, 324 95" />
            </circle>
            <circle r="2.8" fill="#FAFAFA" fillOpacity="0.85">
              <animateMotion dur="2.8s" begin="0.8s" repeatCount="indefinite" path="M36 95 L324 95" />
            </circle>
            <circle r="3" fill="#64DFDF">
              <animateMotion dur="3.8s" begin="1.4s" repeatCount="indefinite" path="M36 95 C80 95, 92 152, 138 152 L224 152 C264 152, 280 95, 324 95" />
            </circle>
          </svg>
        </div>
      )

    case 'styling-motion':
      return (
        <div className="w-full max-w-[360px] space-y-3">
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-6 rounded-lg border border-[#27272A] bg-[#0C0C0F] p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono-meta text-[9px] tracking-widest text-[#71717A] uppercase">
                  EASING
                </span>
                <span className="font-mono-meta text-[9px] text-[#64DFDF]">0.22, 1</span>
              </div>
              <svg viewBox="0 0 120 62" fill="none" className="mt-2 h-14 w-full" aria-hidden="true">
                <line x1="6" y1="54" x2="114" y2="54" stroke="#27272A" strokeDasharray="3 3" />
                <line x1="6" y1="8" x2="114" y2="8" stroke="#27272A" strokeDasharray="3 3" />
                <path
                  d="M8 54 C30 54, 44 8, 112 8"
                  stroke="#64DFDF"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
                <circle r="3.5" fill="#FAFAFA">
                  <animateMotion dur="2.6s" repeatCount="indefinite" path="M8 54 C30 54, 44 8, 112 8" />
                </circle>
              </svg>
            </div>

            <div className="col-span-6 flex flex-col justify-between rounded-lg border border-[#27272A] bg-[#0C0C0F] p-3">
              <span className="font-mono-meta text-[9px] tracking-widest text-[#71717A] uppercase">
                TOKENS
              </span>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-6 w-6 rounded-full border border-[#3F3F46] bg-[#09090B]" />
                <span className="h-6 w-6 rounded-full border border-[#3F3F46] bg-[#18181C]" />
                <span className="h-6 w-6 rounded-full bg-[#FAFAFA]" />
                <span className="h-6 w-6 rounded-full bg-[#64DFDF]" />
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#18181C]">
                <motion.div
                  animate={{ x: ['-40%', '120%'] }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="h-full w-1/2 rounded-full bg-[#64DFDF]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[#27272A] bg-[#0C0C0F] px-4 py-3">
            <span className="font-display text-3xl font-bold tracking-[-0.03em] text-[#FAFAFA]">
              Aa
            </span>
            <div className="space-y-1.5 text-right font-mono-meta text-[9px] tracking-widest text-[#A1A1AA] uppercase">
              <p className="text-[#FAFAFA]">CLASH DISPLAY // SATOSHI</p>
              <p>12-COL SWISS EDITORIAL GRID</p>
            </div>
          </div>
        </div>
      )

    case 'browser-apis':
      return (
        <div className="w-full max-w-[360px] rounded-lg border border-[#27272A] bg-[#0C0C0F] p-4">
          <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5 font-mono-meta text-[9px] tracking-widest uppercase">
            <span className="text-[#FAFAFA]">RUNTIME // NATIVE APIS</span>
            <span className="text-[#64DFDF]">60FPS</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {/* Web Audio API bars */}
            <div className="rounded border border-[#27272A]/80 bg-[#121215] p-2.5">
              <span className="block font-mono-meta text-[8px] tracking-widest text-[#71717A] uppercase">
                AUDIO
              </span>
              <div className="mt-3 flex h-9 items-end justify-between gap-1" aria-hidden="true">
                {[0.4, 0.9, 0.55, 1, 0.65].map((scale, idx) => (
                  <motion.span
                    key={idx}
                    animate={{ scaleY: [scale * 0.45, scale, scale * 0.55] }}
                    transition={{
                      duration: 1.4 + idx * 0.18,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{ originY: 1 }}
                    className={`h-full w-1.5 rounded-[1px] ${idx === 3 ? 'bg-[#64DFDF]' : 'bg-[#FAFAFA]/75'}`}
                  />
                ))}
              </div>
            </div>

            {/* WebRTC viewfinder */}
            <div className="rounded border border-[#27272A]/80 bg-[#121215] p-2.5">
              <span className="block font-mono-meta text-[8px] tracking-widest text-[#71717A] uppercase">
                WEBRTC
              </span>
              <div className="relative mx-auto mt-3 flex h-9 w-12 items-center justify-center border border-[#3F3F46]">
                <span className="absolute -top-px -left-px h-2 w-2 border-t border-l border-[#64DFDF]" />
                <span className="absolute -right-px -bottom-px h-2 w-2 border-r border-b border-[#64DFDF]" />
                <span className="h-2 w-2 rounded-full bg-[#64DFDF]" />
              </div>
            </div>

            {/* PWA & IndexedDB */}
            <div className="rounded border border-[#27272A]/80 bg-[#121215] p-2.5">
              <span className="block font-mono-meta text-[8px] tracking-widest text-[#71717A] uppercase">
                IDB / PWA
              </span>
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full rounded-full bg-[#27272A]">
                  <div className="h-full w-4/5 rounded-full bg-[#64DFDF]" />
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#27272A]">
                  <div className="h-full w-3/5 rounded-full bg-[#FAFAFA]/75" />
                </div>
                <span className="block font-mono-meta text-[8px] text-[#A1A1AA]">CACHED</span>
              </div>
            </div>
          </div>
        </div>
      )

    case 'tooling-deploy':
      return (
        <div className="grid w-full max-w-[380px] grid-cols-12 items-center gap-3">
          {/* Pipeline langkah kiri */}
          <div className="col-span-5 space-y-2 font-mono-meta text-[9px] tracking-widest uppercase">
            <div className="rounded-md border border-[#27272A] bg-[#0C0C0F] px-3 py-2 text-[#A1A1AA]">
              01 · TSC
            </div>
            <div className="rounded-md border border-[#64DFDF]/50 bg-[#0C0C0F] px-3 py-2 text-[#FAFAFA]">
              02 · VITE
            </div>
            <div className="rounded-md border border-[#64DFDF] bg-[#64DFDF]/10 px-3 py-2 text-[#64DFDF]">
              03 · EDGE
            </div>
          </div>

          {/* Terminal log kanan (terinspirasi frame 00:12.000) */}
          <div className="col-span-7 rounded-lg border border-[#27272A] bg-[#0C0C0F] p-3.5 font-mono-meta text-[10px]">
            <div className="mb-2.5 flex items-center justify-between border-b border-[#27272A]/70 pb-1.5 text-[9px] text-[#71717A]">
              <span>terminal</span>
              <span className="text-[#64DFDF]">● READY</span>
            </div>
            <div className="space-y-1.5 leading-relaxed">
              <p className="text-[#A1A1AA]">&gt; vite build --prod</p>
              <p className="text-[#A1A1AA]">
                &gt; tsc -b ....... <span className="text-[#FAFAFA]">ok</span>
              </p>
              <p className="text-[#A1A1AA]">
                &gt; oxlint ....... <span className="text-[#FAFAFA]">ok</span>
              </p>
              <p className="text-[#64DFDF]">✓ deployed to edge</p>
            </div>
            <div className="mt-3 h-[2px] w-full overflow-hidden bg-[#27272A]">
              <motion.div
                animate={{ scaleX: [0.15, 1, 0.15] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                style={{ originX: 0 }}
                className="h-full w-full bg-[#64DFDF]"
              />
            </div>
          </div>
        </div>
      )
  }
}

interface StickyCardRowProps {
  readonly card: StickyDisciplineCard
  readonly index: number
  readonly total: number
  readonly progress: MotionValue<number>
}

function StickyCardRow({ card, index, total, progress }: StickyCardRowProps) {
  const step = 1 / total
  const rangeStart = index * step
  const rangeEnd = Math.min(1, (index + 1.15) * step)
  const targetScale = 1 - (total - 1 - index) * 0.035

  const scale = useTransform(progress, [rangeStart, rangeEnd], [1, targetScale])
  const veilOpacity = useTransform(progress, [rangeStart, rangeEnd], [0, 0.42])

  return (
    <div
      className="sticky mb-8 last:mb-0"
      style={{
        top: `${84 + index * 20}px`,
        zIndex: 10 + index,
      }}
    >
      <motion.article
        style={{ scale }}
        className="relative overflow-hidden rounded-2xl border border-[#27272A]/85 bg-[#121215] p-6 shadow-[0_-18px_48px_-20px_rgba(0,0,0,0.92)] will-change-transform sm:p-10 lg:p-12"
      >
        {/* Subtle corner dot-matrix texture */}
        <div
          aria-hidden="true"
          className="card-dot-matrix pointer-events-none absolute top-0 right-0 h-56 w-64 opacity-40 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]"
        />

        {/* Dimming veil saat kartu berikutnya menumpuk di atas */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: veilOpacity }}
          className="pointer-events-none absolute inset-0 z-20 bg-[#09090B]"
        />

        <div className="relative z-10 flex min-h-[360px] flex-col justify-between gap-10 sm:min-h-[410px]">
          {/* Baris atas: kicker & indeks */}
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase">
              {card.kicker}
            </p>
            <span className="font-mono-meta text-xs tracking-widest text-[#64DFDF]">
              /{card.index}
            </span>
          </div>

          {/* Baris tengah: Judul raksasa kiri + Diagram SVG teknis kanan */}
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <MaskedHeading
                as="h3"
                lines={[card.title]}
                className="text-[clamp(2.3rem,5.4vw,4.7rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA]"
              />
            </div>

            <div className="flex flex-col items-start lg:col-span-5 lg:items-end">
              <DisciplineSchematic id={card.id} />
              <span className="mt-3 font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
                {card.caption}
              </span>
            </div>
          </div>

          {/* Baris bawah: Deskripsi kiri + Tag teknologi kanan */}
          <div className="flex flex-col justify-between gap-6 border-t border-[#27272A]/60 pt-6 lg:flex-row lg:items-end">
            <p className="max-w-[46ch] text-sm leading-[1.65] text-[#A1A1AA] sm:text-base">
              {card.description}
            </p>

            <ul
              aria-label={`Teknologi ${card.title}`}
              className="flex flex-wrap gap-2 lg:justify-end"
            >
              {card.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full border border-[#27272A] bg-[#09090B]/80 px-3.5 py-1.5 font-mono-meta text-[11px] tracking-wider text-[#E4E4E7] transition-colors hover:border-[#64DFDF]/70 hover:text-[#64DFDF]"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.article>
    </div>
  )
}

export function TechStackSticky() {
  const stackRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ['start start', 'end end'],
  })

  return (
    <section
      id="tech-stack"
      aria-labelledby="tech-stack-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        {/* Header section */}
        <div className="mb-14 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-meta text-[11px] tracking-widest text-[#64DFDF] uppercase">
              02 // TECH STACK &amp; FOKUS TEKNIS
            </p>
            <MaskedHeading
              as="h2"
              id="tech-stack-heading"
              lines={['Perangkat kerja yang', 'teruji di produksi']}
              accentDot
              className="mt-3 text-[clamp(2rem,4.6vw,3.75rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
            />
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="max-w-[42ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-base lg:ml-auto">
              Empat pilar frontend engineering—dari struktur tipe ketat hingga koreografi motion
              dan rilis edge.
            </p>
          </div>
        </div>

        {/* Kontainer Sticky Stacking Cards */}
        <div ref={stackRef} className="relative pb-6">
          {STICKY_DISCIPLINES.map((card, index) => (
            <StickyCardRow
              key={card.id}
              card={card}
              index={index}
              total={STICKY_DISCIPLINES.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
