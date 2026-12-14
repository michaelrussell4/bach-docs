import { useEffect, useRef, useState } from 'react'
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  FolderTree,
  Gauge,
  Headphones,
  Home,
  Laugh,
  Library,
  MapPin,
  Menu,
  Moon,
  Sun,
  X,
} from 'lucide-react'
import type { PageId } from '../types'

interface NavbarProps {
  activePage: PageId
  onNavigate: (page: PageId) => void
  darkMode: boolean
  onToggleDark: () => void
  totalWorks: number
  audioCount: number
  scoreCount: number
}

const WORKS_ITEMS: { id: PageId; label: string; desc: string; icon: typeof Library }[] = [
  { id: 'catalog', label: 'BWV Index', desc: 'Complete catalog & performer tags', icon: Library },
  { id: 'timeline', label: 'Timeline (1700–1750)', desc: 'Year-by-year compositional output', icon: Clock },
  { id: 'taxonomies', label: 'Non-BWV Groupings', desc: 'Form, Circle of Fifths, Liturgical, Mood', icon: FolderTree },
  { id: 'difficulty', label: 'Difficulty & Rater', desc: '1–9 Henle grades & personal notes', icon: Gauge },
]

const HISTORY_ITEMS: { id: PageId; label: string; desc: string; icon: typeof BookOpen }[] = [
  { id: 'biography', label: 'Biography & Gallery', desc: '8 life chapters, family tree & portraits', icon: BookOpen },
  { id: 'map', label: 'Interactive Germany Map', desc: '14 cities & 400 km Lübeck pilgrimage', icon: MapPin },
  { id: 'archive', label: 'Letters & B-A-C-H Lab', desc: 'Primary letters & harpsichord synth', icon: Compass },
  { id: 'fun', label: 'Jokes, Quiz & Personality', desc: 'Puns, ear challenge & Bach test', icon: Laugh },
]

export function Navbar({
  activePage,
  onNavigate,
  darkMode,
  onToggleDark,
  totalWorks,
  audioCount,
  scoreCount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<'works' | 'history' | null>(null)
  const navRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const handleSelect = (id: PageId) => {
    onNavigate(id)
    setOpenMenu(null)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const worksActive = WORKS_ITEMS.some((i) => i.id === activePage)
  const historyActive = HISTORY_ITEMS.some((i) => i.id === activePage)

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 92%, transparent)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="group flex items-center gap-3 text-left shrink-0"
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-display text-lg font-bold tracking-tight transition-transform group-hover:scale-105"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
          >
            JSB
          </div>
          <div className="hidden sm:block">
            <div className="font-display text-lg font-bold leading-tight">
              Johann Sebastian Bach
            </div>
            <div className="text-[11px] font-medium tracking-wide uppercase" style={{ color: 'var(--text-muted)' }}>
              {totalWorks.toLocaleString()} Works • {audioCount} MP3s • {scoreCount} PDFs
            </div>
          </div>
        </button>

        {/* Uncluttered 5-Item Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleSelect('overview')}
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all"
            style={{
              backgroundColor: activePage === 'overview' ? 'var(--accent-soft)' : 'transparent',
              color: activePage === 'overview' ? 'var(--accent)' : 'var(--text-secondary)',
              border: activePage === 'overview' ? '1px solid var(--accent)' : '1px solid transparent',
            }}
          >
            <Home className="h-3.5 w-3.5" />
            Overview
          </button>

          <button
            type="button"
            onClick={() => handleSelect('listen')}
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all"
            style={{
              backgroundColor: activePage === 'listen' ? 'var(--accent)' : 'var(--accent-soft)',
              color: activePage === 'listen' ? '#ffffff' : 'var(--accent)',
              border: '1px solid var(--accent)',
            }}
          >
            <Headphones className="h-3.5 w-3.5" />
            Listen &amp; Mixer
          </button>

          {/* Works Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'works' ? null : 'works'))}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all"
              style={{
                backgroundColor: worksActive ? 'var(--accent-soft)' : 'transparent',
                color: worksActive ? 'var(--accent)' : 'var(--text-secondary)',
                border: worksActive ? '1px solid var(--accent)' : '1px solid transparent',
              }}
            >
              <Library className="h-3.5 w-3.5" />
              Works
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'works' ? 'rotate-180' : ''}`} />
            </button>

            {openMenu === 'works' && (
              <div
                className="parchment-card absolute left-0 mt-2 w-72 rounded-2xl p-2 shadow-2xl"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {WORKS_ITEMS.map(({ id, label, desc, icon: Icon }) => {
                  const isAct = activePage === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelect(id)}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                      style={{
                        backgroundColor: isAct ? 'var(--accent-soft)' : 'transparent',
                      }}
                    >
                      <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                      <div>
                        <div className="text-xs font-bold" style={{ color: isAct ? 'var(--accent)' : 'var(--text-primary)' }}>
                          {label}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {desc}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* History & Map Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'history' ? null : 'history'))}
              className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all"
              style={{
                backgroundColor: historyActive ? 'var(--accent-soft)' : 'transparent',
                color: historyActive ? 'var(--accent)' : 'var(--text-secondary)',
                border: historyActive ? '1px solid var(--accent)' : '1px solid transparent',
              }}
            >
              <BookOpen className="h-3.5 w-3.5" />
              History &amp; Fun
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${openMenu === 'history' ? 'rotate-180' : ''}`} />
            </button>

            {openMenu === 'history' && (
              <div
                className="parchment-card absolute left-0 mt-2 w-72 rounded-2xl p-2 shadow-2xl"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {HISTORY_ITEMS.map(({ id, label, desc, icon: Icon }) => {
                  const isAct = activePage === id
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelect(id)}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                      style={{
                        backgroundColor: isAct ? 'var(--accent-soft)' : 'transparent',
                      }}
                    >
                      <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                      <div>
                        <div className="text-xs font-bold" style={{ color: isAct ? 'var(--accent)' : 'var(--text-primary)' }}>
                          {label}
                        </div>
                        <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {desc}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSelect('analytics')}
            className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all"
            style={{
              backgroundColor: activePage === 'analytics' ? 'var(--accent-soft)' : 'transparent',
              color: activePage === 'analytics' ? 'var(--accent)' : 'var(--text-secondary)',
              border: activePage === 'analytics' ? '1px solid var(--accent)' : '1px solid transparent',
            }}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Charts
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden lg:inline">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex md:hidden items-center justify-center rounded-xl border p-2"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
            }}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Grouped Mobile Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden border-t px-4 py-4 space-y-4"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleSelect('overview')}
              className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                borderColor: activePage === 'overview' ? 'var(--accent)' : 'var(--border)',
                backgroundColor: activePage === 'overview' ? 'var(--accent-soft)' : 'var(--bg-canvas)',
              }}
            >
              <Home className="h-4 w-4" style={{ color: 'var(--accent)' }} /> Overview
            </button>
            <button
              type="button"
              onClick={() => handleSelect('listen')}
              className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                borderColor: 'var(--accent)',
                backgroundColor: activePage === 'listen' ? 'var(--accent)' : 'var(--accent-soft)',
                color: activePage === 'listen' ? '#ffffff' : 'var(--accent)',
              }}
            >
              <Headphones className="h-4 w-4" /> Listen &amp; Mixer
            </button>
          </div>

          <div>
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Works &amp; Scores
            </div>
            <div className="grid grid-cols-2 gap-2">
              {WORKS_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-left"
                  style={{
                    borderColor: activePage === id ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: activePage === id ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                  }}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span className="truncate">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              History, Map &amp; Analytics
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[...HISTORY_ITEMS, { id: 'analytics' as PageId, label: 'Charts & Analytics', desc: '', icon: BarChart3 }].map(
                ({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelect(id)}
                    className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold text-left"
                    style={{
                      borderColor: activePage === id ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: activePage === id ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                    <span className="truncate">{label}</span>
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
