import { expect, it } from 'vitest'
import { arrangements, buildSong, calendarSteps, genres, stepSeconds, type Arrangement, type GenreProfile } from './index'
import { activityLevels } from './normalize'
import { pitchClass, pulseStep, scales, voiceChord } from './theory'
import { planSections } from './sections'

function calendar(countAt: (step: number) => number) {
  return Array.from({ length: calendarSteps }, (_, step) => ({
    date: new Date(Date.UTC(2026, 0, 4 + step)).toISOString().slice(0, 10),
    count: countAt(step),
  }))
}

const fixtures = {
  sparse: calendar(step => step % 20 === 0 ? 1 + step % 3 : 0),
  dense: calendar(step => 20 + (83 * step) % 281),
  bursty: calendar(step => step % 55 < 6 ? 500 * (step % 6 + 1) : 0),
}

it('uses curved nonzero midranks', () => {
  expect(activityLevels([0, 1, 2, 2, 3])).toEqual([0, 0, Math.pow(0.5, 0.7), Math.pow(0.5, 0.7), 1])
  expect(activityLevels([0, 300])).toEqual([0, Math.pow(0.5, 0.7)])
})

it('keeps arrangement choices stable across date order, username casing and count scale', () => {
  const first = buildSong('Octocat', fixtures.dense)
  const second = buildSong('octocat', [...fixtures.dense].reverse().map(day => ({ ...day, count: day.count * 100 })))
  expect(first.root).toBe(second.root)
  expect(first.notes).toEqual(second.notes)
  expect(first.automation).toEqual(second.automation)
  const differentUsers = Array.from({ length: 20 }, (_, index) => buildSong('listener-' + index, fixtures.sparse))
  expect(new Set(differentUsers.map(song => song.root)).size).toBeGreaterThan(3)
  expect(new Set(differentUsers.map(song => song.leadVariant)).size).toBe(2)
  expect(new Set(differentUsers.map(song => song.progressionVariant)).size).toBe(3)
  expect(new Set(differentUsers.map(song => song.rhythmVariant)).size).toBe(2)
})

it('keeps a single accompaniment bar if the calendar is empty', () => {
  const song = buildSong('empty', [])
  expect(song.steps).toBe(8)
  expect(song.bpm).toBe(genres.lofi.bpmRange[0])
  expect(song.notes.some(note => note.voice === 'pad')).toBe(true)
  expect(song.notes.some(note => note.voice === 'melody')).toBe(false)
})

it('skips extra empty weeks without putting melody on inactive dates', () => {
  const song = buildSong('gaps', calendar(step => [0, 35, 43].includes(step) ? 1 : 0))
  expect(song.weeks).toEqual([0, 1, 5, 6, 7])
  expect(song.notes.filter(note => note.voice === 'melody').map(note => note.step)).toEqual([0, 16, 25])
})

it.each(Object.keys(arrangements) as Arrangement[])('keeps %s within the tempo and register limits for all activity patterns', arrangement => {
  const profile: GenreProfile = genres[arrangement]
  const registers = {
    bass: profile.registers.bass, sub: profile.registers.bass, pad: profile.registers.chords,
    melody: profile.registers.lead, arp: profile.registers.arp,
  } as const
  for (const days of Object.values(fixtures)) {
    const song = buildSong('registers', days, { arrangement })
    expect(profile.modes).toContain(song.scale)
    expect(song.bpm).toBeGreaterThanOrEqual(profile.bpmRange[0])
    expect(song.bpm).toBeLessThanOrEqual(profile.bpmRange[1])
    expect(song.automation.length * 8).toBe(song.steps)
    const melody = song.notes.filter(note => note.voice === 'melody')
    expect(melody.length).toBeGreaterThan(0)
    expect(new Set(melody.map(note => note.step)).size).toBe(melody.length)
    for (const [index, note] of melody.entries()) {
      const section = song.automation[Math.floor(note.step / 8)].section
      const root = song.root + (section === 'outro' ? profile.finaleTranspose ?? 0 : 0)
      expect(scales[song.scale]).toContain(pitchClass(note.midi - root))
      if (index) expect(Math.abs(note.midi - melody[index - 1].midi)).toBeLessThanOrEqual(7)
    }
    for (const note of song.notes) {
      if (!(note.voice in registers)) continue
      const [low, high] = registers[note.voice as keyof typeof registers]!
      for (const midi of [note.midi, ...(note.harmony ?? [])]) {
        expect(midi).toBeGreaterThanOrEqual(low)
        expect(midi).toBeLessThanOrEqual(high)
      }
    }
  }
})

it('places peaks and breakdowns at positions in the activity curve', () => {
  const weeks = Array.from({ length: 14 }, (_, index) => index)
  const quietMiddle = [0, 0, 0.5, 0.9, 1, 0.9, 0.1, 0, 0, 0.1, 0.8, 0.9, 0.5, 0]
  const sections = planSections(quietMiddle, weeks, genres.lofi)
  expect(sections[0]).toBe('intro')
  expect(sections[2]).toBe('build')
  expect(sections[4]).toBe('main')
  expect(sections[7]).toBe('breakdown')
  expect(sections[13]).toBe('outro')
})

it('keeps a complete bar when applying swing and compound subdivisions', () => {
  expect(stepSeconds(1, 90, genres.lofi.feel)).toBeCloseTo(5 / 12)
  expect(stepSeconds(pulseStep(1, genres.rai.feel), 90, genres.rai.feel)).toBeCloseTo(2 / 9)
  expect(stepSeconds(8, 90, genres.rai.feel)).toBeCloseTo(8 / 3)
})

it('uses seventh chords for Lo-fi and perfect fifths for Metal riffs', () => {
  expect(voiceChord(60, 'dorian', 0, genres.lofi.registers.chords, 'seventh')).toEqual([48, 51, 55, 58])
  expect(voiceChord(64, 'minor', 0, genres.metal.registers.chords, 'power')).toEqual([40, 47])
  const song = buildSong('metal', fixtures.dense, { arrangement: 'metal' })
  expect(song.notes.some(note => note.voice === 'pad' && note.step % 1 === 0.5)).toBe(true)
  expect(song.notes.some(note => note.voice === 'melody' && note.articulation === 'muted')).toBe(true)
})

it('uses octave bass on Eurobeat, 32nd-note rolls in Trap, and no hard drums in Ambient', () => {
  const eurobeat = buildSong('fills', fixtures.dense, { arrangement: 'eurobeat' })
  const bass = eurobeat.notes.filter(note => note.voice === 'bass' && note.step < 8)
  expect(bass).toHaveLength(16)
  expect(bass[1].midi - bass[0].midi).toBe(12)
  const trap = buildSong('fills', fixtures.dense, { arrangement: 'trap' })
  expect(trap.notes.some(note => note.voice === 'hat' && note.step % 1 === 0.25)).toBe(true)
  const ambient = buildSong('fills', fixtures.dense, { arrangement: 'ambient' })
  expect(ambient.notes.some(note => ['kick', 'snare', 'hat'].includes(note.voice))).toBe(false)
})

it('keeps restricted genre modes while accepting compatible scale overrides', () => {
  expect(buildSong('modes', fixtures.dense, { arrangement: 'rai', scale: 'major' }).scale).toBe('phrygianDominant')
  expect(buildSong('modes', fixtures.dense, { arrangement: 'ambient', scale: 'pentatonic' }).scale).toBe('pentatonic')
})

it('keeps low-rank commit notes audible while leaving room for louder accents', () => {
  const days = calendar(step => step % 7 === 0 ? 1 + step % 5 : 0)
  const melody = buildSong('quiet commits', days).notes.filter(note => note.voice === 'melody')
  const velocities = melody.map(note => note.velocity)
  expect(Math.min(...velocities)).toBeGreaterThanOrEqual(0.46)
  expect(Math.max(...velocities) - Math.min(...velocities)).toBeGreaterThan(0.2)
})

it('contrasts Metal skanks with heavy riffs and gives Chaabi a plucked response', () => {
  const metal = buildSong('contrast', fixtures.dense, { arrangement: 'metal' })
  expect(metal.notes.filter(note => note.voice === 'pad' && note.step < 8).map(note => note.step)).toEqual([1, 3, 5, 7])
  expect(metal.notes.some(note => note.voice === 'pad' && note.articulation === 'clean')).toBe(true)
  expect(metal.notes.some(note => note.voice === 'pad' && note.articulation === 'ringing')).toBe(true)
  const chaabi = buildSong('contrast', fixtures.dense, { arrangement: 'chaabi' })
  expect(chaabi.feel.pulses).toBe(12)
  expect(chaabi.notes.some(note => note.voice === 'arp' && note.step % 1 === 0.5)).toBe(true)
})

it('gives Classic Rock shuffled strums and Jungle Rock faster syncopated hits', () => {
  const classic = buildSong('riff test', fixtures.dense, { arrangement: 'classicRock' })
  const jungle = buildSong('riff test', fixtures.dense, { arrangement: 'jungleRock' })
  const guitar = (song: typeof classic) => song.notes.filter(note => note.voice === 'pad' && note.step < 8)
  expect(classic.feel.kind).toBe('shuffle')
  expect(jungle.bpm).toBeGreaterThan(classic.bpm)
  expect(guitar(classic).every(note => Number.isInteger(note.step))).toBe(true)
  expect(guitar(jungle).some(note => note.step % 1 === 0.5)).toBe(true)
  expect(guitar(jungle).every(note => note.harmony?.length === 1)).toBe(true)
})
