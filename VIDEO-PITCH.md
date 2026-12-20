# Video pitch — script and production plan

Target two minutes, screen recording of the hosted demo plus voiceover. Record only after the app URL is live and checked, so what judges see in the video is what they can open. Proving wait, if real settlement ever runs, is recorded separately or sped up and labelled.

## Script, timed

0:00 to 0:15, problem. Screen: a plain public payment list, amounts and wallets visible. Voice: "Agent payroll on a public chain leaks the whole org chart. Who works for whom, who earns what, when the money moves. Shielded payments hide that, but then nobody can audit anything."

0:15 to 0:30, claim. Screen: demo title and simulated banner, held long enough to read. Voice: "This is private agent payroll that survives an audit, built on AnomaPay for the BNB Chain Privacy Hackathon. One shielded batch, each worker proves their own pay without exposing the batch. Settlement in this demo is simulated and labelled, because backend access is still gated. Everything else you will see is real."

0:30 to 0:50, roster and ledger. Screen: scroll roster cards, then ledger table. Voice: "Four real AnomaPay keyrings, four Pay Addresses from the official SDK. A lead agent pays three sub-agents for six micro-tasks, fifty-five USDC in one multi-receiver shielded transfer plan."

0:50 to 1:10, preflight. Screen: preflight PASS card, then attack batch BLOCKED card. Voice: "Before anything settles, policy runs. Allowlisted Pay Addresses only, per-agent caps. A stranger address and an over-cap amount are both blocked here, in preflight, not after the money moves."

1:10 to 1:25, what the chain learns. Screen: three-column panel. Voice: "What does the chain learn? Documented: amounts and party linkage inside the shielded transfer stay hidden. Still visible: deposits, withdrawals and timing at the pool boundary. We say that plainly instead of overclaiming."

1:25 to 1:45, approval and receipt. Screen: tick approval, approve, simulated banner, agent-2 receipt, tamper button, verification fails. Voice: "Approval is signed by a separate policy key, not the payer. Each sub-agent gets a selective-disclosure receipt, signed, with a Merkle inclusion proof, containing only their own amount. Agent two verifies theirs. Change the amount to ninety-nine, and verification fails. Present the same receipt twice, and replay protection rejects it."

1:45 to 2:00, audit and close. Screen: operator audit PASS. Voice: "The operator audits all six receipts under one Merkle root against the manifest total, with a hash-chained log of every operator action. Receipts and payroll exist elsewhere in this field; the combination, proved end to end, is ours. Privacy you cannot audit does not ship. This one does both."

## Production plan

Record the hosted page at 1920x1080, browser zoom so text is readable, cursor slow and deliberate. Voiceover recorded separately and laid over, or text captions if voice is not wanted, captions burned in either way. No background music with unclear licensing, silence or a licensed track only. Export MP4, upload to YouTube unlisted or public as the user decides, that URL is the video pitch link. Check the uploaded video end to end before it goes in the form. If Heliax credentials arrive before recording, re-record the settlement segment with the real reference and update the honesty lines everywhere, never leave simulated wording on a real run or real wording on a simulated one.
