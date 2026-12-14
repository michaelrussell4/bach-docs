import { useMemo, useRef, useState } from 'react'
import {
  Award,
  CheckCircle2,
  Compass,
  HelpCircle,
  Laugh,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  Volume2,
  XCircle,
} from 'lucide-react'
import {
  BACH_ARCHETYPES,
  BACH_JOKES,
  BACH_PERSONALITY_QUESTIONS,
  BACH_TRIVIA_QUESTIONS,
  type BachArchetype,
} from '../data/funContent'
import type { ActiveTrack, BwvWork } from '../types'

interface FunPageProps {
  works: BwvWork[]
  audioTracks: ActiveTrack[]
  onStartPlaylist: (tracks: ActiveTrack[], label: string, startTrack?: ActiveTrack) => void
}

type FunTab = 'jokes' | 'quiz' | 'personality'
type QuizMode = 'audio' | 'trivia'

const LAUGH_STORAGE_KEY = 'bach_docs_joke_laughs_v1'

export function FunPage({ works, audioTracks, onStartPlaylist }: FunPageProps) {
  const [tab, setTab] = useState<FunTab>('jokes')

  // --- Jokes State ---
  const [jokeCategory, setJokeCategory] = useState<string>('ALL')
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0)
  const [laughs, setLaughs] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(LAUGH_STORAGE_KEY)
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })

  const filteredJokes = useMemo(
    () =>
      jokeCategory === 'ALL'
        ? BACH_JOKES
        : BACH_JOKES.filter((j) => j.category === jokeCategory),
    [jokeCategory]
  )

  const addLaugh = (id: string) => {
    setLaughs((prev) => {
      const next = { ...prev, [id]: (prev[id] || 0) + 1 }
      try {
        localStorage.setItem(LAUGH_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const pickRandomJoke = () => {
    const next = Math.floor(Math.random() * BACH_JOKES.length)
    setSpotlightIdx(next)
  }

  // --- Quiz State ---
  const [quizMode, setQuizMode] = useState<QuizMode>('audio')
  const [roundSeed, setRoundSeed] = useState(1)
  const [qIdx, setQIdx] = useState(0)
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null)
  const [quizScore, setQuizScore] = useState(0)
  const [quizDone, setQuizDone] = useState(false)
  const [previewPlaying, setPreviewPlaying] = useState(false)
  const previewAudioRef = useRef<HTMLAudioElement | null>(null)

  const audioQuizQuestions = useMemo(() => {
    // Build 6 clean "Name That Piece" questions from distinct BWV tracks
    const uniqueByBwv = new Map<string, ActiveTrack>()
    for (const t of audioTracks) {
      if (!uniqueByBwv.has(t.work.bwv)) uniqueByBwv.set(t.work.bwv, t)
    }
    const pool = Array.from(uniqueByBwv.values())
    if (pool.length < 4) return []

    // Deterministic-ish shuffle seeded by roundSeed
    const shuffled = [...pool].sort(
      (a, b) =>
        ((a.work.bwvSort * 31 + roundSeed * 17) % 97) -
        ((b.work.bwvSort * 31 + roundSeed * 17) % 97)
    )
    const picks = shuffled.slice(0, Math.min(6, shuffled.length))
    return picks.map((target, idx) => {
      const distractors = pool
        .filter((x) => x.work.bwv !== target.work.bwv)
        .sort(
          (a, b) =>
            ((a.work.bwvSort + idx * 13 + roundSeed * 7) % 53) -
            ((b.work.bwvSort + idx * 13 + roundSeed * 7) % 53)
        )
        .slice(0, 3)
      const options = [target, ...distractors].sort((a, b) => a.work.bwvSort - b.work.bwvSort)
      const correctIndex = options.findIndex((o) => o.work.bwv === target.work.bwv)
      return { target, options, correctIndex }
    })
  }, [audioTracks, roundSeed])

  const triviaQuestions = useMemo(() => {
    return [...BACH_TRIVIA_QUESTIONS]
      .sort(
        (a, b) =>
          ((a.id.charCodeAt(1) * 19 + roundSeed * 11) % 37) -
          ((b.id.charCodeAt(1) * 19 + roundSeed * 11) % 37)
      )
      .slice(0, 8)
  }, [roundSeed])

  const totalQuizQ = quizMode === 'audio' ? audioQuizQuestions.length : triviaQuestions.length

  const stopPreview = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause()
      setPreviewPlaying(false)
    }
  }

  const togglePreview = (src: string) => {
    const el = previewAudioRef.current
    if (!el) return
    if (!el.paused && el.src.endsWith(src.replace('./', '/'))) {
      el.pause()
      setPreviewPlaying(false)
      return
    }
    el.src = src
    el.currentTime = 12 // Jump past any silent lead-in
    el.play()
      .then(() => setPreviewPlaying(true))
      .catch(() => setPreviewPlaying(false))
  }

  const handleAnswer = (choiceIdx: number, isCorrect: boolean) => {
    if (selectedChoice !== null) return
    setSelectedChoice(choiceIdx)
    if (isCorrect) setQuizScore((s) => s + 1)
  }

  const nextQuestion = () => {
    stopPreview()
    setSelectedChoice(null)
    if (qIdx + 1 >= totalQuizQ) {
      setQuizDone(true)
    } else {
      setQIdx((i) => i + 1)
    }
  }

  const restartQuiz = (mode?: QuizMode) => {
    stopPreview()
    if (mode) setQuizMode(mode)
    setRoundSeed((s) => s + 1)
    setQIdx(0)
    setSelectedChoice(null)
    setQuizScore(0)
    setQuizDone(false)
  }

  // --- Personality Test State ---
  const [persAnswers, setPersAnswers] = useState<Record<string, number>>({})

  const personalityResult = useMemo(() => {
    const answered = BACH_PERSONALITY_QUESTIONS.filter((q) => persAnswers[q.id] !== undefined)
    if (answered.length < BACH_PERSONALITY_QUESTIONS.length) return null

    let totalPts = 0
    const maxPts = BACH_PERSONALITY_QUESTIONS.length * 15
    const tally: Record<BachArchetype['id'], number> = {
      contrapuntist: 0,
      virtuoso: 0,
      devotional: 0,
      coffeehouse: 0,
    }
    for (const q of BACH_PERSONALITY_QUESTIONS) {
      const opt = q.options[persAnswers[q.id]]
      if (opt) {
        totalPts += opt.devotionPoints
        tally[opt.archetype] += 1
      }
    }
    const pct = Math.min(100, Math.round((totalPts / maxPts) * 100))
    const topArchKey = (Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0] ||
      'contrapuntist') as BachArchetype['id']
    return {
      pct,
      archetype: BACH_ARCHETYPES[topArchKey],
    }
  }, [persAnswers])

  const playMatchedWork = (bwv: string) => {
    const match = audioTracks.find((t) => t.work.bwv === bwv) || audioTracks[0]
    if (match) {
      onStartPlaylist(audioTracks, 'Personality Match', match)
    }
  }

  const spotlightJoke = BACH_JOKES[spotlightIdx] || BACH_JOKES[0]

  return (
    <div className="space-y-8">
      <audio ref={previewAudioRef} onEnded={() => setPreviewPlaying(false)} />

      <div>
        <h1 className="font-display text-4xl font-bold">Jokes, Quizzes &amp; Bach Personality Test</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
          Take a lighter tour through Leipzig—laugh at Baroque puns, test your ears in the Name-That-Piece audio quiz, and discover your Bach personality archetype.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'jokes' as const, label: 'Jokes & Puns', icon: Laugh },
          { id: 'quiz' as const, label: 'Name That Piece & Trivia Quiz', icon: HelpCircle },
          { id: 'personality' as const, label: 'Bach Personality Test', icon: Compass },
        ].map(({ id, label, icon: Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                stopPreview()
                setTab(id)
              }}
              className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                color: active ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          )
        })}
      </div>

      {/* TAB 1: JOKES & PUNS */}
      {tab === 'jokes' && (
        <div className="space-y-6">
          <div className="parchment-card rounded-3xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                <Sparkles className="h-3.5 w-3.5" /> Joke Spotlight • {spotlightJoke.category}
              </span>
              <button
                type="button"
                onClick={pickRandomJoke}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <RefreshCw className="h-3.5 w-3.5" /> Random Joke
              </button>
            </div>
            <p className="font-display text-2xl font-bold leading-snug">{spotlightJoke.setup}</p>
            <p className="text-base font-medium" style={{ color: 'var(--accent)' }}>
              {spotlightJoke.punchline}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'Puns & One-Liners', 'Musician Humor', 'Historical Wit'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setJokeCategory(cat)}
                className="rounded-xl border px-3 py-1.5 text-xs font-semibold"
                style={{
                  borderColor: jokeCategory === cat ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: jokeCategory === cat ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: jokeCategory === cat ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredJokes.map((j) => (
              <div key={j.id} className="parchment-card flex flex-col justify-between rounded-2xl p-5 space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    {j.category}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold leading-snug">{j.setup}</h3>
                  <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {j.punchline}
                  </p>
                </div>
                <div className="flex items-center justify-end border-t pt-2.5" style={{ borderColor: 'var(--border)' }}>
                  <button
                    type="button"
                    onClick={() => addLaugh(j.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-transform active:scale-95"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
                  >
                    <Laugh className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                    <span>Haha ({laughs[j.id] || 0})</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: AUDIO & TRIVIA QUIZ */}
      {tab === 'quiz' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => restartQuiz('audio')}
                className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
                style={{
                  borderColor: quizMode === 'audio' ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: quizMode === 'audio' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: quizMode === 'audio' ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                Ear Challenge: Name That Piece
              </button>
              <button
                type="button"
                onClick={() => restartQuiz('trivia')}
                className="rounded-xl border px-3.5 py-2 text-xs font-semibold"
                style={{
                  borderColor: quizMode === 'trivia' ? 'var(--accent)' : 'var(--border)',
                  backgroundColor: quizMode === 'trivia' ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  color: quizMode === 'trivia' ? 'var(--accent)' : 'var(--text-secondary)',
                }}
              >
                Bach History &amp; Trivia
              </button>
            </div>
            <div className="font-mono-code text-xs font-bold" style={{ color: 'var(--accent)' }}>
              Score: {quizScore} / {totalQuizQ}
            </div>
          </div>

          <div className="parchment-card rounded-3xl p-6 sm:p-8">
            {quizDone ? (
              <div className="space-y-4 text-center py-6">
                <Award className="mx-auto h-12 w-12" style={{ color: 'var(--accent)' }} />
                <h2 className="font-display text-3xl font-bold">
                  Final Score: {quizScore} / {totalQuizQ}
                </h2>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {quizScore >= totalQuizQ - 1
                    ? 'Rank: Thomaskantor Laureate — Leipzig herself would offer you the keys to St. Thomas!'
                    : quizScore >= Math.ceil(totalQuizQ * 0.6)
                    ? 'Rank: Köthen Konzertmeister — Sharp ears and deep Baroque knowledge!'
                    : 'Rank: Ohrdruf Moonlight Copyist — Keep listening in the Listening Room!'}
                </p>
                <button
                  type="button"
                  onClick={() => restartQuiz()}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <RefreshCw className="h-4 w-4" /> Play Another Round
                </button>
              </div>
            ) : quizMode === 'audio' && audioQuizQuestions[qIdx] ? (
              (() => {
                const q = audioQuizQuestions[qIdx]
                return (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                      <span>Audio Question {qIdx + 1} of {totalQuizQ}</span>
                      <span>Performed by {q.target.track.performer}</span>
                    </div>
                    <div className="parchment-inset flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
                      <div>
                        <h2 className="font-display text-2xl font-bold">Listen &amp; Identify This Bach Work</h2>
                        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                          Clue: {q.target.work.instrumentGroup} • {q.target.work.key}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => togglePreview(q.target.track.path)}
                        className="inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white"
                        style={{ backgroundColor: 'var(--accent)' }}
                      >
                        {previewPlaying ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        {previewPlaying ? 'Pause Clip' : 'Play Mystery Clip'}
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {q.options.map((opt, idx) => {
                        const isChosen = selectedChoice === idx
                        const isRight = idx === q.correctIndex
                        const showResult = selectedChoice !== null
                        return (
                          <button
                            key={opt.work.bwv}
                            type="button"
                            disabled={showResult}
                            onClick={() => handleAnswer(idx, isRight)}
                            className="flex items-center justify-between gap-2 rounded-xl border p-4 text-left text-xs transition-colors"
                            style={{
                              borderColor: showResult
                                ? isRight
                                  ? 'var(--forest)'
                                  : isChosen
                                  ? 'var(--burgundy)'
                                  : 'var(--border)'
                                : 'var(--border)',
                              backgroundColor: showResult && isRight
                                ? 'var(--accent-soft)'
                                : 'var(--bg-canvas)',
                            }}
                          >
                            <div>
                              <div className="font-mono-code font-bold" style={{ color: 'var(--accent)' }}>
                                {opt.work.bwv}
                              </div>
                              <div className="mt-0.5 text-sm font-semibold">{opt.work.title}</div>
                            </div>
                            {showResult && isRight && <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--forest)' }} />}
                            {showResult && isChosen && !isRight && <XCircle className="h-5 w-5 shrink-0" style={{ color: 'var(--burgundy)' }} />}
                          </button>
                        )
                      })}
                    </div>

                    {selectedChoice !== null && (
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={nextQuestion}
                          className="rounded-xl px-5 py-2 text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          {qIdx + 1 >= totalQuizQ ? 'See Final Score' : 'Next Question →'}
                        </button>
                      </div>
                    )}
                  </div>
                )
              })()
            ) : triviaQuestions[qIdx] ? (
              (() => {
                const q = triviaQuestions[qIdx]
                return (
                  <div className="space-y-5">
                    <div className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                      Trivia Question {qIdx + 1} of {totalQuizQ}
                    </div>
                    <h2 className="font-display text-2xl font-bold leading-snug">{q.question}</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {q.options.map((opt, idx) => {
                        const isChosen = selectedChoice === idx
                        const isRight = idx === q.correctIndex
                        const showResult = selectedChoice !== null
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={showResult}
                            onClick={() => handleAnswer(idx, isRight)}
                            className="flex items-center justify-between gap-2 rounded-xl border p-4 text-left text-sm font-semibold transition-colors"
                            style={{
                              borderColor: showResult
                                ? isRight
                                  ? 'var(--forest)'
                                  : isChosen
                                  ? 'var(--burgundy)'
                                  : 'var(--border)'
                                : 'var(--border)',
                              backgroundColor: showResult && isRight
                                ? 'var(--accent-soft)'
                                : 'var(--bg-canvas)',
                            }}
                          >
                            <span>{opt}</span>
                            {showResult && isRight && <CheckCircle2 className="h-5 w-5 shrink-0" style={{ color: 'var(--forest)' }} />}
                            {showResult && isChosen && !isRight && <XCircle className="h-5 w-5 shrink-0" style={{ color: 'var(--burgundy)' }} />}
                          </button>
                        )
                      })}
                    </div>

                    {selectedChoice !== null && (
                      <div className="parchment-inset flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                          {q.explanation}
                        </p>
                        <button
                          type="button"
                          onClick={nextQuestion}
                          className="shrink-0 rounded-xl px-5 py-2 text-xs font-semibold text-white"
                          style={{ backgroundColor: 'var(--accent)' }}
                        >
                          {qIdx + 1 >= totalQuizQ ? 'See Final Score' : 'Next Question →'}
                        </button>
                      </div>
                    )}
                  </div>
                )
              })()
            ) : null}
          </div>
        </div>
      )}

      {/* TAB 3: PERSONALITY & DEVOTION TEST */}
      {tab === 'personality' && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {BACH_PERSONALITY_QUESTIONS.map((q, qNum) => (
              <div key={q.id} className="parchment-card rounded-2xl p-5 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  Question {qNum + 1} of {BACH_PERSONALITY_QUESTIONS.length}
                </div>
                <h3 className="font-display text-xl font-bold leading-snug">{q.prompt}</h3>
                <div className="space-y-2">
                  {q.options.map((opt, idx) => {
                    const selected = persAnswers[q.id] === idx
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setPersAnswers((p) => ({ ...p, [q.id]: idx }))}
                        className="w-full rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors"
                        style={{
                          borderColor: selected ? 'var(--accent)' : 'var(--border)',
                          backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                          color: selected ? 'var(--accent)' : 'var(--text-primary)',
                        }}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          {personalityResult ? (
            <div className="parchment-card rounded-3xl p-6 sm:p-8" style={{ borderColor: 'var(--accent)' }}>
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="space-y-2 max-w-2xl">
                  <div className="font-mono-code text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                    Bach Devotion Score: {personalityResult.pct}% • {personalityResult.archetype.subtitle}
                  </div>
                  <h2 className="font-display text-3xl font-bold sm:text-4xl">
                    {personalityResult.archetype.title}
                  </h2>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {personalityResult.archetype.description}
                  </p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => playMatchedWork(personalityResult.archetype.matchedBwv)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-semibold text-white"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    <Play className="h-4 w-4" />
                    Play Your Match: {personalityResult.archetype.matchedBwv}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersAnswers({})}
                    className="text-xs font-semibold underline"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Retake Test
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="parchment-inset rounded-2xl p-4 text-center text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Answer all {BACH_PERSONALITY_QUESTIONS.length} questions above to reveal your Bach Devotion Score &amp; Archetype ({Object.keys(persAnswers).length}/{BACH_PERSONALITY_QUESTIONS.length} answered).
            </div>
          )}
        </div>
      )}
    </div>
  )
}
