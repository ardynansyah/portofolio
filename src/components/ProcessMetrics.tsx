import { useEffect, useRef, useState } from 'react'
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion'
import {
  ENGINEERING_METRICS,
  PROCESS_STEPS,
  type EngineeringMetric,
} from '../data/portfolio'
import { MaskedHeading } from './MaskedHeading'

function AnimatedMetricCard({ metric }: { readonly metric: EngineeringMetric }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const isInView = useInView(ref, { once: true, amount: 0.4 })
  const prefersReducedMotion = useReducedMotion()
  const [displayValue, setDisplayValue] = useState<number>(0)

  useEffect(() => {
    if (!isInView || prefersReducedMotion) return

    const controls = animate(0, metric.value, {
      duration: 1.35,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest))
      },
    })

    return () => {
      controls.stop()
    }
  }, [isInView, metric.value, prefersReducedMotion])

  const effectiveValue = prefersReducedMotion ? metric.value : displayValue
  const formattedNumber =
    metric.prefix && effectiveValue < 10 ? `${metric.prefix}${effectiveValue}` : String(effectiveValue)

  return (
    <div ref={ref} className="px-0 py-7 sm:px-6 sm:py-8 first:sm:pl-0 last:sm:pr-0">
      <p className="font-display text-[clamp(2.6rem,5.2vw,4.6rem)] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#FAFAFA]">
        <span>{formattedNumber}</span>
        <span className="text-[#64DFDF]">{metric.suffix}</span>
      </p>
      <p className="mt-4 text-sm font-medium text-[#FAFAFA]">{metric.label}</p>
      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{metric.sublabel}</p>
    </div>
  )
}

export function ProcessMetrics() {
  const timelineRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 82%', 'end 52%'],
  })
  const smoothLine = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <section
      id="proses"
      aria-labelledby="process-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <p className="font-mono-meta text-[11px] tracking-widest text-[#64DFDF] uppercase">
          03 // PROSES KERJA
        </p>

        <MaskedHeading
          as="h2"
          id="process-heading"
          lines={['Alur kerja terukur.', 'Siap rilis cepat']}
          accentDot
          className="mt-3 text-[clamp(2.2rem,5.2vw,4.4rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA]"
        />

        {/* Horizontal 3-Step Timeline terhubung garis progress berbasis scroll */}
        <div ref={timelineRef} className="mt-16">
          {/* Track progress desktop */}
          <div className="relative mb-10 hidden h-4 items-center lg:flex" aria-hidden="true">
            <div className="h-[1px] w-full bg-[#27272A]" />
            <motion.div
              style={{ scaleX: smoothLine, originX: 0 }}
              className="absolute inset-y-0 left-0 my-auto h-[2px] w-full bg-[#64DFDF] will-change-transform"
            />
            <span className="absolute left-0 h-2.5 w-2.5 rounded-full bg-[#64DFDF]" />
            <span className="absolute left-1/3 h-2.5 w-2.5 rounded-full border border-[#64DFDF] bg-[#09090B]" />
            <span className="absolute left-2/3 h-2.5 w-2.5 rounded-full border border-[#64DFDF] bg-[#09090B]" />
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-10">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="border-t border-[#27272A]/70 pt-6 lg:border-t-0 lg:pt-0"
              >
                <span className="font-mono-meta text-[10px] tracking-widest text-[#64DFDF] uppercase">
                  {item.step}
                </span>
                <p className="font-display mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl">
                  {item.timeframe}
                </p>
                <h3 className="mt-3 text-base font-bold text-[#FAFAFA]">{item.title}</h3>
                <p className="mt-2 text-sm leading-[1.65] text-[#A1A1AA]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Angka Metrik Count-Up bergaya editorial */}
        <div className="mt-20 grid grid-cols-2 divide-y divide-[#27272A]/60 border-t border-[#27272A]/60 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {ENGINEERING_METRICS.map((metric) => (
            <AnimatedMetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      </div>
    </section>
  )
}
