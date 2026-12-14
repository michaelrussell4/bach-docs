export type AmbientChannelId = 'rain' | 'birds' | 'fireplace' | 'stream' | 'wind' | 'brownNoise'

export interface AmbientChannelState {
  id: AmbientChannelId
  label: string
  description: string
  src: string
  enabled: boolean
  volume: number // 0..1
}

export interface AmbientState {
  masterVolume: number
  channels: Record<AmbientChannelId, AmbientChannelState>
}

export interface AmbientPreset {
  id: string
  label: string
  subtitle: string
  settings: Partial<Record<AmbientChannelId, number>>
}

export const AMBIENT_PRESETS: AmbientPreset[] = [
  {
    id: 'rainy-study',
    label: 'Rainy Leipzig Study',
    subtitle: 'Real gentle rain & crackling fireplace',
    settings: { rain: 0.55, fireplace: 0.4 },
  },
  {
    id: 'koethen-garden',
    label: 'Köthen Morning Garden',
    subtitle: 'Woodland birdsong & gentle breeze',
    settings: { birds: 0.5, wind: 0.35 },
  },
  {
    id: 'fireside-salon',
    label: 'Fireside Salon',
    subtitle: 'Crackling wood hearth & warm acoustic veil',
    settings: { fireplace: 0.55, brownNoise: 0.25 },
  },
  {
    id: 'thuringian-brook',
    label: 'Thuringian Brook',
    subtitle: 'Forest stream & morning birds',
    settings: { stream: 0.5, birds: 0.35 },
  },
  {
    id: 'silence',
    label: 'Silence Ambience',
    subtitle: 'Turn all ambient layers off',
    settings: {},
  },
]

const INITIAL_CHANNELS: Record<AmbientChannelId, AmbientChannelState> = {
  rain: {
    id: 'rain',
    label: 'Gentle Rain',
    description: 'Authentic woodland & window rainfall',
    src: './media/ambience/rain.mp3',
    enabled: false,
    volume: 0.5,
  },
  birds: {
    id: 'birds',
    label: 'Woodland Birds',
    description: 'Real morning songbirds field recording',
    src: './media/ambience/birds.mp3',
    enabled: false,
    volume: 0.45,
  },
  fireplace: {
    id: 'fireplace',
    label: 'Crackling Fireplace',
    description: 'Warm timber hearth & soft embers',
    src: './media/ambience/fireplace.mp3',
    enabled: false,
    volume: 0.45,
  },
  stream: {
    id: 'stream',
    label: 'Forest Brook',
    description: 'Flowing woodland stream water',
    src: './media/ambience/stream.mp3',
    enabled: false,
    volume: 0.45,
  },
  wind: {
    id: 'wind',
    label: 'Pine Breeze',
    description: 'Soft wind through forest leaves',
    src: './media/ambience/wind.mp3',
    enabled: false,
    volume: 0.4,
  },
  brownNoise: {
    id: 'brownNoise',
    label: 'Deep Warm Noise',
    description: 'Rich low-frequency acoustic focus mask',
    src: './media/ambience/brown-noise.mp3',
    enabled: false,
    volume: 0.35,
  },
}

class AmbientSoundscapeEngine {
  private elements: Partial<Record<AmbientChannelId, HTMLAudioElement>> = {}
  private listeners = new Set<(s: AmbientState) => void>()

  private state: AmbientState = {
    masterVolume: 0.75,
    channels: structuredClone(INITIAL_CHANNELS),
  }

  subscribe(fn: (s: AmbientState) => void): () => void {
    this.listeners.add(fn)
    fn(this.getState())
    return () => {
      this.listeners.delete(fn)
    }
  }

  getState(): AmbientState {
    return {
      masterVolume: this.state.masterVolume,
      channels: {
        rain: { ...this.state.channels.rain },
        birds: { ...this.state.channels.birds },
        fireplace: { ...this.state.channels.fireplace },
        stream: { ...this.state.channels.stream },
        wind: { ...this.state.channels.wind },
        brownNoise: { ...this.state.channels.brownNoise },
      },
    }
  }

  isAnyActive(): boolean {
    return Object.values(this.state.channels).some((c) => c.enabled && c.volume > 0.01)
  }

  private emit() {
    const snap = this.getState()
    this.listeners.forEach((fn) => fn(snap))
  }

  private getOrCreateAudio(id: AmbientChannelId): HTMLAudioElement {
    let el = this.elements[id]
    if (!el) {
      el = new Audio(this.state.channels[id].src)
      el.loop = true
      el.preload = 'none'
      this.elements[id] = el
    }
    el.volume = Math.min(1, Math.max(0, this.state.channels[id].volume * this.state.masterVolume))
    return el
  }

  private syncChannelPlayback(id: AmbientChannelId) {
    const ch = this.state.channels[id]
    if (ch.enabled && ch.volume > 0.01) {
      const el = this.getOrCreateAudio(id)
      el.volume = Math.min(1, Math.max(0, ch.volume * this.state.masterVolume))
      if (el.paused) {
        void el.play().catch(() => {})
      }
    } else {
      const el = this.elements[id]
      if (el && !el.paused) {
        el.pause()
      }
    }
  }

  toggleChannel(id: AmbientChannelId) {
    this.state.channels[id].enabled = !this.state.channels[id].enabled
    this.syncChannelPlayback(id)
    this.emit()
  }

  setChannelVolume(id: AmbientChannelId, volume: number) {
    const v = Math.min(1, Math.max(0, volume))
    this.state.channels[id].volume = v
    if (v > 0 && !this.state.channels[id].enabled) {
      this.state.channels[id].enabled = true
    }
    this.syncChannelPlayback(id)
    this.emit()
  }

  setMasterVolume(volume: number) {
    this.state.masterVolume = Math.min(1, Math.max(0, volume))
    ;(Object.keys(this.state.channels) as AmbientChannelId[]).forEach((id) => {
      const el = this.elements[id]
      if (el) {
        el.volume = Math.min(
          1,
          Math.max(0, this.state.channels[id].volume * this.state.masterVolume)
        )
      }
    })
    this.emit()
  }

  applyPreset(preset: AmbientPreset) {
    const ids = Object.keys(this.state.channels) as AmbientChannelId[]
    for (const id of ids) {
      const targetVol = preset.settings[id]
      if (typeof targetVol === 'number' && targetVol > 0) {
        this.state.channels[id].volume = targetVol
        this.state.channels[id].enabled = true
      } else {
        this.state.channels[id].enabled = false
      }
      this.syncChannelPlayback(id)
    }
    this.emit()
  }
}

export const ambientEngine = new AmbientSoundscapeEngine()
