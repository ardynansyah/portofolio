import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PROFILE, PROJECTS, type Project, type ProjectId } from '../data/portfolio'
import { gsap } from '../lib/gsap'
import { KineticMarquee } from './KineticMarquee'
import { MaskedHeading } from './MaskedHeading'
import { ProjectPreviewMockup } from './ProjectPreviewMockup'
import { WaveHeroTitle } from './WaveHeroTitle'

interface HeroWorkShowcaseProps {
  readonly highlightedProjectId: ProjectId | null
  readonly onSelectProject: (projectId: ProjectId) => void
}

interface TargetSlotGeometry {
  readonly endX: number
  readonly endY: number
  readonly endWidth: number
  readonly endHeight: number
}

interface StageGeometry {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

interface FlightTiming {
  readonly start: number
  readonly end: number
  readonly arcX: number
}

interface OrbitTechNode {
  readonly id: string
  readonly label: string
  readonly iconSrc: string
}

interface DragOrbitState {
  isDragging: boolean
  lastClientX: number
  totalDragDistance: number
  angularVelocity: number
  manualOffset: number
}

const DESKTOP_FLIGHT_BREAKPOINT = 1024

const INNER_ORBIT_SPEED = 0.34
const OUTER_ORBIT_SPEED = -0.22
const INNER_TILT_RAD = -0.11
const OUTER_TILT_RAD = 0.14

const ORBIT_TECH_NODES: readonly OrbitTechNode[] = [
  { id: 'react', label: 'React', iconSrc: '/icons/tech/react.svg' },
  { id: 'typescript', label: 'TypeScript', iconSrc: '/icons/tech/typescript.svg' },
  { id: 'tailwind', label: 'Tailwind CSS', iconSrc: '/icons/tech/tailwindcss.svg' },
  { id: 'vite', label: 'Vite', iconSrc: '/icons/tech/vite.svg' },
  { id: 'framer', label: 'Framer Motion', iconSrc: '/icons/tech/framer.svg' },
]

// Jendela staggered saat kartu terlepas dari orbit di atas tangan & terbang ke grid Selected Work
const FLIGHT_CONFIG: readonly FlightTiming[] = [
  { start: 0.0, end: 0.56, arcX: -52 },
  { start: 0.05, end: 0.62, arcX: -10 },
  { start: 0.1, end: 0.68, arcX: 46 },
  { start: 0.22, end: 0.86, arcX: -34 },
  { start: 0.28, end: 0.95, arcX: 38 },
]

// Kurva C2-continuous (kecepatan & percepatan 0 di awal dan akhir) agar bebas sentakan saat scroll pelan
function smootherstep(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t
  return c * c * c * (c * (c * 6 - 15) + 10)
}

export function HeroWorkShowcase({
  highlightedProjectId,
  onSelectProject,
}: HeroWorkShowcaseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const heroCopyRef = useRef<HTMLDivElement | null>(null)
  const heroBioRef = useRef<HTMLParagraphElement | null>(null)
  const heroCtaRef = useRef<HTMLDivElement | null>(null)
  const heroStageRef = useRef<HTMLDivElement | null>(null)
  const orbitDecorRef = useRef<HTMLDivElement | null>(null)

  const targetSlotRefs = useRef<(HTMLDivElement | null)[]>([])
  const targetMetaRefs = useRef<(HTMLDivElement | null)[]>([])
  const flyingCardRefs = useRef<(HTMLButtonElement | null)[]>([])
  const techBadgeRefs = useRef<(HTMLDivElement | null)[]>([])

  const targetGeomsRef = useRef<TargetSlotGeometry[]>([])
  const stageGeomRef = useRef<StageGeometry>({ left: 0, top: 0, width: 580, height: 500 })
  const flightRangeRef = useRef<{ start: number; end: number }>({ start: 10, end: 900 })

  const hoveredItemRef = useRef<string | null>(null)
  const dragRef = useRef<DragOrbitState>({
    isDragging: false,
    lastClientX: 0,
    totalDragDistance: 0,
    angularVelocity: 0,
    manualOffset: 0,
  })

  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const [isDraggingUi, setIsDraggingUi] = useState(false)
  const [viewportMode, setViewportMode] = useState<{
    readonly isDesktop: boolean
    readonly reducedMotion: boolean
  }>(() => {
    if (typeof window === 'undefined') {
      return { isDesktop: true, reducedMotion: false }
    }
    return {
      isDesktop: window.innerWidth >= DESKTOP_FLIGHT_BREAKPOINT,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    }
  })

  const flightEnabled = viewportMode.isDesktop && !viewportMode.reducedMotion

  const measureGeometry = useCallback(() => {
    const container = containerRef.current
    const heroStage = heroStageRef.current
    if (!container || !heroStage) return

    const containerRect = container.getBoundingClientRect()
    const stageRect = heroStage.getBoundingClientRect()
    const containerTopInPage = containerRect.top + window.scrollY

    stageGeomRef.current = {
      left: stageRect.left - containerRect.left,
      top: stageRect.top - containerRect.top,
      width: stageRect.width,
      height: stageRect.height,
    }

    const nextTargets: TargetSlotGeometry[] = []
    let furthestTargetY = 0

    for (let i = 0; i < PROJECTS.length; i += 1) {
      const slot = targetSlotRefs.current[i]
      if (!slot) continue

      const slotRect = slot.getBoundingClientRect()
      const endX = slotRect.left - containerRect.left
      const endY = slotRect.top - containerRect.top
      const endWidth = slotRect.width
      const endHeight = slotRect.height

      nextTargets.push({ endX, endY, endWidth, endHeight })

      const flyingEl = flyingCardRefs.current[i]
      if (flyingEl) {
        if (window.innerWidth >= DESKTOP_FLIGHT_BREAKPOINT) {
          flyingEl.style.width = `${endWidth.toFixed(1)}px`
          flyingEl.style.height = `${endHeight.toFixed(1)}px`
        } else {
          const mobileCardW = Math.min(230, Math.max(168, stageRect.width * 0.5))
          flyingEl.style.width = `${mobileCardW.toFixed(1)}px`
          flyingEl.style.height = `${(mobileCardW * 0.625).toFixed(1)}px`
        }
      }

      furthestTargetY = Math.max(furthestTargetY, endY + endHeight * 0.5)
    }

    targetGeomsRef.current = nextTargets
    flightRangeRef.current = {
      start: 8,
      end: Math.max(660, containerTopInPage + furthestTargetY - window.innerHeight * 0.56),
    }
  }, [])

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const evaluateMode = () => {
      setViewportMode({
        isDesktop: window.innerWidth >= DESKTOP_FLIGHT_BREAKPOINT,
        reducedMotion: mqReduced.matches,
      })
    }

    evaluateMode()
    window.addEventListener('resize', evaluateMode, { passive: true })
    mqReduced.addEventListener('change', evaluateMode)

    return () => {
      window.removeEventListener('resize', evaluateMode)
      mqReduced.removeEventListener('change', evaluateMode)
    }
  }, [])

  useEffect(() => {
    hoveredItemRef.current = hoveredItem
  }, [hoveredItem])

  // Animasi masuk bio & tombol Hero dengan GSAP
  useEffect(() => {
    const targets = [heroBioRef.current, heroCtaRef.current].filter(
      (el): el is HTMLParagraphElement | HTMLDivElement => el !== null,
    )
    if (targets.length === 0) return

    if (viewportMode.reducedMotion) {
      gsap.set(targets, { opacity: 1, y: 0 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          delay: 0.14,
          stagger: 0.08,
          ease: 'power3.out',
        },
      )
    }, heroCopyRef.current ?? undefined)

    return () => {
      ctx.revert()
    }
  }, [viewportMode.reducedMotion])

  useEffect(() => {
    measureGeometry()
    const resizeObserver = new ResizeObserver(() => {
      measureGeometry()
    })
    if (containerRef.current) resizeObserver.observe(containerRef.current)
    window.addEventListener('resize', measureGeometry, { passive: true })
    void document.fonts.ready.then(() => {
      measureGeometry()
    })

    // Jika mode mobile atau reduced motion, pastikan grid Selected Work langsung tampil penuh
    if (!flightEnabled) {
      for (let i = 0; i < PROJECTS.length; i += 1) {
        const slot = targetSlotRefs.current[i]
        const meta = targetMetaRefs.current[i]
        if (slot) slot.style.opacity = '1'
        if (meta) {
          meta.style.opacity = '1'
          meta.style.transform = 'none'
        }
      }
      if (heroCopyRef.current) {
        heroCopyRef.current.style.opacity = '1'
        heroCopyRef.current.style.transform = 'none'
      }
    }

    let elapsed = 0
    let innerAngle = 0.42
    let outerAngle = 0.9
    let speedMultiplier = 1
    let smoothP = 0
    let initializedScroll = false
    let allLandedSettled = false
    const hoverLifts = PROJECTS.map(() => 0)
    const landedFlags = PROJECTS.map(() => false)

    // Jalankan orbit & terbang kartu pada gsap.ticker agar 100% sinkron satu frame dengan Lenis
    const renderLoop = (_time: number, deltaTimeMs: number) => {
      const dt = Math.min(0.05, Math.max(0.001, deltaTimeMs / 1000))
      elapsed += dt

      const { start, end } = flightRangeRef.current
      const rawP = flightEnabled
        ? Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)))
        : 0

      if (!initializedScroll) {
        smoothP = rawP
        initializedScroll = true
      } else if (flightEnabled) {
        const followFactor = 1 - Math.exp(-15 * dt)
        const deltaP = rawP - smoothP
        if (Math.abs(deltaP) < 0.00015) {
          smoothP = rawP
        } else {
          smoothP += deltaP * followFactor
        }
      } else {
        smoothP = 0
      }

      if (flightEnabled && allLandedSettled && rawP >= 0.9998 && smoothP >= 0.9998) {
        return
      }
      allLandedSettled = false

      const globalP = smoothP
      const stage = stageGeomRef.current
      const targets = targetGeomsRef.current
      const drag = dragRef.current

      // Redam kecepatan orbit & ayunan bobbing secara mulus menuju 0 begitu user mulai menggulir turun
      // agar kartu tidak bergetar/tertarik menyamping ketika melayang pelan ke grid #karya
      const orbitMotionFactor = flightEnabled
        ? 1 - smootherstep(Math.max(0, Math.min(1, globalP / 0.16)))
        : 1

      // Smooth lerp perlambatan saat hover kartu atau ikon tech stack (frame-rate independent)
      const baseTargetSpeed = viewportMode.reducedMotion
        ? 0
        : hoveredItemRef.current !== null
          ? 0.08
          : 1
      const targetSpeed = baseTargetSpeed * orbitMotionFactor
      speedMultiplier += (targetSpeed - speedMultiplier) * (1 - Math.exp(-8 * dt))

      // Fisika inersia & damping setelah drag horizontal dilepas
      if (!drag.isDragging) {
        drag.manualOffset += drag.angularVelocity * dt * orbitMotionFactor
        drag.angularVelocity *= Math.pow(0.05, dt)
        if (Math.abs(drag.angularVelocity) < 0.001) {
          drag.angularVelocity = 0
        }
      }

      if (!viewportMode.reducedMotion && !drag.isDragging) {
        innerAngle += INNER_ORBIT_SPEED * speedMultiplier * dt
        outerAngle += OUTER_ORBIT_SPEED * speedMultiplier * dt
      }

      // Fade lembut Hero teks kiri & dekorasi orbit (tangan + cincin + ikon tech stack) saat mulai scroll turun
      if (flightEnabled && heroCopyRef.current) {
        const heroFade = smootherstep(Math.max(0, Math.min(1, globalP / 0.34)))
        heroCopyRef.current.style.opacity = (1 - heroFade * 0.72).toFixed(3)
        heroCopyRef.current.style.transform = `translate3d(0, ${(-heroFade * 24).toFixed(2)}px, 0)`
      }

      const orbitFade = flightEnabled
        ? 1 - smootherstep(Math.max(0, Math.min(1, globalP / 0.3)))
        : 1
      if (orbitDecorRef.current) {
        orbitDecorRef.current.style.opacity = orbitFade.toFixed(3)
      }

      // Pusat orbit tepat di atas cekungan telapak tangan (/hand.png)
      const orbitCenterX = stage.left + stage.width * 0.48
      const orbitCenterY = stage.top + stage.height * 0.41

      const innerRx = Math.min(200, stage.width * 0.33)
      const innerRy = Math.min(68, stage.height * 0.14)
      const outerRx = Math.min(258, stage.width * 0.425)
      const outerRy = Math.min(96, stage.height * 0.2)

      const cosInnerTilt = Math.cos(INNER_TILT_RAD)
      const sinInnerTilt = Math.sin(INNER_TILT_RAD)
      const cosOuterTilt = Math.cos(OUTER_TILT_RAD)
      const sinOuterTilt = Math.sin(OUTER_TILT_RAD)

      // 1. Update 5 ikon tech stack di lintasan orbit luar (relatif terhadap heroStage)
      if (orbitFade > 0.004) {
        const stageLocalCx = stage.width * 0.48
        const stageLocalCy = stage.height * 0.41

        for (let i = 0; i < ORBIT_TECH_NODES.length; i += 1) {
          const badgeEl = techBadgeRefs.current[i]
          if (!badgeEl) continue

          const tech = ORBIT_TECH_NODES[i]
          const baseAngle = (i / ORBIT_TECH_NODES.length) * Math.PI * 2
          const angle = outerAngle + drag.manualOffset * 0.65 + baseAngle

          const rawX = Math.cos(angle) * outerRx
          const rawY = Math.sin(angle) * outerRy
          const bobY = viewportMode.reducedMotion
            ? 0
            : Math.sin(elapsed * 1.55 + i * 1.3) * 7 * orbitMotionFactor

          const x = stageLocalCx + (rawX * cosOuterTilt - rawY * sinOuterTilt)
          const y = stageLocalCy + (rawX * sinOuterTilt + rawY * cosOuterTilt) + bobY

          const depthNorm = (Math.sin(angle) + 1) * 0.5
          const isHovered = globalP < 0.04 && hoveredItemRef.current === `tech:${tech.id}`
          const scale = (0.78 + depthNorm * 0.28) * (isHovered ? 1.18 : 1)
          const opacity = (isHovered ? 1 : 0.48 + depthNorm * 0.52) * orbitFade

          badgeEl.style.opacity = opacity.toFixed(3)
          badgeEl.style.zIndex = String(isHovered ? 60 : 8 + Math.round(depthNorm * 22))
          badgeEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(4)})`
        }
      }

      // 2. Update 5 kartu proyek: mengorbit di atas tangan -> terlepas mulus terbang ke grid Selected Work
      const isOrbitInteractive = globalP < 0.04
      const hoverLerp = 1 - Math.exp(-12 * dt)
      let everyCardLanded = flightEnabled && targets.length === PROJECTS.length

      for (let i = 0; i < PROJECTS.length; i += 1) {
        const flyingEl = flyingCardRefs.current[i]
        if (!flyingEl) continue

        const project = PROJECTS[i]
        const cfg = FLIGHT_CONFIG[i]
        const target = targets[i]

        const baseAngle = (i / PROJECTS.length) * Math.PI * 2
        const angle = innerAngle + drag.manualOffset + baseAngle

        const rawX = Math.cos(angle) * innerRx
        const rawY = Math.sin(angle) * innerRy
        // Redam ayunan vertikal secara halus saat terbang agar kartu tidak naik-turun saat scroll pelan
        const bobY = viewportMode.reducedMotion
          ? 0
          : Math.sin(elapsed * 1.2 + i * 1.45) * 6 * orbitMotionFactor

        const px = rawX * cosInnerTilt - rawY * sinInnerTilt
        const py = rawX * sinInnerTilt + rawY * cosInnerTilt + bobY
        const depthNorm = (Math.sin(angle) + 1) * 0.5

        const isHovered = isOrbitInteractive && hoveredItemRef.current === `project:${project.id}`
        hoverLifts[i] += ((isHovered ? 1 : 0) - hoverLifts[i]) * hoverLerp
        const lift = hoverLifts[i] * orbitMotionFactor

        const cardBoxW =
          flightEnabled && target
            ? target.endWidth
            : Math.min(230, Math.max(168, stage.width * 0.5))
        const cardBoxH = flightEnabled && target ? target.endHeight : cardBoxW * 0.625

        // Skala perspektif alami saat mengorbit dengan pusat tepat di tengah kartu (origin-center)
        const desiredOrbitWidth = flightEnabled
          ? 142 + depthNorm * 72
          : Math.min(182, stage.width * 0.44) * (0.7 + depthNorm * 0.34)
        const orbitScale = (desiredOrbitWidth / Math.max(1, cardBoxW)) * (1 + lift * 0.12)
        const startCenterX = orbitCenterX + px
        const startCenterY = orbitCenterY + py - lift * 12
        const orbitRotate = -Math.cos(angle) * 5.2 * (1 - lift)
        const orbitOpacity = isHovered ? 1 : 0.46 + depthNorm * 0.54

        if (flightEnabled && target) {
          const localRaw = (globalP - cfg.start) / Math.max(0.01, cfg.end - cfg.start)
          const u = Math.max(0, Math.min(1, localRaw))
          const e = smootherstep(u)

          // Histeresis tipis di ambang pendaratan agar scroll mikro tidak memicu kedip bolak-balik
          const landed = landedFlags[i] ? u >= 0.992 : u >= 0.998
          landedFlags[i] = landed

          const slotEl = targetSlotRefs.current[i]
          const metaEl = targetMetaRefs.current[i]

          if (landed) {
            flyingEl.style.opacity = '0'
            flyingEl.style.visibility = 'hidden'
            flyingEl.style.pointerEvents = 'none'
          } else {
            everyCardLanded = false
            const endCenterX = target.endX + target.endWidth * 0.5
            const endCenterY = target.endY + target.endHeight * 0.5
            const arcOffset = Math.sin(e * Math.PI) * cfg.arcX

            const centerX = startCenterX + (endCenterX - startCenterX) * e + arcOffset
            const centerY = startCenterY + (endCenterY - startCenterY) * e
            const tx = centerX - cardBoxW * 0.5
            const ty = centerY - cardBoxH * 0.5
            const scale = orbitScale + (1 - orbitScale) * e
            const rotate = orbitRotate * (1 - e)
            const opacity = orbitOpacity + (1 - orbitOpacity) * smootherstep(Math.min(1, u * 3))

            flyingEl.style.visibility = 'visible'
            flyingEl.style.opacity = opacity.toFixed(3)
            flyingEl.style.pointerEvents = isOrbitInteractive ? 'auto' : 'none'
            flyingEl.style.zIndex = String(
              lift > 0.25
                ? 55
                : u > 0.08
                  ? 34 + i
                  : 12 + Math.round(depthNorm * 20),
            )
            flyingEl.style.transform = `translate3d(${tx.toFixed(3)}px, ${ty.toFixed(3)}px, 0) rotate(${rotate.toFixed(3)}deg) scale(${scale.toFixed(5)})`
          }

          if (slotEl) {
            slotEl.style.opacity = landed ? '1' : '0'
          }

          if (metaEl) {
            const metaProgress = Math.max(0, Math.min(1, (u - 0.72) / 0.28))
            const metaEased = smootherstep(metaProgress)
            metaEl.style.opacity = metaEased.toFixed(3)
            metaEl.style.transform = `translate3d(0, ${((1 - metaEased) * 14).toFixed(2)}px, 0)`
          }
        } else {
          everyCardLanded = false
          const tx = startCenterX - cardBoxW * 0.5
          const ty = startCenterY - cardBoxH * 0.5
          flyingEl.style.visibility = 'visible'
          flyingEl.style.opacity = orbitOpacity.toFixed(3)
          flyingEl.style.pointerEvents = 'auto'
          flyingEl.style.zIndex = String(lift > 0.25 ? 55 : 12 + Math.round(depthNorm * 20))
          flyingEl.style.transform = `translate3d(${tx.toFixed(3)}px, ${ty.toFixed(3)}px, 0) rotate(${orbitRotate.toFixed(3)}deg) scale(${orbitScale.toFixed(5)})`
        }
      }

      if (everyCardLanded && rawP >= 0.9998 && smoothP >= 0.9998) {
        allLandedSettled = true
      }
    }

    gsap.ticker.add(renderLoop)

    return () => {
      gsap.ticker.remove(renderLoop)
      resizeObserver.disconnect()
      window.removeEventListener('resize', measureGeometry)
    }
  }, [flightEnabled, measureGeometry, viewportMode.reducedMotion])

  const handleStagePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    dragRef.current.isDragging = true
    dragRef.current.lastClientX = event.clientX
    dragRef.current.totalDragDistance = 0
    dragRef.current.angularVelocity = 0
    setIsDraggingUi(true)
  }

  const handleStagePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.isDragging) return
    const deltaX = event.clientX - dragRef.current.lastClientX
    dragRef.current.lastClientX = event.clientX
    dragRef.current.totalDragDistance += Math.abs(deltaX)

    const angleDelta = deltaX * 0.0085
    dragRef.current.manualOffset += angleDelta
    dragRef.current.angularVelocity = Math.max(-5.5, Math.min(5.5, angleDelta * 45))
  }

  const endStageDrag = () => {
    if (!dragRef.current.isDragging) return
    dragRef.current.isDragging = false
    setIsDraggingUi(false)
  }

  const rowOneProjects = PROJECTS.slice(0, 3)
  const rowTwoProjects = PROJECTS.slice(3, 5)

  return (
    <div ref={containerRef} className="relative">
      {/* LAYER 5 KARTU PROYEK: MENGORBIT DI ATAS TANGAN -> TERBANG MENDARAT KE GRID KARYA */}
      <div
        aria-hidden={flightEnabled ? undefined : true}
        className="pointer-events-none absolute inset-0 z-30 overflow-visible"
      >
        {PROJECTS.map((project, index) => {
          const hoverKey = `project:${project.id}`
          const isHovered = hoveredItem === hoverKey
          return (
            <button
              key={`orbit-flight-${project.id}`}
              ref={(el) => {
                flyingCardRefs.current[index] = el
              }}
              type="button"
              onMouseEnter={() => setHoveredItem(hoverKey)}
              onMouseLeave={() => setHoveredItem((curr) => (curr === hoverKey ? null : curr))}
              onFocus={() => setHoveredItem(hoverKey)}
              onBlur={() => setHoveredItem((curr) => (curr === hoverKey ? null : curr))}
              onClick={() => {
                if (dragRef.current.totalDragDistance > 6) return
                onSelectProject(project.id)
              }}
              aria-label={`Lihat proyek ${project.number} ${project.title}`}
              style={{
                width: '380px',
                height: '238px',
                transformOrigin: 'center center',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
              }}
              className={`absolute top-0 left-0 cursor-pointer overflow-hidden rounded-xl border bg-[#121215] text-left transition-colors duration-200 will-change-transform ${
                isHovered
                  ? 'border-[#64DFDF] shadow-[0_28px_64px_-16px_rgba(0,0,0,0.92)]'
                  : 'border-[#27272A] shadow-[0_20px_48px_-16px_rgba(0,0,0,0.85)]'
              }`}
            >
              <ProjectPreviewMockup project={project} variant="editorial" />
            </button>
          )
        })}
      </div>

      {/* ==================== HERO SECTION ==================== */}
      <section id="beranda" aria-labelledby="hero-heading" className="relative">
        <div className="mx-auto max-w-[1360px] px-5 pt-12 pb-16 sm:px-8 sm:pt-18 sm:pb-22 lg:px-12 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Kolom Kiri (6 kolom) */}
            <div ref={heroCopyRef} className="min-w-0 will-change-transform lg:col-span-6">
              <WaveHeroTitle
                id="hero-heading"
                lines={['Muhammad', 'Ardy Nansyah']}
                accentDot
                className="text-[clamp(2.55rem,8vw,5.4rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA] lg:text-[clamp(3.6rem,5.2vw,5.4rem)]"
              />

              <p
                ref={heroBioRef}
                className="mt-6 max-w-[48ch] text-base leading-[1.65] text-[#A1A1AA] sm:text-lg"
              >
                <span className="font-medium text-[#FAFAFA]">{PROFILE.role}</span> di Jakarta.
                Membangun aplikasi web dengan React, TypeScript, Tailwind CSS, dan API browser
                seperti WebRTC, Web Audio, serta HTML5 Canvas.
              </p>

              <div
                ref={heroCtaRef}
                className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              >
                <a
                  href="#karya"
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#FAFAFA] px-7 text-sm font-bold text-[#09090B] transition-all duration-150 hover:bg-[#64DFDF] active:scale-[0.98]"
                >
                  <span>Lihat Karya</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#27272A] bg-[#09090B]/70 px-7 text-sm font-medium text-[#FAFAFA] transition-all duration-150 hover:border-[#64DFDF]/70 hover:bg-[#121215] active:scale-[0.98]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight
                    className="h-4 w-4 text-[#A1A1AA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#64DFDF]"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>

            {/* Kolom Kanan (6 kolom): Stage Tangan Menengadah + Cincin Orbit + Tech Stack Badges */}
            <div className="min-w-0 lg:col-span-6">
              <div
                ref={heroStageRef}
                onPointerDown={handleStagePointerDown}
                onPointerMove={handleStagePointerMove}
                onPointerUp={endStageDrag}
                onPointerCancel={endStageDrag}
                onPointerLeave={endStageDrag}
                role="region"
                aria-label="Orbit interaktif proyek dan tech stack di atas telapak tangan"
                className={`relative h-[410px] w-full bg-transparent select-none touch-pan-y sm:h-[470px] lg:h-[520px] ${
                  isDraggingUi ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                {/* Dekorasi orbit (tangan + 2 lintasan elips tipis + 5 badge tech stack) */}
                <div ref={orbitDecorRef} className="pointer-events-none absolute inset-0">
                  {/* Aset tangan transparan masuk dari kanan bawah tanpa bingkai */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-0 z-10 flex w-[92%] items-end justify-end sm:w-[86%] lg:w-[84%]"
                  >
                    <img
                      src="/hand.png"
                      alt=""
                      width={1400}
                      height={433}
                      draggable={false}
                      className="h-auto w-full object-contain object-right-bottom brightness-90 contrast-105 saturate-[0.9] [mask-image:linear-gradient(to_left,transparent_0%,rgba(0,0,0,0.45)_10%,rgba(0,0,0,0.88)_22%,black_38%,black_100%)]"
                    />
                  </div>

                  {/* 2 Cincin lintasan elips minimalis di atas telapak tangan */}
                  <svg
                    viewBox="0 0 600 460"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-15 h-full w-full"
                  >
                    <ellipse
                      cx="288"
                      cy="189"
                      rx="200"
                      ry="68"
                      stroke="#FAFAFA"
                      strokeOpacity="0.16"
                      strokeWidth="1"
                      transform="rotate(-6.3 288 189)"
                    />
                    <ellipse
                      cx="288"
                      cy="189"
                      rx="258"
                      ry="96"
                      stroke="#64DFDF"
                      strokeOpacity="0.16"
                      strokeWidth="1"
                      strokeDasharray="4 6"
                      transform="rotate(8 288 189)"
                    />
                  </svg>

                  {/* Orbit Luar: 5 Ikon Tech Stack berputar berlawanan arah tanpa pill teks */}
                  {ORBIT_TECH_NODES.map((tech, index) => {
                    const hoverKey = `tech:${tech.id}`
                    const isHovered = hoveredItem === hoverKey
                    return (
                      <div
                        key={tech.id}
                        ref={(el) => {
                          techBadgeRefs.current[index] = el
                        }}
                        onMouseEnter={() => setHoveredItem(hoverKey)}
                        onMouseLeave={() =>
                          setHoveredItem((curr) => (curr === hoverKey ? null : curr))
                        }
                        aria-label={tech.label}
                        className="group/orbit-tech pointer-events-auto absolute top-0 left-0 flex cursor-default items-center justify-center p-1 will-change-transform"
                      >
                        <img
                          src={tech.iconSrc}
                          alt={tech.label}
                          width={32}
                          height={32}
                          draggable={false}
                          className={`h-7 w-7 object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)] transition-[filter,transform] duration-200 sm:h-8 sm:w-8 ${
                            isHovered ? 'brightness-110' : ''
                          }`}
                        />
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded bg-[#09090B]/95 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-[#FAFAFA] opacity-0 ring-1 ring-[#27272A] transition-opacity duration-150 group-hover/orbit-tech:opacity-100"
                        >
                          {tech.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== KINETIC VELOCITY MARQUEE ==================== */}
      <KineticMarquee />

      {/* ==================== SELECTED WORK GRID (#karya) ==================== */}
      <section
        id="karya"
        aria-labelledby="selected-work-heading"
        className="relative border-b border-[#27272A]/60"
      >
        <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
          {/* Header Selected Work */}
          <div className="mb-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <MaskedHeading
                as="h2"
                id="selected-work-heading"
                lines={['Karya pilihan']}
                accentDot
                className="text-[clamp(2.25rem,5vw,4.1rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
              />
            </div>

            <p className="max-w-[38ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-right sm:text-base">
              Lima aplikasi web yang berjalan langsung di browser, dari kasir suara warung sampai
              kamera WebRTC
            </p>
          </div>

          {/* Baris 1: Grid 3 Kolom dengan editorial masonry stagger di kolom tengah */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
            {rowOneProjects.map((project, idx) => (
              <ProjectGridCard
                key={project.id}
                project={project}
                slotRef={(el) => {
                  targetSlotRefs.current[idx] = el
                }}
                metaRef={(el) => {
                  targetMetaRefs.current[idx] = el
                }}
                isHighlighted={highlightedProjectId === project.id}
                staggerClass={idx === 1 ? 'lg:mt-10' : ''}
              />
            ))}
          </div>

          {/* Baris 2: Grid 2 Kolom proporsional (tepi kiri-kanan sejajar kontainer) */}
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-14 lg:gap-7">
            {rowTwoProjects.map((project, offsetIdx) => {
              const idx = offsetIdx + 3
              return (
                <ProjectGridCard
                  key={project.id}
                  project={project}
                  slotRef={(el) => {
                    targetSlotRefs.current[idx] = el
                  }}
                  metaRef={(el) => {
                    targetMetaRefs.current[idx] = el
                  }}
                  isHighlighted={highlightedProjectId === project.id}
                  staggerClass={offsetIdx === 1 ? 'md:mt-8' : ''}
                />
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}

interface ProjectGridCardProps {
  readonly project: Project
  readonly slotRef: (el: HTMLDivElement | null) => void
  readonly metaRef: (el: HTMLDivElement | null) => void
  readonly isHighlighted: boolean
  readonly staggerClass: string
}

function ProjectGridCard({
  project,
  slotRef,
  metaRef,
  isHighlighted,
  staggerClass,
}: ProjectGridCardProps) {
  const primaryLink = project.liveUrl ?? project.repoUrl
  const primaryLabel = project.liveUrl ? project.domainLabel : 'GitHub'

  return (
    <article
      id={`project-${project.id}`}
      className={`group flex flex-col ${staggerClass}`}
    >
      {/* Target slot tempat kartu yang terbang dari orbit tangan mendarat presisi */}
      <div
        ref={slotRef}
        className={`aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#121215] transition-colors duration-200 ${
          isHighlighted
            ? 'border-[#64DFDF] ring-1 ring-[#64DFDF]/70'
            : 'border-[#27272A]/85 group-hover:border-[#64DFDF]/65'
        }`}
      >
        <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.025]">
          <ProjectPreviewMockup project={project} variant="editorial" />
        </div>
      </div>

      {/* Metadata di bawah kartu */}
      <div ref={metaRef} className="mt-5 flex flex-col justify-between gap-4 will-change-transform">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#71717A]">{project.category}</p>
            <h3 className="font-display mt-1.5 text-xl font-bold leading-[1.02] tracking-[-0.03em] text-[#FAFAFA] sm:text-2xl">
              {project.title}
            </h3>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-display text-lg font-bold leading-none tracking-[-0.03em] text-[#FAFAFA] sm:text-xl">
              {project.metricHighlight}
            </p>
            <p className="mt-1 text-[11px] text-[#A1A1AA]">{project.metricLabel}</p>
          </div>
        </div>

        <p className="text-sm leading-[1.6] text-[#A1A1AA]">{project.summary}</p>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#27272A]/60 pt-3.5">
          <ul
            aria-label={`Teknologi ${project.title}`}
            className="flex flex-wrap gap-1.5"
          >
            {project.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-[#27272A]/80 bg-[#121215]/90 px-2.5 py-0.5 text-[11px] font-medium text-[#A1A1AA] transition-colors group-hover:border-[#3F3F46] group-hover:text-[#FAFAFA]"
              >
                {tech}
              </li>
            ))}
          </ul>

          {primaryLink && (
            <a
              href={primaryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[34px] items-center gap-1 text-xs font-medium text-[#FAFAFA] transition-colors hover:text-[#64DFDF]"
            >
              <span>{primaryLabel}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
