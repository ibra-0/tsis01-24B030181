# T3–T5 · Design and implementation

The build reads three locale objects and shared links and metrics. `scripts/build.mjs` generates one semantic HTML document per language into `src/`. The same folder includes CSS, animation JavaScript, fonts and images. InfinityFree serves it as static files. The application uses no database or browser storage. Publications, profiles, and project code open through links.

The header has three ordinary anchors with localized accessible names. Their relative paths work from the local server and the deployed site. JavaScript preserves the active fragment during language changes and marks the current navigation section. Native anchors still work when the application script is unavailable. The old case URLs lead to the matching `#soup-kernel` fragment.

The benchmark uses labeled radio inputs and CSS to choose the visible figures. The script announces changed values and applies optional motion. The DOM retains the values and units as text. The script follows the system motion preference. Photos and illustrations have localized alternative descriptions.

## Decisions and trade-offs

| Decision | Benefit | Trade-off and check |
| --- | --- | --- |
| One pre-rendered page per language | Visible source and native navigation with no runtime framework. Correct language metadata is available on load. | A switch fetches another document. A shared generator and locale tests keep the three documents aligned. |
| Use a native radio group for the benchmark | Keyboard and touch can select either configuration. Baseline and time labels remain available as text. | CSS and an optional script share state. Tests exercise both the CSS-only behavior and the live announcement. |
| Aggregate the detailed case on the same page | Visitors can read the case without opening a second document. | The localized page is longer. A sticky header, section anchors, and legacy redirects provide entry points. |
| Use public contact links and locally served assets | The static pages need no visitor accounts or submitted data. | Visitors open another service to contact the student, and LinkedIn may ask them to sign in. |

## Editable diagrams

- [Locale change sequence](diagrams/01-language-sequence.mmd)
- [Component diagram](diagrams/02-components.mmd)
- [Sitemap](diagrams/03-sitemap.mmd)
- [Desktop wireframe](diagrams/04-desktop.mmd)
- [Mobile wireframe](diagrams/05-mobile.mmd)
