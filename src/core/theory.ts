export const scales = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  pentatonic: [0, 2, 4, 7, 9],
}
export type Scale = keyof typeof scales

export function hashUsername(username: string): number {
  let hash = 2166136261
  for (const char of username.trim().toLowerCase()) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  }
  return hash >>> 0
}

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function chordForBar(root: number, scale: Scale, bar: number): number[] {
  // Pentatonic melody uses the major progression as its accompaniment.
  const minor = scale === 'minor'
  const degrees = minor ? scales.minor : scales.major
  const degree = (minor ? [0, 5, 2, 6] : [0, 4, 5, 3])[bar % 4]
  return [degree, degree + 2, degree + 4].map(index => root + degrees[index % 7] + 12 * Math.floor(index / 7))
}

const contours = {
  rise: [-3, -2, 0, 1, 2, 4, 6],
  fall: [6, 4, 2, 1, 0, -2, -3],
  arch: [-3, 0, 3, 5, 3, 0, -2],
  dip: [2, 0, -3, -4, -2, 1, 3],
}

// Read the shape of the week from normalized activity on either side of its midpoint.
export function weekContour(levels: readonly number[], bar: number, variation: number) {
  const early = levels.slice(0, 3).reduce((sum, level) => sum + level, 0)
  const late = levels.slice(4).reduce((sum, level) => sum + level, 0)
  if (late - early > 0.55) return contours.rise
  if (early - late > 0.55) return contours.fall
  return (bar % 4 < 2) === (variation < 0.7) ? contours.arch : contours.dip
}

export function melodyPitch(root: number, scale: Scale, chord: number[], level: number, chordWeight: number, previous?: number, contour = 0): number {
  const target = root + 2 + 18 * level + contour
  const chordClasses = chord.map(note => (note - root) % 12)
  let best = root
  let bestScore = Infinity
  for (let interval = -5; interval <= 24; interval++) {
    const pitchClass = (interval + 12) % 12
    const midi = root + interval
    if (!scales[scale].includes(pitchClass) || (previous !== undefined && Math.abs(previous - midi) > 7)) continue
    const score = Math.abs(midi - target) - (chordClasses.includes(pitchClass) ? chordWeight : 0)
      + (midi === previous ? 2 : 0)
    if (score < bestScore) {
      best = midi
      bestScore = score
    }
  }
  return best
}

