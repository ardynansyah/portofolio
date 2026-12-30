import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  radius: number
  opacity: number
  baseVx: number
  baseVy: number
  vx: number
  vy: number
}

interface PointerState {
  x: number
  y: number
  active: boolean
}

const DESKTOP_PARTICLE_COUNT = 75
const MOBILE_PARTICLE_COUNT = 35
const MOBILE_BREAKPOINT = 768
const REPULSION_RADIUS = 130
const CONNECTION_MAX_DISTANCE = 108
const REPULSION_STRENGTH = 0.48
const FRICTION = 0.92
const MAX_IMPULSE_SPEED = 3.2

function createParticles(width: number, height: number, count: number): Particle[] {
  const particles: Particle[] = []
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const driftSpeed = 0.08 + Math.random() * 0.16
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.55 + Math.random() * 0.5, // 1.1px - 2.1px diameter
      opacity: 0.15 + Math.random() * 0.3, // 0.15 - 0.45
      baseVx: Math.cos(angle) * driftSpeed,
      baseVy: Math.sin(angle) * driftSpeed,
      vx: 0,
      vy: 0,
    })
  }
  return particles
}

export function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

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

    const getTargetCount = (viewportWidth: number): number =>
      viewportWidth < MOBILE_BREAKPOINT ? MOBILE_PARTICLE_COUNT : DESKTOP_PARTICLE_COUNT

    let particles: Particle[] = createParticles(width, height, getTargetCount(width))

    const pointer: PointerState = {
      x: -9999,
      y: -9999,
      active: false,
    }

    const resizeCanvas = () => {
      const prevWidth = width
      const prevHeight = height
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const targetCount = getTargetCount(width)
      if (particles.length !== targetCount) {
        particles = createParticles(width, height, targetCount)
      } else if (prevWidth > 0 && prevHeight > 0) {
        const scaleX = width / prevWidth
        const scaleY = height / prevHeight
        for (const p of particles) {
          p.x *= scaleX
          p.y *= scaleY
        }
      }

      if (prefersReducedMotion) {
        drawFrame(false)
      }
    }

    const drawFrame = (animatePhysics: boolean) => {
      ctx.clearRect(0, 0, width, height)

      const nearCursorIndices: number[] = []
      const radiusSq = REPULSION_RADIUS * REPULSION_RADIUS

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i]

        if (animatePhysics) {
          if (pointer.active) {
            const dx = p.x - pointer.x
            const dy = p.y - pointer.y
            const distSq = dx * dx + dy * dy

            if (distSq < radiusSq) {
              nearCursorIndices.push(i)
              if (distSq > 0.01) {
                const dist = Math.sqrt(distSq)
                const falloff = (REPULSION_RADIUS - dist) / REPULSION_RADIUS
                const push = falloff * falloff * REPULSION_STRENGTH
                p.vx += (dx / dist) * push
                p.vy += (dy / dist) * push
              }
            }
          }

          p.vx *= FRICTION
          p.vy *= FRICTION

          const impulseSpeed = Math.hypot(p.vx, p.vy)
          if (impulseSpeed > MAX_IMPULSE_SPEED) {
            const clampScale = MAX_IMPULSE_SPEED / impulseSpeed
            p.vx *= clampScale
            p.vy *= clampScale
          }

          p.x += p.baseVx + p.vx
          p.y += p.baseVy + p.vy

          if (p.x < -8) p.x = width + 8
          else if (p.x > width + 8) p.x = -8

          if (p.y < -8) p.y = height + 8
          else if (p.y > height + 8) p.y = -8
        }

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(250, 250, 250, ${p.opacity.toFixed(3)})`
        ctx.fill()
      }

      if (animatePhysics && pointer.active && nearCursorIndices.length > 1) {
        const maxLinkSq = CONNECTION_MAX_DISTANCE * CONNECTION_MAX_DISTANCE
        ctx.strokeStyle = 'rgba(250, 250, 250, 0.08)'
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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  )
}
