import { test } from "node:test";
import assert from "node:assert/strict";
import { seed, runDemo } from "../src/demo.mjs";
import { preflight, buildBatch, issueReceipts, verifyReceipt, auditBatch, canonical } from "../src/core.mjs";
import { SimulatedSettlement } from "../src/settlement.mjs";

test("roster: four distinct valid Pay Addresses", async () => {
  const r = await runDemo();
  assert.equal(new Set(r.roster.map(a => a.payAddress)).size, 4);
  for (const a of r.roster) assert.equal(a.payAddress.length, 184);
});

test("preflight passes seeded batch, blocks stranger and over-cap", async () => {
  const r = await runDemo();
  assert.equal(r.preflight.ok, true);
  assert.equal(r.blockedDemo.ok, false);
  assert.ok(r.blockedDemo.errors.some(e => e.includes("not allowlisted")));
  assert.ok(r.blockedDemo.errors.some(e => e.includes("over cap")));
});

test("receipts verify, tamper fails, no other amounts leak", async () => {
  const r = await runDemo();
  for (const rec of r.receipts) assert.equal(verifyReceipt(rec).ok, true);
  assert.equal(r.tamperDemo.ok, false);
  for (const p of r.receiptPrivacy) assert.equal(p.containsOtherAmounts, false);
  for (const rec of r.receipts) {
    const others = r.receipts.filter(o => o.agent !== rec.agent);
    for (const o of others) assert.ok(!JSON.stringify(rec).includes(o.payAddress ?? o.recipient), "other recipient leaked");
  }
});

test("operator audit matches batch total, simulated settlement has no hash", async () => {
  const r = await runDemo();
  assert.equal(r.audit.ok, true);
  assert.equal(r.settlement.settlementRef, null);
  assert.ok(!/0x[0-9a-fA-F]{64}/.test(JSON.stringify(r.settlement)));
  assert.ok(r.settlement.banner.includes("SIMULATED"));
});

test("canonical JSON is key-order independent", () => {
  assert.equal(canonical({ b: 1, a: { d: 2, c: 3 } }), canonical({ a: { c: 3, d: 2 }, b: 1 }));
});

test("cap boundary: exactly at cap passes, one unit over fails", () => {
  const { lead, subs, policy } = seed();
  const at = buildBatch({ payer: lead, items: [{ agent: "agent-1", taskId: "t", amount: "25000000", payAddress: subs[0].payAddress }] });
  assert.equal(preflight(at, policy).ok, true);
  const over = buildBatch({ payer: lead, items: [{ agent: "agent-1", taskId: "t", amount: "25000001", payAddress: subs[0].payAddress }] });
  assert.equal(preflight(over, policy).ok, false);
});

test("pinned signer: stranger-signed receipt rejected", async () => {
  const r = await runDemo();
  const { createAgent } = await import("../src/core.mjs");
  const stranger = createAgent("mallory", "worker");
  assert.equal(verifyReceipt(r.receipts[0], null, stranger.receiptPublicKey).ok, false);
  assert.equal(verifyReceipt(r.receipts[0], null, r.receipts[0].signerPublicKey).ok, true);
});

test("amount encoding strict: hex, spaces, leading zero blocked", () => {
  const { lead, subs, policy } = seed();
  for (const amount of ["0x10", " 10", "+10", "010", "0", "1e3"]) {
    const b = buildBatch({ payer: lead, items: [{ agent: "agent-1", taskId: "t", amount, payAddress: subs[0].payAddress }] });
    assert.equal(preflight(b, policy).ok, false, amount);
  }
});

import { validateReceiptSchema, createPolicyAuthority, signPolicyApproval, verifyPolicyApproval, issueApprovedReceipts, ReplayStore, verifyReceiptOnce, AuditLog } from "../src/core.mjs";

test("canonical strict: undefined, BigInt, NaN, function, sparse rejected", () => {
  for (const v of [{ a: undefined }, { a: 1n }, { a: NaN }, { a: Infinity }, { a: () => 1 }, [,,], new Date()]) {
    assert.throws(() => canonical(v), TypeError);
  }
  assert.equal(canonical({ a: [1, "x", null, true] }), '{"a":[1,"x",null,true]}');
});

test("receipt schema exact: extra, missing, mistyped fields rejected before crypto", async () => {
  const r = await runDemo();
  const rec = r.receipts[0];
  assert.equal(validateReceiptSchema(rec).ok, true);
  assert.equal(validateReceiptSchema({ ...rec, smuggled: 1 }).ok, false);
  const { nonce, ...missing } = rec;
  assert.equal(validateReceiptSchema(missing).ok, false);
  assert.equal(validateReceiptSchema({ ...rec, amount: 12000000 }).ok, false);
  assert.equal(validateReceiptSchema({ ...rec, proof: Array(33).fill(rec.proof[0]) }).ok, false);
  assert.equal(validateReceiptSchema({ ...rec, recipient: "not-a-pay-address" }).ok, false);
  assert.equal(verifyReceipt({ ...rec, extra: "x" }).ok, false);
});

test("separate policy key: approval binds batch+policy, wrong key/manifest/expired refused", () => {
  const { lead, subs, tasks, policy } = seed();
  const batch = buildBatch({ payer: lead, items: tasks });
  const authority = createPolicyAuthority();
  const approval = signPolicyApproval(batch, policy, authority);
  assert.equal(verifyPolicyApproval(approval, batch, policy, authority.publicKey).ok, true);
  assert.notEqual(authority.publicKey, lead.receiptPublicKey);
  const other = createPolicyAuthority();
  assert.equal(verifyPolicyApproval(approval, batch, policy, other.publicKey).ok, false);
  const otherBatch = buildBatch({ payer: lead, items: tasks });
  assert.equal(verifyPolicyApproval(approval, otherBatch, policy, authority.publicKey).ok, false);
  const changedPolicy = { allowlist: policy.allowlist, caps: { ...policy.caps, "agent-1": "999" } };
  assert.equal(verifyPolicyApproval(approval, batch, changedPolicy, authority.publicKey).ok, false);
  assert.equal(verifyPolicyApproval(approval, batch, policy, authority.publicKey, new Date(Date.now() + 901_000)).ok, false);
  assert.throws(() => issueApprovedReceipts(batch, lead, policy, approval, other.publicKey), /refused/);
  assert.equal(issueApprovedReceipts(batch, lead, policy, approval, authority.publicKey).length, 6);
  const badBatch = buildBatch({ payer: lead, items: [{ agent: "agent-1", taskId: "t", amount: "99000000", payAddress: subs[0].payAddress }] });
  assert.throws(() => signPolicyApproval(badBatch, policy, authority), /preflight failed/);
});

test("replay: receipt and approval verify once, second presentation rejected", async () => {
  const r = await runDemo();
  assert.equal(r.replayDemo.first.ok, true);
  assert.equal(r.replayDemo.second.ok, false);
  const store = new ReplayStore();
  assert.equal(verifyReceiptOnce(r.receipts[0], store).ok, true);
  assert.equal(verifyReceiptOnce(r.receipts[0], store).ok, false);
  assert.equal(verifyReceiptOnce(r.receipts[1], store).ok, true);
  assert.equal(store.checkAndRecordApproval(r.policyApproval).ok, true);
  assert.equal(store.checkAndRecordApproval(r.policyApproval).ok, false);
});

test("hash-chained audit log: deletion and reorder break the chain", async () => {
  const r = await runDemo();
  assert.equal(r.auditLog.verify.ok, true);
  const log = new AuditLog();
  log.append("a"); log.append("b"); log.append("c");
  assert.equal(log.verify().ok, true);
  log.entries.splice(1, 1);
  assert.equal(log.verify().ok, false);
  const log2 = new AuditLog();
  log2.append("a"); log2.append("b");
  [log2.entries[0], log2.entries[1]] = [log2.entries[1], log2.entries[0]];
  assert.equal(log2.verify().ok, false);
});

test("canonical rejects accessor, cycle, symbol key, -0, lone surrogate", () => {
  assert.throws(() => canonical({ get a() { return 1; } }), TypeError);
  const cyc = {}; cyc.self = cyc;
  assert.throws(() => canonical(cyc), TypeError);
  assert.throws(() => canonical({ [Symbol("s")]: 1 }), TypeError);
  assert.throws(() => canonical({ a: -0 }), TypeError);
  assert.throws(() => canonical({ a: "\uD800" }), TypeError);
});

test("payer key cannot act as policy authority; checkpoint catches truncation", async () => {
  const { lead, tasks, policy } = seed();
  const batch = buildBatch({ payer: lead, items: tasks });
  const authority = createPolicyAuthority();
  const approval = signPolicyApproval(batch, policy, authority);
  assert.throws(() => issueApprovedReceipts(batch, lead, policy, approval, lead.receiptPublicKey), /must differ/);
  const r = await runDemo();
  const log = new AuditLog();
  log.append("a"); log.append("b");
  const cp = log.checkpoint(authority);
  assert.equal(log.verifyCheckpoint(cp, authority.publicKey).ok, true);
  log.entries.pop();
  assert.equal(log.verify().ok, true, "unkeyed chain alone cannot see tail truncation");
  assert.equal(log.verifyCheckpoint(cp, authority.publicKey).ok, false);
  assert.equal(r.auditLog.checkpoint.entries, 4);
});
