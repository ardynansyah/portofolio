import { useCallback, useEffect, useRef, useState } from 'react'
import { Award, ChevronLeft, ChevronRight } from 'lucide-react'
import { AWARD_CERTIFICATES, PROFILE, type AwardCertificate } from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { MaskedHeading } from './MaskedHeading'

const DESKTOP_BREAKPOINT = 1024
const SLOT_ANGLE_STEP_DEG = 46
const WASH_TRANSITION_START = 0.04
const WASH_TRANSITION_SPAN = 0.92

interface WashLayerRefs {
  rect: SVGRectElement | null
  grad: SVGRadialGradientElement | null
  stopCore: SVGStopElement | null
  stopMid: SVGStopElement | null
  stopOuterMid: SVGStopElement | null
  stopEdge: SVGStopElement | null
}

interface MobileWashTransition {
  readonly baseIdx: number
  readonly targetIdx: number
}

function createEmptyWashRefs(): WashLayerRefs {
  return {
    rect: null,
    grad: null,
    stopCore: null,
    stopMid: null,
    stopOuterMid: null,
    stopEdge: null,
  }
}

function getOrCreateWashRefs(
  list: (WashLayerRefs | undefined)[],
  idx: number,
): WashLayerRefs {
  const existing = list[idx]
  if (existing) return existing
  const created = createEmptyWashRefs()
  list[idx] = created
  return created
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

// Kurva C2-continuous agar transisi mengembang mulus tanpa sentakan
function smootherstep(t: number): number {
  const c = clamp(t, 0, 1)
  return c * c * c * (c * (c * 6 - 15) + 10)
}

/**
 * Mengembangkan motion bubble lembut tepat dari tepi setengah lingkaran meja putar (`startR = discR`)
 * menyebar ke seluruh viewport tanpa garis gelombang keras.
 */
function applySmoothBubbleFromDisc(
  refs: WashLayerRefs | undefined,
  rawProgress: number,
  originX: number,
  originY: number,
  startR: number,
  maxR: number,
): void {
  if (!refs || !refs.rect || !refs.grad) return

  const p = smootherstep(rawProgress)

  if (p <= 0.0005) {
    refs.rect.style.visibility = 'hidden'
    refs.rect.style.opacity = '0'
    return
  }

  refs.rect.style.visibility = 'visible'

  const fadeIn = smootherstep(p / 0.16)
  const endR = maxR * 1.42
  const radius = startR * 0.96 + (endR - startR * 0.96) * p
  const fillComplete = smootherstep((p - 0.62) / 0.38)

  refs.rect.style.opacity = fadeIn.toFixed(3)
  refs.grad.setAttribute('cx', originX.toFixed(1))
  refs.grad.setAttribute('cy', originY.toFixed(1))
  refs.grad.setAttribute('r', radius.toFixed(1))

  if (refs.stopCore) {
    refs.stopCore.setAttribute('stop-opacity', (0.97 + 0.03 * fillComplete).toFixed(3))
  }
  if (refs.stopMid) {
    refs.stopMid.setAttribute('stop-opacity', (0.72 + 0.28 * fillComplete).toFixed(3))
  }
  if (refs.stopOuterMid) {
    refs.stopOuterMid.setAttribute('stop-opacity', (0.22 + 0.78 * fillComplete).toFixed(3))
  }
  if (refs.stopEdge) {
    refs.stopEdge.setAttribute('stop-opacity', fillComplete.toFixed(3))
  }
}

interface CertificateVisualCardProps {
  readonly certificate: AwardCertificate
  readonly isActive: boolean
  readonly onLightSurface: boolean
}

function CertificateVisualCard({
  certificate,
  isActive,
  onLightSurface,
}: CertificateVisualCardProps) {
  if (certificate.imageUrl) {
    return (
      <div
        className={`relative aspect-[1.414/1] w-full overflow-hidden rounded-xl border bg-[#101013] transition-colors duration-300 ${
          isActive
            ? onLightSurface
              ? 'border-[#09090B]/80 shadow-[0_24px_54px_-18px_rgba(9,9,11,0.34)]'
              : 'border-[#52525B] shadow-[0_24px_56px_-18px_rgba(0,0,0,0.88)]'
            : onLightSurface
              ? 'border-[#09090B]/15 hover:border-[#09090B]/35 shadow-[0_14px_30px_-14px_rgba(9,9,11,0.2)]'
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

  return (
    <div
      className={`relative flex aspect-[1.414/1] w-full flex-col justify-between overflow-hidden rounded-xl border p-4 text-left transition-colors duration-300 sm:p-5 ${
        isActive
          ? onLightSurface
            ? 'border-[#09090B]/80 bg-[#0F1114] shadow-[0_28px_60px_-18px_rgba(9,9,11,0.35)]'
            : 'border-[#52525B] bg-[#121418] shadow-[0_24px_56px_-16px_rgba(0,0,0,0.88)]'
          : onLightSurface
            ? 'border-[#09090B]/18 hover:border-[#09090B]/35 bg-[#121317]/92 shadow-[0_14px_32px_-14px_rgba(9,9,11,0.22)]'
            : 'border-[#27272A] hover:border-[#3F3F46] bg-[#101114]/92 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.72)]'
      }`}
    >
      {/* Bingkai garis tipis bagian dalam khas dokumen sertifikat */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-2.5 rounded-lg border transition-colors duration-300 ${
          isActive ? 'border-white/12' : 'border-[#27272A]/70'
        }`}
      />

      {/* Baris atas sertifikat: penyelenggara + emblem segel geometris */}
      <div className="relative z-10 flex items-start justify-between gap-3 px-1.5 pt-1">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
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
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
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
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const bgSvgRef = useRef<SVGSVGElement | null>(null)
  const baseGradRef = useRef<SVGRadialGradientElement | null>(null)
  const washLayerRefs = useRef<(WashLayerRefs | undefined)[]>([])
  const mobileWashRefs = useRef<WashLayerRefs>(createEmptyWashRefs())

  const stageRef = useRef<HTMLDivElement | null>(null)
  const discWrapRef = useRef<HTMLDivElement | null>(null)
  const detailRef = useRef<HTMLDivElement | null>(null)
  const mobileCardRef = useRef<HTMLDivElement | null>(null)
  const cardSlotRefs = useRef<(HTMLButtonElement | null)[]>([])
  const prevDetailIndexRef = useRef<number>(0)

  const prefersReducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)
  const activeIndexRef = useRef(0)

  const [mobileTransition, setMobileTransition] = useState<MobileWashTransition | null>(null)
  const mobileTweenRef = useRef<gsap.core.Tween | null>(null)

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

  // Transisi GSAP halus saat sertifikat aktif berganti (dilewati saat mount pertama)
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

  // Sinkronkan viewBox & gradient dasar pada mode mobile / reduced-motion
  useEffect(() => {
    if (scrollDriven) return
    const viewport = viewportRef.current
    const svg = bgSvgRef.current
    if (!viewport || !svg) return

    const syncViewportSvg = () => {
      const rect = viewport.getBoundingClientRect()
      const vpW = Math.max(1, rect.width)
      const vpH = Math.max(1, rect.height)
      const originX = vpW - 16
      const originY = vpH * 0.68
      const maxR = Math.hypot(originX, Math.max(originY, vpH - originY)) * 1.12

      svg.setAttribute('viewBox', `0 0 ${vpW.toFixed(1)} ${vpH.toFixed(1)}`)
      if (baseGradRef.current) {
        baseGradRef.current.setAttribute('cx', originX.toFixed(1))
        baseGradRef.current.setAttribute('cy', originY.toFixed(1))
        baseGradRef.current.setAttribute('r', maxR.toFixed(1))
      }
    }

    syncViewportSvg()
    const resizeObserver = new ResizeObserver(syncViewportSvg)
    resizeObserver.observe(viewport)
    window.addEventListener('resize', syncViewportSvg, { passive: true })

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('resize', syncViewportSvg)
    }
  }, [scrollDriven])

  // Animasi GSAP motion bubble lembut dari setengah lingkaran pada tampilan mobile
  useEffect(() => {
    if (!mobileTransition || scrollDriven || prefersReducedMotion) {
      mobileTweenRef.current?.kill()
      mobileTweenRef.current = null
      return
    }

    const viewport = viewportRef.current
    const svg = bgSvgRef.current
    if (!viewport || !svg) return

    const rect = viewport.getBoundingClientRect()
    const vpW = Math.max(1, rect.width)
    const vpH = Math.max(1, rect.height)
    const originX = vpW - 16
    const originY = vpH * 0.68
    const startR = 144
    const maxR = Math.hypot(originX, Math.max(originY, vpH - originY)) * 1.12

    svg.setAttribute('viewBox', `0 0 ${vpW.toFixed(1)} ${vpH.toFixed(1)}`)
    if (baseGradRef.current) {
      baseGradRef.current.setAttribute('cx', originX.toFixed(1))
      baseGradRef.current.setAttribute('cy', originY.toFixed(1))
      baseGradRef.current.setAttribute('r', maxR.toFixed(1))
    }

    const proxy = { progress: 0 }
    applySmoothBubbleFromDisc(mobileWashRefs.current, 0, originX, originY, startR, maxR)

    const tween = gsap.to(proxy, {
      progress: 1,
      duration: 0.72,
      ease: 'none',
      onUpdate: () => {
        applySmoothBubbleFromDisc(
          mobileWashRefs.current,
          proxy.progress,
          originX,
          originY,
          startR,
          maxR,
        )
      },
      onComplete: () => {
        mobileTweenRef.current = null
        setMobileTransition(null)
      },
    })
    mobileTweenRef.current = tween

    return () => {
      tween.kill()
      if (mobileTweenRef.current === tween) {
        mobileTweenRef.current = null
      }
    }
  }, [mobileTransition, prefersReducedMotion, scrollDriven])

  const scrollToCertificate = useCallback(
    (targetIdx: number) => {
      const clampedIdx = clamp(targetIdx, 0, count - 1)
      const prevIdx = activeIndexRef.current
      setActiveIndex(clampedIdx)
      activeIndexRef.current = clampedIdx

      if (!scrollDriven) {
        if (!prefersReducedMotion && prevIdx !== clampedIdx) {
          setMobileTransition({ baseIdx: prevIdx, targetIdx: clampedIdx })
        }
        return
      }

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
    [count, prefersReducedMotion, scrollDriven],
  )

  // Rotasi meja putar setengah lingkaran + motion bubble lembut yang dimulai tepat dari tepi setengah lingkaran
  useEffect(() => {
    if (!scrollDriven) return
    const section = sectionRef.current
    const viewport = viewportRef.current
    const stage = stageRef.current
    const svg = bgSvgRef.current
    if (!section || !viewport || !stage || !svg) return

    let vpW = 1440
    let vpH = 900
    let stageW = 760
    let stageH = 900
    let stageOffsetLeft = 680
    const proxy = { floatIdx: activeIndexRef.current }

    const measureStage = () => {
      const vpRect = viewport.getBoundingClientRect()
      vpW = Math.max(1, vpRect.width)
      vpH = Math.max(1, vpRect.height)

      const stageRect = stage.getBoundingClientRect()
      stageW = Math.max(1, stageRect.width)
      stageH = Math.max(1, stageRect.height)
      stageOffsetLeft = stageRect.left - vpRect.left

      const discOriginX = stageOffsetLeft + (stageW - 18)
      const discOriginY = stageH * 0.5
      const maxR = Math.hypot(discOriginX, Math.max(discOriginY, vpH - discOriginY))

      svg.setAttribute('viewBox', `0 0 ${vpW.toFixed(1)} ${vpH.toFixed(1)}`)
      if (baseGradRef.current) {
        baseGradRef.current.setAttribute('cx', discOriginX.toFixed(1))
        baseGradRef.current.setAttribute('cy', discOriginY.toFixed(1))
        baseGradRef.current.setAttribute('r', maxR.toFixed(1))
      }
    }

    const applyPositions = (floatIdx: number) => {
      const cardW = clamp(stageW * 0.47, 290, 392)
      const cardH = Math.round(cardW / 1.414)

      // Pusat & radius persis setengah lingkaran meja putar di kanan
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

      // Koordinat pusat setengah lingkaran dalam koordinat viewport untuk titik awal motion bubble
      const discOriginX = stageOffsetLeft + cx
      const discOriginY = cy
      const maxR = Math.hypot(discOriginX, Math.max(discOriginY, vpH - discOriginY))

      for (let i = 1; i < count; i += 1) {
        const rawProgress = clamp(
          (floatIdx - (i - 1) - WASH_TRANSITION_START) / WASH_TRANSITION_SPAN,
          0,
          1,
        )
        applySmoothBubbleFromDisc(
          washLayerRefs.current[i],
          rawProgress,
          discOriginX,
          discOriginY,
          discR,
          maxR,
        )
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
        const opacity = clamp(1 - dist * 0.44, 0.12, 1)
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
            scrub: 0.55,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            applyPositions(proxy.floatIdx)
          },
        },
      )
    }, section)

    const handleResize = () => {
      measureStage()
      applyPositions(proxy.floatIdx)
      ScrollTrigger.refresh()
    }

    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(viewport)
    resizeObserver.observe(stage)
    window.addEventListener('resize', handleResize, { passive: true })

    return () => {
      ctx.revert()
      resizeObserver.disconnect()
      window.removeEventListener('resize', handleResize)
    }
  }, [count, scrollDriven])

  const activeCert = AWARD_CERTIFICATES[activeIndex] ?? AWARD_CERTIFICATES[0]
  const activeTone = activeCert.theme.tone
  const isLight = activeTone === 'light'
  const isCyan = activeTone === 'cyan'

  const activeMobileTransition = !scrollDriven && !prefersReducedMotion ? mobileTransition : null
  const baseGradIdx = scrollDriven
    ? 0
    : activeMobileTransition
      ? activeMobileTransition.baseIdx
      : activeIndex
  const baseTheme = (AWARD_CERTIFICATES[baseGradIdx] ?? AWARD_CERTIFICATES[0]).theme
  const mobileTargetIdx = activeMobileTransition ? activeMobileTransition.targetIdx : null
  const mobileTargetCert =
    mobileTargetIdx !== null ? (AWARD_CERTIFICATES[mobileTargetIdx] ?? null) : null

  return (
    <section
      ref={sectionRef}
      id="prestasi"
      aria-labelledby="awards-heading"
      style={{ backgroundColor: baseTheme.bgDeep }}
      className={`relative border-t border-b border-[#27272A]/60 ${scrollDriven ? 'lg:h-[340vh]' : ''}`}
    >
      <div
        ref={viewportRef}
        className={
          scrollDriven
            ? 'lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-full lg:items-center lg:overflow-hidden'
            : 'relative overflow-hidden py-20 sm:py-24'
        }
      >
        {/* ==================== LAPISAN MOTION BUBBLE HALUS DARI SETENGAH LINGKARAN ==================== */}
        <svg
          ref={bgSvgRef}
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          <defs>
            <radialGradient
              ref={baseGradRef}
              id="award-wash-base"
              gradientUnits="userSpaceOnUse"
              cx="1422"
              cy="450"
              r="1500"
            >
              <stop offset="0%" stopColor={baseTheme.bgHighlight} />
              <stop offset="52%" stopColor={baseTheme.bgBase} />
              <stop offset="100%" stopColor={baseTheme.bgDeep} />
            </radialGradient>

            {scrollDriven &&
              AWARD_CERTIFICATES.slice(1).map((cert, offset) => {
                const idx = offset + 1
                return (
                  <radialGradient
                    key={cert.id}
                    ref={(el) => {
                      getOrCreateWashRefs(washLayerRefs.current, idx).grad = el
                    }}
                    id={`award-wash-layer-${idx}`}
                    gradientUnits="userSpaceOnUse"
                    cx="1422"
                    cy="450"
                    r="400"
                  >
                    <stop offset="0%" stopColor={cert.theme.bgHighlight} stopOpacity="1" />
                    <stop
                      ref={(el) => {
                        getOrCreateWashRefs(washLayerRefs.current, idx).stopCore = el
                      }}
                      offset="48%"
                      stopColor={cert.theme.bgBase}
                      stopOpacity="0.97"
                    />
                    <stop
                      ref={(el) => {
                        getOrCreateWashRefs(washLayerRefs.current, idx).stopMid = el
                      }}
                      offset="72%"
                      stopColor={cert.theme.bgDeep}
                      stopOpacity="0.72"
                    />
                    <stop
                      ref={(el) => {
                        getOrCreateWashRefs(washLayerRefs.current, idx).stopOuterMid = el
                      }}
                      offset="88%"
                      stopColor={cert.theme.bgDeep}
                      stopOpacity="0.22"
                    />
                    <stop
                      ref={(el) => {
                        getOrCreateWashRefs(washLayerRefs.current, idx).stopEdge = el
                      }}
                      offset="100%"
                      stopColor={cert.theme.bgDeep}
                      stopOpacity="0"
                    />
                  </radialGradient>
                )
              })}

            {!scrollDriven && !prefersReducedMotion && mobileTargetCert && (
              <radialGradient
                ref={(el) => {
                  mobileWashRefs.current.grad = el
                }}
                id="award-wash-mobile"
                gradientUnits="userSpaceOnUse"
                cx="390"
                cy="520"
                r="144"
              >
                <stop offset="0%" stopColor={mobileTargetCert.theme.bgHighlight} stopOpacity="1" />
                <stop
                  ref={(el) => {
                    mobileWashRefs.current.stopCore = el
                  }}
                  offset="48%"
                  stopColor={mobileTargetCert.theme.bgBase}
                  stopOpacity="0.97"
                />
                <stop
                  ref={(el) => {
                    mobileWashRefs.current.stopMid = el
                  }}
                  offset="72%"
                  stopColor={mobileTargetCert.theme.bgDeep}
                  stopOpacity="0.72"
                />
                <stop
                  ref={(el) => {
                    mobileWashRefs.current.stopOuterMid = el
                  }}
                  offset="88%"
                  stopColor={mobileTargetCert.theme.bgDeep}
                  stopOpacity="0.22"
                />
                <stop
                  ref={(el) => {
                    mobileWashRefs.current.stopEdge = el
                  }}
                  offset="100%"
                  stopColor={mobileTargetCert.theme.bgDeep}
                  stopOpacity="0"
                />
              </radialGradient>
            )}
          </defs>

          <rect x="0" y="0" width="100%" height="100%" fill="url(#award-wash-base)" />

          {scrollDriven &&
            AWARD_CERTIFICATES.slice(1).map((cert, offset) => {
              const idx = offset + 1
              return (
                <rect
                  key={cert.id}
                  ref={(el) => {
                    getOrCreateWashRefs(washLayerRefs.current, idx).rect = el
                  }}
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  fill={`url(#award-wash-layer-${idx})`}
                  style={{ visibility: 'hidden', opacity: 0 }}
                />
              )
            })}

          {!scrollDriven && !prefersReducedMotion && mobileTargetCert && (
            <rect
              ref={(el) => {
                mobileWashRefs.current.rect = el
              }}
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#award-wash-mobile)"
              style={{ visibility: 'hidden', opacity: 0 }}
            />
          )}
        </svg>

        {/* ==================== SISI KANAN DESKTOP: MEJA PUTAR SETENGAH LINGKARAN ==================== */}
        {scrollDriven && (
          <div
            ref={stageRef}
            aria-label="Meja putar sertifikat lomba"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-[56%] overflow-hidden lg:block"
          >
            {/* Piringan Meja Putar Polos (titik asal motion bubble) */}
            <div
              ref={discWrapRef}
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 left-0 rounded-full border transition-colors duration-300 will-change-transform ${
                isLight
                  ? 'border-[#09090B]/12 bg-[#E3E9EA]/75 shadow-[-24px_0_54px_-22px_rgba(9,9,11,0.16)]'
                  : isCyan
                    ? 'border-[#64DFDF]/22 bg-[#081F23]/52 shadow-[-28px_0_64px_-22px_rgba(0,0,0,0.68)]'
                    : 'border-[#27272A]/85 bg-[#09090B]/48 shadow-[-28px_0_64px_-22px_rgba(0,0,0,0.72)]'
              }`}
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
                className={`pointer-events-auto absolute top-0 left-0 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 will-change-transform ${
                  isLight
                    ? 'focus-visible:outline-[#09090B]'
                    : 'focus-visible:outline-[#64DFDF]'
                }`}
              >
                <CertificateVisualCard
                  certificate={certificate}
                  isActive={activeIndex === index}
                  onLightSurface={isLight}
                />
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
              dotClassName={
                isLight
                  ? 'text-[#0E8A90] transition-colors duration-300'
                  : 'text-[#64DFDF] transition-colors duration-300'
              }
              className={`text-[clamp(2.2rem,5vw,4.1rem)] font-bold leading-[0.95] tracking-[-0.03em] transition-colors duration-300 ${
                isLight ? 'text-[#09090B]' : 'text-[#FAFAFA]'
              }`}
            />

            <p
              className={`mt-4 max-w-[42ch] text-sm leading-relaxed transition-colors duration-300 ${
                isLight ? 'text-[#52525B]' : isCyan ? 'text-[#CBD5D7]' : 'text-[#A1A1AA]'
              }`}
            >
              {scrollDriven
                ? 'Scroll atau klik kartu di samping untuk memutar daftar sertifikat.'
                : 'Pilih nomor atau tombol panah untuk mengganti sertifikat.'}
            </p>

            {/* Detail Sertifikat Aktif */}
            <div
              className={`mt-8 min-h-[196px] border-t pt-6 transition-colors duration-300 ${
                isLight
                  ? 'border-[#09090B]/12'
                  : isCyan
                    ? 'border-[#64DFDF]/20'
                    : 'border-[#27272A]/70'
              }`}
            >
              <div ref={detailRef}>
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span
                    className={`font-medium transition-colors duration-300 ${
                      isLight ? 'text-[#0E8A90]' : 'text-[#64DFDF]'
                    }`}
                  >
                    {activeCert.placement}
                  </span>
                  <span
                    className={isLight ? 'text-[#A1A1AA]' : 'text-[#3F3F46]'}
                    aria-hidden="true"
                  >
                    &middot;
                  </span>
                  <span
                    className={`tabular-nums transition-colors duration-300 ${
                      isLight ? 'text-[#52525B]' : isCyan ? 'text-[#CBD5D7]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {activeCert.year}
                  </span>
                  {activeCert.isDummy && (
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] transition-colors duration-300 ${
                        isLight
                          ? 'border-[#09090B]/15 bg-[#09090B]/5 text-[#52525B]'
                          : isCyan
                            ? 'border-[#64DFDF]/25 bg-[#091F23]/60 text-[#A8C8CC]'
                            : 'border-[#27272A] bg-[#121215] text-[#71717A]'
                      }`}
                    >
                      Dummy
                    </span>
                  )}
                </div>

                <h3
                  className={`font-display mt-3 text-2xl font-bold leading-[1.05] tracking-[-0.03em] transition-colors duration-300 sm:text-3xl ${
                    isLight ? 'text-[#09090B]' : 'text-[#FAFAFA]'
                  }`}
                >
                  {activeCert.competition}
                </h3>

                <p
                  className={`mt-1.5 text-xs font-medium transition-colors duration-300 ${
                    isLight ? 'text-[#52525B]' : isCyan ? 'text-[#C6DADC]' : 'text-[#A1A1AA]'
                  }`}
                >
                  {activeCert.organizer} &middot; {activeCert.category}
                </p>

                <p
                  className={`mt-4 max-w-[44ch] text-sm leading-[1.65] transition-colors duration-300 ${
                    isLight ? 'text-[#3F3F46]' : isCyan ? 'text-[#D4E2E4]' : 'text-[#A1A1AA]'
                  }`}
                >
                  {activeCert.summary}
                </p>
              </div>
            </div>

            {/* Kontrol Putar Manual + Indikator Slot */}
            <div
              className={`mt-6 flex flex-wrap items-center justify-between gap-4 border-t pt-5 transition-colors duration-300 ${
                isLight
                  ? 'border-[#09090B]/12'
                  : isCyan
                    ? 'border-[#64DFDF]/20'
                    : 'border-[#27272A]/70'
              }`}
            >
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
                          ? isLight
                            ? 'border-[#09090B] bg-[#09090B] text-[#FAFAFA]'
                            : 'border-[#64DFDF] bg-[#64DFDF] text-[#09090B]'
                          : isLight
                            ? 'border-[#09090B]/18 bg-[#09090B]/5 text-[#3F3F46] hover:border-[#09090B]/40 hover:text-[#09090B]'
                            : isCyan
                              ? 'border-[#64DFDF]/24 bg-[#081F23]/60 text-[#D4E2E4] hover:border-[#64DFDF]/55 hover:text-[#FAFAFA]'
                              : 'border-[#27272A] bg-[#121215]/85 text-[#A1A1AA] hover:border-[#3F3F46] hover:text-[#FAFAFA]'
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
                  className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                    isLight
                      ? 'border-[#09090B]/18 bg-[#09090B]/5 text-[#09090B] hover:border-[#09090B]/45'
                      : isCyan
                        ? 'border-[#64DFDF]/25 bg-[#081F23]/60 text-[#FAFAFA] hover:border-[#64DFDF]'
                        : 'border-[#27272A] bg-[#121215]/85 text-[#FAFAFA] hover:border-[#64DFDF]/70 hover:text-[#64DFDF]'
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToCertificate(activeIndex + 1)}
                  disabled={activeIndex === count - 1}
                  aria-label="Sertifikat berikutnya"
                  className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                    isLight
                      ? 'border-[#09090B]/18 bg-[#09090B]/5 text-[#09090B] hover:border-[#09090B]/45'
                      : isCyan
                        ? 'border-[#64DFDF]/25 bg-[#081F23]/60 text-[#FAFAFA] hover:border-[#64DFDF]'
                        : 'border-[#27272A] bg-[#121215]/85 text-[#FAFAFA] hover:border-[#64DFDF]/70 hover:text-[#64DFDF]'
                  }`}
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Tampilan Mobile / Reduced Motion: Kartu sertifikat aktif di atas lengkung meja */}
          {!scrollDriven && (
            <div
              className={`relative mt-10 overflow-hidden rounded-2xl border p-5 transition-colors duration-300 sm:p-8 ${
                isLight
                  ? 'border-[#09090B]/12 bg-[#E3E9EA]/75'
                  : isCyan
                    ? 'border-[#64DFDF]/22 bg-[#081F23]/55'
                    : 'border-[#27272A]/80 bg-[#0E0E12]/80'
              }`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute top-1/2 -right-24 h-72 w-72 -translate-y-1/2 rounded-full border transition-colors duration-300 ${
                  isLight
                    ? 'border-[#09090B]/12 bg-[#D8E1E3]/70'
                    : isCyan
                      ? 'border-[#64DFDF]/22 bg-[#06181B]/65'
                      : 'border-[#27272A]/80 bg-[#09090B]/60'
                }`}
              />
              <div ref={mobileCardRef} className="relative z-10 mx-auto max-w-[420px]">
                <CertificateVisualCard
                  certificate={activeCert}
                  isActive
                  onLightSurface={isLight}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
