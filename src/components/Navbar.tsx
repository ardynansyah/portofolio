import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { NAV_ITEMS } from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap, ScrollTrigger } from '../lib/gsap'

const HIDE_AFTER_Y = 80
const HIDE_TRAVEL_PX = 18
const SHOW_TRAVEL_PX = 12

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isHidden, setIsHidden] = useState(false)

  const headerRef = useRef<HTMLElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const progressWrapRef = useRef<HTMLDivElement | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)

  const lastScrollYRef = useRef<number>(0)
  const accumulatedDeltaRef = useRef<number>(0)
  const isHiddenRef = useRef<boolean>(false)
  const mobileMenuOpenRef = useRef<boolean>(false)

  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    mobileMenuOpenRef.current = mobileMenuOpen
    if (mobileMenuOpen) {
      accumulatedDeltaRef.current = 0
      isHiddenRef.current = false
    }
  }, [mobileMenuOpen])

  // Progress bar scroll global + deteksi arah scroll terintegrasi GSAP ScrollTrigger
  useEffect(() => {
    const progressBar = progressBarRef.current
    if (!progressBar) return

    gsap.set(progressBar, { scaleX: 0, transformOrigin: 'left center' })

    const ctx = gsap.context(() => {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: prefersReducedMotion ? false : 0.18,
          onUpdate: (self) => {
            const latest = self.scroll()
            const step = latest - lastScrollYRef.current
            lastScrollYRef.current = latest

            if (mobileMenuOpenRef.current || latest <= 48) {
              accumulatedDeltaRef.current = 0
              if (isHiddenRef.current) {
                isHiddenRef.current = false
                setIsHidden(false)
              }
              return
            }

            if (step === 0) return

            if (
              (step > 0 && accumulatedDeltaRef.current < 0) ||
              (step < 0 && accumulatedDeltaRef.current > 0)
            ) {
              accumulatedDeltaRef.current = step
            } else {
              accumulatedDeltaRef.current += step
            }

            if (accumulatedDeltaRef.current >= HIDE_TRAVEL_PX && latest > HIDE_AFTER_Y) {
              accumulatedDeltaRef.current = 0
              if (!isHiddenRef.current) {
                isHiddenRef.current = true
                setIsHidden(true)
              }
            } else if (accumulatedDeltaRef.current <= -SHOW_TRAVEL_PX) {
              accumulatedDeltaRef.current = 0
              if (isHiddenRef.current) {
                isHiddenRef.current = false
                setIsHidden(false)
              }
            }
          },
        },
      })
    })

    return () => {
      ctx.revert()
    }
  }, [prefersReducedMotion])

  const hiddenState = isHidden && !mobileMenuOpen

  // Transisi GSAP halus untuk auto-hide navbar & posisi garis progress
  useEffect(() => {
    const header = headerRef.current
    const inner = innerRef.current
    const progressWrap = progressWrapRef.current
    if (!header || !inner || !progressWrap) return

    const durY = prefersReducedMotion ? 0 : hiddenState ? 0.55 : 0.45
    const durOpacity = prefersReducedMotion ? 0 : hiddenState ? 0.4 : 0.35

    gsap.to(header, {
      yPercent: hiddenState ? -100 : 0,
      duration: durY,
      ease: 'power3.out',
      overwrite: 'auto',
    })
    gsap.to(header, {
      opacity: hiddenState ? 0 : 1,
      duration: durOpacity,
      ease: 'power3.out',
      overwrite: false,
    })
    gsap.to(inner, {
      y: hiddenState ? -6 : 0,
      duration: prefersReducedMotion ? 0 : hiddenState ? 0.45 : 0.42,
      ease: 'power3.out',
      overwrite: 'auto',
    })
    gsap.to(progressWrap, {
      y: hiddenState ? 0 : 63,
      duration: durY,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }, [hiddenState, prefersReducedMotion])

  // Pastikan ScrollTrigger disegarkan setelah mount awal
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 120)
    return () => window.clearTimeout(timer)
  }, [])

  const handleMobileLinkClick = () => {
    setMobileMenuOpen(false)
  }

  return (
    <>
      <header
        ref={headerRef}
        onFocus={() => {
          isHiddenRef.current = false
          setIsHidden(false)
        }}
        className={`sticky top-0 z-40 border-b border-[#27272A]/60 bg-[#09090B]/90 backdrop-blur-sm will-change-[transform,opacity] ${
          hiddenState ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        <div
          ref={innerRef}
          className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12"
        >
          {/* Kiri: Logo wordmark tipografis minimalis tanpa ikon */}
          <a
            href="#beranda"
            className="font-display text-xl font-bold tracking-[-0.03em] text-[#FAFAFA] transition-opacity hover:opacity-85"
            aria-label="Kembali ke atas, ardynansyah."
          >
            ardynansyah<span className="text-[#64DFDF]">.</span>
          </a>

          {/* Tengah: Link navigasi desktop */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Kanan: CTA putih solid pill */}
          <div className="hidden items-center md:flex">
            <a
              href="#kontak"
              className="group inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#FAFAFA] px-4 py-1.5 text-sm font-bold text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-[#64DFDF] active:scale-[0.98]"
            >
              <span>Hubungi</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Tombol menu mobile */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => {
                isHiddenRef.current = false
                setIsHidden(false)
                setMobileMenuOpen((prev) => !prev)
              }}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
              aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#27272A]/80 bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#64DFDF]/70"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Menu drawer mobile */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Navigasi mobile"
            className="border-t border-[#27272A]/60 bg-[#09090B] px-5 py-5 sm:px-8 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#27272A]/60 overflow-hidden rounded-xl border border-[#27272A]/60 bg-[#121215]">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={handleMobileLinkClick}
                  className="flex min-h-[48px] items-center justify-between px-4 text-sm font-medium text-[#FAFAFA] transition-colors hover:bg-[#18181C]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                </a>
              ))}
            </div>

            <a
              href="#kontak"
              onClick={handleMobileLinkClick}
              className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#FAFAFA] px-5 text-sm font-bold text-[#09090B] transition-colors hover:bg-[#64DFDF]"
            >
              <span>Hubungi</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </nav>
        )}
      </header>

      {/* Garis progress scroll: ikut tepi bawah navbar saat tampil, tetap menempel di atas layar saat navbar sembunyi */}
      <div
        ref={progressWrapRef}
        aria-hidden="true"
        style={{ transform: 'translate3d(0, 63px, 0)' }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] will-change-transform"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full bg-[#64DFDF] will-change-transform"
        />
      </div>
    </>
  )
}
