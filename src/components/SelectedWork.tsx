import { ArrowUpRight } from 'lucide-react'
import { PROJECTS, type ProjectId } from '../data/portfolio'
import { ProjectPreviewMockup } from './ProjectPreviewMockup'

interface SelectedWorkProps {
  readonly highlightedProjectId: ProjectId | null
}

export function SelectedWork({ highlightedProjectId }: SelectedWorkProps) {
  return (
    <section
      id="karya"
      aria-labelledby="selected-work-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        {/* Header section bergaya Swiss Editorial */}
        <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase">
              01 // KARYA PILIHAN
            </p>
            <h2
              id="selected-work-heading"
              className="font-display mt-3 text-[clamp(1.85rem,4.2vw,3.35rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
            >
              Proyek yang dibangun untuk dipakai nyata
              <span className="text-[#FF4D00]">.</span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="max-w-[44ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-base lg:ml-auto">
              Lima aplikasi web dengan fokus pada kejelasan arsitektur, kecepatan muat, dan
              pemanfaatan langsung kapabilitas browser modern.
            </p>
          </div>
        </div>

        {/* Daftar editorial dengan grid garis tipis */}
        <div className="border-t border-x border-[#27272A]/60 bg-[#09090B]/70">
          {PROJECTS.map((project) => {
            const isHighlighted = highlightedProjectId === project.id
            const primaryLink = project.liveUrl ?? project.repoUrl
            const primaryLinkLabel = project.liveUrl
              ? `Kunjungi ${project.domainLabel}`
              : 'Lihat di GitHub'

            return (
              <article
                key={project.id}
                id={`project-${project.id}`}
                className={`group relative grid grid-cols-1 border-b border-[#27272A]/60 transition-colors duration-200 lg:grid-cols-12 ${
                  isHighlighted
                    ? 'bg-[#121215] ring-1 ring-inset ring-[#FF4D00]/70'
                    : 'hover:bg-[#121215]/75'
                }`}
              >
                {/* Kolom indeks numerik */}
                <div className="flex items-center justify-between border-b border-[#27272A]/50 px-5 py-4 lg:col-span-1 lg:flex-col lg:items-start lg:justify-between lg:border-r lg:border-b-0 lg:px-5 lg:py-8">
                  <span
                    className={`font-mono-meta text-sm font-medium tracking-widest uppercase transition-colors ${
                      isHighlighted
                        ? 'text-[#FF4D00]'
                        : 'text-[#71717A] group-hover:text-[#FF4D00]'
                    }`}
                  >
                    {project.number}
                  </span>
                  <span className="font-mono-meta text-[11px] tracking-widest text-[#71717A] uppercase lg:mt-auto">
                    {project.year}
                  </span>
                </div>

                {/* Kolom informasi proyek */}
                <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-6 lg:border-r lg:border-[#27272A]/60 lg:p-8">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase">
                      <span>{project.category}</span>
                      <span className="text-[#3F3F46]" aria-hidden="true">
                        /
                      </span>
                      <span className="text-[#71717A]">{project.domainLabel}</span>
                    </div>

                    <h3 className="font-display mt-3 text-2xl font-semibold leading-[0.98] tracking-[-0.03em] text-[#FAFAFA] sm:text-3xl">
                      {project.title}
                    </h3>

                    <p className="mt-3.5 text-sm leading-[1.65] text-[#E4E4E7] sm:text-base">
                      {project.summary}
                    </p>

                    <p className="mt-2.5 text-sm leading-[1.6] text-[#A1A1AA]">
                      {project.engineeringNote}
                    </p>
                  </div>

                  <div className="mt-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                    <ul
                      aria-label={`Teknologi yang digunakan pada ${project.title}`}
                      className="flex flex-wrap gap-2"
                    >
                      {project.stack.map((tech) => (
                        <li
                          key={tech}
                          className="border border-[#27272A]/80 bg-[#121215] px-2.5 py-1 font-mono-meta text-[11px] text-[#A1A1AA] transition-colors group-hover:border-[#3F3F46] group-hover:text-[#FAFAFA]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>

                    {primaryLink && (
                      <a
                        href={primaryLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 font-mono-meta text-xs font-medium text-[#FAFAFA] transition-colors hover:text-[#FF4D00]"
                      >
                        <span>{primaryLinkLabel}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    )}
                  </div>
                </div>

                {/* Kolom preview visual (siap diganti screenshot asli via screenshotUrl di src/data/portfolio.ts) */}
                <div className="p-5 pt-0 sm:p-7 sm:pt-0 lg:col-span-5 lg:p-6">
                  <div className="aspect-[16/10] w-full overflow-hidden border border-[#27272A]/80 bg-[#121215] transition-colors duration-200 group-hover:border-[#3F3F46]">
                    <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.02]">
                      <ProjectPreviewMockup project={project} variant="editorial" />
                    </div>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
