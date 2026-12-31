import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { AboutManifesto } from './components/AboutManifesto'
import { AwardsTurntable } from './components/AwardsTurntable'
import { Footer } from './components/Footer'
import { HeroWorkShowcase } from './components/HeroWorkShowcase'
import { Navbar } from './components/Navbar'
import { ParticleCanvas } from './components/ParticleCanvas'
import { ProcessMetrics } from './components/ProcessMetrics'
import { TechStackSticky } from './components/TechStackSticky'
import type { ProjectId } from './data/portfolio'
import { useSmoothScroll } from './hooks/useSmoothScroll'

export function App() {
  useSmoothScroll()

  const [highlightedProjectId, setHighlightedProjectId] = useState<ProjectId | null>(null)
  const highlightTimerRef = useRef<number | null>(null)

  const handleSelectProject = useCallback((projectId: ProjectId) => {
    setHighlightedProjectId(projectId)

    const target = document.getElementById(`project-${projectId}`)
    if (target) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      })
    }

    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current)
    }

    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedProjectId(null)
      highlightTimerRef.current = null
    }, 2800)
  }, [])

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current)
      }
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh bg-[#09090B] text-[#FAFAFA]">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:border focus:border-[#64DFDF] focus:bg-[#09090B] focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-[#FAFAFA]"
        >
          Lewati ke konten utama
        </a>

        {/* Background HTML5 Canvas: Chaos Particles -> Ordered Dot Matrix (CLARITY 000% -> 100%) */}
        <ParticleCanvas />

        {/* Lapisan konten utama */}
        <div className="relative z-10 flex min-h-dvh flex-col">
          <Navbar />

          <main id="konten-utama" className="flex-1">
            <HeroWorkShowcase
              highlightedProjectId={highlightedProjectId}
              onSelectProject={handleSelectProject}
            />
            <TechStackSticky />
            <ProcessMetrics />
            <AwardsTurntable />
            <AboutManifesto />
          </main>

          <Footer />
        </div>
      </div>
    </MotionConfig>
  )
}

export default App
