import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react'
import { NAV_ITEMS, PROFILE, SOCIAL_LINKS } from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { gsap } from '../lib/gsap'
import { MaskedHeading } from './MaskedHeading'

function formatJakartaTime(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)
}

export function Footer() {
  const footerRef = useRef<HTMLElement | null>(null)
  const wordmarkRef = useRef<HTMLParagraphElement | null>(null)
  const [copied, setCopied] = useState(false)
  const [jakartaTime, setJakartaTime] = useState<string>(() => formatJakartaTime(new Date()))
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    const footer = footerRef.current
    const wordmark = wordmarkRef.current
    if (!footer || !wordmark) return

    if (prefersReducedMotion) {
      gsap.set(wordmark, { yPercent: 0, opacity: 1 })
      return
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordmark,
        { yPercent: 18, opacity: 0.45 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: footer,
            start: 'top bottom',
            end: 'bottom 95%',
            scrub: 0.3,
          },
        },
      )
    }, footer)

    return () => {
      ctx.revert()
    }
  }, [prefersReducedMotion])

  // Jalankan interval jam WIB hanya saat footer mendekati atau terlihat di layar agar tidak re-render tiap detik di atas halaman
  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return

    let intervalId: number | null = null

    const startClock = () => {
      if (intervalId !== null) return
      setJakartaTime(formatJakartaTime(new Date()))
      intervalId = window.setInterval(() => {
        setJakartaTime(formatJakartaTime(new Date()))
      }, 1000)
    }

    const stopClock = () => {
      if (intervalId === null) return
      window.clearInterval(intervalId)
      intervalId = null
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) startClock()
        else stopClock()
      },
      { rootMargin: '120px 0px' },
    )
    observer.observe(footer)

    return () => {
      observer.disconnect()
      stopClock()
    }
  }, [])

  useEffect(() => {
    if (!copied) return
    const timeoutId = window.setTimeout(() => {
      setCopied(false)
    }, 2200)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [copied])

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(PROFILE.email)
      } else {
        const textarea = document.createElement('textarea')
        textarea.value = PROFILE.email
        textarea.setAttribute('readonly', '')
        textarea.style.position = 'fixed'
        textarea.style.opacity = '0'
        document.body.appendChild(textarea)
        textarea.select()
        document.execCommand('copy')
        document.body.removeChild(textarea)
      }
      setCopied(true)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  const footerNavItems = NAV_ITEMS.filter((item) => item.href !== '#kontak')
  const externalSocialLinks = SOCIAL_LINKS.filter((link) => link.external)

  return (
    <footer ref={footerRef} id="kontak" className="relative bg-[#09090B]">
      <div className="mx-auto max-w-[1360px] px-5 pt-24 pb-8 sm:px-8 sm:pt-28 lg:px-12 lg:pt-32">
        {/* Bagian atas: Ajakan kolaborasi + Aksi langsung di kiri, Indeks navigasi & sosial di kanan */}
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri */}
          <div className="lg:col-span-7">
            <MaskedHeading
              as="h2"
              lines={['Butuh Frontend', 'Web Developer?']}
              className="text-[clamp(2.3rem,5.6vw,4.9rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA]"
            />

            <p className="mt-6 max-w-[46ch] text-sm leading-[1.65] text-[#A1A1AA] sm:text-base">
              Terbuka untuk posisi Frontend Web Developer atau proyek aplikasi web React dan
              TypeScript, berbasis di Jakarta.
            </p>

            {/* Aksi kontak langsung tanpa kotak pembungkus */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                aria-label="Salin alamat email mardynansyah@gmail.com"
                className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full px-7 text-sm font-bold transition-all duration-150 active:scale-[0.98] ${
                  copied
                    ? 'border border-[#64DFDF] bg-[#121215] text-[#FAFAFA]'
                    : 'bg-[#FAFAFA] text-[#09090B] hover:bg-[#64DFDF]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#64DFDF]" aria-hidden="true" />
                    <span>Email tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin Email</span>
                  </>
                )}
              </button>

              <a
                href={`mailto:${PROFILE.email}`}
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#27272A] bg-[#09090B]/70 px-7 text-sm font-medium text-[#FAFAFA] transition-all duration-150 hover:border-[#64DFDF]/70 hover:bg-[#121215] active:scale-[0.98]"
              >
                <span>Kirim Email</span>
                <ArrowUpRight
                  className="h-4 w-4 text-[#A1A1AA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#64DFDF]"
                  aria-hidden="true"
                />
              </a>
            </div>

            <p className="mt-4 text-xs text-[#71717A]">{PROFILE.email}</p>

            <span className="sr-only" role="status" aria-live="polite">
              {copied ? 'Alamat email mardynansyah@gmail.com berhasil disalin.' : ''}
            </span>
          </div>

          {/* Kolom Kanan: Indeks Navigasi & Sosial */}
          <div className="grid grid-cols-2 gap-8 border-t border-[#27272A]/60 pt-8 sm:gap-12 lg:col-span-5 lg:border-t-0 lg:pt-2 lg:pl-12">
            <div>
              <p className="text-xs font-medium text-[#71717A]">Navigasi</p>
              <ul className="mt-4 space-y-2.5">
                {footerNavItems.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="inline-flex items-center py-0.5 text-sm text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-[#71717A]">Sosial</p>
              <ul className="mt-4 space-y-3">
                {externalSocialLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex flex-col py-0.5 transition-colors duration-150"
                    >
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-[#FAFAFA] transition-colors group-hover:text-[#64DFDF]">
                        <span>{link.label}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[#71717A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#64DFDF]"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="text-xs text-[#71717A]">{link.handle}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Momen Penutup: Oversized Full-Width Wordmark */}
        <div
          aria-hidden="true"
          className="mt-16 overflow-hidden pt-2 select-none sm:mt-20 lg:mt-24"
        >
          <p
            ref={wordmarkRef}
            className="font-display pb-[0.14em] text-center text-[clamp(2.35rem,12.1vw,10.8rem)] font-bold leading-[0.96] tracking-[-0.045em] whitespace-nowrap text-[#FAFAFA] will-change-transform"
          >
            ardynansyah<span className="text-[#64DFDF]">.</span>
          </p>
        </div>

        {/* Bar bawah tipis: Hak cipta, jam lokal Jakarta & tombol kembali ke atas */}
        <div className="mt-4 flex flex-col gap-4 border-t border-[#27272A]/60 pt-5 text-xs text-[#A1A1AA] sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {PROFILE.copyrightYear} {PROFILE.fullName}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end sm:gap-6">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#64DFDF]" aria-hidden="true" />
              <span>Jakarta, ID</span>
              <span className="text-[#3F3F46]" aria-hidden="true">
                &middot;
              </span>
              <time className="tabular-nums text-[#FAFAFA]" dateTime={jakartaTime}>
                {jakartaTime} WIB
              </time>
            </div>

            <button
              type="button"
              onClick={handleScrollTop}
              className="group inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#A1A1AA] transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              <span>Ke atas</span>
              <ArrowUp
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:text-[#64DFDF]"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
