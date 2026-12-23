# MOVIEX source archive

This directory is an isolated source archive for MOVIEX. It is stored inside the existing NAYTIX repository and does not change the NAYTIX application.

## Layout
- `src/`: recovered MOVIEX source snapshot.
- `src/api/search.js`: current production RUTUBE search endpoint.
- `src/api/telegram/webhook.js`: current production Telegram webhook and favorites handling.
- `src/api/setup.js`: complete setup endpoint recovered from the earlier Vercel deployment and the user's pasted source.
- `src/package.json`: dependencies for the recovered source.
- `legacy/`: files from an earlier deployment, kept separately and not mixed into the current snapshot.
- `RECOVERY-MANIFEST.json`: source provenance, sizes, and SHA-256 checksums.

## Important
- Secrets and API tokens are intentionally excluded. They belong in Vercel Environment Variables.
- The recovered current search endpoint is RUTUBE-only. Do not assume VK or Crawlora integration is present in this snapshot.
- The legacy files are retained for reference and should not be copied over the current files without checking their deployment history.
- This archive is a source-of-truth backup, not a deployment. Production was not changed while creating it.
