/**
 * Sound: everything is synthesised live with the Web Audio API — no recorded or copyrighted
 * music. Ambient music = a gentle generative pentatonic marimba/pad loop; nature ambience =
 * filtered-noise breeze + synthesised bird chirps; effects = pops, boings, whooshes, sizzles…
 * Audio stays completely silent (no AudioContext is even created) until the visitor turns it on.
 */
import { settings, setSettings, useSettings } from './useQualitySettings'

let ctx: AudioContext | null = null
let master: GainNode, musicBus: GainNode, sfxBus: GainNode, ambBus: GainNode
let musicTimer: number | null = null
let ambNodes: AudioNode[] = []
let noiseBuf: AudioBuffer | null = null

function ensure() {
  if (ctx) return ctx
  ctx = new AudioContext()
  master = ctx.createGain(); master.gain.value = settings.get().volume
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3
  master.connect(comp).connect(ctx.destination)
  musicBus = ctx.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master)
  sfxBus = ctx.createGain(); sfxBus.gain.value = 0.7; sfxBus.connect(master)
  ambBus = ctx.createGain(); ambBus.gain.value = 0.22; ambBus.connect(master)
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const d = noiseBuf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return ctx
}

const on = () => settings.get().sound && !!ctx && ctx.state === 'running'

function env(g: GainNode, t: number, a: number, peak: number, dcy: number) {
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(peak, t + a)
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy)
}

function tone(freq: number, dur: number, type: OscillatorType, peak: number, bus: GainNode, when = 0, glideTo?: number) {
  const c = ctx!, t = c.currentTime + when
  const o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(freq, t)
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur)
  env(g, t, 0.008, peak, dur)
  o.connect(g).connect(bus)
  o.start(t); o.stop(t + dur + 0.05)
}

function noise(dur: number, filterType: BiquadFilterType, f0: number, f1: number, peak: number, bus: GainNode, q = 1, when = 0) {
  const c = ctx!, t = c.currentTime + when
  const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true
  const f = c.createBiquadFilter(); f.type = filterType; f.Q.value = q
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur)
  const g = c.createGain(); env(g, t, Math.min(0.08, dur * 0.3), peak, dur)
  s.connect(f).connect(g).connect(bus)
  s.start(t, Math.random()); s.stop(t + dur + 0.1)
}

export type Sfx = 'pop' | 'boing' | 'whoosh' | 'sizzle' | 'chime' | 'munch' | 'squeak' | 'tick' | 'sparkle' | 'thud' | 'roll' | 'flutter' | 'send' | 'reply' | 'sob'

export function sfx(name: Sfx) {
  if (!on()) return
  const B = sfxBus
  switch (name) {
    case 'pop': tone(520, 0.12, 'sine', 0.5, B, 0, 1100); break
    case 'boing': tone(180, 0.45, 'sine', 0.45, B, 0, 420); tone(360, 0.3, 'triangle', 0.12, B, 0.02, 700); break
    case 'whoosh': noise(0.6, 'bandpass', 300, 2400, 0.35, B, 0.8); break
    case 'sizzle': noise(1.6, 'highpass', 4000, 6000, 0.12, B, 0.5); noise(1.2, 'bandpass', 2500, 3500, 0.06, B, 2, 0.2); break
    case 'chime': [880, 1318.5, 1760].forEach((f, i) => tone(f, 0.9, 'sine', 0.18, B, i * 0.07)); break
    case 'munch': for (let i = 0; i < 3; i++) noise(0.09, 'bandpass', 900, 500, 0.4, B, 3, i * 0.16); break
    case 'squeak': tone(900, 0.18, 'sine', 0.25, B, 0, 1500); break
    case 'tick': tone(1600, 0.04, 'square', 0.05, B); break
    case 'sparkle': [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, 0.35, 'sine', 0.08, B, i * 0.05)); break
    case 'thud': tone(110, 0.3, 'sine', 0.6, B, 0, 55); noise(0.15, 'lowpass', 400, 100, 0.3, B); break
    case 'roll': noise(0.9, 'lowpass', 300, 180, 0.35, B, 4); break
    case 'flutter': for (let i = 0; i < 5; i++) noise(0.08, 'bandpass', 1800, 1200, 0.15, B, 2, i * 0.07); break
    case 'send': tone(660, 0.1, 'sine', 0.25, B, 0, 990); break
    case 'reply': tone(784, 0.15, 'triangle', 0.2, B); tone(1046.5, 0.25, 'triangle', 0.18, B, 0.09); break
    case 'sob': tone(500, 0.35, 'sine', 0.2, B, 0, 320); tone(460, 0.35, 'sine', 0.18, B, 0.4, 300); break
  }
}

/** a short in-character "voice blip" (no words) when a veggie starts talking */
export function voiceBlip(pitch = 1) {
  if (!on()) return
  for (let i = 0; i < 4; i++) {
    const f = (300 + Math.random() * 200) * pitch
    tone(f, 0.07, 'triangle', 0.12, sfxBus, i * 0.085, f * (0.9 + Math.random() * 0.3))
  }
}

// ── generative ambient music: pentatonic marimba over a soft pad, 92 bpm ──
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]
const CHORDS = [[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]] // C, Am, F, G (midi)
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

function startMusic() {
  if (musicTimer !== null || !ctx) return
  let step = 0
  const beat = 60 / 92 / 2
  const run = () => {
    if (!ctx || !settings.get().sound || !settings.get().music) { musicTimer = null; return }
    const bar = Math.floor(step / 8) % CHORDS.length
    if (step % 8 === 0) {
      for (const n of CHORDS[bar]) {
        const c = ctx, t = c.currentTime
        const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter()
        o.type = 'triangle'; o.frequency.value = mtof(n)
        f.type = 'lowpass'; f.frequency.value = 900
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 0.6); g.gain.linearRampToValueAtTime(0.0001, t + beat * 8)
        o.connect(f).connect(g).connect(musicBus); o.start(t); o.stop(t + beat * 8 + 0.1)
      }
    }
    // marimba notes: sparse, chord-aware
    if (Math.random() < (step % 2 === 0 ? 0.55 : 0.25)) {
      const root = CHORDS[bar][0] + 24
      const n = root + SCALE[Math.floor(Math.random() * SCALE.length)]
      tone(mtof(n), 0.5, 'sine', 0.16, musicBus)
      tone(mtof(n) * 4, 0.08, 'sine', 0.03, musicBus)
    }
    if (step % 4 === 0) noise(0.05, 'highpass', 6000, 8000, 0.03, musicBus)
    step++
    musicTimer = window.setTimeout(run, beat * 1000)
  }
  run()
}
function stopMusic() { if (musicTimer !== null) { clearTimeout(musicTimer); musicTimer = null } }

function startAmbience() {
  if (!ctx || ambNodes.length) return
  const c = ctx
  const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500
  const lfo = c.createOscillator(); lfo.frequency.value = 0.08
  const lg = c.createGain(); lg.gain.value = 250
  lfo.connect(lg).connect(f.frequency)
  const g = c.createGain(); g.gain.value = 0.25
  s.connect(f).connect(g).connect(ambBus)
  s.start(); lfo.start()
  ambNodes = [s, lfo]
  const chirp = () => {
    if (!ambNodes.length) return
    if (on()) {
      const base = 2200 + Math.random() * 1600
      for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) tone(base, 0.09, 'sine', 0.05, ambBus, i * 0.13, base * 1.35)
    }
    window.setTimeout(chirp, 2500 + Math.random() * 5000)
  }
  chirp()
}
function stopAmbience() { ambNodes.forEach((n) => (n as AudioScheduledSourceNode).stop?.()); ambNodes = [] }

export async function enableSound(enabled: boolean) {
  setSettings({ sound: enabled })
  if (enabled) {
    ensure()
    await ctx!.resume()
    if (settings.get().music) startMusic()
    startAmbience()
    sfx('chime')
  } else {
    stopMusic(); stopAmbience()
    await ctx?.suspend()
  }
}
export function setVolume(v: number) {
  setSettings({ volume: v })
  if (ctx) master.gain.setTargetAtTime(v, ctx.currentTime, 0.05)
}
export function setMusic(m: boolean) {
  setSettings({ music: m })
  if (m && settings.get().sound) startMusic(); else stopMusic()
}

export function useSound() {
  const s = useSettings()
  return { enabled: s.sound, volume: s.volume, music: s.music, enableSound, setVolume, setMusic, sfx }
}
