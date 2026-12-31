import { useEffect, useRef } from 'react'

interface WaterRipple {
  x: number
  y: number
  bornAt: number
  strength: number
}

interface PointerState {
  x: number
  y: number
  smoothX: number
  smoothY: number
  lastRippleX: number
  lastRippleY: number
  lastRippleAt: number
  active: boolean
}

const TAU = Math.PI * 2
const MOBILE_BREAKPOINT = 768
const TABLET_BREAKPOINT = 1024
const MAX_RIPPLES = 8
const RIPPLE_LIFETIME_SEC = 2.2
const RIPPLE_SPEED_PX = 270
const RIPPLE_WAVELENGTH = 0.085
const CURSOR_WAKE_RADIUS = 155

// Bucket warna pra-komputasi untuk performa 60-120fps tanpa alokasi string per titik
const WHITE_STYLES = [
  'rgba(250, 250, 250, 0.065)',
  'rgba(250, 250, 250, 0.13)',
  'rgba(250, 250, 250, 0.22)',
  'rgba(250, 250, 250, 0.34)',
  'rgba(250, 250, 250, 0.48)',
  'rgba(250, 250, 250, 0.64)',
] as const

const ACCENT_STYLES = [
  'rgba(100, 223, 223, 0.24)',
  'rgba(100, 223, 223, 0.40)',
  'rgba(100, 223, 223, 0.58)',
  'rgba(100, 223, 223, 0.78)',
] as const

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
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

    let cols = 82
    let rows = 30
    let currentCalm = prefersReducedMotion ? 0.35 : 0
    let lastTimeMs = performance.now()
    let waveTime = 1.6

    const ripples: WaterRipple[] = []

    const pointer: PointerState = {
      x: -9999,
      y: -9999,
      smoothX: -9999,
      smoothY: -9999,
      lastRippleX: -9999,
      lastRippleY: -9999,
      lastRippleAt: 0,
      active: false,
    }

    // Buffer datar [x, y, radius, ...] per bucket warna
    const whiteBuckets: number[][] = WHITE_STYLES.map(() => [])
    const accentBuckets: number[][] = ACCENT_STYLES.map(() => [])

    const updateGridDimensions = () => {
      if (width < MOBILE_BREAKPOINT) {
        cols = 42
        rows = 24
      } else if (width < TABLET_BREAKPOINT) {
        cols = 62
        rows = 27
      } else {
        cols = 84
        rows = 30
      }
    }

    const updateClarityHud = (calm: number) => {
      const pct = Math.round(calm * 100)
      if (clarityValueRef.current) {
        clarityValueRef.current.textContent = `${String(pct).padStart(3, '0')}%`
      }
      if (clarityBarRef.current) {
        clarityBarRef.current.style.transform = `scaleY(${Math.max(0.04, calm).toFixed(3)})`
      }
      if (clarityContainerRef.current) {
        const scrollRatio = window.scrollY / Math.max(1, window.innerHeight)
        const hudOpacity =
          scrollRatio > 0.95 ? 0 : scrollRatio > 0.65 ? 1 - (scrollRatio - 0.65) / 0.3 : 1
        clarityContainerRef.current.style.opacity = hudOpacity.toFixed(3)
      }
    }

    const spawnRipple = (x: number, y: number, strength: number, nowSec: number) => {
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift()
      }
      ripples.push({ x, y, bornAt: nowSec, strength })
    }

    const drawFrame = (nowMs: number, animate: boolean) => {
      const dt = Math.min(0.05, Math.max(0, (nowMs - lastTimeMs) / 1000))
      lastTimeMs = nowMs

      if (animate) {
        waveTime += dt
      }

      const nowSec = nowMs * 0.001

      while (ripples.length > 0 && nowSec - ripples[0].bornAt > RIPPLE_LIFETIME_SEC) {
        ripples.shift()
      }

      // Redam lembut ombak saat user menggulir ke bawah agar konten teks tetap lapang
      const scrollEnd = Math.max(500, height * 0.95)
      const targetCalm = prefersReducedMotion
        ? 0.35
        : clamp(window.scrollY / scrollEnd, 0, 1)

      if (animate) {
        currentCalm += (targetCalm - currentCalm) * 0.08
      } else {
        currentCalm = targetCalm
      }

      updateClarityHud(currentCalm)

      if (pointer.active) {
        if (pointer.smoothX < -5000) {
          pointer.smoothX = pointer.x
          pointer.smoothY = pointer.y
        } else {
          pointer.smoothX += (pointer.x - pointer.smoothX) * 0.18
          pointer.smoothY += (pointer.y - pointer.smoothY) * 0.18
        }
      }

      ctx.clearRect(0, 0, width, height)

      for (let b = 0; b < whiteBuckets.length; b += 1) {
        whiteBuckets[b].length = 0
      }
      for (let b = 0; b < accentBuckets.length; b += 1) {
        accentBuckets[b].length = 0
      }

      // Perspektif telefoto 3D seimbang (rasio ~2.6x) supaya baris titik ombak rapat & terbaca penuh dari atas sampai bawah
      const halfW = width * 0.5
      const isDesktop = width >= TABLET_BREAKPOINT
      const isMobile = width < MOBILE_BREAKPOINT

      // Rentang vertikal permukaan air: mengalir dari horizon atas hingga tepi bawah viewport
      const topY = height * (isMobile ? 0.14 : 0.13)
      const bottomY = height * 1.03
      const spanY = bottomY - topY

      const swellAmp = (isMobile ? 34 : 42) * (1 - currentCalm * 0.32)
      const scrollPhase = window.scrollY * 0.0018
      const t = waveTime

      // Zona pelindung bacaan lembut di belakang headline Hero (hanya aktif saat di bagian Hero desktop)
      const heroReadabilityStrength = isDesktop ? (1 - currentCalm) * 0.34 : 0
      const heroMaskCx = width * 0.27
      const heroMaskCy = height * 0.45
      const heroMaskRx = width * 0.25
      const heroMaskRy = height * 0.24

      for (let r = 0; r < rows; r += 1) {
        const v = r / (rows - 1)
        // Distribusi kedalaman perspektif halus: lebih rapat di horizon, melebar lembut ke depan
        const depthT = Math.pow(v, 1.38)
        const baseScreenY = topY + depthT * spanY

        // Skala perspektif alami (0.58 di horizon -> 1.18 di foreground) agar pola baris ombak tetap utuh
        const perspScale = 0.58 + depthT * 0.60

        // Fade lembut di tepi atas & tepi sangat bawah agar tidak ada batas kotak
        const topFade = clamp(v / 0.16, 0, 1)
        const bottomFade = clamp((1 - v) / 0.07, 0, 1)
        const rowDepthAlpha = topFade * bottomFade * (0.42 + 0.58 * depthT)

        // Jumlah kolom sedikit merapat ke belakang secara alami dengan perspektif
        const rowWidthHalf = halfW * (1.06 + (1 - depthT) * 0.16)

        // Koordinat ruang ombak baris Z
        const wz = v * 7.8 - scrollPhase

        for (let c = 0; c < cols; c += 1) {
          const u = (c / (cols - 1)) * 2 - 1

          // Gelombang mengalir menyerong seperti alun ombak laut + ombak silang + riak halus
          const wx = u * (isMobile ? 5.2 : 8.2)
          const p1 = wx * 0.92 + wz * 0.72 - t * 0.98
          const p2 = wx * 0.52 - wz * 1.18 + t * 0.64
          const p3 = wx * 1.65 + wz * 1.32 - t * 1.42

          const wave1 = Math.sin(p1)
          const wave2 = Math.sin(p2)
          const wave3 = Math.cos(p3)

          const elevation = wave1 * 0.58 + wave2 * 0.29 + wave3 * 0.13

          // Kompresi horizontal Gerstner: titik berkumpul lembut di puncak ombak sehingga lekuk air terasa organik
          const gerstnerShift = (Math.cos(p1) * 14 + Math.cos(p2) * 7) * perspScale * (1 - currentCalm * 0.25)

          const sx = halfW + u * rowWidthHalf + gerstnerShift
          if (sx < -12 || sx > width + 12) continue

          // Kemiringan halus bidang ombak (naik tipis dari kiri ke kanan seperti perspektif pantai/horizon)
          const diagonalDrift = u * (isMobile ? -14 : -26) * (0.4 + depthT * 0.6)
          let sy = baseScreenY + diagonalDrift - elevation * swellAmp * perspScale

          // Interaksi riak air melingkar saat kursor bergerak atau klik
          let rippleLift = 0
          let rippleShimmer = 0

          if (animate && ripples.length > 0) {
            for (let k = 0; k < ripples.length; k += 1) {
              const rp = ripples[k]
              const age = nowSec - rp.bornAt
              const lifeRatio = 1 - age / RIPPLE_LIFETIME_SEC
              if (lifeRatio <= 0) continue

              const rdx = sx - rp.x
              const rdy = sy - rp.y
              const distSq = rdx * rdx + rdy * rdy
              const waveRadius = age * RIPPLE_SPEED_PX
              const maxReach = waveRadius + 140
              if (distSq > maxReach * maxReach) continue

              const dist = Math.sqrt(distSq)
              const delta = dist - waveRadius
              const envelope = Math.exp(-(delta * delta) / 2800) * lifeRatio * lifeRatio
              if (envelope > 0.015) {
                const osc = Math.cos(delta * RIPPLE_WAVELENGTH)
                rippleLift += osc * envelope * 26 * rp.strength
                rippleShimmer += Math.max(0, osc) * envelope * rp.strength
              }
            }
          }

          // Jejak riak lembut di bawah kursor aktif
          if (animate && pointer.active) {
            const pdx = sx - pointer.smoothX
            const pdy = sy - pointer.smoothY
            const pDistSq = pdx * pdx + pdy * pdy
            if (pDistSq < CURSOR_WAKE_RADIUS * CURSOR_WAKE_RADIUS) {
              const pDist = Math.sqrt(pDistSq)
              const norm = 1 - pDist / CURSOR_WAKE_RADIUS
              const smoothWake = norm * norm
              const wakeOsc = Math.cos(pDist * 0.055 - t * 4.2)
              rippleLift += wakeOsc * smoothWake * 14
              rippleShimmer += smoothWake * 0.72
            }
          }

          sy -= rippleLift
          if (sy < -16 || sy > height + 16) continue

          // Fade lembut di pinggir kiri/kanan layar
          const edgeX = Math.abs(sx - halfW) / halfW
          const edgeFade = edgeX > 0.86 ? clamp((1 - edgeX) / 0.14, 0, 1) : 1

          // Sedikit meredupkan titik tepat di belakang headline kiri agar kontras tipografi tetap tajam
          let textGuard = 1
          if (heroReadabilityStrength > 0.01) {
            const hx = (sx - heroMaskCx) / heroMaskRx
            const hy = (sy - heroMaskCy) / heroMaskRy
            const hDistSq = hx * hx + hy * hy
            if (hDistSq < 1) {
              textGuard = 1 - heroReadabilityStrength * (1 - hDistSq)
            }
          }

          // Kontras puncak vs lembah ombak: puncak jauh lebih terang & sedikit lebih besar
          const crestNorm = clamp((elevation + 1) * 0.5, 0, 1)
          const crestCurve = crestNorm * crestNorm
          const visibility = rowDepthAlpha * edgeFade * textGuard
          if (visibility < 0.03) continue

          const radius =
            (0.65 + depthT * 0.52 + crestCurve * 0.72 + Math.min(0.7, rippleShimmer * 0.55)) *
            (isMobile ? 0.96 : 1)

          // Puncak ombak & riak kursor memantulkan warna aksen #64DFDF; lereng & lembah memakai putih-abu
          const mobileBoost = isMobile ? 1.14 : 1
          const accentSignal =
            Math.max(0, crestNorm - 0.58) * 2.35 + rippleShimmer * 1.1

          if (accentSignal > 0.22) {
            const intensity = clamp(
              accentSignal * visibility * mobileBoost * (1.05 - currentCalm * 0.40),
              0,
              0.999,
            )
            const bucketIdx = Math.min(
              ACCENT_STYLES.length - 1,
              Math.floor(intensity * ACCENT_STYLES.length),
            )
            accentBuckets[bucketIdx].push(sx, sy, radius)
          } else {
            const luma =
              (0.10 + crestCurve * 0.90) * visibility * mobileBoost * (0.98 - currentCalm * 0.42)
            const bucketIdx = Math.min(
              WHITE_STYLES.length - 1,
              Math.floor(clamp(luma, 0, 0.999) * WHITE_STYLES.length),
            )
            whiteBuckets[bucketIdx].push(sx, sy, radius)
          }
        }
      }

      // Render terkelompok (10 draw call total per frame)
      for (let b = 0; b < WHITE_STYLES.length; b += 1) {
        const list = whiteBuckets[b]
        if (list.length === 0) continue
        ctx.fillStyle = WHITE_STYLES[b]
        ctx.beginPath()
        for (let i = 0; i < list.length; i += 3) {
          const x = list[i]
          const y = list[i + 1]
          const rad = list[i + 2]
          ctx.moveTo(x + rad, y)
          ctx.arc(x, y, rad, 0, TAU)
        }
        ctx.fill()
      }

      for (let b = 0; b < ACCENT_STYLES.length; b += 1) {
        const list = accentBuckets[b]
        if (list.length === 0) continue
        ctx.fillStyle = ACCENT_STYLES[b]
        ctx.beginPath()
        for (let i = 0; i < list.length; i += 3) {
          const x = list[i]
          const y = list[i + 1]
          const rad = list[i + 2]
          ctx.moveTo(x + rad, y)
          ctx.arc(x, y, rad, 0, TAU)
        }
        ctx.fill()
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

      updateGridDimensions()
      if (prefersReducedMotion) {
        drawFrame(performance.now(), false)
      }
    }

    const visibleParticleSections = new Set<Element>()
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleParticleSections.add(entry.target)
          } else {
            visibleParticleSections.delete(entry.target)
          }
        }
      },
      { rootMargin: '120px 0px' },
    )

    const observedIds = ['beranda', 'proses']
    for (const id of observedIds) {
      const el = document.getElementById(id)
      if (el) sectionObserver.observe(el)
    }

    const tick = (nowMs: number) => {
      const shouldRender =
        document.visibilityState === 'visible' &&
        (visibleParticleSections.size > 0 || window.scrollY <= height * 1.15)

      if (shouldRender) {
        drawFrame(nowMs, true)
      } else {
        lastTimeMs = nowMs
        if (clarityContainerRef.current && window.scrollY > height * 1.15) {
          clarityContainerRef.current.style.opacity = '0'
        }
      }
      animationFrameId = window.requestAnimationFrame(tick)
    }

    const startLoop = () => {
      window.cancelAnimationFrame(animationFrameId)
      lastTimeMs = performance.now()
      if (prefersReducedMotion) {
        drawFrame(lastTimeMs, false)
      } else {
        animationFrameId = window.requestAnimationFrame(tick)
      }
    }

    const handleMouseMove = (event: MouseEvent) => {
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.active = true

      if (prefersReducedMotion) return
      const nowSec = performance.now() * 0.001
      const movedDist = Math.hypot(
        event.clientX - pointer.lastRippleX,
        event.clientY - pointer.lastRippleY,
      )
      if (movedDist > 40 && nowSec - pointer.lastRippleAt > 0.13) {
        pointer.lastRippleX = event.clientX
        pointer.lastRippleY = event.clientY
        pointer.lastRippleAt = nowSec
        spawnRipple(event.clientX, event.clientY, 0.95, nowSec)
      }
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (prefersReducedMotion) return
      spawnRipple(event.clientX, event.clientY, 1.7, performance.now() * 0.001)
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
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    window.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseleave', handleMouseLeave)
    reducedMotionQuery.addEventListener('change', handleMotionChange)

    return () => {
      window.cancelAnimationFrame(animationFrameId)
      sectionObserver.disconnect()
      window.removeEventListener('resize', resizeCanvas)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('pointerdown', handlePointerDown)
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

      {/* Indikator vertikal CLARITY 000% -> 100% di tepi kanan */}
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
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#A1A1AA] [writing-mode:vertical-rl] rotate-180">
          <span>Clarity</span>
          <span ref={clarityValueRef} className="tabular-nums text-[#FAFAFA]">
            000%
          </span>
        </div>
      </div>
    </>
  )
}
