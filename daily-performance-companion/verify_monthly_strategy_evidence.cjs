// Independent monthly-return reconciliation; Node.js standard library only.
const fs = require("node:fs");
const path = require("node:path");
function verify(d){
 let n=0,max=0,records=0;const check=(v,msg)=>{if(!v)throw Error(msg)};const eq=(x,y,label)=>{const e=Math.abs(x-y);check(Number.isFinite(x)&&Number.isFinite(y)&&e<1e-8,`${label}: ${x} != ${y}`);n++;max=Math.max(max,e)};const months=(year,month,count)=>Array.from({length:count},(_,i)=>{const m=year*12+month-1+i;return `${Math.floor(m/12)}-${String(m%12+1).padStart(2,"0")}`});
 const calc=y=>{let mu=y.reduce((s,v)=>s+v,0)/y.length,sd=Math.sqrt(y.reduce((s,v)=>s+(v-mu)**2,0)/(y.length-1)),w=1,peak=1,mdd=0;for(const r of y){check(Number.isFinite(r)&&r>-1,"Invalid monthly return");w*=1+r;peak=Math.max(peak,w);mdd=Math.min(mdd,w/peak-1)}return {cagr:Math.expm1(y.reduce((s,v)=>s+Math.log1p(v),0)*12/y.length),vol:sd*Math.sqrt(12),sharpe:mu/sd*Math.sqrt(12),mdd}};
 check(d.omission.length===8&&d.standalone.length===3&&Object.keys(d.fx).length===4,"Portfolio roster mismatch");check(d.pairwise.length===21&&d.matched_decisions.length===5,"Decision roster mismatch");
 const m=months(2017,5,110);
 for(const p of [...d.omission,...d.standalone]){const s=p.monthly_net25;check(s.length===110&&s.every((x,i)=>x.holding_month===m[i]&&Number.isFinite(x.one_way_turnover)&&x.one_way_turnover>=0&&Number.isFinite(x.net_return)),"Invalid broader path");records+=s.length;for(const cost of [10,25,50]){const y=s.map(x=>x.net_return+2*(25-cost)/10000*x.one_way_turnover),q=calc(y),v=p.metrics[cost],label=p.portfolio+" "+cost;eq(q.cagr*100,v.cagr_pct,label+" CAGR");eq(q.vol*100,v.annualized_vol_pct,label+" volatility");eq(q.sharpe,v.sharpe,label+" Sharpe");eq(1200*s.reduce((z,x)=>z+x.one_way_turnover,0)/s.length,v.annualized_one_way_turnover_pct,label+" turnover");eq(100*Math.min(...Array.from({length:51},(_,i)=>calc(y.slice(i,i+60)).cagr)),v.worst_60m_annualized_pct,label+" worst 60m")}}
 return {monthly_records:records,independent_metrics:n,max_absolute_error:max,scope:"Monthly strategy-return arithmetic only; FX, daily MDD and decision statistics remain source-reported."}
}
const d=JSON.parse(fs.readFileSync(path.join(__dirname,"monthly_strategy_evidence.json"),"utf8"));
console.log(JSON.stringify(verify(d),null,2));
