import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CloudRain,
  Disc3,
  GripVertical,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Trash2,
  Volume2,
  X,
} from 'lucide-react'
import { ambientEngine } from '../audio/ambientEngine'
import type { ActiveTrack } from '../types'
import { AmbientMixer } from './AmbientMixer'

interface AudioPlayerBarProps {
  activeTrack: ActiveTrack | null
  isPlaying: boolean
  onPlayingChange: (playing: boolean) => void
  onTogglePlay: () => void
  playlist: ActiveTrack[]
  playlistLabel: string
  onSelectTrack: (t: ActiveTrack) => void
  onRemoveFromQueue: (index: number) => void
  onReorderQueue: (fromIndex: number, toIndex: number) => void
  onClearQueue: () => void
  onResetQueue: () => void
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
  isPlaying,
  onPlayingChange,
  onTogglePlay,
  playlist,
  playlistLabel,
  onSelectTrack,
  onRemoveFromQueue,
  onReorderQueue,
  onClearQueue,
  onResetQueue,
  onCloseAudio,
  onOpenWork,
}: AudioPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const loadedPathRef = useRef<string | null>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)
  const [shuffle, setShuffle] = useState(false)
  const [repeatMode, setRepeatMode] = useState<'all' | 'one' | 'off'>('all')
  const [showQueue, setShowQueue] = useState(false)
  const [showMixer, setShowMixer] = useState(false)
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [ambientActive, setAmbientActive] = useState(() => ambientEngine.isAnyActive())

  useEffect(() => {
    return ambientEngine.subscribe(() => {
      setAmbientActive(ambientEngine.isAnyActive())
    })
  }, [])

  useEffect(() => {
    const el = audioRef.current
    if (!el || !activeTrack) return
    if (loadedPathRef.current !== activeTrack.track.path) {
      loadedPathRef.current = activeTrack.track.path
      el.src = activeTrack.track.path
      el.volume = volume
      setCurrentTime(0)
      if (isPlaying) {
        el.play().catch(() => onPlayingChange(false))
      }
    }
  }, [activeTrack])

  useEffect(() => {
    const el = audioRef.current
    if (!el || !activeTrack) return
    if (isPlaying && el.paused) {
      el.play().catch(() => onPlayingChange(false))
    } else if (!isPlaying && !el.paused) {
      el.pause()
    }
  }, [isPlaying, activeTrack])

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
      onPlayingChange(false)
      return
    }
    const nextIdx = (nextRaw + playlist.length) % playlist.length
    onSelectTrack(playlist[nextIdx])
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
        onPause={() => onPlayingChange(false)}
        onPlay={() => onPlayingChange(true)}
      />

      {/* Ambient Soundscape Popover */}
      {showMixer && (
        <div
          className="fixed inset-x-3 bottom-32 z-50 max-h-[66vh] overflow-y-auto rounded-2xl border p-4 shadow-2xl backdrop-blur-lg sm:inset-x-auto sm:right-4 sm:w-[400px] md:bottom-24"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent)',
          }}
        >
          <div className="mb-3 flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--border)' }}>
            <div>
              <div className="font-display text-xl font-bold">Ambient Soundscape Mixer</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                Blend real nature recordings beneath Bach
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

      {/* Full Editable Queue Drawer */}
      {showQueue && activeTrack && (
        <div
          className="fixed inset-x-3 bottom-32 z-50 flex max-h-[62vh] flex-col overflow-hidden rounded-2xl border shadow-2xl sm:inset-x-auto sm:right-4 sm:w-[450px] md:bottom-24"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div
            className="flex items-center justify-between gap-2 border-b px-4 py-3"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Editable Queue ({playlist.length} tracks)
              </div>
              <div className="truncate font-display text-lg font-bold">{playlistLabel}</div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onResetQueue}
                title="Reset to all works in BWV order"
                className="rounded-lg border p-1.5 text-xs hover:opacity-80"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClearQueue}
                title="Clear queue except current track"
                className="rounded-lg border p-1.5 text-xs hover:opacity-80"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)', color: 'var(--burgundy)' }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowQueue(false)}
                className="rounded-lg border p-1.5"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-surface)' }}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {playlist.map((item, idx) => {
              const isCur = idx === currentIndex
              return (
                <div
                  key={`${item.work.id}-${item.track.path}-${idx}`}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null && dragIdx !== idx) {
                      onReorderQueue(dragIdx, idx)
                    }
                    setDragIdx(null)
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs transition-colors"
                  style={{
                    borderColor: isCur ? 'var(--accent)' : 'transparent',
                    backgroundColor: isCur ? 'var(--accent-soft)' : 'transparent',
                  }}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab opacity-45" />
                    <button
                      type="button"
                      onClick={() => onSelectTrack(item)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div
                        className="truncate font-semibold"
                        style={{ color: isCur ? 'var(--accent)' : 'var(--text-primary)' }}
                      >
                        <span className="font-mono-code mr-1.5 text-[11px]">{item.work.bwv}</span>
                        {item.work.title}
                      </div>
                      <div className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {item.track.performer} {item.track.duration ? `• ${item.track.duration}` : ''}
                      </div>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onReorderQueue(idx, idx - 1)}
                      aria-label="Move up"
                      className="rounded p-1 hover:bg-black/5 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === playlist.length - 1}
                      onClick={() => onReorderQueue(idx, idx + 1)}
                      aria-label="Move down"
                      className="rounded p-1 hover:bg-black/5 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFromQueue(idx)}
                      aria-label="Remove from queue"
                      className="rounded p-1 hover:bg-black/5"
                      style={{ color: 'var(--burgundy)' }}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Persistent Bottom Player Bar: Strict non-overlapping grid */}
      <div
        className="fixed inset-x-0 bottom-0 z-40 border-t px-3 py-2.5 shadow-2xl backdrop-blur-lg sm:px-5"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-surface) 96%, transparent)',
          borderColor: 'var(--accent)',
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-2 md:grid-cols-[minmax(0,250px)_minmax(0,1fr)_auto] md:gap-4 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)_auto]">
          {/* Column 1: Now Playing Info (strictly bounded & truncated) */}
          {activeTrack ? (
            <div data-testid="player-track-info" className="flex min-w-0 items-center gap-2.5 overflow-hidden">
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                  isPlaying ? 'animate-spin' : ''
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
              <div className="min-w-0 flex-1 overflow-hidden">
                <button
                  type="button"
                  onClick={() => onOpenWork(activeTrack.work.id)}
                  className="block w-full truncate text-left text-sm font-semibold hover:underline"
                  title={`${activeTrack.work.bwv} — ${activeTrack.work.title}`}
                >
                  <span className="font-mono-code text-xs" style={{ color: 'var(--accent)' }}>
                    {activeTrack.work.bwv}
                  </span>{' '}
                  — {activeTrack.work.title}
                </button>
                <div className="truncate text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{activeTrack.track.performer}</strong> •{' '}
                  {playlistLabel} ({currentIndex >= 0 ? `${currentIndex + 1}/${playlist.length}` : '1/1'})
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-w-0 items-center gap-2 overflow-hidden text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              <CloudRain className="h-4 w-4 shrink-0" />
              <span className="truncate">Real Nature Ambience Active</span>
            </div>
          )}

          {/* Column 2: Transport + Shuffle + Repeat + Scrub */}
          {activeTrack ? (
            <div data-testid="player-transport" className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
              <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => setShuffle((s) => !s)}
                  aria-label="Toggle shuffle"
                  title={shuffle ? 'Shuffle: On' : 'Shuffle: Off'}
                  className="flex items-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-bold transition-colors sm:px-2"
                  style={{
                    borderColor: shuffle ? 'var(--accent)' : 'transparent',
                    backgroundColor: shuffle ? 'var(--accent-soft)' : 'transparent',
                    color: shuffle ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  <span className="hidden xl:inline">{shuffle ? 'Shuf' : ''}</span>
                </button>

                <button
                  type="button"
                  onClick={() => stepTrack(-1)}
                  aria-label="Previous track"
                  className="rounded-lg p-1 hover:opacity-75 sm:p-1.5"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-white transition-transform hover:scale-105"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => stepTrack(1)}
                  aria-label="Next track"
                  className="rounded-lg p-1 hover:opacity-75 sm:p-1.5"
                >
                  <SkipForward className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={cycleRepeat}
                  aria-label={`Repeat mode: ${repeatMode}`}
                  title={`Repeat: ${repeatMode === 'all' ? 'All Playlist' : repeatMode === 'one' ? 'Single Track' : 'Off'}`}
                  className="flex items-center gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-bold transition-colors sm:px-2"
                  style={{
                    borderColor: repeatMode !== 'off' ? 'var(--accent)' : 'transparent',
                    backgroundColor: repeatMode !== 'off' ? 'var(--accent-soft)' : 'transparent',
                    color: repeatMode !== 'off' ? 'var(--accent)' : 'var(--text-muted)',
                  }}
                >
                  {repeatMode === 'one' ? (
                    <Repeat1 className="h-3.5 w-3.5" />
                  ) : (
                    <Repeat className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline uppercase">
                    {repeatMode === 'one' ? '1' : repeatMode === 'all' ? 'All' : 'Off'}
                  </span>
                </button>
              </div>

              <span className="font-mono-code shrink-0 text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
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
                className="h-1.5 min-w-0 flex-1 cursor-pointer accent-amber-700"
              />
              <span className="font-mono-code shrink-0 text-[11px] tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {formatTime(duration)}
              </span>
            </div>
          ) : (
            <div />
          )}

          {/* Column 3: Ambience, Queue, Volume, Close */}
          <div className="flex shrink-0 items-center justify-between gap-1.5 md:justify-end">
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
              title="Toggle Real Rain, Birds & Fireplace Mixer"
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
                  title="Edit playback queue"
                >
                  <ListMusic className="h-3.5 w-3.5" />
                  <span>Queue ({playlist.length})</span>
                </button>

                <div className="hidden xl:flex items-center gap-1.5 pl-1">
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
