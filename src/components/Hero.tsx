import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { PROFILE, PROJECTS, type ProjectId } from '../data/portfolio'
import { HandOrbit3D } from './HandOrbit3D'

interface HeroProps {
  readonly onSelectProject: (projectId: ProjectId) => void
}

const SWISS_EASE: readonly [number, number, number, number] = [0.22, 1, 0.36, 1]

export function Hero({ onSelectProject }: HeroProps) {
  return (
    <section
      id="beranda"
      aria-labelledby="hero-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 pt-12 pb-16 sm:px-8 sm:pt-18 sm:pb-22 lg:px-12 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri (7 kolom) */}
          <div className="min-w-0 lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: SWISS_EASE }}
              className="inline-flex max-w-full items-center gap-2 border border-[#27272A]/70 bg-[#121215]/90 px-2.5 py-1.5 sm:px-3"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4D00]" aria-hidden="true" />
              <span className="font-mono-meta text-[9.5px] font-medium tracking-widest text-[#A1A1AA] uppercase sm:text-[11px]">
                {PROFILE.kicker}
              </span>
            </motion.div>

            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.04, ease: SWISS_EASE }}
              className="font-display mt-6 text-[clamp(2.25rem,7.2vw,4.95rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA] lg:text-[clamp(3.35rem,5.1vw,5.1rem)]"
            >
              Antarmuka cepat, rapi, dan fungsional
              <span className="text-[#FF4D00]">.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.08, ease: SWISS_EASE }}
              className="mt-6 max-w-[54ch] text-base leading-[1.65] text-[#A1A1AA] sm:text-lg"
            >
              <span className="font-medium text-[#FAFAFA]">{PROFILE.fullName}</span> — Frontend Web
              Developer yang fokus membangun aplikasi web modern dengan React, TypeScript, dan
              performa tinggi di setiap perangkat.
            </motion.p>

            {/* Dua tombol CTA */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.12, ease: SWISS_EASE }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <a
                href="#karya"
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#FAFAFA] px-6 text-sm font-bold text-[#09090B] transition-all duration-150 hover:bg-[#E4E4E7] active:scale-[0.98]"
              >
                <span>Lihat Karya</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#27272A] bg-[#09090B]/80 px-6 text-sm font-medium text-[#FAFAFA] transition-all duration-150 hover:border-[#FAFAFA]/50 hover:bg-[#121215] active:scale-[0.98]"
              >
                <span>GitHub</span>
                <ArrowUpRight
                  className="h-4 w-4 text-[#A1A1AA] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FAFAFA]"
                  aria-hidden="true"
                />
              </a>
            </motion.div>

            {/* Metadata ringkas bergaya Swiss Editorial */}
            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.36, delay: 0.16, ease: SWISS_EASE }}
              className="mt-10 grid grid-cols-1 gap-4 border-t border-[#27272A]/60 pt-6 sm:grid-cols-3 sm:gap-0"
            >
              <div className="sm:pr-4">
                <dt className="font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
                  SPESIALISASI
                </dt>
                <dd className="mt-1 text-xs font-medium text-[#FAFAFA] sm:text-sm">
                  React &amp; TypeScript
                </dd>
              </div>
              <div className="border-t border-[#27272A]/60 pt-4 sm:border-t-0 sm:border-l sm:px-4 sm:pt-0">
                <dt className="font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
                  KARYA TERKURASI
                </dt>
                <dd className="mt-1 font-mono-meta text-xs font-medium tracking-wider text-[#FAFAFA] uppercase sm:text-sm">
                  0{PROJECTS.length} Proyek Web
                </dd>
              </div>
              <div className="border-t border-[#27272A]/60 pt-4 sm:border-t-0 sm:border-l sm:pl-4 sm:pt-0">
                <dt className="font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
                  BASIS OPERASIONAL
                </dt>
                <dd className="mt-1 text-xs font-medium text-[#FAFAFA] sm:text-sm">
                  Jakarta, ID
                </dd>
              </div>
            </motion.dl>
          </div>

          {/* Kolom Kanan (5 kolom) — 3D Orbit Interaktif di Atas Tangan */}
          <div className="min-w-0 lg:col-span-5">
            <HandOrbit3D projects={PROJECTS} onSelectProject={onSelectProject} />
          </div>
        </div>
      </div>
    </section>
  )
}
