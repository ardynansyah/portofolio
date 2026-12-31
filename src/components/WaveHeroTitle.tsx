import { useCallback, useEffect, useMemo, useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'

interface WaveHeroTitleProps {
  readonly id?: string
  readonly lines: readonly string[]
  readonly accentDot?: boolean
  readonly className?: string
}

interface CharToken {
  readonly char: string
  readonly globalIndex: number
  readonly lineIndex: number
  readonly charIndexInLine: number
  readonly isSpace: boolean
  readonly isAccentDot: boolean
}

interface CharCenter {
  readonly x: number
  readonly y: number
  readonly lineIndex: number
}

interface TextRipple {
  readonly originIndex: number
  readonly lineIndex: number
  readonly bornAt: number
}

const RIPPLE_DURATION_SEC = 0.72
const RIPPLE_SPEED_CHARS = 12.5
const MAX_TEXT_RIPPLES = 5
const SPRING_STIFFNESS = 230
const SPRING_DAMPING = 24

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value
}

export function WaveHeroTitle({
  id,
  lines,
  accentDot = false,
  className = '',
}: WaveHeroTitleProps) {
  const prefersReducedMotion = useReducedMotion()
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const entranceRefs = useRef<(HTMLSpanElement | null)[]>([])
  const charRefs = useRef<(HTMLSpanElement | null)[]>([])
  const centersRef = useRef<CharCenter[]>([])
  const hasPlayedEntranceRef = useRef<boolean>(false)

  // Kunci string primitif supaya re-render saat hover/klik kartu Hero tidak pernah mengulang animasi masuk
  const linesKey = lines.join('\n')

  const pointerRef = useRef<{
    x: number
    y: number
    active: boolean
    lastNearestIndex: number
  }>({
    x: -9999,
    y: -9999,
    active: false,
    lastNearestIndex: -1,
  })

  const ripplesRef = useRef<TextRipple[]>([])
  const animRef = useRef<{
    rafId: number
    lastTime: number
    y: Float32Array
    vy: Float32Array
    shimmer: Float32Array
  }>({
    rafId: 0,
    lastTime: 0,
    y: new Float32Array(0),
    vy: new Float32Array(0),
    shimmer: new Float32Array(0),
  })

  const { tokenizedLines, totalChars } = useMemo(() => {
    const stableLines = linesKey.split('\n')
    let cursor = 0
    const built: CharToken[][] = stableLines.map((line, lineIndex) => {
      const isLastLine = lineIndex === stableLines.length - 1
      const chars = Array.from(line)
      const tokens: CharToken[] = chars.map((ch, idx) => {
        const token: CharToken = {
          char: ch,
          globalIndex: cursor,
          lineIndex,
          charIndexInLine: idx,
          isSpace: ch === ' ',
          isAccentDot: false,
        }
        cursor += 1
        return token
      })

      if (accentDot && isLastLine) {
        tokens.push({
          char: '.',
          globalIndex: cursor,
          lineIndex,
          charIndexInLine: chars.length,
          isSpace: false,
          isAccentDot: true,
        })
        cursor += 1
      }

      return tokens
    })

    return { tokenizedLines: built, totalChars: cursor }
  }, [accentDot, linesKey])

  const flatTokens = useMemo(() => tokenizedLines.flat(), [tokenizedLines])

  const fullAccessibleText = useMemo(
    () => `${linesKey.replace(/\n/g, ' ')}${accentDot ? '.' : ''}`,
    [accentDot, linesKey],
  )

  const measureCharCenters = useCallback(() => {
    const centers: CharCenter[] = []
    for (let i = 0; i < flatTokens.length; i += 1) {
      const el = charRefs.current[i]
      if (!el) {
        centers.push({ x: -9999, y: -9999, lineIndex: flatTokens[i].lineIndex })
        continue
      }
      const rect = el.getBoundingClientRect()
      centers.push({
        x: rect.left + rect.width * 0.5,
        y: rect.top + rect.height * 0.5,
        lineIndex: flatTokens[i].lineIndex,
      })
    }
    centersRef.current = centers
  }, [flatTokens])

  const startLoop = useCallback(() => {
    const anim = animRef.current
    if (anim.rafId !== 0 || prefersReducedMotion) return

    if (anim.y.length !== totalChars) {
      anim.y = new Float32Array(totalChars)
      anim.vy = new Float32Array(totalChars)
      anim.shimmer = new Float32Array(totalChars)
    }

    anim.lastTime = performance.now()

    const tick = (nowMs: number) => {
      anim.rafId = 0
      const dt = Math.min(0.035, Math.max(0.001, (nowMs - anim.lastTime) / 1000))
      anim.lastTime = nowMs
      const nowSec = nowMs * 0.001

      const ripples = ripplesRef.current
      while (ripples.length > 0 && nowSec - ripples[0].bornAt > RIPPLE_DURATION_SEC) {
        ripples.shift()
      }

      const pointer = pointerRef.current
      const centers = centersRef.current
      let anyActive = ripples.length > 0 || pointer.active

      for (let i = 0; i < flatTokens.length; i += 1) {
        const token = flatTokens[i]
        const el = charRefs.current[i]
        if (!el || token.isSpace) continue

        let targetY = 0
        let targetShimmer = 0

        // Alun air halus tepat di bawah kursor yang melintasi huruf
        if (pointer.active && i < centers.length) {
          const c = centers[i]
          const dx = pointer.x - c.x
          const dy = pointer.y - c.y
          const gaussian = Math.exp(-(dx * dx) / 9600 - (dy * dy) / 6200)
          if (gaussian > 0.01) {
            targetY -= gaussian * 9.5
            targetShimmer += gaussian * 0.85
          }
        }

        // Riak air merambat keluar ke huruf-huruf tetangga saat kursor berpindah
        for (let r = 0; r < ripples.length; r += 1) {
          const rp = ripples[r]
          const age = nowSec - rp.bornAt
          const life = 1 - age / RIPPLE_DURATION_SEC
          if (life <= 0) continue

          const sameLineBoost = rp.lineIndex === token.lineIndex ? 1 : 0.35
          const charDist = Math.abs(i - rp.originIndex)
          const waveFront = age * RIPPLE_SPEED_CHARS
          const delta = charDist - waveFront
          const envelope = Math.exp(-(delta * delta) / 2.2) * life * life * sameLineBoost

          if (envelope > 0.015) {
            const osc = Math.cos(delta * 2.15)
            targetY -= osc * envelope * 6.5
            targetShimmer += Math.max(0, osc) * envelope * 0.72
          }
        }

        // Integrasi spring halus per huruf
        const curY = anim.y[i]
        const curVy = anim.vy[i]
        const force = (targetY - curY) * SPRING_STIFFNESS - curVy * SPRING_DAMPING
        const nextVy = curVy + force * dt
        const nextY = curY + nextVy * dt

        const nextShimmer =
          anim.shimmer[i] + (clamp(targetShimmer, 0, 1) - anim.shimmer[i]) * Math.min(1, dt * 14)

        const settled =
          Math.abs(nextY) < 0.04 &&
          Math.abs(nextVy) < 0.04 &&
          Math.abs(targetY) < 0.04 &&
          nextShimmer < 0.01

        if (settled) {
          if (anim.y[i] !== 0 || anim.shimmer[i] !== 0) {
            anim.y[i] = 0
            anim.vy[i] = 0
            anim.shimmer[i] = 0
            el.style.transform = ''
            if (!token.isAccentDot) {
              el.style.color = ''
            }
          }
          continue
        }

        anyActive = true
        anim.y[i] = nextY
        anim.vy[i] = nextVy
        anim.shimmer[i] = nextShimmer

        el.style.transform = `translate3d(0, ${nextY.toFixed(2)}px, 0)`

        // Pantulan aksen #64DFDF tipis di puncak gelombang huruf (bukan glow latar)
        if (!token.isAccentDot) {
          const blend = clamp(nextShimmer * 0.78, 0, 0.78)
          const rCol = Math.round(250 + (100 - 250) * blend)
          const gCol = Math.round(250 + (223 - 250) * blend)
          const bCol = Math.round(250 + (223 - 250) * blend)
          el.style.color = `rgb(${rCol}, ${gCol}, ${bCol})`
        }
      }

      if (anyActive) {
        anim.rafId = window.requestAnimationFrame(tick)
      }
    }

    anim.rafId = window.requestAnimationFrame(tick)
  }, [flatTokens, prefersReducedMotion, totalChars])

  // Animasi masuk per huruf: jalan sekali saja saat komponen pertama kali tampil
  useEffect(() => {
    const heading = headingRef.current
    const entranceEls = entranceRefs.current.filter((el): el is HTMLSpanElement => el !== null)
    if (entranceEls.length === 0) return

    if (prefersReducedMotion || hasPlayedEntranceRef.current) {
      gsap.set(entranceEls, { yPercent: 0, opacity: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        entranceEls,
        { yPercent: 118, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.62,
          stagger: 0.026,
          ease: 'power3.out',
          onComplete: () => {
            hasPlayedEntranceRef.current = true
          },
        },
      )
    }, heading ?? undefined)

    return () => {
      ctx.revert()
    }
  }, [linesKey, prefersReducedMotion])

  // Listener resize & pembersihan rAF hover ripple (terpisah dari animasi masuk)
  useEffect(() => {
    if (prefersReducedMotion) return

    const handleResize = () => {
      if (pointerRef.current.active) {
        measureCharCenters()
      }
    }

    window.addEventListener('resize', handleResize, { passive: true })
    const animState = animRef.current
    return () => {
      window.removeEventListener('resize', handleResize)
      if (animState.rafId !== 0) {
        window.cancelAnimationFrame(animState.rafId)
        animState.rafId = 0
      }
    }
  }, [measureCharCenters, prefersReducedMotion])

  const handlePointerEnter = (event: ReactPointerEvent<HTMLHeadingElement>) => {
    if (prefersReducedMotion || event.pointerType === 'touch') return
    measureCharCenters()
    pointerRef.current.active = true
    pointerRef.current.x = event.clientX
    pointerRef.current.y = event.clientY
    startLoop()
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLHeadingElement>) => {
    if (prefersReducedMotion || event.pointerType === 'touch') return
    if (centersRef.current.length !== flatTokens.length) {
      measureCharCenters()
    }

    pointerRef.current.active = true
    pointerRef.current.x = event.clientX
    pointerRef.current.y = event.clientY

    // Deteksi huruf terdekat untuk memicu riak air merambat saat kursor menyapu nama
    const centers = centersRef.current
    let nearestIdx = -1
    let minDistSq = 4600

    for (let i = 0; i < centers.length; i += 1) {
      if (flatTokens[i].isSpace) continue
      const dx = event.clientX - centers[i].x
      const dy = event.clientY - centers[i].y
      const distSq = dx * dx + dy * dy
      if (distSq < minDistSq) {
        minDistSq = distSq
        nearestIdx = i
      }
    }

    if (nearestIdx !== -1 && nearestIdx !== pointerRef.current.lastNearestIndex) {
      pointerRef.current.lastNearestIndex = nearestIdx
      const ripples = ripplesRef.current
      if (ripples.length >= MAX_TEXT_RIPPLES) {
        ripples.shift()
      }
      ripples.push({
        originIndex: nearestIdx,
        lineIndex: flatTokens[nearestIdx].lineIndex,
        bornAt: performance.now() * 0.001,
      })
    }

    startLoop()
  }

  const handlePointerLeave = () => {
    pointerRef.current.active = false
    pointerRef.current.lastNearestIndex = -1
    startLoop()
  }

  if (prefersReducedMotion) {
    return (
      <h1 id={id} className={`font-display ${className}`}>
        {lines.map((line, index) => {
          const isLast = index === lines.length - 1
          return (
            <span key={`${line}-${index}`} className="block">
              {line}
              {accentDot && isLast ? <span className="text-[#64DFDF]">.</span> : null}
            </span>
          )
        })}
      </h1>
    )
  }

  return (
    <h1
      ref={headingRef}
      id={id}
      aria-label={fullAccessibleText}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`font-display cursor-default ${className}`}
    >
      {tokenizedLines.map((lineTokens, lineIndex) => (
        <span
          key={`wave-line-${lineIndex}`}
          aria-hidden="true"
          className="block overflow-hidden -mt-[0.16em] pt-[0.16em] -mb-[0.14em] pb-[0.14em]"
        >
          {lineTokens.map((token) => {
            if (token.isSpace) {
              return (
                <span
                  key={`char-${token.globalIndex}`}
                  ref={(el) => {
                    charRefs.current[token.globalIndex] = el
                  }}
                  className="inline-block w-[0.26em]"
                >
                  &nbsp;
                </span>
              )
            }

            return (
              <span
                key={`char-${token.globalIndex}`}
                ref={(el) => {
                  entranceRefs.current[token.globalIndex] = el
                }}
                className="inline-block will-change-transform"
              >
                <span
                  ref={(el) => {
                    charRefs.current[token.globalIndex] = el
                  }}
                  className={`inline-block will-change-transform ${
                    token.isAccentDot ? 'text-[#64DFDF]' : ''
                  }`}
                >
                  {token.char}
                </span>
              </span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}
