import { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'

interface MarqueeSegment {
  readonly text: string
  readonly style: 'accent' | 'stroke'
}

const SEGMENTS: readonly MarqueeSegment[] = [
  { text: 'REACT & TYPESCRIPT', style: 'accent' },
  { text: 'FRONTEND ENGINEERING', style: 'stroke' },
  { text: 'PERFORMA TINGGI', style: 'accent' },
  { text: 'BROWSER NATIVE', style: 'stroke' },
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
  const baseX = useMotionValue(0)
  const directionFactor = useRef<number>(-1)

  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 360,
  })
  const velocityFactor = useTransform(smoothVelocity, [-2400, 0, 2400], [-3.2, 0, 3.2], {
    clamp: true,
  })

  useAnimationFrame((_, delta) => {
    if (prefersReducedMotion) return

    const dt = Math.min(delta, 50) / 1000
    const v = velocityFactor.get()
    if (v < -0.15) directionFactor.current = 1
    else if (v > 0.15) directionFactor.current = -1

    const moveBy = directionFactor.current * (3.6 + Math.abs(v) * 4.5) * dt
    let next = baseX.get() + moveBy
    if (next <= -50) next += 50
    if (next > 0) next -= 50
    baseX.set(next)
  })

  const xPercent = useTransform(baseX, (val) => `${val.toFixed(3)}%`)

  return (
    <div
      aria-hidden="true"
      className="relative z-10 overflow-hidden border-y border-[#27272A]/60 bg-[#09090B]/55 py-5 sm:py-7"
    >
      {prefersReducedMotion ? (
        <div className="flex items-center justify-center overflow-hidden">
          <MarqueeTrack />
        </div>
      ) : (
        <motion.div style={{ x: xPercent }} className="flex w-max will-change-transform">
          <MarqueeTrack />
          <MarqueeTrack />
        </motion.div>
      )}
    </div>
  )
}
