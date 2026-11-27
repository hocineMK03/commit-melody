import lofi from './lofi'
import ambient from './ambient'
import pulse from './pulse'
import chaabi from './chaabi'
import metal from './metal'
import classicRock from './classic-rock'
import jungleRock from './jungle-rock'
import eurobeat from './eurobeat'
import synthwave from './synthwave'
import dnb from './dnb'
import rai from './rai'
import chiptune from './chiptune'
import trap from './trap'
import cinematic from './cinematic'
import type { GenreProfile } from './types'

export const genres = { lofi, ambient, pulse, chaabi, metal, classicRock, jungleRock, eurobeat, synthwave, dnb, rai, chiptune, trap, cinematic } satisfies Record<string, GenreProfile>
export type Arrangement = keyof typeof genres
export const arrangements = Object.fromEntries(Object.entries(genres).map(([id, profile]) => [id, profile.name])) as Record<Arrangement, string>
export type { GenreProfile, Instrument, Feel, Mode, Register, SectionKind } from './types'
