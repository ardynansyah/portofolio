import { useEffect, useRef } from 'react'
import {
  ENGINEERING_METRICS,
  PROCESS_STEPS,
  type EngineeringMetric,
} from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '../lib/gsap'
import { MaskedHeading } from './MaskedHeading'

function AnimatedMetricCard({ metric }: { readonly metric: EngineeringMetric }) {
  const cardRef = useRef<HTMLDivElement | null>(null)
  const valueRef = useRef<HTMLSpanElement | null>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const card = cardRef.current
    const valueEl = valueRef.current
    if (!card || !valueEl) return

    if (prefersReducedMotion) {
      valueEl.textContent = String(metric.value)
      return
    }

    const counter = { value: 0 }
    let activeTween: gsap.core.Tween | null = null

    const playCount = () => {
      activeTween?.kill()
      counter.value = 0
      valueEl.textContent = '0'
      activeTween = gsap.to(counter, {
        value: metric.value,
        duration: 1.25,
        ease: 'power3.out',
        onUpdate: () => {
          valueEl.textContent = String(Math.round(counter.value))
        },
      })
    }

    const resetCount = () => {
      activeTween?.kill()
      counter.value = 0
      valueEl.textContent = '0'
    }

    valueEl.textContent = '0'

    const trigger = ScrollTrigger.create({
      trigger: card,
      start: 'top 90%',
      end: 'bottom 10%',
      onEnter: playCount,
      onEnterBack: playCount,
      onLeave: resetCount,
      onLeaveBack: resetCount,
    })

    return () => {
      activeTween?.kill()
      trigger.kill()
    }
  }, [metric.value, prefersReducedMotion])

  return (
    <div ref={cardRef} className="px-0 py-7 sm:px-6 sm:py-8 first:sm:pl-0 last:sm:pr-0">
      <p
        aria-label={`${metric.value}${metric.suffix}`}
        className="font-display text-[clamp(2.6rem,5.2vw,4.6rem)] font-bold leading-none tracking-[-0.04em] tabular-nums text-[#FAFAFA]"
      >
        <span ref={valueRef} aria-hidden="true">
          {prefersReducedMotion ? metric.value : 0}
        </span>
        <span aria-hidden="true" className="text-[#64DFDF]">
          {metric.suffix}
        </span>
      </p>
      <p className="mt-4 text-sm font-medium text-[#FAFAFA]">{metric.label}</p>
      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{metric.sublabel}</p>
    </div>
  )
}

export function ProcessMetrics() {
  const timelineRef = useRef<HTMLDivElement | null>(null)
  const lineRef = useRef<HTMLDivElement | null>(null)
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const timeline = timelineRef.current
    const line = lineRef.current
    if (!timeline || !line) return

    if (prefersReducedMotion) {
      gsap.set(line, { scaleX: 1, transformOrigin: 'left center' })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: timeline,
            start: 'top 82%',
            end: 'bottom 52%',
            scrub: 0.35,
          },
        },
      )
    }, timeline)

    return () => {
      ctx.revert()
    }
  }, [prefersReducedMotion])

  return (
    <section
      id="proses"
      aria-labelledby="process-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <MaskedHeading
          as="h2"
          id="process-heading"
          lines={['Cara kerja dari kode', 'sampai rilis']}
          accentDot
          className="text-[clamp(2.2rem,5.2vw,4.4rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA]"
        />

        {/* Horizontal 3-Step Timeline terhubung garis progress berbasis scroll GSAP ScrollTrigger */}
        <div ref={timelineRef} className="mt-16">
          {/* Track progress desktop */}
          <div className="relative mb-10 hidden h-4 items-center lg:flex" aria-hidden="true">
            <div className="h-[1px] w-full bg-[#27272A]" />
            <div
              ref={lineRef}
              className="absolute inset-y-0 left-0 my-auto h-[2px] w-full origin-left bg-[#64DFDF] will-change-transform"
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
                <p className="font-display text-2xl font-semibold tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl">
                  {item.timeframe}
                </p>
                <h3 className="mt-3 text-base font-bold text-[#FAFAFA]">{item.title}</h3>
                <p className="mt-2 text-sm leading-[1.65] text-[#A1A1AA]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Angka Metrik Count-Up berulang via GSAP ScrollTrigger */}
        <div className="mt-20 grid grid-cols-2 divide-y divide-[#27272A]/60 border-t border-[#27272A]/60 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {ENGINEERING_METRICS.map((metric) => (
            <AnimatedMetricCard key={metric.label} metric={metric} />
          ))}
        </div>
      </div>
    </section>
  )
}
