# T3–T5 · Design and implementation

The build reads three locale objects and shared links and metrics. `scripts/build.mjs` generates one semantic HTML document per language into `src/`. The same folder includes CSS, animation JavaScript, fonts and images. InfinityFree serves it as static files. The application uses no database or browser storage. Publications, profiles, and project code open through links.

The header has three ordinary anchors with localized accessible names. Their relative paths work from the local server and the deployed site. JavaScript preserves the active fragment during language changes and marks the current navigation section. Native anchors still work when the application script is unavailable. The old case URLs lead to the matching `#soup-kernel` fragment.

The benchmark uses labeled radio inputs and CSS to choose the visible figures. The script announces changed values and applies optional motion. The DOM retains the values and units as text. The script follows the system motion preference. Photos and illustrations have localized alternative descriptions.

The HUMAN / SYSTEM cover uses a 12-column desktop grid, a prominent name, and a portrait set against a registration grid and a lavender plate. The narrow layout stacks the name and the primary links before the image. A graphite and signal-lime identity carries through the technical case, project indices, and contacts. The portrait file is the previously approved WebP.

Gravity Collapse starts after the browser decodes the portrait. A decorative layer builds a collage of nine fragments on desktop or five on touch. The fragments fall away and the portrait settles. A skip button, scroll, navigation, or reduced-motion change can end the scene. The script abandons the animation when portrait decoding takes longer than 900 ms and removes the stage fragments and their listeners after the scene.

## Decisions and trade-offs

| Decision | Benefit | Trade-off and check |
| --- | --- | --- |
| One pre-rendered page per language | Visible source and native navigation with no runtime framework. Correct language metadata is available on load. | A switch fetches another document. A shared generator and locale tests keep the three documents aligned. |
| Use a native radio group for the benchmark | Keyboard and touch can select either configuration. Baseline and time labels remain available as text. | CSS and an optional script share state. Tests exercise both the CSS-only behavior and the live announcement. |
| Aggregate the detailed case on the same page | Visitors can read the case without opening a second document. | The localized page is longer. A sticky header, section anchors, and legacy redirects provide entry points. |
| Use public contact links and locally served assets | The static pages need no visitor accounts or submitted data. | Visitors open another service to contact the student, and LinkedIn may ask them to sign in. |
| Animate a decorative template with the Web Animations API | Explicit trajectories and an animation lifecycle keep the cover independent of its links and content. | The paths are choreographed. Touch uses five fragments to keep the introduction short. |
| Place the approved portrait inside a layered CSS composition | The existing image works in the static cover, mobile layout, and animated scene. | A geometric crop defines the frame while preserving the face and avoids a new version of the photograph. |

Two compositions were rendered in desktop Chromium and mobile WebKit. The chosen composition places the description and both links before the portrait on narrow screens. On desktop the portrait sits between the introduction and the index to engineering, AI, and sport. [Before](evidence/redesign-before-desktop.png), [after](evidence/redesign-after-desktop.png), [mobile](evidence/redesign-after-mobile.png), [Gravity Collapse](evidence/redesign-gravity.png)

## Editable diagrams

- [Locale change sequence](diagrams/01-language-sequence.mmd)
- [Component diagram](diagrams/02-components.mmd)
- [Sitemap](diagrams/03-sitemap.mmd)
- [Desktop wireframe](diagrams/04-desktop.mmd)
- [Mobile wireframe](diagrams/05-mobile.mmd)
