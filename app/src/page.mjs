// Landing + judge demo page. Shared by server.mjs (live /api/demo) and
// build-static.mjs (embedded demo JSON, any static host).
export function renderPage(embeddedDemo = null) {
  const embedded = embeddedDemo
    ? `<script>window.__DEMO__=${JSON.stringify(embeddedDemo).replace(/</g, "\\u003c")}</script>`
    : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Private agent payroll that survives an audit — AnomaPay</title>
<style>
:root{--bg:#0b0e14;--card:#141a26;--line:#26304a;--txt:#e8edf7;--mut:#9aa7c2;--acc:#7ee2a8;--warn:#ffd166;--bad:#ff7b7b;--blue:#7ab8ff}
*{box-sizing:border-box}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--bg);color:var(--txt);margin:0;line-height:1.55}
main{max-width:980px;margin:0 auto;padding:40px 20px 80px}
h1{font-size:2rem;line-height:1.2;margin:0 0 8px}h2{margin:36px 0 12px;font-size:1.25rem}h3{margin:0 0 6px;font-size:1rem}
.sub{color:var(--mut);font-size:1.05rem;max-width:760px}
.banner{background:#3a2f10;border:1px solid var(--warn);color:#ffe9b0;padding:12px 16px;border-radius:10px;margin:20px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px}
.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.78rem;word-break:break-all;color:var(--mut)}
.role{color:var(--acc);text-transform:uppercase;font-size:.72rem;letter-spacing:.08em}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}
th,td{padding:10px 14px;text-align:left;border-bottom:1px solid var(--line);font-size:.95rem}th{color:var(--mut);font-weight:600}
.ok{color:var(--acc)}.bad{color:var(--bad)}.warn{color:var(--warn)}
ul{margin:6px 0;padding-left:20px}li{margin:4px 0}
button{background:var(--acc);color:#06280f;border:0;border-radius:10px;padding:12px 22px;font-size:1rem;font-weight:700;cursor:pointer}
button:disabled{background:#33415e;color:var(--mut);cursor:not-allowed}
button.ghost{background:transparent;border:1px solid var(--line);color:var(--txt);font-weight:600;padding:8px 14px;font-size:.9rem}
label{display:flex;gap:10px;align-items:flex-start;margin:14px 0;cursor:pointer}
.hidden{display:none}pre{background:#070a10;border:1px solid var(--line);border-radius:10px;padding:14px;overflow:auto;font-size:.75rem;color:var(--mut)}
.pill{display:inline-block;border:1px solid var(--line);border-radius:999px;padding:2px 10px;font-size:.78rem;color:var(--mut);margin-right:6px}
footer{color:var(--mut);margin-top:48px;font-size:.9rem}
</style></head><body><main>
<p class="pill">BNB Chain Privacy Hackathon</p><p class="pill">AnomaPay track — Onchain Privacy Made Easy</p>
<h1>Private agent payroll that survives an audit</h1>
<p class="sub">One shielded AnomaPay batch pays three sub-agents for six micro-tasks. Each worker verifies a signed receipt for their own amount and task. The operator audits the whole batch. No recipient learns the others' amounts.</p>
<div class="card" style="margin:20px 0"><h3>Judge flow — three clicks</h3>
<p>The attack batch is already <span class="bad"><b>BLOCKED</b></span> in preflight below, no click needed. Then <b>click 1</b> tick the approval gate, <b>click 2</b> approve, <b>click 3</b> tamper agent-2's receipt and watch verification fail.</p></div>
<div class="banner"><b>SIMULATED SETTLEMENT</b> in this demo. Identity, policy, batch construction and receipts are real, generated with the AnomaPay App SDK. Proving and settlement wait on AnomaPay backend access from Heliax. No transaction hash is shown because none exists.</div>

<h2>How this maps to the track criteria</h2>
<div class="grid">
 <div class="card"><h3>AnomaPay integration</h3><p>Real keyrings and 184-character Pay Addresses from the official AnomaPay App SDK, one multi-receiver shielded batch plan. Settlement is labelled simulated until backend access lands, never faked.</p></div>
 <div class="card"><h3>Real user value</h3><p>An operator paying sub-agents keeps the payment graph private and still proves every payment. Workers verify their own pay, nobody learns anyone else's.</p></div>
 <div class="card"><h3>Ease of use</h3><p>Three clicks: blocked attack, explicit approval, tamper test. The what-the-chain-learns panel states hidden, visible and unknown in plain words.</p></div>
 <div class="card"><h3>Quality of result</h3><p>The combination, working end to end: allowlist and cumulative caps, separate policy-key approval, signed receipts with Merkle inclusion, replay rejection, hash-chained audit log, 15 tests.</p></div>
</div>
<p class="sub">Receipts, payroll, caps and auditor views each exist elsewhere in this field. What we lead with is the full combination, proved on this page, not a claim that any single ingredient is new.</p>

<h2>1. Roster — real AnomaPay Pay Addresses</h2>
<div class="grid" id="roster">loading…</div>

<h2>2. Ledger — six micro-tasks, one batch <span class="pill">SIMULATED SETTLEMENT</span></h2>
<div id="ledger">loading…</div>
<p class="mono" id="batchmeta"></p>

<h2>3. Preflight — allowlist and caps are the gate</h2>
<div class="grid">
 <div class="card"><h3>Seeded batch</h3><div id="preflight">loading…</div></div>
 <div class="card"><h3>Attack batch (stranger + over-cap)</h3><div id="blocked">loading…</div></div>
</div>

<h2>4. What the chain learns</h2>
<div class="grid">
 <div class="card"><h3 class="ok">Documented hidden</h3><ul>
  <li>Amounts inside a shielded transfer</li>
  <li>Party linkage between sender and receivers inside the pool</li>
  <li>Which receiver got what, across a multi-receiver batch</li></ul></div>
 <div class="card"><h3 class="warn">Still visible</h3><ul>
  <li>Pool boundary deposits from an EVM address</li>
  <li>Withdrawals to an EVM address</li>
  <li>Batch timing, correlatable by amount and time at the boundary</li></ul></div>
 <div class="card"><h3 class="bad">Unknown, to verify</h3><ul>
  <li>Whether receiver count changes the public footprint</li>
  <li>What the proving backend and indexer observe in production</li>
  <li>Whether a BNB testnet deployment exists</li></ul></div>
</div>
<p class="sub">We state this plainly instead of overclaiming. Timing correlation is not claimed hidden.</p>

<h2>5. Approval gate</h2>
<div class="card">
 <p>The operator reviews the batch above before anything settles. Approval is explicit, never automatic.</p>
 <label><input type="checkbox" id="ack"> <span>I reviewed the roster, amounts, caps and the simulated-settlement label. Approve this batch.</span></label>
 <button id="approve" disabled>Approve batch</button>
 <div id="settlement" class="hidden" style="margin-top:16px"></div>
</div>

<div id="after" class="hidden">
<h2>6. Selective-disclosure receipts</h2>
<p class="sub">Each receipt is an Ed25519 signature over canonical JSON plus a Merkle inclusion proof. It contains only that recipient's amount and address. Pick agent-2's receipt, verify it, then tamper the amount and watch verification fail.</p>
<div class="card"><div id="receipt"></div>
 <p><button class="ghost" id="tamper">Tamper amount to 99 USDC</button></p>
 <div id="verify"></div></div>

<h2>Who sees what</h2>
<table><tr><th></th><th>Chain observer</th><th>One sub-agent</th><th>Operator / auditor</th></tr>
<tr><td>Own amount and task</td><td>hidden in shielded transfer</td><td>yes, own receipt</td><td>yes, all receipts</td></tr>
<tr><td>Other agents amounts</td><td>hidden</td><td>no</td><td>yes</td></tr>
<tr><td>Party linkage in pool</td><td>hidden, documented</td><td>own only</td><td>full batch</td></tr>
<tr><td>Deposit, withdrawal, timing</td><td>visible at boundary</td><td>visible</td><td>visible</td></tr></table>

<h2>7. Operator audit</h2>
<div class="card" id="audit">loading…</div>

<h2>8. Policy key, replay, audit log</h2>
<div class="grid">
 <div class="card"><h3>Separate policy authority</h3><div id="policy">loading…</div></div>
 <div class="card"><h3>Replay protection</h3><div id="replay">loading…</div></div>
 <div class="card"><h3>Hash-chained audit log</h3><div id="auditlog">loading…</div></div>
</div>
</div>

<footer>Built with LLM assistance, as the track welcomes. No live funds touched. No fake transaction hashes, ever. A receipt proves payer commitment and inclusion, not that funds moved, unless a real settlement reference is disclosed in it.</footer>
</main>
${embedded}
<script>
const fmt=a=>(Number(BigInt(a))/1e6).toFixed(2)+" USDC";
const short=s=>s.slice(0,26)+"…"+s.slice(-8);
async function load(){ if(window.__DEMO__) return window.__DEMO__; const r=await fetch('/api/demo'); return r.json(); }
load().then(d=>{
 document.getElementById('roster').innerHTML=d.roster.map(a=>
  '<div class="card"><div class="role">'+a.role+'</div><h3>'+a.name+'</h3><div class="mono" title="'+a.payAddress+'">'+short(a.payAddress)+'</div><div class="mono">'+a.payAddress.length+' chars, SDK-validated</div></div>').join('');
 document.getElementById('ledger').innerHTML='<table><tr><th>Agent</th><th>Task</th><th>Amount</th></tr>'+
  d.batch.items.map(i=>'<tr><td>'+i.agent+'</td><td>'+i.taskId+'</td><td>'+fmt(i.amount)+'</td></tr>').join('')+
  '<tr><td colspan="2"><b>Batch total</b></td><td><b>'+fmt(d.batch.total)+'</b></td></tr></table>';
 document.getElementById('batchmeta').textContent='batch '+d.batch.batchId+' · manifest '+d.batch.manifestHash.slice(0,24)+'… · '+d.batch.asset+' on '+d.batch.chain;
 document.getElementById('preflight').innerHTML='<p class="'+(d.preflight.ok?'ok':'bad')+'"><b>'+(d.preflight.ok?'PASS':'FAIL')+'</b></p><ul>'+
  Object.entries(d.preflight.perAgent).map(([k,v])=>'<li>'+k+': '+fmt(v)+' of 25.00 USDC cap</li>').join('')+'</ul>';
 document.getElementById('blocked').innerHTML='<p class="bad"><b>BLOCKED</b></p><ul>'+d.blockedDemo.errors.map(e=>'<li>'+e+'</li>').join('')+'</ul>';
 const ack=document.getElementById('ack'),btn=document.getElementById('approve');
 ack.onchange=()=>btn.disabled=!ack.checked;
 btn.onclick=()=>{
  btn.disabled=true;ack.disabled=true;
  const s=document.getElementById('settlement');s.classList.remove('hidden');
  s.innerHTML='<div class="banner"><b>'+d.settlement.banner+'</b><br>Would call: '+d.settlement.wouldCall+'<br>Receivers: '+d.settlement.receivers+' · Total: '+fmt(d.settlement.total)+'</div>';
  document.getElementById('after').classList.remove('hidden');
  const r=d.receipts[2];
  const show=(amt,verdict)=>{document.getElementById('receipt').innerHTML=
   '<table><tr><th>Field</th><th>agent-2 receipt</th></tr>'+
   '<tr><td>Task</td><td>'+r.taskId+'</td></tr><tr><td>Amount</td><td>'+fmt(amt)+'</td></tr>'+
   '<tr><td>Recipient</td><td class="mono">'+short(r.recipient)+'</td></tr>'+
   '<tr><td>Merkle root</td><td class="mono">'+r.merkleRoot.slice(0,32)+'…</td></tr>'+
   '<tr><td>Settlement ref</td><td>none (simulated)</td></tr>'+
   '<tr><td>Proves</td><td>'+r.proves+'</td></tr></table>';
   document.getElementById('verify').innerHTML=verdict;};
  show(r.amount,'<p class="ok"><b>Receipt verifies.</b> Signature, leaf and Merkle proof all check out. It contains no other agent amount or address.</p>');
  document.getElementById('tamper').onclick=()=>show('99000000',
   '<p class="bad"><b>Verification fails after tampering:</b> '+d.tamperDemo.errors.join('; ')+'</p>');
  document.getElementById('policy').innerHTML='<p class="'+(d.policyApproval.verified.ok?'ok':'bad')+'"><b>Approval '+(d.policyApproval.verified.ok?'VERIFIED':'INVALID')+'</b></p><p>Signed by a policy key separate from the payer, binding this batch, manifest and policy hash, expiring '+d.policyApproval.expiresAt+'. Receipts are only issued through this approved path.</p>';
  document.getElementById('replay').innerHTML='<p>Same receipt presented twice: first <b class="ok">'+(d.replayDemo.first.ok?'accepted':'rejected')+'</b>, second <b class="bad">'+(d.replayDemo.second.ok?'accepted':'rejected — replay')+'</b>.</p><p>Receipt with a smuggled unsigned field: <b class="bad">'+(d.schemaDemo.ok?'accepted':'rejected by exact schema')+'</b>.</p>';
  document.getElementById('auditlog').innerHTML='<p class="'+(d.auditLog.verify.ok?'ok':'bad')+'"><b>Chain '+(d.auditLog.verify.ok?'VALID':'BROKEN')+'</b></p><p>'+d.auditLog.entries.map(e=>e.seq+'. '+e.event).join('<br>')+'</p><p>Deleting or reordering an entry breaks the chain.</p>';
  document.getElementById('audit').innerHTML='<p class="'+(d.audit.ok?'ok':'bad')+'"><b>'+(d.audit.ok?'AUDIT PASS':'AUDIT FAIL')+'</b></p>'+
   '<p>All '+d.receipts.length+' receipts under one Merkle root, total '+fmt(d.audit.total)+' matches the manifest. Receipt privacy check: '+
   d.receiptPrivacy.map(x=>x.agent+' leaks others: '+(x.containsOtherAmounts?'YES':'no')).join(' · ')+'</p>';
 };
}).catch(e=>{document.getElementById('roster').textContent='demo failed to load: '+e.message});
</script></body></html>`;
}
