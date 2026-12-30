import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  ENGINEERING_PRINCIPLES,
  MANIFESTO_ACCENT_WORDS,
  MANIFESTO_TEXT,
  PROFILE,
} from '../data/portfolio'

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

  const prefersReducedMotion = Boolean(useReducedMotion())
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
    if (prefersReducedMotion) {
      for (let i = 0; i < words.length; i += 1) {
        const span = wordRefs.current[i]
        if (span) span.style.opacity = '1'
      }
      return
    }

    measureWords()
    const resizeObserver = new ResizeObserver(() => {
      measureWords()
    })
    if (quoteContainerRef.current) {
      resizeObserver.observe(quoteContainerRef.current)
    }
    window.addEventListener('resize', measureWords, { passive: true })
    void document.fonts.ready.then(() => {
      measureWords()
    })

    let rafId = 0
    let initialized = false
    let currentX = 0
    let currentY = 0
    let currentOpacity = 0
    let currentScale = 0.88

    const tick = () => {
      const container = quoteContainerRef.current
      const centers = wordCentersRef.current
      const lensEl = lensRef.current
      const cloneEl = cloneTextRef.current

      if (container && centers.length > 0 && lensEl && cloneEl) {
        const rect = container.getBoundingClientRect()
        const vh = window.innerHeight

        // Hitung progress langsung dari posisi aktual viewport (selalu akurat saat resize/HMR)
        const startY = vh * 0.86
        const endY = vh * 0.24 - rect.height
        const p = Math.max(0, Math.min(1, (startY - rect.top) / Math.max(1, startY - endY)))

        // Sinkronkan nyala kata dasar persis dengan progress lensa
        const total = centers.length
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

        // Lensa selalu tampil penuh selama blok teks berada di dalam layar
        const isInViewport = rect.bottom > 40 && rect.top < vh - 40
        const targetOpacity = isInViewport ? 1 : 0
        const targetScale = isInViewport ? 1 : 0.86

        currentOpacity += (targetOpacity - currentOpacity) * 0.16
        currentScale += (targetScale - currentScale) * 0.16

        const r = lensRadiusRef.current
        const lensLeft = currentX - r
        const lensTop = currentY - r

        lensEl.style.opacity = currentOpacity.toFixed(3)
        lensEl.style.transform = `translate3d(${lensLeft.toFixed(2)}px, ${lensTop.toFixed(2)}px, 0) scale(${currentScale.toFixed(3)})`

        // Pembesaran optik presisi: titik (currentX, currentY) jatuh tepat di pusat lensa (r, r)
        const cloneTx = r - currentX * MAGNIFY_SCALE
        const cloneTy = r - currentY * MAGNIFY_SCALE
        cloneEl.style.transform = `translate3d(${cloneTx.toFixed(2)}px, ${cloneTy.toFixed(2)}px, 0) scale(${MAGNIFY_SCALE})`
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      window.removeEventListener('resize', measureWords)
    }
  }, [measureWords, prefersReducedMotion, words.length])

  const manifestoTypographyClass =
    'text-[clamp(2rem,4.5vw,4rem)] font-medium leading-[1.18] tracking-[-0.03em]'

  return (
    <section
      id="tentang"
      aria-label="Tentang dan Pendekatan"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        {/* Teks pernyataan besar dengan tanda kutip geometris & lensa kaca pembesar bulat */}
        <div className="max-w-[1220px]">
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
                    'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.14) 0%, rgba(100, 223, 223, 0.07) 36%, rgba(9, 9, 11, 0.9) 100%)',
                  boxShadow:
                    'inset 0 1.5px 1px rgba(255, 255, 255, 0.42), inset 0 -12px 24px rgba(100, 223, 223, 0.14), inset 0 0 22px rgba(255, 255, 255, 0.08), 0 24px 48px -12px rgba(0, 0, 0, 0.85)',
                }}
                className="pointer-events-none absolute top-0 left-0 z-20 overflow-hidden rounded-full border border-[#FAFAFA]/25 will-change-transform"
              >
                {/* Kloning teks terzoom optik 1.28x tepat di bawah lensa */}
                <p
                  ref={cloneTextRef}
                  style={{ transformOrigin: '0 0' }}
                  className={`${manifestoTypographyClass} pointer-events-none absolute top-0 left-0 will-change-transform select-none`}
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

          {/* Atribusi profil */}
          <div className="mt-12 flex items-center gap-4 border-t border-[#27272A]/60 pt-6">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#121215] font-display text-base font-bold text-[#FAFAFA]"
            >
              a<span className="text-[#64DFDF]">.</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#FAFAFA]">{PROFILE.fullName}</p>
              <p className="font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase">
                {PROFILE.role} &middot; {PROFILE.location}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Kartu Prinsip Engineering */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ENGINEERING_PRINCIPLES.map((principle) => (
            <article
              key={principle.code}
              className="group relative overflow-hidden rounded-xl border border-[#27272A]/75 bg-[#121215]/85 p-6 transition-colors duration-200 hover:border-[#64DFDF]/65 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="card-dot-matrix pointer-events-none absolute top-0 right-0 h-28 w-28 opacity-35 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]"
              />
              <h3 className="font-display text-xl font-semibold leading-[1.05] tracking-[-0.03em] text-[#FAFAFA]">
                {principle.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-[#A1A1AA]">
                {principle.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
