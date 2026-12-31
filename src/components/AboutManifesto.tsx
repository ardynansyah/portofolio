import { useCallback, useEffect, useMemo, useRef } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import {
  MANIFESTO_ACCENT_WORDS,
  MANIFESTO_TEXT,
  PROFILE,
  QUOTE_AUTHOR,
} from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { DotPortraitCanvas } from './DotPortraitCanvas'
import { MaskedHeading } from './MaskedHeading'

interface WordCenter {
  readonly x: number
  readonly y: number
}

const MAGNIFY_SCALE = 1.28

export function AboutManifesto() {
  const quoteContainerRef = useRef<HTMLDivElement | null>(null)
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([])
  const lensRef = useRef<HTMLDivElement | null>(null)
  const cloneTextRef = useRef<HTMLParagraphElement | null>(null)

  const wordCentersRef = useRef<WordCenter[]>([])
  const lensRadiusRef = useRef<number>(96)

  const prefersReducedMotion = useReducedMotion()
  const words = useMemo(() => MANIFESTO_TEXT.split(' '), [])
  const accentSet = useMemo(() => new Set<string>(MANIFESTO_ACCENT_WORDS), [])

  const measureWords = useCallback(() => {
    const container = quoteContainerRef.current
    if (!container) return

    const containerRect = container.getBoundingClientRect()
    const isCompact = window.innerWidth < 640
    const lensDiameter = isCompact ? 132 : 192
    lensRadiusRef.current = lensDiameter * 0.5

    if (lensRef.current) {
      lensRef.current.style.width = `${lensDiameter}px`
      lensRef.current.style.height = `${lensDiameter}px`
    }

    if (cloneTextRef.current) {
      cloneTextRef.current.style.width = `${containerRect.width.toFixed(1)}px`
    }

    const centers: WordCenter[] = []
    for (let i = 0; i < words.length; i += 1) {
      const span = wordRefs.current[i]
      if (!span) continue
      const rect = span.getBoundingClientRect()
      centers.push({
        x: rect.left - containerRect.left + rect.width * 0.5,
        y: rect.top - containerRect.top + rect.height * 0.5,
      })
    }

    wordCentersRef.current = centers
  }, [words.length])

  useEffect(() => {
    const containerEl = quoteContainerRef.current
    if (!containerEl) return

    if (prefersReducedMotion) {
      for (let i = 0; i < words.length; i += 1) {
        const span = wordRefs.current[i]
        if (span) span.style.opacity = '1'
      }
      return
    }

    let rafId = 0
    let isNearViewport = false
    let initialized = false
    let currentX = 0
    let currentY = 0
    let currentOpacity = 0
    let currentScale = 0.88
    let lastP = -1

    const tick = () => {
      rafId = 0
      const container = quoteContainerRef.current
      const centers = wordCentersRef.current
      const lensEl = lensRef.current
      const cloneEl = cloneTextRef.current

      if (!container || centers.length === 0 || !lensEl || !cloneEl) {
        return
      }

      const rect = container.getBoundingClientRect()
      const vh = window.innerHeight

      const startY = vh * 0.86
      const endY = vh * 0.24 - rect.height
      const p = Math.max(0, Math.min(1, (startY - rect.top) / Math.max(1, startY - endY)))

      const total = centers.length
      if (Math.abs(p - lastP) > 0.0004) {
        lastP = p
        for (let i = 0; i < total; i += 1) {
          const span = wordRefs.current[i]
          if (!span) continue
          const wordStart = i / total
          const wordEnd = Math.min(1, (i + 1.35) / total)
          const wordProgress = Math.max(
            0,
            Math.min(1, (p - wordStart) / Math.max(0.001, wordEnd - wordStart)),
          )
          span.style.opacity = (0.22 + wordProgress * 0.78).toFixed(3)
        }
      }

      const floatIndex = p * (total - 1)
      const idxA = Math.floor(floatIndex)
      const idxB = Math.min(total - 1, idxA + 1)
      const localT = floatIndex - idxA
      const smoothT = localT * localT * (3 - 2 * localT)

      const targetX = centers[idxA].x + (centers[idxB].x - centers[idxA].x) * smoothT
      const targetY = centers[idxA].y + (centers[idxB].y - centers[idxA].y) * smoothT

      if (!initialized) {
        currentX = targetX
        currentY = targetY
        initialized = true
      } else {
        currentX += (targetX - currentX) * 0.2
        currentY += (targetY - currentY) * 0.2
      }

      const isInViewport = rect.bottom > 40 && rect.top < vh - 40
      const targetOpacity = isInViewport ? 1 : 0
      const targetScale = isInViewport ? 1 : 0.86

      currentOpacity += (targetOpacity - currentOpacity) * 0.16
      currentScale += (targetScale - currentScale) * 0.16

      const dx = Math.abs(targetX - currentX)
      const dy = Math.abs(targetY - currentY)
      const dOpacity = Math.abs(targetOpacity - currentOpacity)
      const dScale = Math.abs(targetScale - currentScale)

      const isSettled = dx < 0.08 && dy < 0.08 && dOpacity < 0.003 && dScale < 0.001
      if (isSettled) {
        currentX = targetX
        currentY = targetY
        currentOpacity = targetOpacity
        currentScale = targetScale
      }

      const r = lensRadiusRef.current
      const lensLeft = currentX - r
      const lensTop = currentY - r

      lensEl.style.opacity = currentOpacity.toFixed(3)
      lensEl.style.transform = `translate3d(${lensLeft.toFixed(2)}px, ${lensTop.toFixed(2)}px, 0) scale(${currentScale.toFixed(3)})`

      const cloneTx = r - currentX * MAGNIFY_SCALE
      const cloneTy = r - currentY * MAGNIFY_SCALE
      cloneEl.style.transform = `translate3d(${cloneTx.toFixed(2)}px, ${cloneTy.toFixed(2)}px, 0) scale(${MAGNIFY_SCALE})`

      if (!isSettled) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const scheduleTick = () => {
      if (!isNearViewport) return
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handleResize = () => {
      measureWords()
      if (isNearViewport && rafId === 0) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    measureWords()

    // Aktifkan listener scroll kaca pembesar hanya saat blok kutipan dekat/di dalam viewport
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        isNearViewport = entries[0]?.isIntersecting ?? false
        if (isNearViewport) {
          scheduleTick()
        } else if (rafId !== 0) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { rootMargin: '180px 0px' },
    )
    visibilityObserver.observe(containerEl)

    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(containerEl)
    window.addEventListener('scroll', scheduleTick, { passive: true })
    void document.fonts.ready.then(handleResize)

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
      }
      visibilityObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('scroll', scheduleTick)
    }
  }, [measureWords, prefersReducedMotion, words.length])

  const manifestoTypographyClass =
    'text-[clamp(2rem,4.5vw,4rem)] font-medium leading-[1.18] tracking-[-0.03em]'

  return (
    <section
      id="tentang"
      aria-labelledby="about-heading"
      className="relative border-b border-[#27272A]/60 bg-[#0D0D10]"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        {/* ==================== ABOUT ME SPLIT: PERKENALAN KIRI + POTRET DOT INTERAKTIF KANAN ==================== */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Kiri: Heading & Bio Lugas */}
          <div className="lg:col-span-6">
            <MaskedHeading
              as="h2"
              id="about-heading"
              lines={['Tentang saya']}
              accentDot
              className="text-[clamp(2.4rem,5.4vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
            />

            <p className="mt-6 max-w-[36ch] text-xl font-medium leading-[1.35] tracking-[-0.02em] text-[#FAFAFA] sm:text-2xl">
              Mahasiswa S1 di Universitas Gunadarma dan {PROFILE.role} yang berbasis di{' '}
              <span className="text-[#64DFDF]">Jakarta, Indonesia.</span>
            </p>

            <div className="mt-6 max-w-[52ch] space-y-4 text-sm leading-[1.7] text-[#A1A1AA] sm:text-[15px]">
              <p>
                Saat ini saya menjalani studi S1 di Universitas Gunadarma sambil mendalami
                pengembangan frontend dengan React, TypeScript, dan Tailwind CSS. Saya paling
                menikmati bagian ngulik detail tampilan, tata letak, sampai transisi animasi
                langsung di browser supaya setiap halaman terasa cepat dan rapi saat dipakai.
              </p>
              <p>
                Di luar kuliah dan ngoding, saya rutin nge-gym. Kebiasaan itu juga yang mendorong
                saya membangun proyek dari kebutuhan nyata di sekitar, seperti aplikasi pencatat
                latihan Repulse dan beberapa proyek web lainnya, sambil ikut kompetisi pengembangan
                web untuk terus mengasah eksekusi di lapangan.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#kontak"
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FAFAFA] px-6 text-sm font-bold text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-[#64DFDF] active:scale-[0.98]"
              >
                <span>Hubungi saya</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#27272A] bg-[#121215] px-5 text-sm font-medium text-[#FAFAFA] transition-colors duration-150 hover:border-[#52525B]"
              >
                <span>GitHub</span>
                <ArrowUpRight
                  className="h-4 w-4 text-[#A1A1AA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#64DFDF]"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          {/* Kolom Kanan: Potret Titik Interaktif + Nama di bawah gambar */}
          <div className="relative lg:col-span-6">
            <div className="mx-auto flex w-full max-w-[440px] flex-col items-center sm:max-w-[480px] lg:mr-0 lg:ml-auto lg:max-w-[520px]">
              <DotPortraitCanvas
                src="/portrait-cutout.png"
                alt="Potret titik interaktif Muhammad Ardy Nansyah"
              />
              <div className="mt-4 text-center">
                <p className="font-display text-lg font-bold tracking-[-0.02em] text-[#FAFAFA] sm:text-xl">
                  {PROFILE.fullName}
                </p>
                <p className="mt-1 text-xs text-[#71717A]">
                  Arahkan kursor atau klik potret untuk memecah titik
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== KUTIPAN + LENSA KACA PEMBESAR ==================== */}
        <div className="mt-20 max-w-[1220px] border-t border-[#27272A]/60 pt-16 sm:mt-24 sm:pt-20">
          <svg
            viewBox="0 0 112 72"
            fill="none"
            aria-hidden="true"
            className="mb-6 h-auto w-14 text-[#26262B] sm:mb-8 sm:w-20"
          >
            <path
              d="M4 68V48C4 23 19 8 44 4L48 18C36 22 31 29 31 38H46V68H4Z"
              fill="currentColor"
            />
            <path
              d="M62 68V48C62 23 77 8 102 4L106 18C94 22 89 29 89 38H104V68H62Z"
              fill="currentColor"
            />
          </svg>

          <div ref={quoteContainerRef} className="relative">
            {/* Lapisan teks dasar */}
            <p className={manifestoTypographyClass}>
              {words.map((word, index) => (
                <span
                  key={`${word}-${index}`}
                  ref={(el) => {
                    wordRefs.current[index] = el
                  }}
                  style={{ opacity: prefersReducedMotion ? 1 : 0.22 }}
                  className={`mr-[0.26em] inline-block will-change-opacity ${
                    accentSet.has(word) ? 'text-[#64DFDF]' : 'text-[#FAFAFA]'
                  }`}
                >
                  {word}
                </span>
              ))}
            </p>

            {/* Lensa Kaca Pembesar Glassmorphism Bulat */}
            {!prefersReducedMotion && (
              <div
                ref={lensRef}
                aria-hidden="true"
                style={{
                  width: '192px',
                  height: '192px',
                  opacity: 0,
                  backdropFilter: 'blur(12px) saturate(140%)',
                  WebkitBackdropFilter: 'blur(12px) saturate(140%)',
                  background:
                    'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.14) 0%, rgba(100, 223, 223, 0.07) 36%, rgba(13, 13, 16, 0.92) 100%)',
                  boxShadow:
                    'inset 0 1.5px 1px rgba(255, 255, 255, 0.42), inset 0 -12px 24px rgba(100, 223, 223, 0.14), inset 0 0 22px rgba(255, 255, 255, 0.08), 0 24px 48px -12px rgba(0, 0, 0, 0.85)',
                }}
                className="pointer-events-none absolute top-0 left-0 z-20 overflow-hidden rounded-full border border-[#FAFAFA]/25 will-change-transform"
              >
                {/* Klon teks beresolusi penuh yang diperbesar 1.28x tepat di titik fokus lensa */}
                <p
                  ref={cloneTextRef}
                  style={{ transformOrigin: '0 0' }}
                  className={`pointer-events-none absolute top-0 left-0 select-none will-change-transform ${manifestoTypographyClass}`}
                >
                  {words.map((word, index) => (
                    <span
                      key={`lens-${word}-${index}`}
                      className={`mr-[0.26em] inline-block ${
                        accentSet.has(word) ? 'text-[#64DFDF]' : 'text-[#FAFAFA]'
                      }`}
                    >
                      {word}
                    </span>
                  ))}
                </p>

                {/* Kilau pantulan lengkung kaca */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      'radial-gradient(ellipse 60% 34% at 34% 18%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0.04) 55%, transparent 100%)',
                  }}
                />

                {/* Lingkar refraksi tipis bagian dalam */}
                <div className="pointer-events-none absolute inset-[3px] rounded-full border border-[#64DFDF]/20" />
              </div>
            )}
          </div>

          {/* Atribusi tokoh kutipan */}
          <div className="mt-12 flex items-center gap-4 border-t border-[#27272A]/60 pt-6">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#27272A] bg-[#121215]">
              <img
                src={QUOTE_AUTHOR.avatarUrl}
                alt={QUOTE_AUTHOR.name}
                width={48}
                height={48}
                loading="lazy"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-[#FAFAFA]">{QUOTE_AUTHOR.name}</p>
              <p className="mt-0.5 text-xs text-[#A1A1AA]">{QUOTE_AUTHOR.subtitle}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
