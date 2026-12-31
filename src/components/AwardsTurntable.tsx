import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Award, ChevronLeft, ChevronRight } from 'lucide-react'
import { AWARD_CERTIFICATES, PROFILE, type AwardCertificate } from '../data/portfolio'
import { MaskedHeading } from './MaskedHeading'

const DESKTOP_BREAKPOINT = 1024
const SLOT_ANGLE_STEP_DEG = 46
const SWISS_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1]

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

interface CertificateVisualCardProps {
  readonly certificate: AwardCertificate
  readonly isActive: boolean
}

function CertificateVisualCard({ certificate, isActive }: CertificateVisualCardProps) {
  if (certificate.imageUrl) {
    return (
      <div
        className={`relative aspect-[1.414/1] w-full overflow-hidden rounded-xl border bg-[#121215] transition-colors duration-300 ${
          isActive
            ? 'border-[#64DFDF] shadow-[0_26px_64px_-18px_rgba(0,0,0,0.92)]'
            : 'border-[#27272A] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.75)]'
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

  return (
    <div
      className={`relative flex aspect-[1.414/1] w-full flex-col justify-between overflow-hidden rounded-xl border p-4 text-left transition-colors duration-300 sm:p-5 ${
        isActive
          ? 'border-[#64DFDF] bg-[#141418] shadow-[0_28px_68px_-16px_rgba(0,0,0,0.92)]'
          : 'border-[#27272A] bg-[#101013] shadow-[0_16px_38px_-14px_rgba(0,0,0,0.78)]'
      }`}
    >
      {/* Bingkai garis tipis bagian dalam khas dokumen sertifikat */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-2.5 rounded-lg border ${
          isActive ? 'border-[#64DFDF]/25' : 'border-[#27272A]/70'
        }`}
      />

      {/* Baris atas sertifikat: penyelenggara + emblem segel geometris */}
      <div className="relative z-10 flex items-start justify-between gap-3 px-1.5 pt-1">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                isActive ? 'bg-[#64DFDF]' : 'bg-[#52525B]'
              }`}
            />
            <span className="truncate text-[10px] font-medium text-[#A1A1AA]">
              {certificate.organizer}
            </span>
          </div>
          {certificate.isDummy && (
            <span className="mt-1 inline-block rounded border border-[#27272A] bg-[#09090B]/80 px-1.5 py-0.5 text-[9px] text-[#71717A]">
              Contoh dummy
            </span>
          )}
        </div>

        {/* Segel sertifikat minimalis */}
        <div
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
            isActive
              ? 'border-[#64DFDF]/60 bg-[#64DFDF]/10 text-[#64DFDF]'
              : 'border-[#27272A] bg-[#0C0C0F] text-[#71717A]'
          }`}
        >
          <Award className="h-4 w-4" strokeWidth={1.6} />
        </div>
      </div>

      {/* Tengah sertifikat: judul penghargaan & nama penerima */}
      <div className="relative z-10 my-auto px-1.5 py-2">
        <p className="text-[10px] font-medium text-[#64DFDF]">{certificate.placement}</p>
        <h4 className="font-display mt-1 text-base font-bold leading-[1.08] tracking-[-0.02em] text-[#FAFAFA] sm:text-lg">
          {certificate.competition}
        </h4>

        <div className="mt-3 border-t border-[#27272A]/70 pt-2.5">
          <span className="block text-[9px] text-[#71717A]">Diberikan kepada</span>
          <p className="mt-0.5 text-xs font-bold text-[#FAFAFA] sm:text-sm">{PROFILE.fullName}</p>
        </div>
      </div>

      {/* Baris bawah sertifikat: tahun & garis tanda tangan */}
      <div className="relative z-10 flex items-end justify-between gap-4 px-1.5 pb-1">
        <div>
          <span className="block text-[9px] text-[#71717A]">Kategori</span>
          <span className="text-[10px] font-medium text-[#A1A1AA]">
            {certificate.category} &middot; {certificate.year}
          </span>
        </div>

        <div className="text-right">
          <div className="ml-auto mb-1 h-px w-16 bg-[#3F3F46]" aria-hidden="true" />
          <span className="text-[9px] text-[#71717A]">{certificate.label}</span>
        </div>
      </div>
    </div>
  )
}

export function AwardsTurntable() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const discWrapRef = useRef<HTMLDivElement | null>(null)
  const cardSlotRefs = useRef<(HTMLButtonElement | null)[]>([])

  const prefersReducedMotion = Boolean(useReducedMotion())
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

  useEffect(() => {
    if (!scrollDriven) return

    let rafId = 0
    let currentFloat = activeIndexRef.current
    let targetFloat = currentFloat
    let stageW = 760
    let stageH = 900

    const measureStage = () => {
      const stage = stageRef.current
      if (!stage) return
      const rect = stage.getBoundingClientRect()
      stageW = rect.width
      stageH = rect.height
    }

    const computeScrollTarget = () => {
      const section = sectionRef.current
      if (!section) return 0
      const rect = section.getBoundingClientRect()
      const scrollable = Math.max(1, rect.height - window.innerHeight)
      const progress = clamp(-rect.top / scrollable, 0, 1)
      return progress * (count - 1)
    }

    const applyPositions = (floatIdx: number) => {
      const cardW = clamp(stageW * 0.47, 290, 392)
      const cardH = Math.round(cardW / 1.414)

      // Pusat lingkaran berada di tepi kanan layar sehingga sisi kiri meja membentuk setengah lingkaran
      const cx = stageW - 18
      const cy = stageH * 0.5
      const maxOrbitX = stageW - cardW * 0.56 - 32
      const maxOrbitY = stageH * 0.47
      const orbitR = Math.max(210, Math.min(maxOrbitX, maxOrbitY, 445))
      const discR = orbitR + cardW * 0.56

      const wheelDeg = -floatIdx * SLOT_ANGLE_STEP_DEG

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
        // Sudut 180 derajat = tepat di sisi kiri setengah lingkaran (posisi aktif menghadap pembaca)
        const angleDeg = 180 - rel * SLOT_ANGLE_STEP_DEG
        const angleRad = (angleDeg * Math.PI) / 180

        const x = cx + Math.cos(angleRad) * orbitR
        const y = cy + Math.sin(angleRad) * orbitR
        const dist = Math.abs(rel)
        const focus = clamp(1 - dist, 0, 1)

        const scale = 0.74 + focus * 0.28
        const opacity = clamp(1 - dist * 0.44, 0.12, 1)
        const tiltDeg = -rel * 20

        el.style.width = `${cardW.toFixed(0)}px`
        el.style.height = `${cardH.toFixed(0)}px`
        el.style.opacity = opacity.toFixed(3)
        el.style.zIndex = String(Math.round(32 - dist * 8))
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${tiltDeg.toFixed(2)}deg) scale(${scale.toFixed(4)})`
      }
    }

    const tick = () => {
      rafId = 0
      targetFloat = computeScrollTarget()

      const diff = targetFloat - currentFloat
      if (Math.abs(diff) < 0.0015) {
        currentFloat = targetFloat
      } else {
        currentFloat += diff * 0.14
      }

      applyPositions(currentFloat)

      const nearest = clamp(Math.round(currentFloat), 0, count - 1)
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest
        setActiveIndex(nearest)
      }

      if (Math.abs(targetFloat - currentFloat) >= 0.0015) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const scheduleTick = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const handleResize = () => {
      measureStage()
      currentFloat = computeScrollTarget()
      applyPositions(currentFloat)
      scheduleTick()
    }

    measureStage()
    currentFloat = computeScrollTarget()
    applyPositions(currentFloat)

    const resizeObserver = new ResizeObserver(handleResize)
    if (stageRef.current) {
      resizeObserver.observe(stageRef.current)
    }

    window.addEventListener('scroll', scheduleTick, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId)
      }
      resizeObserver.disconnect()
      window.removeEventListener('scroll', scheduleTick)
      window.removeEventListener('resize', handleResize)
    }
  }, [count, scrollDriven])

  const activeCert = AWARD_CERTIFICATES[activeIndex] ?? AWARD_CERTIFICATES[0]

  return (
    <section
      ref={sectionRef}
      id="prestasi"
      aria-labelledby="awards-heading"
      className={`relative border-b border-[#27272A]/60 ${scrollDriven ? 'lg:h-[340vh]' : ''}`}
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
            {/* Piringan Meja Putar Polos (tanpa pattern/ornamen) */}
            <div
              ref={discWrapRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 rounded-full border border-[#27272A]/90 bg-[#121215] shadow-[-28px_0_72px_-20px_rgba(0,0,0,0.85)] will-change-transform"
            />

            {/* 4 Kartu Sertifikat yang diletakkan di atas meja putar */}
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
                ? 'Gulir halaman atau pilih tombol di bawah untuk memutar meja sertifikat di sisi kanan.'
                : 'Pilih nomor atau tombol panah untuk memutar daftar sertifikat lomba.'}
            </p>

            {/* Detail Sertifikat Aktif (sinkron dengan rotasi meja) */}
            <div className="mt-8 min-h-[196px] border-t border-[#27272A]/70 pt-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCert.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: SWISS_EASE }}
                >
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
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Kontrol Putar Manual + Indikator Slot */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#27272A]/60 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                {AWARD_CERTIFICATES.map((item, idx) => {
                  const active = idx === activeIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => scrollToCertificate(idx)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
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
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#27272A] bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#64DFDF] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToCertificate(activeIndex + 1)}
                  disabled={activeIndex === count - 1}
                  aria-label="Sertifikat berikutnya"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#27272A] bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#64DFDF] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Tampilan Mobile / Reduced Motion: Kartu sertifikat aktif di atas lengkung meja */}
          {!scrollDriven && (
            <div className="relative mt-10 overflow-hidden rounded-2xl border border-[#27272A]/80 bg-[#101014] p-5 sm:p-8">
              {/* Lengkungan meja putar polos di kanan */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 -right-24 h-72 w-72 -translate-y-1/2 rounded-full border border-[#27272A] bg-[#121215]"
              />
              <div className="relative z-10 mx-auto max-w-[420px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`mobile-${activeCert.id}`}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, rotate: -6, y: 12 }}
                    animate={{ opacity: 1, rotate: 0, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, rotate: 6, y: -12 }}
                    transition={{ duration: 0.32, ease: SWISS_EASE }}
                  >
                    <CertificateVisualCard certificate={activeCert} isActive />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
