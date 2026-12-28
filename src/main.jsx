import React, { lazy, Suspense, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowDownToLine, ArrowLeftRight, ArrowRight, Banknote, Check, ChevronDown, CircleAlert, CircleCheck, Clock, Code2, Database, FileSearch, Layers3, LockKeyhole, Search, ShieldCheck, Sparkles, WalletCards, X } from 'lucide-react';
import { transactions, settlements, snapshot, reconciliation, money, createToolSource, describe } from './domain.js';
import './style.css';

const Live = lazy(() => import('./live.jsx'));
const siteKey = import.meta.env.VITE_TENSORPASS_SITE_KEY?.trim() || '';
const validKey = /^tpk_[A-Za-z0-9_-]+$/.test(siteKey);
const stats = snapshot();
const lookups = [
 { name: 'reconcile_settlement', label: 'Reconcile payout', detail: 'Investigate a difference', ref: 'SET-001', Icon: FileSearch },
 { name: 'get_transaction', label: 'Check payment', detail: 'Verify a payment outcome', ref: 'DEMO-1024', Icon: Search },
 { name: 'get_settlement', label: 'Track settlement', detail: 'Check payout status', ref: 'SET-003', Icon: WalletCards },
];
const presets = [
 { title: 'Shortfall', name: 'reconcile_settlement', ref: 'SET-001' },
 { title: 'Matched', name: 'reconcile_settlement', ref: 'SET-002' },
 { title: 'Pending payout', name: 'reconcile_settlement', ref: 'SET-003' },
 { title: 'Failed payment', name: 'get_transaction', ref: 'DEMO-1021' },
 { title: 'Unknown reference', name: 'get_transaction', ref: 'DEMO-9999' },
];
const niceStatus = s => ({ success: 'Successful', paid: 'Paid', pending: 'Pending', failed: 'Failed', reversed: 'Reversed', matched: 'Matched', shortfall: 'Shortfall', overpayment: 'Overpayment', awaiting_payout: 'Awaiting payout' })[s] ?? s;
const tone = s => ['success','paid','matched'].includes(s) ? 'green' : ['pending','awaiting_payout'].includes(s) ? 'amber' : ['failed','shortfall','overpayment'].includes(s) ? 'red' : 'neutral';
const date = value => new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric', timeZone: 'Africa/Lagos' }).format(new Date(value));
function Status({value}) { return <span className={'status '+tone(value)}><span className="dot"/>{niceStatus(value)}</span>; }
function Metric({ label, value, note, Icon, attention }) { return <article className="metric"><div className="metric-top"><span>{label}</span><Icon size={17} strokeWidth={1.8}/></div><strong className={attention?'red-text':''}>{value}</strong><p>{note}</p></article>;}
function DataPanel({onLookup}) {
 const [tab,setTab] = useState('transactions');
 const [query,setQuery] = useState('');
 const records = tab === 'transactions' ? transactions : settlements.map(s=>({...s,...reconciliation(s.id)}));
 const visible = records.filter(r=>JSON.stringify(r).toLowerCase().includes(query.trim().toLowerCase()));
 return <section className="panel ledger" aria-labelledby="ledger-heading">
  <div className="panel-head"><div><h2 id="ledger-heading">Payment ledger</h2><p>Sample records · 23–28 Dec 2026</p></div><span className="count">{records.length} records</span></div>
  <div className="ledger-controls"><div className="tabs" role="tablist" aria-label="Ledger records">{['transactions','settlements','reconciliation'].map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>{setTab(t);setQuery('');}} className={tab===t?'selected':''}>{t[0].toUpperCase()+t.slice(1)}</button>)}</div><label className="search"><Search size={15}/><input aria-label="Search ledger" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search reference"/></label></div>
  <div className="table-scroll" role="tabpanel" aria-label={tab}><table><thead><tr>{(tab==='transactions'?['Reference','Channel','Amount','Status','']:tab==='settlements'?['Settlement','Expected','Recorded','Status','']:['Settlement','Expected net','Variance','Outcome','']).map((x,i)=><th key={i}>{x}</th>)}</tr></thead>
  <tbody>{visible.map(r=>tab==='transactions'?<tr key={r.reference}><td><b>{r.reference}</b><small>{date(r.timestamp)}</small></td><td>{r.channel}</td><td className="amount">{money(r.amount)}</td><td><Status value={r.status}/></td><td><button className="row-action" title={'Investigate '+r.reference} aria-label={'Investigate '+r.reference} onClick={()=>onLookup('get_transaction',r.reference)}><ArrowRight size={15}/></button></td></tr>:<tr key={r.id}><td><b>{r.id}</b><small>{r.expectedDate}</small></td><td className="amount">{tab==='settlements'?date(r.expectedDate):money(r.expected)}</td><td className={'amount '+(tab==='reconciliation'&&r.variance?'red-text':'')}>{money(tab==='settlements'?r.recorded:r.variance)}</td><td><Status value={tab==='settlements'?r.status:r.outcome}/></td><td><button className="row-action" aria-label={'Investigate '+r.id} onClick={()=>onLookup(tab==='settlements'?'get_settlement':'reconcile_settlement',r.id)}><ArrowRight size={15}/></button></td></tr>)}</tbody></table>
  {!visible.length&&<div className="no-results">No matching records. Try a different reference.</div>}</div>
  <div className="ledger-footer"><Database size={15}/> Local, fictional records · amounts in NGN</div>
 </section>;
}
function Walkthrough({selection,setSelection}) {
 const [result,setResult]=useState(null); const [busy,setBusy]=useState(false); const [unavailable,setUnavailable]=useState(false);
 const [executed,setExecuted]=useState(null);
 async function run(e) {
  e.preventDefault(); setBusy(true);
  const request={...selection}; const args=request.name==='get_transaction'?{reference:request.ref.trim().toUpperCase()}:{settlementId:request.ref.trim().toUpperCase()};
  try {const value=JSON.parse(await createToolSource({available:!unavailable}).callTool(request.name,args)); setResult(value); setExecuted({name:request.name,args});}
  finally {setBusy(false);}
 }
 const summary=result?describe(executed.name,result):null;
 const data=result?.ok?result.data:null;
 return <div className="walkthrough">
  <div className="mode-note"><span className="small-icon"><ShieldCheck size={18}/></span><div><strong>Offline tool walkthrough</strong><p>Run the same read-only tools used by AI Connect. No model is called.</p></div></div>
  <div className="tool-label">Choose an investigation</div>
  <div className="choices">{lookups.map(({name,label,detail,ref,Icon})=><button key={name} type="button" onClick={()=>setSelection({name,ref})} aria-pressed={selection.name===name} className={'choice '+(selection.name===name?'active':'')}><Icon size={20}/><span><b>{label}</b><small>{detail}</small></span>{selection.name===name?<CircleCheck size={16} className="choice-check"/>:<ChevronDown size={14} className="choice-arrow"/>}</button>)}</div>
  <form onSubmit={run}>
   <label className="tool-label" htmlFor="reference">{selection.name==='get_transaction'?'Transaction reference':'Settlement ID'}</label>
   <div className="reference-input"><input id="reference" value={selection.ref} onChange={e=>setSelection({...selection,ref:e.target.value})} autoComplete="off" spellCheck="false" maxLength={40} required/><button className="primary" disabled={busy||!selection.ref.trim()} type="submit">{busy?'Running…':'Run lookup'} <ArrowRight size={15}/></button></div>
  </form>
  <div className="quick"><span>Try a scenario</span><div>{presets.map(p=><button key={p.title} className="chip" onClick={()=>setSelection({name:p.name,ref:p.ref})}>{p.title}</button>)}</div></div>
  <label className="failure-toggle"><input type="checkbox" checked={unavailable} onChange={e=>setUnavailable(e.target.checked)}/> Simulate unavailable ledger</label>
  <div className="result" aria-live="polite">
    {result?<><div className="result-heading"><span className={'result-icon '+(!result.ok?'amber': data.outcome==='shortfall'||data.outcome==='overpayment'||data.status==='failed'?'red':'green')}>{!result.ok||data.outcome==='shortfall'||data.outcome==='overpayment'||data.status==='failed'?<CircleAlert size={19}/>:<CircleCheck size={19}/>}</span><div><span className="eyebrow">Local tool result · {executed.args.reference ?? executed.args.settlementId}</span><h3>{summary.title}</h3></div></div><p>{summary.body}</p>
    {executed.name==='reconcile_settlement'&&data&&<div className="breakdown">{[['Gross payments',data.gross],['Processing fees',data.fees],['Expected net',data.expected],['Recorded payout',data.recorded],['Variance',data.variance]].map(([label,amount])=><div key={label}><span>{label}</span><b className={label==='Variance'&&amount?'red-text':''}>{money(amount)}</b></div>)}</div>}
    <div className="next-step"><b>Next step</b><span>{summary.next}</span></div>
    <details><summary><Code2 size={14}/> Tool evidence <span>{executed.name}</span></summary><pre>{JSON.stringify({request:executed,response:result},null,2)}</pre></details></>:<div className="empty-result"><span className="empty-icon"><FileSearch size={25}/></span><strong>Ready to investigate</strong><p>Choose a reference and run a lookup to see the evidence.</p></div>}
  </div>
 </div>;
}
function Assistant({mode,setMode,selection,setSelection}) {
 const [enabled,setEnabled]=useState(false);
 function changeMode(next){setMode(next);}
 return <section className="panel assistant" id="assistant" aria-labelledby="assistant-heading"><div className="panel-head"><div className="assistant-title"><span className="assistant-mark"><Sparkles size={21}/></span><div><h2 id="assistant-heading">Payment assistant</h2><p>Evidence-backed investigations</p></div></div><span className="local-indicator"><span className="dot"/> Prototype</span></div>
 <div className="mode-tabs" role="tablist" aria-label="Assistant mode"><button role="tab" aria-selected={mode==='walkthrough'} className={mode==='walkthrough'?'selected':''} onClick={()=>changeMode('walkthrough')}><Database size={15}/> Local walkthrough</button><button role="tab" aria-selected={mode==='ai'} className={mode==='ai'?'selected':''} onClick={()=>changeMode('ai')}><Sparkles size={15}/> AI Connect</button></div>
 {mode==='walkthrough'?<Walkthrough selection={selection} setSelection={setSelection}/>:<div className="live-panel">
  {!validKey?<><div className="live-notice"><LockKeyhole size={28}/><h3>Live AI connection not configured</h3><p>The genuine TensorPass SDK is included. A valid site key and an approved model access path are needed to send a live question.</p><div className="version"><Code2 size={15}/> AI Connect 0.1.27</div></div><p className="live-footnote">No account or site key has been created. The offline walkthrough remains available.</p><button className="secondary" onClick={()=>changeMode('walkthrough')}>Return to walkthrough</button></>:!enabled?<><div className="live-notice"><ShieldCheck size={27}/><h3>Enable the genuine SDK</h3><p>This may send connection requests to TensorPass and, when you ask a question, pass fictional tool results to your chosen AI provider. Do not enter personal or real payment data.</p></div><button className="primary" onClick={()=>setEnabled(true)}>Enable live mode <ArrowRight size={15}/></button></>:<Suspense fallback={<p>Loading AI Connect…</p>}><Live siteKey={siteKey}/></Suspense>}
 </div>}
 </section>;
}
function App(){
 const [mode,setMode]=useState('walkthrough'); const [selection,setSelection]=useState({name:'reconcile_settlement',ref:'SET-001'});
 function lookup(name,ref){setSelection({name,ref});setMode('walkthrough'); if(innerWidth<1050) requestAnimationFrame(()=>document.getElementById('assistant')?.scrollIntoView({behavior:'smooth',block:'start'}));}
 return <><header className="topbar"><div className="brand"><span className="brand-icon"><Layers3 size={22}/></span><div>Merchant<span className="brand-accent">IQ</span><small>PAYMENT OPERATIONS</small></div></div><div className="top-right"><span className="top-tag"><LockKeyhole size={14}/> Private prototype</span><div className="top-divider"/><span className="avatar">SB</span><div className="user"><b>Shegs Bakare</b><small>Demo workspace</small></div></div></header>
 <main className="page"><div className="welcome"><div><div className="kicker"><span className="dot"/> SYNTHETIC DATA ONLY</div><h1>Payment intelligence</h1><p>Verify payments, track settlements and investigate discrepancies.</p></div><div className="integration"><span className="integration-icon"><Sparkles size={17}/></span><div><b>Built with AI Connect</b><small>TensorPass SDK · 0.1.27</small></div></div></div>
 <div className="metrics"><Metric Icon={Banknote} label="Successful payment volume" value={money(stats.paymentVolume)} note="3 successful payments"/><Metric Icon={ArrowDownToLine} label="Recorded payouts" value={money(stats.recordedPayouts)} note="2 payouts recorded"/><Metric Icon={Clock} label="Pending settlements" value={stats.pendingPayouts.toString().padStart(2,'0')} note="Awaiting payout"/><Metric Icon={CircleAlert} label="Reconciliation exceptions" value={stats.openExceptions.toString().padStart(2,'0')} note="Requires investigation" attention/></div>
 <div className="workspace"><DataPanel onLookup={lookup}/><Assistant {...{mode,setMode,selection,setSelection}}/></div>
 <footer><ShieldCheck size={15}/> Read-only demonstration. No funds can be moved and no real customer records are used.<span>Product prototype · Oluwasegun Bakare</span></footer></main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
