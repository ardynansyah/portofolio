import { useCallback, useEffect, useRef, useState } from 'react'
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
  const [activeHref, setActiveHref] = useState<string | null>(null)

  const headerRef = useRef<HTMLElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const progressWrapRef = useRef<HTMLDivElement | null>(null)
  const progressBarRef = useRef<HTMLDivElement | null>(null)

  const navContainerRef = useRef<HTMLElement | null>(null)
  const navLinkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const indicatorRef = useRef<HTMLSpanElement | null>(null)

  const lastScrollYRef = useRef<number>(0)
  const accumulatedDeltaRef = useRef<number>(0)
  const isHiddenRef = useRef<boolean>(false)
  const mobileMenuOpenRef = useRef<boolean>(false)
  const activeHrefRef = useRef<string | null>(null)

  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    mobileMenuOpenRef.current = mobileMenuOpen
    if (mobileMenuOpen) {
      accumulatedDeltaRef.current = 0
      isHiddenRef.current = false
    }
  }, [mobileMenuOpen])

  const syncIndicator = useCallback(
    (targetHref: string | null, immediate = false) => {
      const indicator = indicatorRef.current
      const nav = navContainerRef.current
      if (!indicator || !nav) return

      if (!targetHref) {
        gsap.to(indicator, {
          opacity: 0,
          duration: immediate || prefersReducedMotion ? 0 : 0.22,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        return
      }

      const linkEl = navLinkRefs.current[targetHref]
      if (!linkEl) return

      const navRect = nav.getBoundingClientRect()
      const linkRect = linkEl.getBoundingClientRect()
      const textWidth = Math.max(18, linkRect.width - 24)
      const targetX = linkRect.left - navRect.left + (linkRect.width - textWidth) * 0.5

      if (immediate || prefersReducedMotion) {
        gsap.set(indicator, { x: targetX, width: textWidth, opacity: 1 })
        return
      }

      gsap.to(indicator, {
        x: targetX,
        width: textWidth,
        opacity: 1,
        duration: 0.36,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    },
    [prefersReducedMotion],
  )

  // Geser garis indikator #64DFDF saat section aktif berganti
  useEffect(() => {
    activeHrefRef.current = activeHref
    syncIndicator(activeHref, false)
  }, [activeHref, syncIndicator])

  // Jaga presisi posisi indikator saat lebar layar berubah
  useEffect(() => {
    const nav = navContainerRef.current
    if (!nav) return

    const resizeObserver = new ResizeObserver(() => {
      syncIndicator(activeHrefRef.current, true)
    })
    resizeObserver.observe(nav)

    return () => {
      resizeObserver.disconnect()
    }
  }, [syncIndicator])

  // Progress bar scroll global + deteksi arah scroll + pelacakan section aktif via GSAP ScrollTrigger
  useEffect(() => {
    const progressBar = progressBarRef.current
    if (!progressBar) return

    gsap.set(progressBar, { scaleX: 0, transformOrigin: 'left center' })

    const setSectionActive = (href: string | null) => {
      if (activeHrefRef.current === href) return
      activeHrefRef.current = href
      setActiveHref(href)
    }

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

      // Reset indikator saat kembali ke Hero (#beranda)
      const heroEl = document.getElementById('beranda')
      if (heroEl) {
        ScrollTrigger.create({
          trigger: heroEl,
          start: 'top top',
          end: 'bottom 45%',
          onEnter: () => setSectionActive(null),
          onEnterBack: () => setSectionActive(null),
        })
      }

      // Lacak tiap section navigasi tanpa scroll listener terpisah
      NAV_ITEMS.forEach((item) => {
        const targetId = item.href.replace(/^#/, '')
        const sectionEl = document.getElementById(targetId)
        if (!sectionEl) return

        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setSectionActive(item.href),
          onEnterBack: () => setSectionActive(item.href),
        })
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
        className={`sticky top-0 z-40 border-b border-[#27272A]/70 bg-[#09090B]/92 backdrop-blur-sm will-change-[transform,opacity] ${
          hiddenState ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        <div
          ref={innerRef}
          className="mx-auto flex h-16 max-w-[1360px] items-stretch justify-between px-5 sm:px-8 lg:px-12"
        >
          {/* Sel Kiri: Wordmark tipografis dengan sekat vertikal Swiss grid */}
          <div className="flex items-center md:border-r md:border-[#27272A]/65 md:pr-8 lg:pr-10">
            <a
              href="#beranda"
              onClick={() => setActiveHref(null)}
              className="font-display text-xl font-bold tracking-[-0.03em] text-[#FAFAFA] transition-opacity duration-150 hover:opacity-85"
              aria-label="Kembali ke atas, ardynansyah."
            >
              ardynansyah<span className="text-[#64DFDF]">.</span>
            </a>
          </div>

          {/* Sel Tengah: Navigasi desktop + indikator garis #64DFDF bergeser otomatis + text roll halus */}
          <nav
            ref={navContainerRef}
            aria-label="Navigasi utama"
            className="relative hidden flex-1 items-stretch justify-center gap-1 px-4 md:flex lg:gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeHref === item.href
              return (
                <a
                  key={item.href}
                  ref={(el) => {
                    navLinkRefs.current[item.href] = el
                  }}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  className="group relative inline-flex items-center px-3 text-sm font-medium transition-colors duration-150 lg:px-3.5"
                >
                  <span className="relative block h-[1.35em] overflow-hidden leading-[1.35em]">
                    <span
                      className={`block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:-translate-y-full ${
                        isActive ? 'text-[#FAFAFA]' : 'text-[#A1A1AA]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="block text-[#FAFAFA] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:-translate-y-full"
                    >
                      {item.label}
                    </span>
                  </span>
                </a>
              )
            })}

            {/* Garis indikator aktif #64DFDF yang meluncur mulus mengikuti section aktif */}
            <span
              ref={indicatorRef}
              aria-hidden="true"
              style={{ opacity: 0, width: 0 }}
              className="pointer-events-none absolute bottom-[12px] left-0 h-[2px] rounded-full bg-[#64DFDF] will-change-transform"
            />
          </nav>

          {/* Sel Kanan: Sekat vertikal Swiss grid + CTA Hubungi */}
          <div className="hidden items-center md:flex md:border-l md:border-[#27272A]/65 md:pl-8 lg:pl-10">
            <a
              href="#kontak"
              className="group inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#FAFAFA] px-4.5 py-1.5 text-sm font-bold text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-[#64DFDF] active:scale-[0.98]"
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
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#27272A]/80 bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#52525B]"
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
              {NAV_ITEMS.map((item) => {
                const isActive = activeHref === item.href
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={handleMobileLinkClick}
                    aria-current={isActive ? 'location' : undefined}
                    className="flex min-h-[48px] items-center justify-between px-4 text-sm font-medium text-[#FAFAFA] transition-colors hover:bg-[#18181C]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full transition-colors ${
                          isActive ? 'bg-[#64DFDF]' : 'bg-[#3F3F46]'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                  </a>
                )
              })}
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
