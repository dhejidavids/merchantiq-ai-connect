# MerchantIQ — Merchant Payment Intelligence

Private Stage 5 configured prototype for Oluwasegun (Shegs) Bakare's TensorPass application. Not submitted to TensorPass and not endorsed by it. Read START_HERE.md for the local live test.

## Review immediately (no AI account needed)

Extract this ZIP. In a terminal, enter the extracted project directory:

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open **http://127.0.0.1:4173** in a desktop browser. The prebuilt UI works locally without installing packages. Do not double-click `dist/index.html`; it needs a local HTTP server. On Windows use `py -m http.server 4173 --bind 127.0.0.1 --directory dist` if Python is installed as `py`.

For source development (Node.js 24 recommended):

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. For automated tests: `npm test`, `npm run build`, then `npx playwright install chromium` and `npm run test:browser`. Alternatively set CHROMIUM_PATH to an existing compatible browser executable before the browser test.

## Walkthrough: about 2 minutes

1. Open the Payment assistant. Keep **Local walkthrough** selected. Click **Run lookup** for SET-001. The ledger derives ₦123,500 expected net (₦125,000 minus ₦1,500 fees); recorded payout ₦120,000; shortfall ₦3,500. Expand Tool evidence.
2. Select **Matched**, run the lookup; variance is zero. Select **Pending payout**, run; recorded amount and variance are unknown, not zero.
3. Select **Failed payment**, run; the sample issuer declined it. Select **Unknown reference**, run; an explicit not-found error appears.
4. In the ledger, switch between Transactions, Settlements, Reconciliation; search and investigate rows. Toggle **Simulate unavailable ledger** and run a lookup to exercise error recovery.
5. Open the **AI Connect** tab. This build is configured with the approved public site key. It requires deliberate activation before the genuine SDK initializes. No simulated output is labelled AI.

## Genuine SDK integration

- `@tensorpass/aiconnect` and `@tensorpass/aiconnect-react` pinned to **0.1.27** from npm; compiled into lazy-loaded production assets. See package-lock.json.
- `src/live.jsx` uses the actual `AiConnect`, `AiConnectProvider`, `ConnectButton` and `useAiChat`.
- `src/domain.js` exposes the documented ToolSource contract (`listTools`, `callTool`) and handles the same three operations in both modes: `get_transaction`, `get_settlement`, `reconcile_settlement`.
- Sources: https://github.com/tensorpass/aiconnect and https://tensorpass.app/docs/quickstart/react.
- All records are fictional, held in memory, with amounts calculated in integer kobo. Only successful transactions are included in expected settlement totals. Positive variance means a shortfall. No bill, payment, refund, transfer, settlement or external account can be created by the tools.
- No provider secret, private credential, production data or authenticated session is included. The approved public site key is embedded in the prebuilt dist assets for local use; the source .env.local configuration is excluded.

### Later, only after separate approval

Obtain a valid public TensorPass site key by an approved workflow documented at https://tensorpass.app/docs/quickstart/react. Set `VITE_TENSORPASS_SITE_KEY` in a local .env.local file; do not put any provider secret there. Restart Vite (or rebuild for preview). The UI requires an additional Enable live mode action before it initializes the SDK. Choose an approved existing account or available authorized free-answer path. Enter only the fixture references. Verify actual SDK tool traces, calculations, error recovery and connection behavior. This setup may send synthetic question/tool data to the selected provider. No provider calls have been performed in Stage 4.

## Product rationale and boundaries

Merchant operations are the anchor use case: determine payment status, track settlement, understand an unexplained payout difference and identify a safe next step. A payout mismatch does not establish causation. The local walkthrough uses deterministic summaries, not generative AI. Browser-side data is intentionally synthetic; any future real deployment would require authenticated, tenant-scoped server tools (e.g. MCP), authorization, auditability, privacy review and security testing. There is no production API, persistence, telemetry, genuine customer pilot or commercial results.

No external publishing, repository creation/modification, account creation, site-key creation or submission has taken place. The temporary working label MerchantIQ, UI layout, fixture IDs and dates are design choices for this prototype, not an approved commercial brand.

## AI assistance

GPT-6.2 assisted in defining the scope, writing the prototype, tests, UI and documentation. Shegs should review the work, understand the architecture and validate claims before sharing it. This prototype must not be described as a live AI-connected product until the actual authenticated provider journey is verified.

## Stage 5 preflight (28 December 2026)

A dedicated official SDK sign-in callback and multi-entry Vite build were added. Refer to STAGE5_VALIDATION.md for the live test matrix, prerequisites and approval boundaries. Live model responses remain unverified.

## Stage 5 configured build

The public site key has been configured for localhost. Start via START_HERE.md. Live validation prompt presets and a local evidence export have been added. The automated browser cannot send a question; a normal browser and authorized free access are required to verify actual model responses.
