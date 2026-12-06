---
id: 11
date: 2026-12-06
tool: OpenAI Codex Desktop
stage: backup, deployment, testing and release preparation
---

## Request

The student accepted the design and asked to finish publication, verify the live site, synchronize GitHub and the five submission files, and move the existing v1.0 tag after checks. They authorized Google sign-in and later approved an alternative backup from the Git revision corresponding to the live site. They asked to complete Microsoft Forms personally and to leave manual testing and teacher approval unclaimed.

## Work and verification

The previous public site matched the `src/` tree at `fb7d34dbf4c0fdf05c8966b99b9de641422308a2`. A ZIP of that tree was saved and the prior site passed five HTTPS checks against it. The owner enabled file-URL access for the Chrome extension, and the new static archive was uploaded and extracted into InfinityFree htdocs.

The final HTTPS suite passed six of six tests. Text, SVG and font hashes matched the local build. Raster files decoded at their original dimensions and were compared by pixels after host re-encoding. Color, replay and skip passed separately in all three languages on desktop Chromium and mobile WebKit. The original v1.0 commit was `e57a1b5345edfb1a62af60d942367ecec3db3b42` and remains recorded for restoration.

Teacher checkpoints and the redesigned site's second-person phone check remain pending. Microsoft Forms must be reviewed and submitted by the student. [Backup check](../docs/evidence/pre-release-backup-tests.txt), [final HTTPS suite](../docs/evidence/final-hosted-tests.txt), [live interaction checks](../docs/evidence/final-live-controls.txt)
