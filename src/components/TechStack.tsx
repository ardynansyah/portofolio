import { TECH_STACK_CATEGORIES } from '../data/portfolio'

export function TechStack() {
  return (
    <section
      id="tech-stack"
      aria-labelledby="tech-stack-heading"
      className="relative border-b border-[#27272A]/60"
    >
      <div className="mx-auto max-w-[1360px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        {/* Header section */}
        <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-meta text-[11px] tracking-widest text-[#A1A1AA] uppercase">
              02 // TECH STACK &amp; FOKUS TEKNIS
            </p>
            <h2
              id="tech-stack-heading"
              className="font-display mt-3 text-[clamp(1.85rem,4.2vw,3.35rem)] font-semibold leading-[0.95] tracking-[-0.03em] text-[#FAFAFA]"
            >
              Perangkat kerja yang teruji di produksi
              <span className="text-[#FF4D00]">.</span>
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-right">
            <p className="max-w-[44ch] text-sm leading-relaxed text-[#A1A1AA] sm:text-base lg:ml-auto">
              Tumpukan teknologi yang ringkas dan fokus—dipilih untuk stabilitas tipe, kecepatan
              build, dan keandalan antarmuka jangka panjang.
            </p>
          </div>
        </div>

        {/* Grid 3 kolom bergaris tipis bergaya Swiss */}
        <div className="grid grid-cols-1 divide-y divide-[#27272A]/60 border border-[#27272A]/60 bg-[#121215]/75 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {TECH_STACK_CATEGORIES.map((category) => (
            <div
              key={category.index}
              className="group flex flex-col justify-between p-6 transition-colors duration-200 hover:bg-[#16161A] sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#27272A]/60 pb-4">
                  <span className="font-mono-meta text-xs tracking-widest text-[#71717A] uppercase transition-colors group-hover:text-[#FF4D00]">
                    /{category.index}
                  </span>
                  <span className="font-mono-meta text-[10px] tracking-widest text-[#71717A] uppercase">
                    0{category.items.length} ITEM
                  </span>
                </div>

                <h3 className="font-display mt-5 text-2xl font-semibold leading-[0.98] tracking-[-0.03em] text-[#FAFAFA]">
                  {category.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                  {category.description}
                </p>

                <ul className="mt-7 divide-y divide-[#27272A]/60 border-t border-[#27272A]/60">
                  {category.items.map((item) => (
                    <li key={item.name} className="py-3.5 first:pt-4 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#FAFAFA]">{item.name}</span>
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#27272A] transition-colors group-hover:bg-[#FF4D00]/80"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
