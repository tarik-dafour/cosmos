// Procedural Cosmic Space Sound Engine (Web Audio API)
// Synthesizes deep interstellar vacuum drones, NASA Voyager-style solar wind,
// cosmic telemetry pings, and cinematic warp transitions without external audio files.

export function createAudio() {
  let ctx
  let master
  let droneGain
  let windGain
  let echoBus
  let alienGain
  let enabled = false
  let telemetryTimer = null
  let currentChapter = 0

  // Celestial pentatonic frequencies for distant satellite / pulsar telemetry (Hz)
  const TELEMETRY_NOTES = [
    523.25, // C5
    659.25, // E5
    783.99, // G5
    1046.5, // C6
    1318.51, // E6
    1567.98  // G6
  ]

  const ensure = () => {
    if (ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    ctx = new AudioCtx()

    // Master bus
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    // Sub-buses
    droneGain = ctx.createGain()
    droneGain.gain.value = 0.85
    droneGain.connect(master)

    windGain = ctx.createGain()
    windGain.gain.value = 0.55
    windGain.connect(master)

    alienGain = ctx.createGain()
    alienGain.gain.value = 0
    alienGain.connect(master)

    // Deep space delay echo network (gives the cavernous feeling of infinite space)
    const delay = ctx.createDelay()
    delay.delayTime.value = 0.42
    const delayFeedback = ctx.createGain()
    delayFeedback.gain.value = 0.48
    const delayFilter = ctx.createBiquadFilter()
    delayFilter.type = 'lowpass'
    delayFilter.frequency.value = 1800

    echoBus = ctx.createGain()
    echoBus.gain.value = 0.7
    echoBus.connect(master)
    echoBus.connect(delay)
    delay.connect(delayFilter)
    delayFilter.connect(delayFeedback)
    delayFeedback.connect(delay)
    delayFeedback.connect(master)

    // 1. GRAVITATIONAL SUB-DRONE (Binaural beating: 43.6Hz and 44.1Hz for deep cosmic pulse)
    const createOsc = (freq, type, gainVal, dest, detune = 0) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.value = freq
      osc.detune.value = detune
      g.gain.value = gainVal
      osc.connect(g)
      g.connect(dest)
      osc.start()
      return { osc, g }
    }

    createOsc(43.65, 'sine', 0.28, droneGain) // Deep space ground
    createOsc(44.15, 'sine', 0.22, droneGain) // 0.5Hz slow gravitational wave beat
    createOsc(87.3, 'sine', 0.12, droneGain)  // Warm octave
    createOsc(130.81, 'triangle', 0.04, droneGain) // Interstellar fifth

    // 2. EERIE ALIEN HARMONIC (Wanders with slow LFO)
    const alienOsc = ctx.createOscillator()
    alienOsc.type = 'sine'
    alienOsc.frequency.value = 587.33 // D5
    const alienLfo = ctx.createOscillator()
    alienLfo.frequency.value = 0.18
    const alienLfoGain = ctx.createGain()
    alienLfoGain.gain.value = 14
    alienLfo.connect(alienLfoGain)
    alienLfoGain.connect(alienOsc.frequency)
    alienOsc.connect(alienGain)
    alienOsc.start()
    alienLfo.start()

    // 3. SOLAR WIND & MAGNETOSPHERE (NASA Voyager-style sweeping filtered cosmic noise)
    const bufferSize = 3 * ctx.sampleRate
    const noiseBuffer = ctx.createBuffer(2, bufferSize, ctx.sampleRate)
    const leftData = noiseBuffer.getChannelData(0)
    const rightData = noiseBuffer.getChannelData(1)
    let lastL = 0
    let lastR = 0
    // Generate pinkish/brown cosmic noise
    for (let i = 0; i < bufferSize; i++) {
      const whiteL = Math.random() * 2 - 1
      const whiteR = Math.random() * 2 - 1
      lastL = (lastL + 0.025 * whiteL) / 1.025
      lastR = (lastR + 0.025 * whiteR) / 1.025
      leftData[i] = lastL * 3.5
      rightData[i] = lastR * 3.5
    }

    const windSource = ctx.createBufferSource()
    windSource.buffer = noiseBuffer
    windSource.loop = true

    // Left channel resonant filter (sweeping)
    const filterL = ctx.createBiquadFilter()
    filterL.type = 'bandpass'
    filterL.frequency.value = 320
    filterL.Q.value = 3.2

    // Right channel resonant filter (sweeping at different frequency)
    const filterR = ctx.createBiquadFilter()
    filterR.type = 'bandpass'
    filterR.frequency.value = 460
    filterR.Q.value = 3.2

    // Slow LFOs to simulate undulating solar winds
    const lfoL = ctx.createOscillator()
    lfoL.frequency.value = 0.06
    const lfoGainL = ctx.createGain()
    lfoGainL.gain.value = 180
    lfoL.connect(lfoGainL)
    lfoGainL.connect(filterL.frequency)

    const lfoR = ctx.createOscillator()
    lfoR.frequency.value = 0.045
    const lfoGainR = ctx.createGain()
    lfoGainR.gain.value = 240
    lfoR.connect(lfoGainR)
    lfoGainR.connect(filterR.frequency)

    windSource.connect(filterL)
    windSource.connect(filterR)
    filterL.connect(windGain)
    filterR.connect(windGain)

    windSource.start()
    lfoL.start()
    lfoR.start()

    // 4. PERIODIC COSMIC TELEMETRY (Radio beacons / satellite echoes)
    scheduleTelemetry()
  }

  // Soft reverberant radio bleeps (satellite pings traveling through the cosmos)
  const scheduleTelemetry = () => {
    if (telemetryTimer) clearTimeout(telemetryTimer)
    if (!enabled && ctx?.state !== 'running') return

    const delayTime = 3200 + Math.random() * 4500
    telemetryTimer = setTimeout(() => {
      if (enabled && ctx) {
        emitCosmicPing()
      }
      scheduleTelemetry()
    }, delayTime)
  }

  const emitCosmicPing = () => {
    if (!ctx || !enabled) return
    const now = ctx.currentTime
    const note = TELEMETRY_NOTES[Math.floor(Math.random() * TELEMETRY_NOTES.length)]

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(note, now)

    // Subtle downward pitch inflection (doppler effect)
    osc.frequency.exponentialRampToValueAtTime(note * 0.985, now + 0.35)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.linearRampToValueAtTime(0.028, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55)

    // Route through stereo panner if available
    if (ctx.createStereoPanner) {
      const panner = ctx.createStereoPanner()
      panner.pan.value = (Math.random() - 0.5) * 1.4
      osc.connect(gain)
      gain.connect(panner)
      panner.connect(echoBus)
    } else {
      osc.connect(gain)
      gain.connect(echoBus)
    }

    osc.start(now)
    osc.stop(now + 0.6)
  }

  return {
    get enabled() {
      return enabled
    },

    async toggle() {
      ensure()
      if (ctx.state === 'suspended') {
        await ctx.resume()
      }
      enabled = !enabled
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      master.gain.linearRampToValueAtTime(enabled ? 0.22 : 0, now + 0.8)

      if (enabled) {
        scheduleTelemetry()
        // Welcome chime on audio activation
        setTimeout(() => emitCosmicPing(), 300)
      } else if (telemetryTimer) {
        clearTimeout(telemetryTimer)
      }
      return enabled
    },

    // Dynamic adaptation per chapter (e.g. extraterrestrial harmonics in creature chapter)
    setChapter(chapterIndex) {
      currentChapter = chapterIndex
      if (!ctx || !enabled) return
      const now = ctx.currentTime

      // If in Chapter 3 ("Les créatures spatiales"), bring up alien vibrato harmonic
      if (alienGain) {
        alienGain.gain.cancelScheduledValues(now)
        const isCreatures = chapterIndex === 3
        alienGain.gain.linearRampToValueAtTime(isCreatures ? 0.035 : 0.005, now + 1.2)
      }

      // Deeper stillness in the final sections
      if (droneGain) {
        droneGain.gain.cancelScheduledValues(now)
        const isDeep = chapterIndex >= 5
        droneGain.gain.linearRampToValueAtTime(isDeep ? 1.05 : 0.85, now + 1.0)
      }
    },

    // Cinematic Hyperspace / Chapter Transition Impulse
    pulse(chapterIndex = currentChapter) {
      if (!enabled || !ctx) return
      const now = ctx.currentTime

      // 1. Resonant Solar Wind Traversal Sweep (white noise sweep)
      const sweepLen = 0.95
      const sweepBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * sweepLen), ctx.sampleRate)
      const sweepData = sweepBuffer.getChannelData(0)
      for (let i = 0; i < sweepData.length; i++) {
        sweepData[i] = (Math.random() * 2 - 1) * (1 - i / sweepData.length)
      }
      const sweepSrc = ctx.createBufferSource()
      sweepSrc.buffer = sweepBuffer

      const sweepFilter = ctx.createBiquadFilter()
      sweepFilter.type = 'bandpass'
      sweepFilter.Q.value = 4.5
      sweepFilter.frequency.setValueAtTime(1400, now)
      sweepFilter.frequency.exponentialRampToValueAtTime(160, now + sweepLen)

      const sweepGain = ctx.createGain()
      sweepGain.gain.setValueAtTime(0.0001, now)
      sweepGain.gain.linearRampToValueAtTime(0.045, now + 0.04)
      sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + sweepLen)

      sweepSrc.connect(sweepFilter)
      sweepFilter.connect(sweepGain)
      sweepGain.connect(master)

      // 2. Gravitational Impulse Sub-Drop (Visceral celestial bass)
      const sub = ctx.createOscillator()
      const subG = ctx.createGain()
      sub.type = 'sine'
      sub.frequency.setValueAtTime(130, now)
      sub.frequency.exponentialRampToValueAtTime(42, now + 0.85)

      subG.gain.setValueAtTime(0.08, now)
      subG.gain.exponentialRampToValueAtTime(0.0001, now + 0.85)

      sub.connect(subG)
      subG.connect(master)

      // 3. Ethereal Chime (Reverberant cosmic ping)
      const chime = ctx.createOscillator()
      const chimeG = ctx.createGain()
      chime.type = 'triangle'
      chime.frequency.setValueAtTime(880, now) // A5
      chime.frequency.exponentialRampToValueAtTime(860, now + 0.4)

      chimeG.gain.setValueAtTime(0.035, now)
      chimeG.gain.exponentialRampToValueAtTime(0.0001, now + 0.7)

      chime.connect(chimeG)
      chimeG.connect(echoBus)

      sweepSrc.start(now)
      sweepSrc.stop(now + sweepLen)
      sub.start(now)
      sub.stop(now + 0.88)
      chime.start(now)
      chime.stop(now + 0.72)
    },

    // Smoothly duck ambient music when video plays
    duck(shouldDuck) {
      if (!enabled || !ctx || !master) return
      const now = ctx.currentTime
      master.gain.cancelScheduledValues(now)
      const target = shouldDuck ? 0.08 : 0.82
      master.gain.linearRampToValueAtTime(target, now + 0.35)
    }
  }
}
