import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

interface DotPortraitCanvasProps {
  readonly src: string
  readonly alt?: string
  readonly className?: string
}

interface PortraitBuffers {
  readonly count: number
  readonly homeX: Float32Array
  readonly homeY: Float32Array
  readonly x: Float32Array
  readonly y: Float32Array
  readonly vx: Float32Array
  readonly vy: Float32Array
  readonly baseR: Float32Array
  readonly baseBucket: Uint8Array
  readonly seedX: Float32Array
  readonly seedY: Float32Array
}

interface Shockwave {
  x: number
  y: number
  radius: number
  active: boolean
}

const TAU = Math.PI * 2
const HOVER_RADIUS_DESKTOP = 92
const HOVER_RADIUS_MOBILE = 68
const SPRING_STIFFNESS = 145
const SPRING_DAMPING = 11.8

// 6 bucket warna monokrom (dari stipple rambut gelap halus sampai highlight wajah/kerah terang)
const MONO_BUCKETS = [
  'rgba(148, 154, 164, 0.34)',
  'rgba(176, 182, 192, 0.50)',
  'rgba(204, 210, 218, 0.68)',
  'rgba(228, 232, 238, 0.82)',
  'rgba(244, 246, 248, 0.92)',
  'rgba(250, 250, 250, 0.98)',
] as const

// 4 bucket warna aksen #64DFDF saat partikel pecah menyebar terkena kursor
const ACCENT_BUCKETS = [
  'rgba(164, 238, 238, 0.88)',
  'rgba(122, 230, 230, 0.94)',
  'rgba(100, 223, 223, 0.98)',
  'rgba(218, 252, 252, 0.98)',
] as const

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123
  return s - Math.floor(s)
}

function samplePortraitDots(
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  isCompact: boolean,
): PortraitBuffers {
  const offscreen = document.createElement('canvas')
  const sampleW = Math.round(canvasW)
  const sampleH = Math.round(canvasH)
  offscreen.width = sampleW
  offscreen.height = sampleH
  const octx = offscreen.getContext('2d', { willReadFrequently: true })
  if (!octx) {
    return {
      count: 0,
      homeX: new Float32Array(0),
      homeY: new Float32Array(0),
      x: new Float32Array(0),
      y: new Float32Array(0),
      vx: new Float32Array(0),
      vy: new Float32Array(0),
      baseR: new Float32Array(0),
      baseBucket: new Uint8Array(0),
      seedX: new Float32Array(0),
      seedY: new Float32Array(0),
    }
  }

  // Crop lebih rapat sebatas dada atas supaya proporsi wajah, mata, dan rambut tampil tajam & dominan
  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight)
  const drawH = sampleH * 1.2
  const drawW = drawH * imgAspect
  const offsetX = (sampleW - drawW) * 0.5
  const offsetY = -sampleH * 0.055

  octx.clearRect(0, 0, sampleW, sampleH)
  octx.drawImage(img, offsetX, offsetY, drawW, drawH)

  const { data } = octx.getImageData(0, 0, sampleW, sampleH)
  const step = isCompact ? 4.4 : 3.6

  const lumAt = (px: number, py: number): number => {
    const cx = clamp(px, 0, sampleW - 1)
    const cy = clamp(py, 0, sampleH - 1)
    const idx = (cy * sampleW + cx) * 4
    if (data[idx + 3] < 30) return 0
    return (0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2]) / 255
  }

  const alphaAt = (px: number, py: number): number => {
    const cx = clamp(px, 0, sampleW - 1)
    const cy = clamp(py, 0, sampleH - 1)
    return data[(cy * sampleW + cx) * 4 + 3] / 255
  }

  const tmpHomeX: number[] = []
  const tmpHomeY: number[] = []
  const tmpR: number[] = []
  const tmpBucket: number[] = []
  const tmpSeedX: number[] = []
  const tmpSeedY: number[] = []

  const rowHeight = step * 0.96
  let rowIndex = 0

  for (let py = step * 0.5; py < sampleH - 2; py += rowHeight) {
    const stagger = rowIndex % 2 === 1 ? step * 0.5 : 0
    rowIndex += 1
    const yNorm = py / sampleH

    for (let px = step * 0.5 + stagger; px < sampleW - 2; px += step) {
      const ix = Math.round(px)
      const iy = Math.round(py)
      const idx = (iy * sampleW + ix) * 4
      const alpha = data[idx + 3] / 255

      if (alpha < 0.32) continue

      const rand = hash2D(ix, iy)

      // Efek dissolve organik di bagian bawah bahu/kemeja agar menyatu halus ke background gelap
      let bottomFade = 1
      if (yNorm > 0.72) {
        const dissolve = clamp((yNorm - 0.72) / 0.27, 0, 1)
        const easedDissolve = dissolve * dissolve
        if (rand < easedDissolve * 0.94) continue
        bottomFade = 1 - easedDissolve * 0.8
      }

      const r = data[idx]
      const g = data[idx + 1]
      const b = data[idx + 2]
      const rawLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255

      // Deteksi kontur wajah & tepi siluet rambut supaya fitur mata, alis, hidung, dan bibir tajam
      const gx = lumAt(ix + 2, iy) - lumAt(ix - 2, iy)
      const gy = lumAt(ix, iy + 2) - lumAt(ix, iy - 2)
      const edge = Math.min(1, Math.hypot(gx, gy) * 3.0)

      const silhouetteEdge =
        Math.abs(alphaAt(ix + 3, iy) - alphaAt(ix - 3, iy)) +
        Math.abs(alphaAt(ix, iy + 3) - alphaAt(ix, iy - 3))
      const isOuterRim = silhouetteEdge > 0.45

      // Kurva kontras khusus potret:
      // - Kisi rambut gelap tetap teratur rapi (halus) dengan tepi siluet yang terbaca jelas
      // - Midtone kulit wajah diangkat kontrasnya supaya ekspresi & struktur wajah sangat jelas
      // - Kemeja putih bawah diredam tipis agar wajah tetap jadi pusat perhatian
      let tonal = Math.pow(clamp((rawLum - 0.04) / 0.92, 0, 1), 1.08)
      if (yNorm > 0.66 && rawLum > 0.78) {
        tonal = 0.68 + (rawLum - 0.78) * 0.78
      }

      const isDarkHair = rawLum < 0.22 && yNorm < 0.52
      if (isDarkHair) {
        tonal = Math.max(tonal, isOuterRim ? 0.54 : 0.22 + edge * 0.3)
      } else {
        tonal = clamp(tonal + edge * 0.14 + (isOuterRim ? 0.15 : 0), 0.06, 1)
      }

      const finalTonal = clamp(tonal * bottomFade, 0.05, 1)
      const maxDotR = isCompact ? 1.65 : 1.44
      const minDotR = isCompact ? 0.48 : 0.44
      const dotR = minDotR + Math.pow(finalTonal, 1.12) * (maxDotR - minDotR)

      const bucketIdx = Math.min(
        MONO_BUCKETS.length - 1,
        Math.floor(finalTonal * MONO_BUCKETS.length),
      )

      const angleSeed = hash2D(ix * 1.7 + 13, iy * 1.3 + 7) * TAU
      const jitterMag = 0.55 + hash2D(ix + 41, iy + 19) * 0.85

      tmpHomeX.push(px)
      tmpHomeY.push(py)
      tmpR.push(dotR)
      tmpBucket.push(bucketIdx)
      tmpSeedX.push(Math.cos(angleSeed) * jitterMag)
      tmpSeedY.push(Math.sin(angleSeed) * jitterMag)
    }
  }

  const count = tmpHomeX.length
  const homeX = new Float32Array(count)
  const homeY = new Float32Array(count)
  const x = new Float32Array(count)
  const y = new Float32Array(count)
  const vx = new Float32Array(count)
  const vy = new Float32Array(count)
  const baseR = new Float32Array(count)
  const baseBucket = new Uint8Array(count)
  const seedX = new Float32Array(count)
  const seedY = new Float32Array(count)

  for (let i = 0; i < count; i += 1) {
    homeX[i] = tmpHomeX[i]
    homeY[i] = tmpHomeY[i]
    x[i] = tmpHomeX[i]
    y[i] = tmpHomeY[i]
    baseR[i] = tmpR[i]
    baseBucket[i] = tmpBucket[i]
    seedX[i] = tmpSeedX[i]
    seedY[i] = tmpSeedY[i]
  }

  return { count, homeX, homeY, x, y, vx, vy, baseR, baseBucket, seedX, seedY }
}

export function DotPortraitCanvas({
  src,
  alt = 'Potret interaktif titik Muhammad Ardy Nansyah',
  className = '',
}: DotPortraitCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let disposed = false
    let rafId = 0
    let isVisible = false
    let width = 460
    let height = 520
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let lastTimeMs = performance.now()
    let loadedImg: HTMLImageElement | null = null
    let buffers: PortraitBuffers | null = null

    const pointer = {
      x: -9999,
      y: -9999,
      prevX: -9999,
      prevY: -9999,
      speedX: 0,
      speedY: 0,
      active: false,
    }

    const shockwave: Shockwave = {
      x: 0,
      y: 0,
      radius: 0,
      active: false,
    }

    // Buffer bucket datar [x, y, r, ...] per warna agar minim alokasi memori
    const monoDraws: number[][] = MONO_BUCKETS.map(() => [])
    const accentDraws: number[][] = ACCENT_BUCKETS.map(() => [])

    const drawStaticOrFrame = () => {
      if (!buffers) return

      ctx.clearRect(0, 0, width, height)

      for (let b = 0; b < MONO_BUCKETS.length; b += 1) monoDraws[b].length = 0
      for (let b = 0; b < ACCENT_BUCKETS.length; b += 1) accentDraws[b].length = 0

      const { count, homeX, homeY, x, y, baseR, baseBucket } = buffers

      for (let i = 0; i < count; i += 1) {
        const px = x[i]
        const py = y[i]
        const dx = px - homeX[i]
        const dy = py - homeY[i]
        const dispSq = dx * dx + dy * dy

        if (dispSq > 14) {
          const disp = Math.sqrt(dispSq)
          const energy = clamp((disp - 3.5) / 36, 0, 1)
          const accentIdx = Math.min(
            ACCENT_BUCKETS.length - 1,
            Math.floor(energy * ACCENT_BUCKETS.length),
          )
          const boostR = baseR[i] * (1 + energy * 0.42)
          accentDraws[accentIdx].push(px, py, boostR)
        } else {
          monoDraws[baseBucket[i]].push(px, py, baseR[i])
        }
      }

      for (let b = 0; b < MONO_BUCKETS.length; b += 1) {
        const list = monoDraws[b]
        if (list.length === 0) continue
        ctx.fillStyle = MONO_BUCKETS[b]
        ctx.beginPath()
        for (let k = 0; k < list.length; k += 3) {
          const cx = list[k]
          const cy = list[k + 1]
          const cr = list[k + 2]
          ctx.moveTo(cx + cr, cy)
          ctx.arc(cx, cy, cr, 0, TAU)
        }
        ctx.fill()
      }

      for (let b = 0; b < ACCENT_BUCKETS.length; b += 1) {
        const list = accentDraws[b]
        if (list.length === 0) continue
        ctx.fillStyle = ACCENT_BUCKETS[b]
        ctx.beginPath()
        for (let k = 0; k < list.length; k += 3) {
          const cx = list[k]
          const cy = list[k + 1]
          const cr = list[k + 2]
          ctx.moveTo(cx + cr, cy)
          ctx.arc(cx, cy, cr, 0, TAU)
        }
        ctx.fill()
      }
    }

    const tick = (nowMs: number) => {
      rafId = 0
      if (disposed || !buffers || !isVisible) return

      const dt = Math.min(0.032, Math.max(0.001, (nowMs - lastTimeMs) / 1000))
      lastTimeMs = nowMs

      const { count, homeX, homeY, x, y, vx, vy, seedX, seedY } = buffers
      const hoverRadius = width < 400 ? HOVER_RADIUS_MOBILE : HOVER_RADIUS_DESKTOP
      const hoverRadiusSq = hoverRadius * hoverRadius

      // Perbarui gelombang klik jika aktif
      let shockRMinSq = 0
      let shockRMaxSq = 0
      if (shockwave.active) {
        shockwave.radius += 520 * dt
        const inner = Math.max(0, shockwave.radius - 36)
        const outer = shockwave.radius + 14
        shockRMinSq = inner * inner
        shockRMaxSq = outer * outer
        if (shockwave.radius > Math.hypot(width, height)) {
          shockwave.active = false
        }
      }

      // Redam kecepatan kursor antar frame
      pointer.speedX *= Math.pow(0.02, dt)
      pointer.speedY *= Math.pow(0.02, dt)

      const timeWave = nowMs * 0.0032
      let maxActivitySq = 0

      for (let i = 0; i < count; i += 1) {
        let px = x[i]
        let py = y[i]
        let pvx = vx[i]
        let pvy = vy[i]

        // 1. Efek pecah menyebar + pusaran organik saat kursor melintasi potret
        if (pointer.active) {
          const dx = px - pointer.x
          const dy = py - pointer.y
          const distSq = dx * dx + dy * dy

          if (distSq < hoverRadiusSq) {
            const dist = Math.sqrt(distSq) || 0.001
            const falloff = 1 - dist / hoverRadius
            const falloffSq = falloff * falloff

            const nx = dx / dist
            const ny = dy / dist

            // Dorongan radial pecah ke luar + sebaran organik acak + sedikit seretan arah kursor
            const burstForce = 2450 * falloffSq
            const scatterMag = 1650 * falloff
            const swirl = Math.sin(timeWave + i * 0.37) * 520 * falloff

            pvx +=
              (nx * burstForce +
                seedX[i] * scatterMag +
                -ny * swirl +
                pointer.speedX * 14 * falloff) *
              dt
            pvy +=
              (ny * burstForce +
                seedY[i] * scatterMag +
                nx * swirl +
                pointer.speedY * 14 * falloff) *
              dt
          }
        }

        // 2. Efek riak pecah saat gambar diklik/tap
        if (shockwave.active) {
          const sdx = px - shockwave.x
          const sdy = py - shockwave.y
          const sDistSq = sdx * sdx + sdy * sdy
          if (sDistSq >= shockRMinSq && sDistSq <= shockRMaxSq) {
            const sDist = Math.sqrt(sDistSq) || 0.001
            const snx = sdx / sDist
            const sny = sdy / sDist
            pvx += (snx * 1600 + seedX[i] * 750) * dt
            pvy += (sny * 1600 + seedY[i] * 750) * dt
          }
        }

        // 3. Pegas elastis menarik titik kembali presisi ke wajah asli
        const toHomeX = homeX[i] - px
        const toHomeY = homeY[i] - py

        const ax = toHomeX * SPRING_STIFFNESS - pvx * SPRING_DAMPING
        const ay = toHomeY * SPRING_STIFFNESS - pvy * SPRING_DAMPING

        pvx += ax * dt
        pvy += ay * dt
        px += pvx * dt
        py += pvy * dt

        x[i] = px
        y[i] = py
        vx[i] = pvx
        vy[i] = pvy

        const activitySq = toHomeX * toHomeX + toHomeY * toHomeY + (pvx * pvx + pvy * pvy) * 0.02
        if (activitySq > maxActivitySq) {
          maxActivitySq = activitySq
        }
      }

      const settled = !pointer.active && !shockwave.active && maxActivitySq < 0.04
      if (settled) {
        for (let i = 0; i < count; i += 1) {
          x[i] = homeX[i]
          y[i] = homeY[i]
          vx[i] = 0
          vy[i] = 0
        }
      }

      drawStaticOrFrame()

      if (!settled) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const startLoop = () => {
      if (disposed || prefersReducedMotion || !isVisible || !buffers) return
      if (rafId === 0) {
        lastTimeMs = performance.now()
        rafId = window.requestAnimationFrame(tick)
      }
    }

    const rebuildCanvas = () => {
      if (!loadedImg || disposed) return
      const rect = container.getBoundingClientRect()
      width = Math.max(260, Math.round(rect.width))
      height = Math.max(320, Math.round(rect.height))
      dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      buffers = samplePortraitDots(loadedImg, width, height, width < 400)
      drawStaticOrFrame()
    }

    const img = new Image()
    img.decoding = 'async'
    img.onload = () => {
      if (disposed) return
      loadedImg = img
      rebuildCanvas()
    }
    img.src = src

    const updatePointerCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      const nx = clientX - rect.left
      const ny = clientY - rect.top
      if (pointer.active) {
        pointer.speedX = clamp(nx - pointer.prevX, -36, 36)
        pointer.speedY = clamp(ny - pointer.prevY, -36, 36)
      } else {
        pointer.speedX = 0
        pointer.speedY = 0
      }
      pointer.prevX = nx
      pointer.prevY = ny
      pointer.x = nx
      pointer.y = ny
      pointer.active = true
      startLoop()
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion) return
      updatePointerCoords(event.clientX, event.clientY)
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (prefersReducedMotion) return
      const rect = canvas.getBoundingClientRect()
      const nx = event.clientX - rect.left
      const ny = event.clientY - rect.top
      shockwave.x = nx
      shockwave.y = ny
      shockwave.radius = 6
      shockwave.active = true
      updatePointerCoords(event.clientX, event.clientY)
      startLoop()
    }

    const handlePointerLeave = () => {
      pointer.active = false
      pointer.speedX = 0
      pointer.speedY = 0
      startLoop()
    }

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true })
    canvas.addEventListener('pointerdown', handlePointerDown, { passive: true })
    canvas.addEventListener('pointerleave', handlePointerLeave)
    canvas.addEventListener('pointercancel', handlePointerLeave)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false
        if (isVisible && buffers && (pointer.active || shockwave.active)) {
          startLoop()
        } else if (!isVisible && rafId !== 0) {
          window.cancelAnimationFrame(rafId)
          rafId = 0
        }
      },
      { rootMargin: '80px 0px' },
    )
    intersectionObserver.observe(container)

    const resizeObserver = new ResizeObserver(() => {
      if (loadedImg) rebuildCanvas()
    })
    resizeObserver.observe(container)

    return () => {
      disposed = true
      if (rafId !== 0) window.cancelAnimationFrame(rafId)
      intersectionObserver.disconnect()
      resizeObserver.disconnect()
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerdown', handlePointerDown)
      canvas.removeEventListener('pointerleave', handlePointerLeave)
      canvas.removeEventListener('pointercancel', handlePointerLeave)
    }
  }, [prefersReducedMotion, src])

  return (
    <div
      ref={containerRef}
      className={`relative mx-auto h-[420px] w-full max-w-[440px] select-none sm:h-[490px] sm:max-w-[480px] lg:h-[540px] lg:max-w-[520px] ${className}`}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={alt}
        className="block h-full w-full cursor-crosshair touch-pan-y"
      />
    </div>
  )
}
