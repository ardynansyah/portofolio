import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'

interface MaskedHeadingProps {
  readonly lines: readonly string[]
  readonly as?: 'h1' | 'h2' | 'h3'
  readonly id?: string
  readonly className?: string
  readonly accentDot?: boolean
  readonly immediate?: boolean
}

const SWISS_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1]

export function MaskedHeading({
  lines,
  as = 'h2',
  id,
  className = '',
  accentDot = false,
  immediate = false,
}: MaskedHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const isInView = useInView(headingRef, { once: true, amount: 0.08 })
  const prefersReducedMotion = useReducedMotion()
  const shouldReveal = Boolean(immediate || prefersReducedMotion || isInView)

  const Tag = as

  return (
    <Tag ref={headingRef} id={id} className={`font-display ${className}`}>
      {lines.map((line, index) => {
        const isLast = index === lines.length - 1
        return (
          <span key={`${line}-${index}`} className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className="block will-change-transform"
              initial={prefersReducedMotion ? { y: '0%' } : { y: '108%' }}
              animate={shouldReveal ? { y: '0%' } : { y: '108%' }}
              transition={{
                duration: 0.65,
                delay: index * 0.08,
                ease: SWISS_EASE,
              }}
            >
              {line}
              {accentDot && isLast ? <span className="text-[#64DFDF]">.</span> : null}
            </motion.span>
          </span>
        )
      })}
    </Tag>
  )
}
