import * as Tone from 'tone'
import type { Arrangement, NoteEvent } from '@/core'

const sounds = {
  lofi: { pad: 'triangle', lead: 'triangle', cutoff: 4200, reverb: 0.25, delay: 0.12, padAttack: 0.24, leadRelease: 0.22 },
  ambient: { pad: 'sine', lead: 'sine', cutoff: 3300, reverb: 0.4, delay: 0.19, padAttack: 0.5, leadRelease: 0.4 },
  pulse: { pad: 'triangle', lead: 'fatsawtooth', cutoff: 3400, reverb: 0.16, delay: 0.07, padAttack: 0.14, leadRelease: 0.12 },
} as const

export function createEngine(bpm: number, arrangement: Arrangement = 'lofi') {
  const sound = sounds[arrangement]
  const destination = Tone.getDestination()
  const output = new Tone.Volume(-12)
  const compressor = new Tone.Compressor({ threshold: -18, ratio: 3, attack: 0.01, release: 0.2 })
  const limiter = new Tone.Limiter(-3)
  output.chain(compressor, limiter, destination)
  const reverb = new Tone.Reverb({ decay: 3, wet: sound.reverb })
  reverb.connect(output)

  const filter = new Tone.Filter(sound.cutoff, 'lowpass')
  const delay = new Tone.FeedbackDelay({ delayTime: 60 / bpm * 0.75, feedback: 0.18, wet: sound.delay })
  filter.chain(delay, reverb)
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: sound.pad },
    envelope: { attack: sound.padAttack, decay: 0.4, sustain: 0.72, release: 1.25 },
    volume: -13,
  }).connect(reverb)
  pad.maxPolyphony = 6
  const bass = new Tone.Synth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.28, sustain: 0.65, release: 0.24 },
    volume: -10,
  }).connect(output)
  const melody = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: sound.lead },
    envelope: { attack: 0.008, decay: 0.19, sustain: 0.48, release: sound.leadRelease },
    volume: -8,
  }).connect(filter)
  melody.maxPolyphony = 6
  const kick = new Tone.MembraneSynth({
    octaves: 2, pitchDecay: 0.035,
    envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.12 },
    volume: -16,
  }).connect(output)
  const hatFilter = new Tone.Filter(6200, 'highpass').connect(output)
  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.005, decay: 0.045, sustain: 0, release: 0.025 },
    volume: -28,
  }).connect(hatFilter)
  const durationPerStep = 30 / bpm
  function trigger(note: NoteEvent, gridTime: number) {
    const time = gridTime + note.jitterSeconds
    const duration = note.durationSteps * durationPerStep
    const frequency = Tone.Frequency(note.midi, 'midi').toFrequency()
    if (note.voice === 'hat') {
      hat.triggerAttackRelease(duration, time, note.velocity)
    } else if (note.voice === 'kick') {
      kick.triggerAttackRelease(frequency, duration, time, note.velocity)
    } else if (note.voice === 'bass') {
      bass.triggerAttackRelease(frequency, duration, time, note.velocity)
    } else {
      const frequencies = [frequency, ...(note.harmony ?? []).map(midi => Tone.Frequency(midi, 'midi').toFrequency())]
      const instrument = note.voice === 'pad' ? pad : melody
      instrument.triggerAttackRelease(frequencies, duration, time, note.velocity / Math.sqrt(note.voice === 'pad' ? 1 : frequencies.length))
    }
  }

  return {
    ready: reverb.ready,
    trigger,
    connectAnalyser(analyser: Tone.FFT) { limiter.connect(analyser) },
    stop() {
      output.volume.rampTo(-90, 0.035)
      window.setTimeout(() => {
        for (const node of [hat, hatFilter, kick, melody, bass, pad, delay, filter, reverb, output, compressor, limiter]) node.dispose()
      }, 80)
    },
  }
}




