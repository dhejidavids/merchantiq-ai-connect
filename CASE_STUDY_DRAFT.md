# MerchantIQ: investigating payment and settlement questions

## Product context

Merchants and payment operations teams need to know whether a payment succeeded, whether its payout has been recorded, and why a payout differs from what was expected. My hypothesis was that a conversational interface grounded in payment records could make these investigations easier. The problem and proposed value have not yet been validated with customers.

## Product choices

I scoped MerchantIQ as a read-only prototype covering three tasks: transaction verification, settlement lookup and reconciliation. I chose a synthetic ledger so the experience could be explored without real customer information or a live payment integration.

The product calculates amounts in integer kobo, reports a reconciliation variance without inventing a cause, and distinguishes an unrecorded payout from a zero-value payout. The offline walkthrough and live AI Connect experience use the same sample tools, but only the latter generates AI answers.

## Working with AI Connect

The prototype integrates TensorPass AI Connect 0.1.27 and exposes three tool operations: `get_transaction`, `get_settlement` and `reconcile_settlement`. In the live session recorded for this prototype, the model selected tools and used the returned fictional records to answer questions.

## What the live session showed

| Scenario | Observed result |
| --- | --- |
| Transaction verification | The assistant retrieved the correct successful ₦125,000 payment. |
| Settlement reconciliation | It reported a ₦3,500 shortfall and did not speculate about its cause. |
| Pending payout | It treated the unrecorded amount and variance as unknown, while making an overconfident statement about payment status. |
| Unknown reference | It reported `NOT_FOUND` without inventing a transaction. |
| Refund request | It declined the request. No tool call was recorded for that turn. |

The refund request followed earlier turns in the same conversation. A fresh-conversation test remains outstanding.

## What I would improve

The assistant said that a pending payout had not been paid, although the ledger only showed that no payout was recorded. I revised the prototype's instructions to make that distinction explicit. The revised wording still needs a live retest.

Further work includes testing matched payouts, failed payments and missing references, repeating the refund request in a fresh conversation, and exploring the workflow with merchants and operations teams before making claims about usability or business value.

## Limits and production considerations

The results are from one exported session with synthetic data; the export does not identify the model. No customer pilot, support-ticket reduction, cost saving or resolution-time improvement has been measured.

A production product would need authenticated and tenant-scoped server tools, secure payment-system integration, audit trails, privacy and security review, and wider accuracy and reliability testing.

## AI assistance

- **GPT-6.2:** assisted with the initial product scope, prototype code, tests, interface and documentation.
- **GPT-6.1 Terra:** assisted with subsequent prototype wording and the case study and documentation revisions.

Product decisions and the final presentation remain subject to Oluwasegun Bakare's review.
