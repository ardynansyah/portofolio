import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { AWARD_CERTIFICATES, type AwardCertificate } from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { MaskedHeading } from './MaskedHeading'

const DESKTOP_BREAKPOINT = 1024
const SLOT_ANGLE_STEP_DEG = 46

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

interface CertificateVisualCardProps {
  readonly certificate: AwardCertificate
  readonly isActive: boolean
}

function CertificateVisualCard({ certificate, isActive }: CertificateVisualCardProps) {
  return (
    <div
      className={`relative aspect-[1.414/1] w-full overflow-hidden rounded-xl border bg-[#101013] transition-colors duration-300 ${
        isActive
          ? 'border-[#52525B] shadow-[0_24px_56px_-18px_rgba(0,0,0,0.88)]'
          : 'border-[#27272A] hover:border-[#3F3F46] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.72)]'
      }`}
    >
      <img
        src={certificate.imageUrl}
        alt={`${certificate.placement} - ${certificate.competition}`}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </div>
  )
}

export function AwardsTurntable() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const discWrapRef = useRef<HTMLDivElement | null>(null)
  const detailRef = useRef<HTMLDivElement | null>(null)
  const mobileCardRef = useRef<HTMLDivElement | null>(null)
  const cardSlotRefs = useRef<(HTMLButtonElement | null)[]>([])
  const prevDetailIndexRef = useRef<number>(0)

  const prefersReducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const activeIndexRef = useRef(0)

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= DESKTOP_BREAKPOINT : true,
  )

  const scrollDriven = isDesktop && !prefersReducedMotion
  const count = AWARD_CERTIFICATES.length

  useEffect(() => {
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= DESKTOP_BREAKPOINT)
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Transisi GSAP halus saat detail sertifikat aktif atau kartu mobile berganti (dilewati saat mount pertama)
  useEffect(() => {
    if (prevDetailIndexRef.current === activeIndex) return
    prevDetailIndexRef.current = activeIndex

    if (prefersReducedMotion) return
    if (detailRef.current) {
      gsap.fromTo(
        detailRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out', overwrite: 'auto' },
      )
    }
    if (!scrollDriven && mobileCardRef.current) {
      gsap.fromTo(
        mobileCardRef.current,
        { opacity: 0, rotate: -4, y: 10 },
        { opacity: 1, rotate: 0, y: 0, duration: 0.36, ease: 'power3.out', overwrite: 'auto' },
      )
    }
  }, [activeIndex, prefersReducedMotion, scrollDriven])

  const scrollToCertificate = useCallback(
    (targetIdx: number) => {
      const clampedIdx = clamp(targetIdx, 0, count - 1)
      setActiveIndex(clampedIdx)
      activeIndexRef.current = clampedIdx

      if (!scrollDriven) return
      const section = sectionRef.current
      if (!section) return

      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const scrollableDistance = Math.max(1, section.offsetHeight - window.innerHeight)
      const ratio = count > 1 ? clampedIdx / (count - 1) : 0
      const targetY = sectionTop + scrollableDistance * ratio

      window.scrollTo({
        top: targetY,
        behavior: 'smooth',
      })
    },
    [count, scrollDriven],
  )

  // Rotasi meja putar setengah lingkaran dikendalikan GSAP ScrollTrigger + scrub
  useEffect(() => {
    if (!scrollDriven) return
    const section = sectionRef.current
    const stage = stageRef.current
    if (!section || !stage) return

    let stageW = 760
    let stageH = 900
    const proxy = { floatIdx: activeIndexRef.current }

    const measureStage = () => {
      const rect = stage.getBoundingClientRect()
      stageW = Math.max(1, rect.width)
      stageH = Math.max(1, rect.height)
    }

    const applyPositions = (floatIdx: number) => {
      const cardW = clamp(stageW * 0.47, 290, 392)
      const cardH = Math.round(cardW / 1.414)

      const cx = stageW - 18
      const cy = stageH * 0.5
      const maxOrbitX = stageW - cardW * 0.56 - 32
      const maxOrbitY = stageH * 0.47
      const orbitR = Math.max(210, Math.min(maxOrbitX, maxOrbitY, 445))
      const discR = orbitR + cardW * 0.56

      const wheelDeg = floatIdx * SLOT_ANGLE_STEP_DEG

      if (discWrapRef.current) {
        const size = Math.round(discR * 2)
        discWrapRef.current.style.width = `${size}px`
        discWrapRef.current.style.height = `${size}px`
        discWrapRef.current.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${wheelDeg.toFixed(2)}deg)`
      }

      for (let i = 0; i < count; i += 1) {
        const el = cardSlotRefs.current[i]
        if (!el) continue

        const rel = i - floatIdx
        const angleDeg = 180 - rel * SLOT_ANGLE_STEP_DEG
        const angleRad = (angleDeg * Math.PI) / 180

        const x = cx + Math.cos(angleRad) * orbitR
        const y = cy + Math.sin(angleRad) * orbitR
        const dist = Math.abs(rel)
        const focus = clamp(1 - dist, 0, 1)

        const scale = 0.74 + focus * 0.28
        const opacity = clamp(1 - dist * 0.44, 0.14, 1)
        const tiltDeg = -rel * 20

        el.style.width = `${cardW.toFixed(0)}px`
        el.style.height = `${cardH.toFixed(0)}px`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(Math.round(32 - dist * 8))
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tiltDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`
      }

      const nearest = clamp(Math.round(floatIdx), 0, count - 1)
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest
        setActiveIndex(nearest)
      }
    }

    measureStage()
    applyPositions(proxy.floatIdx)

    const ctx = gsap.context(() => {
      gsap.fromTo(
        proxy,
        { floatIdx: 0 },
        {
          floatIdx: count - 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            applyPositions(proxy.floatIdx)
          },
        },
      )
    }, section)

    const resizeObserver = new ResizeObserver(() => {
      measureStage()
      applyPositions(proxy.floatIdx)
      ScrollTrigger.refresh()
    })
    resizeObserver.observe(stage)

    return () => {
      ctx.revert()
      resizeObserver.disconnect()
    }
  }, [count, scrollDriven])

  const activeCert = AWARD_CERTIFICATES[activeIndex] ?? AWARD_CERTIFICATES[0]

  return (
    <section
      ref={sectionRef}
      id="prestasi"
      aria-labelledby="awards-heading"
      className={`relative border-t border-b border-[#27272A]/60 bg-[#09090B] ${
        scrollDriven ? 'lg:h-[340vh]' : ''
      }`}
    >
      <div
        className={
          scrollDriven
            ? 'lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-full lg:items-center lg:overflow-hidden'
            : 'relative py-20 sm:py-24'
        }
      >
        {/* ==================== SISI KANAN DESKTOP: MEJA PUTAR SETENGAH LINGKARAN ==================== */}
        {scrollDriven && (
          <div
            ref={stageRef}
            aria-label="Meja putar sertifikat lomba"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-[56%] overflow-hidden lg:block"
          >
            {/* Piringan Meja Putar Polos */}
            <div
              ref={discWrapRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 rounded-full border border-[#27272A]/85 bg-[#111114] shadow-[-26px_0_58px_-22px_rgba(0,0,0,0.72)] will-change-transform"
            />

            {/* 4 Kartu Sertifikat di atas meja putar */}
            {AWARD_CERTIFICATES.map((certificate, index) => (
              <button
                key={certificate.id}
                ref={(el) => {
                  cardSlotRefs.current[index] = el
                }}
                type="button"
                onClick={() => scrollToCertificate(index)}
                aria-label={`Putar ke ${certificate.label}: ${certificate.competition}`}
                aria-pressed={activeIndex === index}
                className="pointer-events-auto absolute top-0 left-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#64DFDF] will-change-transform"
              >
                <CertificateVisualCard certificate={certificate} isActive={activeIndex === index} />
              </button>
            ))}
          </div>
        )}

        {/* ==================== SISI KIRI: JUDUL & DETAIL SERTIFIKAT AKTIF ==================== */}
        <div className="relative z-20 mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="w-full lg:w-[42%]">
            <MaskedHeading
              as="h2"
              id="awards-heading"
              lines={['Prestasi dan', 'sertifikat lomba']}
              accentDot
              className="text-[clamp(2.2rem,5vw,4.1rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
            />

            <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-[#A1A1AA]">
              {scrollDriven
                ? 'Scroll atau klik kartu di samping untuk memutar daftar sertifikat.'
                : 'Pilih nomor atau tombol panah untuk mengganti sertifikat.'}
            </p>

            {/* Detail Sertifikat Aktif */}
            <div className="mt-8 min-h-[196px] border-t border-[#27272A]/70 pt-6">
              <div ref={detailRef}>
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="font-medium text-[#64DFDF]">{activeCert.placement}</span>
                  <span className="text-[#3F3F46]" aria-hidden="true">
                    &middot;
                  </span>
                  <span className="tabular-nums text-[#A1A1AA]">{activeCert.year}</span>
                  {activeCert.isDummy && (
                    <span className="rounded border border-[#27272A] bg-[#121215] px-2 py-0.5 text-[11px] text-[#71717A]">
                      Dummy
                    </span>
                  )}
                </div>

                <h3 className="font-display mt-3 text-2xl font-bold leading-[1.05] tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl">
                  {activeCert.competition}
                </h3>

                <p className="mt-1.5 text-xs font-medium text-[#A1A1AA]">
                  {activeCert.organizer} &middot; {activeCert.category}
                </p>

                <p className="mt-4 max-w-[44ch] text-sm leading-[1.65] text-[#A1A1AA]">
                  {activeCert.summary}
                </p>
              </div>
            </div>

            {/* Kontrol Putar Manual + Indikator Slot */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#27272A]/70 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                {AWARD_CERTIFICATES.map((item, idx) => {
                  const active = idx === activeIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToCertificate(idx)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                        active
                          ? 'border-[#64DFDF] bg-[#64DFDF] text-[#09090B]'
                          : 'border-[#27272A] bg-[#121215] text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#FAFAFA]'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollToCertificate(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Sertifikat sebelumnya"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#27272A] bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#52525B] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToCertificate(activeIndex + 1)}
                  disabled={activeIndex === count - 1}
                  aria-label="Sertifikat berikutnya"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#27272A] bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#52525B] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Tampilan Mobile / Reduced Motion: Kartu sertifikat aktif di atas lengkung meja */}
          {!scrollDriven && (
            <div className="relative mt-10 overflow-hidden rounded-2xl border border-[#27272A]/80 bg-[#111114] p-5 sm:p-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -right-24 h-72 w-72 -translate-y-1/2 rounded-full border border-[#27272A]/80 bg-[#09090B]"
              />
              <div ref={mobileCardRef} className="relative z-10 mx-auto max-w-[420px]">
                <CertificateVisualCard certificate={activeCert} isActive />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
