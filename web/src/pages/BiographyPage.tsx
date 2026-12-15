import { useEffect, useRef, useState } from 'react'
import { Coins, ExternalLink, Heart, Image as ImageIcon, MapPin, Users, X } from 'lucide-react'
import {
  BACH_CHILDREN,
  BACH_FAMILY_TREE,
  BACH_MARRIAGES,
  BIO_CHAPTERS,
  type FamilyMember,
} from '../data/biography'
import type { BwvWork, GalleryItem } from '../types'

interface BiographyPageProps {
  works: BwvWork[]
  gallery: GalleryItem[]
  onOpenWork: (w: BwvWork) => void
}

export function BiographyPage({ works, gallery, onOpenWork }: BiographyPageProps) {
  const [activeChapterId, setActiveChapterId] = useState(BIO_CHAPTERS[0].id)
  const [selectedFamily, setSelectedFamily] = useState<FamilyMember>(
    BACH_FAMILY_TREE.find((f) => f.highlight) || BACH_FAMILY_TREE[0]
  )
  const [childFilter, setChildFilter] = useState<'all' | 'maria-barbara' | 'anna-magdalena' | 'survived'>('all')
  const [detailPulse, setDetailPulse] = useState(false)
  const [galleryCat, setGalleryCat] = useState('ALL')
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null)
  const familyTreeRef = useRef<HTMLElement | null>(null)
  const pulseTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current)
    }
  }, [])

  const chapter = BIO_CHAPTERS.find((c) => c.id === activeChapterId) || BIO_CHAPTERS[0]
  const galleryCats = ['ALL', ...Array.from(new Set(gallery.map((g) => g.category)))]
  const filteredGallery =
    galleryCat === 'ALL' ? gallery : gallery.filter((g) => g.category === galleryCat)

  const filteredChildren = BACH_CHILDREN.filter((child) => {
    if (childFilter === 'maria-barbara') return child.mother === 'maria-barbara'
    if (childFilter === 'anna-magdalena') return child.mother === 'anna-magdalena'
    if (childFilter === 'survived') return child.survived
    return true
  })

  const selectFamilyById = (familyId?: string) => {
    if (!familyId) return
    const match = BACH_FAMILY_TREE.find((f) => f.id === familyId)
    if (!match) return
    setSelectedFamily(match)
    familyTreeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setDetailPulse(true)
    if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current)
    pulseTimerRef.current = window.setTimeout(() => setDetailPulse(false), 1200)
  }

  const openByBwv = (bwv: string) => {
    const found = works.find((w) => w.bwv === bwv)
    if (found) onOpenWork(found)
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Personal History, Dynasty &amp; Visual Gallery</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Follow Johann Sebastian Bach’s life across eight Thuringian and Saxon chapters, explore seven generations of the musical Bach dynasty, and inspect public-domain portraits, churches, and autograph manuscripts.
        </p>
      </div>

      {/* Interactive 8-Chapter Biography */}
      <section className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {BIO_CHAPTERS.map((c) => {
            const active = c.id === chapter.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveChapterId(c.id)}
                className="rounded-xl border px-3 py-2 text-left text-xs transition-all"
                style={{
                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                }}
              >
                <div className="font-mono-code text-[10px] font-bold" style={{ color: 'var(--accent)' }}>
                  {c.years}
                </div>
                <div className="font-semibold">{c.city}</div>
              </button>
            )
          })}
        </div>

        <div className="parchment-card rounded-3xl p-4 sm:p-8 space-y-6">
          <div className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-end sm:justify-between" style={{ borderColor: 'var(--border)' }}>
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                <MapPin className="h-3.5 w-3.5" /> {chapter.city} • {chapter.years}
              </div>
              <h2 className="mt-1 font-display text-3xl font-bold sm:text-4xl">{chapter.period}</h2>
              <div className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                {chapter.role} — Patron: {chapter.patron}
              </div>
            </div>
            <div className="parchment-inset flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs">
              <Coins className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
              <div>
                <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Compensation
                </div>
                <div className="font-semibold">{chapter.salary}</div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <p className="text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-primary)' }}>
                {chapter.summary}
              </p>
              <ul className="space-y-2">
                {chapter.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Signature Works of This Chapter
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {chapter.keyWorks.map((kw) => (
                    <button
                      key={kw.bwv}
                      type="button"
                      onClick={() => openByBwv(kw.bwv)}
                      className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors hover:underline"
                      style={{
                        borderColor: 'var(--accent)',
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      {kw.bwv} — {kw.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <div
                className="rounded-2xl border p-5"
                style={{ borderColor: 'var(--burgundy)', backgroundColor: 'var(--bg-elevated)' }}
              >
                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--burgundy)' }}>
                  Biographical Vignette
                </div>
                <h3 className="mt-1 font-display text-2xl font-bold">{chapter.anecdoteTitle}</h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {chapter.anecdoteBody}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Generation Family Tree */}
      <section ref={familyTreeRef} className="scroll-mt-24 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5" style={{ color: 'var(--accent)' }} />
          <h2 className="font-display text-3xl font-bold">Seven Generations of the Bach Musical Dynasty</h2>
        </div>
        <div className="parchment-card space-y-6 rounded-3xl p-4 sm:p-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-3 lg:col-span-8">
              {[1, 2, 3, 4, 5, 6, 7].map((gen) => {
                const members = BACH_FAMILY_TREE.filter((m) => m.generation === gen)
                return (
                  <div key={gen} className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <span className="font-mono-code w-16 shrink-0 text-[11px] font-bold uppercase" style={{ color: 'var(--text-muted)' }}>
                      Gen {gen}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {members.map((m) => {
                        const active = selectedFamily.id === m.id
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedFamily(m)}
                            className="rounded-xl border px-3 py-1.5 text-left text-xs transition-all"
                            style={{
                              borderColor: m.highlight || active ? 'var(--accent)' : 'var(--border)',
                              backgroundColor: m.highlight
                                ? 'var(--accent)'
                                : active
                                ? 'var(--accent-soft)'
                                : 'var(--bg-elevated)',
                              color: m.highlight ? '#ffffff' : 'var(--text-primary)',
                            }}
                          >
                            <div className="font-bold">{m.name}</div>
                            <div className="text-[10px] opacity-80">{m.dates}</div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>

            <div
              data-testid="family-detail-card"
              className={`parchment-inset rounded-2xl p-5 transition-all duration-300 lg:col-span-4 ${
                detailPulse ? 'ring-2 ring-[var(--accent)] shadow-lg' : ''
              }`}
            >
              <div className="font-mono-code text-xs font-semibold uppercase" style={{ color: 'var(--accent)' }}>
                Generation {selectedFamily.generation} • {selectedFamily.dates}
              </div>
              <h3 className="mt-1 font-display text-2xl font-bold">{selectedFamily.name}</h3>
              <div className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {selectedFamily.relation} ({selectedFamily.city})
              </div>
              {selectedFamily.childrenSummary && (
                <div
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent)',
                  }}
                >
                  <Users className="h-3 w-3 shrink-0" />
                  <span>{selectedFamily.childrenSummary}</span>
                </div>
              )}
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {selectedFamily.notes}
              </p>
            </div>
          </div>

          {/* Why Two Wives & All 20 Children Grid */}
          <div
            data-testid="bach-children-section"
            className="space-y-5 border-t pt-6"
            style={{ borderColor: 'var(--border)' }}
          >
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  <Heart className="h-3.5 w-3.5" /> Two Marriages • 20 Children • 10 Reached Adulthood
                </div>
                <h3 className="mt-0.5 font-display text-2xl font-bold sm:text-3xl">
                  Why Two Wives &amp; 20 Children? — Bach’s Household Grid
                </h3>
                <p className="mt-1 max-w-3xl text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Bach did not have two wives simultaneously—his first wife, Maria Barbara, died suddenly at age 35 in 1720 while he was away in Carlsbad, leaving him widowed with four young children. Seventeen months later he married court soprano Anna Magdalena Wilcke. Because 18th-century infant mortality claimed half their newborns, only 10 of Bach’s 20 children survived to adulthood—including four major composers.
                </p>
              </div>
            </div>

            {/* Balanced 2-Column Marriage Comparison */}
            <div className="grid gap-4 md:grid-cols-2">
              {BACH_MARRIAGES.map((m) => {
                const isFirst = m.id === 'maria-barbara'
                const accentVar = isFirst ? 'var(--accent)' : 'var(--burgundy)'
                return (
                  <div
                    key={m.id}
                    className="parchment-inset flex flex-col justify-between gap-3 rounded-2xl p-4"
                    style={{ borderColor: childFilter === m.id ? accentVar : 'var(--border)' }}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className="font-mono-code rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
                          style={{ backgroundColor: accentVar }}
                        >
                          {m.years}
                        </span>
                        <span className="text-xs font-bold" style={{ color: accentVar }}>
                          {m.totalChildren} children • {m.survivedToAdulthood} survived • {m.diedYoung} died young
                        </span>
                      </div>
                      <h4 className="font-display text-xl font-bold">{m.spouse}</h4>
                      <p className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                        {m.summary}
                      </p>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        {m.whyNote}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setChildFilter(childFilter === m.id ? 'all' : m.id)}
                        className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors"
                        style={{
                          borderColor: accentVar,
                          backgroundColor: childFilter === m.id ? accentVar : 'var(--bg-surface)',
                          color: childFilter === m.id ? '#ffffff' : accentVar,
                        }}
                      >
                        {childFilter === m.id ? `Showing ${m.totalChildren} Children` : `Filter ${m.totalChildren} Children`}
                      </button>
                      <button
                        type="button"
                        data-testid={`inspect-in-tree-${m.id}`}
                        onClick={() => selectFamilyById(m.familyId)}
                        className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors hover:underline"
                        style={{
                          borderColor: 'var(--border)',
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        View in Tree ↑
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Children Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all' as const, label: `All ${BACH_CHILDREN.length} Children` },
                { id: 'maria-barbara' as const, label: 'Maria Barbara (7)' },
                { id: 'anna-magdalena' as const, label: 'Anna Magdalena (13)' },
                { id: 'survived' as const, label: 'Survived to Adulthood (10)' },
              ].map((pill) => {
                const active = childFilter === pill.id
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setChildFilter(pill.id)}
                    className="rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {pill.label}
                  </button>
                )
              })}
            </div>

            {/* Even 4-Column Responsive Children Grid */}
            <div data-testid="bach-children-grid" className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredChildren.map((child) => {
                const isFirstMother = child.mother === 'maria-barbara'
                const isComposer = Boolean(child.isComposer && child.familyId)
                const isSelectedInTree = Boolean(child.familyId && selectedFamily.id === child.familyId)
                const cardContent = (
                  <>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono-code text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>
                        #{child.order} • {child.dates}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: child.isComposer
                            ? 'var(--accent)'
                            : child.survived
                            ? 'rgba(36, 90, 70, 0.14)'
                            : 'var(--bg-elevated)',
                          color: child.isComposer
                            ? '#ffffff'
                            : child.survived
                            ? 'var(--forest)'
                            : 'var(--text-muted)',
                        }}
                      >
                        {child.isComposer ? 'Composer' : child.survived ? 'Adulthood' : 'Died Young'}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-base font-bold leading-snug">{child.name}</div>
                    <div
                      className="mt-0.5 text-[10px] font-semibold"
                      style={{ color: isFirstMother ? 'var(--accent)' : 'var(--burgundy)' }}
                    >
                      Mother: {child.motherLabel}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug" style={{ color: 'var(--text-secondary)' }}>
                      {child.note}
                    </p>
                  </>
                )

                return isComposer ? (
                  <button
                    key={child.order}
                    type="button"
                    onClick={() => selectFamilyById(child.familyId)}
                    className="flex flex-col justify-between rounded-xl border p-3 text-left transition-all hover:-translate-y-0.5"
                    style={{
                      borderColor: isSelectedInTree ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: isSelectedInTree ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    }}
                    title="Select in the 7-generation family tree above"
                  >
                    <div>{cardContent}</div>
                  </button>
                ) : (
                  <div
                    key={child.order}
                    className="flex flex-col justify-between rounded-xl border p-3 text-left"
                    style={{
                      borderColor: 'var(--border)',
                      backgroundColor: 'var(--bg-surface)',
                    }}
                  >
                    <div>{cardContent}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Portraits, Historical Places & Manuscripts Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-3xl font-bold">Portraits, Churches &amp; Autograph Gallery</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {galleryCats.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGalleryCat(cat)}
                className="rounded-lg border px-3 py-1 text-xs font-semibold"
                style={{
                  borderColor: galleryCat === cat ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: galleryCat === cat ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: galleryCat === cat ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className="parchment-card group overflow-hidden rounded-2xl text-left transition-transform hover:-translate-y-0.5"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-black/10">
                <img
                  src={item.src}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                  <span>{item.category}</span>
                  <span>{item.year}</span>
                </div>
                <h3 className="mt-1 font-display text-xl font-bold">{item.title}</h3>
                <p className="mt-1 text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="parchment-card max-w-3xl overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: 'var(--border)' }}>
              <div>
                <div className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  {lightbox.category} • {lightbox.location} ({lightbox.year})
                </div>
                <div className="font-display text-xl font-bold">{lightbox.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-lg border p-1.5"
                style={{ borderColor: 'var(--border)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img src={lightbox.src} alt={lightbox.title} className="max-h-[65vh] w-full object-contain bg-black/90" />
            <div className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span>{lightbox.caption}</span>
              {lightbox.commonsPage && (
                <a
                  href={lightbox.commonsPage}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline"
                  style={{ color: 'var(--accent)' }}
                >
                  Wikimedia Commons <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
