# Ref-OS (REF) developer preview

Standalone Next.js static app served at `/ref/` by the existing REF-OS Vercel deployment. The `Kalshi` navigation entry is visible only after full developer sign-in. Direct URL access performs the same server-side check; the tab is not the security boundary.

## Data and authentication

The app uses the existing Supabase project and same-origin auth storage. It never receives a service-role credential. The build maps the existing public Supabase URL and publishable anon key into Next.js public variables. All monetary-looking values are nonredeemable virtual Ref-OS Credits (RC); there are no payment integrations, cash-outs, transfers, or prizes.

Run `supabase/ref-markets.sql` followed by `supabase/ref-event-markets.sql` (both safe to repeat), and deploy `vex-event-lookup` for forecasts and actual match imports. Do not reapply the base migration alone after the event-market migration; it contains the original demo implementations. `npm run build` in the repository builds both the Vite application and the standalone Next.js export, then places the latter in `dist/ref/`. The nested lockfile pins its dependencies. No separate Vercel project is required. Normal GitHub-to-Vercel deployment publishes both.

## Market mechanics

Each authenticated developer starts with 10,000 RC exactly once. Contract outcomes pay 100 RC for the winning side, 0 RC for the losing side, and 50 RC per contract if void. The virtual automated market maker uses LMSR with liquidity 500; cost uses a numerically stable log-sum-exp expression. Buy costs round up, sale receipts round down, and each transaction includes a 1 RC fee. Quotes carry a market revision; expired or changed quotes must be reviewed again. All balance changes, positions, and immutable ledger entries are one database transaction under row locks. Request IDs make retries idempotent.

There are no invented trades or price history. Demo charts start at a single 50 RC opening quote; actual match charts start at the source-derived estimate. A discretionary demo market creator cannot trade that market. Standardized actual markets are imported by the server, and the importing developer may trade them. A developer who has ever traded a market cannot settle it. Settlement requires the published close time, a documented result, and cannot be changed or paid twice.

Current limits: 50 contracts per order, 100 contracts per market, 60 orders per day, five seconds between orders, no shorts, no leverage, and no negative balances. A self-imposed 24-hour break cannot be shortened. Account balance writes and settlement are RPC-only; RLS limits direct reads to authorized developers and their own account data. Leaderboard aliases are generated and have no rewards. This is not a public youth launch: shared developer passcodes and anonymous auth are not proof of one human per account; verified identities and independent moderation should be addressed before widening access.

## Actual data versus demos

The **Event matches** screen imports actual published V5 or VEX U matches from a linked REF-OS event and an explicitly selected VEX division. It uses the published match ID, phase, number, teams and start time. Cancelled, started, scored, ambiguous, missing-time and insufficient-data matches cannot be imported. Create individually or up to 20 at once. The next 40 unscored matches are listed. Missing emcee records can be loaded for one selected match (at most four teams, two concurrent lookups); there is no whole-event stats preload.

Opening RC prices use the server-computed emcee/VEX estimate. The initial estimate is immutable: LMSR adds `liquidity * ln(prior)` offsets to its cost function, with actual contract inventory starting at zero. Refreshing statistics never resets traded prices. Duplicate imports return the same market without changing its seed.

Actual markets can be created only at least seven minutes before the published start and close five minutes before it. A later schedule cannot extend an existing close. Before order review and confirmation, the server verifies the official match; the database refuses trading with verification older than 60 seconds. The VEX feed is cached for at most 15 seconds to limit load, and published feeds may lag the venue. A recorded REF-OS score also blocks trading while awaiting publication. Source failures block new trades. Removed/reassigned/cancelled matches pause for review; a published score pauses trading and enables settlement. Only service-role functions can write source verification or import data.

The fixed question is **Will red outscore blue?** Yes requires a strictly higher published red score; ties are No. This is a score comparison, not an official advancement/winner ruling. Settlement requires refreshing the published result and an unconflicted developer; the database rejects an outcome inconsistent with that result. Void requires verified cancellation, removal or reassignment. No official scores are modified. Actual match data and fictional demos are visibly labeled and filterable.

The separate **Event forecasts** screen remains informational and does not reprice existing markets. Missing records are unavailable; mock statistics are never substituted.

The displayed comparison is an uncalibrated relative-strength model, not a validated win probability: Laplace-smoothed qualification win rates, 65% season and 35% event when both exist, alliance mean, then logistic difference multiplied by four and bounded to 10-90%. Every team needs at least five recorded results. Ties contribute half a win in record summaries but are not separately modeled as a match outcome. Cache dates and request timestamps are shown. Existing emcee refresh/preload behavior is unchanged.

## Verification

- `node --test tests/ref-markets.test.mjs tests/ref-event-markets.test.mjs` exercises the real SQL in PGlite, including authorization, balance protection, idempotency, slippage, ownership, rate/position limits, void and final settlement, and private reads.
- `npx playwright test --config playwright.ref.config.js --workers=2` checks the actual Next.js app with isolated mocked Supabase responses, on desktop and mobile. No test trades are sent to production.
- Manual: sign in as a full developer, open Kalshi, review/buy/sell a demo contract, inspect Portfolio and credit history, check the leaderboard, create a demo market, and after close have an unconflicted developer settle it. A nondeveloper and a signed-out device must be denied direct `/ref/` access.

- Actual-match manual check: select a linked event and division, load published matches, prepare missing season stats if needed, and create one eligible market. Confirm its initial quote matches the estimate, buy with RC, and verify a repeated import does not reset it. Published scores must close trading; a conflicting settlement must fail. Nondevelopers must be denied imports and direct source-write RPCs.
