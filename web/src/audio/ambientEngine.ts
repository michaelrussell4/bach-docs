export type AmbientChannelId = 'rain' | 'pinkNoise' | 'birds' | 'wind' | 'vinyl'

export interface AmbientChannelState {
  id: AmbientChannelId
  label: string
  description: string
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
    subtitle: 'Soft rain & warm vinyl crackle',
    settings: { rain: 0.48, vinyl: 0.28 },
  },
  {
    id: 'koethen-garden',
    label: 'Köthen Morning Garden',
    subtitle: 'Chirping songbirds & forest breeze',
    settings: { birds: 0.5, wind: 0.35 },
  },
  {
    id: 'candlelight',
    label: 'Candlelight Salon',
    subtitle: 'Cozy hearth & vintage warmth',
    settings: { vinyl: 0.55 },
  },
  {
    id: 'deep-focus',
    label: 'Deep Focus Flow',
    subtitle: 'Warm pink noise & gentle rain',
    settings: { pinkNoise: 0.4, rain: 0.3 },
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
    description: 'Soft pattering rain on window glass',
    enabled: false,
    volume: 0.45,
  },
  birds: {
    id: 'birds',
    label: 'Birds Chirping',
    description: 'Organic morning songbirds & trills',
    enabled: false,
    volume: 0.45,
  },
  pinkNoise: {
    id: 'pinkNoise',
    label: 'Warm White / Pink Noise',
    description: 'Smooth acoustic mask for deep reading',
    enabled: false,
    volume: 0.35,
  },
  wind: {
    id: 'wind',
    label: 'Forest Breeze',
    description: 'Slowly breathing woodland wind',
    enabled: false,
    volume: 0.35,
  },
  vinyl: {
    id: 'vinyl',
    label: 'Vinyl & Hearth Warmth',
    description: 'Subtle analog crackle & low hearth glow',
    enabled: false,
    volume: 0.4,
  },
}

interface ChannelNodes {
  gain: GainNode
  cleanup: () => void
}

class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private pinkBuffer: AudioBuffer | null = null
  private nodes: Partial<Record<AmbientChannelId, ChannelNodes>> = {}
  private listeners = new Set<(s: AmbientState) => void>()

  private state: AmbientState = {
    masterVolume: 0.7,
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
        pinkNoise: { ...this.state.channels.pinkNoise },
        wind: { ...this.state.channels.wind },
        vinyl: { ...this.state.channels.vinyl },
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

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new Ctx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.state.masterVolume
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  private getPinkBuffer(ctx: AudioContext): AudioBuffer {
    if (this.pinkBuffer && this.pinkBuffer.sampleRate === ctx.sampleRate) {
      return this.pinkBuffer
    }
    const len = ctx.sampleRate * 4 // 4-second seamless buffer
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch)
      let b0 = 0
      let b1 = 0
      let b2 = 0
      let b3 = 0
      let b4 = 0
      let b5 = 0
      let b6 = 0
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.969 * b2 + white * 0.153852
        b3 = 0.8665 * b3 + white * 0.3104856
        b4 = 0.55 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.016898
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045
        b6 = white * 0.115926
      }
    }
    this.pinkBuffer = buf
    return buf
  }

  private startChannel(id: AmbientChannelId) {
    if (this.nodes[id]) return
    const ctx = this.ensureContext()
    if (!this.masterGain) return

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.state.channels[id].volume * 0.55),
      ctx.currentTime + 0.35
    )
    gain.connect(this.masterGain)

    if (id === 'pinkNoise') {
      const src = ctx.createBufferSource()
      src.buffer = this.getPinkBuffer(ctx)
      src.loop = true
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1800
      src.connect(lp)
      lp.connect(gain)
      src.start()
      this.nodes[id] = {
        gain,
        cleanup: () => {
          try {
            src.stop()
            src.disconnect()
          } catch {
            // ignore
          }
        },
      }
      return
    }

    if (id === 'rain') {
      const src = ctx.createBufferSource()
      src.buffer = this.getPinkBuffer(ctx)
      src.loop = true
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 650
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 5200

      // Gentle LFO swell for natural rain wash
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.11
      lfoGain.gain.value = 0.18
      const modGain = ctx.createGain()
      modGain.gain.value = 0.82
      lfo.connect(lfoGain)
      lfoGain.connect(modGain.gain)

      src.connect(hp)
      hp.connect(lp)
      lp.connect(modGain)
      modGain.connect(gain)
      src.start()
      lfo.start()

      this.nodes[id] = {
        gain,
        cleanup: () => {
          try {
            src.stop()
            lfo.stop()
          } catch {
            // ignore
          }
        },
      }
      return
    }

    if (id === 'wind') {
      const src = ctx.createBufferSource()
      src.buffer = this.getPinkBuffer(ctx)
      src.loop = true
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 420
      bp.Q.value = 1.8

      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      lfo.frequency.value = 0.08
      lfoGain.gain.value = 210
      lfo.connect(lfoGain)
      lfoGain.connect(bp.frequency)

      src.connect(bp)
      bp.connect(gain)
      src.start()
      lfo.start()

      this.nodes[id] = {
        gain,
        cleanup: () => {
          try {
            src.stop()
            lfo.stop()
          } catch {
            // ignore
          }
        },
      }
      return
    }

    if (id === 'vinyl') {
      // Soft hearth warmth + intermittent subtle vinyl pops
      const src = ctx.createBufferSource()
      src.buffer = this.getPinkBuffer(ctx)
      src.loop = true
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 280
      src.connect(lp)
      lp.connect(gain)
      src.start()

      const crackleBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
      const cData = crackleBuf.getChannelData(0)
      for (let i = 0; i < cData.length; i++) {
        cData[i] = Math.random() < 0.0018 ? (Math.random() * 2 - 1) * 0.35 : 0
      }
      const crackleSrc = ctx.createBufferSource()
      crackleSrc.buffer = crackleBuf
      crackleSrc.loop = true
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 2400
      const cGain = ctx.createGain()
      cGain.gain.value = 0.35
      crackleSrc.connect(hp)
      hp.connect(cGain)
      cGain.connect(gain)
      crackleSrc.start()

      this.nodes[id] = {
        gain,
        cleanup: () => {
          try {
            src.stop()
            crackleSrc.stop()
          } catch {
            // ignore
          }
        },
      }
      return
    }

    if (id === 'birds') {
      // Procedural woodland songbird chirps & trills
      let stopped = false
      let timerId: number | null = null

      const scheduleChirp = () => {
        if (stopped || !this.ctx) return
        const now = this.ctx.currentTime
        const baseFreq = 2200 + Math.random() * 1900
        const syllables = 1 + Math.floor(Math.random() * 3)
        const panner = this.ctx.createStereoPanner()
        panner.pan.value = Math.random() * 1.4 - 0.7
        panner.connect(gain)

        for (let s = 0; s < syllables; s++) {
          const t0 = now + s * (0.09 + Math.random() * 0.06)
          const dur = 0.055 + Math.random() * 0.065
          const osc = this.ctx.createOscillator()
          const env = this.ctx.createGain()
          osc.type = 'sine'
          const up = Math.random() > 0.35
          osc.frequency.setValueAtTime(baseFreq, t0)
          osc.frequency.exponentialRampToValueAtTime(
            up ? baseFreq * (1.18 + Math.random() * 0.25) : baseFreq * 0.78,
            t0 + dur
          )
          env.gain.setValueAtTime(0.0001, t0)
          env.gain.linearRampToValueAtTime(0.24, t0 + dur * 0.25)
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
          osc.connect(env)
          env.connect(panner)
          osc.start(t0)
          osc.stop(t0 + dur + 0.02)
        }

        const nextDelay = 650 + Math.random() * 2200
        timerId = window.setTimeout(scheduleChirp, nextDelay)
      }

      scheduleChirp()
      this.nodes[id] = {
        gain,
        cleanup: () => {
          stopped = true
          if (timerId !== null) window.clearTimeout(timerId)
        },
      }
    }
  }

  private stopChannel(id: AmbientChannelId) {
    const node = this.nodes[id]
    if (!node) return
    try {
      node.cleanup()
      node.gain.disconnect()
    } catch {
      // ignore
    }
    delete this.nodes[id]
  }

  toggleChannel(id: AmbientChannelId) {
    const nextEnabled = !this.state.channels[id].enabled
    this.state.channels[id].enabled = nextEnabled
    if (nextEnabled) {
      this.startChannel(id)
    } else {
      this.stopChannel(id)
    }
    this.emit()
  }

  setChannelVolume(id: AmbientChannelId, volume: number) {
    const v = Math.min(1, Math.max(0, volume))
    this.state.channels[id].volume = v
    if (v > 0 && !this.state.channels[id].enabled) {
      this.state.channels[id].enabled = true
      this.startChannel(id)
    }
    const node = this.nodes[id]
    if (node && this.ctx) {
      node.gain.gain.setTargetAtTime(v * 0.55, this.ctx.currentTime, 0.05)
    }
    this.emit()
  }

  setMasterVolume(volume: number) {
    const v = Math.min(1, Math.max(0, volume))
    this.state.masterVolume = v
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05)
    }
    this.emit()
  }

  applyPreset(preset: AmbientPreset) {
    const ids = Object.keys(this.state.channels) as AmbientChannelId[]
    for (const id of ids) {
      const targetVol = preset.settings[id]
      if (typeof targetVol === 'number' && targetVol > 0) {
        this.state.channels[id].volume = targetVol
        this.state.channels[id].enabled = true
        this.startChannel(id)
        const node = this.nodes[id]
        if (node && this.ctx) {
          node.gain.gain.setTargetAtTime(targetVol * 0.55, this.ctx.currentTime, 0.08)
        }
      } else {
        this.state.channels[id].enabled = false
        this.stopChannel(id)
      }
    }
    this.emit()
  }
}

export const ambientEngine = new AmbientSoundscapeEngine()
