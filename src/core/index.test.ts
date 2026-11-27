import { expect, it } from 'vitest'
import { buildSong, calendarSteps, calendarWeeks } from './index'
import { activityLevels } from './normalize'
import { chooseProgression, chordForDegree, scales } from './theory'

function calendar(countAt: (step: number) => number) {
  return Array.from({ length: calendarSteps }, (_, step) => ({
    date: new Date(Date.UTC(2026, 0, 4 + step)).toISOString().slice(0, 10),
    count: countAt(step),
  }))
}

it('uses curved nonzero midranks and keeps zeros separate', () => {
  expect(activityLevels([0, 1, 2, 2, 3])).toEqual([0, 0, Math.pow(0.5, 0.7), Math.pow(0.5, 0.7), 1])
  expect(activityLevels([0, 300])).toEqual([0, Math.pow(0.5, 0.7)])
})

it('is deterministic across username casing and day order', () => {
  const days = calendar(step => step % 5)
  const first = buildSong('Octocat', days)
  const second = buildSong('octocat', days.reverse())
  expect(first.root).toBe(second.root)
  expect(first.notes).toEqual(second.notes)
})

it('uses ranks even when the raw count range changes', () => {
  const sparse = calendar(step => step % 4)
  const scaled = sparse.map(day => ({ ...day, count: day.count * 100 }))
  expect(buildSong('rank', sparse)).toEqual(buildSong('rank', scaled))
})

it('plays one accompaniment bar for an empty calendar', () => {
  const song = buildSong('empty', calendar(() => 0))
  expect(song.bpm).toBe(80)
  expect(song.notes.filter(note => note.voice === 'melody' || note.voice === 'hat')).toHaveLength(0)
  for (const voice of ['pad', 'bass', 'kick']) {
    expect(song.notes.filter(note => note.voice === voice).map(note => note.step))
      .toEqual([0])
  }
  expect(song.steps).toBe(8)
})

it('chooses different progressions for rising and falling activity', () => {
  for (const scale of ['major', 'minor'] as const) {
    const rising = chooseProgression(scale, 'standard', [0.05, 0.3, 0.5, 0.9], 0.5)
    const falling = chooseProgression(scale, 'standard', [0.9, 0.5, 0.3, 0.05], 0.5)
    expect(rising).not.toEqual(falling)
    expect(chooseProgression(scale, 'standard', [0.05, 0.3, 0.5, 0.9], 0.5, rising)).not.toEqual(rising)
  }
})
it.each(['major', 'minor', 'pentatonic'] as const)('keeps dense %s melody in scale and within a fifth', scale => {
  const song = buildSong('dense', calendar(step => 20 + (83 * step) % 281), { scale })
  const melody = song.notes.filter(note => note.voice === 'melody')
  expect(song.bpm).toBe(120)
  expect(melody).toHaveLength(calendarSteps)
  expect(new Set(melody.map(note => note.step)).size).toBe(calendarSteps)
  for (const [index, note] of melody.entries()) {
    expect(note.step % 8).toBeLessThan(7)
    expect(scales[scale]).toContain((note.midi - song.root + 12) % 12)
    expect(note.harmony).toEqual([note.midi + 12])
    expect(note.velocity).toBeGreaterThanOrEqual(0.3)
    expect(note.velocity).toBeLessThanOrEqual(0.9)
    expect(Math.abs(note.jitterSeconds)).toBeLessThanOrEqual(0.01)
    if (index > 0) expect(Math.abs(note.midi - melody[index - 1].midi)).toBeLessThanOrEqual(7)
  }
})

it('changes the groove while preserving the calendar, key and tempo', () => {
  const days = calendar(() => 20)
  const lofi = buildSong('presets', days)
  const ambient = buildSong('presets', days, { arrangement: 'ambient' })
  const pulse = buildSong('presets', days, { arrangement: 'pulse' })
  for (const song of [ambient, pulse]) {
    expect(song.key).toBe(lofi.key)
    expect(song.bpm).toBe(lofi.bpm)
    expect(song.notes.filter(note => note.voice === 'pad')).toEqual(lofi.notes.filter(note => note.voice === 'pad'))
    expect(song.notes.filter(note => note.voice === 'melody').map(note => note.step))
      .toEqual(lofi.notes.filter(note => note.voice === 'melody').map(note => note.step))
  }
  expect(ambient.notes.some(note => note.voice === 'kick' || note.voice === 'hat')).toBe(false)
  expect(pulse.notes.filter(note => note.voice === 'bass')).toHaveLength(calendarWeeks * 2)
})


it('skips extra empty weeks and keeps the progression in playback order', () => {
  const song = buildSong('gaps', calendar(step => [0, 35, 43].includes(step) ? 1 : 0))
  expect(song.weeks).toEqual([0, 1, 5, 6, 7])
  expect(song.steps).toBe(40)
  expect(song.notes.filter(note => note.voice === 'melody').map(note => note.step)).toEqual([0, 16, 25])
  expect(song.notes.filter(note => note.voice === 'bass').map(note => note.step)).toEqual([0, 8, 16, 24, 32])
  for (const note of song.notes.filter(note => note.voice === 'bass')) {
    expect(scales[song.scale]).toContain((note.midi - song.root + 36) % 12)
  }
})

it('shapes distinct melodies from the same counts in a different order', () => {
  const rising = buildSong('contour', calendar(step => 1 + step % 7))
  const falling = buildSong('contour', calendar(step => 7 - step % 7))
  const melody = (song: ReturnType<typeof buildSong>) => song.notes.filter(note => note.voice === 'melody')
  expect(rising.key).toBe(falling.key)
  expect(rising.bpm).toBe(falling.bpm)
  expect(melody(rising).map(note => note.step)).toEqual(melody(falling).map(note => note.step))
  expect(melody(rising).slice(0, 7).map(note => note.midi)).not.toEqual(melody(falling).slice(0, 7).map(note => note.midi))
})

it('develops an eight-bar phrase even with steady contributions', () => {
  const song = buildSong('steady', calendar(() => 5))
  const melody = song.notes.filter(note => note.voice === 'melody')
  expect(melody.slice(0, 28).map(note => note.midi)).not.toEqual(melody.slice(28, 56).map(note => note.midi))
})


it('changes the actual bass progression as weekly activity rises or falls', () => {
  const rising = buildSong('harmony', calendar(step => 2 + Math.floor(step / 7) % 4))
  const falling = buildSong('harmony', calendar(step => 5 - Math.floor(step / 7) % 4))
  const roots = (song: typeof rising) => song.notes.filter(note => note.voice === 'bass' && note.step % 8 === 0).map(note => note.midi)
  expect(rising.weeks).toEqual(falling.weeks)
  expect(roots(rising).slice(0, 4)).not.toEqual(roots(falling).slice(0, 4))
  expect(roots(rising).slice(0, 4)).not.toEqual(roots(rising).slice(4, 8))
})

it('introduces a second chord on a strong late-week surge', () => {
  const days = calendar(step => step % 7 < 4 ? 1 : 25)
  const song = buildSong('surge', days)
  const lifts = song.notes.filter(note => note.voice === 'bass' && note.step % 8 === 4)
  expect(lifts.length).toBeGreaterThan(0)
  for (const lift of lifts) {
    const first = song.notes.find(note => note.voice === 'bass' && note.step === lift.step - 4)
    expect(lift.midi).not.toBe(first?.midi)
  }
})

it('gives Chaâbi and Metal different rhythms without changing calendar timing', () => {
  const days = calendar(() => 20)
  const chaabi = buildSong('genres', days, { arrangement: 'chaabi' })
  const metal = buildSong('genres', days, { arrangement: 'metal' })
  expect(chaabi.weeks).toEqual(metal.weeks)
  expect(chaabi.bpm).toBe(metal.bpm)
  expect(chaabi.notes.some(note => note.voice === 'kick' && note.step === 3 && note.midi === 48)).toBe(true)
  expect(metal.notes.filter(note => note.voice === 'snare').slice(0, 2).map(note => note.step)).toEqual([2, 6])
  expect(metal.notes.filter(note => note.voice === 'pad').length).toBeGreaterThan(chaabi.notes.filter(note => note.voice === 'pad').length)
  expect(chordForDegree(60, 'minor', 5)).toEqual([68, 72, 75])
})

it('voices the same commit dates as picked Chaâbi and muted or ringing Metal phrases', () => {
  const days = calendar(day => 1 + day % 7)
  const notes = (arrangement: 'chaabi' | 'metal') =>
    buildSong('genre articulation', days, { arrangement }).notes.filter(note => note.voice === 'melody')
  const chaabi = notes('chaabi')
  const metal = notes('metal')
  expect(chaabi.map(note => note.step)).toEqual(metal.map(note => note.step))
  expect(chaabi.map(note => note.midi)).not.toEqual(metal.map(note => note.midi))
  expect(metal.some(note => note.articulation === 'muted' && note.durationSteps < 0.45)).toBe(true)
  expect(metal.some(note => note.articulation === 'ringing' && note.durationSteps > 0.65)).toBe(true)
  expect(metal.filter(note => note.articulation === 'muted').every(note => note.harmony === undefined)).toBe(true)
})
