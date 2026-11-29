# Ibrakhim Razyyev portfolio

TSIS #01 portfolio in English, Russian, and Kazakh. Each language has a homepage and a dedicated Decentrathon 6.0 case study. All routes work as standalone HTML, including the case-study language switcher. The site uses local CSS, fonts, and an icon.

## Build and preview

The build uses Node.js 22 or newer. The local preview command uses Python 3.

```sh
npm run build
npm run preview
```

Open `http://127.0.0.1:4173/`. For a portable preview, open the generated `dist/index.html` in a browser. The English case study is at `projects/soup-kernel/` within the generated site. The `ru/` and `kk/` directories mirror the English routes.

## QA

```sh
npm ci
npm test
```

On macOS the suite uses Google Chrome if it is installed in Applications. Set `CHROME_BIN` to use a different Chrome location, or use `npx playwright install chromium` for Playwright's browser. The suite serves the static build on an ephemeral loopback port. Set `EVIDENCE_DIR` to save screenshots at the location you specify.

The [source record](research/provenance.md) covers the certificate, selected projects, and benchmark archive. Compare the archive hashes and measurements from a checkout of the linked public source snapshot with `node scripts/verify-archive.mjs /path/to/snapshot`.

## Hosting on InfinityFree

Build locally and upload the contents of `dist/` directly into the target domain's `htdocs` folder. The upload archive has the same layout, with `index.html`, `assets/`, `projects/`, `ru/`, and `kk/` at its root. Keep the filenames and directory structure when uploading. Open the HTTPS homepages and case-study routes in a fresh browser session to verify the hosted result. [InfinityFree upload guidance](https://forum.infinityfree.com/t/why-do-i-see-the-default-welcome-page/49317).

The site uses the confirmed Kazakh display name “Разыев Ибрахим.” The current version uses typography and benchmark graphics. Add approved personal photos when supplied after stripping location and other unnecessary metadata from the published copies.

The Git repository records the actual development work. The separate source archive includes a Git bundle to preserve those commits when the files are shared outside this checkout.
