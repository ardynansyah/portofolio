import { useMemo, useRef } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import {
  ENGINEERING_PRINCIPLES,
  MANIFESTO_ACCENT_WORDS,
  MANIFESTO_TEXT,
  PROFILE,
} from '../data/portfolio'

interface ScrollWordProps {
  readonly word: string
  readonly start: number
  readonly end: number
  readonly progress: MotionValue<number>
  readonly isAccent: boolean
  readonly reducedMotion: boolean
}

function ScrollWord({
  word,
  start,
  end,
  progress,
  isAccent,
  reducedMotion,
}: ScrollWordProps) {
  const opacity = useTransform(progress, [start, end], [0.18, 1])

  if (reducedMotion) {
    return (
      <span className={`mr-[0.26em] inline-block ${isAccent ? 'text-[#64DFDF]' : 'text-[#FAFAFA]'}`}>
        {word}
      </span>
    )
  }

  return (
    <motion.span
      style={{ opacity }}
      className={`mr-[0.26em] inline-block will-change-opacity ${
        isAccent ? 'text-[#64DFDF]' : 'text-[#FAFAFA]'
      }`}
    >
      {word}
    </motion.span>
  )
}

export function AboutManifesto() {
  const quoteRef = useRef<HTMLDivElement | null>(null)
  const prefersReducedMotion = Boolean(useReducedMotion())
  const { scrollYProgress } = useScroll({
    target: quoteRef,
    offset: ['start 82%', 'end 44%'],
  })

  const words = useMemo(() => MANIFESTO_TEXT.split(' '), [])
  const accentSet = useMemo(() => new Set<string>(MANIFESTO_ACCENT_WORDS), [])

  return (
    <section
      id="tentang"
      aria-labelledby="about-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <p
          id="about-heading"
          className="font-mono-meta text-[11px] tracking-widest text-[#64DFDF] uppercase"
        >
          04 // TENTANG &amp; PENDEKATAN
        </p>

        {/* Teks manifesto besar yang menyala kata demi kata mengikuti scroll */}
        <div ref={quoteRef} className="mt-10 max-w-[1080px]">
          <p className="text-[clamp(1.65rem,3.6vw,3.15rem)] font-medium leading-[1.24] tracking-[-0.025em]">
            {words.map((word, index) => {
              const start = index / words.length
              const end = Math.min(1, (index + 1.35) / words.length)
              return (
                <ScrollWord
                  key={`${word}-${index}`}
                  word={word}
                  start={start}
                  end={end}
                  progress={scrollYProgress}
                  isAccent={accentSet.has(word)}
                  reducedMotion={prefersReducedMotion}
                />
              )
            })}
          </p>

          {/* Atribusi profil */}
          <div className="mt-10 flex items-center gap-4 border-t border-[#27272A]/60 pt-6">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#27272A] bg-[#121215] font-display text-base font-bold text-[#FAFAFA]"
            >
              a<span className="text-[#64DFDF]">.</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#FAFAFA]">{PROFILE.fullName}</p>
              <p className="font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase">
                {PROFILE.role} // {PROFILE.location}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Kartu Prinsip Engineering (dengan sudut dot-matrix halus & aksen hover #64DFDF) */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ENGINEERING_PRINCIPLES.map((principle) => (
            <article
              key={principle.code}
              className="group relative overflow-hidden rounded-xl border border-[#27272A]/75 bg-[#121215]/85 p-6 transition-colors duration-200 hover:border-[#64DFDF]/65 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="card-dot-matrix pointer-events-none absolute top-0 right-0 h-28 w-28 opacity-35 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)]"
              />
              <span className="font-mono-meta text-[11px] tracking-widest text-[#64DFDF] uppercase">
                {principle.code}
              </span>
              <h3 className="font-display mt-4 text-xl font-semibold leading-[1.05] tracking-[-0.03em] text-[#FAFAFA]">
                {principle.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-[#A1A1AA]">
                {principle.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
