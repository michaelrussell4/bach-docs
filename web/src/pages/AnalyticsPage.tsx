import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { BwvWork } from '../types'

interface AnalyticsPageProps {
  works: BwvWork[]
}

const PALETTE = ['#9b6a1f', '#245a46', '#7a2626', '#485696', '#b8860b', '#5c4e3e', '#8c5a3c', '#3d5a80']

export function AnalyticsPage({ works }: AnalyticsPageProps) {
  const instData = useMemo(() => {
    const map = new Map<string, number>()
    for (const w of works) map.set(w.instrumentGroup, (map.get(w.instrumentGroup) || 0) + 1)
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
  }, [works])

  const periodData = useMemo(() => {
    const map = new Map<string, number>()
    for (const w of works) map.set(w.period, (map.get(w.period) || 0) + 1)
    return Array.from(map.entries()).map(([name, count]) => ({
      name: name.replace(/\(.*?\)/, '').trim(),
      count,
    }))
  }, [works])

  const keyModeData = useMemo(() => {
    const map = new Map<string, number>()
    for (const w of works) {
      if (w.key === 'Unspecified') continue
      map.set(w.key, (map.get(w.key) || 0) + 1)
    }
    return Array.from(map.entries())
      .map(([key, count]) => ({ key, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 14)
  }, [works])

  const diffByGenre = useMemo(() => {
    const acc = new Map<string, { sumTech: number; sumMus: number; count: number }>()
    for (const w of works) {
      const cur = acc.get(w.instrumentGroup) || { sumTech: 0, sumMus: 0, count: 0 }
      cur.sumTech += w.difficulty.technical
      cur.sumMus += w.difficulty.musical
      cur.count += 1
      acc.set(w.instrumentGroup, cur)
    }
    return Array.from(acc.entries()).map(([genre, v]) => ({
      genre: genre.replace('Solo ', ''),
      Technical: Number((v.sumTech / v.count).toFixed(2)),
      Musical: Number((v.sumMus / v.count).toFixed(2)),
    }))
  }, [works])

  const majorMinorCounts = useMemo(() => {
    let major = 0
    let minor = 0
    let other = 0
    for (const w of works) {
      if (w.mode === 'Major') major++
      else if (w.mode === 'Minor') minor++
      else other++
    }
    return [
      { name: 'Major Keys', value: major },
      { name: 'Minor Keys', value: minor },
      { name: 'Modal / Unspecified', value: other },
    ]
  }, [works])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Bach by the Numbers — Charts &amp; Analytics</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Interactive statistical visualizations derived directly from all {works.length.toLocaleString()} entries in the catalog.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Instrumentation Distribution */}
        <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
          <h2 className="mb-3 font-display text-2xl font-bold">Works by Instrumentation Group</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={instData} layout="vertical" margin={{ left: 6, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={116} tick={{ fontSize: 9 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" name="Works" radius={[0, 6, 6, 0]}>
                  {instData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PALETTE[idx % PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top 14 Musical Keys */}
        <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
          <h2 className="mb-3 font-display text-2xl font-bold">Top 14 Most Frequent Keys</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={keyModeData} margin={{ left: 4, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="key" tick={{ fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={60} />
                <YAxis width={36} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Works" fill="#245a46" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Life Period Output */}
        <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
          <h2 className="mb-3 font-display text-2xl font-bold">Output Across Life Periods</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={periodData} margin={{ left: 10, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 9 }}
                  interval={0}
                  angle={-30}
                  textAnchor="end"
                  height={68}
                  tickFormatter={(v) =>
                    String(v)
                      .replace('Leipzig I: Cantata Cycles', 'Leipzig I: Cantatas')
                      .replace('Leipzig II: Collegium Musicum', 'Leipzig II: Collegium')
                      .replace('Leipzig III: Late Masterworks', 'Leipzig III: Late')
                  }
                />
                <YAxis width={36} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Works" fill="#7a2626" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Technical vs Musical Difficulty by Genre */}
        <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
          <h2 className="mb-3 font-display text-2xl font-bold">Average Technical vs. Musical Difficulty by Genre</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={diffByGenre} margin={{ left: 4, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="genre" tick={{ fontSize: 9 }} interval={0} angle={-28} textAnchor="end" height={66} />
                <YAxis width={32} domain={[0, 9]} tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Technical" fill="#9b6a1f" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Musical" fill="#485696" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Major vs Minor Pie */}
      <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <div className="min-w-0">
            <h2 className="font-display text-2xl font-bold">Major vs. Minor Tonal Balance</h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Despite Bach’s reputation for profound minor-key tragedy (St. Matthew Passion, Chaconne, Toccata &amp; Fugue in D minor), major keys account for the majority of his festive cantatas, suites, and concertos—while modal chorale harmonizations preserve 16th-century Lutheran Dorian and Phrygian melodies.
            </p>
          </div>
          <div className="h-64 min-w-0 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={majorMinorCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="70%" label>
                  {majorMinorCounts.map((entry, idx) => (
                    <Cell key={entry.name} fill={PALETTE[idx]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
