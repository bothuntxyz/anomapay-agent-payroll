# Private agent payroll that survives an audit

BNB Chain Privacy Hackathon, AnomaPay track (Onchain Privacy Made Easy). One shielded batch, each worker proves their own pay without exposing the batch.

A lead agent pays three sub-agents for six micro-tasks in one AnomaPay multi-receiver shielded transfer plan. Policy layer: Pay Address allowlist, per-agent spend cap, approval gate. Each sub-agent verifies a signed receipt for their own amount and task, the operator audits the whole batch, no recipient learns the others' amounts. Receipts, payroll, caps and auditor views each exist elsewhere in this field; what this entry leads with is the full combination working end to end, AnomaPay multi-receiver batch plus allowlist and cumulative caps plus separate policy-key approval plus per-recipient Ed25519 receipts with Merkle inclusion plus replay rejection plus hash-chained audit log, not a claim that any single ingredient is new.

## What is real, what is simulated

Real today: AnomaPay keyrings and Pay Addresses from `@anomaorg/anoma-app-sdk` 2.0.1, allowlist and cumulative cap preflight, batch construction, strict canonical JSON, exact receipt schema validation, Ed25519 signing, Merkle inclusion proofs, verification, tamper detection, separate policy-authority approval enforced in the issuance path, replay rejection, hash-chained audit log, operator audit, this site and tests.

Simulated, labelled loudly: proving and settlement. The SDK identity layer works locally; `initSdk()` fails with `fetch failed` in our environment, consistent with backend, indexer and Envio access needing Heliax credentials and invite-gated onboarding. In simulated mode there is no transaction hash anywhere, because none exists. A receipt proves payer commitment and inclusion, not that funds moved, unless a real settlement reference is disclosed in it.

## Run it

```bash
cd app
npm install
npm test        # 15 tests: roster, preflight, receipts, tamper, audit, cap boundary, pinned signer, amount encoding, strict canonical, exact schema, separate policy key, replay, audit chain
npm run demo    # seeded demo in the terminal
npm start       # site + /api/demo on PORT (default 8787)
npm run build   # static dist/index.html, demo embedded, any static host
```

## Track criteria, mapped

AnomaPay integration: real SDK keyrings and Pay Addresses, one multi-receiver shielded batch plan, settlement labelled simulated until backend access lands. Real user value: an operator paying sub-agents keeps the graph private and still proves every payment. Ease of use: three clicks below, plus a what-the-chain-learns panel in plain words. Quality: the combination above, proved by the demo and 15 tests, technical depth in the policy, receipt and audit layers.

## Judge flow, three clicks

Load the demo, see the attack batch blocked in preflight, approve and tamper agent-2 receipt until verification fails. Detail:

Roster shows four distinct 184-character Pay Addresses. Preflight blocks a non-allowlisted address and an over-cap amount. The approved batch shows settlement state, real or clearly simulated. Agent two's receipt verifies, then fails after the amount is tampered. That receipt contains no other agent's amount or address. The operator audit requires all receipts under one Merkle root and matches the batch total.

## Privacy claims, precisely

Documented by AnomaPay: amounts and party linkage inside a shielded transfer are hidden on-chain. Still visible: pool boundary deposits from an EVM address, withdrawals to an EVM address, and batch timing, which can be correlated by amount and time. Unknown, marked as assumption to verify: whether receiver count or repeated `addReceiver` changes the public footprint. We do not claim timing correlation is hidden.

## Threat model

Assets: the payment graph, per-agent amounts, task descriptions, agent identities, operator balance, receipts themselves.

Adversaries: chain observer, proving backend operator, indexer, invite issuer, a recipient who forwards a receipt, two colluding recipients, the operator's host and logs, anyone scraping the public post or website.

Before settlement, leaks come from the channel that shares Pay Addresses, address reuse across batches, a published allowlist, an unencrypted ledger, Git history, demo screenshots and the public post. Mitigations: fresh addresses per batch where practical, redacted demo data, secrets out of the repo, encrypted local ledger.

During proving, the backend sees full resource plaintext; that is an honest-but-curious trust assumption, stated, not hidden. The indexer sees queries. The invite gate can link a real identity to the first address.

After settlement, the documented claim is hidden amounts and parties inside the shielded transfer. Boundary deposits, withdrawals and timing remain visible and correlatable.

Trust assumptions: AnomaPay backend and indexer, Heliax credentials, SDK and WASM supply chain, invite gate, our receipt verifier, operator approval.

Failure modes: backend timeout or unavailability, duplicate or wrong-address payment, key loss, receipt forgery or replay (receipts bind batch id, recipient, amount, task and nonce; signatures verified before display), partial batch state, cap or allowlist bypass (preflight is the gate, tested at the cap boundary), metadata in receipts, demo data mistaken for real (simulated banner everywhere). A receipt is never bearer cash.

## Layout

`app/src/core.mjs` roster, policy, batch, receipts, Merkle, schema, policy authority, replay store, audit log, audit. `app/src/settlement.mjs` SettlementAdapter with real probe and simulated adapter. `app/src/demo.mjs` seeded demo. `app/src/server.mjs` site and API. `app/src/page.mjs` roster, ledger, preflight, approval gate, what-the-chain-learns panel, receipts and audit UI. `app/src/build-static.mjs` static build. `DEPLOY.md`, `VIDEO-PITCH.md`, `X-POST.md`, `SUBMIT-CHECKLIST.md` submission production pack. `app/test/core.test.mjs` tests. `PLAN.md` rules, milestones, kill criteria. `savant-design.md` design critique.

Built with LLM assistance, as the track welcomes. No live funds touched. No fake transaction hashes, ever.
