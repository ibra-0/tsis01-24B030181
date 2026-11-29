# Codex review and verification

Review date: 29 November 2026, Asia/Almaty. Codex reviewed the implemented pages and compared browser behavior with the requirements in the student update.

| Finding | Evidence | Resolution |
| --- | --- | --- |
| The wordmark exposed different visible and spoken labels. | Axe reported `label-content-name-mismatch` on the shared wordmark in every route. | Used a decorative graphic for the initials and preserved the visible name in the accessible link label. |
| Language names omitted the visible switcher codes. | Axe reported the same rule on EN, RU and KK in all six routes. | Included each visible code and its native language name in the accessible label. Added a browser assertion for the names. |
| The homepage benchmark needed attribution beside the chart. | The first build showed event, measurements and speedup. The source qualification appeared on the case-study page. | Added a localized team and GPU attribution immediately below the chart. |
| The judging repository and public archive capture different solution trees. | The public solution tree matched `checks.json`. The current judging tree produced a different digest. | Linked the pinned public archive for measurements and retained the separate judging URL with its access requirement. |

The first Chromium suite passed 2 of 8 test groups and failed 6. Each failed group reported the shared label mismatch. The revised suite passed 8 of 8 groups, including WCAG-tagged axe checks on six routes, keyboard skip navigation, local link targets, proportional bars, no-JavaScript locale switching, and layout checks at 320, 390, 768 and 1440 CSS pixels. The test output and screenshots ship in the evidence folder. The browser results apply to Chromium on the local static build.

Archive checks and site QA were distinct executions. The archive check validates the hash of the result file, the digest of the public solution tree, and the calculations shown in the case study. The T4 measurements and Soup test counts originated with Underdog FC.

## Visual revision

The student supplied three design references. The first screen uses a dark backdrop and a CSS ring pattern that shifts on hover and keyboard focus. The benchmark uses amber to highlight the optimized bar and hatching to identify the baseline. The projects list uses a warm paper background and thin dividers. [MY/STATIC/SELF](https://mystaticself.com/), [Trippy Sites](https://www.awwwards.com/favsto/collections/trippy-sites/), [One Page Love](https://onepagelove.com/).

The updated build passed all eight Chromium test groups across the six localized pages. The reflow test also verified that the ring pattern responds to the case-study link and stays still when reduced motion is enabled. The desktop and mobile screenshots show the revised build.
