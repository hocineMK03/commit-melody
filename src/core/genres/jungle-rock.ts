import type { GenreProfile } from './types'

const jungleRock = {
  name: 'Jungle Rock',
  bpmRange: [138, 160],
  tempoCurve: 0.8,
  feel: { kind: 'straight', swing: 0, pulses: 16 },
  modes: ['minorPentatonic', 'minor'],
  progressions: [[0, 2, 3, 0], [0, 6, 5, 3], [0, 0, 3, 6]],
  voicing: 'power',
  registers: { bass: [35, 47], chords: [42, 60], lead: [60, 76] },
  instruments: {
    bass: { synth: 'sawtooth', db: -17, lowpass: 900, envelope: [0.008, 0.1, 0.66, 0.1], distortion: 0.21 },
    chords: { synth: 'fatsawtooth', db: -18, lowpass: 3750, envelope: [0.006, 0.13, 0.3, 0.11], distortion: 0.67 },
    lead: [
      { synth: 'sawtooth', db: -14, lowpass: 3850, envelope: [0.007, 0.17, 0.6, 0.2], distortion: 0.53, bend: 85 },
      { synth: 'triangle', db: -14, lowpass: 3550, envelope: [0.006, 0.21, 0.55, 0.17], distortion: 0.57, bend: 65 },
    ],
  },
  bassPattern: 'eighth',
  harmonyPattern: 'strum',
  guitarRhythms: [[0, 0.5, 2, 3.5, 4.5, 6, 7], [0, 1.5, 2.5, 4, 4.5, 6.5]],
  leadDensity: 0.86,
  leadGate: 0.75,
  drums: { kick: [0, 3, 8, 11], busyKick: [6, 14], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], lowpass: 5800, db: -15, timbre: 'kit' },
  mix: { low: 1.5, high: 0, reverb: 0.11, decay: 1.6 },
  peak: 0.67,
} satisfies GenreProfile

export default jungleRock
