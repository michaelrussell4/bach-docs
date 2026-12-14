import { useEffect, useRef, useState } from 'react'
import {
  CloudRain,
  Disc3,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react'
import { ambientEngine } from '../audio/ambientEngine'
import type { ActiveTrack } from '../types'
import { AmbientMixer } from './AmbientMixer'

interface AudioPlayerBarProps {
  activeTrack: ActiveTrack | null
  playlist: ActiveTrack[]
  playlistLabel: string
  onSelectTrack: (t: ActiveTrack) => void
  onCloseAudio: () => void
  onOpenWork: (workId: string) => void
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function AudioPlayerBar({
  activeTrack,
  playlist,
  playlistLabel,
  onSelectTrack,
  onCloseAudio,
  onOpenWork,
}: AudioPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [shuffle, setShuffle] = useState(false)
  const [repeatMode, setRepeatMode] = useState<'all' | 'one' | 'off'>('all')
  const [showQueue, setShowQueue] = useState(false)
  const [showMixer, setShowMixer] = useState(false)
  const [ambientActive, setAmbientActive] = useState(() => ambientEngine.isAnyActive())

  useEffect(() => {
    return ambientEngine.subscribe(() => {
      setAmbientActive(ambientEngine.isAnyActive())
    })
  }, [])

  useEffect(() => {
    const el = audioRef.current
    if (!el || !activeTrack) return
    el.src = activeTrack.track.path
    el.volume = volume
    el.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
  }, [activeTrack])

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume
    }
  }, [volume])

  const currentIndex = activeTrack
    ? playlist.findIndex(
        (item) =>
          item.work.id === activeTrack.work.id && item.track.path === activeTrack.track.path
      )
    : -1

  const stepTrack = (delta: number, isAutoEnd = false) => {
    if (!playlist.length) return
    if (isAutoEnd && repeatMode === 'one' && audioRef.current) {
      audioRef.current.currentTime = 0
      void audioRef.current.play()
      return
    }
    if (shuffle && playlist.length > 1) {
      let randIdx = currentIndex
      while (randIdx === currentIndex) {
        randIdx = Math.floor(Math.random() * playlist.length)
      }
      onSelectTrack(playlist[randIdx])
      return
    }
    const nextRaw = currentIndex < 0 ? 0 : currentIndex + delta
    if (isAutoEnd && repeatMode === 'off' && nextRaw >= playlist.length) {
      setPlaying(false)
      return
    }
    const nextIdx = (nextRaw + playlist.length) % playlist.length
    onSelectTrack(playlist[nextIdx])
  }

  const togglePlay = () => {
    const el = audioRef.current
    if (!el) return
    if (el.paused) {
      el.play().then(() => setPlaying(true)).catch(() => {})
    } else {
      el.pause()
      setPlaying(false)
    }
  }

  const cycleRepeat = () => {
    setRepeatMode((m) => (m === 'all' ? 'one' : m === 'one' ? 'off' : 'all'))
  }

  if (!activeTrack && !ambientActive) {
    return <audio ref={audioRef} />
  }

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => stepTrack(1, true)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />

      {/* Ambient Soundscape Popover */}
      {showMixer && (
        <div
          className="fixed bottom-20 right-4 z-50 w-[min(92vw,380px)] rounded-2xl border p-4 shadow-2xl backdrop-blur-lg"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent)',
          }}
        >
          <div className="mb-3 flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--border)' }}>
            <div>
              <div className="font-display text-xl font-bold">Ambient Soundscape Mixer</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Blend gentle rain, chirping birds, or warm pink noise beneath Bach
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowMixer(false)}
              className="rounded-lg border p-1"
              style={{ borderColor: 'var(--border)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <AmbientMixer compact />
        </div>
      )}

      {/* Up Next Queue Popover */}
      {showQueue && activeTrack && (
        <div
          className="fixed bottom-20 right-4 z-50 max-h-[60vh] w-[min(92vw,420px)] overflow-hidden rounded-2xl border shadow-2xl flex flex-col"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div
            className="flex items-center justify-between border-b px-4 py-3"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Active Queue ({playlist.length} tracks)
              </div>
              <div className="font-display text-lg font-bold">{playlistLabel}</div>
            </div>
            <button
              type="button"
              onClick={() => setShowQueue(false)}
              className="rounded-lg border p-1"
              style={{ borderColor: 'var(--border)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="overflow-y-auto p-2 space-y-1">
            {playlist.map((item, idx) => {
              const isCur = idx === currentIndex
              return (
                <button
                  key={`${item.work.id}-${item.track.path}-${idx}`}
                  type="button"
                  onClick={() => onSelectTrack(item)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors"
                  style={{
                    backgroundColor: isCur ? 'var(--accent-soft)' : 'transparent',
                    color: isCur ? 'var(--accent)' : 'var(--text-primary)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">
                      <span className="font-mono-code mr-1.5 text-[11px]">{item.work.bwv}</span>
                      {item.work.title}
                    </div>
                    <div className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {item.track.performer}
                    </div>
                  </div>
                  {item.track.duration && (
                    <span className="font-mono-code shrink-0 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {item.track.duration}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Persistent Bottom Player Bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t px-3 py-2.5 shadow-2xl backdrop-blur-lg sm:px-4"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 95%, transparent)',
          borderColor: 'var(--accent)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-4">
          {/* Left: Now Playing Info */}
          {activeTrack ? (
            <div className="flex min-w-0 items-center gap-3 md:max-w-[300px]">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                  playing ? 'animate-spin' : ''
                }`}
                style={{
                  animationDuration: '6s',
                  borderColor: 'var(--accent)',
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                <Disc3 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => onOpenWork(activeTrack.work.id)}
                  className="block truncate text-left text-sm font-semibold hover:underline"
                >
                  <span className="font-mono-code text-xs" style={{ color: 'var(--accent)' }}>
                    {activeTrack.work.bwv}
                  </span>{' '}
                  — {activeTrack.work.title}
                </button>
                <div className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{activeTrack.track.performer}</strong> •{' '}
                  {playlistLabel} ({currentIndex >= 0 ? `${currentIndex + 1}/${playlist.length}` : ''})
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              <CloudRain className="h-4 w-4" /> Ambient Soundscape Active
            </div>
          )}

          {/* Center: Transport & Scrub */}
          {activeTrack && (
            <div className="flex flex-1 items-center gap-2 sm:gap-3 max-w-xl">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShuffle((s) => !s)}
                  aria-label="Toggle shuffle"
                  title="Shuffle"
                  className="rounded-lg p-1.5 transition-colors"
                  style={{ color: shuffle ? 'var(--accent)' : 'var(--text-muted)' }}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepTrack(-1)}
                  aria-label="Previous track"
                  className="rounded-lg p-1.5 hover:opacity-75"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause' : 'Play'}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  aria-label="Next track"
                  className="rounded-lg p-1.5 hover:opacity-75"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={cycleRepeat}
                  aria-label={`Repeat mode: ${repeatMode}`}
                  title={`Repeat: ${repeatMode}`}
                  className="rounded-lg p-1.5 transition-colors"
                  style={{ color: repeatMode !== 'off' ? 'var(--accent)' : 'var(--text-muted)' }}
                >
                  {repeatMode === 'one' ? (
                    <Repeat1 className="h-3.5 w-3.5" />
                  ) : (
                    <Repeat className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <span className="font-mono-code text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => {
                  const t = Number(e.target.value)
                  if (audioRef.current) audioRef.current.currentTime = t
                  setCurrentTime(t)
                }}
                className="h-1.5 flex-1 cursor-pointer accent-amber-700"
              />
              <span className="font-mono-code text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {formatTime(duration)}
              </span>
            </div>
          )}

          {/* Right: Queue, Ambient Mixer, Volume, Close */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMixer((v) => !v)
                setShowQueue(false)
              }}
              className="flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: ambientActive || showMixer ? 'var(--accent)' : 'var(--border)',
                backgroundColor: ambientActive ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                color: ambientActive ? 'var(--accent)' : 'var(--text-secondary)',
              }}
              title="Toggle Rain, Birds & White Noise Mixer"
            >
              <CloudRain className="h-3.5 w-3.5" />
              <span>Ambience</span>
            </button>

            {activeTrack && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowQueue((v) => !v)
                    setShowMixer(false)
                  }}
                  className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold"
                  style={{
                    borderColor: showQueue ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: showQueue ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    color: showQueue ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                  title="Show active playlist queue"
                >
                  <ListMusic className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Queue</span>
                </button>

                <div className="hidden lg:flex items-center gap-1.5">
                  <Volume2 className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="h-1.5 w-16 cursor-pointer accent-amber-700"
                  />
                </div>

                <button
                  type="button"
                  onClick={onCloseAudio}
                  aria-label="Close audio bar"
                  className="rounded-lg p-1.5 hover:opacity-75"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
