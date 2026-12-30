import { useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { NAV_ITEMS, PROFILE } from '../data/portfolio'

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleMobileLinkClick = () => {
    setMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#27272A]/60 bg-[#09090B]/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Kiri: Logo wordmark tipografis minimalis tanpa ikon */}
        <a
          href="#beranda"
          className="font-display text-xl font-bold tracking-[-0.03em] text-[#FAFAFA] transition-opacity hover:opacity-85"
          aria-label="Kembali ke atas — ardynansyah."
        >
          ardynansyah<span className="text-[#FF4D00]">.</span>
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

        {/* Kanan: Badge status ketersediaan monospace + CTA putih solid pill */}
        <div className="hidden items-center gap-4 md:flex">
          <div
            className="inline-flex items-center gap-2 border border-[#27272A]/80 bg-[#121215] px-3 py-1.5 font-mono-meta text-[11px] tracking-widest text-[#FAFAFA] uppercase"
            aria-label="Status ketersediaan kerja: Tersedia"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D00]" aria-hidden="true" />
            <span>{PROFILE.availabilityLabel}</span>
          </div>

          <a
            href="#kontak"
            className="group inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#FAFAFA] px-4 py-1.5 text-sm font-bold text-[#09090B] transition-all duration-150 hover:bg-[#E4E4E7] active:scale-[0.98]"
          >
            <span>Hubungi</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        {/* Tombol menu mobile */}
        <div className="flex items-center gap-3 md:hidden">
          <span className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] tracking-widest text-[#A1A1AA] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D00]" aria-hidden="true" />
            {PROFILE.availabilityLabel}
          </span>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#27272A]/80 bg-[#121215] text-[#FAFAFA] transition-colors hover:border-[#52525B]"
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
          <div className="flex flex-col divide-y divide-[#27272A]/60 border border-[#27272A]/60 bg-[#121215]">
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
            className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#FAFAFA] px-5 text-sm font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7]"
          >
            <span>Hubungi</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </nav>
      )}
    </header>
  )
}
