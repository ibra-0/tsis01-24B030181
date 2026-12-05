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

## One-page revision

The review looked at a live software display, an interactive portfolio, a personal one-pager with optional motion, and two additional examples in the One Page Love collection. The site uses a benchmark switch that changes both the displayed archive values and the cover's treatment. Projects, technical details, biography and contacts follow within each language page. [Solea](https://solea-dj.com/), [ntch](https://ntch.design/), [Oluwatobi Salawu](https://oluwatobisalawu.com/), [Damián Panes](https://onepagelove.com/damian-panes), [One Page Love issue 97](https://onepagelove.com/letters/97).

The first browser run flagged weak contrast during the fade in two language versions, and the browser actionability check stalled with JavaScript disabled. The revision keeps interactive controls at full opacity and applies optional motion only when the interface script loads and motion is allowed. The benchmark switch and navigation rely on HTML controls and anchors.

The final Chromium run passed all nine groups. It covered direct GitHub title links, the three legacy redirects, benchmark controls with and without JavaScript, keyboard and screen-reader state, section progress, reduced motion, and reflow from 320 to 1440 CSS pixels. The project link destinations also returned HTTP 200 in separate checks.

## December design update

On 2 December 2026 the student asked Codex to explore portfolios from One Page Love, apply suitable motion, palette and structure ideas, and publish on the existing InfinityFree site. Rinat Seif's process navigation suggested highlighting the active section of the case. Justin Schüler's portfolio suggested giving the strongest work more room. Mathias Adolfsson's dark project presentation informed the contrast between the light gallery and the dark benchmark section. [Rinat Seif](https://onepagelove.com/rinat-seif), [Justin Schüler](https://onepagelove.com/justin-schuler), [Mathias Adolfsson](https://onepagelove.com/mathias-adolfsson).

The update incorporates the earlier design preview. The ERP title links to its GitHub repository and its screenshot opens a keyboard-accessible dialog. For narrow screens the dialog uses the project's actual mobile screenshot. The Decentrathon navigation highlights the current chapter and the graph bars draw when they enter the viewport. Geometry and labels still come from the original archived results.

The 2 December local run passed 19 cases in Chromium and WebKit. T-24 checks the benchmark transition, T-25 and T-26 cover the enlarged screenshot and input methods, and T-27 checks the case navigation and graph animation. The checks also cover 375 CSS pixels, reduced motion, and the existing language and source links. The one-page content and initial grading evidence remain obtainable at tag `v1.0`.

## Portrait update

On 5 December the student asked for a portfolio portrait and shared three references. OFF+BRAND.'s work for Lando Norris suggested introducing the subject through a layered first screen and a directional reveal. Rinat Seif's portrait interaction suggested reacting to a visitor's pointer. Jon Saxton's layout suggested keeping the opening biography compact so readers can reach the work quickly. [OFF+BRAND.](https://www.itsoffbrand.com/our-work/lando-norris), [Rinat Seif](https://seifrinat.com/), [Jon Saxton](https://www.jonsaxton.com/)

Ibrakhim's name and portrait now open the page. The portrait uses a diagonal crop and one brief reveal. A soft light follows the pointer on desktop. The portrait remains visible with JavaScript disabled and with reduced motion. The original Decentrathon artwork and interactive team measurements sit beside the project in Selected Projects. [Image edit record](../ai/exchange-08.md)

The 5 December `npm test` run passed all 19 cases in Chromium 158 and WebKit 26.5. T-07–T-09 cover the portrait without JavaScript, name wrapping and page reflow at 320–1440 CSS pixels, and pointer behavior with reduced motion. T-15 and T-26 confirmed touch controls at 375 CSS pixels.

The same build was published to the existing InfinityFree site. The five hosted tests passed across all three languages in Chromium and mobile WebKit. The host's WebP version retained the 1040 × 1040 dimensions and differed from the upload by a mean 0.417 out of 255 per RGBA channel. [Published portfolio](https://ibrakhim-razyyev.freedev.app/)

## Decentrathon preview adjustment

The student sent a screenshot showing a cropped optical loop and asked for a larger feature. The Decentrathon card now presents the artwork at its original 4:3 aspect ratio across the media column. The benchmark controls overlap the lower edge of the artwork. The pointer moves a light over the artwork while the frame holds position.

All 19 local tests passed after the adjustment. The Chromium reflow case checked the artwork ratio and full column width at six viewport widths from 320 to 1440 CSS pixels. The WebKit run checked all three languages and the benchmark controls at 375 CSS pixels.

The updated stylesheet and three localized pages were deployed to InfinityFree. All five HTTPS checks passed, including the benchmark switches in both desktop Chromium and mobile WebKit. [Published project card](https://ibrakhim-razyyev.freedev.app/ru/#projects)
