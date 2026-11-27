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

type HarmonicStyle = 'standard' | 'chaabi' | 'metal'

const progressions = {
  major: {
    quiet: [[0, 3, 0, 4], [0, 5, 3, 0], [5, 3, 0, 4]],
    rising: [[0, 1, 3, 4], [0, 3, 5, 4], [0, 5, 1, 4]],
    falling: [[0, 4, 5, 3], [5, 4, 3, 0], [0, 2, 1, 0]],
    busy: [[0, 4, 1, 3], [5, 3, 0, 4], [0, 2, 3, 4]],
    chaabi: [[0, 3, 1, 0], [0, 1, 4, 0], [0, 5, 4, 0]],
    metal: [[0, 5, 3, 4], [0, 2, 5, 3], [5, 3, 4, 0]],
  },
  minor: {
    quiet: [[0, 5, 3, 0], [0, 2, 5, 0], [0, 3, 0, 6]],
    rising: [[0, 3, 5, 6], [0, 5, 3, 4], [0, 2, 3, 6]],
    falling: [[0, 6, 5, 4], [5, 3, 2, 0], [0, 6, 3, 0]],
    busy: [[0, 5, 6, 4], [0, 2, 6, 5], [5, 6, 0, 4]],
    chaabi: [[0, 3, 4, 0], [0, 6, 3, 0], [0, 2, 4, 0]],
    metal: [[0, 5, 2, 6], [0, 6, 5, 4], [0, 2, 3, 5]],
  },
}

export function chooseProgression(
  scale: Scale, style: HarmonicStyle, activity: readonly number[], random: number, previous?: readonly number[],
): readonly number[] {
  // Pentatonic melodies use the major key's diatonic accompaniment.
  const pool = progressions[scale === 'minor' ? 'minor' : 'major']
  const first = activity[0] ?? 0
  const last = activity.at(-1) ?? first
  const average = activity.reduce((total, value) => total + value, 0) / Math.max(1, activity.length)
  const mood = last - first > 0.25 ? 'rising' : first - last > 0.25 ? 'falling' : average > 0.55 ? 'busy' : 'quiet'
  const candidates = style === 'standard'
    ? pool[mood]
    : [...pool[mood].slice(0, 2), ...pool[style]]
  const unique = candidates.filter((phrase, index) =>
    candidates.findIndex(other => other.every((degree, bar) => degree === phrase[bar])) === index)
  const choices = unique.filter(phrase => !previous?.every((degree, bar) => degree === phrase[bar]))
  return choices[Math.floor(random * choices.length)]
}

export function chordForDegree(root: number, scale: Scale, degree: number): number[] {
  const degrees = scale === 'minor' ? scales.minor : scales.major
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

export function melodyPitch(root: number, scale: Scale, chord: number[], level: number, chordWeight: number, previous?: number, contour = 0, repeatPenalty = 2): number {
  const target = root + 2 + 18 * level + contour
  const chordClasses = chord.map(note => (note - root) % 12)
  let best = root
  let bestScore = Infinity
  for (let interval = -5; interval <= 24; interval++) {
    const pitchClass = (interval + 12) % 12
    const midi = root + interval
    if (!scales[scale].includes(pitchClass) || (previous !== undefined && Math.abs(previous - midi) > 7)) continue
    const score = Math.abs(midi - target) - (chordClasses.includes(pitchClass) ? chordWeight : 0)
      + (midi === previous ? repeatPenalty : 0)
    if (score < bestScore) {
      best = midi
      bestScore = score
    }
  }
  return best
}
