# Commit Melody

Turn public GitHub activity into music and a live profile card. The Next.js app serves the player, showcase, and images on one domain. No GitHub token is required.

```sh
npm install
npm run dev
```

Visit [localhost:3000](http://localhost:3000) and enter a GitHub username. If port 3000 is in use, run `npm run dev -- --port 3001`.

- `/showcase` lists example profiles.
- `/u/USERNAME` plays the track and shows contribution, repository, and profile stats.
- `/USERNAME.png` generates the current profile card.
- `/api/u/USERNAME/data` and `/api/u/USERNAME.svg` support existing clients and embeds.

The profile page can copy this Markdown with your actual URL. Use a public HTTPS domain so GitHub can fetch the image.

```markdown
[![Commit Melody for USERNAME](https://DOMAIN/USERNAME.png)](https://DOMAIN/u/USERNAME)
```

Profile details come from GitHub's public API. Languages and the featured repository reflect the 30 most recently pushed public repositories after excluding forks. Those extra details may be omitted when GitHub rate-limits requests. The track uses total daily contributions from the public calendar.

Run `npm test`, `npm run lint`, and `npm run build` to verify the project. With playback stopped in local development, run `await debugAudio()` in the browser console for the synthetic clipping checks. Deploy as a Next.js server app to generate cards on demand.
