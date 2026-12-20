# Deployment — exact steps, gates marked

No no-account hosting route was available in this environment on 2026-12-20: `gh` is installed but not logged in, and Vercel/Cloudflare Pages both need an account session. So nothing is deployed yet and no app website URL exists. Everything below is prepared so deployment is minutes once the user does the one login step.

## What is ready

`app/src/build-static.mjs` builds `app/dist/index.html`, a single self-contained page with the demo embedded (roster, ledger, preflight, approval gate, what-the-chain-learns panel, receipts, audit). It needs no server. `npm run build` regenerates it, tests run first in CI.

## Route A, preferred: GitHub Pages from bothuntxyz

This also creates the codebase link, one login covers two of the four submission links.

1. User logs in once: `gh auth login` as bothuntxyz, or creates the repo in the GitHub web UI.
2. Create public repo `bothuntxyz/anomapay-agent-payroll` (name is a proposal, user can rename before push).
3. Push this folder to `main`. The local git repo is already initialised and committed, so it is `git remote add origin https://github.com/bothuntxyz/anomapay-agent-payroll.git` then `git push -u origin main`.
4. In repo Settings, Pages, set Source to GitHub Actions. The included `.github/workflows/pages.yml` installs, tests, builds and deploys on every push to main.
5. App website URL becomes `https://bothuntxyz.github.io/anomapay-agent-payroll/` once the first workflow run finishes. Verify it loads and the simulated banner shows before using it in the HackQuest form.

## Route B: Vercel

`vercel.json` at the repo root is ready (build `cd app && npm ci && npm run build`, output `app/dist`). Needs a Vercel account login, then import the GitHub repo or run `vercel deploy --prod` from this folder. Use only if Pages is unavailable.

## Route C: any static host

Upload `app/dist/index.html` as-is. It is one file, no assets, no server calls.

## After deployment

Rebuild before recording the video so the embedded Pay Addresses and batch are fresh, confirm the approval gate and tamper demo work on the live URL, and only then paste the URL into HackQuest. Never paste a URL that has not been opened and checked.
