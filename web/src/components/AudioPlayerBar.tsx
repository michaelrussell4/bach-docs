import { useEffect, useRef, useState } from 'react'
import {
  Disc3,
  ExternalLink,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react'
import type { ActiveTrack, ActiveYouTube } from '../types'

interface AudioPlayerBarProps {
  activeTrack: ActiveTrack | null
  playlist: ActiveTrack[]
  onSelectTrack: (t: ActiveTrack) => void
  onCloseAudio: () => void
  onOpenWork: (workId: string) => void
  activeYouTube: ActiveYouTube | null
  onCloseYouTube: () => void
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
  onSelectTrack,
  onCloseAudio,
  onOpenWork,
  activeYouTube,
  onCloseYouTube,
}: AudioPlayerBarProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.85)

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

  const stepTrack = (delta: number) => {
    if (!playlist.length) return
    const nextIdx =
      currentIndex < 0 ? 0 : (currentIndex + delta + playlist.length) % playlist.length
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

  return (
    <>
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={() => stepTrack(1)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
      />

      {/* YouTube Embedded Performance Modal */}
      {activeYouTube && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div
            className="parchment-card w-full max-w-3xl overflow-hidden rounded-2xl"
            style={{ borderColor: 'var(--accent)' }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  {activeYouTube.bwv} • {activeYouTube.performer}
                </div>
                <div className="truncate font-display text-lg font-bold">
                  {activeYouTube.title}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={activeYouTube.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:opacity-80"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                >
                  YouTube <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={onCloseYouTube}
                  className="rounded-lg border p-1.5 hover:opacity-80"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                title={`${activeYouTube.bwv} - ${activeYouTube.performer}`}
                src={`https://www.youtube-nocookie.com/embed/${activeYouTube.videoId}?autoplay=1`}
                className="h-full w-full"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* Persistent Bottom Local MP3 Player */}
      {activeTrack && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 border-t px-4 py-2.5 shadow-2xl backdrop-blur-lg"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 95%, transparent)',
            borderColor: 'var(--accent)',
          }}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <div className="flex min-w-0 items-center gap-3">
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
                <div className="truncate text-xs" style={{ color: 'var(--text-muted)' }}>
                  Performed by <strong style={{ color: 'var(--text-primary)' }}>{activeTrack.track.performer}</strong> • Local MP3 Vault
                </div>
              </div>
            </div>

            <div className="flex flex-1 items-center gap-3 max-w-xl">
              <div className="flex items-center gap-1">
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

            <div className="hidden md:flex items-center gap-2">
              <Volume2 className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="h-1.5 w-20 cursor-pointer accent-amber-700"
              />
              <button
                type="button"
                onClick={onCloseAudio}
                aria-label="Close audio bar"
                className="ml-1 rounded-lg p-1.5 hover:opacity-75"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
