import { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Filter,
  ListVideo,
  Music,
  Pause,
  Play,
  Search,
} from 'lucide-react'
import type { ActiveTrack, BwvWork, UserRating } from '../types'

interface CatalogPageProps {
  works: BwvWork[]
  userRatings: Record<string, UserRating>
  activeTrack: ActiveTrack | null
  isPlaying: boolean
  onOpenWork: (work: BwvWork) => void
  onStartPlaylist: (tracks: ActiveTrack[], label: string, startTrack?: ActiveTrack) => void
  onAddToQueue: (t: ActiveTrack) => void
}

const PAGE_SIZE = 50

export function CatalogPage({
  works,
  userRatings,
  activeTrack,
  isPlaying,
  onOpenWork,
  onStartPlaylist,
  onAddToQueue,
}: CatalogPageProps) {
  const [search, setSearch] = useState('')
  const [chapter, setChapter] = useState('ALL')
  const [period, setPeriod] = useState('ALL')
  const [instGroup, setInstGroup] = useState('ALL')
  const [performerFilter, setPerformerFilter] = useState('ALL')
  const [maxDifficulty, setMaxDifficulty] = useState(9)
  const [onlyAudio, setOnlyAudio] = useState(false)
  const [onlyScore, setOnlyScore] = useState(false)
  const [sortBy, setSortBy] = useState<'bwv' | 'year' | 'difficulty' | 'title'>('bwv')
  const [page, setPage] = useState(1)

  const chapters = useMemo(() => Array.from(new Set(works.map((w) => w.chapter))), [works])
  const periods = useMemo(() => Array.from(new Set(works.map((w) => w.period))), [works])
  const instGroups = useMemo(
    () => Array.from(new Set(works.map((w) => w.instrumentGroup))).sort(),
    [works]
  )
  const allPerformers = useMemo(() => {
    const map = new Map<string, string>()
    for (const w of works) {
      for (const p of w.performers) map.set(p.slug, p.name)
      for (const a of w.localAudio || []) map.set(a.slug, a.performer)
    }
    return Array.from(map.entries())
      .map(([slug, name]) => ({ slug, name }))
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [works])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = works.filter((w) => {
      if (chapter !== 'ALL' && w.chapter !== chapter) return false
      if (period !== 'ALL' && w.period !== period) return false
      if (instGroup !== 'ALL' && w.instrumentGroup !== instGroup) return false
      if (
        performerFilter !== 'ALL' &&
        !w.performers.some((p) => p.slug === performerFilter) &&
        !(w.localAudio || []).some((a) => a.slug === performerFilter)
      ) {
        return false
      }
      if (w.difficulty.overall > maxDifficulty) return false
      if (onlyAudio && w.localAudio.length === 0) return false
      if (onlyScore && !w.localScorePath) return false
      if (q) {
        const perfText = w.performers.map((p) => p.name).join(' ')
        const hay = `${w.bwv} ${w.title} ${w.key} ${w.scoring} ${w.notes} ${w.musicalForm} ${perfText}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    list.sort((a, b) => {
      if (sortBy === 'bwv') return a.bwvSort - b.bwvSort
      if (sortBy === 'year') return (a.yearMid ?? 9999) - (b.yearMid ?? 9999)
      if (sortBy === 'difficulty') return b.difficulty.overall - a.difficulty.overall
      return a.title.localeCompare(b.title)
    })
    return list
  }, [works, search, chapter, period, instGroup, performerFilter, maxDifficulty, onlyAudio, onlyScore, sortBy])

  const filteredPlayableTracks = useMemo<ActiveTrack[]>(() => {
    const out: ActiveTrack[] = []
    for (const w of filtered) {
      for (const t of w.localAudio || []) {
        if (performerFilter !== 'ALL' && t.slug !== performerFilter) continue
        out.push({ work: w, track: t })
      }
    }
    return out
  }, [filtered, performerFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const resetFilters = () => {
    setSearch('')
    setChapter('ALL')
    setPeriod('ALL')
    setInstGroup('ALL')
    setPerformerFilter('ALL')
    setMaxDifficulty(9)
    setOnlyAudio(false)
    setOnlyScore(false)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Complete BWV Index &amp; Performer Tags</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Browse all {works.length.toLocaleString()} Bach compositions with per-piece performer tags (3–6 specialists per work), instant local MP3 playback, hosted PDFs, and IMSLP links.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {filteredPlayableTracks.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onStartPlaylist(
                  filteredPlayableTracks,
                  performerFilter !== 'ALL'
                    ? `${allPerformers.find((p) => p.slug === performerFilter)?.name || 'Performer'} (BWV Order)`
                    : 'Filtered BWV Selection'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm transition-transform hover:scale-[1.02]"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <ListVideo className="h-4 w-4" />
              Play {filteredPlayableTracks.length} Filtered MP3{filteredPlayableTracks.length === 1 ? '' : 's'}
            </button>
          )}
          <div className="font-mono-code text-xs font-semibold" style={{ color: 'var(--accent)' }}>
            {filtered.length.toLocaleString()} of {works.length.toLocaleString()} works
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="parchment-card space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search BWV (e.g. 988), title, key, performer..."
              className="w-full rounded-xl border py-2 pl-9 pr-3 text-sm"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <select
            value={performerFilter}
            onChange={(e) => {
              setPerformerFilter(e.target.value)
              setPage(1)
            }}
            className="w-full min-w-0 rounded-xl border px-3 py-2 text-xs font-medium md:col-span-3"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="ALL">All Performers</option>
            {allPerformers.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>

          <select
            value={instGroup}
            onChange={(e) => {
              setInstGroup(e.target.value)
              setPage(1)
            }}
            className="w-full min-w-0 rounded-xl border px-3 py-2 text-xs font-medium md:col-span-3"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="ALL">All Instrumentation Groups</option>
            {instGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="w-full min-w-0 rounded-xl border px-3 py-2 text-xs font-medium md:col-span-2"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="bwv">Sort: BWV Order</option>
            <option value="year">Sort: Chronological</option>
            <option value="difficulty">Sort: Hardest First</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>

        <div className="grid gap-3 md:grid-cols-12 md:items-center">
          <select
            value={chapter}
            onChange={(e) => {
              setChapter(e.target.value)
              setPage(1)
            }}
            className="w-full min-w-0 rounded-xl border px-3 py-2 text-xs font-medium md:col-span-4"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="ALL">All BWV Chapters</option>
            {chapters.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={period}
            onChange={(e) => {
              setPeriod(e.target.value)
              setPage(1)
            }}
            className="w-full min-w-0 rounded-xl border px-3 py-2 text-xs font-medium md:col-span-4"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="ALL">All Life Periods</option>
            {periods.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <div className="flex min-w-0 items-center gap-3 md:col-span-4">
            <label className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium">
              <Filter className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <span className="whitespace-nowrap">Max Diff: {maxDifficulty}/9</span>
              <input
                type="range"
                min={2}
                max={9}
                value={maxDifficulty}
                onChange={(e) => {
                  setMaxDifficulty(Number(e.target.value))
                  setPage(1)
                }}
                className="min-w-0 flex-1 accent-amber-700"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOnlyAudio((v) => !v)
                setPage(1)
              }}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: onlyAudio ? 'var(--accent)' : 'var(--border)',
                backgroundColor: onlyAudio ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                color: onlyAudio ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              <Music className="h-3.5 w-3.5" /> Local MP3 Ready
            </button>
            <button
              type="button"
              onClick={() => {
                setOnlyScore((v) => !v)
                setPage(1)
              }}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: onlyScore ? 'var(--accent)' : 'var(--border)',
                backgroundColor: onlyScore ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                color: onlyScore ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              <FileText className="h-3.5 w-3.5" /> Local PDF Ready
            </button>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold underline"
            style={{ color: 'var(--text-muted)' }}
          >
            Reset all filters
          </button>
        </div>
      </div>

      {/* Desktop Table with Single Performer Tags Column */}
      <div className="parchment-card hidden overflow-hidden rounded-2xl lg:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr
                className="border-b text-[11px] uppercase tracking-wider"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--text-secondary)',
                }}
              >
                <th className="px-3 py-3 font-semibold w-28">BWV</th>
                <th className="px-3 py-3 font-semibold">Piece, Key &amp; Date</th>
                <th className="px-2 py-3 font-semibold w-16">Diff</th>
                <th className="px-2 py-3 font-semibold w-32">Audio &amp; Score</th>
                <th className="px-3 py-3 font-semibold">Top Performers (Play Local MP3 or YouTube)</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {pageItems.map((w) => {
                const userR = userRatings[w.id]
                const effDiff = userR
                  ? ((userR.technical + userR.musical) / 2).toFixed(1)
                  : w.difficulty.overall.toFixed(1)
                const localBySlug = new Map(w.localAudio.map((a) => [a.slug, a]))

                return (
                  <tr
                    key={w.id}
                    className="transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.025]"
                  >
                    <td className="px-3 py-3 align-top whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenWork(w)}
                        className="font-mono-code rounded px-2 py-0.5 font-semibold hover:underline"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {w.bwv}
                      </button>
                    </td>
                    <td className="px-3 py-3 align-top max-w-sm">
                      <button
                        type="button"
                        onClick={() => onOpenWork(w)}
                        className="text-left text-sm font-semibold leading-snug hover:underline"
                      >
                        {w.title}
                      </button>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        <span>{w.dateRaw}</span>
                        {w.key !== 'Unspecified' && <span>• {w.key}</span>}
                        <span>• {w.instrumentGroup}</span>
                      </div>
                    </td>
                    <td className="px-2 py-3 align-top whitespace-nowrap">
                      <span
                        className="font-mono-code rounded-md border px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: userR ? 'var(--accent)' : 'var(--border)',
                          color: userR ? 'var(--accent)' : 'var(--text-primary)',
                        }}
                      >
                        {effDiff}/9
                      </span>
                    </td>
                    <td className="px-2 py-3 align-top whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1">
                        {w.localAudio.length > 0 && (() => {
                          const firstT = w.localAudio[0]
                          const isCurPlaying =
                            isPlaying &&
                            activeTrack?.work.id === w.id &&
                            activeTrack?.track.path === firstT.path
                          return (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  onStartPlaylist(
                                    filteredPlayableTracks.length > 0
                                      ? filteredPlayableTracks
                                      : [{ work: w, track: firstT }],
                                    'BWV Index Queue',
                                    { work: w, track: firstT }
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-white"
                                style={{ backgroundColor: isCurPlaying ? 'var(--forest)' : 'var(--accent)' }}
                                title={`${isCurPlaying ? 'Pause' : 'Play'} local MP3 (${firstT.performer})`}
                              >
                                {isCurPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />} MP3
                              </button>
                              <button
                                type="button"
                                onClick={() => onAddToQueue({ work: w, track: firstT })}
                                className="inline-flex items-center rounded border px-1.5 py-1 text-[10px] font-semibold"
                                style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                                title="Append MP3 to active queue"
                              >
                                +Q
                              </button>
                            </>
                          )
                        })()}
                        {w.localScorePath ? (
                          <button
                            type="button"
                            onClick={() => onOpenWork(w)}
                            className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold"
                            style={{ borderColor: 'var(--forest)', color: 'var(--forest)' }}
                            title="Open hosted PDF score"
                          >
                            PDF
                          </button>
                        ) : (
                          <a
                            href={w.imslpUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium hover:underline"
                            style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                          >
                            IMSLP <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="flex flex-wrap gap-1.5">
                        {w.performers.map((p) => {
                          const localTrack = localBySlug.get(p.slug)
                          if (localTrack) {
                            const isTagPlaying =
                              isPlaying &&
                              activeTrack?.work.id === w.id &&
                              activeTrack?.track.path === localTrack.path
                            return (
                              <button
                                key={p.slug}
                                type="button"
                                onClick={() =>
                                  onStartPlaylist(
                                    filteredPlayableTracks.length > 0
                                      ? filteredPlayableTracks
                                      : [{ work: w, track: localTrack }],
                                    'BWV Index Queue',
                                    { work: w, track: localTrack }
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow-xs transition-transform hover:scale-[1.03]"
                                style={{ backgroundColor: isTagPlaying ? 'var(--forest)' : 'var(--accent)' }}
                                title={`${isTagPlaying ? 'Pause' : 'Play'} local MP3 by ${p.name}`}
                              >
                                {isTagPlaying ? <Pause className="h-2.5 w-2.5" /> : <Play className="h-2.5 w-2.5" />}
                                <span>{p.name}</span>
                                <span className="rounded bg-black/20 px-1 text-[9px]">MP3</span>
                              </button>
                            )
                          }
                          return (
                            <a
                              key={p.slug}
                              href={p.youtubeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors hover:underline"
                              style={{
                                borderColor: p.verified ? 'var(--forest)' : 'var(--border)',
                                backgroundColor: 'var(--bg-canvas)',
                                color: p.verified ? 'var(--forest)' : 'var(--text-secondary)',
                              }}
                              title={p.videoTitle || `Search YouTube: ${p.name} — ${w.bwv}`}
                            >
                              <span>{p.name}</span>
                              <ExternalLink className="h-2.5 w-2.5 opacity-65" />
                            </a>
                          )
                        })}
                        {/* Show extra local tracks (e.g. Wikimedia Commons) if not in main tag list */}
                        {w.localAudio
                          .filter((a) => !w.performers.some((p) => p.slug === a.slug))
                          .map((extra) => (
                            <button
                              key={extra.slug}
                              type="button"
                              onClick={() =>
                                onStartPlaylist(
                                  filteredPlayableTracks.length > 0
                                    ? filteredPlayableTracks
                                    : [{ work: w, track: extra }],
                                  'BWV Index Queue',
                                  { work: w, track: extra }
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-white"
                              style={{ backgroundColor: 'var(--accent)' }}
                            >
                              <Play className="h-2.5 w-2.5" /> {extra.performer} · MP3
                            </button>
                          ))}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Cards */}
      <div className="space-y-3 lg:hidden">
        {pageItems.map((w) => {
          const localBySlug = new Map(w.localAudio.map((a) => [a.slug, a]))
          return (
            <div key={w.id} className="parchment-card min-w-0 rounded-2xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="font-mono-code rounded px-2 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {w.bwv}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {w.dateRaw} {w.key !== 'Unspecified' ? `• ${w.key}` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenWork(w)}
                    className="mt-1 block w-full break-words text-left font-display text-xl font-bold leading-snug hover:underline"
                  >
                    {w.title}
                  </button>
                </div>
                <span
                  className="font-mono-code shrink-0 rounded border px-2 py-0.5 text-xs font-semibold"
                  style={{ borderColor: 'var(--border)' }}
                >
                  {w.difficulty.overall}/9
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {w.localScorePath && (
                  <button
                    type="button"
                    onClick={() => onOpenWork(w)}
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold"
                    style={{ borderColor: 'var(--forest)', color: 'var(--forest)' }}
                  >
                    <FileText className="h-3 w-3" /> Local PDF
                  </button>
                )}
                <a
                  href={w.imslpUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium"
                  style={{ borderColor: 'var(--border)' }}
                >
                  IMSLP <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {w.performers.map((p) => {
                  const localTrack = localBySlug.get(p.slug)
                  if (localTrack) {
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() =>
                          onStartPlaylist(
                            filteredPlayableTracks.length > 0
                              ? filteredPlayableTracks
                              : [{ work: w, track: localTrack }],
                            'BWV Index Queue',
                            { work: w, track: localTrack }
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        <Play className="h-3 w-3" /> {p.name} · MP3
                      </button>
                    )
                  }
                  return (
                    <a
                      key={p.slug}
                      href={p.youtubeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]"
                      style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                    >
                      <span>{p.name}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> ({filtered.length.toLocaleString()} results)
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
          >
            <ChevronLeft className="h-4 w-4" /> Prev
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold disabled:opacity-40"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
          >
            Next <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
