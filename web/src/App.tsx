import { useEffect, useMemo, useState } from 'react'
import { AudioPlayerBar } from './components/AudioPlayerBar'
import { Navbar } from './components/Navbar'
import { WorkDetailModal } from './components/WorkDetailModal'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { ArchivePage } from './pages/ArchivePage'
import { BiographyPage } from './pages/BiographyPage'
import { CatalogPage } from './pages/CatalogPage'
import { DifficultyPage } from './pages/DifficultyPage'
import { ListeningRoomPage } from './pages/ListeningRoomPage'
import { MapPage } from './pages/MapPage'
import { OverviewPage } from './pages/OverviewPage'
import { TaxonomiesPage } from './pages/TaxonomiesPage'
import { TimelinePage } from './pages/TimelinePage'
import type {
  ActiveTrack,
  BwvWork,
  CatalogMeta,
  GalleryItem,
  PageId,
  UserRating,
} from './types'

const RATINGS_STORAGE_KEY = 'bach_docs_user_ratings_v1'
const THEME_STORAGE_KEY = 'bach_docs_dark_mode_v1'

export function App() {
  const [activePage, setActivePage] = useState<PageId>('overview')
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  const [works, setWorks] = useState<BwvWork[]>([])
  const [meta, setMeta] = useState<CatalogMeta | null>(null)
  const [gallery, setGallery] = useState<GalleryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [selectedWork, setSelectedWork] = useState<BwvWork | null>(null)
  const [activeTrack, setActiveTrack] = useState<ActiveTrack | null>(null)
  const [customPlaylist, setCustomPlaylist] = useState<ActiveTrack[] | null>(null)
  const [playlistLabel, setPlaylistLabel] = useState<string>('All Hosted Bach (BWV Order)')

  const [userRatings, setUserRatings] = useState<Record<string, UserRating>>(() => {
    try {
      const raw = localStorage.getItem(RATINGS_STORAGE_KEY)
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, String(darkMode))
    } catch {
      // ignore
    }
  }, [darkMode])

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash.replace('#', '') as PageId
      const valid: PageId[] = [
        'overview',
        'listen',
        'catalog',
        'timeline',
        'taxonomies',
        'difficulty',
        'biography',
        'map',
        'archive',
        'analytics',
      ]
      if (valid.includes(h)) setActivePage(h)
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  const navigate = (page: PageId) => {
    setActivePage(page)
    window.history.replaceState(null, '', `#${page}`)
  }

  useEffect(() => {
    let cancelled = false
    async function loadAll() {
      try {
        const [catRes, metaRes, galRes] = await Promise.all([
          fetch('./data/bwv_catalog.json'),
          fetch('./data/catalog_meta.json'),
          fetch('./data/gallery.json'),
        ])
        if (!catRes.ok) throw new Error(`Failed to load BWV catalog (${catRes.status})`)
        const catData: BwvWork[] = await catRes.json()
        const metaData: CatalogMeta | null = metaRes.ok ? await metaRes.json() : null
        const galData: GalleryItem[] = galRes.ok ? await galRes.json() : []
        if (!cancelled) {
          setWorks(catData)
          setMeta(metaData)
          setGallery(galData)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load Bach archive data')
          setLoading(false)
        }
      }
    }
    loadAll()
    return () => {
      cancelled = true
    }
  }, [])

  const audioTracks = useMemo<ActiveTrack[]>(() => {
    const out: ActiveTrack[] = []
    for (const w of works) {
      for (const t of w.localAudio || []) {
        out.push({ work: w, track: t })
      }
    }
    return out
  }, [works])

  const activePlaylist = customPlaylist && customPlaylist.length > 0 ? customPlaylist : audioTracks

  const handlePlaySingle = (t: ActiveTrack) => {
    if (!customPlaylist) {
      setPlaylistLabel('All Hosted Bach (BWV Order)')
    }
    setActiveTrack(t)
  }

  const handleStartPlaylist = (tracks: ActiveTrack[], label: string, startTrack?: ActiveTrack) => {
    if (!tracks.length) return
    setCustomPlaylist(tracks)
    setPlaylistLabel(label)
    setActiveTrack(startTrack || tracks[0])
  }

  const saveRating = (workId: string, rating: UserRating) => {
    setUserRatings((prev) => {
      const next = { ...prev, [workId]: rating }
      try {
        localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const importRatings = (next: Record<string, UserRating>) => {
    setUserRatings(next)
    try {
      localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  const resetRatings = () => {
    setUserRatings({})
    try {
      localStorage.removeItem(RATINGS_STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  const openWorkById = (workId: string) => {
    const found = works.find((w) => w.id === workId)
    if (found) setSelectedWork(found)
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activePage={activePage}
        onNavigate={navigate}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((d) => !d)}
        totalWorks={works.length}
        audioCount={audioTracks.length}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 pb-28">
        {loading ? (
          <div className="parchment-card rounded-3xl p-12 text-center">
            <div className="font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>
              Opening the Bach Compendium…
            </div>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              Loading BWV catalog, performer recordings, sheet music scores, and historical archives.
            </p>
          </div>
        ) : loadError ? (
          <div className="parchment-card rounded-3xl p-10 text-center">
            <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--burgundy)' }}>
              Archive Load Error
            </h2>
            <p className="mt-2 text-sm">{loadError}</p>
          </div>
        ) : (
          <>
            {activePage === 'overview' && (
              <OverviewPage
                works={works}
                meta={meta}
                gallery={gallery}
                audioTracks={audioTracks}
                onNavigate={navigate}
                onOpenWork={setSelectedWork}
                onPlayLocal={handlePlaySingle}
              />
            )}
            {activePage === 'listen' && (
              <ListeningRoomPage
                allTracks={audioTracks}
                activeTrack={activeTrack}
                onStartPlaylist={handleStartPlaylist}
                onOpenWork={setSelectedWork}
              />
            )}
            {activePage === 'catalog' && (
              <CatalogPage
                works={works}
                userRatings={userRatings}
                onOpenWork={setSelectedWork}
                onStartPlaylist={handleStartPlaylist}
              />
            )}
            {activePage === 'timeline' && (
              <TimelinePage
                works={works}
                onOpenWork={setSelectedWork}
                onPlayLocal={handlePlaySingle}
              />
            )}
            {activePage === 'taxonomies' && (
              <TaxonomiesPage
                works={works}
                onOpenWork={setSelectedWork}
                onPlayLocal={handlePlaySingle}
              />
            )}
            {activePage === 'difficulty' && (
              <DifficultyPage
                works={works}
                userRatings={userRatings}
                onOpenWork={setSelectedWork}
                onImportRatings={importRatings}
                onResetRatings={resetRatings}
              />
            )}
            {activePage === 'biography' && (
              <BiographyPage works={works} gallery={gallery} onOpenWork={setSelectedWork} />
            )}
            {activePage === 'map' && <MapPage />}
            {activePage === 'archive' && <ArchivePage />}
            {activePage === 'analytics' && <AnalyticsPage works={works} />}
          </>
        )}
      </main>

      <footer
        className="border-t py-6 text-center text-xs"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--bg-elevated)',
          color: 'var(--text-muted)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4">
          <div className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            Soli Deo Gloria — Johann Sebastian Bach (1685–1750)
          </div>
          <div className="mt-1">
            Catalog data &amp; public-domain scores sourced from Wikipedia, IMSLP, Bach Digital, and Wikimedia Commons.
          </div>
        </div>
      </footer>

      {selectedWork && (
        <WorkDetailModal
          work={selectedWork}
          userRating={userRatings[selectedWork.id]}
          onSaveRating={saveRating}
          onPlayLocal={handlePlaySingle}
          onClose={() => setSelectedWork(null)}
        />
      )}

      <AudioPlayerBar
        activeTrack={activeTrack}
        playlist={activePlaylist}
        playlistLabel={playlistLabel}
        onSelectTrack={setActiveTrack}
        onCloseAudio={() => setActiveTrack(null)}
        onOpenWork={openWorkById}
      />
    </div>
  )
}

export default App
