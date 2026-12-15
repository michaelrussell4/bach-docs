import { useMemo, useRef, useState } from 'react'
import { ExternalLink, FileCode2, Music2, ScrollText, Search, Volume2 } from 'lucide-react'
import { HISTORICAL_DOCUMENTS, SCHOLARLY_RESOURCES } from '../data/documents'
import { BACH_MOTIF_NOTES } from '../data/keysAndTheory'

export function ArchivePage() {
  const [docSearch, setDocSearch] = useState('')
  const [docCategory, setDocCategory] = useState('ALL')
  const [activeNoteIdx, setActiveNoteIdx] = useState<number | null>(null)
  const [temperament, setTemperament] = useState<'equal' | 'meantone'>('equal')
  const audioCtxRef = useRef<AudioContext | null>(null)

  const filteredDocs = useMemo(() => {
    const q = docSearch.trim().toLowerCase()
    return HISTORICAL_DOCUMENTS.filter((d) => {
      if (docCategory !== 'ALL' && d.category !== docCategory) return false
      if (q) {
        const hay = `${d.title} ${d.germanTitle} ${d.context} ${d.excerpt} ${d.recipient}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [docSearch, docCategory])

  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      audioCtxRef.current = new Ctx()
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume()
    }
    return audioCtxRef.current
  }

  const playHarpsichordTone = (freq: number, startOffset = 0, dur = 0.55) => {
    const ctx = getAudioCtx()
    const now = ctx.currentTime + startOffset
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain = ctx.createGain()
    const filter = ctx.createBiquadFilter()

    osc1.type = 'sawtooth'
    osc2.type = 'triangle'
    osc1.frequency.setValueAtTime(freq, now)
    osc2.frequency.setValueAtTime(freq * 2, now)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(2600, now)
    filter.frequency.exponentialRampToValueAtTime(650, now + dur)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur)

    osc1.connect(filter)
    osc2.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + dur + 0.05)
    osc2.stop(now + dur + 0.05)
  }

  const playMotifSequence = (variant: 'prime' | 'retrograde' | 'inversion') => {
    let seq = [...BACH_MOTIF_NOTES]
    if (variant === 'retrograde') {
      seq = [...BACH_MOTIF_NOTES].reverse()
    } else if (variant === 'inversion') {
      // Invert intervals around Bb4: Bb4 -> B4 -> Ab4 -> A4
      seq = [
        { label: 'B♭', german: 'B', freq: 466.16, midi: 70 },
        { label: 'B♮', german: 'H', freq: 493.88, midi: 71 },
        { label: 'A♭', german: 'As', freq: 415.3, midi: 68 },
        { label: 'A', german: 'A', freq: 440.0, midi: 69 },
      ]
    }
    seq.forEach((n, idx) => {
      playHarpsichordTone(n.freq, idx * 0.42, 0.5)
      setTimeout(() => setActiveNoteIdx(idx), idx * 420)
    })
    setTimeout(() => setActiveNoteIdx(null), seq.length * 420 + 200)
  }

  const playChordComparison = (keyName: 'C' | 'F#') => {
    const root = keyName === 'C' ? 261.63 : 369.99
    if (temperament === 'equal') {
      // Standard 12-TET major triad (1, 2^(4/12), 2^(7/12))
      ;[1, Math.pow(2, 4 / 12), Math.pow(2, 7 / 12)].forEach((r) =>
        playHarpsichordTone(root * r, 0, 1.3)
      )
    } else {
      // Quarter-comma meantone: pure 5/4 third in C, harsh wolf-shifted third in remote F#
      const ratios = keyName === 'C' ? [1, 1.25, 1.4953] : [1, 1.281, 1.468]
      ratios.forEach((r) => playHarpsichordTone(root * r, 0, 1.3))
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Primary Letters, Documents &amp; B-A-C-H Lab</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Read Bach’s own surviving letters, council disputes, royal dedications, and estate inventory—plus experiment with the cryptographic <strong>B–A–C–H</strong> motif and historical keyboard temperaments using built-in Web Audio synthesis.
        </p>
      </div>

      {/* Interactive B-A-C-H & Temperament Lab */}
      <section className="parchment-card grid gap-6 rounded-3xl p-4 sm:p-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            <Music2 className="h-4 w-4" /> Interactive Web Audio Synth
          </div>
          <h2 className="font-display text-3xl font-bold">The B–A–C–H Signature Motif</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            In German pitch notation, <strong>B</strong> = B♭, <strong>A</strong> = A♮, <strong>C</strong> = C♮, and <strong>H</strong> = B♮. Bach wove his musical monogram into the unfinished final fugue of <em>The Art of Fugue</em> (BWV 1080) and other works.
          </p>

          <div className="grid grid-cols-4 gap-2">
            {BACH_MOTIF_NOTES.map((n, i) => (
              <button
                key={n.label}
                type="button"
                onClick={() => playHarpsichordTone(n.freq)}
                className="rounded-2xl border p-3 text-center transition-all"
                style={{
                  borderColor: activeNoteIdx === i ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: activeNoteIdx === i ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: activeNoteIdx === i ? '#fff' : 'var(--text-primary)',
                }}
              >
                <div className="font-display text-2xl font-bold">{n.label}</div>
                <div className="font-mono-code text-[10px] opacity-80">{n.german}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => playMotifSequence('prime')}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Volume2 className="h-3.5 w-3.5" /> Play Prime (B–A–C–H)
            </button>
            <button
              type="button"
              onClick={() => playMotifSequence('inversion')}
              className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
            >
              Inversion
            </button>
            <button
              type="button"
              onClick={() => playMotifSequence('retrograde')}
              className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
              style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-surface)' }}
            >
              Retrograde (H–C–A–B)
            </button>
          </div>
        </div>

        <div className="parchment-inset min-w-0 space-y-4 rounded-2xl p-4 sm:p-5 lg:col-span-6">
          <h3 className="font-display text-2xl font-bold">Well-Tempered vs. Strict Meantone Lab</h3>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Before Bach’s <em>Well-Tempered Clavier</em>, strict meantone tuning made home keys like C major beatless and sweet—but pushed remote keys like F♯ major painfully out of tune. Switch tuning systems and strike both chords to hear why Bach’s 24-key breakthrough changed music history.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setTemperament('equal')}
              className="rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                borderColor: temperament === 'equal' ? 'var(--accent)' : 'var(--border)',
                backgroundColor: temperament === 'equal' ? 'var(--accent-soft)' : 'var(--bg-surface)',
              }}
            >
              Well-Tempered / Equal (All 24 Keys Usable)
            </button>
            <button
              type="button"
              onClick={() => setTemperament('meantone')}
              className="rounded-xl border px-3 py-2 text-xs font-semibold"
              style={{
                borderColor: temperament === 'meantone' ? 'var(--burgundy)' : 'var(--border)',
                backgroundColor: temperament === 'meantone' ? 'var(--accent-soft)' : 'var(--bg-surface)',
              }}
            >
              Strict Meantone (Wolf Interval in F♯)
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <button
              type="button"
              onClick={() => playChordComparison('C')}
              className="rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--forest)' }}
            >
              Strike C Major Triad
            </button>
            <button
              type="button"
              onClick={() => playChordComparison('F#')}
              className="rounded-xl px-4 py-2.5 text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--burgundy)' }}
            >
              Strike F♯ Major Triad
            </button>
          </div>
        </div>
      </section>

      {/* Primary Historical Letters & Documents */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <ScrollText className="h-5 w-5" style={{ color: 'var(--accent)' }} />
            <h2 className="font-display text-3xl font-bold">Surviving Letters, Contracts &amp; Dedications</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                placeholder="Search letters..."
                className="w-full min-w-0 rounded-xl border py-1.5 pl-8 pr-3 text-xs"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
            {['ALL', 'Letters', 'Official Contracts', 'Dedications', 'Autobiographical'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setDocCategory(c)}
                className="rounded-xl border px-2.5 py-1.5 text-xs font-semibold"
                style={{
                  borderColor: docCategory === c ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: docCategory === c ? 'var(--accent-soft)' : 'var(--bg-surface)',
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredDocs.map((doc) => (
            <article key={doc.id} className="parchment-card flex flex-col justify-between rounded-2xl p-5 space-y-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-code rounded px-2 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
                    {doc.date} • {doc.location}
                  </span>
                  <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {doc.category}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold leading-snug">{doc.title}</h3>
                <div className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                  {doc.germanTitle} — To: {doc.recipient}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {doc.context}
                </p>
                <blockquote
                  className="rounded-xl border-l-4 p-3 text-xs italic leading-relaxed"
                  style={{
                    borderColor: 'var(--accent)',
                    backgroundColor: 'var(--bg-elevated)',
                    color: 'var(--text-primary)',
                  }}
                >
                  {doc.excerpt}
                </blockquote>
              </div>
              <ul className="space-y-1 border-t pt-3 text-xs" style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}>
                {doc.takeaways.map((t) => (
                  <li key={t}>• {t}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Scholarly Directory + Local CLI Guide */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <h2 className="font-display text-3xl font-bold">Essential Bach Research Archives</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {SCHOLARLY_RESOURCES.map((res) => (
              <a
                key={res.name}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="parchment-card group flex flex-col justify-between rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    {res.category}
                  </div>
                  <h3 className="mt-1 flex items-center gap-1.5 font-display text-xl font-bold group-hover:underline">
                    {res.name} <ExternalLink className="h-3.5 w-3.5" />
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {res.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="parchment-card min-w-0 overflow-hidden space-y-3 rounded-2xl p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center gap-2 font-display text-2xl font-bold">
            <FileCode2 className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
            <span>Expand Your Local MP3 &amp; Score Vault</span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            This project ships with a built-in Python CLI (<code className="font-mono-code">bach-docs</code>) powered by <code className="font-mono-code">uv</code>, <code className="font-mono-code">yt-dlp</code>, and <code className="font-mono-code">ffmpeg</code> so you can fetch any additional BWV recording or public-domain PDF directly into your organized local folder:
          </p>
          <pre
            className="font-mono-code max-w-full overflow-x-auto rounded-xl border p-3 text-[11px]"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
          >{`# Download a specific MP3 into web/public/media/audio/
uv run bach-docs fetch-audio --bwv "BWV 1004" --performer "Hilary Hahn"

# Refresh curated public-domain PDFs
uv run bach-docs fetch-scores --max 50

# Re-sync full BWV catalog & YouTube links
uv run bach-docs sync-catalog`}</pre>
        </div>
      </section>
    </div>
  )
}
