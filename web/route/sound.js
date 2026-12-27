/** Local motor and contact sounds. No network, sample library or soundtrack. */
export class Effects {
  constructor(prefs) {
    this.prefs = prefs
    this.quiet = true
  }
  enable() {
    if (!this.prefs.sound) return
    if (!this.ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return
      try {
        const c = (this.ctx = new Audio())
        this.bus = c.createGain()
        this.bus.gain.value = 0
        this.bus.connect(c.destination)
        this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
        const values = this.noise.getChannelData(0)
        let seed = 3214
        for (let i = 0; i < values.length; i++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
          values[i] = seed / 2147483648 - 1
        }
        const hum = c.createOscillator(),
          drive = c.createGain(),
          filter = c.createBiquadFilter()
        hum.type = 'triangle'
        hum.frequency.value = 56
        drive.gain.value = 0
        hum.connect(filter).connect(drive).connect(this.bus)
        hum.start()
        this.hum = hum
        this.drive = drive
        filter.frequency.value = 850
        const road = c.createBufferSource()
        road.buffer = this.noise
        road.loop = true
        const tyre = c.createBiquadFilter()
        tyre.frequency.value = 1140
        tyre.type = 'bandpass'
        this.roll = c.createGain()
        this.roll.gain.value = 0
        road.connect(tyre).connect(this.roll).connect(this.bus)
        road.start()
      } catch {
        this.ctx = null
        return
      }
    }
    this.ctx.resume().catch(() => {})
    this.quiet = false
    this.update()
  }
  update() {
    if (this.ctx)
      this.bus.gain.setTargetAtTime(
        this.quiet || !this.prefs.sound ? 0 : this.prefs.volume,
        this.ctx.currentTime,
        0.025,
      )
  }
  mute() {
    this.quiet = true
    this.update()
  }
  motor(s) {
    if (!this.ctx || this.quiet || !this.prefs.sound) return
    const v = s.phase === 'reset' ? 0 : s.speed / 4.88
    const t = this.ctx.currentTime
    this.hum.frequency.setTargetAtTime(59 + 97 * v + (s.grounded ? 0 : 36), t, 0.091)
    this.drive.gain.setTargetAtTime(s.phase === 'done' ? 0 : 0.011 + 0.052 * v, t, 0.131)
    this.roll.gain.setTargetAtTime(s.grounded ? v * 0.131 : 0, t, 0.038)
  }
  impulse(start, end, seconds, level, offset = 0, hiss = false) {
    const c = this.ctx
    const source = hiss ? c.createBufferSource() : c.createOscillator()
    const t = c.currentTime + offset
    const fade = c.createGain()
    let frequency
    if (hiss) {
      source.buffer = this.noise
      const filter = c.createBiquadFilter()
      filter.type = 'bandpass'
      filter.Q.value = 1.54
      frequency = filter.frequency
      source.connect(filter).connect(fade)
    } else {
      source.type = 'sine'
      frequency = source.frequency
      source.connect(fade)
    }
    frequency.setValueAtTime(start, t)
    frequency.exponentialRampToValueAtTime(end, t + seconds)
    fade.gain.setValueAtTime(0, t)
    fade.gain.linearRampToValueAtTime(level, t + 0.009)
    fade.gain.exponentialRampToValueAtTime(0.0001, t + seconds)
    fade.connect(this.bus)
    source.start(t)
    source.stop(t + seconds + 0.012)
  }
  event(kind) {
    if (!this.ctx || this.quiet || !this.prefs.sound) return
    const pulse = (...a) => this.impulse(...a)
    const scrape = (...a) => this.impulse(...a, true)
    if (kind === 'loading' || kind === 'sending') {
      pulse(1043, 1867, 0.141, 0.094)
      scrape(197, 2720, 0.636, 0.309, 0.095)
      pulse(182, 60, 0.271, 0.278, 0.53)
      scrape(2316, 493, 0.311, 0.384, 0.56)
    } else if (kind === 'jump') {
      scrape(440, 3501, 0.356, 0.434, 0)
      pulse(129, 525, 0.255, 0.16, 0.017)
    } else if (kind === 'land' || kind === 'bump') {
      pulse(167, 44, 0.264, kind === 'land' ? 0.38 : 0.21)
      scrape(2568, 489, 0.142, 0.414, 0.009)
      scrape(1039, 722, 0.147, 0.246, 0.097)
    } else if (kind === 'done') {
      pulse(1417, 1278, 0.326, 0.139)
      scrape(1878, 466, 0.178, 0.112, 0.104)
    } else if (kind === 'reset') scrape(2602, 157, 0.449, 0.497, 0)
    else if (kind === 'away') pulse(208, 142, 0.178, 0.136)
  }
}
