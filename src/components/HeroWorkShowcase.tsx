import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PROFILE, PROJECTS, type Project, type ProjectId } from '../data/portfolio'
import { KineticMarquee } from './KineticMarquee'
import { MaskedHeading } from './MaskedHeading'
import { ProjectPreviewMockup } from './ProjectPreviewMockup'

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
}

interface DragOrbitState {
  isDragging: boolean
  lastClientX: number
  totalDragDistance: number
  angularVelocity: number
  manualOffset: number
}

const SWISS_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1]
const DESKTOP_FLIGHT_BREAKPOINT = 1024

const INNER_ORBIT_SPEED = 0.34
const OUTER_ORBIT_SPEED = -0.22
const INNER_TILT_RAD = -0.11
const OUTER_TILT_RAD = 0.14

const ORBIT_TECH_NODES: readonly OrbitTechNode[] = [
  { id: 'react', label: 'React' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'tailwind', label: 'Tailwind' },
  { id: 'vite', label: 'Vite' },
  { id: 'framer', label: 'Framer' },
]

// Jendela staggered saat kartu terlepas dari orbit di atas tangan & terbang ke grid Selected Work
const FLIGHT_CONFIG: readonly FlightTiming[] = [
  { start: 0.0, end: 0.56, arcX: -52 },
  { start: 0.05, end: 0.62, arcX: -10 },
  { start: 0.1, end: 0.68, arcX: 46 },
  { start: 0.22, end: 0.86, arcX: -34 },
  { start: 0.28, end: 0.95, arcX: 38 },
]

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function TechGlyph({ id }: { readonly id: string }) {
  switch (id) {
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9" ry="3.6" stroke="currentColor" strokeWidth="1.5" />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9"
            ry="3.6"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(120 12 12)"
          />
        </svg>
      )
    case 'typescript':
      return (
        <span className="font-mono-meta text-[9px] font-medium tracking-tight text-current">
          TS
        </span>
      )
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M4 11c1.2-3 3.2-4.5 6-4.5 3.6 0 4.2 2.7 6.3 3.2 1.4.3 2.6-.2 3.7-1.7-1.2 3-3.2 4.5-6 4.5-3.6 0-4.2-2.7-6.3-3.2C6.3 9 5.1 9.5 4 11Zm0 5.5c1.2-3 3.2-4.5 6-4.5 3.6 0 4.2 2.7 6.3 3.2 1.4.3 2.6-.2 3.7-1.7-1.2 3-3.2 4.5-6 4.5-3.6 0-4.2-2.7-6.3-3.2-1.4-.3-2.6.2-3.7 1.7Z"
            fill="currentColor"
          />
        </svg>
      )
    case 'vite':
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M13.5 3L5.5 13.5h5.2L9.8 21l8.7-11h-5.3L13.5 3Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" aria-hidden="true">
          <path
            d="M6 4h12v5.5h-6L6 4Zm0 5.5h6l6 5.5H6V9.5Zm0 5.5h6V20l-6-5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      )
  }
}

export function HeroWorkShowcase({
  highlightedProjectId,
  onSelectProject,
}: HeroWorkShowcaseProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const heroCopyRef = useRef<HTMLDivElement | null>(null)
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

    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0
    let innerAngle = 0.42
    let outerAngle = 0.9
    let speedMultiplier = 1
    const hoverLifts = PROJECTS.map(() => 0)

    const renderLoop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000))
      lastTime = now
      elapsed += dt

      const stage = stageGeomRef.current
      const targets = targetGeomsRef.current
      const drag = dragRef.current

      // Smooth lerp perlambatan saat hover kartu atau badge tech stack
      const targetSpeed = viewportMode.reducedMotion ? 0 : hoveredItemRef.current !== null ? 0.08 : 1
      speedMultiplier += (targetSpeed - speedMultiplier) * Math.min(1, dt * 6)

      // Fisika inersia & damping setelah drag horizontal dilepas
      if (!drag.isDragging) {
        drag.manualOffset += drag.angularVelocity * dt
        drag.angularVelocity *= Math.pow(0.06, dt)
        if (Math.abs(drag.angularVelocity) < 0.001) {
          drag.angularVelocity = 0
        }
      }

      if (!viewportMode.reducedMotion && !drag.isDragging) {
        innerAngle += INNER_ORBIT_SPEED * speedMultiplier * dt
        outerAngle += OUTER_ORBIT_SPEED * speedMultiplier * dt
      }

      const { start, end } = flightRangeRef.current
      const globalP = flightEnabled
        ? Math.max(0, Math.min(1, (window.scrollY - start) / Math.max(1, end - start)))
        : 0

      // Fade lembut Hero teks kiri & dekorasi orbit (tangan + cincin + tech stack) saat mulai scroll turun
      if (flightEnabled && heroCopyRef.current) {
        const heroFade = Math.max(0, Math.min(1, globalP / 0.34))
        heroCopyRef.current.style.opacity = (1 - heroFade * 0.72).toFixed(3)
        heroCopyRef.current.style.transform = `translate3d(0, ${(-heroFade * 24).toFixed(1)}px, 0)`
      }

      const orbitFade = flightEnabled ? 1 - Math.max(0, Math.min(1, globalP / 0.3)) : 1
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

      // 1. Update 5 node tech stack di lintasan orbit luar (relatif terhadap heroStage)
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
        const bobY = viewportMode.reducedMotion ? 0 : Math.sin(elapsed * 1.55 + i * 1.3) * 7

        const x = stageLocalCx + (rawX * cosOuterTilt - rawY * sinOuterTilt)
        const y = stageLocalCy + (rawX * sinOuterTilt + rawY * cosOuterTilt) + bobY

        const depthNorm = (Math.sin(angle) + 1) * 0.5
        const isHovered = hoveredItemRef.current === `tech:${tech.id}`
        const scale = (0.78 + depthNorm * 0.28) * (isHovered ? 1.12 : 1)
        const opacity = (isHovered ? 1 : 0.42 + depthNorm * 0.58) * orbitFade

        badgeEl.style.opacity = opacity.toFixed(3)
        badgeEl.style.zIndex = String(isHovered ? 60 : 8 + Math.round(depthNorm * 22))
        badgeEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`
      }

      // 2. Update 5 kartu proyek: mengorbit di atas tangan -> terlepas mulus terbang ke grid Selected Work
      const isOrbitInteractive = globalP < 0.05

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
        const bobY = viewportMode.reducedMotion ? 0 : Math.sin(elapsed * 1.2 + i * 1.45) * 6

        const px = rawX * cosInnerTilt - rawY * sinInnerTilt
        const py = rawX * sinInnerTilt + rawY * cosInnerTilt + bobY
        const depthNorm = (Math.sin(angle) + 1) * 0.5

        const isHovered = isOrbitInteractive && hoveredItemRef.current === `project:${project.id}`
        hoverLifts[i] += ((isHovered ? 1 : 0) - hoverLifts[i]) * 0.16
        const lift = hoverLifts[i]

        const cardBoxW =
          flightEnabled && target
            ? target.endWidth
            : Math.min(230, Math.max(168, stage.width * 0.5))
        const cardBoxH = flightEnabled && target ? target.endHeight : cardBoxW * 0.625

        // Skala perspektif alami saat mengorbit (kartu di depan lebih besar & tajam, di belakang mengecil)
        const desiredOrbitWidth = flightEnabled
          ? 142 + depthNorm * 72
          : Math.min(182, stage.width * 0.44) * (0.7 + depthNorm * 0.34)
        const orbitScale = (desiredOrbitWidth / Math.max(1, cardBoxW)) * (1 + lift * 0.12)
        const orbitLeft = orbitCenterX + px - (cardBoxW * orbitScale) * 0.5
        const orbitTop = orbitCenterY + py - (cardBoxH * orbitScale) * 0.5 - lift * 12
        const orbitRotate = -Math.cos(angle) * 5.2 * (1 - lift)
        const orbitOpacity = isHovered ? 1 : 0.46 + depthNorm * 0.54

        if (flightEnabled && target) {
          const localRaw = (globalP - cfg.start) / Math.max(0.01, cfg.end - cfg.start)
          const u = Math.max(0, Math.min(1, localRaw))
          const e = easeInOutCubic(u)
          const landed = u >= 0.995

          const slotEl = targetSlotRefs.current[i]
          const metaEl = targetMetaRefs.current[i]

          if (landed) {
            flyingEl.style.opacity = '0'
            flyingEl.style.visibility = 'hidden'
            flyingEl.style.pointerEvents = 'none'
          } else {
            const arcOffset = Math.sin(u * Math.PI) * cfg.arcX
            const x = orbitLeft + (target.endX - orbitLeft) * e + arcOffset
            const y = orbitTop + (target.endY - orbitTop) * e
            const scale = orbitScale + (1 - orbitScale) * e
            const rotate = orbitRotate * (1 - e)
            const opacity = orbitOpacity + (1 - orbitOpacity) * Math.min(1, u * 3.2)

            flyingEl.style.visibility = 'visible'
            flyingEl.style.opacity = opacity.toFixed(3)
            flyingEl.style.pointerEvents = isOrbitInteractive ? 'auto' : 'none'
            flyingEl.style.zIndex = String(
              lift > 0.25
                ? 55
                : u > 0.02
                  ? 34 + i
                  : 12 + Math.round(depthNorm * 20),
            )
            flyingEl.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rotate.toFixed(2)}deg) scale(${scale.toFixed(4)})`
          }

          if (slotEl) {
            slotEl.style.opacity = landed ? '1' : '0'
          }

          if (metaEl) {
            const metaProgress = Math.max(0, Math.min(1, (u - 0.72) / 0.28))
            const metaEased = easeInOutCubic(metaProgress)
            metaEl.style.opacity = metaEased.toFixed(3)
            metaEl.style.transform = `translate3d(0, ${((1 - metaEased) * 14).toFixed(1)}px, 0)`
          }
        } else {
          // Mode mobile / tablet / reduced-motion: tetap mengorbit mulus di atas tangan
          flyingEl.style.visibility = 'visible'
          flyingEl.style.opacity = orbitOpacity.toFixed(3)
          flyingEl.style.pointerEvents = 'auto'
          flyingEl.style.zIndex = String(lift > 0.25 ? 55 : 12 + Math.round(depthNorm * 20))
          flyingEl.style.transform = `translate3d(${orbitLeft.toFixed(2)}px, ${orbitTop.toFixed(2)}px, 0) rotate(${orbitRotate.toFixed(2)}deg) scale(${orbitScale.toFixed(4)})`
        }
      }

      rafId = window.requestAnimationFrame(renderLoop)
    }

    rafId = window.requestAnimationFrame(renderLoop)

    return () => {
      window.cancelAnimationFrame(rafId)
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
                transformOrigin: 'top left',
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
              <MaskedHeading
                as="h1"
                id="hero-heading"
                lines={['Muhammad', 'Ardy Nansyah']}
                accentDot
                immediate
                className="text-[clamp(2.55rem,8vw,5.4rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA] lg:text-[clamp(3.6rem,5.2vw,5.4rem)]"
              />

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14, ease: SWISS_EASE }}
                className="mt-6 max-w-[48ch] text-base leading-[1.65] text-[#A1A1AA] sm:text-lg"
              >
                <span className="font-medium text-[#FAFAFA]">{PROFILE.role}</span> yang fokus
                membangun aplikasi web modern dengan React, TypeScript, dan performa tinggi di
                setiap perangkat.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.22, ease: SWISS_EASE }}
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
              </motion.div>
            </div>

            {/* Kolom Kanan (6 kolom) — Stage Tangan Menengadah + Cincin Orbit + Tech Stack Badges */}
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

                  {/* Orbit Luar: 5 Badge Tech Stack berputar berlawanan arah */}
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
                        className={`pointer-events-auto absolute top-0 left-0 inline-flex cursor-default items-center gap-1.5 rounded-md border bg-[#121215]/92 px-2.5 py-1.5 transition-colors duration-200 will-change-transform ${
                          isHovered
                            ? 'border-[#64DFDF] text-[#FAFAFA]'
                            : 'border-[#27272A]/90 text-[#A1A1AA]'
                        }`}
                      >
                        <span className={isHovered ? 'text-[#64DFDF]' : 'text-[#FAFAFA]'}>
                          <TechGlyph id={tech.id} />
                        </span>
                        <span className="font-mono-meta text-[9px] font-medium tracking-widest whitespace-nowrap text-[#FAFAFA] uppercase">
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
              <p className="font-mono-meta text-[11px] tracking-widest text-[#64DFDF] uppercase">
                01 // KARYA PILIHAN
              </p>
              <MaskedHeading
                as="h2"
                id="selected-work-heading"
                lines={['Karya pilihan']}
                accentDot
                className="mt-3 text-[clamp(2.25rem,5vw,4.1rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
              />
            </div>

            <p className="max-w-[34ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-right sm:text-base">
              Rapi di arsitektur. Cepat di browser.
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
            <div className="flex items-center gap-2 font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
              <span className="text-[#64DFDF]">{project.number}</span>
              <span>/</span>
              <span className="truncate">{project.category}</span>
            </div>
            <h3 className="font-display mt-1.5 text-xl font-bold leading-[1.02] tracking-[-0.03em] text-[#FAFAFA] sm:text-2xl">
              {project.title}
            </h3>
          </div>

          <div className="shrink-0 text-right">
            <p className="font-display text-lg font-bold leading-none tracking-[-0.03em] text-[#FAFAFA] sm:text-xl">
              {project.metricHighlight}
            </p>
            <p className="mt-1 font-mono-meta text-[9px] tracking-wider text-[#A1A1AA]">
              {project.metricLabel}
            </p>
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
                className="border border-[#27272A]/80 bg-[#121215]/90 px-2 py-0.5 font-mono-meta text-[10px] tracking-wider text-[#A1A1AA] uppercase transition-colors group-hover:border-[#3F3F46] group-hover:text-[#FAFAFA]"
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
              className="inline-flex min-h-[34px] items-center gap-1 font-mono-meta text-[11px] font-medium tracking-wider text-[#FAFAFA] uppercase transition-colors hover:text-[#64DFDF]"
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
