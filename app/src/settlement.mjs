// SettlementAdapter: one interface, real and simulated adapters.
// Simulated mode NEVER produces a transaction hash and labels itself loudly.
// Real mode attempts SDK init and reports the exact failure; it does not
// move funds. Live settlement needs backend credentials (Heliax) and
// explicit user approval for any mainnet amount.
import * as sdk from "@anomaorg/anoma-app-sdk";

export class SimulatedSettlement {
  constructor() { this.mode = "simulated"; }
  async settle(batch) {
    return {
      mode: "simulated",
      banner: "SIMULATED SETTLEMENT — no funds moved, no transaction hash exists",
      wouldCall: "AnomaPay SDK shielded multi-receiver transfer (addReceiver per item) on " + batch.chain,
      batchId: batch.batchId, receivers: batch.receivers.length, total: batch.total, asset: batch.asset,
      settlementRef: null,
    };
  }
}

export class RealSettlement {
  constructor() { this.mode = "real"; }
  async probe() {
    // Read-only attempt: SDK initialisation against its configured backend.
    try {
      await sdk.initSdk();
      return { ok: true, detail: "initSdk succeeded; settlement still requires credentials, funded shielded balance, and user approval" };
    } catch (e) {
      return { ok: false, detail: "initSdk failed: " + (e?.message ?? String(e)) };
    }
  }
  async settle() {
    const p = await this.probe();
    if (!p.ok) return { mode: "real", ok: false, banner: "REAL SETTLEMENT UNAVAILABLE — backend access not granted", detail: p.detail, settlementRef: null };
    return { mode: "real", ok: false, banner: "REAL SETTLEMENT NOT EXECUTED — needs Heliax credentials, funded balance, explicit user approval", detail: p.detail, settlementRef: null };
  }
}
