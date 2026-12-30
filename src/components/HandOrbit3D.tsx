import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { ArrowUpRight } from 'lucide-react'
import * as THREE from 'three'
import type { Project, ProjectId } from '../data/portfolio'

interface HandOrbit3DProps {
  readonly projects: readonly Project[]
  readonly onSelectProject: (projectId: ProjectId) => void
}

interface OrbitTechNode {
  readonly id: string
  readonly label: string
}

interface DragPhysicsState {
  isDragging: boolean
  lastClientX: number
  totalDragDistance: number
  angularVelocity: number
  manualOffset: number
}

const ORBIT_PROJECT_IDS: readonly ProjectId[] = [
  'notara',
  'dompet-recap',
  'repulse',
  'ud-tresnojoyo',
]

const ORBIT_TECH_NODES: readonly OrbitTechNode[] = [
  { id: 'react', label: 'React' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'tailwind', label: 'Tailwind' },
  { id: 'vite', label: 'Vite' },
  { id: 'framer', label: 'Framer' },
]

const INNER_RX = 1.92
const INNER_RZ = 1.28
const OUTER_RX = 2.72
const OUTER_RZ = 1.76
const INNER_BASE_SPEED = 0.32
const OUTER_BASE_SPEED = -0.2

interface WebGLErrorBoundaryProps {
  readonly fallback: ReactNode
  readonly children: ReactNode
}

interface WebGLErrorBoundaryState {
  hasError: boolean
}

class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  state: WebGLErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true }
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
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
        <span className="font-mono-meta text-[10px] font-medium tracking-tight text-current">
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

function MiniCardTelemetry({ id }: { readonly id: ProjectId }) {
  switch (id) {
    case 'notara':
      return (
        <div className="mt-2 flex items-center justify-between border border-[#27272A]/80 bg-[#09090B]/95 px-2 py-1">
          <span className="font-mono-meta text-[8px] tracking-widest text-[#A1A1AA] uppercase">
            VOICE POS
          </span>
          <div className="flex h-2.5 items-end gap-[2px]" aria-hidden="true">
            {[45, 92, 58, 100, 48, 76].map((h, i) => (
              <span
                key={i}
                style={{ height: `${h}%` }}
                className={`w-[2px] ${i === 3 ? 'bg-[#FF4D00]' : 'bg-[#FAFAFA]/75'}`}
              />
            ))}
          </div>
        </div>
      )
    case 'dompet-recap':
      return (
        <div className="mt-2 flex items-end justify-between gap-2 border border-[#27272A]/80 bg-[#09090B]/95 px-2 py-1">
          <span className="font-mono-meta text-[8px] tracking-widest text-[#A1A1AA] uppercase">
            PWA · RECAP
          </span>
          <div className="flex h-2.5 items-end gap-0.5" aria-hidden="true">
            <span className="h-[95%] w-1.5 bg-[#FF4D00]" />
            <span className="h-[62%] w-1.5 bg-[#FAFAFA]/80" />
            <span className="h-[78%] w-1.5 bg-[#71717A]" />
            <span className="h-[46%] w-1.5 bg-[#3F3F46]" />
          </div>
        </div>
      )
    case 'repulse':
      return (
        <div className="mt-2 border border-[#27272A]/80 bg-[#09090B]/95 px-2 py-1">
          <div className="flex items-center justify-between font-mono-meta text-[8px] tracking-widest uppercase">
            <span className="text-[#A1A1AA]">REST</span>
            <span className="tabular-nums text-[#FAFAFA]">01:24</span>
          </div>
          <div className="mt-1 h-[2px] w-full bg-[#27272A]">
            <div className="h-full w-2/3 bg-[#FF4D00]" />
          </div>
        </div>
      )
    default:
      return (
        <div className="mt-2 flex items-center justify-between border border-[#27272A]/80 bg-[#09090B]/95 px-2 py-1 font-mono-meta text-[8px] tracking-widest uppercase">
          <span className="truncate text-[#FAFAFA]">ud-tresnojoyo</span>
          <span className="text-[#FF4D00]">CF</span>
        </div>
      )
  }
}

interface OrbitRingProps {
  readonly rx: number
  readonly rz: number
  readonly opacity: number
  readonly rotation: readonly [number, number, number]
}

function EllipticalOrbitRing({ rx, rz, opacity, rotation }: OrbitRingProps) {
  const geometry = useMemo(() => {
    const curve = new THREE.EllipseCurve(0, 0, rx, rz, 0, Math.PI * 2, false, 0)
    const points2D = curve.getPoints(128)
    const points3D = points2D.map((pt) => new THREE.Vector3(pt.x, 0, pt.y))
    return new THREE.BufferGeometry().setFromPoints(points3D)
  }, [rx, rz])

  const material = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#FAFAFA',
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    [opacity],
  )

  const lineObject = useMemo(() => new THREE.LineLoop(geometry, material), [geometry, material])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  return <primitive object={lineObject} rotation={[rotation[0], rotation[1], rotation[2]]} />
}

function VerticalAxisGuide() {
  const geometry = useMemo(() => {
    const pts = [new THREE.Vector3(0, -1.05, 0), new THREE.Vector3(0, 0, 0)]
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [])

  const material = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#FAFAFA',
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      }),
    [],
  )

  const lineObject = useMemo(() => new THREE.Line(geometry, material), [geometry, material])

  useEffect(() => {
    return () => {
      geometry.dispose()
      material.dispose()
    }
  }, [geometry, material])

  return <primitive object={lineObject} />
}

interface OrbitSceneProps {
  readonly orbitProjects: readonly Project[]
  readonly rigScale: number
  readonly cardDistanceFactor: number
  readonly techDistanceFactor: number
  readonly reducedMotion: boolean
  readonly dragRef: MutableRefObject<DragPhysicsState>
  readonly hoveredItem: string | null
  readonly onHoverChange: (id: string | null) => void
  readonly onSelectProject: (projectId: ProjectId) => void
}

function OrbitScene({
  orbitProjects,
  rigScale,
  cardDistanceFactor,
  techDistanceFactor,
  reducedMotion,
  dragRef,
  hoveredItem,
  onHoverChange,
  onSelectProject,
}: OrbitSceneProps) {
  const innerAngleRef = useRef<number>(0.48)
  const outerAngleRef = useRef<number>(0.72)
  const speedMultiplierRef = useRef<number>(1)

  const projectGroupRefs = useRef<(THREE.Group | null)[]>([])
  const projectDomRefs = useRef<(HTMLButtonElement | null)[]>([])
  const techGroupRefs = useRef<(THREE.Group | null)[]>([])
  const techDomRefs = useRef<(HTMLDivElement | null)[]>([])

  const innerPlaneEuler = useMemo(() => new THREE.Euler(0.28, 0, -0.07), [])
  const outerPlaneEuler = useMemo(() => new THREE.Euler(0.38, 0.12, 0.09), [])
  const tempVec = useMemo(() => new THREE.Vector3(), [])

  const initialProjectPositions = useMemo((): readonly [number, number, number][] => {
    const count = orbitProjects.length
    return orbitProjects.map((_, i) => {
      const angle = 0.48 + (i / count) * Math.PI * 2
      const v = new THREE.Vector3(Math.cos(angle) * INNER_RX, 0, Math.sin(angle) * INNER_RZ)
      v.applyEuler(innerPlaneEuler)
      return [v.x, v.y, v.z]
    })
  }, [orbitProjects, innerPlaneEuler])

  const initialTechPositions = useMemo((): readonly [number, number, number][] => {
    const count = ORBIT_TECH_NODES.length
    return ORBIT_TECH_NODES.map((_, i) => {
      const angle = 0.72 + (i / count) * Math.PI * 2
      const v = new THREE.Vector3(Math.cos(angle) * OUTER_RX, 0.18, Math.sin(angle) * OUTER_RZ)
      v.applyEuler(outerPlaneEuler)
      return [v.x, v.y, v.z]
    })
  }, [outerPlaneEuler])

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const elapsed = state.clock.elapsedTime
    const drag = dragRef.current

    // Lerp kecepatan putaran: melambat drastis secara halus saat kursor hover kartu/ikon
    const targetSpeed = reducedMotion ? 0 : hoveredItem !== null ? 0.1 : 1
    speedMultiplierRef.current = THREE.MathUtils.lerp(
      speedMultiplierRef.current,
      targetSpeed,
      Math.min(1, delta * 5.5),
    )

    // Inersia & redaman halus setelah drag horizontal dilepas
    if (!drag.isDragging) {
      drag.manualOffset += drag.angularVelocity * delta
      drag.angularVelocity *= Math.pow(0.06, delta)
      if (Math.abs(drag.angularVelocity) < 0.001) {
        drag.angularVelocity = 0
      }
    }

    if (!reducedMotion && !drag.isDragging) {
      innerAngleRef.current += INNER_BASE_SPEED * speedMultiplierRef.current * delta
      outerAngleRef.current += OUTER_BASE_SPEED * speedMultiplierRef.current * delta
    }

    // Update 4 kartu proyek di lintasan orbit utama
    const projectCount = orbitProjects.length
    for (let i = 0; i < projectCount; i += 1) {
      const group = projectGroupRefs.current[i]
      if (!group) continue

      const project = orbitProjects[i]
      const baseAngle = (i / projectCount) * Math.PI * 2
      const angle = innerAngleRef.current + drag.manualOffset + baseAngle

      const bobY = reducedMotion ? 0 : Math.sin(elapsed * 1.1 + i * 1.55) * 0.065
      tempVec.set(Math.cos(angle) * INNER_RX, bobY, Math.sin(angle) * INNER_RZ)
      tempVec.applyEuler(innerPlaneEuler)
      group.position.copy(tempVec)

      // Depth scaling & opacity alami mengikuti kedalaman sumbu Z (depan lebih besar & tajam)
      const depthNorm = THREE.MathUtils.clamp((tempVec.z / INNER_RZ + 1) * 0.5, 0, 1)
      const isHovered = hoveredItem === `project:${project.id}`
      const scaleFactor = (0.82 + depthNorm * 0.26) * (isHovered ? 1.1 : 1)
      const opacityValue = isHovered ? 1 : 0.45 + depthNorm * 0.55

      const domEl = projectDomRefs.current[i]
      if (domEl) {
        domEl.style.transform = `scale(${scaleFactor.toFixed(3)})`
        domEl.style.opacity = opacityValue.toFixed(3)
      }
    }

    // Update 5 node tech stack di lintasan luar dengan floating bobbing lembut
    const techCount = ORBIT_TECH_NODES.length
    for (let i = 0; i < techCount; i += 1) {
      const group = techGroupRefs.current[i]
      if (!group) continue

      const tech = ORBIT_TECH_NODES[i]
      const baseAngle = (i / techCount) * Math.PI * 2
      const angle = outerAngleRef.current + drag.manualOffset * 0.65 + baseAngle

      const bobY = reducedMotion ? 0 : Math.sin(elapsed * 1.45 + i * 1.25) * 0.14
      tempVec.set(Math.cos(angle) * OUTER_RX, bobY + 0.18, Math.sin(angle) * OUTER_RZ)
      tempVec.applyEuler(outerPlaneEuler)
      group.position.copy(tempVec)

      const depthNorm = THREE.MathUtils.clamp((tempVec.z / OUTER_RZ + 1) * 0.5, 0, 1)
      const isHovered = hoveredItem === `tech:${tech.id}`
      const scaleFactor = (0.8 + depthNorm * 0.24) * (isHovered ? 1.12 : 1)
      const opacityValue = isHovered ? 1 : 0.38 + depthNorm * 0.6

      const domEl = techDomRefs.current[i]
      if (domEl) {
        domEl.style.transform = `scale(${scaleFactor.toFixed(3)})`
        domEl.style.opacity = opacityValue.toFixed(3)
      }
    }
  })

  return (
    <group position={[0, 0.64, 0]} scale={rigScale}>
      {/* Titik pusat orbit & garis vertikal halus menuju telapak tangan */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color="#FF4D00" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.14, 0.158, 48]} />
        <meshBasicMaterial
          color="#FAFAFA"
          transparent
          opacity={0.22}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <VerticalAxisGuide />

      {/* 2 cincin lintasan elips tipis minimalis */}
      <EllipticalOrbitRing
        rx={INNER_RX}
        rz={INNER_RZ}
        opacity={0.18}
        rotation={[0.28, 0, -0.07]}
      />
      <EllipticalOrbitRing
        rx={OUTER_RX}
        rz={OUTER_RZ}
        opacity={0.13}
        rotation={[0.38, 0.12, 0.09]}
      />

      {/* Orbit Utama: 4 Kartu Mini Proyek */}
      {orbitProjects.map((project, index) => {
        const hoverKey = `project:${project.id}`
        const isHovered = hoveredItem === hoverKey

        return (
          <group
            key={project.id}
            position={initialProjectPositions[index]}
            ref={(el) => {
              projectGroupRefs.current[index] = el
            }}
          >
            <Html
              transform
              sprite
              center
              distanceFactor={cardDistanceFactor}
              zIndexRange={[100, 0]}
              style={{ pointerEvents: 'auto' }}
            >
              <button
                ref={(el) => {
                  projectDomRefs.current[index] = el
                }}
                type="button"
                onMouseEnter={() => onHoverChange(hoverKey)}
                onMouseLeave={() => onHoverChange(null)}
                onFocus={() => onHoverChange(hoverKey)}
                onBlur={() => onHoverChange(null)}
                onClick={() => {
                  if (dragRef.current.totalDragDistance > 6) return
                  onSelectProject(project.id)
                }}
                aria-label={`Lihat detail proyek ${project.number} ${project.title}`}
                className={`group block w-[156px] cursor-pointer border bg-[#121215]/96 p-2.5 text-left transition-colors duration-200 will-change-transform ${
                  isHovered
                    ? 'border-[#FF4D00] shadow-[0_18px_38px_-12px_rgba(0,0,0,0.95)]'
                    : 'border-[#27272A] shadow-[0_12px_28px_-12px_rgba(0,0,0,0.88)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`font-mono-meta text-[9px] font-medium tracking-widest uppercase ${
                      isHovered ? 'text-[#FF4D00]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {project.number}
                  </span>
                  <ArrowUpRight
                    className={`h-3 w-3 transition-transform duration-150 ${
                      isHovered
                        ? 'translate-x-0.5 -translate-y-0.5 text-[#FF4D00]'
                        : 'text-[#71717A]'
                    }`}
                    aria-hidden="true"
                  />
                </div>

                <p className="font-display mt-1 text-[13px] font-semibold leading-[1.02] tracking-[-0.03em] text-[#FAFAFA]">
                  {project.title}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-[#A1A1AA]">{project.category}</p>

                <MiniCardTelemetry id={project.id} />

                <div className="mt-2 flex items-center gap-1 overflow-hidden">
                  {project.stack.slice(0, 2).map((tech) => (
                    <span
                      key={tech}
                      className="truncate border border-[#27272A]/90 bg-[#09090B] px-1.5 py-0.5 font-mono-meta text-[8px] tracking-wider text-[#A1A1AA] uppercase"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </button>
            </Html>
          </group>
        )
      })}

      {/* Orbit Luar: 5 Node Badge Tech Stack */}
      {ORBIT_TECH_NODES.map((tech, index) => {
        const hoverKey = `tech:${tech.id}`
        const isHovered = hoveredItem === hoverKey

        return (
          <group
            key={tech.id}
            position={initialTechPositions[index]}
            ref={(el) => {
              techGroupRefs.current[index] = el
            }}
          >
            <Html
              transform
              sprite
              center
              distanceFactor={techDistanceFactor}
              zIndexRange={[100, 0]}
              style={{ pointerEvents: 'auto' }}
            >
              <div
                ref={(el) => {
                  techDomRefs.current[index] = el
                }}
                onMouseEnter={() => onHoverChange(hoverKey)}
                onMouseLeave={() => onHoverChange(null)}
                className={`inline-flex cursor-default items-center gap-1.5 border bg-[#121215]/94 px-2.5 py-1.5 transition-colors duration-200 will-change-transform ${
                  isHovered
                    ? 'border-[#FF4D00] text-[#FAFAFA]'
                    : 'border-[#27272A]/90 text-[#A1A1AA]'
                }`}
              >
                <span className={isHovered ? 'text-[#FF4D00]' : 'text-[#FAFAFA]'}>
                  <TechGlyph id={tech.id} />
                </span>
                <span className="font-mono-meta text-[9px] font-medium tracking-widest whitespace-nowrap text-[#FAFAFA] uppercase">
                  {tech.label}
                </span>
              </div>
            </Html>
          </group>
        )
      })}
    </group>
  )
}

function HandSilhouetteFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute right-0 bottom-0 z-10 flex h-[52%] w-[86%] items-end justify-end overflow-hidden sm:w-[78%]"
    >
      <svg
        viewBox="0 0 420 260"
        fill="none"
        className="h-full w-auto max-w-none translate-x-3 translate-y-2"
      >
        <defs>
          <linearGradient
            id="handFillGrad"
            x1="90"
            y1="95"
            x2="375"
            y2="255"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#27272C" />
            <stop offset="50%" stopColor="#151519" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
          <linearGradient
            id="handRimGrad"
            x1="65"
            y1="95"
            x2="395"
            y2="245"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#71717A" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#3F3F46" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Bayangan kontak lembut di atas telapak tangan */}
        <ellipse cx="210" cy="112" rx="108" ry="16" fill="#27272A" fillOpacity="0.32" />
        {/* Siluet tangan menengadah dari kanan-bawah */}
        <path
          d="M420 178L346 164C324 160 304 152 286 140C268 128 252 122 234 124L182 128C167 129 152 124 138 118L94 102C84 98 74 103 72 111C70 119 76 126 86 130L134 148L82 142C70 141 61 147 60 155C59 163 66 170 79 172L142 180L106 184C96 185 90 191 91 198C92 205 100 210 112 210L194 214C226 216 258 220 290 232L370 260H420V178Z"
          fill="url(#handFillGrad)"
          stroke="url(#handRimGrad)"
          strokeWidth="1.4"
        />
        {/* Garis kontur telapak minimalis bergaya editorial blueprint */}
        <path
          d="M150 152C184 156 220 154 256 146M160 181C198 184 238 184 278 176M286 142C312 158 346 174 392 188"
          stroke="#52525B"
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
      </svg>
    </div>
  )
}

function StaticOrbitFallback({
  orbitProjects,
  onSelectProject,
}: {
  readonly orbitProjects: readonly Project[]
  readonly onSelectProject: (projectId: ProjectId) => void
}) {
  return (
    <div className="relative z-20 flex h-full flex-col justify-center gap-3 px-5 py-12">
      <div className="grid grid-cols-2 gap-2.5">
        {orbitProjects.map((project) => (
          <button
            key={project.id}
            type="button"
            onClick={() => onSelectProject(project.id)}
            className="border border-[#27272A] bg-[#121215]/95 p-3 text-left transition-colors hover:border-[#FF4D00]"
          >
            <span className="font-mono-meta text-[9px] tracking-widest text-[#FF4D00] uppercase">
              {project.number}
            </span>
            <p className="font-display mt-1 text-sm font-semibold tracking-[-0.03em] text-[#FAFAFA]">
              {project.title}
            </p>
            <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">{project.category}</p>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ORBIT_TECH_NODES.map((tech) => (
          <span
            key={tech.id}
            className="border border-[#27272A] bg-[#121215]/90 px-2 py-1 font-mono-meta text-[9px] tracking-widest text-[#A1A1AA] uppercase"
          >
            {tech.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function HandOrbit3D({ projects, onSelectProject }: HandOrbit3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<DragPhysicsState>({
    isDragging: false,
    lastClientX: 0,
    totalDragDistance: 0,
    angularVelocity: 0,
    manualOffset: 0,
  })

  const [hoveredItem, setHoveredItem] = useState<string | null>(null)
  const [isDraggingUi, setIsDraggingUi] = useState(false)
  const [handMissing, setHandMissing] = useState(false)
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )
  const [containerWidth, setContainerWidth] = useState(520)

  const orbitProjects = useMemo(() => {
    const map = new Map<ProjectId, Project>(projects.map((p) => [p.id, p]))
    return ORBIT_PROJECT_IDS.map((id) => map.get(id)).filter(
      (item): item is Project => item !== undefined,
    )
  }, [projects])

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')

    const handleChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches)
    }

    query.addEventListener('change', handleChange)
    return () => {
      query.removeEventListener('change', handleChange)
    }
  }, [])

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    const updateWidth = () => {
      setContainerWidth(element.clientWidth)
    }

    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [])

  // Kalibrasi responsif agar seluruh lintasan orbit dan kartu tetap utuh dari 320px hingga desktop lebar
  const rigScale =
    containerWidth < 340 ? 0.56 : containerWidth < 430 ? 0.68 : containerWidth < 520 ? 0.78 : 0.85
  const cardDistanceFactor =
    containerWidth < 340 ? 2.4 : containerWidth < 430 ? 2.7 : containerWidth < 520 ? 3.05 : 3.4
  const techDistanceFactor =
    containerWidth < 340 ? 2.25 : containerWidth < 430 ? 2.55 : containerWidth < 520 ? 2.85 : 3.15

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    dragRef.current.isDragging = true
    dragRef.current.lastClientX = event.clientX
    dragRef.current.totalDragDistance = 0
    dragRef.current.angularVelocity = 0
    setIsDraggingUi(true)
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.isDragging) return
    const deltaX = event.clientX - dragRef.current.lastClientX
    dragRef.current.lastClientX = event.clientX
    dragRef.current.totalDragDistance += Math.abs(deltaX)

    const angleDelta = deltaX * 0.0085
    dragRef.current.manualOffset += angleDelta
    dragRef.current.angularVelocity = THREE.MathUtils.clamp(angleDelta * 45, -5.5, 5.5)
  }

  const endDrag = () => {
    if (!dragRef.current.isDragging) return
    dragRef.current.isDragging = false
    setIsDraggingUi(false)
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerLeave={endDrag}
      role="region"
      aria-label="Orbit 3D interaktif proyek dan tech stack"
      className={`relative h-[430px] w-full overflow-hidden border border-[#27272A]/60 bg-[#09090B]/60 select-none touch-pan-y sm:h-[490px] lg:h-[540px] ${
        isDraggingUi ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Lapisan grid drafting tipis di belakang orbit */}
      <div
        aria-hidden="true"
        className="editorial-blueprint-grid pointer-events-none absolute inset-0 opacity-35"
      />

      {/* Lapisan tangan menengadah di kanan bawah (PNG transparan atau siluet fallback rapi) */}
      {handMissing ? (
        <HandSilhouetteFallback />
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 z-10 flex h-[55%] w-[84%] items-end justify-end overflow-hidden sm:w-[76%]"
        >
          <img
            src="/hand.png"
            alt=""
            onError={() => setHandMissing(true)}
            draggable={false}
            className="h-full w-auto max-w-full object-contain object-right-bottom brightness-[0.86] contrast-[1.12] saturate-[0.88] [mask-image:linear-gradient(to_top,transparent_0%,black_26%,black_100%)]"
          />
        </div>
      )}

      {/* Vignette gelap halus di sisi kanan dan bawah agar pergelangan tangan menyatu dengan #09090B */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[15] bg-[linear-gradient(to_top,#09090B_0%,rgba(9,9,11,0.72)_14%,transparent_44%),linear-gradient(to_left,#09090B_0%,rgba(9,9,11,0.58)_10%,transparent_34%)]"
      />

      {/* Lapisan Canvas 3D transparan melayang di atas telapak tangan */}
      <div className="absolute inset-0 z-20">
        <WebGLErrorBoundary
          fallback={
            <StaticOrbitFallback orbitProjects={orbitProjects} onSelectProject={onSelectProject} />
          }
        >
          <Canvas
            dpr={[1, 2]}
            gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            camera={{ position: [0, 2.35, 8.6], fov: 36, near: 0.1, far: 50 }}
            style={{ background: 'transparent' }}
          >
            <OrbitScene
              orbitProjects={orbitProjects}
              rigScale={rigScale}
              cardDistanceFactor={cardDistanceFactor}
              techDistanceFactor={techDistanceFactor}
              reducedMotion={reducedMotion}
              dragRef={dragRef}
              hoveredItem={hoveredItem}
              onHoverChange={setHoveredItem}
              onSelectProject={onSelectProject}
            />
          </Canvas>
        </WebGLErrorBoundary>
      </div>

      {/* HUD Metadata Monospace */}
      <div className="pointer-events-none absolute top-3.5 left-4 z-30 flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D00]" aria-hidden="true" />
        <span className="font-mono-meta text-[10px] tracking-widest text-[#FAFAFA]/90 uppercase">
          PROJECTS &amp; TECH STACK
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-3.5 bottom-3 z-30 flex flex-col gap-0.5 sm:inset-x-4 sm:bottom-3.5 sm:flex-row sm:items-center sm:justify-between">
        <span className="font-mono-meta text-[8.5px] tracking-widest text-[#A1A1AA] uppercase sm:text-[10px]">
          {reducedMotion ? 'MOTION // REDUCED' : 'MOTION // INTERACTIVE 3D'}
        </span>
        <span className="font-mono-meta text-[8.5px] tracking-widest text-[#A1A1AA] uppercase sm:text-[10px]">
          DRAG OR HOVER TO SPIN
        </span>
      </div>

      {/* Tanda sudut hairline Swiss editorial */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-30 h-3 w-3 border-t border-l border-[#FAFAFA]/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 z-30 h-3 w-3 border-t border-r border-[#FAFAFA]/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-30 h-3 w-3 border-b border-l border-[#FAFAFA]/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 z-30 h-3 w-3 border-b border-r border-[#FAFAFA]/30"
      />
    </div>
  )
}
