export function createAudio() {
  let ctx
  let master
  let nodes = []
  let enabled = false

  const ensure = () => {
    if (ctx) return
    ctx = new (window.AudioContext || window.webkitAudioContext)()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const makeDrone = (freq, type, gain) => {
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = type
      osc.frequency.value = freq
      g.gain.value = gain
      osc.connect(g)
      g.connect(master)
      osc.start()
      return { osc, g }
    }

    nodes.push(makeDrone(48, 'sine', 0.22))
    nodes.push(makeDrone(96.4, 'sine', 0.09))
    nodes.push(makeDrone(144.8, 'triangle', 0.03))

    const bufferSize = 2 * ctx.sampleRate
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuffer
    noise.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420
    const ng = ctx.createGain()
    ng.gain.value = 0.025
    noise.connect(filter)
    filter.connect(ng)
    ng.connect(master)
    noise.start()
    nodes.push({ osc: noise, g: ng })
  }

  return {
    get enabled() {
      return enabled
    },
    async toggle() {
      ensure()
      if (ctx.state === 'suspended') await ctx.resume()
      enabled = !enabled
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.linearRampToValueAtTime(enabled ? 0.18 : 0, ctx.currentTime + 0.6)
      return enabled
    },
    duck(on) {
      if (!ctx || !master) return
      master.gain.cancelScheduledValues(ctx.currentTime)
      const target = on ? 0 : enabled ? 0.18 : 0
      master.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.25)
    },
    pulse() {
      if (!enabled || !ctx) return
      const osc = ctx.createOscillator()
      const g = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(220, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(70, ctx.currentTime + 0.7)
      g.gain.setValueAtTime(0.05, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7)
      osc.connect(g)
      g.connect(master)
      osc.start()
      osc.stop(ctx.currentTime + 0.75)
    }
  }
}
