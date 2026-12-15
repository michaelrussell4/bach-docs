import { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CloudRain,
  Disc3,
  GripVertical,
  ListMusic,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Terminal,
  Trash2,
  User,
  X,
} from 'lucide-react'
import { AmbientMixer } from '../components/AmbientMixer'
import type { ActiveTrack, BwvWork } from '../types'

interface ListeningRoomPageProps {
  allTracks: ActiveTrack[]
  activePlaylist: ActiveTrack[]
  playlistLabel: string
  activeTrack: ActiveTrack | null
  isPlaying: boolean
  onStartPlaylist: (tracks: ActiveTrack[], label: string, startTrack?: ActiveTrack) => void
  onAddToQueue: (t: ActiveTrack) => void
  onRemoveFromQueue: (index: number) => void
  onReorderQueue: (fromIndex: number, toIndex: number) => void
  onClearQueue: () => void
  onResetQueue: () => void
  onOpenWork: (work: BwvWork) => void
}

type GroupingMode = 'all' | 'performer' | 'genre' | 'period' | 'queue'

export function ListeningRoomPage({
  allTracks,
  activePlaylist,
  playlistLabel,
  activeTrack,
  isPlaying,
  onStartPlaylist,
  onAddToQueue,
  onRemoveFromQueue,
  onReorderQueue,
  onClearQueue,
  onResetQueue,
  onOpenWork,
}: ListeningRoomPageProps) {
  const [mode, setMode] = useState<GroupingMode>('all')
  const [selectedKey, setSelectedKey] = useState<string>('ALL')
  const [dragIdx, setDragIdx] = useState<number | null>(null)

  const orderedAll = useMemo(() => {
    return [...allTracks].sort((a, b) => a.work.bwvSort - b.work.bwvSort)
  }, [allTracks])

  const performerGroups = useMemo(() => {
    const map = new Map<string, { label: string; tracks: ActiveTrack[] }>()
    for (const item of orderedAll) {
      const slug = item.track.slug
      const existing = map.get(slug)
      if (existing) existing.tracks.push(item)
      else map.set(slug, { label: item.track.performer, tracks: [item] })
    }
    return Array.from(map.entries())
      .map(([key, val]) => ({ key, ...val }))
      .sort((a, b) => b.tracks.length - a.tracks.length)
  }, [orderedAll])

  const genreGroups = useMemo(() => {
    const map = new Map<string, ActiveTrack[]>()
    for (const item of orderedAll) {
      const g = item.work.instrumentGroup
      const arr = map.get(g)
      if (arr) arr.push(item)
      else map.set(g, [item])
    }
    return Array.from(map.entries())
      .map(([key, tracks]) => ({ key, label: key, tracks }))
      .sort((a, b) => b.tracks.length - a.tracks.length)
  }, [orderedAll])

  const periodGroups = useMemo(() => {
    const map = new Map<string, ActiveTrack[]>()
    for (const item of orderedAll) {
      const p = item.work.period
      const arr = map.get(p)
      if (arr) arr.push(item)
      else map.set(p, [item])
    }
    return Array.from(map.entries()).map(([key, tracks]) => ({ key, label: key, tracks }))
  }, [orderedAll])

  const currentBuckets =
    mode === 'performer' ? performerGroups : mode === 'genre' ? genreGroups : periodGroups

  const displayedList = useMemo(() => {
    if (mode === 'queue') {
      return { label: `Active Queue: ${playlistLabel}`, tracks: activePlaylist }
    }
    if (mode === 'all') {
      return { label: 'All Hosted Works (BWV Order)', tracks: orderedAll }
    }
    const found = currentBuckets.find((b) => b.key === selectedKey) || currentBuckets[0]
    return found
      ? { label: found.label, tracks: found.tracks }
      : { label: 'All Hosted Works', tracks: orderedAll }
  }, [mode, selectedKey, orderedAll, currentBuckets, activePlaylist, playlistLabel])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            <Disc3 className="h-4 w-4" /> Continuous Local MP3 Playback • Real Field Recordings
          </div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Listening Room &amp; Soundscape Studio</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Stream every locally hosted Bach MP3 in BWV index order, by performer, by genre, or customize your live playback queue—and blend genuine rain, woodland birds, or crackling fireplace audio.
          </p>
        </div>

        {orderedAll.length > 0 && (
          <button
            type="button"
            onClick={() => onStartPlaylist(orderedAll, 'All Hosted Bach (BWV Order)')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.02]"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <Play className="h-4 w-4" /> Play All ({orderedAll.length} Works in BWV Order)
          </button>
        )}
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all' as const, label: `All BWV Order (${orderedAll.length})` },
          { id: 'performer' as const, label: `By Performer (${performerGroups.length})` },
          { id: 'genre' as const, label: `By Instrumentation (${genreGroups.length})` },
          { id: 'period' as const, label: `By Life Period (${periodGroups.length})` },
          { id: 'queue' as const, label: `Edit Active Queue (${activePlaylist.length})` },
        ].map((tab) => {
          const active = mode === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id)
                setSelectedKey('ALL')
              }}
              className="rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: active ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Performer / Genre / Period Cards */}
      {mode !== 'all' && mode !== 'queue' && (
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {currentBuckets.map((bucket) => {
            const isSel = displayedList.label === bucket.label
            return (
              <div
                key={bucket.key}
                className="parchment-card flex min-w-0 flex-col justify-between rounded-2xl p-4 transition-all"
                style={{
                  borderColor: isSel ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: isSel ? 'var(--accent-soft)' : 'var(--bg-surface)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setSelectedKey(bucket.key)}
                  className="text-left"
                >
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    <span className="font-display text-xl font-bold leading-tight">{bucket.label}</span>
                  </div>
                  <div className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {bucket.tracks.length} hosted MP3 track{bucket.tracks.length === 1 ? '' : 's'}
                  </div>
                </button>
                <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2.5" style={{ borderColor: 'var(--border)' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKey(bucket.key)
                      onStartPlaylist(bucket.tracks, bucket.label)
                    }}
                    className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <Play className="h-3 w-3" /> Play All
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedKey(bucket.key)}
                    className="text-xs font-semibold underline"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    View Tracklist
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Main Split: Tracklist / Queue Editor + Full Real Field-Recording Mixer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div
          data-testid="listen-tracklist-card"
          className="parchment-card flex min-w-0 flex-col overflow-hidden rounded-3xl lg:col-span-7 lg:h-0 lg:min-h-full"
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3.5 sm:px-5 sm:py-4"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                <ListMusic className="h-3.5 w-3.5" />
                {mode === 'queue'
                  ? `Drag or use arrows to reorder (${displayedList.tracks.length} tracks)`
                  : `Playlist (${displayedList.tracks.length} tracks)`}
              </div>
              <h2 className="font-display text-2xl font-bold">{displayedList.label}</h2>
            </div>
            <div className="flex items-center gap-2">
              {mode === 'queue' ? (
                <>
                  <button
                    type="button"
                    onClick={onResetQueue}
                    className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset All
                  </button>
                  <button
                    type="button"
                    onClick={onClearQueue}
                    className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold"
                    style={{ borderColor: 'var(--burgundy)', color: 'var(--burgundy)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear
                  </button>
                </>
              ) : (
                displayedList.tracks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onStartPlaylist(displayedList.tracks, displayedList.label)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <Play className="h-3.5 w-3.5" /> Start Playlist
                  </button>
                )
              )}
            </div>
          </div>

          <div
            data-testid="listen-tracklist-scroll"
            className="max-h-[580px] divide-y overflow-y-auto lg:min-h-0 lg:flex-1 lg:max-h-none"
            style={{ borderColor: 'var(--border)' }}
          >
            {displayedList.tracks.length === 0 ? (
              <div className="p-8 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
                No tracks in this playlist yet. Use <strong>Reset All</strong> or add works from the catalog.
              </div>
            ) : (
              displayedList.tracks.map((item, idx) => {
              const isCurrentTrack =
                activeTrack?.work.id === item.work.id &&
                activeTrack?.track.path === item.track.path
              const isRowPlaying = isCurrentTrack && isPlaying
              return (
                <div
                  key={`${item.work.id}-${item.track.path}-${idx}`}
                  draggable={mode === 'queue'}
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => {
                    if (mode === 'queue') e.preventDefault()
                  }}
                  onDrop={() => {
                    if (mode === 'queue' && dragIdx !== null && dragIdx !== idx) {
                      onReorderQueue(dragIdx, idx)
                    }
                    setDragIdx(null)
                  }}
                  className="flex items-center justify-between gap-2 px-3 py-3 transition-colors sm:gap-3 sm:px-4"
                  style={{
                    backgroundColor: isCurrentTrack ? 'var(--accent-soft)' : 'transparent',
                  }}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    {mode === 'queue' && (
                      <GripVertical className="h-4 w-4 shrink-0 cursor-grab opacity-45" />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onStartPlaylist(displayedList.tracks, displayedList.label, item)
                      }
                      aria-label={isRowPlaying ? `Pause ${item.work.bwv}` : `Play ${item.work.bwv}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
                      style={{
                        backgroundColor: isCurrentTrack ? 'var(--forest)' : 'var(--accent)',
                      }}
                      title={isRowPlaying ? 'Pause this track' : 'Play this track'}
                    >
                      {isRowPlaying ? (
                        <Pause className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5 ml-0.5" />
                      )}
                    </button>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenWork(item.work)}
                          className="font-mono-code text-xs font-bold hover:underline"
                          style={{ color: 'var(--accent)' }}
                        >
                          {item.work.bwv}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenWork(item.work)}
                          className="truncate text-left text-sm font-semibold hover:underline"
                        >
                          {item.work.title}
                        </button>
                      </div>
                      <div className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                        <strong style={{ color: 'var(--text-secondary)' }}>{item.track.performer}</strong> •{' '}
                        {item.work.instrumentGroup}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="font-mono-code text-xs mr-1" style={{ color: 'var(--text-muted)' }}>
                      {item.track.duration || '—'}
                    </span>
                    {mode === 'queue' ? (
                      <>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onReorderQueue(idx, idx - 1)}
                          aria-label="Move up"
                          className="rounded border p-1 disabled:opacity-30"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === displayedList.tracks.length - 1}
                          onClick={() => onReorderQueue(idx, idx + 1)}
                          aria-label="Move down"
                          className="rounded border p-1 disabled:opacity-30"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFromQueue(idx)}
                          aria-label="Remove"
                          className="rounded border p-1"
                          style={{ borderColor: 'var(--border)', color: 'var(--burgundy)' }}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToQueue(item)}
                        className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold"
                        style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                        title="Add to active queue"
                      >
                        <Plus className="h-3 w-3" /> Queue
                      </button>
                    )}
                  </div>
                </div>
              )
            })
            )}
          </div>
        </div>

        {/* Full Real Nature Ambience Mixer + CLI */}
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <div className="parchment-card min-w-0 rounded-3xl p-4 sm:p-6">
            <div className="mb-4 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                <CloudRain className="h-4 w-4" /> Real Nature Field Recordings
              </div>
              <h2 className="font-display text-2xl font-bold">Ambient Soundscape Mixer</h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Layer genuine rainfall, morning woodland birdsong, crackling wood fireplace, forest brook, pine wind, or warm brown noise directly beneath your Bach playlist.
              </p>
            </div>
            <AmbientMixer />
          </div>

          <div className="parchment-card min-w-0 overflow-hidden rounded-3xl p-4 space-y-2.5 sm:p-5">
            <div className="flex items-center gap-2 font-display text-xl font-bold">
              <Terminal className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              <span>Download More Performers or Full BWV Ranges Locally</span>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Use the local <code className="font-mono-code">bach-docs</code> CLI to pull even more recordings or public-domain PDFs directly onto disk:
            </p>
            <pre
              className="font-mono-code max-w-full overflow-x-auto rounded-xl border p-3 text-[11px]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
            >{`# Fetch all curated tracks for one performer
uv run bach-docs fetch-audio --performer "András Schiff"

# Batch-fetch a BWV range (e.g. WTC Book I: 846-869)
uv run bach-docs fetch-audio --bwv-range 846 869 --limit 24

# Harvest more public-domain PDFs
uv run bach-docs fetch-scores --max 160`}</pre>
          </div>
        </div>
      </div>
    </div>
  )
}
