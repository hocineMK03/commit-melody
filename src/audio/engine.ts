import * as Tone from 'tone'
import { genres, stepSeconds, type Arrangement, type Automation, type GenreProfile, type NoteEvent } from '@/core'
import type { Instrument } from '@/core/genres'
import { midiHz } from '@/core/theory'

export function createEngine(bpm: number, arrangement: Arrangement = 'lofi', leadVariant = 0) {
  const profile: GenreProfile = genres[arrangement]
  const owned: Array<{ dispose: () => unknown }> = []
  function own<T extends { dispose: () => unknown }>(node: T): T {
    owned.push(node)
    return node
  }

  const volume = own(new Tone.Volume(-12))
  const highpass = own(new Tone.Filter({ frequency: 30, type: 'highpass', rolloff: -24 }))
  const eq = own(new Tone.EQ3({ low: profile.mix.low, mid: 0, high: profile.mix.high, lowFrequency: 180, highFrequency: 3800 }))
  const compressor = own(new Tone.Compressor({ threshold: -18, ratio: 3, attack: 0.012, release: 0.2 }))
  const limiter = own(new Tone.Limiter(-3))
  volume.chain(highpass, eq, compressor, limiter, Tone.getDestination())

  const reverb = own(new Tone.Reverb({ decay: profile.mix.decay, wet: profile.mix.reverb })).connect(volume)
  const tonalCeiling = own(new Tone.Filter({ frequency: 5000, type: 'lowpass', rolloff: -24 })).connect(reverb)
  const filters: Array<{ filter: Tone.Filter; ceiling: number; minimum: number }> = []

  function layer(spec: Instrument, highpassHz: number, polyphony: number, foreground = false) {
    const ceiling = Math.min(5000, spec.lowpass)
    const lowpass = own(new Tone.Filter({ frequency: ceiling, type: 'lowpass', rolloff: -24 }))
    const high = own(new Tone.Filter(highpassHz, 'highpass'))
    high.chain(lowpass, tonalCeiling)
    filters.push({ filter: lowpass, ceiling, minimum: foreground ? 0.65 : 0 })

    const chorus = spec.chorus ? own(new Tone.Chorus({ frequency: 1.6, delayTime: 3.5, depth: 0.55, wet: 0.33 })).start().connect(high) : high
    const destination = spec.distortion ? own(new Tone.Distortion({ distortion: spec.distortion, oversample: '2x', wet: 0.76 })).connect(chorus) : chorus
    const [attack, decay, sustain, release] = spec.envelope
    const envelope = { attack, decay, sustain, release }

    if (spec.synth === 'pluck') {
      const gain = own(new Tone.Gain(0)).connect(destination)
      const voice = own(new Tone.PluckSynth({ volume: spec.db, dampening: ceiling, attackNoise: 0.65 + decay, resonance: 0.91, release })).connect(gain)
      return (pitches: number[], duration: number, time: number, velocity: number) => {
        gain.gain.setTargetAtTime(velocity, time, 0.003)
        voice.triggerAttackRelease(midiHz(pitches[0]), duration, time)
      }
    }
    if (spec.synth === 'fm') {
      const voice = own(new Tone.PolySynth(Tone.FMSynth, {
        volume: spec.db, harmonicity: 2, modulationIndex: 1.35,
        oscillator: { type: 'sine' }, modulation: { type: 'sine' }, envelope,
        modulationEnvelope: { attack: 0.005, decay: 0.15, sustain: 0.07, release: 0.14 },
      })).connect(destination)
      voice.maxPolyphony = polyphony
      return (pitches: number[], duration: number, time: number, velocity: number) =>
        voice.triggerAttackRelease(pitches.map(midiHz), duration, time, velocity)
    }
    const oscillator = spec.synth === 'fatsawtooth'
      ? { type: spec.synth, spread: spec.spread ?? 18, count: spec.oscillators ?? 3 } as const
      : { type: spec.synth } as const
    if (spec.bend || spec.glide) {
      const voice = own(new Tone.Synth({ oscillator, envelope, volume: spec.db, portamento: spec.glide ?? 0 })).connect(destination)
      return (pitches: number[], duration: number, time: number, velocity: number, bend = 0) => {
        voice.detune.setValueAtTime(bend, time)
        if (bend) voice.detune.linearRampToValueAtTime(0, time + Math.min(duration * 0.6, 0.065))
        voice.triggerAttackRelease(midiHz(pitches[0]), duration, time, velocity)
      }
    }
    const voice = own(new Tone.PolySynth(Tone.Synth, { volume: spec.db, oscillator, envelope })).connect(destination)
    voice.maxPolyphony = polyphony
    return (pitches: number[], duration: number, time: number, velocity: number) =>
      voice.triggerAttackRelease(pitches.map(midiHz), duration, time, velocity)
  }

  const bass = layer(profile.instruments.bass, 26, 3)
  const chords = layer(profile.instruments.chords, midiHz(profile.registers.chords[0]) * 0.8, 8)
  const cleanGuitar = arrangement === 'metal' ? layer({
    synth: 'fm', db: -15, lowpass: 2700, envelope: [0.006, 0.105, 0.12, 0.1], chorus: true,
  }, midiHz(profile.registers.chords[0]) * 0.8, 4) : undefined
  const chosenLead = profile.instruments.lead[leadVariant % profile.instruments.lead.length]
  const leadSpec = { ...chosenLead, db: chosenLead.db + 3 }
  const leadHighpass = midiHz(profile.registers.lead[0]) * 0.75
  const melody = layer(leadSpec, leadHighpass, arrangement === 'metal' ? 4 : 6, true)
  const muted = arrangement === 'metal' ? layer({
    ...leadSpec, lowpass: 1450, envelope: [0.006, 0.075, 0.15, 0.05],
  }, leadHighpass, 2, true) : undefined
  const arp = profile.instruments.arp && profile.registers.arp
    ? layer(profile.instruments.arp, midiHz(profile.registers.arp[0]) * 0.7, 4) : undefined
  const sub = profile.instruments.sub ? layer(profile.instruments.sub, 26, 2) : undefined

  const drumSectionGain = own(new Tone.Gain(1)).connect(volume)
  const drumLevels = arrangement === 'eurobeat'
    ? { intro: 0.35, build: 0.64, main: 1, breakdown: 0.17, outro: 0.85 }
    : { intro: 0.74, build: 0.86, main: 1, breakdown: 0.54, outro: 0.72 }
  const drums = profile.drums
  const drumBus = own(new Tone.Filter(Math.min(5000, drums.lowpass), 'lowpass')).connect(drumSectionGain)
  const drumGain = own(new Tone.Volume(drums.db)).connect(drumBus)
  const hatBus = own(new Tone.Filter(drums.lowpass, 'lowpass')).connect(drumSectionGain)
  const hatFilter = own(new Tone.Filter(Math.min(4300, drums.lowpass * 0.55), 'highpass')).connect(hatBus)
  const noise = own(new Tone.Noise(drums.timbre === 'noise' ? 'pink' : 'white')).start()
  function noiseHit(destination: Tone.ToneAudioNode, db: number, options: ConstructorParameters<typeof Tone.AmplitudeEnvelope>[0]) {
    const envelope = own(new Tone.AmplitudeEnvelope(options)).connect(own(new Tone.Volume(db)).connect(destination))
    noise.connect(envelope)
    return envelope
  }
  const hat = noiseHit(hatFilter, drums.db - 9, { attack: 0.003, decay: 0.045, sustain: 0.22, release: 0.025 })
  const snareFilter = own(new Tone.Filter(drums.timbre === 'darbouka' ? 2200 : 1550, 'bandpass')).connect(drumGain)
  const snare = noiseHit(snareFilter, -3, { attack: 0.004, decay: 0.11, sustain: 0.08, release: 0.045 })
  const crackle = profile.texture
    ? noiseHit(own(new Tone.Filter(2900, 'bandpass')).connect(volume), -31, { attack: 0.001, decay: 0.018, sustain: 0, release: 0.02 })
    : undefined
  const snareReverb = drums.timbre === 'gated' ? own(new Tone.Reverb({ decay: 0.75, wet: 1 })) : undefined
  const gate = snareReverb ? own(new Tone.Gain(0)).connect(drumGain) : undefined
  if (snareReverb && gate) snare.chain(snareReverb, gate)
  const membrane = own(new Tone.MembraneSynth({
    octaves: drums.timbre === 'darbouka' ? 1.2 : drums.timbre === 'orchestral' ? 0.75 : 2.1,
    pitchDecay: 0.027,
    envelope: { attack: 0.005, decay: 0.18, sustain: 0.04, release: 0.11 },
  })).connect(drumGain)
  const tap = drums.timbre === 'darbouka' ? own(new Tone.MembraneSynth({
    octaves: 0.6, pitchDecay: 0.014,
    envelope: { attack: 0.004, decay: 0.06, sustain: 0, release: 0.05 }, volume: -4,
  })).connect(drumGain) : undefined

  function automate(event: Automation, time: number) {
    for (const { filter, ceiling, minimum } of filters) filter.frequency.setTargetAtTime(ceiling * Math.max(minimum, event.cutoff), time, 0.095)
    reverb.wet.setTargetAtTime(event.wet, time, 0.14)
    drumSectionGain.gain.setTargetAtTime(drumLevels[event.section], time, 0.045)
  }

  function trigger(note: NoteEvent, gridTime: number) {
    const time = gridTime + note.jitterSeconds
    const duration = stepSeconds(note.step + note.durationSteps, bpm, profile.feel) - stepSeconds(note.step, bpm, profile.feel)
    if (note.voice === 'kick' || note.voice === 'timpani') {
      membrane.triggerAttackRelease(midiHz(note.midi), duration, time, note.velocity)
      return
    }
    if (note.voice === 'snare') {
      snare.triggerAttackRelease(duration, time, note.velocity)
      tap?.triggerAttackRelease(midiHz(54), duration, time, note.velocity)
      if (gate) {
        gate.gain.cancelScheduledValues(time)
        gate.gain.setTargetAtTime(0.65, time, 0.008)
        gate.gain.setTargetAtTime(0, time + 0.17, 0.014)
      }
      return
    }
    if (note.voice === 'hat' || note.voice === 'texture') {
      const envelope = note.voice === 'hat' ? hat : crackle
      envelope?.triggerAttackRelease(duration, time, note.velocity)
      return
    }
    const sources = { pad: note.articulation === 'clean' ? cleanGuitar ?? chords : chords, bass, melody: note.articulation === 'muted' ? muted ?? melody : melody, arp, sub }
    const pitches = [note.midi, ...(note.harmony ?? [])]
    sources[note.voice]?.(pitches, duration, time, note.velocity / Math.sqrt(pitches.length), note.bend)
  }

  function dispose() {
    for (const node of owned.reverse()) node.dispose()
  }
  return {
    ready: Promise.all([reverb.ready, snareReverb?.ready]),
    trigger, automate, dispose,
    connectAnalyser(analyser: Tone.FFT) { limiter.connect(analyser) },
    stop() {
      volume.volume.rampTo(-90, 0.035)
      setTimeout(dispose, 80)
    },
  }
}
