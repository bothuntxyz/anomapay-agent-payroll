// Seeded demo: lead + 3 sub-agents, 6 micro-tasks, one shielded batch plan,
// selective-disclosure receipts, operator audit. Simulated settlement only.
import { createAgent, publicAgent, preflight, buildBatch, issueApprovedReceipts, verifyReceipt, verifyReceiptOnce, validateReceiptSchema, auditBatch, createPolicyAuthority, signPolicyApproval, verifyPolicyApproval, ReplayStore, AuditLog } from "./core.mjs";
import { SimulatedSettlement, RealSettlement } from "./settlement.mjs";

export function seed() {
  const lead = createAgent("lead", "payer");
  const subs = [createAgent("agent-1", "worker"), createAgent("agent-2", "worker"), createAgent("agent-3", "worker")];
  const tasks = [
    { agent: "agent-1", taskId: "task-research-brief", amount: "12000000" },   // 12 USDC (6dp)
    { agent: "agent-1", taskId: "task-source-check", amount: "8000000" },
    { agent: "agent-2", taskId: "task-code-review", amount: "15000000" },
    { agent: "agent-2", taskId: "task-test-run", amount: "6000000" },
    { agent: "agent-3", taskId: "task-report-draft", amount: "10000000" },
    { agent: "agent-3", taskId: "task-proofread", amount: "4000000" },
  ].map(t => ({ ...t, payAddress: subs.find(s => s.name === t.agent).payAddress }));
  const policy = {
    allowlist: new Set(subs.map(s => s.payAddress)),
    caps: { "agent-1": "25000000", "agent-2": "25000000", "agent-3": "25000000" },
  };
  return { lead, subs, tasks, policy };
}

export async function runDemo() {
  const { lead, subs, tasks, policy } = seed();
  const batch = buildBatch({ payer: lead, items: tasks });
  const pre = preflight(batch, policy);
  // Negative demos: stranger address + over-cap, both must block.
  const stranger = createAgent("stranger", "worker");
  const badBatch = buildBatch({ payer: lead, items: [...tasks, { agent: "stranger", taskId: "task-x", amount: "1000000", payAddress: stranger.payAddress }, { agent: "agent-1", taskId: "task-overcap", amount: "9000000", payAddress: subs[0].payAddress }] });
  const badPre = preflight(badBatch, policy);
  const authority = createPolicyAuthority();
  const log = new AuditLog();
  log.append("preflight", { batchId: batch.batchId, ok: pre.ok });
  const approval = signPolicyApproval(batch, policy, authority);
  log.append("policy-approval", { batchId: batch.batchId, nonce: approval.nonce });
  const settlement = await new SimulatedSettlement().settle(batch);
  log.append("settlement", { mode: settlement.mode, settlementRef: settlement.settlementRef });
  const receipts = issueApprovedReceipts(batch, lead, policy, approval, authority.publicKey, settlement.settlementRef);
  log.append("receipts-issued", { count: receipts.length });
  const audit = auditBatch(batch, receipts);
  const tampered = { ...receipts[2], amount: "99000000" };
  return {
    roster: [lead, ...subs].map(publicAgent),
    batch: { batchId: batch.batchId, manifestHash: batch.manifestHash, total: batch.total, asset: batch.asset, chain: batch.chain, items: batch.items },
    preflight: pre, blockedDemo: badPre, settlement, receipts, audit,
    tamperDemo: verifyReceipt(tampered),
    policyApproval: { ...approval, verified: verifyPolicyApproval(approval, batch, policy, authority.publicKey) },
    policyAuthority: { name: authority.name, publicKey: authority.publicKey },
    replayDemo: (() => { const store = new ReplayStore(); const first = verifyReceiptOnce(receipts[2], store, null, lead.receiptPublicKey); const second = verifyReceiptOnce(receipts[2], store, null, lead.receiptPublicKey); return { first, second }; })(),
    schemaDemo: validateReceiptSchema({ ...receipts[2], smuggled: "unsigned" }),
    auditLog: { entries: log.entries, verify: log.verify(), checkpoint: log.checkpoint(authority) },
    receiptPrivacy: receipts.map(r => ({ agent: r.agent, containsOtherAmounts: receipts.some(o => o !== r && JSON.stringify(r).includes(o.amount) && o.amount !== r.amount) })),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await runDemo();
  console.log("roster Pay Addresses:", r.roster.map(a => a.name + " " + a.payAddress.slice(0, 18) + "... (" + a.payAddress.length + " chars)"));
  console.log("preflight ok:", r.preflight.ok, "perAgent:", r.preflight.perAgent);
  console.log("blocked demo errors:", r.blockedDemo.errors);
  console.log(r.settlement.banner);
  console.log("audit ok:", r.audit.ok, "total:", r.audit.total, "root:", r.audit.merkleRoot?.slice(0, 16) + "...");
  console.log("tampered receipt verify:", r.tamperDemo);
  console.log("policy approval verified:", r.policyApproval.verified, "replay second:", r.replayDemo.second, "audit log:", r.auditLog.verify);
  console.log("real probe:", await new RealSettlement().probe());
}
