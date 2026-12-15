import { useEffect, useMemo, useState } from 'react'
import { AudioPlayerBar } from './components/AudioPlayerBar'
import { Navbar } from './components/Navbar'
import { WorkDetailModal } from './components/WorkDetailModal'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { ArchivePage } from './pages/ArchivePage'
import { BiographyPage } from './pages/BiographyPage'
import { CatalogPage } from './pages/CatalogPage'
import { DifficultyPage } from './pages/DifficultyPage'
import { FunPage } from './pages/FunPage'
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
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [customPlaylist, setCustomPlaylist] = useState<ActiveTrack[] | null>(null)
  const [playlistLabel, setPlaylistLabel] = useState<string>('All Hosted Bach (BWV Order)')
  const [toastMsg, setToastMsg] = useState<string | null>(null)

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
        'fun',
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

  const isSameTrack = (a: ActiveTrack | null, b: ActiveTrack) =>
    Boolean(a && a.work.id === b.work.id && a.track.path === b.track.path)

  const handlePlaySingle = (t: ActiveTrack) => {
    if (isSameTrack(activeTrack, t)) {
      setIsPlaying((p) => !p)
      return
    }
    if (!customPlaylist) {
      setPlaylistLabel('All Hosted Bach (BWV Order)')
    }
    setActiveTrack(t)
    setIsPlaying(true)
  }

  const handleStartPlaylist = (tracks: ActiveTrack[], label: string, startTrack?: ActiveTrack) => {
    if (!tracks.length) return
    const target = startTrack || tracks[0]
    if (isSameTrack(activeTrack, target)) {
      setIsPlaying((p) => !p)
      return
    }
    setCustomPlaylist([...tracks])
    setPlaylistLabel(label)
    setActiveTrack(target)
    setIsPlaying(true)
  }

  const showToast = (msg: string) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(null), 2200)
  }

  const handleAddToQueue = (t: ActiveTrack) => {
    setCustomPlaylist((prev) => {
      const base = prev ? [...prev] : [...audioTracks]
      const exists = base.some(
        (x) => x.work.id === t.work.id && x.track.path === t.track.path
      )
      if (!exists) base.push(t)
      return base
    })
    if (!activeTrack) {
      setActiveTrack(t)
      setPlaylistLabel('Custom Queue')
    }
    showToast(`Added ${t.work.bwv} (${t.track.performer}) to queue`)
  }

  const handleRemoveFromQueue = (index: number) => {
    setCustomPlaylist((prev) => {
      const base = prev ? [...prev] : [...audioTracks]
      if (index < 0 || index >= base.length) return base
      const [removed] = base.splice(index, 1)
      if (
        activeTrack &&
        removed &&
        removed.work.id === activeTrack.work.id &&
        removed.track.path === activeTrack.track.path
      ) {
        setActiveTrack(base[Math.min(index, base.length - 1)] || null)
      }
      return base
    })
  }

  const handleReorderQueue = (fromIndex: number, toIndex: number) => {
    setCustomPlaylist((prev) => {
      const base = prev ? [...prev] : [...audioTracks]
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= base.length ||
        toIndex >= base.length ||
        fromIndex === toIndex
      ) {
        return base
      }
      const [moved] = base.splice(fromIndex, 1)
      base.splice(toIndex, 0, moved)
      return base
    })
  }

  const handleClearQueue = () => {
    if (activeTrack) {
      setCustomPlaylist([activeTrack])
      setPlaylistLabel('Custom Queue')
    } else {
      setCustomPlaylist([])
    }
  }

  const handleResetQueue = () => {
    setCustomPlaylist(null)
    setPlaylistLabel('All Hosted Bach (BWV Order)')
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
        scoreCount={meta?.localScoresCount ?? works.filter((w) => w.localScorePath).length}
      />

      {toastMsg && (
        <div
          className="fixed right-4 top-20 z-50 rounded-xl border px-4 py-2 text-xs font-semibold shadow-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent)',
            color: 'var(--accent)',
          }}
        >
          {toastMsg}
        </div>
      )}

      <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-3 py-6 sm:px-6 sm:py-8 pb-36 md:pb-28">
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
                activeTrack={activeTrack}
                isPlaying={isPlaying}
                onNavigate={navigate}
                onOpenWork={setSelectedWork}
                onPlayLocal={handlePlaySingle}
              />
            )}
            {activePage === 'listen' && (
              <ListeningRoomPage
                allTracks={audioTracks}
                activePlaylist={activePlaylist}
                playlistLabel={playlistLabel}
                activeTrack={activeTrack}
                isPlaying={isPlaying}
                onStartPlaylist={handleStartPlaylist}
                onAddToQueue={handleAddToQueue}
                onRemoveFromQueue={handleRemoveFromQueue}
                onReorderQueue={handleReorderQueue}
                onClearQueue={handleClearQueue}
                onResetQueue={handleResetQueue}
                onOpenWork={setSelectedWork}
              />
            )}
            {activePage === 'catalog' && (
              <CatalogPage
                works={works}
                userRatings={userRatings}
                activeTrack={activeTrack}
                isPlaying={isPlaying}
                onOpenWork={setSelectedWork}
                onStartPlaylist={handleStartPlaylist}
                onAddToQueue={handleAddToQueue}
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
            {activePage === 'fun' && (
              <FunPage
                works={works}
                audioTracks={audioTracks}
                onStartPlaylist={handleStartPlaylist}
              />
            )}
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
            Catalog data &amp; public-domain scores sourced from Wikipedia, IMSLP, Bach Digital, and Wikimedia Commons. Gentle Rain sound effect by{' '}
            <a
              href="https://pixabay.com/users/dragon-studio-38165424/?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=499668"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              DRAGON-STUDIO
            </a>{' '}
            from{' '}
            <a
              href="https://pixabay.com//?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=499668"
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              Pixabay
            </a>
            .
          </div>
        </div>
      </footer>

      {selectedWork && (
        <WorkDetailModal
          work={selectedWork}
          userRating={userRatings[selectedWork.id]}
          activeTrack={activeTrack}
          isPlaying={isPlaying}
          onSaveRating={saveRating}
          onPlayLocal={handlePlaySingle}
          onAddToQueue={handleAddToQueue}
          onClose={() => setSelectedWork(null)}
        />
      )}

      <AudioPlayerBar
        activeTrack={activeTrack}
        isPlaying={isPlaying}
        onPlayingChange={setIsPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        playlist={activePlaylist}
        playlistLabel={playlistLabel}
        onSelectTrack={(t) => {
          setActiveTrack(t)
          setIsPlaying(true)
        }}
        onRemoveFromQueue={handleRemoveFromQueue}
        onReorderQueue={handleReorderQueue}
        onClearQueue={handleClearQueue}
        onResetQueue={handleResetQueue}
        onCloseAudio={() => {
          setIsPlaying(false)
          setActiveTrack(null)
        }}
        onOpenWork={openWorkById}
      />
    </div>
  )
}

export default App
