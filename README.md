# The Little Boy from Rosario

A personal, ten-chapter story of Lionel Messi, from Rosario in 1987 to the end of his Argentina career in 2026. The site has 85 historical milestones and two private closing frames. No account, database, analytics service or API key is needed.

## See the gift

The local edition includes all 18 background clips in [public/videos](public/videos/). Keep this folder beside **The Little Boy from Rosario.html**. See the [installed cuts and file guide](VIDEO_ASSETS.md). The separate source ZIP excludes the footage. Redistribution rights are unverified. Exclude these videos from deployment unless you have permission to publish them.

The Git repository contains the Next.js site. The separately delivered **The Little Boy from Rosario.html** is an offline snapshot. Its music, fonts, photographs and scripts are embedded. Changes to the Next.js source do not update that snapshot.

On the cover, select **Scroll to begin** or swipe up. Open **Chapters** to jump to an era, see every milestone or read the credits. On phones, tap the year or drag the bottom track. On desktop, point to a tick to preview it, click or drag to select, or scroll over the dial. Use the arrow keys or Page Up and Page Down to navigate. Home returns to the cover. End goes to the dedication. Escape closes the index.

Sound starts off. Toggle it in the top corner. Hover or focus the sound control to adjust volume. A saved volume is restored after opt-in. The quiet interlude, winning penalty and personal note have no background music. Clip audio follows the same sound switch.

## Run the editable edition

Use Node.js 24 and npm 11, the versions used for this build. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). For the optimized local version, run

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

In PowerShell, use npm.cmd if your execution policy blocks npm.ps1. Do not expose the development server publicly.

## Personalize

Edit [dedication.ts](src/data/dedication.ts) to change the note or signature. Each string gets a line reveal. Keep the last two frames out of the public index if you want the surprise to stay intact. For a private check, visit [the final historical scene](http://localhost:3000/#gracias) and advance twice.

- [timeline.ts](src/data/timeline.ts) contains typed rows. Follow the Entry fields at the top. Keep the slug unique and stable. Use a year, year and month, or complete ISO date. Insert in reading order. The controls derive their extent from the list.
- [chapters.ts](src/data/chapters.ts) sets chapter titles, date ranges, accents and music. [sources.json](src/data/sources.json) maps short keys to the research behind a scene.
- [assets.json](src/data/assets.json) connects images to authors, original files, usage terms, alt text, focal points and caption details. Add licensed WebP pairs to public/images. Use the new key in the event row, or a hyphen for an intentional type composition. The master is used above 960 device pixels. Mobile composition uses its own object position and masks.
- [Frame.tsx](src/components/Frame.tsx) handles photography and SplitText. [Navigation.tsx](src/components/Navigation.tsx) handles the index, credits and dial. [useStory.ts](src/hooks/useStory.ts) connects native scroll, Lenis, ScrollTrigger, keyboard commands and browser history. [Sound.tsx](src/components/Sound.tsx) handles crossfades. The CSS has a separate block of frame-specific crop adjustments near the end.

## Publish on Vercel

1. Check who can access the deployment. The site includes a personal dedication and serves files in `public/` directly.
2. In [Vercel](https://vercel.com/new), import `7void/messi` from GitHub. The Next.js app is at the repository root. Keep the default build and output settings. Choose Node.js 24.
3. Optionally set NEXT_PUBLIC_SITE_URL to the complete HTTPS address of the site for social previews. Without it the app uses Vercel’s production hostname where available.
4. Review the preview on the recipient’s phone size. Check the sound, the chapter jumps, /#qatar, /#world-champions and the two scrolls following /#gracias. Deploy and share the root address so the experience opens on the cover.

See [Vercel’s Next.js guide](https://vercel.com/docs/frameworks/full-stack/nextjs) and [project setup](https://vercel.com/docs/getting-started-with-vercel). Search indexing is discouraged in metadata. Anyone who can open the site can still read the dedication. Enable access controls on your hosting service if privacy matters.

## Archive and limitations

Read [the source notes](docs/sources.md), [photo checklist](docs/asset-checklist.md), [attributions](docs/credits.md), [design notes](docs/design-decisions.md), [verification record](docs/verification.md) and [third-party notices](docs/third-party-licenses.txt). Preserve author links, licences and modification notices if you publish. The project is an independent personal tribute.

The closing statistics follow the Argentina Football Association’s summary. The source notes explain different published totals. Some scenes use photographs of the venue or era, identified in the archive. The others use typography where a suitable free photograph was unavailable. All displayed pictures are archival. No generated historical images are used.
