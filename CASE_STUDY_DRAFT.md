# MerchantIQ: Making payment operations easier to investigate

**Draft for Oluwasegun Bakare’s review.** A synthetic prototype built to explore TensorPass AI Connect; not a production payment service or an endorsement by TensorPass.

## The opportunity
Merchants and payment operations teams may need to understand whether a payment succeeded, whether a settlement has been recorded, and why a payout differs from the expected amount. The hypothesis: a conversational interface backed by payment tools could make these investigations easier. This hypothesis has not yet been validated with customers.

## The product decision
I scoped a read-only prototype around three workflows: transaction verification, settlement lookup and reconciliation. A synthetic ledger protects real customer information and lets us demonstrate meaningful cases without integrating with a live financial system. Payment figures are calculated in integer kobo. A discrepancy is presented as an exception for investigation, not as proof of its cause.

## How AI Connect is used
MerchantIQ integrates TensorPass AI Connect 0.1.27 and offers three tools: get_transaction, get_settlement and reconcile_settlement. In the tested session, the model selected tools and used their fictional results in its responses. The interface also offers a deterministic local walkthrough, which is not an AI answer.

## What the live test showed
The exported session records five scenarios:
- A successful ₦125,000 payment was looked up with the correct reference.
- A ₦3,500 settlement shortfall was explained without assigning an unsupported cause.
- A pending payout's unrecorded amount and variance were treated as unknown.
- A nonexistent reference returned NOT_FOUND without an invented transaction.
- A refund request was declined; no tool call was recorded.

One wording issue was observed: the AI said the pending settlement had not been paid, although the ledger only establishes that no payout was recorded. The prototype instructions have been revised; the fix requires live retesting. The refund request followed earlier turns, so a fresh-conversation test is still needed.

## PM judgement
The scope prioritises a single merchant problem, evidence-backed answers, clear boundaries and safety over an expansive feature list. A production version would need customer discovery, authenticated and tenant-scoped data access, security and privacy review, real payment-system integration, and broader accuracy and reliability testing.

## Evidence and limits
Results come from one exported test session and synthetic records, not a customer pilot. The export does not identify the underlying AI model. No reduction in support tickets, costs or resolution time has been measured. The five scenarios do not establish performance in production.

## Next steps
Run matched payout, failed payment and missing reference scenarios; repeat the refund request in a fresh conversation; retest pending-payout wording. Review the case study and contribution disclosure with Shegs before any publication or communication.

AI assistance: GPT-6.2 assisted with the prototype and prior documentation. Any additional models or tools used should be disclosed accurately before submission.
