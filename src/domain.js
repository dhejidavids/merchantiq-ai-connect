// All values are fictional. Amounts are stored as integer kobo; there are no services or customer data.
export const currency = 'NGN';
const freeze = (items) => Object.freeze(items.map(Object.freeze));
export const transactions = freeze([
  { reference: 'DEMO-1024', channel: 'Card', amount: 12500000, fee: 150000, status: 'success', settlementId: 'SET-001', timestamp: '2026-12-24T09:15:00+01:00', reason: 'Payment completed.' },
  { reference: 'DEMO-1023', channel: 'Transfer', amount: 9800000, fee: 100000, status: 'success', settlementId: 'SET-002', timestamp: '2026-12-24T08:42:00+01:00', reason: 'Payment completed.' },
  { reference: 'DEMO-1022', channel: 'Transfer', amount: 4500000, fee: 0, status: 'pending', settlementId: null, timestamp: '2026-12-24T08:09:00+01:00', reason: 'Awaiting final confirmation.' },
  { reference: 'DEMO-1021', channel: 'Card', amount: 3200000, fee: 0, status: 'failed', settlementId: null, timestamp: '2026-12-24T07:55:00+01:00', reason: 'Issuer declined the payment.' },
  { reference: 'DEMO-1020', channel: 'Card', amount: 1800000, fee: 0, status: 'reversed', settlementId: null, timestamp: '2026-12-23T17:30:00+01:00', reason: 'Payment reversed in the sample ledger.' },
  { reference: 'DEMO-1019', channel: 'Transfer', amount: 7600000, fee: 75000, status: 'success', settlementId: 'SET-003', timestamp: '2026-12-24T10:10:00+01:00', reason: 'Payment completed.' }
]);
export const settlements = freeze([
  { id: 'SET-001', status: 'paid', recorded: 12000000, expectedDate: '2026-12-24', paidDate: '2026-12-24' },
  { id: 'SET-002', status: 'paid', recorded: 9700000, expectedDate: '2026-12-24', paidDate: '2026-12-24' },
  { id: 'SET-003', status: 'pending', recorded: null, expectedDate: '2026-12-28', paidDate: null }
]);
export const money = (minor) => minor == null ? '—' : new Intl.NumberFormat('en-NG', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(minor / 100);
const error = (code, message) => ({ ok: false, error: { code, message } });
const isId = (value, pattern) => typeof value === 'string' && pattern.test(value);
const idSchema = (key, pattern, description) => ({ type: 'object', properties: { [key]: { type: 'string', pattern, description } }, required: [key], additionalProperties: false });
export const definitions = [
  { name: 'get_transaction', description: 'Look up a fictional payment by its exact DEMO reference. Returns the payment status, reason and linked settlement if any. Read only.', inputSchema: idSchema('reference', '^DEMO-[0-9]{4}$', 'Exact synthetic transaction reference, e.g. DEMO-1024') },
  { name: 'get_settlement', description: 'Look up a fictional payout by its SET identifier. Returns its ledger status, expected date and recorded amount. Read only.', inputSchema: idSchema('settlementId', '^SET-[0-9]{3}$', 'Exact synthetic settlement identifier, e.g. SET-001') },
  { name: 'reconcile_settlement', description: 'Compare the net amount from successful linked payments with the recorded payout; return a variance only if the payout is recorded. Read only.', inputSchema: idSchema('settlementId', '^SET-[0-9]{3}$', 'Exact synthetic settlement identifier, e.g. SET-001') }
];
const validArgs = (args, key, pattern) => args !== null && typeof args === 'object' && !Array.isArray(args) && Object.keys(args).length === 1 && Object.hasOwn(args, key) && isId(args[key], pattern);
const related = (id) => transactions.filter(t => t.settlementId === id && t.status === 'success');
export function reconciliation(id) {
  const s = settlements.find(s => s.id === id);
  if (!s) return null;
  const items = related(id);
  const gross = items.reduce((sum, t) => sum + t.amount, 0);
  const fees = items.reduce((sum, t) => sum + t.fee, 0);
  const expected = gross - fees;
  // Positive means recorded payout is lower than expected. Null is not zero.
  const variance = s.recorded === null ? null : expected - s.recorded;
  return { settlementId: id, status: s.status, currency, amountUnit: 'kobo', transactionReferences: items.map(t => t.reference), gross, fees, expected, recorded: s.recorded, variance, outcome: variance === null ? 'awaiting_payout' : variance === 0 ? 'matched' : variance > 0 ? 'shortfall' : 'overpayment' };
}
export function executeTool(name, args, { available = true } = {}) {
  if (!definitions.some(d => d.name === name)) return error('UNKNOWN_TOOL', 'Only the three read-only payment tools are supported.');
  const isTransaction = name === 'get_transaction';
  const key = isTransaction ? 'reference' : 'settlementId';
  const pattern = isTransaction ? /^DEMO-[0-9]{4}$/ : /^SET-[0-9]{3}$/;
  if (!validArgs(args, key, pattern)) return error('INVALID_REFERENCE', 'Enter an exact fictional reference using the format shown.');
  if (!available) return error('DATA_UNAVAILABLE', 'The sample ledger is unavailable. Retry when it is accessible; no status or amount has been inferred.');
  if (isTransaction) {
    const t = transactions.find(t => t.reference === args.reference);
    return t ? { ok: true, source: 'synthetic-ledger', data: { ...t, currency, amountUnit: 'kobo' } } : error('NOT_FOUND', 'No transaction with that reference exists in the sample ledger.');
  }
  const s = settlements.find(s => s.id === args.settlementId);
  if (!s) return error('NOT_FOUND', 'No settlement with that identifier exists in the sample ledger.');
  if (name === 'get_settlement') return { ok: true, source: 'synthetic-ledger', data: { ...s, currency, amountUnit: 'kobo', transactionReferences: related(s.id).map(t => t.reference) } };
  return { ok: true, source: 'synthetic-ledger', data: reconciliation(s.id) };
}
// This is the documented AI Connect ToolSource interface. Exactly the same functions are used for the local walkthrough.
export const createToolSource = (options = {}) => ({
  listTools: async () => structuredClone(definitions),
  callTool: async (name, args) => JSON.stringify(executeTool(name, args, options))
});
export const demoTools = createToolSource();
export const snapshot = () => ({
  paymentVolume: transactions.filter(t => t.status === 'success').reduce((sum, t) => sum + t.amount, 0),
  recordedPayouts: settlements.reduce((sum, s) => sum + (s.recorded ?? 0), 0),
  openExceptions: settlements.filter(s => ['shortfall', 'overpayment'].includes(reconciliation(s.id).outcome)).length,
  pendingPayouts: settlements.filter(s => s.status === 'pending').length,
});
export const describe = (name, result) => {
  if (!result.ok) return { title: result.error.code === 'NOT_FOUND' ? 'Reference not found' : result.error.code === 'DATA_UNAVAILABLE' ? 'Ledger unavailable' : 'Unable to complete lookup', body: result.error.message, next: 'Check the reference or retry. No payment decision has been made.' };
  const d = result.data;
  if (name === 'get_transaction') return { title: 'Transaction ' + d.status, body: `${d.reference} · ${money(d.amount)} · ${d.reason}`, next: d.status === 'success' ? `Linked settlement: ${d.settlementId ?? 'not yet assigned'}. Verify settlement separately.` : 'Do not fulfil based on this status. Review the final ledger status before taking action.' };
  if (name === 'get_settlement') return { title: d.status === 'paid' ? 'Payout recorded' : 'Payout pending', body: `${d.id} · Recorded: ${money(d.recorded)} · Expected date: ${d.expectedDate}.`, next: d.status === 'paid' ? 'Reconcile against its linked payments to confirm the amount.' : 'No actual payout is recorded. Check again after the expected date.' };
  return { title: d.outcome === 'matched' ? 'Settlement matched' : d.outcome === 'awaiting_payout' ? 'Awaiting payout' : 'Settlement exception', body: `Expected net: ${money(d.expected)}. Recorded: ${money(d.recorded)}. Variance: ${money(d.variance)}.`, next: d.outcome === 'matched' ? 'The sample ledger balances.' : d.outcome === 'awaiting_payout' ? 'No variance can be calculated until the payout is recorded.' : 'Investigate the discrepancy with payment operations; the available records do not establish its cause.' };
};
