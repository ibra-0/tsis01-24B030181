# T8 · Deployment and release

The portfolio was published on 30 November 2026 at [ibrakhim-razyyev.freedev.app](https://ibrakhim-razyyev.freedev.app/) on a free InfinityFree subdomain. The student completed hosting account setup and uploaded the ZIP through the File Manager's **Upload & Extract** action. The files expanded directly into `htdocs`, with `index.html`, `assets/`, `ru/`, `kk/`, `projects/`, and `.htaccess` at the top level.

The November upload was based on the `src/` tree recorded in `aa7ee073b5112775245218c0c3f5d2d053233dc2`. The original tag also included the report, evidence and traceability files. The course starter was supplied as a local folder. Its required layout was applied while preserving the November 29 development history. The repository became public on November 30 when it was created.

The free host provides the HTTPS certificate. Its browser verification can add `?i=1` and requires JavaScript and a first-party verification cookie on initial visits. The portfolio itself uses static files and has no site login, visitor data collection, or tracking code. LinkedIn may require authentication on its own service. [InfinityFree TLS documentation](https://forum.infinityfree.com/t/why-ssl-doesnt-work-on-www-subdomains-and-other-free-subdomain-ssl-issues/116209), [browser verification documentation](https://forum.infinityfree.com/t/browser-security-system-features-and-limitations/49353)

For the hosted desktop and mobile results, refer to the [test register](tests.csv) and [screenshots and logs](evidence/). For submission, the required values and asset are in [submission.json](../submission.json) and [the demo instructions](../submission/04_Demo.txt). Microsoft Forms records the graded submission separately from the website and repository.

## HUMAN / SYSTEM release candidate

On 5 December 2026 the redesigned site was deployed from the `src/` tree of `fb7d34d`. The previous published source, `67f6934`, was available in Git. An FTPS backup captured all 21 existing project files before any write. The local deployment ZIP includes the complete new `htdocs` tree and `.htaccess`. The upload updated six changed files and each matched the frozen build over FTPS.

Six HTTPS tests passed from a fresh browser context. The run covered all languages on desktop Chromium and mobile WebKit, legacy routes, HTTP redirection, and the live portrait sequence. Text, SVG and font hashes matched the source. Images decoded at their original dimensions and were compared by pixels after host re-encoding. [Public site](https://ibrakhim-razyyev.freedev.app/) · [Hosted log](evidence/redesign-hosted-tests.txt) · [Desktop](evidence/redesign-live-desktop.png) · [Mobile](evidence/redesign-live-mobile.png)

The original `v1.0` target was `e57a1b5345edfb1a62af60d942367ecec3db3b42`. The owner authorized moving the tag after successful checks. The full SHA entered in Microsoft Forms must match the final tag. [GitHub tag](https://github.com/ibra-0/tsis01-24B030181/tree/v1.0)

## 6 December release

Before upload, the previous site was verified against the `src/` tree at `fb7d34dbf4c0fdf05c8966b99b9de641422308a2`, and a ZIP of that tree was saved for restoration. The new 22-file `src/` archive was uploaded and extracted into `htdocs`. Six of six HTTPS tests passed against the new build. Text, SVG and fonts matched by hash. Images decoded at the original dimensions and were compared by pixels because the host re-encodes them. Replay, skip and color controls also passed in all three languages on desktop Chromium and mobile WebKit. [Backup verification](evidence/pre-release-backup-tests.txt), [HTTPS test log](evidence/final-hosted-tests.txt), [Control checks](evidence/final-live-controls.txt)
