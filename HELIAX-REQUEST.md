# Heliax credentials / AnomaPay invite — gate report

Checked 2026-12-20. Official docs (docs.anoma.net/build-simple-app) say: "Access to Anoma Pay backend, indexer, and Envio endpoints (contact Heliax for credentials)." No public self-serve credential form was found. A competing hackathon entry states its request was drafted for the official Anoma Discord route. AnomaPay app onboarding is reported invite-gated, accounts via wallet or passkey.

So this needs an account or identity step by the user, or asking at the hackathon kickoff Tuesday 2026-12-22 17:00 WIB. Per instructions, stopped at this gate. Nothing registered, no account created.

## Exact steps for the user, pick one

1. Kickoff route, preferred: attend BNB Privacy Hackathon kickoff 22 December 17:00 WIB, ask the AnomaPay track team for backend, indexer and Envio credentials for a hackathon build, plus winner count per track and whether any BNB testnet deployment exists.
2. Discord route: join the official Anoma Discord from anoma.net links, find the AnomaPay or developer support channel, post the draft below.
3. App route: open anomapay.app, request invite or create account with passkey or wallet, then ask support for SDK backend credentials.

## Draft request, copy-ready

Hello Heliax team. I am building for the BNB Chain Privacy Hackathon AnomaPay track, deadline 15 January 2027. Project: private agent payroll with selective-disclosure receipts, one shielded multi-receiver batch paying three sub-agents, each worker verifies a signed receipt for their own amount only. SDK @anomaorg/anoma-app-sdk 2.0.1 identity layer works locally, four real keyrings and Pay Addresses. initSdk fails with fetch failed in our environment. Could I get backend, indexer and Envio credentials for hackathon development, and is there a BNB testnet deployment or only BSC mainnet? Happy to share the repo. Thank you.

## Until credentials arrive

SimulatedSettlement adapter stays the deliverable path, loudly labelled, no transaction hash. RealSettlement probes initSdk and reports the exact failure. No live funds without explicit user approval.
