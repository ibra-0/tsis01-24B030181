# T6 · Testing, security and quality

The local suite ran in Chromium 158 and WebKit 26.5. The hosted suite used a 1440 CSS-pixel desktop viewport and a 375 CSS-pixel mobile WebKit viewport. A separate manual test used Safari on an iPhone 15 Pro Max. The register gives the exact steps and result for each acceptance criterion. The local Chromium suite also ran axe-core with WCAG 2.0, 2.1 and 2.2 A/AA tags. That result covers automated checks and leaves the rest of the accessibility review to manual evaluation.

| Acceptance criterion | Executed evidence |
| --- | --- |
| AC-01 · Language switching | T-07 and T-15, also exercised across hosted routes in T-17–T-19 |
| AC-02 · Education and learning | T-01–T-03 |
| AC-03 · Awards and activities | T-12 |
| AC-04 · Direct ERP title link | T-11, T-22 and T-23 |
| AC-05 · Archived charts and sources | T-04–T-06 and T-16 |
| AC-06 · Keyboard interaction | T-10 and the skip-link checks in T-04–T-06 |
| AC-07 · Contacts and privacy | T-13 and content checks in T-01–T-03 |
| AC-08 · Mobile reflow | T-08, T-15 and T-17–T-19 |
| AC-09 · Earlier case URLs | T-20, with local coverage in T-04–T-06 |
| AC-10 · Public release | T-17–T-19 and T-21 |
| AC-11 · Nonblocking portrait introduction | T-28, T-29 and T-30 |
| AC-12 · Static and delayed cover | T-09, T-31 and T-32 |

## Defects and fixes

- In the initial prototype, the visible language codes and accessible names disagreed. The shared labels now include the visible codes and the localized language name. [Initial Chromium output](evidence/first-prototype-tests-before-fix.txt)
- The first one-page test exposed low contrast during a fade and a clickability issue with JavaScript disabled. The revision leaves essential controls visible and adds optional motion to the artwork. [Before-fix output](evidence/one-page-tests-before-fix.txt)
- An empty 404 response in the local harness interrupted Chromium navigation. The test server now returns a short text response so T-14 checks both the status and successful return.
- The hosted integrity check initially expected identical encoded image bytes. The delivery path re-encodes raster images. The final run compares exact hashes for text and fonts, then checks the dimensions and decoded color differences of the served images. [Hosted results](evidence/hosted-browser-tests.txt)
- The first redesign run caught duplicated asset path segments on English decorative cards and a same-document hash navigation in a test. The cards now set their backgrounds relative to each document. The test opens the deep link as a fresh document. [First run](evidence/redesign-first-pass.txt), [corrected run](evidence/redesign-local-tests.txt)

## Security and manual verification

There are no site accounts, data-entry forms, or uploads. Test submissions and form input validation are outside the implemented scope. The HTML generator escapes interpolated content. The hosted checks verified the HTTPS origin, HTTP redirect and essential assets. Only `src/` is uploaded. The initial verification cookie is set by the free host. The Git repository and source ZIP provide independent restore points.

A second person tested the live site using Safari on an iPhone 15 Pro Max. The student reported that the site worked on the phone and the project title opened the ERP GitHub repository. [Manual test record](evidence/manual-safari-iphone.md)

The redesigned version's second-person check is pending. The scenario is to open the site in Safari on a phone, dismiss the portrait intro, switch EN → RU → KK, try Baseline and Triton, then open the ERP GitHub title. Record the device, browser, date and observed result after the check occurs.

## Final design checks

The Identity Circuit experiment was removed after local review. Its SVG text outline used approximate dash offsets rather than measured glyph paths, so it did not meet the requested continuous contour route. The hero keeps a static 1.2 px paper-colored text stroke. Playwright now launches its bundled Chromium instead of selecting the installed system Chrome. [Fallback regression run](evidence/identity-circuit-fallback-tests.txt)

The redesign passed 24 local cases in Chromium and WebKit. The reflow matrix covered 320, 375, 390, 768, 1024, 1440 and 1920 CSS pixels for all locales. Scrolled views reached the original links and diagrams, and axe-core checks passed in each locale. [Local output](evidence/redesign-local-tests.txt)

Three local Chromium samples used the same 1440 × 960 viewport and a 2.7-second observation window per build. Median LCP was 68 ms before and 72 ms after. The largest observed cumulative layout shift was 0.0023 before and 0.0004 after. Observed transfer was about 287 KB before and 297–361 KB after. The extra transfer varies with when the optional collage loads its reused images. These are loopback measurements. [Measurements](evidence/redesign-performance.txt)

For repeatable runs, follow the [README](../README.md). [Executed cases](tests.csv), [local browser log](evidence/local-browser-tests.txt), [external link checks](evidence/public-link-checks.txt)

## 6 December portrait composition

The local suite passed 26 of 26 cases in Chromium 158 and WebKit 26.5. It covered all three languages, 320–1920 CSS-pixel reflow, keyboard and touch color controls, replay and skip, reduced motion, the unchanged project sections, and the archive-backed benchmark. The suite also checks that the headline and introduction do not overlap and that portrait controls remain inside the viewport. [Run log](evidence/portrait-composition-local-tests.txt)

The first run identified a relative URL that requested `assets/assets/ibrakhim-portrait.webp` on the English page. The color layer now uses a document-relative image declaration. WebKit had to be installed in a temporary browser directory. A later run exposed a title intercepting the mobile skip button, and visual review found overlapping text at intermediate widths. The title no longer intercepts the controls, and separate grid rows keep the introduction below it. [Initial run](evidence/portrait-composition-first-tests.txt), [second run](evidence/portrait-composition-second-tests.txt)

Before upload, the HTTPS run passed five of six tests against the earlier build and stopped at the expected `index.html` mismatch. After upload, all six HTTPS tests passed against the new build. Additional live checks passed for color, replay and skip in all three languages in desktop Chromium and mobile WebKit. A second-person phone check and teacher reviews remain pending. [Before upload](evidence/portrait-composition-hosted-tests.txt), [final HTTPS run](evidence/final-hosted-tests.txt), [control checks](evidence/final-live-controls.txt)
