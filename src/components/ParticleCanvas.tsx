import { useEffect, useRef } from 'react'

interface MorphParticle {
  chaosX: number
  chaosY: number
  gridX: number
  gridY: number
  x: number
  y: number
  vx: number
  vy: number
  driftVx: number
  driftVy: number
  radius: number
  chaosOpacity: number
  gridOpacity: number
  isAccent: boolean
}

interface PointerState {
  x: number
  y: number
  active: boolean
}

const MOBILE_BREAKPOINT = 768
const REPULSION_RADIUS = 130
const CONNECTION_MAX_DISTANCE = 104
const REPULSION_STRENGTH = 0.45
const FRICTION = 0.91
const MAX_IMPULSE_SPEED = 3.2

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function buildLatticeParticles(width: number, height: number): MorphParticle[] {
  const spacing = width < MOBILE_BREAKPOINT ? 62 : 52
  const cols = Math.max(4, Math.floor(width / spacing))
  const rows = Math.max(4, Math.floor(height / spacing))
  const offsetX = (width - (cols - 1) * spacing) * 0.5
  const offsetY = (height - (rows - 1) * spacing) * 0.5

  const particles: MorphParticle[] = []
  let index = 0

  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const gridX = offsetX + c * spacing
      const gridY = offsetY + r * spacing
      const chaosX = Math.random() * width
      const chaosY = Math.random() * height
      const angle = Math.random() * Math.PI * 2
      const driftSpeed = 0.08 + Math.random() * 0.16

      particles.push({
        chaosX,
        chaosY,
        gridX,
        gridY,
        x: chaosX,
        y: chaosY,
        vx: 0,
        vy: 0,
        driftVx: Math.cos(angle) * driftSpeed,
        driftVy: Math.sin(angle) * driftSpeed,
        radius: 0.65 + Math.random() * 0.55,
        chaosOpacity: 0.16 + Math.random() * 0.36,
        gridOpacity: 0.16 + ((r + c) % 3 === 0 ? 0.06 : 0),
        isAccent: index % 9 === 0,
      })

      index += 1
    }
  }

  return particles
}

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const clarityContainerRef = useRef<HTMLDivElement | null>(null)
  const clarityValueRef = useRef<HTMLSpanElement | null>(null)
  const clarityBarRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let prefersReducedMotion = reducedMotionQuery.matches
    let animationFrameId = 0
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    let particles: MorphParticle[] = buildLatticeParticles(width, height)
    let currentClarity = prefersReducedMotion ? 1 : 0

    const pointer: PointerState = {
      x: -9999,
      y: -9999,
      active: false,
    }

    const updateClarityHud = (clarity: number) => {
      const pct = Math.round(clarity * 100)
      if (clarityValueRef.current) {
        clarityValueRef.current.textContent = `${String(pct).padStart(3, '0')}%`
      }
      if (clarityBarRef.current) {
        clarityBarRef.current.style.transform = `scaleY(${Math.max(0.04, clarity).toFixed(3)})`
      }
      if (clarityContainerRef.current) {
        const scrollRatio = window.scrollY / Math.max(1, window.innerHeight)
        const hudOpacity = scrollRatio > 2.3 ? 0 : scrollRatio > 1.8 ? 1 - (scrollRatio - 1.8) / 0.5 : 1
        clarityContainerRef.current.style.opacity = hudOpacity.toFixed(3)
      }
    }

    const resizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      particles = buildLatticeParticles(width, height)
      if (prefersReducedMotion) {
        drawFrame(false)
      }
    }

    const drawFrame = (animatePhysics: boolean) => {
      ctx.clearRect(0, 0, width, height)

      const scrollEnd = Math.max(480, height * 0.92)
      const targetClarity = prefersReducedMotion
        ? 1
        : Math.max(0, Math.min(1, window.scrollY / scrollEnd))

      if (animatePhysics) {
        currentClarity += (targetClarity - currentClarity) * 0.12
        if (Math.abs(targetClarity - currentClarity) < 0.001) {
          currentClarity = targetClarity
        }
      } else {
        currentClarity = 1
      }

      const morph = easeInOutCubic(currentClarity)
      updateClarityHud(currentClarity)

      const nearCursorIndices: number[] = []
      const radiusSq = REPULSION_RADIUS * REPULSION_RADIUS
      const chaosWeight = 1 - morph

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]

        if (animatePhysics) {
          // Drift lembut ketika masih di mode chaos (Hero atas)
          if (chaosWeight > 0.01) {
            p.chaosX += p.driftVx * chaosWeight
            p.chaosY += p.driftVy * chaosWeight

            if (p.chaosX < -10) p.chaosX = width + 10
            else if (p.chaosX > width + 10) p.chaosX = -10

            if (p.chaosY < -10) p.chaosY = height + 10
            else if (p.chaosY > height + 10) p.chaosY = -10
          }

          const anchorX = p.chaosX + (p.gridX - p.chaosX) * morph
          const anchorY = p.chaosY + (p.gridY - p.chaosY) * morph

          if (pointer.active) {
            const dx = anchorX + p.vx - pointer.x
            const dy = anchorY + p.vy - pointer.y
            const distSq = dx * dx + dy * dy

            if (distSq < radiusSq) {
              nearCursorIndices.push(i)
              if (distSq > 0.01) {
                const dist = Math.sqrt(distSq)
                const falloff = (REPULSION_RADIUS - dist) / REPULSION_RADIUS
                const push = falloff * falloff * REPULSION_STRENGTH * (2.6 + chaosWeight * 1.4)
                p.vx += (dx / dist) * push
                p.vy += (dy / dist) * push
              }
            }
          }

          p.vx *= FRICTION
          p.vy *= FRICTION

          const impulseSpeed = Math.hypot(p.vx, p.vy)
          if (impulseSpeed > MAX_IMPULSE_SPEED * 4) {
            const clampScale = (MAX_IMPULSE_SPEED * 4) / impulseSpeed
            p.vx *= clampScale
            p.vy *= clampScale
          }

          p.x = anchorX + p.vx
          p.y = anchorY + p.vy
        } else {
          p.x = p.gridX
          p.y = p.gridY
        }

        const alpha = p.chaosOpacity + (p.gridOpacity - p.chaosOpacity) * morph
        const radius = p.radius * (1 - morph * 0.25)

        ctx.beginPath()
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)

        if (p.isAccent) {
          const accentAlpha = alpha * (0.95 - morph * 0.35)
          ctx.fillStyle = `rgba(100, 223, 223, ${accentAlpha.toFixed(3)})`
        } else {
          ctx.fillStyle = `rgba(250, 250, 250, ${alpha.toFixed(3)})`
        }
        ctx.fill()
      }

      // Garis konstelasi tipis di sekitar kursor
      if (animatePhysics && pointer.active && nearCursorIndices.length > 1) {
        const maxLinkSq = CONNECTION_MAX_DISTANCE * CONNECTION_MAX_DISTANCE
        ctx.strokeStyle = 'rgba(100, 223, 223, 0.12)'
        ctx.lineWidth = 0.75
        ctx.beginPath()

        for (let a = 0; a < nearCursorIndices.length; a += 1) {
          const pA = particles[nearCursorIndices[a]]
          for (let b = a + 1; b < nearCursorIndices.length; b += 1) {
            const pB = particles[nearCursorIndices[b]]
            const dx = pA.x - pB.x
            const dy = pA.y - pB.y
            if (dx * dx + dy * dy <= maxLinkSq) {
              ctx.moveTo(pA.x, pA.y)
              ctx.lineTo(pB.x, pB.y)
            }
          }
        }
        ctx.stroke()
      }
    }

    const tick = () => {
      drawFrame(true)
      animationFrameId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      window.cancelAnimationFrame(animationFrameId)
      if (prefersReducedMotion) {
        drawFrame(false)
      } else {
        animationFrameId = window.requestAnimationFrame(tick)
      }
    }

    const handleMouseMove = (event: MouseEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true
    }

    const handleMouseLeave = () => {
      pointer.active = false
    }

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches
      startLoop()
    }

    resizeCanvas()
    startLoop()

    window.addEventListener('resize', resizeCanvas, { passive: true })
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseleave', handleMouseLeave)
    reducedMotionQuery.addEventListener('change', handleMotionChange)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseleave', handleMouseLeave)
      reducedMotionQuery.removeEventListener('change', handleMotionChange)
    }
  }, [])

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none select-none"
      />

      {/* Indikator vertikal CLARITY 000% -> 100% di tepi kanan (seperti referensi) */}
      <div
        ref={clarityContainerRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 transition-opacity duration-300 xl:flex"
      >
        <div className="relative h-14 w-[2px] overflow-hidden bg-[#27272A]/80">
          <div
            ref={clarityBarRef}
            className="h-full w-full origin-top bg-[#64DFDF]"
            style={{ transform: 'scaleY(0.05)' }}
          />
        </div>
        <div className="flex items-center gap-1.5 font-mono-meta text-[9px] tracking-[0.22em] text-[#A1A1AA] uppercase [writing-mode:vertical-rl] rotate-180">
          <span>CLARITY</span>
          <span ref={clarityValueRef} className="tabular-nums text-[#FAFAFA]">
            000%
          </span>
        </div>
      </div>
    </>
  )
}
