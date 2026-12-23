# MOVIEX deployment workflow

The existing Vercel project `moviex` is deployed directly from this GitHub branch. No GitHub Actions are used.

## Source of truth
- Repository: `valeron12393-design/naytix`
- Branch: `moviex-source-archive`
- Vercel project root: `moviex/src`
- Full source snapshot: `moviex/MOVIEX-source-bundle.zip.b64`
- Deploy-root copy: `moviex/src/MOVIEX-source-bundle.zip.b64`

## Vercel project settings
- Project: `moviex` (existing project, do not create a duplicate)
- Root Directory: `moviex/src`
- Node.js: `22.x`
- Build Command: `node extract.cjs`
- Output Directory: `.`

The build script restores the API files from the checked-in ZIP using Node's built-in ZIP/deflate support. It verifies that `api/search.js` and `api/telegram/webhook.js` were extracted before completing.

## Deployment routine
1. Keep source changes on this branch. Do not modify NAYTIX `main`.
2. Commit source/archive changes to this branch.
3. Deploy the branch to the existing Vercel `moviex` project as a Preview first.
4. Verify build and API behavior.
5. Promote to Production only after explicit approval and successful checks.

Do not use GitHub Actions. Do not create another Vercel project. Keep the existing Production alias on the last known-good Production deployment until a tested release is approved.

## Current recovered source limits
The recovered snapshot has a RUTUBE-only search endpoint. VK and Crawlora integration are not present in this snapshot. Secrets are not stored in GitHub; they remain in Vercel Environment Variables.
