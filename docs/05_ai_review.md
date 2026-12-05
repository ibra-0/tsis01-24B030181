# T7 · Agentic code review

Codex reviewed the portfolio on 29 and 30 November 2026. The review compared the HTML and behavior with the supplied brief, checked public data and static requests, and traced the browser code to specific tests. These findings concern the portfolio itself. The GPU benchmark remains an attributed team result.

| ID | Suggestion | Decision | Reason | Evidence (commit, file, test) |
| --- | --- | --- | --- | --- |
| R-01 | Include the visible language code in each switcher's accessible name. | accepted | The first axe run found a label mismatch. A spoken name that includes the visible code helps speech and keyboard navigation. | `7f5c0a5`, [first test logs](evidence/first-prototype-tests-before-fix.txt), T-01–T-03 |
| R-02 | Place the team and Tesla T4 attribution beside the first-screen numbers. | accepted | Readers can interpret the numbers without opening the methods. | `7f5c0a5`, [build generator](../scripts/build.mjs), [benchmark evidence](evidence/benchmark-archive.json), T-04–T-06 |
| R-03 | Keep the named project links inside their headings. | accepted | The heading communicates both project identity and destination. The ERP replacement preserves that behavior in all three languages. | `95ae5b6`, `aa7ee07`, [shared URLs](../website/content/sources.mjs), T-11 and T-22 |
| R-04 | Link the judging repository with a note about GitHub permission. | corrected | An unauthenticated visitor cannot use that destination. The portfolio now links the pinned public source and public benchmark files. | `aa7ee07`, [public-link checks](evidence/public-link-checks.txt), T-04–T-06 |
| R-05 | Fade the benchmark interface in with the rest of the hero. | rejected | The first one-page checks found a contrast issue during animation. Visual motion now affects the cover and nonessential elements while the controls stay legible. | `95ae5b6`, [first one-page checks](evidence/one-page-tests-before-fix.txt), T-01–T-03 and T-09 |
| R-06 | Use the exact assignment markers on the existing semantic sections and links. | accepted | The grader can locate the content and controls while browser navigation stays native. | `aa7ee07`, [build generator](../scripts/build.mjs), T-01–T-03 and T-17–T-19 |
| R-07 | Let the cover render without waiting for the portrait effect. | accepted | The visitor can use the case and language links during a slow image request. | `fb7d34d`, T-31 |
| R-08 | Pass relative image URLs from inline custom properties into the shared stylesheet. | corrected | The English page resolved those paths under `assets/assets`. Document-relative image declarations removed the duplicate path. | [First run](evidence/redesign-first-pass.txt), T-01 |
| R-09 | End the animation on preference changes and clear the overlay and handlers. | accepted | Reduced motion and navigation take effect immediately. The overlay and skip button have no further role after completion. | [Site script](../src/assets/site.js), T-09 and T-28–T-30 |
| R-10 | Put the portrait before the action links on mobile. | rejected | The comparison layout placed the actions at the bottom of the first screen. Moving the links above the artwork keeps them within reach. | [Chosen mobile layout](evidence/redesign-after-mobile.png), T-08 |
| R-11 | Limit the touch scene to five fragments. | accepted | A shorter scene has fewer elements to decode and animate on a small screen. | T-32, [local performance measurements](evidence/redesign-performance.txt) |

## Release review

The three main documents contain the required metadata, language controls, and section markers. The site serves a native case mode selector and HTTPS source anchors. The public directory contains static HTML and local assets. Code inspection found no application form handlers, network data collection, authentication, or persistent browser state. Only the hosting provider performs the initial browser verification. T-13 covers the application's local behavior and the launch tests exercise the public environment.

The locale modules keep content and shared provenance separate from presentation. The generator escapes the text it inserts into HTML. Native controls and reduced-motion checks cover the portions of the interaction most likely to break during a visual edit. The initial local 404 browser test exposed an empty response in the test server. Giving that server a plain-text response allowed the test to verify the intended status and successful navigation back.

Evidence for all changes is recorded in the test register. Remaining supervision and account-dependent limitations are recorded in the [checkpoint log](08_checkpoints.md) and [deployment report](06_deployment.md).
