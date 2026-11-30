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

## Release review

The three main documents contain the required metadata, language controls, and section markers. The site serves a native case mode selector and HTTPS source anchors. The public directory contains static HTML and local assets. Code inspection found no application form handlers, network data collection, authentication, or persistent browser state. Only the hosting provider performs the initial browser verification. T-13 covers the application's local behavior and the launch tests exercise the public environment.

The locale modules keep content and shared provenance separate from presentation. The generator escapes the text it inserts into HTML. Native controls and reduced-motion checks cover the portions of the interaction most likely to break during a visual edit. The initial local 404 browser test exposed an empty response in the test server. Giving that server a plain-text response allowed the test to verify the intended status and successful navigation back.

Evidence for all changes is recorded in the test register. Remaining supervision and account-dependent limitations are recorded in the [checkpoint log](08_checkpoints.md) and [deployment report](06_deployment.md).
