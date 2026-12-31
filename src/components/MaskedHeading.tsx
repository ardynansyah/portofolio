import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'

interface MaskedHeadingProps {
  readonly lines: readonly string[]
  readonly as?: 'h1' | 'h2' | 'h3'
  readonly id?: string
  readonly className?: string
  readonly accentDot?: boolean
  readonly dotClassName?: string
  readonly immediate?: boolean
}

export function MaskedHeading({
  lines,
  as = 'h2',
  id,
  className = '',
  accentDot = false,
  dotClassName = 'text-[#64DFDF]',
  immediate = false,
}: MaskedHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([])
  const hasPlayedRef = useRef<boolean>(false)
  const prefersReducedMotion = useReducedMotion()

  // Kunci string primitif agar re-render induk (jam footer, hover kartu, ganti tab) tidak memicu ulang animasi
  const linesKey = lines.join('\n')

  useEffect(() => {
    const heading = headingRef.current
    const targets = lineRefs.current.filter((el): el is HTMLSpanElement => el !== null)
    if (!heading || targets.length === 0) return

    if (prefersReducedMotion || hasPlayedRef.current) {
      gsap.set(targets, { yPercent: 0 })
      return
    }

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          targets,
          { yPercent: 108 },
          {
            yPercent: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            onComplete: () => {
              hasPlayedRef.current = true
            },
          },
        )
      } else {
        gsap.fromTo(
          targets,
          { yPercent: 108 },
          {
            yPercent: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            onComplete: () => {
              hasPlayedRef.current = true
            },
            scrollTrigger: {
              trigger: heading,
              start: 'top 92%',
              once: true,
            },
          },
        )
      }
    }, heading)

    return () => {
      ctx.revert()
    }
  }, [immediate, linesKey, prefersReducedMotion])

  const Tag = as

  return (
    <Tag ref={headingRef} id={id} className={`font-display ${className}`}>
      {lines.map((line, index) => {
        const isLast = index === lines.length - 1
        return (
          <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.06em]">
            <span
              ref={(el) => {
                lineRefs.current[index] = el
              }}
              className="block will-change-transform"
            >
              {line}
              {accentDot && isLast ? <span className={dotClassName}>.</span> : null}
            </span>
          </span>
        )
      })}
    </Tag>
  )
}
