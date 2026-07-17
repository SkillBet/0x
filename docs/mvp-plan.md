# Zero-budget MVP plan

## Gate 0 — scope (complete)

Build only a local/testnet research POC. Choose one game and one payment asset. The first game is one-pick Keno; the initial test asset is native test ETH.

## Gate 1 — local contract proof (current)

1. Install Foundry locally.
2. Implement game state, mock oracle callback, and pull-payment claims.
3. Write the unit tests first for invalid selection, insufficient bankroll, result settlement, and claim failure.
4. Add fuzz properties: an accepted bet preserves its selected number and wager; only the oracle settles; a claimed balance cannot be claimed twice.
5. Add invariant properties: total claimable winnings never exceed the contract balance; a settled bet cannot be settled again.

**Exit evidence:** `forge test`, fuzz tests, and invariants pass locally. No testnet and no frontend yet.

## Gate 2 — design review

Write a threat model covering oracle compromise/outage, callback replay, reentrancy, griefing, insolvency, arithmetic errors, malicious UI, and governance capture. Review every privilege and remove it where it is not essential.

## Gate 3 — testnet UI

Build a static Next.js interface against a testnet-only contract. Publish reproducible static artifacts; make the contract and chain prominent. Use only faucet funds.

## Gate 4 — external readiness review

Before any real value: engage counsel in each target market, commission an independent audit, establish responsible-gambling and sanctions/AML obligations where applicable, run a bug bounty, and define incident response. A zero-dollar budget is suitable for Gates 0–3, not for a responsibly launched real-money product.

