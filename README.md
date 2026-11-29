# Ibrakhim Razyyev portfolio

TSIS #01 portfolio in English, Russian, and Kazakh. Each language has one page with the projects, the full Decentrathon 6.0 case, achievements, and contact information. Project titles link straight to their GitHub sources.

The native benchmark controls work in standalone HTML with CSS. A local JavaScript file adds the artwork motion, section progress, and same-section language switching. The motion follows the browser's reduced-motion setting.

## Build and preview

The build uses Node.js 22 or newer. The local preview command uses Python 3.

```sh
npm run build
npm run preview
```

Open `http://127.0.0.1:4173/`. For a portable preview, open the generated `dist/index.html` in a browser. The case study begins at `#soup-kernel`. The former `projects/soup-kernel/` addresses redirect to that section of the appropriate language page. The `ru/` and `kk/` directories hold the Russian and Kazakh versions.

## QA

```sh
npm ci
npm test
```

On macOS the suite uses Google Chrome if it is installed in Applications. Set `CHROME_BIN` to use a different Chrome location, or use `npx playwright install chromium` for Playwright's browser. The suite serves the static build on an ephemeral loopback port. Set `EVIDENCE_DIR` to save screenshots at the location you specify.

The [source record](research/provenance.md) covers the certificate, selected projects, and benchmark archive. Compare the archive hashes and measurements from a checkout of the linked public source snapshot with `node scripts/verify-archive.mjs /path/to/snapshot`.

## Hosting on InfinityFree

Build locally and upload the contents of `dist/` directly into the target domain's `htdocs` folder. The upload archive has the same layout, with `index.html`, `assets/`, `projects/`, `ru/`, and `kk/` at its root. Keep the filenames and directory structure when uploading. Open the three HTTPS language pages in a fresh browser session and follow the earlier case links to verify the hosted result. [InfinityFree upload guidance](https://forum.infinityfree.com/t/why-do-i-see-the-default-welcome-page/49317).

The site uses the confirmed Kazakh display name “Разыев Ибрахим.” The cover artwork is an original ImageGen illustration. The project previews use an actual DriveRent screenshot, the recorded IMDb training curves, and a decorative football-pitch drawing. See the [visual credits](research/provenance.md#visual-sources).

The Git repository records the actual development work. The separate source archive includes a Git bundle to preserve those commits when the files are shared outside this checkout.
