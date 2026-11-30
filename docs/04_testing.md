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

## Defects and fixes

- In the initial prototype, the visible language codes and accessible names disagreed. The shared labels now include the visible codes and the localized language name. [Initial Chromium output](evidence/first-prototype-tests-before-fix.txt)
- The first one-page test exposed low contrast during a fade and a clickability issue with JavaScript disabled. The revision leaves essential controls visible and adds optional motion to the artwork. [Before-fix output](evidence/one-page-tests-before-fix.txt)
- An empty 404 response in the local harness interrupted Chromium navigation. The test server now returns a short text response so T-14 checks both the status and successful return.
- The hosted integrity check initially expected identical encoded image bytes. The delivery path re-encodes raster images. The final run compares exact hashes for text and fonts, then checks the dimensions and decoded color differences of the served images. [Hosted results](evidence/hosted-browser-tests.txt)

## Security and manual verification

There are no site accounts, data-entry forms, or uploads. Test submissions and form input validation are outside the implemented scope. The HTML generator escapes interpolated content. The hosted checks verified the HTTPS origin, HTTP redirect and essential assets. Only `src/` is uploaded. The initial verification cookie is set by the free host. The Git repository and source ZIP provide independent restore points.

A second person tested the live site using Safari on an iPhone 15 Pro Max. The student reported that the site worked on the phone and the project title opened the ERP GitHub repository. [Manual test record](evidence/manual-safari-iphone.md)

For repeatable runs, follow the [README](../README.md). [Executed cases](tests.csv), [local browser log](evidence/local-browser-tests.txt), [external link checks](evidence/public-link-checks.txt)
