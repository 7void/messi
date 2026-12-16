# Verification record

Checked on 12 December 2026, using Node 24.14, npm 11.21 and the committed lockfile.

## Completed checks

- Next.js production compilation and static page generation, strict TypeScript and ESLint completed successfully.
- The data check validated 85 events in chronological order, unique URL fragments, 58 research links with valid URL syntax, 43 photo records with attribution, 86 local WebP files and the six audio paths. The URL check did not test continued availability of every external link.
- Chromium checked all 85 events at 360 × 800, 390 × 844, 412 × 915, 430 × 932, 768 × 1024, 1366 × 768, 1440 × 900 and 1920 × 1080. The reduced-motion sweep checked image decoding, title and viewport overflow and vertical clearance. No failures or console errors were recorded in the final sweep.
- Viewed desktop and phone captures of the opening, childhood, academy, club, 2014, 2021, Qatar, final score, trophy, farewell, note and chapter index. Also reviewed contact sheets of the photographic scenes, and the phone loading frame under delayed download.
- Exercised mouse wheel, tick preview, click, drag, navigation keys, Home, End, chapter selection, Escape, deep linking, reload, back, forward, sound, volume, mute, mobile swipe, touch scrubbing and milestone selection. An intentionally blocked photograph left the story legible. The expected failed request in that test is separate from the normal runtime checks.
- Checked a 390 × 844 WebKit phone viewport with taps through the cover, chapter index, milestone list, trophy and replay. Fixed a touch event that could activate a row below a newly opened menu.
- Opened the portable HTML directly from disk in Chrome. Checked its cover, sound control, chapter jump, closing note and replay. Verified that replay reached full opacity with motion enabled. The offline edition embeds full images and audio and is heavier to open than the hosted version.

## Limits

The phone checks use browser emulation on Windows. They do not measure physical iPhone Safari or Android Chrome performance. Audio checks verified control behavior and successful media requests. Speaker sound quality was not assessed. A local Chrome run of the production cover measured 456 ms LCP and 0 CLS. This was an unthrottled loopback sample, not a field benchmark or a 60 fps guarantee. No public deployment was made.
