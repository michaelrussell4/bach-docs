import { useState } from 'react'
import {
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  Music,
  Pause,
  Play,
  Star,
  Users,
  X,
} from 'lucide-react'
import type { ActiveTrack, BwvWork, UserRating } from '../types'

interface WorkDetailModalProps {
  work: BwvWork
  userRating?: UserRating
  activeTrack: ActiveTrack | null
  isPlaying: boolean
  onSaveRating: (workId: string, rating: UserRating) => void
  onPlayLocal: (t: ActiveTrack) => void
  onAddToQueue: (t: ActiveTrack) => void
  onClose: () => void
}

export function WorkDetailModal({
  work,
  userRating,
  activeTrack,
  isPlaying,
  onSaveRating,
  onPlayLocal,
  onAddToQueue,
  onClose,
}: WorkDetailModalProps) {
  const [showPdf, setShowPdf] = useState(Boolean(work.localScorePath))
  const [tech, setTech] = useState(userRating?.technical ?? work.difficulty.technical)
  const [mus, setMus] = useState(userRating?.musical ?? work.difficulty.musical)
  const [sr, setSr] = useState(userRating?.sightReading ?? work.difficulty.sightReading)
  const [note, setNote] = useState(userRating?.note ?? '')
  const [savedNotice, setSavedNotice] = useState(false)

  const handleSave = () => {
    onSaveRating(work.id, {
      technical: tech,
      musical: mus,
      sightReading: sr,
      note: note.trim() || undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    })
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 2000)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6 backdrop-blur-sm">
      <div
        className="parchment-card flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
        style={{ borderColor: 'var(--border-strong)' }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 border-b px-4 py-3.5 sm:gap-4 sm:px-5 sm:py-4"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span
                className="font-mono-code rounded-md px-2 py-0.5"
                style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
              >
                {work.bwv}
              </span>
              <span className="rounded-md border px-2 py-0.5" style={{ borderColor: 'var(--border)' }}>
                {work.period}
              </span>
              {work.key !== 'Unspecified' && (
                <span className="rounded-md border px-2 py-0.5" style={{ borderColor: 'var(--border)' }}>
                  {work.key}
                </span>
              )}
              <span className="rounded-md border px-2 py-0.5" style={{ borderColor: 'var(--border)' }}>
                {work.instrumentGroup}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-2xl font-bold leading-snug sm:text-3xl">
              {work.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close work details"
            className="shrink-0 rounded-lg border p-2 hover:opacity-75"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-3.5 sm:p-5">
          {/* Metadata grid */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="parchment-inset min-w-0 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Date Composed
              </div>
              <div className="mt-0.5 break-words text-sm font-semibold">{work.dateRaw}</div>
            </div>
            <div className="parchment-inset min-w-0 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Scoring
              </div>
              <div className="mt-0.5 break-words text-sm font-semibold">{work.scoring}</div>
            </div>
            <div className="parchment-inset min-w-0 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Form / Mood
              </div>
              <div className="mt-0.5 break-words text-sm font-semibold">{work.musicalForm}</div>
            </div>
            <div className="parchment-inset min-w-0 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Liturgical / Context
              </div>
              <div className="mt-0.5 break-words text-sm font-semibold">{work.liturgicalSeason}</div>
            </div>
          </div>

          {work.notes && (
            <div
              className="rounded-xl border px-4 py-3 text-sm"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-canvas)' }}
            >
              <strong className="font-semibold">Scholarly Notes:</strong> {work.notes}
              {work.nbaRef && (
                <span className="ml-2 font-mono-code text-xs" style={{ color: 'var(--text-muted)' }}>
                  (NBA {work.nbaRef})
                </span>
              )}
            </div>
          )}

          {/* Local Audio Recordings */}
          {work.localAudio.length > 0 && (
            <div>
              <h3 className="mb-2 flex items-center gap-2 font-display text-xl font-bold">
                <Music className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                Hosted Local MP3 Recordings (Instant Playback)
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {work.localAudio.map((trk) => (
                  <div
                    key={trk.path}
                    className="flex flex-col items-stretch gap-2.5 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between"
                    style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold">{trk.performer}</div>
                      <div className="truncate text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {trk.title} {trk.duration ? `(${trk.duration})` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {(() => {
                        const isTrkPlaying =
                          isPlaying &&
                          activeTrack?.work.id === work.id &&
                          activeTrack?.track.path === trk.path
                        return (
                          <button
                            type="button"
                            onClick={() => onPlayLocal({ work, track: trk })}
                            className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                            style={{ backgroundColor: isTrkPlaying ? 'var(--forest)' : 'var(--accent)' }}
                          >
                            {isTrkPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                            {isTrkPlaying ? 'Pause' : 'Play'}
                          </button>
                        )
                      })()}
                      <button
                        type="button"
                        onClick={() => onAddToQueue({ work, track: trk })}
                        className="rounded-lg border px-2 py-1.5 text-xs font-semibold"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
                        title="Add to active queue"
                      >
                        + Queue
                      </button>
                      <a
                        href={trk.path}
                        download
                        className="rounded-lg border p-1.5"
                        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
                        title="Download MP3"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Performers */}
          <div>
            <h3 className="mb-2 flex items-center gap-2 font-display text-xl font-bold">
              <Users className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Top Performers for This Piece ({work.performers.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {work.performers.map((p) => {
                const localMatch = work.localAudio.find((a) => a.slug === p.slug)
                if (localMatch) {
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => onPlayLocal({ work, track: localMatch })}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:scale-[1.02]"
                      style={{ backgroundColor: 'var(--accent)' }}
                      title={`Play local MP3 by ${p.name}`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{p.name}</span>
                      <span className="rounded bg-black/20 px-1.5 py-0.5 text-[10px]">MP3</span>
                    </button>
                  )
                }
                return (
                  <a
                    key={p.slug}
                    href={p.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors hover:underline"
                    style={{
                      borderColor: p.verified ? 'var(--forest)' : 'var(--border)',
                      backgroundColor: 'var(--bg-elevated)',
                      color: 'var(--text-primary)',
                    }}
                    title={p.videoTitle || `Listen to ${p.name} on YouTube`}
                  >
                    <span>{p.name}</span>
                    {p.duration && (
                      <span className="font-mono-code text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {p.duration}
                      </span>
                    )}
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Sheet Music & Scholarly Archives */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold">
                <FileText className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                Sheet Music &amp; Scholarly Links
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                {work.localScorePath && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowPdf((v) => !v)}
                      className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      {showPdf ? 'Hide Local PDF' : 'View Local PDF'}
                    </button>
                    <a
                      href={work.localScorePath}
                      download
                      className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <Download className="h-3.5 w-3.5" /> Download PDF
                    </a>
                  </>
                )}
                <a
                  href={work.imslpUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                  style={{ borderColor: 'var(--border)' }}
                >
                  IMSLP Score <ExternalLink className="h-3 w-3" />
                </a>
                {work.bachDigitalUrl && (
                  <a
                    href={work.bachDigitalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    Bach Digital <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                <a
                  href={work.allOfBachUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                  style={{ borderColor: 'var(--border)' }}
                >
                  All of Bach <ExternalLink className="h-3 w-3" />
                </a>
                {work.wikiUrl && (
                  <a
                    href={work.wikiUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <BookOpen className="h-3 w-3" /> Wikipedia
                  </a>
                )}
              </div>
            </div>

            {showPdf && work.localScorePath && (
              <div
                className="overflow-hidden rounded-xl border"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <div
                  className="flex items-center justify-between px-3 py-1.5 text-xs"
                  style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                >
                  <span>Embedded Public-Domain Score — {work.localScoreSource}</span>
                  <a
                    href={work.localScorePath}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline"
                  >
                    Open Fullscreen
                  </a>
                </div>
                <iframe
                  title={`Score PDF for ${work.bwv}`}
                  src={work.localScorePath}
                  className="h-[340px] w-full bg-white sm:h-[460px]"
                />
              </div>
            )}
          </div>

          {/* Interactive Difficulty Rater */}
          <div className="parchment-inset rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold">
                <Star className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                Difficulty Profile &amp; Personal Rater (1–9 Henle Scale)
              </h3>
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Baseline: {work.difficulty.source} ({work.difficulty.overall}/9)
              </span>
            </div>

            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              <label className="block text-xs font-semibold">
                Technical Execution: <span className="font-mono-code text-sm">{tech}/9</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={tech}
                  onChange={(e) => setTech(Number(e.target.value))}
                  className="mt-1.5 w-full accent-amber-700"
                />
              </label>
              <label className="block text-xs font-semibold">
                Polyphonic / Musical Depth: <span className="font-mono-code text-sm">{mus}/9</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={mus}
                  onChange={(e) => setMus(Number(e.target.value))}
                  className="mt-1.5 w-full accent-amber-700"
                />
              </label>
              <label className="block text-xs font-semibold">
                Sight-Reading Challenge: <span className="font-mono-code text-sm">{sr}/9</span>
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={sr}
                  onChange={(e) => setSr(Number(e.target.value))}
                  className="mt-1.5 w-full accent-amber-700"
                />
              </label>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Personal practice note (e.g., fingering tricky in bars 12–16, target tempo 72 bpm)..."
                className="w-full min-w-0 rounded-lg border px-3 py-2 text-xs sm:flex-1"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
              <button
                type="button"
                onClick={handleSave}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {savedNotice ? 'Saved to Browser!' : 'Save My Rating'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
