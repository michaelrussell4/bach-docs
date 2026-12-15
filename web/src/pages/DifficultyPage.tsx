import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download, Gauge, RotateCcw, Star, Upload } from 'lucide-react'
import type { BwvWork, UserRating } from '../types'

interface DifficultyPageProps {
  works: BwvWork[]
  userRatings: Record<string, UserRating>
  onOpenWork: (w: BwvWork) => void
  onImportRatings: (next: Record<string, UserRating>) => void
  onResetRatings: () => void
}

const DIFFICULTY_TIERS = [
  { level: '1–3: Beginner / Early Intermediate', min: 1, max: 3.5, desc: 'Notebook for Anna Magdalena Bach, Little Preludes, four-part chorale sight-reading.' },
  { level: '4–5: Intermediate', min: 3.6, max: 5.5, desc: 'Two-Part Inventions, Cello Suite No. 1, WTC I C major Prelude, Orgelbüchlein chorales.' },
  { level: '6–7: Advanced', min: 5.6, max: 7.5, desc: 'Three-Part Sinfonias, French & English Suites, WTC Preludes & Fugues, Toccata & Fugue in D minor.' },
  { level: '8–9: Concert Virtuoso', min: 7.6, max: 9.0, desc: 'Goldberg Variations, Chromatic Fantasia & Fugue, Violin Chaconne, Partita No. 6, Mass in B minor.' },
]

export function DifficultyPage({
  works,
  userRatings,
  onOpenWork,
  onImportRatings,
  onResetRatings,
}: DifficultyPageProps) {
  const [targetMax, setTargetMax] = useState(5)
  const [instFilter, setInstFilter] = useState('Solo Keyboard')

  const instOptions = useMemo(
    () => Array.from(new Set(works.map((w) => w.instrumentGroup))).sort(),
    [works]
  )

  const matchedWorks = useMemo(() => {
    return works
      .filter((w) => {
        if (instFilter !== 'ALL' && w.instrumentGroup !== instFilter) return false
        const eff = userRatings[w.id]
          ? (userRatings[w.id].technical + userRatings[w.id].musical) / 2
          : w.difficulty.overall
        return eff <= targetMax && eff >= Math.max(1, targetMax - 2)
      })
      .sort((a, b) => b.difficulty.overall - a.difficulty.overall)
      .slice(0, 36)
  }, [works, instFilter, targetMax, userRatings])

  const distData = useMemo(() => {
    const counts: Record<number, number> = {}
    for (let i = 1; i <= 9; i++) counts[i] = 0
    for (const w of works) {
      const bucket = Math.min(9, Math.max(1, Math.round(w.difficulty.overall)))
      counts[bucket] += 1
    }
    return Object.entries(counts).map(([grade, count]) => ({
      grade: `Grade ${grade}`,
      count,
    }))
  }, [works])

  const ratedWorks = useMemo(() => {
    return Object.entries(userRatings)
      .map(([id, rating]) => ({
        work: works.find((w) => w.id === id),
        rating,
      }))
      .filter((x): x is { work: BwvWork; rating: UserRating } => Boolean(x.work))
  }, [userRatings, works])

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(userRatings, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'bach-personal-difficulty-ratings.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = (file: File | undefined) => {
    if (!file) return
    file.text().then((txt) => {
      try {
        const parsed = JSON.parse(txt)
        if (parsed && typeof parsed === 'object') {
          onImportRatings(parsed)
        }
      } catch {
        // ignore invalid JSON
      }
    })
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Difficulty Ladder &amp; Personal Rater</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Built on a 1–9 Henle/ABRSM-inspired scale separating <strong>Technical Execution</strong>, <strong>Polyphonic/Musical Depth</strong>, and <strong>Sight-Reading</strong>. Rate any piece inside its detail modal—your ratings save automatically in your browser.
        </p>
      </div>

      {/* Repertoire Tiers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DIFFICULTY_TIERS.map((tier) => (
          <div key={tier.level} className="parchment-card rounded-2xl p-4">
            <div className="font-display text-lg font-bold" style={{ color: 'var(--accent)' }}>
              {tier.level}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {tier.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Find a Piece at My Level */}
      <div className="parchment-card min-w-0 space-y-5 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
              <Gauge className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
              <span>Find Pieces at Your Level (Grade {Math.max(1, targetMax - 2)}–{targetMax}/9)</span>
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Click any piece below to inspect its score, watch performers, or override its difficulty rating.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <select
              value={instFilter}
              onChange={(e) => setInstFilter(e.target.value)}
              className="w-full min-w-0 rounded-xl border px-3 py-2 text-xs font-semibold sm:w-auto"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-canvas)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="ALL">All Instruments</option>
              {instOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>

            <label className="flex w-full min-w-0 items-center gap-2 text-xs font-semibold sm:w-auto">
              <span className="shrink-0">Target Grade: {targetMax}/9</span>
              <input
                type="range"
                min={2}
                max={9}
                value={targetMax}
                onChange={(e) => setTargetMax(Number(e.target.value))}
                className="min-w-0 flex-1 sm:w-32 sm:flex-none accent-amber-700"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {matchedWorks.map((w) => {
            const ur = userRatings[w.id]
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => onOpenWork(w)}
                className="parchment-inset flex w-full min-w-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left transition-transform hover:-translate-y-0.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-code shrink-0 text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                      {w.bwv}
                    </span>
                    <span className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {w.difficulty.source}
                    </span>
                  </div>
                  <div className="truncate text-xs font-semibold">{w.title}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Tech {w.difficulty.technical} • Mus {w.difficulty.musical} • SR {w.difficulty.sightReading}
                  </div>
                </div>
                <span
                  className="font-mono-code shrink-0 rounded-lg border px-2 py-1 text-xs font-bold"
                  style={{
                    borderColor: ur ? 'var(--accent)' : 'var(--border)',
                    color: ur ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  {ur ? ((ur.technical + ur.musical) / 2).toFixed(1) : w.difficulty.overall}/9
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Distribution Chart & My Saved Ratings */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5 lg:col-span-7">
          <h2 className="mb-3 font-display text-2xl font-bold">Catalog Difficulty Distribution (1–9 Scale)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="grade" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Works" fill="#9b6a1f" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="parchment-card flex min-w-0 flex-col justify-between rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
                <Star className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                My Personal Ratings ({ratedWorks.length})
              </h2>
            </div>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              Stored in localStorage. Open any work to rate its technical, musical, and sight-reading challenge.
            </p>
            <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
              {ratedWorks.length === 0 ? (
                <div className="parchment-inset rounded-xl p-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                  No custom ratings yet. Click any piece to rate it!
                </div>
              ) : (
                ratedWorks.map(({ work, rating }) => (
                  <button
                    key={work.id}
                    type="button"
                    onClick={() => onOpenWork(work)}
                    className="parchment-inset flex w-full min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-left"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-mono-code text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                        {work.bwv}
                      </div>
                      <div className="truncate text-xs font-semibold">{work.title}</div>
                      {rating.note && (
                        <div className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          “{rating.note}”
                        </div>
                      )}
                    </div>
                    <span className="font-mono-code text-xs font-bold">
                      {((rating.technical + rating.musical) / 2).toFixed(1)}/9
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={{ borderColor: 'var(--border)' }}
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </button>
            <label
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
              style={{ borderColor: 'var(--border)' }}
            >
              <Upload className="h-3.5 w-3.5" /> Import JSON
              <input
                type="file"
                accept="application/json"
                className="hidden"
                onChange={(e) => handleImportFile(e.target.files?.[0])}
              />
            </label>
            {ratedWorks.length > 0 && (
              <button
                type="button"
                onClick={onResetRatings}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                style={{ borderColor: 'var(--burgundy)', color: 'var(--burgundy)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
