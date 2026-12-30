# Cliff, then floor-linear unlock

> **Domain:** treasury vesting  
> **Sources:** [SOURCES.md](SOURCES.md)  
> **Catalog:** `px-contract-examples-vault` (private; not this public course)

When the cliff and the duration are both `100` seconds, second `1099` vests `0` and second `1100` vests the whole total. There is no partial second. [SAME-INSTANT.md](SAME-INSTANT.md).

**Goal:** Teach **cliff then linear unlock**, and a **permissionless claim** that still credits the beneficiary (helper callers cannot redirect the payout).

**Code under test:** `npm test` (unit + multi-claim composition).

**Build record, not this course:** a private compiler tree `pxvest` produced wasm SHA256 `f9c9e1d7df5b7cc2dc68374a182ce9135a704a713c6cd5f30255881116f80c92` (audit 0/0). That tree is not public and is **not deployed**. It does not transfer tokens. The course is the TypeScript under `npm test`.

**Docs:** [docs.wax.io](https://docs.wax.io/). Token reference: [eosio.token](https://github.com/eosio/eosio.contracts).

## Learning materials

| Doc | Role |
| --- | --- |
| [EDUCATION.md](EDUCATION.md) | Beginner → masterclass |
| [WORKED-EXAMPLES.md](WORKED-EXAMPLES.md) | Cliff, mid, final, helper caller |
| [TIPS.md](TIPS.md) | Math, auth product choices |
| [SECURITY.md](SECURITY.md) | Over-claim and production gaps |
| [SOURCES.md](SOURCES.md) | Official docs + pxvest mirror |

## Composition

`vest.composition.test.ts` walks refuse-before-cliff → mid claim → same-timestamp refuse → final claim. Sum of payouts equals `total`. Separate grants do not share `claimed`.

## What is true (executed)

| Rule | Result |
| --- | --- |
| Before cliff | vested `0` |
| Mid schedule | `floor(total * elapsed / duration)` from `startTs` |
| After end | full `total` |
| Claim by helper | pays **beneficiary**; second claim is delta only |
| Sequential claims | sum of payouts === total |

```bash
npm test
```

MIT — Pixel Journey


## C++ Smart Contract (`contracts/src/px_vesting.cpp`)

This repository now includes a compiling Antelope / WAX C++17 contract (`px_vesting`) built deterministically in CI via `waxteam/cdt:v5.0.3wax02-v4.1.0`.

- **Status**: Educational example — not deployed on WAX mainnet and not audited.

### Actions & Invariants

- `creategrant(grant_id, beneficiary, token_contract, total, start_sec, cliff_sec, duration_sec, revocable)`: Stores a vesting schedule indexed by `grant_id` and secondary index `by_beneficiary`.
- `claim(grant_id)`: **Permissionless claim** (the Antelope pattern that replaces deprecated deferred transactions). Any caller can execute `claim`, and the inline transfer always targets `grant.beneficiary`. Uses `__uint128_t` floor-linear math and erases the row once `claimed == total`.
- `revoke(grant_id)`: Only allowed when `revocable == true`. Preserves every token already vested as of `current_time_point()` and cancels only the unvested remainder.

### Common Misconceptions

- **"Deferred transactions are how you schedule future unlocks on WAX."** False. Deferred transactions are deprecated on Antelope. Use timestamp-gated state plus permissionless `claim` (pull or crank pattern) instead.
- **"Revoking a grant should delete unclaimed vested tokens."** Unfair and error-prone. Compute `vested_amount(grant, now)` first so already-earned tokens remain claimable.

### Security & Risks

- **Pre-funding**: `creategrant` records accounting only; the contract must hold enough tokens of `token_contract` before `claim` runs, or pair `creategrant` with an `on_notify` funding check in production.
- **Block-time precision**: `current_time_point().sec_since_epoch()` is block timestamp (second resolution). Do not rely on sub-second precision.

### Read More

- [WAX Developer Docs — Smart Contracts](https://docs.wax.io/build/dapp-development/smart-contract-quickstart/)
- [Antelope System Time & Multi-Index Docs](https://docs.antelope.io/)
