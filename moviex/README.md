# MOVIEX source archive

This is the permanent MOVIEX source backup, kept in its own folder inside the existing NAYTIX repository. NAYTIX application files are not modified.

## Active source

The current MOVIEX implementation is maintained as ordinary files under `src/`:
- `src/api/search.js`: multi-source search, independent web discovery, VK/RUTUBE candidates, torrent catalog candidates, poster lookup and private search cache.
- `src/api/telegram/webhook.js`: Telegram commands, film cards, favorites, manual checks and recommendations.
- `src/api/monitor.js`: scheduled checks of saved favorites and notifications for newly found links.
- `src/api/setup.js`: guarded Telegram webhook setup.
- `src/api/health.js`: safe configuration health check.\n- Optional `GROQ_API_KEY` enables the Russian AI evidence summary using Groq free-tier model `openai/gpt-oss-20b`; the key is stored only in Vercel Environment Variables and is not included in the repository.
- `src/vercel.json`: Moscow-time twice-daily schedules and function limits.
- `src/package.json`, `src/extract.cjs`: runtime dependencies and guarded recovery bootstrap.

These loose source files are authoritative for new deployments.

## Recovery bundle

- `MOVIEX-source-bundle.zip.b64` is the original recovered ZIP snapshot encoded as Base64. It is retained unchanged as a recovery checkpoint, not as the latest active implementation.
- `RECOVERY-MANIFEST.json` records the original bundle checksum and the current source layout.
- `legacy/src/` contains earlier deployment files for reference.

To restore the original snapshot:
```sh
base64 -d MOVIEX-source-bundle.zip.b64 > MOVIEX-source.zip
unzip MOVIEX-source.zip
```

## Important
- Secrets and API tokens are intentionally excluded. They remain in Vercel Environment Variables.
- Production was not changed while building and testing the new Preview version.
- Do not overwrite the active `src/api/` files with the original archive unless deliberately rolling back.
