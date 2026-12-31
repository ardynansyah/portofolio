import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '../lib/gsap'

interface MarqueeSegment {
  readonly text: string
  readonly style: 'accent' | 'stroke'
}

const SEGMENTS: readonly MarqueeSegment[] = [
  { text: 'REACT & TYPESCRIPT', style: 'accent' },
  { text: 'WEBRTC & CANVAS', style: 'stroke' },
  { text: 'TAILWIND & VITE', style: 'accent' },
  { text: 'PWA & WEB AUDIO', style: 'stroke' },
]

function BoltDivider() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mx-5 h-7 w-7 shrink-0 text-[#64DFDF] sm:mx-8 sm:h-9 sm:w-9"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M13.2 2L4.5 13.4h6.1L9.6 22l9.9-12.1h-6.3L13.2 2Z" />
    </svg>
  )
}

function MarqueeTrack() {
  return (
    <div className="flex shrink-0 items-center">
      {SEGMENTS.map((segment) => (
        <div key={segment.text} className="flex shrink-0 items-center">
          <span
            className={`font-display text-[clamp(2.4rem,6.5vw,5.4rem)] font-bold leading-none tracking-[-0.03em] whitespace-nowrap uppercase ${
              segment.style === 'accent' ? 'text-[#64DFDF]' : 'marquee-stroke'
            }`}
          >
            {segment.text}
          </span>
          <BoltDivider />
        </div>
      ))}
    </div>
  )
}

export function KineticMarquee() {
  const prefersReducedMotion = useReducedMotion()
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const track = trackRef.current
    if (!wrapper || !track || prefersReducedMotion) return

    let baseX = 0
    let direction = -1
    let smoothVelocity = 0
    let targetVelocity = 0
    let isVisible = true

    const setXPercent = gsap.quickSetter(track, 'xPercent')

    const velocityTrigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (!isVisible) return
        const rawVel = self.getVelocity()
        targetVelocity = Math.max(-3.2, Math.min(3.2, rawVel / 750))
      },
    })

    const onTick = (_time: number, deltaTimeMs: number) => {
      if (!isVisible) return
      const dt = Math.min(deltaTimeMs, 50) / 1000
      targetVelocity *= Math.exp(-8 * dt)
      smoothVelocity += (targetVelocity - smoothVelocity) * (1 - Math.exp(-12 * dt))

      if (smoothVelocity < -0.15) direction = 1
      else if (smoothVelocity > 0.15) direction = -1

      const moveBy = direction * (3.6 + Math.abs(smoothVelocity) * 4.5) * dt
      baseX += moveBy
      if (baseX <= -50) baseX += 50
      if (baseX > 0) baseX -= 50

      setXPercent(baseX)
    }

    // Jeda ticker marquee saat keluar viewport agar 0% beban CPU/GPU di section lain
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true
      },
      { rootMargin: '120px 0px' },
    )
    observer.observe(wrapper)

    gsap.ticker.add(onTick)

    return () => {
      observer.disconnect()
      gsap.ticker.remove(onTick)
      velocityTrigger.kill()
    }
  }, [prefersReducedMotion])

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="relative z-10 overflow-hidden border-y border-[#27272A]/60 bg-[#09090B] py-5 sm:py-7"
    >
      {prefersReducedMotion ? (
        <div className="flex items-center justify-center overflow-hidden">
          <MarqueeTrack />
        </div>
      ) : (
        <div ref={trackRef} className="flex w-max will-change-transform">
          <MarqueeTrack />
          <MarqueeTrack />
        </div>
      )}
    </div>
  )
}
