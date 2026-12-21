# Quickstart — validating the live checker

> **Purpose**: how to see project 001 working. **Audience**: the owner and the reviewers.
> **Committed**: yes. **Maintained by**: `/plan-project`.

1. **The rules against real draws**:
   `pnpm --filter @christmas-lottery/lottery-engine evaluate`. Expected output:
   `navidad-2024: 100000 numbers, 0 mismatches`, then the same for `navidad-2025`.
2. **Unit and end-to-end**: `pnpm gate --full` passes. `e2e/live.spec.ts` drives the feed stub
   through not started → partial → final and watches a ticket go from pending to won without a
   reload.
3. **By hand, locally**: run `pnpm dev` and open `/es`.
   - Add 79432 at 20 € and 79433 at 5 €.
   - Set `DRAW_FEED_URL` in `apps/web/.env.local` to the 2025 fixture served by
     `node apps/web/e2e/feed-stub.mjs navidad-2025`.
   - Expected for 79432: first prize 400,000 € per décimo, net 328,000 €.
   - Expected for 79433: approximation 2,000 €, so your share is 500 €.
4. **Feed down**: stop the stub. The band says results are unavailable; enter 79432 as the first
   prize by hand, and the same lines appear, marked as entered by hand.
5. **Production, the night before**: `WEB_URL=<production URL> pnpm smoke`. Then on the phone,
   the band reads "the draw starts 22 Dec at 09:00".
