import { useEffect, useState } from 'react'
import { Bird, CloudRain, Droplets, Flame, Volume2, Waves, Wind } from 'lucide-react'
import {
  AMBIENT_PRESETS,
  ambientEngine,
  type AmbientChannelId,
  type AmbientState,
} from '../audio/ambientEngine'

interface AmbientMixerProps {
  compact?: boolean
}

const CHANNEL_ICONS: Record<AmbientChannelId, typeof CloudRain> = {
  rain: CloudRain,
  birds: Bird,
  fireplace: Flame,
  stream: Droplets,
  wind: Wind,
  brownNoise: Waves,
}

export function AmbientMixer({ compact = false }: AmbientMixerProps) {
  const [state, setState] = useState<AmbientState>(() => ambientEngine.getState())

  useEffect(() => {
    return ambientEngine.subscribe(setState)
  }, [])

  const channels = Object.values(state.channels)

  return (
    <div className={compact ? 'space-y-3' : 'space-y-5'}>
      {/* Presets + Master */}
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Real Field Recordings
          </span>
          <label className="flex items-center gap-1.5 text-[11px] font-semibold">
            <Volume2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            <span>Master {Math.round(state.masterVolume * 100)}%</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={state.masterVolume}
              onChange={(e) => ambientEngine.setMasterVolume(Number(e.target.value))}
              className="w-16 accent-amber-700"
            />
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {AMBIENT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => ambientEngine.applyPreset(preset)}
              className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors hover:opacity-85"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
              title={preset.subtitle}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Channels */}
      <div className={compact ? 'grid grid-cols-1 gap-2' : 'grid gap-3 sm:grid-cols-2'}>
        {channels.map((ch) => {
          const Icon = CHANNEL_ICONS[ch.id]
          return (
            <div
              key={ch.id}
              className="rounded-xl border p-3 transition-colors"
              style={{
                borderColor: ch.enabled ? 'var(--accent)' : 'var(--border)',
                backgroundColor: ch.enabled ? 'var(--accent-soft)' : 'var(--bg-canvas)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => ambientEngine.toggleChannel(ch.id)}
                  className="flex min-w-0 items-center gap-2 text-left"
                >
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: ch.enabled ? 'var(--accent)' : 'var(--bg-elevated)',
                      color: ch.enabled ? '#fff' : 'var(--text-muted)',
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{ch.label}</div>
                    {!compact && (
                      <div className="truncate text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {ch.description}
                      </div>
                    )}
                  </div>
                </button>
                <span className="font-mono-code text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                  {ch.enabled ? `${Math.round(ch.volume * 100)}%` : 'Off'}
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={ch.volume}
                onChange={(e) => ambientEngine.setChannelVolume(ch.id, Number(e.target.value))}
                className="mt-2 h-1.5 w-full cursor-pointer accent-amber-700"
              />
            </div>
          )
        })}
      </div>

      {!compact && (
        <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          Gentle Rain sound effect by{' '}
          <a
            href="https://pixabay.com/users/dragon-studio-38165424/?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=499668"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            DRAGON-STUDIO
          </a>{' '}
          from{' '}
          <a
            href="https://pixabay.com//?utm_source=link-attribution&utm_medium=referral&utm_campaign=music&utm_content=499668"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            Pixabay
          </a>
          .
        </p>
      )}
    </div>
  )
}
