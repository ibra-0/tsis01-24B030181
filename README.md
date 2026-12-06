# TSIS #01 · Ibrakhim Razyyev

Personal Information Systems portfolio for KBTU Software Engineering. Each language has a single page with education, selected coursework, plans, activities, contacts, and the full Decentrathon 6.0 case. Project headings link directly to GitHub.

The HUMAN / SYSTEM cover has a short Gravity Collapse introduction. Use the localized skip button or start scrolling to dismiss it, and Replay to watch it again. Moving a pointer over the portrait reveals its color. A localized button provides the same color choice on touch and keyboard. Reduced motion presents the static composition, and the portrait remains available without site JavaScript.

[Published portfolio](https://ibrakhim-razyyev.freedev.app/) · [Kazakh](https://ibrakhim-razyyev.freedev.app/kk/) · [Russian](https://ibrakhim-razyyev.freedev.app/ru/)

## Build and test

Install Node.js 22 or later and Python 3 for the preview command.

```sh
npm ci
npx playwright install chromium webkit
npm run build
npm run preview
npm test
node --test tests/deployed.test.mjs
```

Open `http://127.0.0.1:4173/` locally. The build writes six HTML files to `src/` and mirrors the static tree to `dist/` for preview. Locale content and published links live in `website/content/`. CSS, optional JavaScript, fonts, and images live in `src/assets/`. The old case URLs redirect to the in-page case in each language.

Set `EVIDENCE_DIR` to write test screenshots. On macOS the tests use Google Chrome if installed. `CHROME_BIN` overrides that executable. See the [test report](docs/04_testing.md) for the browser and manual checks.

## Assignment files

- [Requirements](docs/01_requirements.md), [acceptance criteria](docs/requirements.csv) and [executed tests](docs/tests.csv)
- [Architecture and diagrams](docs/03_design.md), [privacy inventory](docs/02_content_privacy.md) and [asset credits](LICENSES.md)
- [AI review](docs/05_ai_review.md), [AI exchanges](ai/) and [testing evidence](docs/evidence/)
- [Deployment](docs/06_deployment.md), [reflection](docs/07_reflection.md) and [supervision checkpoints](docs/08_checkpoints.md)
- [Submission files](submission/) and [submission.json](submission.json)

To deploy, upload the contents of `src/`, including `.htaccess`, directly into the selected InfinityFree domain's `htdocs`. Verify the public site and compare the uploaded files before tagging a release. The [agent instructions](AGENTS.md) specify the checks to preserve when changing the site.

To regenerate the two PDFs from the Markdown and CSV files, make Markdown-it 14.1.0 and Mermaid 11.15.0 available to Node and run `node scripts/build-submission-pdfs.mjs`. Use `REPORT_MODULES` if those packages are installed in a separate directory.
