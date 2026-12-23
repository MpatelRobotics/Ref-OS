# Ref-OS (REF) developer preview

Standalone Next.js static app served at `/ref/` by the existing REF-OS Vercel deployment. The `Kalshi` navigation entry is visible only after full developer sign-in. Direct URL access performs the same server-side check; the tab is not the security boundary.

## Data and authentication

The app uses the existing Supabase project and same-origin auth storage. It never receives a service-role credential. The build maps the existing public Supabase URL and publishable anon key into Next.js public variables. All monetary-looking values are nonredeemable virtual Ref-OS Credits (RC); there are no payment integrations, cash-outs, transfers, or prizes.

Run `supabase/ref-markets.sql` once (safe to repeat), and deploy `vex-event-lookup` for forecasts. `npm run build` in the repository builds both the Vite application and the standalone Next.js export, then places the latter in `dist/ref/`. The nested lockfile pins its dependencies. No separate Vercel project is required. Normal GitHub-to-Vercel deployment publishes both.

## Market mechanics

Each authenticated developer starts with 10,000 RC exactly once. Demo contract outcomes pay 100 RC for the winning side, 0 RC for the losing side, and 50 RC per contract if void. The virtual automated market maker uses LMSR with liquidity 500; cost uses a numerically stable log-sum-exp expression. Buy costs round up, sale receipts round down, and each transaction includes a 1 RC fee. Quotes carry a market revision; expired or changed quotes must be reviewed again. All balance changes, positions, and immutable ledger entries are one database transaction under row locks. Request IDs make retries idempotent.

There are no invented trades or price history. Charts start at a single 50 RC opening quote. A market creator cannot trade that market. A developer who has ever traded a market cannot settle it. Settlement requires the published close time, a documented result, and cannot be changed or paid twice.

Current limits: 50 contracts per order, 100 contracts per market, 60 orders per day, five seconds between orders, no shorts, no leverage, and no negative balances. A self-imposed 24-hour break cannot be shortened. Account balance writes and settlement are RPC-only; RLS limits direct reads to authorized developers and their own account data. Leaderboard aliases are generated and have no rewards. This is not a public youth launch: shared developer passcodes and anonymous auth are not proof of one human per account; verified identities and independent moderation should be addressed before widening access.

## Actual data versus demos

All tradable markets in this preview are fictional demos. The **Event forecasts** screen is separate and informational. Its developer-only Edge Function reads cached emcee qualification records and retrieves current VEX Events qualification standings on demand. It never changes official scores, virtual market prices, or settlement outcomes. Missing records are shown as unavailable; no mock statistics are substituted.

The displayed comparison is an uncalibrated relative-strength model, not a validated win probability: Laplace-smoothed qualification win rates, 65% season and 35% event when both exist, alliance mean, then logistic difference multiplied by four and bounded to 10-90%. Every team needs at least five recorded results. Ties contribute half a win in record summaries but are not separately modeled as a match outcome. Cache dates and request timestamps are shown. Existing emcee refresh/preload behavior is unchanged.

## Verification

- `node --test tests/ref-markets.test.mjs` exercises the real SQL in PGlite, including authorization, balance protection, idempotency, slippage, ownership, rate/position limits, void and final settlement, and private reads.
- `npx playwright test --config playwright.ref.config.js --workers=2` checks the actual Next.js app with isolated mocked Supabase responses, on desktop and mobile. No test trades are sent to production.
- Manual: sign in as a full developer, open Kalshi, review/buy/sell a demo contract, inspect Portfolio and credit history, check the leaderboard, create a demo market, and after close have an unconflicted developer settle it. A nondeveloper and a signed-out device must be denied direct `/ref/` access.
