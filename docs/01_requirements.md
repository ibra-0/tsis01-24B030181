# T1 · Requirements and iterations

The site serves a Software Engineering instructor checking TSIS #01 and visitors evaluating the student's projects. They should be able to find the student's education and work, switch language while reading, verify the featured benchmark and follow a project title to its source.

The scope covers a single page per language, the localized portfolio sections, the complete Decentrathon case, an interactive benchmark, contact links, and a public HTTPS deployment. Each localized page should work on a narrow screen and by keyboard. Accounts, contact forms, paid infrastructure, and a custom domain are outside the scope.

## Backlog and iterations

| Iteration | Priority and tasks | Observed result |
| --- | --- | --- |
| 1 · 29 November | Verify content and benchmark sources. Build the initial localized portfolio, case study and accessibility checks. | The first usable build is archived. The first axe run found accessible-name mismatches. The first revision corrected them and added benchmark attribution. |
| 2 · 29–30 November | Fold the case into each language page. Link project titles. Tune animation and contrast. Add ERP and cover the supplied submission rules. Publish and verify the upload. | The current portfolio has eight marked content sections, three language controls, direct source titles, an optional motion layer, and a free HTTPS release. |
| 3 · 5 December | Preserve the working release, then design the HUMAN / SYSTEM cover and motion. Prioritize access to content, mobile composition, regression tests, and the updated submission format. | The portrait stays available in the HTML. A short decorative introduction can end on demand. Desktop and touch layouts use separate fragment budgets. |
| 4 · 6 December | Integrate the existing portrait with large type, provide color and replay controls, and check the composition across screen sizes. | The local candidate includes a layered portrait, pointer and touch color controls, a repeatable scene, and a responsive grid. Deployment and HTTPS verification are pending renewed hosting access. |

Risk items included unintended disclosure, inaccurate benchmark claims, translation drift, low-contrast motion, and differences between local and hosted behavior. The privacy policy, archive checking, shared locale layout, accessibility checks, and deployed tests address these risks. Teacher review status is recorded in the [checkpoint log](08_checkpoints.md).

The requirements register contains **11 FR, 8 NFR, 14 US, and 14 AC**. Each user story points to a functional requirement and has Given, When, and Then criteria. [Requirements register](requirements.csv)
