# Background video review

The Next.js production build, strict TypeScript check and ESLint passed. The shipped website contains zero historical video files. All 18 entries use the existing still or typographic composition until an appropriate file is indexed. See the [footage guide](../VIDEO_ASSETS.md) for filenames and official references.

## What was tested

- Chrome and touch-enabled WebKit played a temporary eight-second H.264/AAC calibration clip generated for testing. An isolated HTTP test harness served the built page with a test file list and the local clip. No test media or test manifest is part of the release.
- On arrival, the first picture stayed visible during a simulated 750 ms delay. The video then played inline under the existing copy and gradient. The first visit had no play button, player screen or iframe. Keyboard pause and resume, skip, menu navigation, sound switching, simulated tab hiding and restoration were exercised.
- Chrome measurements showed the music gain falling from 0.48 to near zero as commentary rose. The music resumed at a nonzero playhead and faded back to 0.48. A separate trophy test checked the delayed music return. A simulated permission-related pause retried silently. Simulating rejection of even muted playback exposed the manual alternative.
- At the end the last frame held briefly, the photograph returned on the same URL and **Watch again** appeared. A revisit kept the still. Replay, leaving by wheel, returning to an unfinished event, reduced-motion opt-in and clearing history through **Experience again** passed. A burst through three milestones requested only the final clip. A simulated missing file was requested once, then suppressed on revisit.
- WebKit exercised portrait inline playback, touch pause, landscape rotation, resume, skip and selection of the portrait filename. The portrait routing test used the same neutral signal. A separate Chrome check tested control hit targets on the 18 configured slides at nine viewport sizes, including small landscape screens.
- The portable HTML was tested from disk with an empty list and again with an indexed local test file in an isolated copy. The production page and untouched HTML made no movie requests on an unpopulated Getafe slide.

## Visual comparison

The existing 85 milestones passed the eight-size layout sweep. The navigation, chapter index, soundtrack requests and missing-image fallback also passed. For 21 sampled scenes at 390 × 844 and 1440 × 900, the mean absolute grayscale difference from the original pre-video screenshots was below one level on a 0–255 scale. These examples show the still fallback.

| Slide | Original | Current |
|---|---|---|
| Getafe · desktop | ![Before](comparison/before-1440-getafe.jpg) | ![Current](comparison/after-1440-getafe.jpg) |
| Getafe · phone | ![Before](comparison/before-390-getafe.jpg) | ![Current](comparison/after-390-getafe.jpg) |
| Lusail · phone | ![Before](comparison/before-390-world-champions.jpg) | ![Current](comparison/after-390-world-champions.jpg) |
| Rosario · desktop | ![Before](comparison/before-1440-rosario.jpg) | ![Current](comparison/after-1440-rosario.jpg) |

## Limits

The tests used browsers and emulated touch viewports on Windows. No physical mobile devices were tested. Actual master framing, action visibility, commentary levels and device-specific volume limits need checking once permitted footage is supplied. Source timestamps are editorial recommendations.
