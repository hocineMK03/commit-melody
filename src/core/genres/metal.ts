import type { GenreProfile } from './types'

const metal = {
  name: "Metal",
  bpmRange: [130, 180],
  tempoCurve: 0.7,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["minor", "phrygian", "harmonicMinor"],
  // pedal-point riffs: sit on the root, move only occasionally
  progressions: [[0, 0, 5, 0], [0, 0, 1, 0], [0, 0, 0, 6], [0, 0, 2, 5]],
  voicing: "power",
  registers: {
    bass: [28, 40],
    chords: [40, 52], // floor at E2 so it stops muddying the bass
    lead: [64, 76],
  },
  instruments: {
    bass: {
      synth: "sawtooth",
      db: -16,
      lowpass: 1800,
      envelope: [0.01, 0.12, 0.8, 0.1],
      distortion: 0.3,
    },
    chords: {
      synth: "fatsawtooth",
      db: -14,
      lowpass: 3800,
      envelope: [0.005, 0.1, 0.25, 0.05], // tight palm-mute feel
      distortion: 0.85,
    },
    lead: [
      { synth: "sawtooth", db: -15, lowpass: 4000, envelope: [0.008, 0.15, 0.7, 0.2], distortion: 0.6 },
      { synth: "fatsawtooth", db: -17, lowpass: 3900, envelope: [0.008, 0.15, 0.65, 0.18], distortion: 0.55 },
    ],
  },
  bassPattern: "eighth", // follows the chugs
  harmonyPattern: "chugs",
  leadDensity: 0.55,
  leadGate: 0.62,
  drums: {
    kick: [0, 2, 8, 10],              // locked to the chugs, not four-on-the-floor
    snare: [4, 12],
    hat: [0, 2, 4, 6, 8, 10, 12, 14], // straight 8ths instead of disco offbeats
    timbre: "kit",
    lowpass: 6000,
    db: -13,
    busyKick: [4, 6, 7, 12, 14, 15],  // double-kick fills on high activity
  },
  mix: {
    low: 3,
    high: 1,
    reverb: 0.06,
    decay: 1.2,
  },
  peak: 0.75,
  rootClasses: [4, 2, 0, 1],
} satisfies GenreProfile

export default metal