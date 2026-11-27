# Commit Melody

Hear your year in code. Commit Melody turns a public GitHub contribution graph into a song you can play in the browser and a card you can put on your profile README.

**[Try it live → commit-melody.hocinebuilds.dev](https://commit-melody.hocinebuilds.dev)**

<!-- Add a GIF or short video of the player here. Highest-impact line in this file. -->
![Commit Melody player](docs/demo.gif)

## Add it to your profile

Replace `USERNAME` with your GitHub username:

```markdown
[![Commit Melody for USERNAME](https://commit-melody.hocinebuilds.dev/USERNAME.png)](https://commit-melody.hocinebuilds.dev/u/USERNAME)
```

You can also open your page at `/u/USERNAME` and click **Copy Markdown**.

## What it does

- Plays your contribution calendar as music, with each week as a bar and commit activity shaping the track
- Choose a scale (minor or major) and an arrangement: Lo-fi, Ambient, Pulse, Chaâbi, Metal
- Shows contribution stats, longest streak, top languages, and a featured repo
- Generates a shareable PNG card for your README
- Same username always gives the same song
- No GitHub token needed, everything comes from public data

## Run locally

```sh
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000) and enter a username. If the port is busy, use `npm run dev -- --port 3001`.

## Routes

| Route | Description |
| --- | --- |
| `/showcase` | Example profiles |
| `/u/USERNAME` | Player and profile stats |
| `/USERNAME.png` | Profile card image |
| `/api/u/USERNAME/data` | Profile and contribution data (JSON) |
| `/api/u/USERNAME.svg` | SVG version for embeds |

## How the data works

The track is built from total daily contributions on the public calendar. Languages and the featured repo come from GitHub's public API, using the 30 most recently pushed public repos with forks excluded. If GitHub rate-limits a request, those extra details are left out and the track still plays.

## Development

```sh
npm test
npm run lint
npm run build
```

To check the audio engine, stop playback in local dev and run this in the browser console. It renders synthetic datasets and reports clipping:

```js
await debugAudio()
```

## Deploy

Deploy as a Next.js server app (not a static export), since cards are generated on demand. Use a public HTTPS domain so GitHub can fetch the card image.

## Contributing

Issues and PRs are welcome. New arrangements are especially appreciated.

## License

MIT