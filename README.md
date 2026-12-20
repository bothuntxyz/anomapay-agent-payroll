<div align="center">

# Private Agent Payroll

**Private payroll for AI agents on top of AnomaPay, built for the BNB Chain Privacy Hackathon.**

### Payroll nobody can read. Proof everybody can check.

**55 USDC · 3 sub-agents · 6 micro-tasks · 15/15 tests · 0 amounts leaked**

[Live demo](https://bothuntxyz.github.io/anomapay-agent-payroll/) · [Run it](#run-it)

![Private Agent Payroll](docs/desktop-hero.png)

</div>

---

## What this is

A payroll layer on top of AnomaPay shielded payments. One lead agent pays three sub-agents for six micro-tasks, 55 USDC in total, in a single multi-receiver shielded batch. Amounts and recipients stay unreadable to the public, while every recipient can still prove their own payment and the operator can still audit the total.

## How it works

1. **Policy preflight.** Only allowlisted Pay Addresses under their per-agent cap get through. Stranger addresses and over-cap amounts are blocked before any payment runs.
2. **Separate approval.** A policy key distinct from the payer must approve first. Receipts are only issued through the approved path.
3. **Private batch.** The payment goes out as one AnomaPay shielded batch, so who got paid what is not visible onchain.
4. **Receipt per recipient.** Each sub-agent receives an Ed25519-signed receipt for their own amount and task, with a Merkle inclusion proof. They never see anyone else's pay.
5. **Operator audit.** The operator verifies every receipt under one Merkle root and matches the total against the manifest. Forged receipts fail, replays are rejected, and everything lands in a hash-chained audit log.

## What it's for

Payroll on a public chain is readable by everyone: who gets paid what, and how often. A team's whole cost structure is exposed. Shielded payments close that hole, but without this layer the operator cannot audit and recipients have no proof.

It is built for AI agent operators paying many sub-agents per task, teams and DAOs paying freelancers and contractors in crypto, and agent marketplaces that need per-agent caps, allowlists, and an approval gate so payments never run on their own.

> Settlement is simulated and labelled as such, because the AnomaPay backend requires Heliax credentials. Keyrings, Pay Addresses, policy, receipts, and audit are all real. There is no fake transaction hash.

## Run it

Fastest path: open the [live demo](https://bothuntxyz.github.io/anomapay-agent-payroll/). The attack batch is already **BLOCKED** with no clicks. Then three clicks: tick the approval gate, click approve, click tamper on agent-2's receipt and watch verification fail.

Run it yourself, requires Node.js 22 or newer:

```bash
git clone https://github.com/bothuntxyz/anomapay-agent-payroll.git
cd anomapay-agent-payroll/app
npm ci
npm test        # 15 tests
npm run demo    # terminal demo
npm start       # web app at http://localhost:8787
npm run build   # static dist/index.html
```

---

<div align="center">

**Privacy you cannot audit does not ship. This one does both.**

Built with LLM assistance, as the track welcomes.

</div>
