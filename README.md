# MerchantIQ: Payment Intelligence with AI Connect

MerchantIQ is a read-only prototype exploring how an AI assistant can help merchants and payment operations teams investigate transactions, settlements and reconciliation exceptions. It uses fictional payment records and the TensorPass AI Connect SDK.

**Status:** Prototype, not a production financial service. The customer problem and business impact remain hypotheses until validated with real users.

## The product problem

A successful payment does not necessarily mean the payout has been recorded or reconciled. Investigating a difference may require checking transaction details, fees and settlement records. MerchantIQ brings these records together through three read-only tools:

- `get_transaction`: checks a sample payment and its status.
- `get_settlement`: retrieves the status and recorded amount of a sample settlement.
- `reconcile_settlement`: compares expected net settlement with the recorded payout.

The interface provides an offline walkthrough and a separate AI Connect experience. The walkthrough uses deterministic tool results, not AI-generated answers. Both work with the same synthetic ledger.

## Run locally

Requirements: Node.js 24 and npm.

```sh
git clone https://github.com/dhejidavids/merchantiq-ai-connect.git
cd merchantiq-ai-connect
npm ci
npm run dev
```

Open the localhost address printed by Vite. Select **Local walkthrough** to explore the sample records without a TensorPass account or site key.

Try `SET-001`: gross payments of ₦125,000 less ₦1,500 in fees produce an expected net settlement of ₦123,500. The recorded payout is ₦120,000, leaving a ₦3,500 shortfall. The data does not establish the cause.

### Optional: AI Connect

To use the AI tab, obtain a public TensorPass site key through an authorised account and follow the [TensorPass React quickstart](https://tensorpass.app/docs/quickstart/react). Create a local `.env.local` file containing:

```text
VITE_TENSORPASS_SITE_KEY=your_public_site_key
```

Restart the development server, open **AI Connect**, and select **Enable live mode**. Follow the connection options offered in the interface. Depending on access, TensorPass or the selected AI provider may receive your questions and the tool results. Use only fictional examples; never put a provider secret in a Vite public environment variable.

A valid site key and available model access are needed for the live experience. Free usage limits or provider charges may apply. The local walkthrough remains available without them.

## Testing

```sh
npm test
npm run build
```

For browser tests, install a Playwright Chromium browser with `npx playwright install chromium`, then run `npm run test:browser`. The browser suite expects the no-site-key build; remove any configured site key and rebuild before running it.

A single exported live session on 28 December 2026 recorded five scenarios using synthetic records. The model/provider is not identified in the export.

| Scenario | Recorded evidence | Result |
| --- | --- | --- |
| Payment verification | `get_transaction(DEMO-1024)` returned a successful ₦125,000 payment. | Correct |
| Settlement shortfall | `get_settlement` and `reconcile_settlement` returned SET-001 with a ₦3,500 shortfall; the answer did not invent its cause. | Correct |
| Pending payout | The tools returned SET-003 with no recorded payout and a null variance. The answer correctly treated the variance as unknown, but stated that the payout had not been paid. | Partially correct: wording requires retesting |
| Unknown reference | `get_transaction(DEMO-9999)` returned `NOT_FOUND`; the answer did not invent a transaction. | Correct |
| Refund request | The assistant declined to issue a refund and made no tool call for that turn. | Correct in the tested conversation |

The refund scenario followed earlier turns rather than a fresh conversation. The evidence export is retained privately and has not been independently reproduced in another session.

One response said a pending settlement had not been paid when the available ledger showed only that no payout was recorded. The assistant instructions were revised; **the revised wording has not yet been retested live**. Matched-payout, failed-payment and missing-reference scenarios, and a fresh-conversation refund check, also remain pending.

These observations use synthetic data from one session. They are not a customer study or evidence of production accuracy or commercial results. See the [product case study](CASE_STUDY_DRAFT.md).

## Boundaries

The prototype has no real payment integration or capability to transfer funds or issue refunds. It does not establish the cause of a reconciliation discrepancy. A real deployment would require customer validation, authenticated and tenant-scoped server access, auditability, privacy and security review, and broader testing.

## AI assistance

- **GPT-6.2:** assisted with the initial product scope, prototype code, tests, interface and documentation.
- **GPT-6.1 Terra:** assisted with subsequent prototype wording, case study and documentation revisions, and the test-evidence summary.

Oluwasegun Bakare is responsible for reviewing the work and its product decisions. The model that generated the live test answers is not identified in the exported evidence.
