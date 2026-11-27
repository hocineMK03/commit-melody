import type { GenreProfile } from './types'

const classicRock = {
  name: 'Classic Rock',
  bpmRange: [98, 128],
  tempoCurve: 1.05,
  feel: { kind: 'shuffle', swing: 0.2, pulses: 16 },
  modes: ['mixolydian', 'dorian'],
  progressions: [[0, 3, 0, 4], [0, 6, 3, 0], [0, 3, 4, 3]],
  voicing: 'triad',
  registers: { bass: [36, 48], chords: [48, 66], lead: [57, 72] },
  instruments: {
    bass: { synth: 'triangle', db: -14, lowpass: 800, envelope: [0.008, 0.18, 0.64, 0.13] },
    chords: { synth: 'sawtooth', db: -17, lowpass: 2850, envelope: [0.007, 0.21, 0.24, 0.15], distortion: 0.34 },
    lead: [
      { synth: 'triangle', db: -14, lowpass: 3050, envelope: [0.009, 0.22, 0.54, 0.18], distortion: 0.35, bend: 55 },
      { synth: 'sawtooth', db: -16, lowpass: 2900, envelope: [0.007, 0.20, 0.43, 0.15], distortion: 0.26 },
    ],
  },
  bassPattern: 'broken',
  harmonyPattern: 'strum',
  guitarRhythms: [[0, 2, 3, 4, 6, 7], [0, 1, 2, 4, 5, 6]],
  leadDensity: 0.84,
  leadGate: 0.82,
  drums: { kick: [0, 7, 8], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14], lowpass: 4800, db: -17, timbre: 'kit' },
  mix: { low: 1, high: -1, reverb: 0.13, decay: 1.9 },
  peak: 0.65,
} satisfies GenreProfile

export default classicRock
