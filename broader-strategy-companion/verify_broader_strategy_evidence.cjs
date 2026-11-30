// Reconcile monthly derived portfolio records, not underlying strategies.
// Node.js standard library only; no network calls.
const fs = require("node:fs");
const path = require("node:path");
function verify(d) {
  function check(ok,message) { if(!ok) throw Error(message); }
  check(d.scope.common_holding_intervals===110 && d.scope.cost_bps_per_dollar_bought_or_sold===25,"Scope mismatch");
  check(d.pairwise.length===21 && d.matched_decisions.length===5 && d.risk_matched_differences.length===3 && d.omission.length===8 && d.standalone_matched_comparison.length===3,"Roster mismatch");
  const months=Array.from({length:110},(_,i)=>{const m=2017*12+4+i;return `${Math.floor(m/12)}-${String(m%12+1).padStart(2,"0")}`});
  let count=0,maxError=0,records=0;
  function eq(a,b) {const e=Math.abs(a-b);check(Number.isFinite(a)&&Number.isFinite(b)&&e<1e-8,`Metric mismatch: ${a} vs ${b}`);count++;maxError=Math.max(maxError,e);}
  for (const [rows,standalone] of [[d.omission,false],[d.standalone_matched_comparison,true]]) {
    for (const p of rows) {
      const s=p.monthly_net_returns;
      check(s.length===110&&s.every((x,i)=>x.holding_month===months[i]&&Number.isFinite(x.net_return)&&x.net_return>-1&&Number.isFinite(x.one_way_turnover)&&x.one_way_turnover>=0),"Invalid monthly records");
      records+=s.length;
      const y=s.map(x=>x.net_return),mu=y.reduce((a,b)=>a+b,0)/110,sd=Math.sqrt(y.reduce((a,b)=>a+(b-mu)**2,0)/109);
      const annual=x=>100*Math.expm1(x.reduce((a,b)=>a+Math.log1p(b),0)*12/x.length);
      eq(annual(y),p.cagr_pct);eq(Math.sqrt(12)*mu/sd,standalone?p.sharpe_rf0:p.sharpe);
      if(!standalone){eq(1200*s.reduce((a,b)=>a+b.one_way_turnover,0)/110,p.annualized_one_way_turnover_pct);eq(Math.min(...Array.from({length:51},(_,i)=>annual(y.slice(i,i+60)))),p.worst_60m_annualized_pct);}
    }
  }
  return {monthly_records:records,independent_metrics:count,max_absolute_error:maxError,scope:"Daily drawdown, decision distances, correlations, exposures and risk-matched differences are reported derived results, not independently reconstructed."};
}
const data = JSON.parse(fs.readFileSync(path.join(__dirname, "broader_strategy_evidence.json"), "utf8"));
console.log(JSON.stringify(verify(data), null, 2));
