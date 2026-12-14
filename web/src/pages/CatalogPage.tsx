import { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Filter,
  Music,
  Play,
  Search,
  Video,
} from 'lucide-react'
import type { ActiveTrack, ActiveYouTube, BwvWork, CatalogMeta, UserRating } from '../types'

interface CatalogPageProps {
  works: BwvWork[]
  meta: CatalogMeta | null
  userRatings: Record<string, UserRating>
  onOpenWork: (work: BwvWork) => void
  onPlayLocal: (t: ActiveTrack) => void
  onPlayYouTube: (yt: ActiveYouTube) => void
}

const PAGE_SIZE = 50

const PERFORMER_GROUP_LABELS: Record<BwvWork['performerGroup'], string> = {
  keyboard: 'Keyboard (Gould, Loesser, Schiff, Hewitt, Tureck)',
  organ: 'Organ (Walcha, Alain, Koopman, Biggs, Richter)',
  vocal: 'Vocal / Cantatas (Suzuki, Gardiner, Harnoncourt, Koopman, Richter)',
  cello: 'Solo Cello (Yo-Yo Ma, Casals, Rostropovich, Queyras, Bylsma)',
  violin: 'Solo Violin (Hahn, Milstein, Grumiaux, Podger, Perlman)',
  orchestral: 'Orchestral / Chamber (Pinnock, Café Zimmermann, Freiburger, All of Bach, Akamus)',
}

export function CatalogPage({
  works,
  meta,
  userRatings,
  onOpenWork,
  onPlayLocal,
  onPlayYouTube,
}: CatalogPageProps) {
  const [search, setSearch] = useState('')
  const [chapter, setChapter] = useState('ALL')
  const [period, setPeriod] = useState('ALL')
  const [instGroup, setInstGroup] = useState('ALL')
  const [perfGroupFilter, setPerfGroupFilter] = useState<'AUTO' | BwvWork['performerGroup']>('AUTO')
  const [maxDifficulty, setMaxDifficulty] = useState(9)
  const [onlyAudio, setOnlyAudio] = useState(false)
  const [onlyScore, setOnlyScore] = useState(false)
  const [onlyVerifiedYt, setOnlyVerifiedYt] = useState(false)
  const [sortBy, setSortBy] = useState<'bwv' | 'year' | 'difficulty' | 'title'>('bwv')
  const [page, setPage] = useState(1)

  const chapters = useMemo(
    () => Array.from(new Set(works.map((w) => w.chapter))),
    [works]
  )
  const periods = useMemo(
    () => Array.from(new Set(works.map((w) => w.period))),
    [works]
  )
  const instGroups = useMemo(
    () => Array.from(new Set(works.map((w) => w.instrumentGroup))).sort(),
    [works]
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = works.filter((w) => {
      if (chapter !== 'ALL' && w.chapter !== chapter) return false
      if (period !== 'ALL' && w.period !== period) return false
      if (instGroup !== 'ALL' && w.instrumentGroup !== instGroup) return false
      if (perfGroupFilter !== 'AUTO' && w.performerGroup !== perfGroupFilter) return false
      if (w.difficulty.overall > maxDifficulty) return false
      if (onlyAudio && w.localAudio.length === 0) return false
      if (onlyScore && !w.localScorePath) return false
      if (onlyVerifiedYt && !w.performers.some((p) => p.verified)) return false
      if (q) {
        const hay = `${w.bwv} ${w.title} ${w.key} ${w.scoring} ${w.notes} ${w.musicalForm}`.toLowerCase()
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
  }, [works, search, chapter, period, instGroup, perfGroupFilter, maxDifficulty, onlyAudio, onlyScore, onlyVerifiedYt, sortBy])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  // Determine the 5 performer column headers
  const activeRosterKey: BwvWork['performerGroup'] =
    perfGroupFilter !== 'AUTO' ? perfGroupFilter : 'keyboard'
  const headerRoster = meta?.performerRosters?.[activeRosterKey] ?? [
    { name: 'Glenn Gould', short: 'Gould', slug: 'glenn-gould' },
    { name: 'Arthur Loesser', short: 'Loesser', slug: 'arthur-loesser' },
    { name: 'András Schiff', short: 'Schiff', slug: 'andras-schiff' },
    { name: 'Angela Hewitt', short: 'Hewitt', slug: 'angela-hewitt' },
    { name: 'Rosalyn Tureck', short: 'Tureck', slug: 'rosalyn-tureck' },
  ]

  const resetFilters = () => {
    setSearch('')
    setChapter('ALL')
    setPeriod('ALL')
    setInstGroup('ALL')
    setPerfGroupFilter('AUTO')
    setMaxDifficulty(9)
    setOnlyAudio(false)
    setOnlyScore(false)
    setOnlyVerifiedYt(false)
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-4xl font-bold">Complete BWV Index &amp; Performer Matrix</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Every cataloged Bach composition with Top-5 performer columns, IMSLP &amp; hosted PDFs, local MP3 playback, and difficulty grades.
          </p>
        </div>
        <div className="font-mono-code text-xs font-semibold" style={{ color: 'var(--accent)' }}>
          Showing {filtered.length.toLocaleString()} of {works.length.toLocaleString()} works
        </div>
      </div>

      {/* Filters Panel */}
      <div className="parchment-card space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search BWV (e.g. 988, 1007), title, key, scoring..."
              className="w-full rounded-xl border py-2 pl-9 pr-3 text-sm"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <select
            value={instGroup}
            onChange={(e) => {
              setInstGroup(e.target.value)
              setPage(1)
            }}
            className="rounded-xl border px-3 py-2 text-xs font-medium md:col-span-3"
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
            value={period}
            onChange={(e) => {
              setPeriod(e.target.value)
              setPage(1)
            }}
            className="rounded-xl border px-3 py-2 text-xs font-medium md:col-span-2"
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

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border px-3 py-2 text-xs font-medium md:col-span-2"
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
            className="rounded-xl border px-3 py-2 text-xs font-medium md:col-span-4"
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
            value={perfGroupFilter}
            onChange={(e) => {
              setPerfGroupFilter(e.target.value as typeof perfGroupFilter)
              setPage(1)
            }}
            className="rounded-xl border px-3 py-2 text-xs font-medium md:col-span-4"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg-canvas)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="AUTO">Performer Roster: Auto per Piece (Keyboard header shown)</option>
            {Object.entries(PERFORMER_GROUP_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-3 md:col-span-4">
            <label className="flex flex-1 items-center gap-2 text-xs font-medium">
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
                className="w-full accent-amber-700"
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
            <button
              type="button"
              onClick={() => {
                setOnlyVerifiedYt((v) => !v)
                setPage(1)
              }}
              className="flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: onlyVerifiedYt ? 'var(--forest)' : 'var(--border)',
                backgroundColor: onlyVerifiedYt ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                color: onlyVerifiedYt ? 'var(--forest)' : 'var(--text-secondary)',
              }}
            >
              <Video className="h-3.5 w-3.5" /> Verified YouTube IDs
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

      {/* Desktop Matrix Table */}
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
                <th className="px-3 py-3 font-semibold">BWV</th>
                <th className="px-3 py-3 font-semibold">Title / Key / Year</th>
                <th className="px-2 py-3 font-semibold">Diff</th>
                <th className="px-2 py-3 font-semibold">Score &amp; MP3</th>
                {headerRoster.map((p, i) => (
                  <th key={p.slug} className="px-2 py-3 font-semibold text-center">
                    {perfGroupFilter === 'AUTO' ? `Perf ${i + 1}` : p.short}
                    {perfGroupFilter === 'AUTO' && (
                      <div className="text-[9px] font-normal normal-case opacity-75">
                        e.g. {p.short}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {pageItems.map((w) => {
                const userR = userRatings[w.id]
                const effDiff = userR
                  ? ((userR.technical + userR.musical) / 2).toFixed(1)
                  : w.difficulty.overall.toFixed(1)
                return (
                  <tr
                    key={w.id}
                    className="transition-colors hover:bg-black/[0.025] dark:hover:bg-white/[0.025]"
                  >
                    <td className="px-3 py-2.5 align-top whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenWork(w)}
                        className="font-mono-code rounded px-2 py-0.5 font-semibold hover:underline"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {w.bwv}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 align-top max-w-xs">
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
                    <td className="px-2 py-2.5 align-top whitespace-nowrap">
                      <span
                        className="font-mono-code rounded-md border px-1.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: userR ? 'var(--accent)' : 'var(--border)',
                          color: userR ? 'var(--accent)' : 'var(--text-primary)',
                        }}
                        title={`Technical ${w.difficulty.technical}/9 • Musical ${w.difficulty.musical}/9`}
                      >
                        {effDiff}/9
                      </span>
                    </td>
                    <td className="px-2 py-2.5 align-top whitespace-nowrap">
                      <div className="flex items-center gap-1">
                        {w.localAudio.length > 0 && (
                          <button
                            type="button"
                            onClick={() => onPlayLocal({ work: w, track: w.localAudio[0] })}
                            className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold text-white"
                            style={{ backgroundColor: 'var(--accent)' }}
                            title={`Play local MP3 (${w.localAudio[0].performer})`}
                          >
                            <Play className="h-3 w-3" /> MP3
                          </button>
                        )}
                        {w.localScorePath ? (
                          <button
                            type="button"
                            onClick={() => onOpenWork(w)}
                            className="inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-semibold"
                            style={{
                              borderColor: 'var(--forest)',
                              color: 'var(--forest)',
                            }}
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
                    {w.performers.map((p) => (
                      <td key={p.slug} className="px-1.5 py-2.5 align-top text-center">
                        {p.verified && p.videoId ? (
                          <button
                            type="button"
                            onClick={() =>
                              onPlayYouTube({
                                bwv: w.bwv,
                                title: p.videoTitle || w.title,
                                performer: p.name,
                                videoId: p.videoId!,
                                youtubeUrl: p.youtubeUrl,
                              })
                            }
                            className="inline-flex w-full max-w-[112px] items-center justify-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                            style={{ backgroundColor: 'var(--forest)' }}
                            title={p.videoTitle || p.name}
                          >
                            <Play className="h-2.5 w-2.5 shrink-0" />
                            <span className="truncate">{p.short}</span>
                          </button>
                        ) : (
                          <a
                            href={p.youtubeUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex w-full max-w-[112px] items-center justify-center gap-1 rounded-md border px-1.5 py-1 text-[11px] hover:underline"
                            style={{
                              borderColor: 'var(--border)',
                              color: 'var(--text-secondary)',
                            }}
                            title={`Search YouTube: ${p.name} — ${w.bwv}`}
                          >
                            <span className="truncate">{p.short}</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" />
                          </a>
                        )}
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Cards */}
      <div className="space-y-3 lg:hidden">
        {pageItems.map((w) => (
          <div key={w.id} className="parchment-card rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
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
                  className="mt-1 text-left font-display text-xl font-bold leading-snug hover:underline"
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
              {w.localAudio.length > 0 && (
                <button
                  type="button"
                  onClick={() => onPlayLocal({ work: w, track: w.localAudio[0] })}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <Play className="h-3 w-3" /> MP3 ({w.localAudio[0].performer})
                </button>
              )}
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

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              {w.performers.map((p) =>
                p.verified && p.videoId ? (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() =>
                      onPlayYouTube({
                        bwv: w.bwv,
                        title: p.videoTitle || w.title,
                        performer: p.name,
                        videoId: p.videoId!,
                        youtubeUrl: p.youtubeUrl,
                      })
                    }
                    className="flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold text-white"
                    style={{ backgroundColor: 'var(--forest)' }}
                  >
                    <Play className="h-3 w-3 shrink-0" />
                    <span className="truncate">{p.short}</span>
                  </button>
                ) : (
                  <a
                    key={p.slug}
                    href={p.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px]"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                  >
                    <span className="truncate">{p.short}</span>
                    <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                  </a>
                )
              )}
            </div>
          </div>
        ))}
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
