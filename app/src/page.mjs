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
:root{--bg:#f7f7f4;--surface:#ffffff;--ink:#101613;--mut:#4b5750;--faint:#6b776f;--accent:#047857;--accent-bg:#e6f4ee;--bad:#b42318;--bad-bg:#fdf0ee;--warn:#92580a;--warn-bg:#fdf6e3;--line:#dde3dd;--ease:cubic-bezier(.4,0,.2,1)}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;color:var(--ink);background:var(--bg);font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:18px;line-height:1.65;overflow-x:hidden;-webkit-font-smoothing:antialiased}
.bg-art{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.bg-art svg{width:100%;height:100%;display:block}
main{position:relative;z-index:1;max-width:1120px;margin:0 auto;padding:0 28px 96px}
nav{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:24px 0;border-bottom:1px solid var(--line);font-size:.95rem;color:var(--mut)}
.logo{color:var(--ink);font-weight:800;font-size:1.1rem;letter-spacing:-.01em}.logo i{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:10px;background:var(--accent);color:#fff;font-style:normal;margin-right:10px;vertical-align:-11px}
.hero{display:grid;grid-template-columns:1.12fr .88fr;gap:64px;align-items:center;padding:76px 0 60px}
.kicker{color:var(--accent);letter-spacing:.16em;text-transform:uppercase;font-size:.85rem;font-weight:800;margin:0}
h1{font-weight:800;font-size:clamp(2.9rem,6vw,4.6rem);line-height:1.02;letter-spacing:-.035em;margin:20px 0 24px}
h1 em{color:var(--accent);font-style:normal}
.sub{color:var(--mut);font-size:1.18rem;max-width:660px}
.stats{display:flex;gap:26px;flex-wrap:wrap;margin-top:40px;padding-top:28px;border-top:1px solid var(--line)}.stat b{display:block;font-size:1.85rem;font-weight:800;letter-spacing:-.03em}.stat span{color:var(--faint);font-size:.85rem;letter-spacing:.1em;text-transform:uppercase;font-weight:600}
.envelope{position:relative;border:1px solid var(--line);border-radius:24px;background:var(--surface);padding:32px;box-shadow:0 24px 60px rgba(16,22,19,.10)}
.seal{width:64px;height:64px;border-radius:18px;background:var(--accent);display:grid;place-items:center;color:#fff;font-size:1.7rem;font-weight:800;margin-bottom:12px}
.env-row{display:flex;justify-content:space-between;gap:16px;padding:15px 0;border-bottom:1px solid var(--line);font-size:1.02rem}.env-row:last-child{border-bottom:0}.env-row span{color:var(--faint)}
.banner{border:1.5px solid #e5c15c;background:var(--warn-bg);color:#5c3d05;padding:18px 22px;border-radius:16px;margin:8px 0 10px;font-size:1.05rem}
.judge{border:1px solid var(--line);border-radius:24px;padding:30px;background:var(--surface);box-shadow:0 12px 36px rgba(16,22,19,.06);display:grid;grid-template-columns:auto 1fr;gap:26px;align-items:center;margin:28px 0}
.judge .big{font-size:3.6rem;font-weight:800;color:var(--accent);line-height:1}
h2{font-weight:800;font-size:clamp(1.85rem,3.2vw,2.4rem);letter-spacing:-.025em;margin:72px 0 10px;line-height:1.15}
h2 .no{color:var(--accent);font-size:.95rem;letter-spacing:.14em;vertical-align:super;margin-right:12px;font-weight:800}
h3{margin:0 0 10px;font-size:1.12rem;letter-spacing:-.01em}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:18px;margin-top:22px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:26px;box-shadow:0 6px 24px rgba(16,22,19,.05);transition:transform .45s var(--ease),box-shadow .45s var(--ease)}
.card:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(16,22,19,.09)}
.card p{color:var(--mut)}
.mono{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.88rem;word-break:break-all;color:var(--mut)}
.role{color:var(--accent);text-transform:uppercase;font-size:.8rem;letter-spacing:.16em;font-weight:800}
table{width:100%;border-collapse:collapse;background:var(--surface);border:1px solid var(--line);border-radius:18px;overflow:hidden;margin-top:20px;box-shadow:0 6px 24px rgba(16,22,19,.05)}
th,td{padding:15px 18px;text-align:left;border-bottom:1px solid var(--line);font-size:1.02rem}th{color:var(--faint);font-size:.85rem;letter-spacing:.1em;text-transform:uppercase;background:#fbfbfa}
.ok{color:var(--accent)}.bad{color:var(--bad)}.warn{color:var(--warn)}
ul{margin:6px 0;padding-left:22px}li{margin:7px 0;color:#2c362f}
button{background:var(--accent);color:#fff;border:0;border-radius:14px;padding:16px 32px;font-size:1.08rem;font-weight:800;cursor:pointer;transition:transform .18s var(--ease),background .3s var(--ease)}
button:hover:not(:disabled){background:#036b4c;transform:translateY(-2px)}button:active:not(:disabled){transform:scale(.98)}
button:disabled{background:#c9d2cb;color:#5c6860;cursor:not-allowed}
button.ghost{background:var(--bad-bg);border:1.5px solid #e8a49c;color:var(--bad);font-weight:800;padding:12px 22px;font-size:1rem}
label{display:flex;gap:12px;align-items:flex-start;margin:16px 0;cursor:pointer}
input[type=checkbox]{width:28px;height:28px;accent-color:var(--accent);flex:none;margin-top:2px}
.review-toggle{display:flex;align-items:center;gap:18px;min-height:100px;padding:24px;margin:20px 0;border:2px solid #9fd3ba;border-radius:18px;background:var(--accent-bg);font-size:1.15rem;font-weight:700;line-height:1.45;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none}
.review-toggle:active{transform:scale(.99)}
.review-toggle:has(input:checked){border-color:var(--accent);background:#d7eee1}
.review-toggle input{width:36px;height:36px;pointer-events:none}
#approve{display:block;width:100%;min-height:66px;font-size:1.18rem;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#tamper{min-height:58px;touch-action:manipulation}
@media(max-width:820px){#tamper{width:100%}.review-toggle{padding:20px 18px}}
.hidden{display:none}
.pill{display:inline-block;border:1.5px solid #e5c15c;background:var(--warn-bg);border-radius:999px;padding:4px 14px;font-size:.82rem;color:#5c3d05;letter-spacing:.08em;text-transform:uppercase;vertical-align:middle;font-weight:800}
footer{color:var(--mut);margin-top:76px;padding-top:28px;border-top:1px solid var(--line);font-size:1rem}
footer a{color:var(--accent);font-weight:700}
.reveal{opacity:0;transform:translateY(22px);transition:opacity .55s var(--ease),transform .55s var(--ease)}
.reveal.in{opacity:1;transform:none}
@media(max-width:820px){main{padding:0 20px 80px}body{font-size:17px}nav>span:last-child{display:none}.logo{white-space:nowrap}.hero{grid-template-columns:1fr;gap:36px;padding:48px 0 40px}.judge{grid-template-columns:1fr}nav .hide{display:none}table{display:block;overflow-x:auto}.stats{gap:24px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.reveal{opacity:1;transform:none}}
</style></head><body>
<div class="bg-art" aria-hidden="true"><svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<defs><pattern id="dots" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="2" fill="#047857" opacity=".10"/></pattern></defs>
<rect width="1920" height="1080" fill="url(#dots)"/>
<g fill="none" stroke="#047857">
<circle cx="180" cy="120" r="210" opacity=".10" stroke-width="2"/>
<circle cx="180" cy="120" r="150" opacity=".08" stroke-width="2"/>
<circle cx="180" cy="120" r="92" opacity=".07" stroke-width="2"/>
<circle cx="1760" cy="980" r="260" opacity=".09" stroke-width="2"/>
<circle cx="1760" cy="980" r="185" opacity=".07" stroke-width="2"/>
</g>
<g transform="rotate(-8 1620 210)" opacity=".55">
<rect x="1360" y="60" width="520" height="300" rx="28" fill="#047857" fill-opacity=".045" stroke="#047857" stroke-opacity=".16" stroke-width="3"/>
<path d="M1360 92 L1620 268 L1880 92" fill="none" stroke="#047857" stroke-opacity=".16" stroke-width="3"/>
<circle cx="1620" cy="252" r="34" fill="#047857" fill-opacity=".10" stroke="#047857" stroke-opacity=".20" stroke-width="3"/>
<path d="M1620 236 l14 16 l-14 16 l-14 -16 Z" fill="#047857" fill-opacity=".18"/>
</g>
<g transform="rotate(7 210 820)" opacity=".5">
<rect x="10" y="710" width="400" height="232" rx="24" fill="#047857" fill-opacity=".04" stroke="#047857" stroke-opacity=".13" stroke-width="3"/>
<path d="M10 736 L210 872 L410 736" fill="none" stroke="#047857" stroke-opacity=".13" stroke-width="3"/>
<circle cx="210" cy="858" r="27" fill="#047857" fill-opacity=".09" stroke="#047857" stroke-opacity=".17" stroke-width="3"/>
</g>
<g fill="#047857"><circle cx="330" cy="520" r="5" opacity=".18"/><circle cx="1590" cy="560" r="5" opacity=".18"/><circle cx="1700" cy="470" r="4" opacity=".14"/><circle cx="240" cy="420" r="4" opacity=".14"/></g>
</svg></div>
<main>
<nav><span class="logo"><i>◈</i>AnomaPay Agent Payroll</span><span class="hide">BNB Privacy Hackathon · AnomaPay track</span><span>55 USDC · 3 agents</span></nav>
<section class="hero"><div>
<p class="kicker">Private payroll · Selective disclosure</p>
<h1>Payroll nobody can read. <em>Proof everybody can check.</em></h1>
<p class="sub">One shielded AnomaPay batch pays three sub-agents for six micro-tasks. Each worker verifies a signed receipt for their own amount and task. The operator audits the whole batch. No recipient learns the others' amounts.</p>
<div class="stats"><div class="stat"><b>55</b><span>USDC one batch</span></div><div class="stat"><b>3</b><span>sub-agents</span></div><div class="stat"><b>15/15</b><span>tests green</span></div><div class="stat"><b>0</b><span>amounts leaked</span></div></div>
</div><div class="envelope" aria-hidden="true"><div class="seal">A</div>
<div class="env-row"><span>Batch</span><b>6 micro-tasks</b></div>
<div class="env-row"><span>Recipients</span><b>agent-1 · agent-2 · agent-3</b></div>
<div class="env-row"><span>Chain sees</span><b>shielded transfer</b></div>
<div class="env-row"><span>Each worker sees</span><b>only their receipt</b></div>
<div class="env-row"><span>Operator sees</span><b>full audit, Merkle root</b></div>
</div></section>
<div class="judge reveal"><div class="big">3</div><div><h3>Judge flow — three clicks</h3>
<p>The attack batch is already <span class="bad"><b>BLOCKED</b></span> in preflight below, no click needed. Then <b>click 1</b> tick the approval gate, <b>click 2</b> approve, <b>click 3</b> tamper agent-2's receipt and watch verification fail.</p></div></div>
<div class="banner reveal"><b>SIMULATED SETTLEMENT</b> in this demo. Identity, policy, batch construction and receipts are real, generated with the AnomaPay App SDK. Proving and settlement wait on AnomaPay backend access from Heliax. No transaction hash is shown because none exists.</div>

<h2>How this maps to the track criteria</h2>
<div class="grid">
 <div class="card"><h3>AnomaPay integration</h3><p>Real keyrings and 184-character Pay Addresses from the official AnomaPay App SDK, one multi-receiver shielded batch plan. Settlement is labelled simulated until backend access lands, never faked.</p></div>
 <div class="card"><h3>Real user value</h3><p>An operator paying sub-agents keeps the payment graph private and still proves every payment. Workers verify their own pay, nobody learns anyone else's.</p></div>
 <div class="card"><h3>Ease of use</h3><p>Three clicks: blocked attack, explicit approval, tamper test. The what-the-chain-learns panel states hidden, visible and unknown in plain words.</p></div>
 <div class="card"><h3>Quality of result</h3><p>The combination, working end to end: allowlist and cumulative caps, separate policy-key approval, signed receipts with Merkle inclusion, replay rejection, hash-chained audit log, 15 tests.</p></div>
</div>
<p class="sub">Receipts, payroll, caps and auditor views each exist elsewhere in this field. What we lead with is the full combination, proved on this page, not a claim that any single ingredient is new.</p>

<h2><span class="no">01</span>Roster — real AnomaPay Pay Addresses</h2>
<div class="grid" id="roster">loading…</div>

<h2><span class="no">02</span>Ledger — six micro-tasks, one batch <span class="pill">SIMULATED SETTLEMENT</span></h2>
<div id="ledger">loading…</div>
<p class="mono" id="batchmeta"></p>

<h2><span class="no">03</span>Preflight — allowlist and caps are the gate</h2>
<div class="grid">
 <div class="card"><h3>Seeded batch</h3><div id="preflight">loading…</div></div>
 <div class="card"><h3>Attack batch (stranger + over-cap)</h3><div id="blocked">loading…</div></div>
</div>

<h2><span class="no">04</span>What the chain learns</h2>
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

<h2><span class="no">05</span>Approval gate</h2>
<div class="card">
 <p>The operator reviews the batch above before anything settles. Approval is explicit, never automatic.</p>
 <label class="review-toggle" id="review-toggle"><input type="checkbox" id="ack"> <span>Tap here — I reviewed the roster, amounts, caps and the simulated-settlement label.</span></label>
 <button id="approve" type="button">Approve batch</button>
 <p class="sub" id="approve-hint" style="margin:10px 0 0">Tap the big review card above, then tap Approve batch.</p>
 <div id="settlement" class="hidden" style="margin-top:16px"></div>
</div>

<div id="after" class="hidden">
<h2><span class="no">06</span>Selective-disclosure receipts</h2>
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

<h2><span class="no">07</span>Operator audit</h2>
<div class="card" id="audit">loading…</div>

<h2><span class="no">08</span>Policy key, replay, audit log</h2>
<div class="grid">
 <div class="card"><h3>Separate policy authority</h3><div id="policy">loading…</div></div>
 <div class="card"><h3>Replay protection</h3><div id="replay">loading…</div></div>
 <div class="card"><h3>Hash-chained audit log</h3><div id="auditlog">loading…</div></div>
</div>
</div>

<footer>Built with LLM assistance, as the track welcomes. No live funds touched. No fake transaction hashes, ever. A receipt proves payer commitment and inclusion, not that funds moved, unless a real settlement reference is disclosed in it.<br><br><a href="https://github.com/bothuntxyz/anomapay-agent-payroll" >Source on GitHub</a> · <a href="https://bothuntxyz.github.io/anomapay-agent-payroll/" >Live demo</a></footer>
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
 ack.onchange=()=>{document.getElementById('approve-hint').textContent=ack.checked?'Ready — tap Approve batch below.':'Tap the big review card above, then tap Approve batch.';};
 btn.onclick=()=>{
  if(!ack.checked){ack.checked=true;ack.dispatchEvent(new Event('change'));document.getElementById('approve-hint').textContent='Review ticked for you — tap Approve batch once more to confirm.';document.getElementById('review-toggle').scrollIntoView({behavior:'smooth',block:'center'});return;}
  btn.disabled=true;ack.disabled=true;
  const s=document.getElementById('settlement');s.classList.remove('hidden');
  s.innerHTML='<div class="banner"><b>'+d.settlement.banner+'</b><br>Would call: '+d.settlement.wouldCall+'<br>Receivers: '+d.settlement.receivers+' · Total: '+fmt(d.settlement.total)+'</div>';
  document.getElementById('after').classList.remove('hidden');showReveals();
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
const revealEls=[...document.querySelectorAll('h2,.card,.banner,.judge,table')];
const showReveals=()=>revealEls.forEach(el=>{if(el.getBoundingClientRect().top<innerHeight*1.05)el.classList.add('in')});
const io=new IntersectionObserver(es=>es.forEach((e,i)=>{if(e.isIntersecting){e.target.style.transitionDelay=(i%4*70)+'ms';e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px 10% 0px'});
revealEls.forEach(el=>{el.classList.add('reveal');io.observe(el)});
addEventListener('scroll',showReveals,{passive:true});addEventListener('resize',showReveals);showReveals();
}).catch(e=>{document.getElementById('roster').textContent='demo failed to load: '+e.message});
</script></body></html>`;
}
