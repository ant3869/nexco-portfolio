# Nexco Media

Anthony Clark’s portfolio of developer tools, local AI systems, IT automation and electronics. The site runs on React 18, TypeScript, Vite and Tailwind CSS. The API routes run as Cloudflare Pages Functions.

## Local development

Use Node.js 22.18 or later. Run these commands from the project root.

```sh
npm ci
npm run dev
```

The dev server serves the frontend. To check the optimized build, run the following commands.

```sh
npm run lint
npm test
npm run build
npm run preview
```

The build type-checks the client, functions and tests, then runs the suite before bundling both pages. Biome checks the source and Node’s test runner executes the TypeScript tests. Vite alone does not run Pages Functions. For full-stack development, build first, put local secrets in an untracked `.dev.vars` file and run `npx wrangler pages dev dist` from this directory.

## Cloudflare Pages

Use the repository root, build command `npm run build`, output directory `dist` and a compatible Node version such as 24. Keep `functions/` at the root when deploying. Uploading only the contents of `dist` omits the API routes.

| Setting | Use |
| --- | --- |
| `RESEND_API_KEY` | Secret for the existing email service. Without it POST /api/contact returns 503 and the user can open an email draft. |
| `CONTACT_FROM` | Optional sender. Use a verified Resend sender for production. The original onboarding sender remains the fallback. |
| `CONTACT_EMAIL` | Optional recipient. The default is Anthony’s address in the original portfolio. |
| `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET` | Optional OAuth credentials for the existing Reddit proxy. |

Keep service keys out of client variables and source control. The contact function accepts JSON with `name`, `email`, `subject` and `message`. It validates the submitted origin and fields, then forwards the message with the visitor as reply-to. The UI only shows success after a positive JSON response. Test delivery to the intended mailbox after configuring the production environment. No test sends a real message.

## Social highlights

The featured view reads local media. Selecting a channel loads its feed. YouTube and TikTok players load only when a visitor opens a video.

- YouTube keeps the four original motion tests. `/api/youtube` ranks the three most viewed videos in the public upload feed and caches results for one hour. Matching videos show their counts on the original cards. A dated snapshot covers feed outages. The Popular link opens the channel for a longer view.
- Reddit supports `user`, `technology` and `top` on `/api/reddit?feed=top` with a 10-minute cache. The gallery shows up to five public, non-mature posts by score and links directly to the Top page if access fails.
- GitHub ranks six public, non-fork repositories by stars. A dated snapshot backs up the search API. The contribution graph appears if the public contribution service returns 52 weeks.
- TikTok displays four clips from the profile’s Popular tab, with the date the view counts were checked. Update `popularClips`, `savedUploads` and `viewDate` together in `src/data/social.ts` after checking both sources.
- Instagram and DeviantArt highlights are curated. The gallery uses project photos or icons where a permanent cover is unavailable.

## Editing the site

- Edit the searchable catalog in `src/data/projects.ts`. The `featured` array selects the four software previews. Each build in `src/data/builds.ts` has notes and percentage coordinates for its markers within a 4:3 photo crop. Keep internal projects link-free.
- Update the profiles, curated posts and saved repository counts in `src/data/social.ts`. The header and Studio section share the résumé URL in `src/components/Intro.tsx`. The original files live under `public/`.
- The interactive signal display in `src/visual/` draws a simulated waveform on a 10 ms time axis. Motion stops when hidden, offscreen, or paused. Visitors who prefer reduced motion start with the waveform and headline rotation paused.
- `GET /api/news` fetches Hacker News, DEV, The Verge, Spaceflight News and r/technology. A two-minute edge cache and client refresh interval limit load. Individual sources may cache for longer. If the feed fails, the ticker retains the last successful items or offers a direct link and retry.
- Change the site palette in `tailwind.config.js` and `src/index.css`. Section styles are in `src/styles/`. Font files and their licenses are in `src/fonts/`.
- Vite builds `index.html` and `projects.html`. Cloudflare Pages serves the project index at `/projects`. The URL preserves the search, category and selected project. Legacy URLs /about, /social and /contact lead to their homepage sections.

See [DESIGN.md](./DESIGN.md) for the audit, copy decisions and QA notes.
