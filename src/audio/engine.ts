import * as Tone from 'tone'
import type { Arrangement, NoteEvent } from '@/core'

const sounds = {
  lofi: { pad: 'triangle', lead: 'triangle', cutoff: 4200, reverb: 0.25, delay: 0.12, padAttack: 0.24, leadRelease: 0.22, leadDecay: 0.19, leadSustain: 0.48 },
  ambient: { pad: 'sine', lead: 'sine', cutoff: 3300, reverb: 0.4, delay: 0.19, padAttack: 0.5, leadRelease: 0.4, leadDecay: 0.19, leadSustain: 0.48 },
  pulse: { pad: 'triangle', lead: 'fatsawtooth', cutoff: 3400, reverb: 0.16, delay: 0.07, padAttack: 0.14, leadRelease: 0.12, leadDecay: 0.19, leadSustain: 0.48 },
  chaabi: { pad: 'sine', lead: 'triangle', cutoff: 4600, reverb: 0.17, delay: 0.05, padAttack: 0.18, leadRelease: 0.12, leadDecay: 0.11, leadSustain: 0.13 },
  metal: { pad: 'fatsawtooth', lead: 'sawtooth', cutoff: 3600, reverb: 0.09, delay: 0.05, padAttack: 0.008, leadRelease: 0.09, leadDecay: 0.11, leadSustain: 0.42 },
} as const

export function createEngine(bpm: number, arrangement: Arrangement = 'lofi') {
  const sound = sounds[arrangement]
  const metal = arrangement === 'metal'
  const chaabi = arrangement === 'chaabi'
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
  const distortion = metal ? new Tone.Distortion({ distortion: 0.6, oversample: '2x', wet: 0.8 }).connect(filter) : undefined
  const pad = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: sound.pad },
    envelope: { attack: sound.padAttack, decay: metal ? 0.11 : 0.4, sustain: metal ? 0.36 : 0.72, release: metal ? 0.08 : 0.85 },
    volume: metal ? -19 : -13,
  }).connect(distortion ?? reverb)
  pad.maxPolyphony = 6
  const bass = new Tone.Synth({
    oscillator: { type: metal ? 'triangle' : 'sine' },
    envelope: { attack: 0.01, decay: 0.28, sustain: 0.65, release: 0.24 },
    volume: -10,
  }).connect(output)
  const leadEnvelope = { attack: 0.008, decay: sound.leadDecay, sustain: sound.leadSustain, release: sound.leadRelease }
  const melody = chaabi
    ? new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2,
        modulationIndex: 3.5,
        oscillator: { type: sound.lead },
        modulation: { type: 'sine' },
        envelope: leadEnvelope,
        modulationEnvelope: { attack: 0.005, decay: 0.09, sustain: 0.03, release: 0.07 },
        volume: -8,
      }).connect(filter)
    : new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: sound.lead },
        envelope: leadEnvelope,
        volume: metal ? -14 : -8,
      }).connect(distortion ?? filter)
  melody.maxPolyphony = metal ? 4 : 6

  const mutedFilter = distortion ? new Tone.Filter(1450, 'lowpass').connect(distortion) : undefined
  const mutedLead = mutedFilter ? new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth' },
    envelope: { attack: 0.006, decay: 0.075, sustain: 0.15, release: 0.05 },
    volume: -13,
  }).connect(mutedFilter) : undefined
  if (mutedLead) mutedLead.maxPolyphony = 2
  const kick = new Tone.MembraneSynth({
    octaves: chaabi ? 1 : 2, pitchDecay: chaabi ? 0.018 : 0.035,
    envelope: { attack: 0.005, decay: 0.18, sustain: 0, release: 0.12 },
    volume: -16,
  }).connect(output)
  const hatFilter = new Tone.Filter(6200, 'highpass').connect(output)
  const hat = new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.005, decay: 0.045, sustain: 0, release: 0.025 },
    volume: -28,
  }).connect(hatFilter)
  const snareFilter = metal ? new Tone.Filter(1800, 'bandpass').connect(output) : undefined
  const snare = snareFilter ? new Tone.NoiseSynth({
    noise: { type: 'white' },
    envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.04 },
    volume: -17,
  }).connect(snareFilter) : undefined
  const durationPerStep = 30 / bpm
  function trigger(note: NoteEvent, gridTime: number) {
    const time = gridTime + note.jitterSeconds
    const duration = note.durationSteps * durationPerStep
    const frequency = Tone.Frequency(note.midi, 'midi').toFrequency()
    if (note.voice === 'hat') {
      hat.triggerAttackRelease(duration, time, note.velocity)
    } else if (note.voice === 'snare') {
      snare?.triggerAttackRelease(duration, time, note.velocity)
    } else if (note.voice === 'kick') {
      kick.triggerAttackRelease(frequency, duration, time, note.velocity)
    } else if (note.voice === 'bass') {
      bass.triggerAttackRelease(frequency, duration, time, note.velocity)
    } else {
      const frequencies = [frequency, ...(note.harmony ?? []).map(midi => Tone.Frequency(midi, 'midi').toFrequency())]
      const instrument = note.voice === 'pad' ? pad : note.articulation === 'muted' ? mutedLead ?? melody : melody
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
        for (const node of [snare, snareFilter, hat, hatFilter, kick, mutedLead, mutedFilter, melody, bass, pad, distortion, delay, filter, reverb, output, compressor, limiter]) node?.dispose()
      }, 80)
    },
  }
}
