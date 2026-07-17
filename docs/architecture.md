# Architecture decision record: testnet Keno POC

## System overview

The protocol must separate four concerns: game rules, capital, randomness, and presentation. The initial POC keeps the first three contracts small and deliberately uses a mock oracle only in local tests.

```text
Player wallet
    | wager + chosen number
    v
KenoGame ---- request ----> Randomness adapter ----> VRF provider (production)
    |                              ^
    |                              | callback
    |                         verified word
    v
pending bet -> settlement -> claimable winnings -> player wallet
    ^
    |
Bankroll vault (later: DAO-owned liquidity shares and exposure limits)

Community-hosted static frontend (IPFS)
    | read-only RPC fallback / indexed events
    +---- wallet transaction signing; never custody
```

## Initial game: one-pick Keno

The player chooses one integer from 1 through 40 and submits a wager. One verified random integer in the same range is drawn. A match wins. With a gross payout multiplier of **39.6x** (stake included), the theoretical RTP is 99% and the house edge is 1%:

```text
win probability = 1 / 40 = 2.5%
expected return = 2.5% × 39.6 = 99%
```

This is intentionally simpler than multi-pick Keno: it has one outcome, one payout table entry, and a clear maximum liability per pending bet. It is a learning POC, not an approved economic model.

## Randomness decision

| Option | Strength | Main drawback | MVP use |
| --- | --- | --- | --- |
| Chainlink VRF | Verifiable, asynchronous, widely integrated | Cost and confirmation latency | Production candidate |
| Player commit-reveal | No external oracle | Last revealer can withhold; slow UX | Later research only |
| Block variables | Cheap | Manipulable / predictable | Never |
| Mock oracle | Deterministic tests | Not secure randomness | Local tests only |

For production, randomness should be accessed through an adapter contract so the game is not coupled to one provider. Every request needs a tracked request ID, a timeout policy, and a documented way to resolve provider outages without allowing an operator to select an outcome.

## Trust boundary and contract responsibilities

| Component | May do | Must never do |
| --- | --- | --- |
| `KenoGame` | Validate bets, track pending state, credit payouts | Hold hidden admin powers or push ETH during settlement |
| randomness adapter | Verify and forward provider callback | Choose, alter, or replay a result |
| bankroll vault (later) | Set exposure budget and custody LP assets | Mix accounting with game result selection |
| treasury (later) | Receive DAO-approved fees | Be controlled by a personal wallet |
| frontend | Display, construct and submit transactions | Custody funds or conceal contract/network details |

Payouts are **pull-based**: settlement credits a balance; the player calls `claim`. This avoids a failed recipient call freezing oracle settlement and reduces reentrancy surface.

## Decentralization roadmap

1. **Research/testnet:** named development team, mock/local tools, no value. Do not claim decentralization.
2. **Audited limited launch (only after legal approval):** immutable game rules, public source/verification, multisig emergency response with a published sunset plan, clear exposure limits.
3. **Progressive decentralization:** timelocked DAO control over configurable risk parameters and treasury; immutable result-selection logic; independently hosted static interfaces; reproducible IPFS releases.
4. **Mature protocol:** governance distributed across unrelated participants, no privileged upgrade path unless transparently timelocked and constrained, multiple public indexers and interface deployments.

Decentralization can reduce custody and unilateral-control risk. It does **not** make gambling legal, remove consumer-protection responsibilities, or eliminate personal exposure for people who develop, market, govern, or operate related services. Jurisdiction-specific counsel is required before accepting real value. For example, Great Britain requires a licence to provide remote gambling facilities to consumers there, including where the business is based abroad ([UK Gambling Commission](https://www.gamblingcommission.gov.uk/licensees-and-businesses/sectors/sector/remote)).

## UI direction for a later frontend

- dark graphite background, one restrained indigo-to-cyan accent, 16px radius cards and subtle depth—no flashing, confetti, or slot-machine visuals;
- mobile first: the wager field and primary action remain in the lower thumb zone; number chips are at least 44px tall;
- one game per route: `/keno`; no dashboard required for the first release;
- connected-wallet state shows network, available balance and concise transaction progress;
- trust panel visibly links the verified contract, current bankroll/exposure, request ID, result transaction, and a plain-language randomness explainer;
- use event-driven updates through an indexer or websocket subscription, with RPC fallback and no continuous high-rate polling.

## Explicit non-goals

- mainnet deployment;
- a token, affiliates, bonuses, airdrops, or referral incentives;
- anonymous production operations or a claim that a DAO removes legal duties;
- upgradeable game logic in the POC.

