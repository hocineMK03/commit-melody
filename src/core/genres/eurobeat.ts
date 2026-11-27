import type { GenreProfile } from './types'

const eurobeat = {
  name: "Eurobeat",
  bpmRange: [150,165],
  tempoCurve: 0.8,
  feel: {
    kind: "straight",
    swing: 0,
    pulses: 16,
  },
  modes: ["minor","harmonicMinor"],
  progressions: [[0,5,6,6],[0,3,4,0],[0,5,2,6]],
  voicing: "triad",
  registers: {
    bass: [36,59],
    chords: [48,69],
    lead: [60,77],
    arp: [52,73],
  },
  instruments: {
    bass: { synth: "triangle", db: -14, lowpass: 1000, envelope: [0.015,0.22,0.72,0.18] },
    chords: { synth: "sawtooth", db: -24, lowpass: 3000, envelope: [0.09,0.45,0.63,0.36] },
    lead: [{"synth":"fatsawtooth","db":-16,"lowpass":4950,"envelope":[0.008,0.17,0.37,0.17],"spread":28,"oscillators":5,"chorus":true},{"synth":"fatsawtooth","db":-15,"lowpass":4600,"envelope":[0.01,0.17,0.42,0.18],"spread":20,"oscillators":3,"chorus":true}],
    arp: { synth: "triangle", db: -23, lowpass: 3500, envelope: [0.007,0.085,0.15,0.08] },
  },
  bassPattern: "octaves",
  harmonyPattern: "sustain",
  leadDensity: 0.97,
  leadGate: 0.72,
  drums: {
    kick: [0,4,8,12],
    snare: [4,12],
    hat: [2,6,10,14],
    timbre: "kit",
    lowpass: 6600,
    db: -17,
    openHat: true,
  },
  mix: {
    low: 1,
    high: 0,
    reverb: 0.19,
    decay: 2.3,
  },
  peak: 0.61,
  finaleTranspose: 2,
} satisfies GenreProfile

export default eurobeat

