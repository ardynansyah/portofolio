import { ENGINEERING_PRINCIPLES, PROFILE } from '../data/portfolio'

export function About() {
  return (
    <section
      id="tentang"
      aria-labelledby="about-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri: Profil ringkas Frontend Web Developer */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase">
                03 // TENTANG
              </p>
              <h2
                id="about-heading"
                className="font-display mt-3 text-[clamp(1.85rem,4vw,3.15rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
              >
                Disiplin kode untuk antarmuka yang tahan lama
                <span className="text-[#FF4D00]">.</span>
              </h2>
              <p className="mt-6 text-sm leading-[1.7] text-[#A1A1AA] sm:text-base">
                Saya <span className="font-medium text-[#FAFAFA]">{PROFILE.fullName}</span>,
                seorang <span className="font-medium text-[#FAFAFA]">{PROFILE.role}</span> berbasis
                di {PROFILE.location}. Saya membangun aplikasi web dari fondasi struktur komponen,
                kontrak TypeScript yang ketat, hingga optimasi rendering di browser.
              </p>
              <p className="mt-4 text-sm leading-[1.7] text-[#A1A1AA] sm:text-base">
                Bagi saya, antarmuka yang baik bukan sekadar rapi di permukaan—melainkan cepat
                dimuat, responsif di seluruh perangkat, mudah dirawat, dan andal saat dipakai untuk
                kebutuhan operasional sehari-hari.
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-4 border-t border-[#27272A]/60 pt-6">
              <div>
                <dt className="font-mono-meta text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                  PERAN
                </dt>
                <dd className="mt-1 text-sm font-medium text-[#FAFAFA]">{PROFILE.role}</dd>
              </div>
              <div>
                <dt className="font-mono-meta text-[10px] tracking-[0.12em] text-[#71717A] uppercase">
                  DOMISILI
                </dt>
                <dd className="mt-1 text-sm font-medium text-[#FAFAFA]">{PROFILE.location}</dd>
              </div>
            </dl>
          </div>

          {/* Kolom Kanan: Prinsip Engineering */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-[#27272A]/60 border border-[#27272A]/60 bg-[#121215]/75">
              {ENGINEERING_PRINCIPLES.map((principle) => (
                <div
                  key={principle.code}
                  className="grid grid-cols-1 gap-4 p-6 transition-colors duration-200 hover:bg-[#16161A] sm:grid-cols-12 sm:p-8"
                >
                  <div className="sm:col-span-3">
                    <span className="font-mono-meta text-xs tracking-widest text-[#FF4D00] uppercase">
                      {principle.code}
                    </span>
                  </div>
                  <div className="sm:col-span-9">
                    <h3 className="font-display text-lg font-semibold leading-[1] tracking-[-0.03em] text-[#FAFAFA] sm:text-xl">
                      {principle.title}
                    </h3>
                    <p className="mt-2 text-sm leading-[1.65] text-[#A1A1AA]">
                      {principle.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
