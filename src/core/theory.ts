import type { Feel, Mode, Register } from './genres/types'

export const scales = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  pentatonic: [0, 2, 4, 7, 9],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  minorPentatonic: [0, 3, 5, 7, 10]
} satisfies Record<Mode, number[]>
export type Scale = Mode

export const modeNames: Record<Mode, string> = {
  major: 'major', minor: 'minor', pentatonic: 'pentatonic', dorian: 'Dorian',
  harmonicMinor: 'harmonic minor', phrygianDominant: 'Phrygian dominant',
  phrygian: 'Phrygian', mixolydian: 'Mixolydian', minorPentatonic: 'minor pentatonic'
}


export function hashUsername(username: string): number {
  let hash = 2166136261
  for (const char of username.trim().toLowerCase()) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return hash >>> 0
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export const pitchClass = (midi: number) => ((midi % 12) + 12) % 12
export const midiHz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

export function pitchesIn(register: Register, root: number, mode: Mode): number[] {
  const degrees = scales[mode]
  return Array.from({ length: register[1] - register[0] + 1 }, (_, index) => register[0] + index)
    .filter(midi => degrees.includes(pitchClass(midi - root)))
}

export function voiceChord(root: number, mode: Mode, degree: number, register: Register, voicing: 'triad' | 'seventh' | 'power') {
  const degrees = scales[mode === 'pentatonic' ? 'major' : mode === 'minorPentatonic' ? 'minor' : mode]
  const notes = (voicing === 'seventh' ? [0, 2, 4, 6] : [0, 2, 4]).map(offset =>
    root + degrees[(degree + offset) % degrees.length])
  if (voicing === 'power') {
    const low = register[0] + pitchClass(notes[0] - register[0])
    return [low, low + 7 <= register[1] ? low + 7 : low - 5]
  }
  return [...new Set(notes.map(note => register[0] + pitchClass(note - register[0])))]
    .filter(note => note <= register[1]).sort((a, b) => a - b)
}

export function chordRoot(root: number, mode: Mode, degree: number) {
  return root + scales[mode === 'pentatonic' ? 'major' : mode === 'minorPentatonic' ? 'minor' : mode][degree % 7]
}

export function leadPitch(
  candidates: readonly number[], chord: readonly number[], percentile: number,
  palette: number, strong: boolean, previous?: number,
): number {
  // Fold ranks around the center of the register. A high rank can answer downward.
  const ordered = [...candidates].sort((a, b) =>
    Math.abs(a - palette) - Math.abs(b - palette) || a - b)
  const target = ordered[Math.round(percentile * (ordered.length - 1))]
  const near = candidates.filter(pitch => previous === undefined || Math.abs(pitch - previous) <= 7)
  const chordPitches = near.filter(pitch => chord.some(note => pitchClass(note) === pitchClass(pitch)))
  const choices = strong && chordPitches.length ? chordPitches : near
  return choices.reduce((best, pitch) =>
    Math.abs(pitch - target) < Math.abs(best - target) ? pitch : best, choices[0])
}

export function pulseStep(pulse: number, feel: Feel) {
  return feel.pulses === 12 ? Math.floor(pulse / 3) * 2 + (pulse % 3) / 2 : pulse / 2
}

export function stepSeconds(step: number, bpm: number, feel: Feel) {
  const offset = step % 2
  const swung = offset <= 1 ? offset * (1 + feel.swing) : 1 + feel.swing + (offset - 1) * (1 - feel.swing)
  return (step - offset + swung) * (30 / bpm)
}
