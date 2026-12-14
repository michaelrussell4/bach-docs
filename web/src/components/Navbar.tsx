import { useState } from 'react'
import {
  BarChart3,
  BookOpen,
  Clock,
  Compass,
  FolderTree,
  Gauge,
  Headphones,
  Home,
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
}

const NAV_ITEMS: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'listen', label: 'Listen & Mixer', icon: Headphones },
  { id: 'catalog', label: 'BWV Index', icon: Library },
  { id: 'timeline', label: 'Timeline', icon: Clock },
  { id: 'taxonomies', label: 'Groupings', icon: FolderTree },
  { id: 'difficulty', label: 'Difficulty', icon: Gauge },
  { id: 'biography', label: 'Life & Art', icon: BookOpen },
  { id: 'map', label: 'Germany Map', icon: MapPin },
  { id: 'archive', label: 'Letters & Lab', icon: Compass },
  { id: 'analytics', label: 'Charts', icon: BarChart3 },
]

export function Navbar({
  activePage,
  onNavigate,
  darkMode,
  onToggleDark,
  totalWorks,
  audioCount,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSelect = (id: PageId) => {
    onNavigate(id)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 90%, transparent)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="group flex items-center gap-3 text-left"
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
              {totalWorks.toLocaleString()} BWV Works • {audioCount} Local MP3s
            </div>
          </div>
        </button>

        {/* Desktop navigation */}
        <nav className="hidden xl:flex items-center gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  border: active ? '1px solid var(--accent)' : '1px solid transparent',
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? 'Switch to Parchment Light theme' : 'Switch to Concert Hall Dark theme'}
            className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{darkMode ? 'Parchment' : 'Concert Hall'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex xl:hidden items-center justify-center rounded-lg border p-2"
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

      {/* Tablet / Mobile compact strip + drawer */}
      {mobileOpen && (
        <div
          className="xl:hidden border-t px-4 py-3"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    color: active ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </header>
  )
}
