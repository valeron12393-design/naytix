# MOVIEX source archive

This is the permanent MOVIEX source backup, kept in its own folder inside the existing NAYTIX repository. NAYTIX application files are not modified.

## Files
- `MOVIEX-source-bundle.zip.b64`: complete ZIP archive encoded as Base64. It contains the recovered current source snapshot: `search.js`, `webhook.js`, `setup.js`, `package.json`, README and recovery manifest.
- `src/package.json` and `src/api/setup.js`: convenient loose copies of two small current-source files.
- `legacy/src/`: earlier deployment files preserved separately for recovery/reference.
- `RECOVERY-MANIFEST.json`: file sizes, SHA-256 checksums and source provenance.

## Restore the current source archive
Download `MOVIEX-source-bundle.zip.b64`, then decode it to a ZIP file:
```sh
base64 -d MOVIEX-source-bundle.zip.b64 > MOVIEX-source.zip
unzip MOVIEX-source.zip
```

## Important
- Secrets and API tokens are intentionally excluded. They remain in Vercel Environment Variables.
- The recovered current search endpoint is RUTUBE-only. VK and Crawlora integration are not present in this recovered snapshot.
- Earlier deployment files are in `legacy/`, separate from the current source.
- This is a source backup, not a deployment. Production was not changed while creating it.
