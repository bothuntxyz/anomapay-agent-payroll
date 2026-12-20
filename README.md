<div align="center">

# Private Agent Payroll

**Projek private payroll untuk AI agent di atas AnomaPay, BNB Chain Privacy Hackathon.**

### Payroll nobody can read. Proof everybody can check.

**55 USDC · 3 sub-agents · 6 micro-tasks · 15/15 tests · 0 amounts leaked**

[Live demo](https://bothuntxyz.github.io/anomapay-agent-payroll/) · [Cara jalanin](#cara-jalanin)

![Private Agent Payroll](docs/desktop-hero.png)

</div>

---

## Ini projek apa

Lapisan payroll di atas pembayaran shielded AnomaPay. Satu lead agent membayar tiga sub-agent untuk enam micro-task, total 55 USDC, dalam satu multi-receiver shielded batch. Jumlah dan penerima tidak terbaca publik, tapi setiap penerima tetap bisa membuktikan bayarannya sendiri dan operator tetap bisa mengaudit totalnya.

## Cara kerja

1. **Preflight policy.** Cuma Pay Address yang masuk allowlist dan di bawah cap per agent yang lolos. Alamat asing dan amount over-cap terblokir sebelum pembayaran jalan.
2. **Approval terpisah.** Policy key yang berbeda dari payer harus approve dulu. Receipt hanya terbit lewat jalur yang sudah diapprove.
3. **Batch privat.** Pembayaran dikirim sebagai satu shielded batch AnomaPay, jadi siapa dibayar berapa tidak terlihat onchain.
4. **Receipt per penerima.** Tiap sub-agent menerima receipt bertanda tangan Ed25519 untuk amount dan task-nya sendiri, lengkap dengan bukti Merkle. Dia tidak melihat bayaran orang lain.
5. **Audit operator.** Operator memverifikasi semua receipt di bawah satu Merkle root dan mencocokkan totalnya ke manifest. Receipt dipalsukan gagal, replay ditolak, semua tercatat di audit log hash-chained.

## Kegunaannya

Payroll di chain publik terbaca semua orang, siapa dibayar berapa dan seberapa sering, struktur biaya tim kebongkar. Shielded payment menutup itu, tapi tanpa lapisan ini operator tidak bisa audit dan penerima tidak punya bukti.

Targetnya operator AI agent yang membayar banyak sub-agent per task, tim atau DAO yang membayar freelancer dan kontraktor pakai crypto, dan marketplace agent yang butuh cap per agent, allowlist, dan approval gate supaya pembayaran tidak jalan sendiri.

> Settlement masih simulated dan dilabeli jelas, karena backend AnomaPay butuh credentials Heliax. Keyring, Pay Address, policy, receipt, dan audit semuanya real. Tidak ada transaction hash palsu.

## Cara jalanin

Paling cepat, buka [live demo](https://bothuntxyz.github.io/anomapay-agent-payroll/). Attack batch sudah **BLOCKED** tanpa klik. Lalu tiga klik: tick approval gate, klik approve, klik tamper receipt agent-2 sampai verifikasi gagal.

Jalanin sendiri, butuh Node.js 22 ke atas:

```bash
git clone https://github.com/bothuntxyz/anomapay-agent-payroll.git
cd anomapay-agent-payroll/app
npm ci
npm test        # 15 tests
npm run demo    # demo di terminal
npm start       # web di http://localhost:8787
npm run build   # static dist/index.html
```

---

<div align="center">

**Privacy you cannot audit does not ship. This one does both.**

Built with LLM assistance, as the track welcomes.

</div>
