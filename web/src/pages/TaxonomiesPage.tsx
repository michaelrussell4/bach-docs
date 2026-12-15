import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { CIRCLE_OF_FIFTHS } from '../data/keysAndTheory'
import type { ActiveTrack, BwvWork } from '../types'

interface TaxonomiesPageProps {
  works: BwvWork[]
  onOpenWork: (w: BwvWork) => void
  onPlayLocal: (t: ActiveTrack) => void
}

type TaxonomyTab = 'form' | 'key' | 'period' | 'liturgical' | 'instrument' | 'mood'

export function TaxonomiesPage({ works, onOpenWork, onPlayLocal }: TaxonomiesPageProps) {
  const [tab, setTab] = useState<TaxonomyTab>('form')
  const [selectedGroup, setSelectedGroup] = useState<string>('')
  const [selectedCircleIdx, setSelectedCircleIdx] = useState<number>(0)

  const groups = useMemo(() => {
    const map = new Map<string, BwvWork[]>()
    for (const w of works) {
      let bucket = w.musicalForm
      if (tab === 'key') bucket = w.key
      else if (tab === 'period') bucket = w.period
      else if (tab === 'liturgical') bucket = w.liturgicalSeason
      else if (tab === 'instrument') bucket = w.instrumentGroup
      else if (tab === 'mood') bucket = w.mood

      const arr = map.get(bucket)
      if (arr) arr.push(w)
      else map.set(bucket, [w])
    }
    return Array.from(map.entries())
      .map(([name, items]) => ({ name, items }))
      .sort((a, b) => b.items.length - a.items.length)
  }, [works, tab])

  const activeGroup = useMemo(() => {
    return groups.find((g) => g.name === selectedGroup) || groups[0]
  }, [groups, selectedGroup])

  const activeCircleKey = CIRCLE_OF_FIFTHS[selectedCircleIdx]

  const matchingCircleWorks = useMemo(() => {
    const maj = activeCircleKey.key.toLowerCase()
    const min = activeCircleKey.relativeMinor.toLowerCase()
    return works.filter((w) => {
      const k = w.key.toLowerCase()
      return k === maj || k === min
    })
  }, [works, activeCircleKey])

  const tabs: { id: TaxonomyTab; label: string }[] = [
    { id: 'form', label: 'By Musical Form' },
    { id: 'key', label: 'Circle of Fifths & Keys' },
    { id: 'period', label: 'By Life Period & City' },
    { id: 'liturgical', label: 'By Liturgical Season' },
    { id: 'instrument', label: 'By Instrumentation' },
    { id: 'mood', label: 'By Mood & Context' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Non-BWV Musical Taxonomies</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Reorganize Bach’s entire oeuvre outside Wolfgang Schmieder’s BWV numbering—by Baroque musical form, tonal key architecture, liturgical feast, life city, instrumentation, or listening mood.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const active = tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id)
                setSelectedGroup('')
              }}
              className="rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: active ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Interactive Circle of Fifths Wheel when Key tab active */}
      {tab === 'key' && (
        <div className="parchment-card grid gap-6 rounded-3xl p-4 sm:p-6 lg:grid-cols-12 lg:items-center">
          <div className="flex min-w-0 justify-center lg:col-span-5">
            <svg viewBox="0 0 340 340" className="h-auto w-full max-w-[280px] sm:max-w-[320px] select-none">
              <circle cx="170" cy="170" r="155" fill="var(--bg-elevated)" stroke="var(--border-strong)" strokeWidth="2" />
              <circle cx="170" cy="170" r="95" fill="var(--bg-surface)" stroke="var(--border)" strokeWidth="1.5" />
              <text x="170" y="162" textAnchor="middle" fill="var(--accent)" fontSize="14" fontWeight="bold" fontFamily="Cormorant Garamond, serif">
                24-Key Wheel
              </text>
              <text x="170" y="182" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">
                {activeCircleKey.key} / {activeCircleKey.relativeMinor}
              </text>
              {CIRCLE_OF_FIFTHS.map((item, idx) => {
                const angle = ((idx * 30 - 90) * Math.PI) / 180
                const ox = 170 + 125 * Math.cos(angle)
                const oy = 170 + 125 * Math.sin(angle)
                const isSel = idx === selectedCircleIdx
                return (
                  <g
                    key={item.key}
                    onClick={() => {
                      setSelectedCircleIdx(idx)
                      setSelectedGroup(item.key)
                    }}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={ox}
                      cy={oy}
                      r={isSel ? 22 : 18}
                      fill={isSel ? 'var(--accent)' : 'var(--bg-surface)'}
                      stroke={isSel ? 'var(--accent)' : 'var(--border-strong)'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={ox}
                      y={oy + 4}
                      textAnchor="middle"
                      fill={isSel ? '#ffffff' : 'var(--text-primary)'}
                      fontSize="10"
                      fontWeight="700"
                    >
                      {item.short}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          <div className="min-w-0 space-y-4 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code rounded-lg px-2.5 py-1 text-xs font-bold text-white" style={{ backgroundColor: 'var(--accent)' }}>
                {activeCircleKey.sharpsFlats}
              </span>
              <h2 className="font-display text-3xl font-bold">
                {activeCircleKey.key} &amp; {activeCircleKey.relativeMinor}
              </h2>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <strong>Baroque Affekt:</strong> {activeCircleKey.affect}
            </p>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Landmark Examples
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {activeCircleKey.landmarkWorks.map((lw) => (
                  <span key={lw} className="parchment-inset rounded-lg px-2.5 py-1 text-xs font-medium">
                    {lw}
                  </span>
                ))}
              </div>
            </div>
            <div className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              {matchingCircleWorks.length} works in {activeCircleKey.key} or {activeCircleKey.relativeMinor} found below
            </div>
          </div>
        </div>
      )}

      {/* Group Chips + Selected Works */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-2 lg:col-span-4">
          {groups.map((g) => {
            const isActive = activeGroup?.name === g.name
            return (
              <button
                key={g.name}
                type="button"
                onClick={() => setSelectedGroup(g.name)}
                className="flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors"
                style={{
                  borderColor: isActive ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: isActive ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                }}
              >
                <span className="truncate pr-2">{g.name}</span>
                <span className="font-mono-code shrink-0 rounded-md px-2 py-0.5 text-[11px]" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                  {g.items.length}
                </span>
              </button>
            )
          })}
        </div>

        <div className="min-w-0 lg:col-span-8">
          {activeGroup && (
            <div className="parchment-card min-w-0 rounded-2xl p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border)' }}>
                <h2 className="font-display text-2xl font-bold">{activeGroup.name}</h2>
                <span className="font-mono-code shrink-0 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  {activeGroup.items.length} works
                </span>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {activeGroup.items.slice(0, 40).map((w) => (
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
                        {w.bwv} • {w.dateRaw}
                      </div>
                      <div className="truncate text-xs font-semibold">{w.title}</div>
                      <div className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {w.key} • Diff {w.difficulty.overall}/9
                      </div>
                    </button>
                    {w.localAudio.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onPlayLocal({ work: w, track: w.localAudio[0] })}
                        className="shrink-0 rounded-lg p-1.5 text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                        title="Play MP3"
                      >
                        <Play className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {activeGroup.items.length > 40 && (
                <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                  Showing first 40 of {activeGroup.items.length} works in this category. Use the BWV Index page to search all entries.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
