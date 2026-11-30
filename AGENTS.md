# TSIS #01 project instructions

Build an original static personal site in Kazakh, Russian, and English. Keep published facts within the approved [content inventory](docs/02_content_privacy.md). Preserve attribution to Underdog FC for its archived measurements and distinguish archival verification from a fresh GPU run.

Edit locale strings and shared URLs in `website/content/`, the HTML generator in `scripts/build.mjs`, and CSS and JavaScript in `src/assets/`. Run `npm run build` and keep the generated HTML in `src/` synchronized. Commit related changes together and record actual tests and AI exchanges.

- Use semantic headings, descriptive alternative text, visible keyboard focus, and reduced-motion support.
- Keep `data-testid="lang-kk"`, `lang-ru` and `lang-en` on the visible switcher controls. Set the correct document `lang` in each locale.
- Preserve the `data-section` values `intro`, `education`, `subjects`, `activities`, `projects`, `plans`, `contact`, and `privacy`.
- Run `npm test`. Check reflow at 375 CSS pixels and use the tests and criteria in `docs/` to review changes.
- Upload `src/` to InfinityFree `htdocs` and run `node --test tests/deployed.test.mjs` against the HTTPS site before releasing.
- Keep credentials, private documents, and private images out of deployed files and Git history.
