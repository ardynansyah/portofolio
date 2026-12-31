import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { RotateCw } from 'lucide-react'
import {
  ENGINEERING_PRINCIPLES,
  MANIFESTO_ACCENT_WORDS,
  MANIFESTO_TEXT,
  PROFILE,
  type EngineeringPrinciple,
} from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'

interface WordCenter {
  readonly x: number
  readonly y: number
}

const MAGNIFY_SCALE = 1.28

interface FlipPrincipleCardProps {
  readonly principle: EngineeringPrinciple
  readonly reducedMotion: boolean
}

interface HalftoneBucket {
  readonly opacity: number
  readonly d: string
}

// Gabungkan bintang halftone ke dalam 4 bucket opacity agar hanya 4 node <path> per kartu (bukan puluhan node)
const HALFTONE_BUCKETS: readonly HalftoneBucket[] = (() => {
  const bucketDefs = [
    { min: 0.08, max: 0.31, opacity: 0.032, parts: [] as string[] },
    { min: 0.31, max: 0.54, opacity: 0.068, parts: [] as string[] },
    { min: 0.54, max: 0.77, opacity: 0.112, parts: [] as string[] },
    { min: 0.77, max: 1.01, opacity: 0.16, parts: [] as string[] },
  ]

  const width = 340
  const height = 240
  const stepX = 16
  const stepY = 12

  const rows = Math.ceil(height / stepY) + 1
  const cols = Math.ceil(width / stepX) + 1

  for (let row = 0; row <= rows; row += 1) {
    const offsetX = row % 2 === 1 ? stepX * 0.5 : 0
    const cy = row * stepY

    for (let col = 0; col <= cols; col += 1) {
      const cx = col * stepX + offsetX
      const dx = (width - cx) / 210
      const dy = cy / 155
      const strength = 1 - Math.hypot(dx, dy)

      if (strength <= 0.08) continue

      const r = 0.8 + 7.2 * Math.pow(strength, 1.38)
      const w = r * 0.17

      const x0 = cx.toFixed(2)
      const yTop = (cy - r).toFixed(2)
      const yBot = (cy + r).toFixed(2)
      const xRight = (cx + r).toFixed(2)
      const xLeft = (cx - r).toFixed(2)
      const y0 = cy.toFixed(2)
      const wxPlus = (cx + w).toFixed(2)
      const wxMinus = (cx - w).toFixed(2)
      const wyPlus = (cy + w).toFixed(2)
      const wyMinus = (cy - w).toFixed(2)

      const d = `M${x0} ${yTop}Q${wxPlus} ${wyMinus} ${xRight} ${y0}Q${wxPlus} ${wyPlus} ${x0} ${yBot}Q${wxMinus} ${wyPlus} ${xLeft} ${y0}Q${wxMinus} ${wyMinus} ${x0} ${yTop}Z`

      const bucket = bucketDefs.find((b) => strength >= b.min && strength < b.max)
      if (bucket) {
        bucket.parts.push(d)
      }
    }
  }

  return bucketDefs
    .filter((b) => b.parts.length > 0)
    .map((b) => ({ opacity: b.opacity, d: b.parts.join('') }))
})()

function CardCornerPattern() {
  const gradId = useId()

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 340 240"
      preserveAspectRatio="xMaxYMin slice"
      className="pointer-events-none absolute top-0 right-0 z-0 h-[230px] w-[320px]"
    >
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1="340"
          y1="0"
          x2="55"
          y2="205"
        >
          <stop offset="0%" stopColor="#E8EDF2" />
          <stop offset="48%" stopColor="#BFC7D1" />
          <stop offset="100%" stopColor="#8E97A3" />
        </linearGradient>
      </defs>
      {HALFTONE_BUCKETS.map((bucket) => (
        <path
          key={bucket.opacity}
          d={bucket.d}
          fill={`url(#${gradId})`}
          fillOpacity={bucket.opacity}
        />
      ))}
    </svg>
  )
}

function FlipPrincipleCard({ principle, reducedMotion }: FlipPrincipleCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const lastPointerTypeRef = useRef<string>('mouse')
  const card3dRef = useRef<HTMLDivElement | null>(null)
  const frontRef = useRef<HTMLDivElement | null>(null)
  const backRef = useRef<HTMLDivElement | null>(null)
  const angleProxyRef = useRef<{ angle: number }>({ angle: 0 })

  const applyAngleVisuals = useCallback((angle: number) => {
    const card3d = card3dRef.current
    const front = frontRef.current
    const back = backRef.current
    if (!card3d || !front || !back) return

    const midWeight = 1 - Math.abs(angle - 90) / 90
    const openWeight = angle / 180
    const scale = 1 + midWeight * 0.025 + openWeight * 0.01
    const liftY = -(midWeight * 4 + openWeight * 2)

    card3d.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateY(${angle.toFixed(2)}deg)`

    const frontOpacity = angle <= 86 ? 1 : angle >= 90 ? 0 : (90 - angle) / 4
    const backOpacity = angle <= 90 ? 0 : angle >= 94 ? 1 : (angle - 90) / 4

    front.style.opacity = frontOpacity.toFixed(3)
    back.style.opacity = backOpacity.toFixed(3)
  }, [])

  const setFlipped = useCallback(
    (next: boolean) => {
      setIsFlipped(next)
      if (reducedMotion) return

      gsap.to(angleProxyRef.current, {
        angle: next ? 180 : 0,
        duration: 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => {
          applyAngleVisuals(angleProxyRef.current.angle)
        },
      })
    },
    [applyAngleVisuals, reducedMotion],
  )

  useEffect(() => {
    const proxy = angleProxyRef.current
    if (reducedMotion) {
      gsap.killTweensOf(proxy)
      proxy.angle = 0
      if (card3dRef.current) {
        card3dRef.current.style.transform = ''
      }
      return
    }

    applyAngleVisuals(proxy.angle)
    return () => {
      gsap.killTweensOf(proxy)
    }
  }, [applyAngleVisuals, reducedMotion])

  return (
    <div
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') {
          setFlipped(true)
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') {
          setFlipped(false)
        }
      }}
      style={{ perspective: '1500px' }}
      className="relative h-[280px] w-full sm:h-[304px]"
    >
      <button
        type="button"
        onPointerDown={(event) => {
          lastPointerTypeRef.current = event.pointerType
        }}
        onClick={(event) => {
          if (lastPointerTypeRef.current === 'touch' || event.detail === 0) {
            setFlipped(!isFlipped)
          }
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) {
            setFlipped(true)
          }
        }}
        onBlur={() => setFlipped(false)}
        aria-pressed={isFlipped}
        aria-label={`${principle.title}. ${principle.description} ${principle.exampleNote}`}
        className="absolute inset-0 z-20 cursor-pointer rounded-2xl bg-transparent"
      />

      <div
        ref={card3dRef}
        aria-hidden="true"
        style={
          reducedMotion
            ? undefined
            : {
                transformStyle: 'preserve-3d',
                WebkitTransformStyle: 'preserve-3d',
              }
        }
        className="pointer-events-none relative h-full w-full will-change-transform"
      >
        {/* Sisi Depan Kartu */}
        <div
          ref={frontRef}
          style={
            reducedMotion
              ? {
                  opacity: isFlipped ? 0 : 1,
                  transition: 'opacity 220ms ease',
                }
              : {
                  opacity: 1,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(0deg) translateZ(1px)',
                }
          }
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#27272A]/80 bg-[#121215] p-6 sm:p-8"
        >
          <CardCornerPattern />

          <div className="relative z-10 mt-auto mb-auto">
            <h3 className="font-display text-2xl font-bold leading-[1.02] tracking-[-0.03em] text-[#FAFAFA] sm:text-[28px]">
              {principle.title}
            </h3>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-[#27272A]/60 pt-4 text-xs text-[#71717A]">
            <span>Arahkan kursor untuk detail</span>
            <RotateCw className="h-3.5 w-3.5 text-[#71717A]" strokeWidth={1.6} aria-hidden="true" />
          </div>
        </div>

        {/* Sisi Belakang Kartu (seragam #64DFDF dengan paduan Clash Display + sans sistem) */}
        <div
          ref={backRef}
          style={
            reducedMotion
              ? {
                  opacity: isFlipped ? 1 : 0,
                  transition: 'opacity 220ms ease',
                }
              : {
                  opacity: 0,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg) translateZ(1px)',
                }
          }
          className="absolute inset-0 flex flex-col justify-between rounded-2xl border border-[#7CE8E8] bg-[#64DFDF] p-6 shadow-[0_18px_38px_-16px_rgba(0,0,0,0.55)] sm:p-8"
        >
          <div className="relative z-10">
            <h3 className="font-display text-2xl font-bold leading-[1.02] tracking-[-0.03em] text-[#09090B] sm:text-[28px]">
              {principle.title}
            </h3>
            <p className="mt-4 text-[15px] leading-[1.58] font-normal text-[#09090B]/88 sm:text-base">
              {principle.description}
            </p>
          </div>

          <div className="relative z-10 border-t border-[#09090B]/15 pt-3.5">
            <p className="text-xs leading-relaxed font-medium text-[#09090B]/70">
              {principle.exampleNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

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
    if (prefersReducedMotion) {
      for (let i = 0; i < words.length; i += 1) {
        const span = wordRefs.current[i]
        if (span) span.style.opacity = '1'
      }
      return
    }

    let rafId = 0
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

      // Hitung progress langsung dari posisi aktual viewport (selalu akurat saat resize/HMR)
      const startY = vh * 0.86
      const endY = vh * 0.24 - rect.height
      const p = Math.max(0, Math.min(1, (startY - rect.top) / Math.max(1, startY - endY)))

      // Sinkronkan nyala kata dasar hanya ketika progress berubah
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

      // Lensa selalu tampil penuh selama blok teks berada di dalam layar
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

      // Pembesaran optik presisi: titik (currentX, currentY) jatuh tepat di pusat lensa (r, r)
      const cloneTx = r - currentX * MAGNIFY_SCALE
      const cloneTy = r - currentY * MAGNIFY_SCALE
      cloneEl.style.transform = `translate3d(${cloneTx.toFixed(2)}px, ${cloneTy.toFixed(2)}px, 0) scale(${MAGNIFY_SCALE})`

      // Lanjutkan frame hanya saat lensa masih bergerak agar hover kartu tidak terganggu repaint idle
      if (!isSettled) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const scheduleTick = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handleResize = () => {
      measureWords()
      scheduleTick()
    }

    measureWords()
    scheduleTick()

    const resizeObserver = new ResizeObserver(() => {
      handleResize()
    })
    if (quoteContainerRef.current) {
      resizeObserver.observe(quoteContainerRef.current)
    }
    window.addEventListener('resize', handleResize, { passive: true })
    window.addEventListener('scroll', scheduleTick, { passive: true })
    void document.fonts.ready.then(() => {
      handleResize()
    })

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
      }
      resizeObserver.disconnect()
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', scheduleTick)
    }
  }, [measureWords, prefersReducedMotion, words.length])

  const manifestoTypographyClass =
    'text-[clamp(2rem,4.5vw,4rem)] font-medium leading-[1.18] tracking-[-0.03em]'

  return (
    <section
      id="tentang"
      aria-label="Tentang dan Pendekatan"
      className="relative border-b border-[#27272A]/60 bg-[#0D0D10]"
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
                    'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.14) 0%, rgba(100, 223, 223, 0.07) 36%, rgba(13, 13, 16, 0.92) 100%)',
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
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#27272A] bg-[#121215]">
              <img
                src="/avatar.jpg"
                alt={PROFILE.fullName}
                width={48}
                height={48}
                loading="lazy"
                className="h-full w-full object-cover object-[50%_26%]"
              />
            </div>
            <div>
              <p className="text-sm font-bold text-[#FAFAFA]">{PROFILE.fullName}</p>
              <p className="mt-0.5 text-xs text-[#A1A1AA]">
                {PROFILE.role} &middot; {PROFILE.location}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Kartu Prinsip Engineering (Flip Card 3D saat hover/klik) */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ENGINEERING_PRINCIPLES.map((principle) => (
            <FlipPrincipleCard
              key={principle.code}
              principle={principle}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
