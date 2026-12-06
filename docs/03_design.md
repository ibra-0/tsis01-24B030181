# T3–T5 · Design and implementation

The build reads three locale objects and shared links and metrics. `scripts/build.mjs` generates one semantic HTML document per language into `src/`. The same folder includes CSS, animation JavaScript, fonts and images. InfinityFree serves it as static files. The application uses no database or browser storage. Publications, profiles, and project code open through links.

The header has three ordinary anchors with localized accessible names. Their relative paths work from the local server and the deployed site. JavaScript preserves the active fragment during language changes and marks the current navigation section. Native anchors still work when the application script is unavailable. The old case URLs lead to the matching `#soup-kernel` fragment.

The benchmark uses labeled radio inputs and CSS to choose the visible figures. The script announces changed values and applies optional motion. The DOM retains the values and units as text. The script follows the system motion preference. Photos and illustrations have localized alternative descriptions.

The HUMAN / SYSTEM cover uses a 12-column desktop grid. The large name overlaps the portrait, which extends above a lavender graphic frame. On narrow screens the image and name share the same space, followed by the introduction and links. A graphite and signal-lime identity carries through the technical case, project indices, and contacts. The portrait file is the previously approved WebP and retains its background.

Gravity Collapse starts after the browser decodes the portrait. Nine fragments on desktop or five on touch fall, rebound and converge toward the portrait as it settles. A localized replay button starts the sequence again. Skip, scroll, navigation, or a reduced-motion change ends it. The script abandons the animation when portrait decoding takes longer than 900 ms and removes temporary fragments and listeners after the scene. Replay is disabled when reduced motion is selected.

The portrait starts in monochrome when JavaScript is available. Moving a pointer across it reveals the original color within a soft circular mask. A localized toggle reveals the full-color image for touch and keyboard users. The image appears in its original color without JavaScript. The frame and outlined monogram also shift subtly with a fine pointer when motion is permitted.

## Decisions and trade-offs

| Decision | Benefit | Trade-off and check |
| --- | --- | --- |
| One pre-rendered page per language | Visible source and native navigation with no runtime framework. Correct language metadata is available on load. | A switch fetches another document. A shared generator and locale tests keep the three documents aligned. |
| Use a native radio group for the benchmark | Keyboard and touch can select either configuration. Baseline and time labels remain available as text. | CSS and an optional script share state. Tests exercise both the CSS-only behavior and the live announcement. |
| Aggregate the detailed case on the same page | Visitors can read the case without opening a second document. | The localized page is longer. A sticky header, section anchors, and legacy redirects provide entry points. |
| Use public contact links and locally served assets | The static pages need no visitor accounts or submitted data. | Visitors open another service to contact the student, and LinkedIn may ask them to sign in. |
| Animate a decorative template with the Web Animations API | Explicit trajectories and an animation lifecycle keep the cover independent of its links and content. | The paths are choreographed. Touch uses five fragments to keep the introduction short. |
| Place the approved portrait over a graphic frame | The original image, large name and graphic frame remain visible in the static and animated cover. | The photograph keeps its background. The apparent overlap comes from positioning the image above the frame. |
| Provide pointer and button controls for color | The original color can be revealed on a pointer, touchscreen or keyboard. | The color layer reuses the same image and follows the static fallback when JavaScript is unavailable. |

The 6 December candidate was reviewed in desktop Chromium and mobile WebKit, including a 375 CSS-pixel viewport. The final composition integrates the name with the image and places the description and links immediately below it on mobile. [Desktop](evidence/portrait-composition-desktop.png), [pointer color reveal](evidence/portrait-composition-hover.png), [mobile](evidence/portrait-composition-mobile.png), [Gravity Collapse](evidence/portrait-composition-gravity.png)

## Editable diagrams

- [Locale change sequence](diagrams/01-language-sequence.mmd)
- [Component diagram](diagrams/02-components.mmd)
- [Sitemap](diagrams/03-sitemap.mmd)
- [Desktop wireframe](diagrams/04-desktop.mmd)
- [Mobile wireframe](diagrams/05-mobile.mmd)
