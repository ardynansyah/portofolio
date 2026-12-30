import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { PROFILE, SOCIAL_LINKS } from '../data/portfolio'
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
  const [copied, setCopied] = useState(false)
  const [jakartaTime, setJakartaTime] = useState<string>(() => formatJakartaTime(new Date()))

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setJakartaTime(formatJakartaTime(new Date()))
    }, 1000)

    return () => {
      window.clearInterval(intervalId)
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

  return (
    <footer id="kontak" className="relative bg-[#09090B]/88">
      <div className="mx-auto max-w-[1360px] px-5 pt-24 pb-10 sm:px-8 sm:pt-28 lg:px-12 lg:pt-32">
        {/* Bagian utama ajakan kolaborasi */}
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono-meta text-[11px] tracking-widest text-[#64DFDF] uppercase">
              05 // SIAP BERKOLABORASI
            </p>
            <MaskedHeading
              as="h2"
              lines={['Mari bangun sesuatu', 'yang tajam']}
              accentDot
              className="mt-4 text-[clamp(2.3rem,5.8vw,5.1rem)] font-bold leading-[0.94] tracking-[-0.03em] text-[#FAFAFA]"
            />
            <p className="mt-6 max-w-[52ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
              Terbuka untuk posisi Frontend Web Developer, kolaborasi produk digital, maupun
              pengembangan aplikasi web yang mengutamakan kecepatan dan kerapian kode.
            </p>
          </div>

          {/* Tombol Salin Email sekali klik */}
          <div className="lg:col-span-4 lg:flex lg:flex-col lg:items-end">
            <div className="w-full rounded-xl border border-[#27272A]/80 bg-[#121215] p-5 lg:max-w-[360px]">
              <span className="block font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
                EMAIL LANGSUNG
              </span>
              <p className="mt-1.5 break-all font-mono-meta text-sm text-[#FAFAFA]">
                {PROFILE.email}
              </p>

              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                aria-label="Salin alamat email mardynansyah@gmail.com"
                className={`mt-4 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-all duration-150 active:scale-[0.98] ${
                  copied
                    ? 'border border-[#64DFDF] bg-[#18181C] text-[#FAFAFA]'
                    : 'bg-[#FAFAFA] text-[#09090B] hover:bg-[#64DFDF]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#64DFDF]" aria-hidden="true" />
                    <span>Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Salin Email</span>
                  </>
                )}
              </button>

              <span className="sr-only" role="status" aria-live="polite">
                {copied ? 'Alamat email mardynansyah@gmail.com berhasil disalin.' : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Tautan langsung (GitHub, Instagram, Email) */}
        <div className="mt-14 grid grid-cols-1 divide-y divide-[#27272A]/60 overflow-hidden rounded-xl border border-[#27272A]/60 bg-[#121215]/75 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="group flex min-h-[84px] items-center justify-between px-5 py-5 transition-colors duration-150 hover:bg-[#18181C] sm:px-6"
            >
              <div>
                <span className="block font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
                  {link.label}
                </span>
                <span className="mt-1 block text-sm font-medium text-[#FAFAFA]">
                  {link.handle}
                </span>
              </div>
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#64DFDF]"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>

        {/* Bottom bar: Wordmark, hak cipta & jam lokal Jakarta */}
        <div className="mt-12 flex flex-col gap-3 border-t border-[#27272A]/60 pt-6 font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-sm font-bold tracking-[-0.03em] text-[#FAFAFA] normal-case">
              ardynansyah<span className="text-[#64DFDF]">.</span>
            </span>
            <span className="text-[#3F3F46]" aria-hidden="true">
              /
            </span>
            <p>
              &copy; {PROFILE.copyrightYear} {PROFILE.fullName}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[#A1A1AA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#64DFDF]" aria-hidden="true" />
            <span>JAKARTA, ID</span>
            <span className="text-[#3F3F46]" aria-hidden="true">
              //
            </span>
            <time className="tabular-nums text-[#FAFAFA]" dateTime={jakartaTime}>
              {jakartaTime} WIB
            </time>
          </div>
        </div>
      </div>
    </footer>
  )
}
