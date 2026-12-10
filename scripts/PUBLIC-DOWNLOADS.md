# Public app downloads

Installers are distributed from the Supabase `public-downloads` bucket, behind stable `https://www.ref-os.fyi/downloads/` redirects in `vercel.json`. GitHub Releases remain an internal build archive and are not required for public downloads.

`public-downloads.json` lists the four installers. Each has a sibling `.sha256` file. Download URLs allow anonymous reads; no public upload, update, delete or listing policy is installed. This bucket must contain distributable installers only.

Each of the four existing release workflows runs `scripts/publish-public-download.mjs` after building and verifying its artifact. The publishing credential is stored only as the GitHub Actions secret `SUPABASE_DOWNLOADS_SERVICE_ROLE_KEY`, scoped to that publishing step. It must never be put in client variables, source, build artifacts or logs.

Production storage and bucket size limits are 200 MiB to accommodate the Windows installers. The bucket setup is in `supabase/public-downloads.sql`. Public URL caches use 60 seconds so the stable link receives later releases.

A private repository must retain its GitHub Actions allowance and Vercel GitHub integration permissions. Previously shared github.com release URLs cannot be redirected after the repository becomes private; distribute the new ref-os.fyi URLs instead.
