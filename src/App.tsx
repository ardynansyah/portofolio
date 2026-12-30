import { useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { About } from './components/About'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { ParticleCanvas } from './components/ParticleCanvas'
import { SelectedWork } from './components/SelectedWork'
import { TechStack } from './components/TechStack'
import type { ProjectId } from './data/portfolio'

export function App() {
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
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:border-[#FF4D00] focus:bg-[#09090B] focus:px-4 focus:py-2 focus:font-mono-meta focus:text-xs focus:text-[#FAFAFA]"
        >
          Lewati ke konten utama
        </a>

        {/* Background partikel HTML5 Canvas interaktif */}
        <ParticleCanvas />

        {/* Lapisan konten utama */}
        <div className="relative z-10 flex min-h-dvh flex-col">
          <Navbar />

          <main id="konten-utama" className="flex-1">
            <Hero onSelectProject={handleSelectProject} />
            <SelectedWork highlightedProjectId={highlightedProjectId} />
            <TechStack />
            <About />
          </main>

          <Footer />
        </div>
      </div>
    </MotionConfig>
  )
}

export default App
