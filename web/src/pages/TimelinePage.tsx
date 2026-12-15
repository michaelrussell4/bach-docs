import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Calendar, MapPin, Play } from 'lucide-react'
import type { ActiveTrack, BwvWork } from '../types'

interface TimelinePageProps {
  works: BwvWork[]
  onOpenWork: (w: BwvWork) => void
  onPlayLocal: (t: ActiveTrack) => void
}

const PERIOD_COLORS: Record<string, string> = {
  'Early Years (1685–1707)': '#6b705c',
  'Mühlhausen (1707–1708)': '#8c5a3c',
  'Weimar (1708–1717)': '#9b6a1f',
  'Köthen (1717–1723)': '#245a46',
  'Leipzig I: Cantata Cycles (1723–1729)': '#7a2626',
  'Leipzig II: Collegium Musicum (1729–1739)': '#485696',
  'Leipzig III: Late Masterworks (1740–1750)': '#3d2c2e',
}

const YEAR_EVENTS: Record<number, string> = {
  1703: 'Appointed Organist at Neue Kirche, Arnstadt (age 18)',
  1705: '400 km winter walk to Lübeck to hear Dietrich Buxtehude',
  1707: 'Moved to Mühlhausen; married Maria Barbara Bach',
  1708: 'Appointed Court Organist in Weimar; composed early cantatas & organ works',
  1714: 'Promoted to Weimar Konzertmeister; C.P.E. Bach born',
  1717: 'Jailed 26 days in Weimar before becoming Hofkapellmeister at Köthen',
  1720: 'Maria Barbara died while Bach was in Carlsbad; Sei Solo violin autograph',
  1721: 'Dedicated Six Brandenburg Concertos; married Anna Magdalena Wilcke',
  1722: 'Compiled Well-Tempered Clavier Book I',
  1723: 'Installed as Thomaskantor in Leipzig; began First Cantata Cycle',
  1724: 'Premiere of St. John Passion (BWV 245) & Chorale Cantata Cycle',
  1727: 'First performance of St. Matthew Passion (BWV 244) on Good Friday',
  1729: 'Assumed direction of Zimmermann’s Collegium Musicum',
  1733: 'Presented Missa (Kyrie & Gloria of Mass in B minor) in Dresden',
  1734: 'Premiere of the six-part Christmas Oratorio (BWV 248)',
  1741: 'Published Clavier-Übung IV (Goldberg Variations, BWV 988)',
  1747: 'Visited Frederick the Great in Potsdam; composed The Musical Offering',
  1749: 'Completed Mass in B minor (BWV 232); drafted The Art of Fugue',
}

export function TimelinePage({ works, onOpenWork, onPlayLocal }: TimelinePageProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL')
  const [selectedYear, setSelectedYear] = useState<number | null>(null)

  const yearBuckets = useMemo(() => {
    const map = new Map<number, { year: number; count: number; period: string; city: string; works: BwvWork[] }>()
    for (const w of works) {
      if (!w.yearMid || w.yearMid < 1699 || w.yearMid > 1750) continue
      const existing = map.get(w.yearMid)
      if (!existing) {
        map.set(w.yearMid, {
          year: w.yearMid,
          count: 1,
          period: w.period,
          city: w.city,
          works: [w],
        })
      } else {
        existing.count += 1
        existing.works.push(w)
      }
    }
    return Array.from(map.values()).sort((a, b) => a.year - b.year)
  }, [works])

  const filteredBuckets = useMemo(() => {
    return yearBuckets.filter((b) => {
      if (selectedPeriod !== 'ALL' && b.period !== selectedPeriod) return false
      if (selectedYear !== null && b.year !== selectedYear) return false
      return true
    })
  }, [yearBuckets, selectedPeriod, selectedYear])

  const periodKeys = Object.keys(PERIOD_COLORS)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Chronological Composition Timeline (1700–1750)</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Visualize Bach’s astonishing productivity year by year—from the 1723–1725 Leipzig cantata explosion to his contemplative late contrapuntal monuments. Click any bar to filter that year.
        </p>
      </div>

      {/* Interactive Chart */}
      <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedPeriod('ALL')
                setSelectedYear(null)
              }}
              className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
              style={{
                borderColor: selectedPeriod === 'ALL' ? 'var(--accent)' : 'var(--border)',
                backgroundColor: selectedPeriod === 'ALL' ? 'var(--accent-soft)' : 'var(--bg-canvas)',
              }}
            >
              All Years
            </button>
            {periodKeys.map((pk) => (
              <button
                key={pk}
                type="button"
                onClick={() => {
                  setSelectedPeriod(pk)
                  setSelectedYear(null)
                }}
                className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium"
                style={{
                  borderColor: selectedPeriod === pk ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: selectedPeriod === pk ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                }}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PERIOD_COLORS[pk] }} />
                <span>{pk.split('(')[0].trim()}</span>
              </button>
            ))}
          </div>
          {selectedYear && (
            <button
              type="button"
              onClick={() => setSelectedYear(null)}
              className="text-xs font-semibold underline"
              style={{ color: 'var(--accent)' }}
            >
              Clear Year {selectedYear}
            </button>
          )}
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={yearBuckets}
              onClick={(state) => {
                const yr = Number(state?.activeLabel)
                if (yr) setSelectedYear((prev) => (prev === yr ? null : yr))
              }}
            >
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="year" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" name="Compositions" radius={[4, 4, 0, 0]} className="cursor-pointer">
                {yearBuckets.map((entry) => (
                  <Cell
                    key={entry.year}
                    fill={PERIOD_COLORS[entry.period] || '#9b6a1f'}
                    opacity={
                      (selectedPeriod === 'ALL' || entry.period === selectedPeriod) &&
                      (selectedYear === null || entry.year === selectedYear)
                        ? 1
                        : 0.25
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Year-by-Year Feed */}
      <div className="space-y-4">
        {filteredBuckets.map((bucket) => (
          <div key={bucket.year} className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="font-mono-code rounded-xl px-3 py-1 text-lg font-bold text-white"
                  style={{ backgroundColor: PERIOD_COLORS[bucket.period] || 'var(--accent)' }}
                >
                  {bucket.year}
                </span>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold">
                    <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    {bucket.city} — {bucket.period}
                  </div>
                  {YEAR_EVENTS[bucket.year] && (
                    <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--burgundy)' }}>
                      <Calendar className="h-3 w-3" /> {YEAR_EVENTS[bucket.year]}
                    </div>
                  )}
                </div>
              </div>
              <span className="font-mono-code text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                {bucket.count} work{bucket.count === 1 ? '' : 's'}
              </span>
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {bucket.works.slice(0, 18).map((w) => (
                <div
                  key={w.id}
                  className="parchment-inset flex min-w-0 items-center justify-between gap-2 rounded-xl px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() => onOpenWork(w)}
                    className="min-w-0 flex-1 text-left hover:underline"
                  >
                    <div className="font-mono-code text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                      {w.bwv} {w.key !== 'Unspecified' ? `• ${w.key}` : ''}
                    </div>
                    <div className="truncate text-xs font-semibold">{w.title}</div>
                  </button>
                  {w.localAudio.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onPlayLocal({ work: w, track: w.localAudio[0] })}
                      className="shrink-0 rounded-lg p-1.5 text-white"
                      style={{ backgroundColor: 'var(--accent)' }}
                      title="Play local MP3"
                    >
                      <Play className="h-3 w-3" />
                    </button>
                  )}
                </div>
              ))}
              {bucket.works.length > 18 && (
                <div className="flex items-center px-3 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  + {bucket.works.length - 18} more works in {bucket.year} (see BWV Index)
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
