import { useEffect, useRef } from 'react'
import { AudioLines, Database } from 'lucide-react'
import {
  STICKY_DISCIPLINES,
  type DisciplineSchematicId,
  type StickyDisciplineCard,
  type TechStackIconItem,
} from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { MaskedHeading } from './MaskedHeading'

// Warna permukaan bertingkat halus agar batas antar tab buku tetap terbaca saat bertumpuk
const SHEET_BACKGROUNDS: readonly string[] = [
  '#111114',
  '#141418',
  '#17171C',
  '#1A1A20',
]

// Offset horizontal terukur agar tiap tab langsung berlayer rapat di bahu tab sebelumnya tanpa celah kosong
const TAB_OFFSET_CLASSES: readonly string[] = [
  'ml-0',
  'ml-[34px] sm:ml-[144px] lg:ml-[184px]',
  'ml-[68px] sm:ml-[296px] lg:ml-[384px]',
  'ml-[102px] sm:ml-[448px] lg:ml-[584px]',
]

function DisciplineSchematic({
  id,
  reducedMotion,
}: {
  readonly id: DisciplineSchematicId
  readonly reducedMotion: boolean
}) {
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || reducedMotion) return

    const tweens: gsap.core.Tween[] = []
    const ctx = gsap.context(() => {
      const sweepEl = root.querySelector<HTMLElement>('[data-gsap-sweep]')
      if (sweepEl) {
        tweens.push(
          gsap.fromTo(
            sweepEl,
            { xPercent: -40 },
            {
              xPercent: 120,
              duration: 2.8,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              paused: true,
            },
          ),
        )
      }

      const barEls = root.querySelectorAll<HTMLElement>('[data-gsap-bar]')
      barEls.forEach((bar, idx) => {
        const peak = Number(bar.dataset.peak ?? '0.8')
        tweens.push(
          gsap.fromTo(
            bar,
            { scaleY: peak * 0.45, transformOrigin: 'bottom center' },
            {
              scaleY: peak,
              duration: 0.75 + idx * 0.12,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              paused: true,
            },
          ),
        )
      })

      const progressEl = root.querySelector<HTMLElement>('[data-gsap-progress]')
      if (progressEl) {
        tweens.push(
          gsap.fromTo(
            progressEl,
            { scaleX: 0.15, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 1.6,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              paused: true,
            },
          ),
        )
      }
    }, root)

    // Jalankan animasi diagram hanya saat terlihat di layar agar hemat CPU/GPU
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false
        tweens.forEach((tw) => {
          if (visible) tw.play()
          else tw.pause()
        })
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(root)

    return () => {
      observer.disconnect()
      ctx.revert()
    }
  }, [id, reducedMotion])

  switch (id) {
    case 'core-frontend':
      return (
        <div ref={rootRef} className="relative flex w-full max-w-[380px] flex-col items-center">
          <svg
            viewBox="0 0 360 190"
            fill="none"
            className="h-auto w-full"
            aria-hidden="true"
          >
            <path
              d="M36 95 C80 95, 92 38, 138 38 L224 38 C264 38, 280 95, 324 95"
              stroke="#27272A"
              strokeWidth="1.25"
            />
            <path d="M36 95 L324 95" stroke="#3F3F46" strokeWidth="1.25" />
            <path
              d="M36 95 C80 95, 92 152, 138 152 L224 152 C264 152, 280 95, 324 95"
              stroke="#27272A"
              strokeWidth="1.25"
            />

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

            <rect x="132" y="20" width="96" height="36" rx="6" fill="#0C0C0F" stroke="#3F3F46" />
            <text
              x="180"
              y="42"
              textAnchor="middle"
              fill="#A1A1AA"
              fontSize="11"
              fontWeight="500"
              fontFamily="var(--font-sans)"
            >
              React UI
            </text>

            <rect
              x="132"
              y="77"
              width="96"
              height="36"
              rx="6"
              fill="#121215"
              stroke="#64DFDF"
              strokeOpacity="0.7"
            />
            <text
              x="180"
              y="99"
              textAnchor="middle"
              fill="#FAFAFA"
              fontSize="11"
              fontWeight="500"
              fontFamily="var(--font-sans)"
            >
              Strict TS
            </text>

            <rect x="132" y="134" width="96" height="36" rx="6" fill="#0C0C0F" stroke="#3F3F46" />
            <text
              x="180"
              y="156"
              textAnchor="middle"
              fill="#A1A1AA"
              fontSize="11"
              fontWeight="500"
              fontFamily="var(--font-sans)"
            >
              Hooks
            </text>

            <circle cx="36" cy="95" r="5" fill="#121215" stroke="#52525B" strokeWidth="1.5" />
            <circle cx="324" cy="95" r="5.5" fill="#64DFDF" />
            <text
              x="304"
              y="80"
              textAnchor="end"
              fill="#71717A"
              fontSize="10"
              fontFamily="var(--font-sans)"
            >
              render
            </text>

            <circle r="3" fill="#64DFDF">
              <animateMotion
                dur="3.4s"
                repeatCount="indefinite"
                path="M36 95 C80 95, 92 38, 138 38 L224 38 C264 38, 280 95, 324 95"
              />
            </circle>
            <circle r="2.8" fill="#FAFAFA" fillOpacity="0.85">
              <animateMotion dur="2.8s" begin="0.8s" repeatCount="indefinite" path="M36 95 L324 95" />
            </circle>
            <circle r="3" fill="#64DFDF">
              <animateMotion
                dur="3.8s"
                begin="1.4s"
                repeatCount="indefinite"
                path="M36 95 C80 95, 92 152, 138 152 L224 152 C264 152, 280 95, 324 95"
              />
            </circle>
          </svg>
        </div>
      )

    case 'styling-motion':
      return (
        <div ref={rootRef} className="w-full max-w-[380px] space-y-3">
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-6 rounded-lg border border-[#27272A] bg-[#0C0C0F] p-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#71717A]">Easing</span>
                <span className="text-[11px] font-medium tabular-nums text-[#64DFDF]">0.22, 1</span>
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
              <span className="text-[11px] font-medium text-[#71717A]">Tokens</span>
              <div className="mt-2 flex items-center gap-2">
                <span className="h-6 w-6 rounded-full border border-[#3F3F46] bg-[#09090B]" />
                <span className="h-6 w-6 rounded-full border border-[#3F3F46] bg-[#18181C]" />
                <span className="h-6 w-6 rounded-full bg-[#FAFAFA]" />
                <span className="h-6 w-6 rounded-full bg-[#64DFDF]" />
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#18181C]">
                <div
                  data-gsap-sweep=""
                  className="h-full w-1/2 rounded-full bg-[#64DFDF] will-change-transform"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-[#27272A] bg-[#0C0C0F] px-4 py-3">
            <span className="font-display text-3xl font-bold tracking-[-0.03em] text-[#FAFAFA]">
              Aa
            </span>
            <div className="space-y-0.5 text-right text-[11px] text-[#A1A1AA]">
              <p className="font-medium text-[#FAFAFA]">Clash Display &middot; System Sans</p>
              <p>Grid editorial 12 kolom</p>
            </div>
          </div>
        </div>
      )

    case 'browser-apis':
      return (
        <div ref={rootRef} className="w-full max-w-[380px] rounded-lg border border-[#27272A] bg-[#0C0C0F] p-4">
          <div className="flex items-center justify-between border-b border-[#27272A]/80 pb-2.5 text-[11px] font-medium">
            <span className="text-[#FAFAFA]">Runtime &middot; Native APIs</span>
            <span className="tabular-nums text-[#64DFDF]">60 fps</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded border border-[#27272A]/80 bg-[#121215] p-2.5">
              <span className="block text-[10px] font-medium text-[#71717A]">Audio</span>
              <div className="mt-3 flex h-9 items-end justify-between gap-1" aria-hidden="true">
                {[0.4, 0.9, 0.55, 1, 0.65].map((scale, idx) => (
                  <span
                    key={idx}
                    data-gsap-bar=""
                    data-peak={String(scale)}
                    style={{ transform: `scaleY(${scale})`, transformOrigin: 'bottom center' }}
                    className={`h-full w-1.5 rounded-[1px] will-change-transform ${idx === 3 ? 'bg-[#64DFDF]' : 'bg-[#FAFAFA]/75'}`}
                  />
                ))}
              </div>
            </div>

            <div className="rounded border border-[#27272A]/80 bg-[#121215] p-2.5">
              <span className="block text-[10px] font-medium text-[#71717A]">WebRTC</span>
              <div className="relative mx-auto mt-3 flex h-9 w-12 items-center justify-center border border-[#3F3F46]">
                <span className="absolute -top-px -left-px h-2 w-2 border-t border-l border-[#64DFDF]" />
                <span className="absolute -right-px -bottom-px h-2 w-2 border-r border-b border-[#64DFDF]" />
                <span className="h-2 w-2 rounded-full bg-[#64DFDF]" />
              </div>
            </div>

            <div className="rounded border border-[#27272A]/80 bg-[#121215] p-2.5">
              <span className="block text-[10px] font-medium text-[#71717A]">IDB / PWA</span>
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full rounded-full bg-[#27272A]">
                  <div className="h-full w-4/5 rounded-full bg-[#64DFDF]" />
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#27272A]">
                  <div className="h-full w-3/5 rounded-full bg-[#FAFAFA]/75" />
                </div>
                <span className="block text-[10px] text-[#A1A1AA]">Tersimpan</span>
              </div>
            </div>
          </div>
        </div>
      )

    case 'tooling-deploy':
      return (
        <div ref={rootRef} className="grid w-full max-w-[390px] grid-cols-12 items-center gap-3">
          <div className="col-span-5 space-y-2 text-xs font-medium">
            <div className="rounded-md border border-[#27272A] bg-[#0C0C0F] px-3 py-2 text-[#A1A1AA]">
              TypeScript
            </div>
            <div className="rounded-md border border-[#64DFDF]/50 bg-[#0C0C0F] px-3 py-2 text-[#FAFAFA]">
              Vite
            </div>
            <div className="rounded-md border border-[#64DFDF] bg-[#64DFDF]/10 px-3 py-2 text-[#64DFDF]">
              Edge
            </div>
          </div>

          <div className="col-span-7 rounded-lg border border-[#27272A] bg-[#0C0C0F] p-3.5 text-[11px]">
            <div className="mb-2.5 flex items-center justify-between border-b border-[#27272A]/70 pb-1.5 text-[10px] text-[#71717A]">
              <span>Build log</span>
              <span className="font-medium text-[#64DFDF]">Siap</span>
            </div>
            <div className="space-y-1.5 leading-relaxed">
              <p className="text-[#A1A1AA]">vite build --prod</p>
              <p className="text-[#A1A1AA]">
                tsc -b &middot; <span className="text-[#FAFAFA]">lolos</span>
              </p>
              <p className="text-[#A1A1AA]">
                oxlint &middot; <span className="text-[#FAFAFA]">lolos</span>
              </p>
              <p className="font-medium text-[#64DFDF]">Terbit ke edge</p>
            </div>
            <div className="mt-3 h-[2px] w-full overflow-hidden bg-[#27272A]">
              <div
                data-gsap-progress=""
                className="h-full w-full origin-left bg-[#64DFDF] will-change-transform"
              />
            </div>
          </div>
        </div>
      )
  }
}

function TechIconBadge({ item }: { readonly item: TechStackIconItem }) {
  return (
    <li className="group/icon relative flex items-center justify-center">
      {item.iconSrc ? (
        <img
          src={item.iconSrc}
          alt={item.name}
          title={item.name}
          width={32}
          height={32}
          loading="lazy"
          className="h-7 w-7 object-contain opacity-90 transition-[opacity,transform] duration-150 group-hover/icon:-translate-y-0.5 group-hover/icon:opacity-100 sm:h-8 sm:w-8"
        />
      ) : item.fallbackIcon === 'audio' ? (
        <AudioLines
          aria-label={item.name}
          className="h-7 w-7 text-[#64DFDF] opacity-90 transition-[opacity,transform] duration-150 group-hover/icon:-translate-y-0.5 group-hover/icon:opacity-100 sm:h-8 sm:w-8"
          strokeWidth={1.6}
        />
      ) : (
        <Database
          aria-label={item.name}
          className="h-7 w-7 text-[#FAFAFA] opacity-85 transition-[opacity,transform] duration-150 group-hover/icon:-translate-y-0.5 group-hover/icon:opacity-100 sm:h-8 sm:w-8"
          strokeWidth={1.6}
        />
      )}

      <span
        role="tooltip"
        className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 rounded bg-[#09090B] px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-[#FAFAFA] opacity-0 ring-1 ring-[#27272A] transition-opacity duration-150 group-hover/icon:opacity-100"
      >
        {item.name}
      </span>
    </li>
  )
}

interface TabShoulderProps {
  readonly side: 'left' | 'right'
  readonly fill: string
}

/**
 * Kurva bahu S-curve pembatas buku/folder yang menyambung mulus
 * antara bibir tab atas dengan garis tepi atas halaman kartu.
 */
function TabShoulder({ side, fill }: TabShoulderProps) {
  if (side === 'right') {
    return (
      <svg
        viewBox="0 0 40 48"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-full w-6 shrink-0 sm:w-8 lg:w-10"
      >
        <path d="M 0 0 L 6 0 C 20 0, 20 48, 40 48 L 0 48 Z" fill={fill} />
        <path
          d="M 0 0.5 L 6 0.5 C 20 0.5, 20 47.5, 40 47.5"
          stroke="#27272A"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 40 48"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-full w-6 shrink-0 sm:w-8 lg:w-10"
    >
      <path d="M 40 0 L 34 0 C 20 0, 20 48, 0 48 L 40 48 Z" fill={fill} />
      <path
        d="M 40 0.5 L 34 0.5 C 20 0.5, 20 47.5, 0 47.5"
        stroke="#27272A"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

interface StickyBookSheetProps {
  readonly card: StickyDisciplineCard
  readonly index: number
  readonly reducedMotion: boolean
  readonly veilRef: (el: HTMLDivElement | null) => void
}

function StickyBookSheet({ card, index, reducedMotion, veilRef }: StickyBookSheetProps) {
  const sheetBg = SHEET_BACKGROUNDS[index] ?? '#141418'
  const offsetClass = TAB_OFFSET_CLASSES[index] ?? 'ml-0'
  const isFirst = index === 0

  return (
    <div
      className="sticky top-0 w-full"
      style={{
        zIndex: 10 + index,
      }}
    >
      <article className="relative w-full">
        {/* Baris penanda tab pembatas buku di tepi atas (area di luar tab transparan agar tab kartu sebelumnya tetap terlihat) */}
        <div className="pointer-events-none relative z-20 -mb-px flex h-11 w-full items-end sm:h-12">
          <div className={`pointer-events-auto flex h-full items-stretch ${offsetClass}`}>
            {!isFirst && <TabShoulder side="left" fill={sheetBg} />}

            <div
              style={{ backgroundColor: sheetBg }}
              className={`flex h-full items-center border-t border-[#27272A] ${
                isFirst
                  ? 'w-[152px] pl-5 pr-3 sm:w-[156px] sm:pl-8 lg:w-[196px] lg:pl-12 lg:pr-4'
                  : 'w-[140px] justify-center px-2 sm:w-[136px] lg:w-[172px] lg:px-3'
              }`}
            >
              <span className="truncate text-xs font-medium whitespace-nowrap text-[#FAFAFA]">
                {card.title}
              </span>
            </div>

            <TabShoulder side="right" fill={sheetBg} />
          </div>
        </div>

        {/* Badan halaman kartu full-width 100% tanpa spasi kiri-kanan */}
        <div
          style={{ backgroundColor: sheetBg }}
          className="relative w-full overflow-hidden border-t border-b border-[#27272A] shadow-[0_-18px_48px_-22px_rgba(0,0,0,0.92)]"
        >
          {/* Lapisan redup lembut saat halaman berikutnya naik menutupi (dikendalikan GSAP ScrollTrigger) */}
          <div
            ref={veilRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-20 bg-[#09090B]"
          />

          <div className="relative z-10 mx-auto flex min-h-[calc(100svh-48px)] max-w-[1360px] flex-col justify-center gap-8 px-5 pt-10 pb-24 sm:gap-10 sm:px-8 sm:pt-12 sm:pb-28 lg:gap-12 lg:px-12 lg:pt-14 lg:pb-36">
            {/* Baris atas: konteks singkat */}
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-medium text-[#A1A1AA]">{card.kicker}</p>
            </div>

            {/* Baris tengah: judul besar kiri + diagram SVG teknis kanan */}
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <h3 className="font-display text-[clamp(2.5rem,6.2vw,5.4rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA]">
                  {card.title}
                </h3>
              </div>

              <div className="flex flex-col items-start lg:col-span-5 lg:items-end">
                <DisciplineSchematic id={card.id} reducedMotion={reducedMotion} />
                <span className="mt-3 text-xs text-[#71717A]">
                  {card.caption}
                </span>
              </div>
            </div>

            {/* Baris bawah: deskripsi kiri + ikon teknologi kanan */}
            <div className="flex flex-col justify-between gap-6 border-t border-[#27272A]/60 pt-6 lg:flex-row lg:items-center">
              <p className="max-w-[48ch] text-sm leading-[1.65] text-[#A1A1AA] sm:text-base">
                {card.description}
              </p>

              <ul
                aria-label={`Teknologi ${card.title}`}
                className="flex flex-wrap items-center gap-5 sm:gap-6 lg:justify-end"
              >
                {card.icons.map((item) => (
                  <TechIconBadge key={item.name} item={item} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      </article>
    </div>
  )
}

export function TechStackSticky() {
  const stackRef = useRef<HTMLDivElement | null>(null)
  const veilRefs = useRef<(HTMLDivElement | null)[]>([])
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const stack = stackRef.current
    if (!stack || prefersReducedMotion) return

    const total = STICKY_DISCIPLINES.length
    const step = 1 / total

    const trigger = ScrollTrigger.create({
      trigger: stack,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress
        for (let i = 0; i < total - 1; i += 1) {
          const veil = veilRefs.current[i]
          if (!veil) continue
          const rangeStart = i * step
          const rangeEnd = Math.min(1, (i + 1.15) * step)
          const local = Math.max(0, Math.min(1, (p - rangeStart) / Math.max(0.001, rangeEnd - rangeStart)))
          veil.style.opacity = (local * 0.36).toFixed(3)
        }
      },
    })

    return () => {
      trigger.kill()
    }
  }, [prefersReducedMotion])

  return (
    <section
      id="tech-stack"
      aria-labelledby="tech-stack-heading"
      className="relative border-b border-[#27272A]/60 bg-[#09090B]"
    >
      {/* Header section tetap sejajar kontainer editorial */}
      <div className="mx-auto max-w-[1360px] px-5 pt-16 pb-10 sm:px-8 sm:pt-20 sm:pb-12 lg:px-12 lg:pt-22 lg:pb-12">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <MaskedHeading
              as="h2"
              id="tech-stack-heading"
              lines={['Stack dan fokus', 'teknis harian']}
              accentDot
              className="text-[clamp(2rem,4.6vw,3.75rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
            />
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="max-w-[42ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-base lg:ml-auto">
              Alat dan bahasa yang dipakai sehari-hari saat mengerjakan proyek di atas
            </p>
          </div>
        </div>
      </div>

      {/* Kontainer halaman kartu full-bleed tanpa spasi kiri-kanan */}
      <div ref={stackRef} className="relative w-full">
        {STICKY_DISCIPLINES.map((card, index) => (
          <StickyBookSheet
            key={card.id}
            card={card}
            index={index}
            reducedMotion={prefersReducedMotion}
            veilRef={(el) => {
              veilRefs.current[index] = el
            }}
          />
        ))}
      </div>
    </section>
  )
}
