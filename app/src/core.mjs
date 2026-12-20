// Core: roster (real AnomaPay keyrings), policy, batch, receipts.
// Receipts: Ed25519 over canonical JSON + Merkle inclusion. A receipt proves
// payer commitment and inclusion, not that funds moved, unless a real
// settlement reference is disclosed in it.
import { createHash, generateKeyPairSync, sign as edSign, verify as edVerify, randomBytes } from "node:crypto";
import * as sdk from "@anomaorg/anoma-app-sdk";

export const sha256hex = (s) => createHash("sha256").update(s).digest("hex");

// Deterministic canonical JSON: sorted keys, no whitespace. Strict: values
// JSON cannot represent exactly are rejected instead of silently coerced,
// so two different in-memory objects can never canonicalize to one string.
export function canonical(v, seen = new Set()) {
  if (v === null) return "null";
  const t = typeof v;
  if (t === "string") { if (/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(v)) throw new TypeError("canonical: lone surrogate"); return JSON.stringify(v); }
  if (t === "boolean") return JSON.stringify(v);
  if (t === "number") {
    if (!Number.isFinite(v) || Object.is(v, -0)) throw new TypeError("canonical: non-finite or -0 number");
    return JSON.stringify(v);
  }
  if (Array.isArray(v)) {
    if (seen.has(v)) throw new TypeError("canonical: cycle");
    seen.add(v);
    for (let i = 0; i < v.length; i++) if (!(i in v)) throw new TypeError("canonical: sparse array");
    const out = "[" + v.map(x => canonical(x, seen)).join(",") + "]";
    seen.delete(v);
    return out;
  }
  if (t === "object") {
    const proto = Object.getPrototypeOf(v);
    if (proto !== Object.prototype && proto !== null) throw new TypeError("canonical: non-plain object");
    if (Object.getOwnPropertySymbols(v).length) throw new TypeError("canonical: symbol key");
    if (seen.has(v)) throw new TypeError("canonical: cycle");
    seen.add(v);
    const parts = Object.keys(v).sort().map(k => {
      const d = Object.getOwnPropertyDescriptor(v, k);
      if (!d || !("value" in d) || !d.enumerable) throw new TypeError("canonical: accessor or non-enumerable property");
      return JSON.stringify(k) + ":" + canonical(d.value, seen);
    });
    seen.delete(v);
    return "{" + parts.join(",") + "}";
  }
  throw new TypeError("canonical: unsupported type " + t);
}

export function createAgent(name, role) {
  const keyring = sdk.createUserKeyring();
  const payAddress = sdk.encodePayAddress(sdk.extractUserPublicKeys(keyring));
  if (!sdk.isValidPayAddress(payAddress)) throw new Error("invalid Pay Address for " + name);
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  return {
    name, role, payAddress,
    receiptPublicKey: publicKey.export({ type: "spki", format: "pem" }),
    _keyring: keyring, _receiptPrivateKey: privateKey,
  };
}

export function publicAgent(a) {
  return { name: a.name, role: a.role, payAddress: a.payAddress, receiptPublicKey: a.receiptPublicKey };
}

// Policy: allowlist of Pay Addresses + per-agent cap (smallest asset units, BigInt-safe strings).
export function preflight(batch, policy) {
  const errors = [];
  const perAgent = new Map();
  for (const item of batch.items) {
    if (!policy.allowlist.has(item.payAddress)) errors.push(`not allowlisted: ${item.agent} (${item.taskId})`);
    if (!/^[1-9][0-9]{0,30}$/.test(item.amount) || BigInt(item.amount) <= 0n) errors.push(`bad amount: ${item.taskId}`);
    perAgent.set(item.agent, (perAgent.get(item.agent) ?? 0n) + (/^[1-9][0-9]{0,30}$/.test(item.amount) ? BigInt(item.amount) : 0n));
  }
  for (const [agent, total] of perAgent) {
    const cap = policy.caps[agent];
    if (cap === undefined) errors.push(`no cap configured: ${agent}`);
    else if (total > BigInt(cap)) errors.push(`over cap: ${agent} total ${total} > cap ${cap}`);
  }
  if (!batch.items.length) errors.push("empty batch");
  return { ok: errors.length === 0, errors, perAgent: Object.fromEntries([...perAgent].map(([k, v]) => [k, v.toString()])) };
}

// Batch builder: groups ledger items into one multi-receiver shielded transfer plan.
// Mirrors SDK shape (repeated addReceiver); does not call settlement.
export function buildBatch({ payer, items, asset = "USDC", chain = "BNB Smart Chain" }) {
  const batchId = "batch_" + randomBytes(8).toString("hex");
  const manifest = { batchId, payer: payer.payAddress, asset, chain, items: items.map(i => ({ agent: i.agent, payAddress: i.payAddress, amount: i.amount, taskId: i.taskId })) };
  const manifestHash = sha256hex(canonical(manifest));
  const receivers = items.map(i => ({ payAddress: i.payAddress, amount: i.amount }));
  return { ...manifest, manifestHash, receivers, total: items.reduce((s, i) => s + (/^[1-9][0-9]{0,30}$/.test(i.amount) ? BigInt(i.amount) : 0n), 0n).toString(), createdAt: new Date().toISOString() };
}

// Merkle tree over receipt leaf hashes; proof reveals sibling hashes only, never other amounts.
export function merkleRoot(leaves) {
  if (!leaves.length) return sha256hex("");
  let level = leaves.slice();
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(sha256hex("node:" + level[i] + (level[i + 1] ?? level[i])));
    level = next;
  }
  return level[0];
}
export function merkleProof(leaves, index) {
  const proof = []; let level = leaves.slice(); let idx = index;
  while (level.length > 1) {
    const sib = idx % 2 === 0 ? (level[idx + 1] ?? level[idx]) : level[idx - 1];
    proof.push({ hash: sib, side: idx % 2 === 0 ? "right" : "left" });
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(sha256hex("node:" + level[i] + (level[i + 1] ?? level[i])));
    level = next; idx = Math.floor(idx / 2);
  }
  return proof;
}
export function verifyMerkle(leaf, proof, root) {
  let cur = leaf;
  for (const p of proof) cur = p.side === "right" ? sha256hex("node:" + cur + p.hash) : sha256hex("node:" + p.hash + cur);
  return cur === root;
}

// One signed receipt per item. Contains ONLY that recipient's amount/address.
export function issueReceipts(batch, payer, settlementRef = null) {
  const bodies = batch.items.map(item => ({
    version: 1, batchId: batch.batchId, manifestHash: batch.manifestHash,
    payer: payer.payAddress, recipient: item.payAddress, agent: item.agent,
    amount: item.amount, asset: batch.asset, taskId: item.taskId,
    timestamp: batch.createdAt, nonce: randomBytes(8).toString("hex"),
    settlementRef, // null in simulated mode; never a fake hash
    proves: settlementRef ? "payer commitment, inclusion, and disclosed settlement reference" : "payer commitment and inclusion only, not that funds moved",
  }));
  const leaves = bodies.map(b => sha256hex("leaf:receipt:v1:" + canonical(b)));
  const root = merkleRoot(leaves);
  return bodies.map((body, i) => {
    const signed = { ...body, merkleRoot: root };
    const signature = edSign(null, Buffer.from(canonical(signed)), payer._receiptPrivateKey).toString("base64");
    return { ...signed, leaf: leaves[i], proof: merkleProof(leaves, i), signature, signerPublicKey: payer.receiptPublicKey };
  });
}

// Exact receipt schema, checked before any cryptography. Extra, missing or
// mistyped fields are rejected, so a receipt cannot smuggle unsigned data
// past a verifier that only checks the signature.
const RECEIPT_KEYS = ["version","batchId","manifestHash","payer","recipient","agent","amount","asset","taskId","timestamp","nonce","settlementRef","proves","merkleRoot","leaf","proof","signature","signerPublicKey"];
const HEX64 = /^[0-9a-f]{64}$/;
export function validateReceiptSchema(r) {
  const errors = [];
  if (!r || typeof r !== "object" || Array.isArray(r)) return { ok: false, errors: ["receipt is not an object"] };
  const keys = Object.keys(r).sort(), want = [...RECEIPT_KEYS].sort();
  if (JSON.stringify(keys) !== JSON.stringify(want)) errors.push("receipt fields must be exactly: " + want.join(","));
  if (r.version !== 1) errors.push("version must be 1");
  if (typeof r.batchId !== "string" || !/^batch_[0-9a-f]{16}$/.test(r.batchId)) errors.push("bad batchId");
  for (const f of ["manifestHash","merkleRoot","leaf"]) if (typeof r[f] !== "string" || !HEX64.test(r[f])) errors.push("bad " + f);
  for (const f of ["payer","recipient"]) {
    if (typeof r[f] !== "string" || !sdk.isValidPayAddress(r[f])) errors.push("bad Pay Address: " + f);
  }
  if (typeof r.agent !== "string" || !/^[A-Za-z0-9_-]{1,64}$/.test(r.agent)) errors.push("bad agent");
  if (typeof r.taskId !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(r.taskId)) errors.push("bad taskId");
  if (typeof r.amount !== "string" || !/^[1-9][0-9]{0,30}$/.test(r.amount)) errors.push("bad amount");
  if (typeof r.asset !== "string" || !/^[A-Z]{2,10}$/.test(r.asset)) errors.push("bad asset");
  if (typeof r.timestamp !== "string" || Number.isNaN(Date.parse(r.timestamp)) || new Date(r.timestamp).toISOString() !== r.timestamp) errors.push("bad timestamp");
  if (typeof r.nonce !== "string" || !/^[0-9a-f]{16}$/.test(r.nonce)) errors.push("bad nonce");
  if (!(r.settlementRef === null || (typeof r.settlementRef === "string" && r.settlementRef.length >= 1 && r.settlementRef.length <= 200))) errors.push("bad settlementRef");
  if (typeof r.proves !== "string" || !r.proves.length || r.proves.length > 200) errors.push("bad proves");
  if (!Array.isArray(r.proof) || r.proof.length > 32) errors.push("bad proof");
  else for (const p of r.proof) {
    if (!p || typeof p !== "object" || JSON.stringify(Object.keys(p).sort()) !== '["hash","side"]' || typeof p.hash !== "string" || !HEX64.test(p.hash) || !["left","right"].includes(p.side)) { errors.push("bad proof step"); break; }
  }
  if (typeof r.signature !== "string" || Buffer.from(r.signature, "base64").length !== 64 || Buffer.from(r.signature, "base64").toString("base64") !== r.signature) errors.push("bad signature encoding");
  if (typeof r.signerPublicKey !== "string" || !r.signerPublicKey.includes("BEGIN PUBLIC KEY")) errors.push("bad signerPublicKey");
  return { ok: errors.length === 0, errors };
}

export function verifyReceipt(receipt, expectedRoot = null, pinnedSignerKey = null) {
  const schema = validateReceiptSchema(receipt);
  if (!schema.ok) return { ok: false, errors: schema.errors };
  if (pinnedSignerKey && receipt.signerPublicKey !== pinnedSignerKey) return { ok: false, errors: ["signer key not pinned payer key"] };
  const { leaf, proof, signature, signerPublicKey, ...signed } = receipt;
  const errors = [];
  if (sha256hex("leaf:receipt:v1:" + canonical(stripRoot(signed))) !== leaf) errors.push("leaf mismatch: receipt body tampered");
  if (!verifyMerkle(leaf, proof, signed.merkleRoot)) errors.push("merkle proof invalid");
  if (expectedRoot && expectedRoot !== signed.merkleRoot) errors.push("merkle root mismatch");
  let sigOk = false;
  try { sigOk = edVerify(null, Buffer.from(canonical(signed)), signerPublicKey, Buffer.from(signature, "base64")); } catch { sigOk = false; }
  if (!sigOk) errors.push("payer signature invalid");
  return { ok: errors.length === 0, errors };
}
function stripRoot(signed) { const { merkleRoot, ...body } = signed; return body; }

// Operator audit: all receipts present, same root, totals match batch.
export function auditBatch(batch, receipts) {
  const errors = [];
  if (receipts.length !== batch.items.length) errors.push(`receipt count ${receipts.length} != items ${batch.items.length}`);
  const roots = new Set(receipts.map(r => r.merkleRoot));
  if (roots.size !== 1) errors.push("receipts do not share one merkle root");
  for (const r of receipts) { const v = verifyReceipt(r); if (!v.ok) errors.push(`${r.taskId}: ${v.errors.join("; ")}`); }
  const seen = new Set();
  for (const r of receipts) {
    const key = r.recipient + "|" + r.taskId;
    if (seen.has(key)) errors.push("duplicate receipt: " + r.taskId);
    seen.add(key);
    const item = batch.items.find(i => i.taskId === r.taskId);
    if (!item || item.payAddress !== r.recipient || item.amount !== r.amount) errors.push("receipt does not match manifest: " + r.taskId);
    if (r.batchId !== batch.batchId || r.manifestHash !== batch.manifestHash) errors.push("receipt batch binding mismatch: " + r.taskId);
  }
  const total = receipts.reduce((s, r) => s + BigInt(r.amount), 0n).toString();
  if (total !== batch.total) errors.push(`audit total ${total} != batch total ${batch.total}`);
  return { ok: errors.length === 0, errors, total, merkleRoot: [...roots][0] ?? null };
}

// Separate policy authority: approval is signed by a key that is NOT the
// payer receipt key, so a compromised payer process cannot self-approve a
// batch the policy never saw. Approval binds batch, manifest and policy.
export function createPolicyAuthority(name = "policy") {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  return { name, publicKey: publicKey.export({ type: "spki", format: "pem" }), _privateKey: privateKey };
}
export function policyHash(policy) {
  return sha256hex(canonical({ allowlist: [...policy.allowlist].sort(), caps: policy.caps }));
}
export function signPolicyApproval(batch, policy, authority, { ttlSeconds = 900, now = new Date() } = {}) {
  const pre = preflight(batch, policy);
  if (!pre.ok) throw new Error("policy approval refused, preflight failed: " + pre.errors.join("; "));
  const body = {
    domain: "anomapay:policy-approval:v1", version: 1, chain: batch.chain, payer: batch.payer, batchId: batch.batchId, manifestHash: batch.manifestHash,
    policyHash: policyHash(policy), total: batch.total, items: batch.items.length,
    issuedAt: now.toISOString(), expiresAt: new Date(now.getTime() + ttlSeconds * 1000).toISOString(),
    nonce: randomBytes(8).toString("hex"),
  };
  const signature = edSign(null, Buffer.from(canonical(body)), authority._privateKey).toString("base64");
  return { ...body, signature, authorityPublicKey: authority.publicKey };
}
export function verifyPolicyApproval(approval, batch, policy, pinnedAuthorityKey = null, now = new Date()) {
  const errors = [];
  if (!approval || typeof approval !== "object") return { ok: false, errors: ["missing policy approval"] };
  const { signature, authorityPublicKey, ...body } = approval;
  if (pinnedAuthorityKey && authorityPublicKey !== pinnedAuthorityKey) errors.push("approval not signed by pinned policy authority");
  if (body.domain !== "anomapay:policy-approval:v1" || body.version !== 1) errors.push("approval domain/version mismatch");
  if (body.chain !== batch.chain || body.payer !== batch.payer) errors.push("approval chain/payer mismatch");
  if (body.batchId !== batch.batchId) errors.push("approval batch mismatch");
  if (body.manifestHash !== batch.manifestHash) errors.push("approval manifest mismatch");
  if (body.policyHash !== policyHash(policy)) errors.push("approval policy mismatch");
  if (body.total !== batch.total || body.items !== batch.items.length) errors.push("approval total/items mismatch");
  if (!(Date.parse(body.issuedAt) <= now.getTime() && now.getTime() < Date.parse(body.expiresAt))) errors.push("approval expired or not yet valid");
  if (!(Date.parse(body.expiresAt) - Date.parse(body.issuedAt) > 0 && Date.parse(body.expiresAt) - Date.parse(body.issuedAt) <= 3600_000)) errors.push("approval lifetime out of bounds");
  let sigOk = false;
  try { sigOk = edVerify(null, Buffer.from(canonical(body)), authorityPublicKey, Buffer.from(signature ?? "", "base64")); } catch { sigOk = false; }
  if (!sigOk) errors.push("policy approval signature invalid");
  return { ok: errors.length === 0, errors };
}
// Receipt issuance enforced through the approved path: no valid, unexpired
// policy approval for this exact batch and policy, no receipts.
export function issueApprovedReceipts(batch, payer, policy, approval, pinnedAuthorityKey, settlementRef = null) {
  if (pinnedAuthorityKey === payer.receiptPublicKey) throw new Error("receipt issuance refused: policy authority key must differ from payer key");
  const v = verifyPolicyApproval(approval, batch, policy, pinnedAuthorityKey);
  if (!v.ok) throw new Error("receipt issuance refused: " + v.errors.join("; "));
  return issueReceipts(batch, payer, settlementRef);
}

// Replay store: a receipt (or approval nonce) verifies once. The same
// receipt presented again is rejected even though its signature is valid.
// In-memory reference implementation; persist `seen` for production.
export class ReplayStore {
  constructor() { this.seen = new Set(); }
  receiptKey(r) { return sha256hex(canonical(["receipt:v1", r.payer, r.batchId, r.recipient, r.taskId, r.nonce, r.leaf])); }
  checkAndRecordReceipt(r) {
    const k = this.receiptKey(r);
    if (this.seen.has(k)) return { ok: false, errors: ["replay: receipt already presented"] };
    this.seen.add(k);
    return { ok: true, errors: [] };
  }
  checkAndRecordApproval(a) {
    const k = sha256hex(canonical(["approval:v1", a.payer ?? null, a.batchId, a.nonce]));
    if (this.seen.has(k)) return { ok: false, errors: ["replay: policy approval already used"] };
    this.seen.add(k);
    return { ok: true, errors: [] };
  }
}
export function verifyReceiptOnce(receipt, store, expectedRoot = null, pinnedSignerKey = null) {
  const v = verifyReceipt(receipt, expectedRoot, pinnedSignerKey);
  if (!v.ok) return v;
  return store.checkAndRecordReceipt(receipt);
}

// Hash-chained audit log: each entry binds the previous entry hash, so
// deleting or reordering operator actions breaks the chain visibly.
export class AuditLog {
  constructor() { this.entries = []; }
  append(event, detail = {}) {
    const prevHash = this.entries.length ? this.entries[this.entries.length - 1].hash : sha256hex("genesis");
    const body = { seq: this.entries.length, at: new Date().toISOString(), event, detail, prevHash };
    const entry = { ...body, hash: sha256hex(canonical(body)) };
    this.entries.push(entry);
    return entry;
  }
  checkpoint(authority) {
    const head = this.entries.length ? this.entries[this.entries.length - 1].hash : sha256hex("genesis");
    const body = { domain: "anomapay:audit-checkpoint:v1", entries: this.entries.length, head };
    return { ...body, signature: edSign(null, Buffer.from(canonical(body)), authority._privateKey).toString("base64"), authorityPublicKey: authority.publicKey };
  }
  verifyCheckpoint(cp, pinnedAuthorityKey = null) {
    if (!cp || (pinnedAuthorityKey && cp.authorityPublicKey !== pinnedAuthorityKey)) return { ok: false, errors: ["checkpoint authority not pinned"] };
    const { signature, authorityPublicKey, ...body } = cp;
    const head = this.entries.length ? this.entries[this.entries.length - 1].hash : sha256hex("genesis");
    if (body.domain !== "anomapay:audit-checkpoint:v1" || body.entries !== this.entries.length || body.head !== head) return { ok: false, errors: ["checkpoint head/length mismatch, log truncated or rewritten"] };
    let ok = false;
    try { ok = edVerify(null, Buffer.from(canonical(body)), authorityPublicKey, Buffer.from(signature ?? "", "base64")); } catch { ok = false; }
    return { ok, errors: ok ? [] : ["checkpoint signature invalid"] };
  }
  verify() {
    let prevHash = sha256hex("genesis");
    for (const [i, e] of this.entries.entries()) {
      const { hash, ...body } = e;
      if (e.seq !== i || e.prevHash !== prevHash || sha256hex(canonical(body)) !== hash) return { ok: false, errors: ["audit chain broken at seq " + i] };
      prevHash = hash;
    }
    return { ok: true, errors: [], entries: this.entries.length };
  }
}
