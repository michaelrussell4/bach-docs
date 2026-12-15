import {
  ArrowRight,
  BookOpen,
  Clock,
  Disc3,
  FileText,
  FolderTree,
  Gauge,
  Headphones,
  Laugh,
  Library,
  MapPin,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react'
import type { ActiveTrack, BwvWork, CatalogMeta, GalleryItem, PageId } from '../types'

interface OverviewPageProps {
  works: BwvWork[]
  meta: CatalogMeta | null
  gallery: GalleryItem[]
  audioTracks: ActiveTrack[]
  activeTrack: ActiveTrack | null
  isPlaying: boolean
  onNavigate: (page: PageId) => void
  onOpenWork: (work: BwvWork) => void
  onPlayLocal: (t: ActiveTrack) => void
}

export function OverviewPage({
  works,
  meta,
  gallery,
  audioTracks,
  activeTrack,
  isPlaying,
  onNavigate,
  onOpenWork,
  onPlayLocal,
}: OverviewPageProps) {
  const portrait = gallery.find((g) => g.id === 'haussmann-1746') || gallery[0]
  const featured = works.find((w) => w.bwv === 'BWV 988') || works[0]

  const navCards: {
    page: PageId
    title: string
    subtitle: string
    icon: typeof Library
    badge: string
  }[] = [
    {
      page: 'catalog',
      title: 'Complete BWV Index',
      subtitle: 'Search all 1,500+ works with Top-5 performer columns, sheet music & local MP3s.',
      icon: Library,
      badge: `${works.length.toLocaleString()} entries`,
    },
    {
      page: 'timeline',
      title: 'Chronological Timeline',
      subtitle: 'Explore when Bach composed every work from Eisenach & Arnstadt to Leipzig.',
      icon: Clock,
      badge: '1700–1750',
    },
    {
      page: 'taxonomies',
      title: 'Non-BWV Groupings',
      subtitle: 'Browse by Musical Form, Key Signature Wheel, Liturgical Season & Mood.',
      icon: FolderTree,
      badge: '6 Taxonomies',
    },
    {
      page: 'difficulty',
      title: 'Difficulty & Rater',
      subtitle: 'Filter by 1–9 Henle-style difficulty and record your own personal grades.',
      icon: Gauge,
      badge: '1–9 Scale',
    },
    {
      page: 'biography',
      title: 'Personal History & Gallery',
      subtitle: 'Read 8 life chapters, explore the 7-generation Bach family tree & portraits.',
      icon: BookOpen,
      badge: `${gallery.length} Images`,
    },
    {
      page: 'map',
      title: 'Interactive Germany Map',
      subtitle: 'Trace Bach’s 14 cities including his 400 km winter pilgrimage to Lübeck.',
      icon: MapPin,
      badge: '14 Cities',
    },
    {
      page: 'fun',
      title: 'Jokes, Quiz & Personality',
      subtitle: 'Laugh at Baroque puns, test your ears in Name-That-Piece & find your Bach match.',
      icon: Laugh,
      badge: 'Fun Hub',
    },
  ]

  return (
    <div className="space-y-10">
      {/* Editorial Hero */}
      <section className="parchment-card overflow-hidden rounded-3xl">
        <div className="grid gap-6 p-4 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="min-w-0 space-y-5 lg:col-span-8">
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide uppercase"
              style={{
                borderColor: 'var(--accent)',
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Soli Deo Gloria • 1685–1750 Archive
            </div>
            <h1 className="font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
              The Complete Compendium of Johann Sebastian Bach
            </h1>
            <p className="max-w-2xl text-base leading-relaxed sm:text-lg" style={{ color: 'var(--text-secondary)' }}>
              An interactive musicological archive uniting the entire{' '}
              <strong>Bach-Werke-Verzeichnis</strong>, top-5 performer recordings (Glenn Gould, Arthur Loesser, András Schiff, Angela Hewitt, Rosalyn Tureck &amp; more), locally hosted MP3s and public-domain PDFs, historical letters, maps, and interactive charts.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('listen')}
                className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.02]"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Headphones className="h-4 w-4" /> Open Listening Room &amp; Mixer
              </button>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                Explore BWV Catalog <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('map')}
                className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <MapPin className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                Trace Bach’s Germany
              </button>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-4">
            <div
              className="relative overflow-hidden rounded-2xl border p-2"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)' }}
            >
              {portrait ? (
                <img
                  src={portrait.src}
                  alt={portrait.title}
                  className="aspect-[4/5] w-full rounded-xl object-cover object-top"
                />
              ) : (
                <div className="flex aspect-[4/5] items-center justify-center rounded-xl font-display text-6xl font-bold opacity-30">
                  JSB
                </div>
              )}
              <div
                className="mt-2 px-2 pb-1 text-center text-xs"
                style={{ color: 'var(--text-secondary)' }}
              >
                <strong className="font-display text-sm">Elias Gottlob Haussmann (1746)</strong>
                <div>Holding the 6-part Canon triplex, BWV 1076</div>
              </div>
            </div>
          </div>
        </div>

        {/* KPI Bar */}
        <div
          className="grid grid-cols-2 divide-y border-t sm:grid-cols-4 sm:divide-x sm:divide-y-0"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div className="p-4 sm:p-5">
            <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Cataloged Works
            </div>
            <div className="mt-1 font-display text-3xl font-bold" style={{ color: 'var(--accent)' }}>
              {(meta?.totalWorks ?? works.length).toLocaleString()}
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Verified YouTube Links
            </div>
            <div className="mt-1 font-display text-3xl font-bold">
              {(meta?.verifiedPerformerLinks ?? 0).toLocaleString()}+
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Local Sheet Music PDFs
            </div>
            <div className="mt-1 font-display text-3xl font-bold">
              {meta?.localScoresCount ?? works.filter((w) => w.localScorePath).length}
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Hosted Local MP3s
            </div>
            <div className="mt-1 font-display text-3xl font-bold">
              {audioTracks.length}
            </div>
          </div>
        </div>
      </section>

      {/* Local Audio Vault Shelf */}
      {audioTracks.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                <Disc3 className="h-4 w-4" /> Instant Playback • Zero External Ads
              </div>
              <h2 className="font-display text-3xl font-bold">Local MP3 Recording Vault</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('listen')}
              className="text-xs font-semibold underline"
              style={{ color: 'var(--accent)' }}
            >
              Open full playlist studio &amp; ambient mixer ({audioTracks.length} tracks) →
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {audioTracks.slice(0, 8).map((item) => {
              const isCardPlaying =
                isPlaying &&
                activeTrack?.work.id === item.work.id &&
                activeTrack?.track.path === item.track.path
              return (
                <div
                  key={`${item.work.id}-${item.track.path}`}
                  className="parchment-card flex flex-col justify-between rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-code rounded px-2 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {item.work.bwv}
                      </span>
                      {item.track.duration && (
                        <span className="font-mono-code text-[11px]" style={{ color: 'var(--text-muted)' }}>
                          {item.track.duration}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenWork(item.work)}
                      className="mt-2 block text-left font-display text-lg font-bold leading-snug hover:underline line-clamp-2"
                    >
                      {item.work.title}
                    </button>
                    <div className="mt-1 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {item.track.performer}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                    <button
                      type="button"
                      onClick={() => onPlayLocal(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: isCardPlaying ? 'var(--forest)' : 'var(--accent)' }}
                    >
                      {isCardPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {isCardPlaying ? 'Pause' : 'Play MP3'}
                    </button>
                    {item.work.localScorePath && (
                      <button
                        type="button"
                        onClick={() => onOpenWork(item.work)}
                        className="inline-flex items-center gap-1 text-xs font-medium"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <FileText className="h-3.5 w-3.5" /> Score PDF
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* Featured Masterwork */}
      {featured && (
        <section className="parchment-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--burgundy)' }}>
                Featured Masterwork Spotlight
              </div>
              <h2 className="font-display text-3xl font-bold">
                {featured.bwv} — {featured.title}
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Published in 1741 as Part IV of <em>Clavier-Übung</em>, this monumental Aria with 30 variations in G major spans canons at every interval from unison to the ninth, a French overture, and an exuberant quodlibet—immortalized in recordings by Glenn Gould (1955 &amp; 1981), Rosalyn Tureck, András Schiff, and Angela Hewitt.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onOpenWork(featured)}
                className="rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Inspect Score, Performers &amp; Difficulty
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Navigation Pillars Grid */}
      <section className="space-y-4">
        <h2 className="font-display text-3xl font-bold">Explore Every Wing of the Archive</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {navCards.map(({ page, title, subtitle, icon: Icon, badge }) => (
            <button
              key={page}
              type="button"
              onClick={() => onNavigate(page)}
              className="parchment-card group flex flex-col justify-between rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl border"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--accent)',
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span
                    className="font-mono-code rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {badge}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold group-hover:underline">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {subtitle}
                </p>
              </div>
              <div
                className="mt-4 flex items-center gap-1 text-xs font-semibold"
                style={{ color: 'var(--accent)' }}
              >
                Open section <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
