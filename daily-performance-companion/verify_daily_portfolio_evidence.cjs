// Independent daily portfolio-path arithmetic (Node.js standard library only).
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),crypto=require('node:crypto');
const root=__dirname, sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function verify(d,legacy){
 let checks=0,maxError=0,marks=0,paths=0,terminalChecks=0;
 const requireOk=(v,m)=>{if(!v)throw Error(m)};
 const equal=(a,b,label)=>{if(a===null&&b===null){checks++;return;}const e=Math.abs(a-b);requireOk(a!==null&&b!==null&&Number.isFinite(a)&&Number.isFinite(b)&&e<1e-8,`${label}: ${a} != ${b}`);checks++;maxError=Math.max(maxError,e)};
 const mean=a=>a.reduce((s,x)=>s+x,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-1))};
 requireOk(d.status==='DERIVED_PORTFOLIO_EVIDENCE','Scope');
 requireOk(d.paths.length===104&&Object.keys(d.calendars).length===3,'Roster');
 const seen=new Set();
 for(const [id,dates] of Object.entries(d.calendars)){requireOk(id===sha(dates.join(',')).slice(0,16),'Calendar identity');requireOk(dates.every((x,i)=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&(!i||dates[i-1]<x)),'Calendar order');}
 let bilReferenceNotRecomputed=0; const rfMap=null;
 const old=new Map([...legacy.omission,...legacy.standalone].map(x=>[x.portfolio,x]));const rename={'MOM12_TOP4':'12-month momentum','MOM13612_TOP4':'Multiple-horizon momentum'};
 for(const p of d.paths){
  const label=[p.group,p.portfolio,p.cost].join('/');requireOk(!seen.has(label),'Duplicate path '+label);seen.add(label);const v=p.nav,t=d.calendars[p.calendar];requireOk(!!t&&v.length===t.length&&v.length>2&&v.every(x=>Number.isFinite(x)&&x>0),'NAV '+label);equal(v[0],1-p.initial_fee,label+' funding mark');
  const r=[],rf=[];if(p.initial_fee!==0){r.push(v[0]-1);rf.push(0)}
  for(let i=1;i<v.length;i++){r.push(v[i]/v[i-1]-1);if(p.risk_free==='zero'){rf.push(0)}else{requireOk(p.risk_free==='daily BIL adjusted return','Risk-free convention');rf.push(0)}}
  const ex=r.map((x,i)=>x-rf[i]),s=sd(r),es=sd(ex),years=(Date.parse(t.at(-1))-Date.parse(t[0]))/86400000/365.25;requireOk(years>0,'Year support');let peak=1,min=0,ss=0,longest=0,n=0;
  for(const w of v){peak=Math.max(peak,w);const dd=w/peak-1;min=Math.min(min,dd);ss+=dd*dd;n=dd<-1e-12?n+1:0;longest=Math.max(longest,n)}
  const c=Math.expm1(Math.log(v.at(-1))/years),m={CAGR:c,vol:s*Math.sqrt(252),Sharpe_rf0:s>1e-15?mean(r)*Math.sqrt(252)/s:null,Sharpe_reference:es>1e-15?mean(ex)*Math.sqrt(252)/es:null,MDD:min,Calmar:min<0?c/Math.abs(min):null,Ulcer:Math.sqrt(ss/v.length),longest_underwater_sessions:longest,terminal_wealth:v.at(-1),return_count:r.length};
  for(const k of Object.keys(m)){if(k==='Sharpe_reference'&&p.risk_free==='daily BIL adjusted return'){bilReferenceNotRecomputed++;continue;}equal(m[k],p.metrics[k],`${label} ${k}`);}
  if(p.group==='seven_strategy_omission'||p.group==='matched_forecast_momentum'){
   const q=old.get(rename[p.portfolio]??p.portfolio);if(q){const bp=Number(p.cost);const w=q.monthly_net25.reduce((acc,x)=>acc*(1+x.net_return+2*(25-bp)/10000*x.one_way_turnover),1);equal(w,v.at(-1),label+' original monthly terminal wealth');terminalChecks++;}
  }
  marks+=v.length;paths++;
 }
 requireOk(marks===378700,'Observation count');requireOk(terminalChecks===33,'Legacy terminal check count '+terminalChecks);
 return {status:'PASS',daily_paths:paths,daily_marks:marks,independent_checks:checks,legacy_terminal_wealth_checks:terminalChecks,source_reported_BIL_excess_Sharpe:bilReferenceNotRecomputed,max_absolute_error:maxError,scope:'Admitted derived portfolio arithmetic; excluded benchmark/FX paths and BIL-excess Sharpe are source-reported; no model replay or raw data validation.'};
}
if(require.main===module){
 const idx=JSON.parse(fs.readFileSync(path.join(root,'DAILY_METRIC_INDEX.json'),'utf8'));const bytes=fs.readFileSync(path.join(root,'daily_portfolio_evidence.json.gz'));if(sha(bytes)!==idx.payload_sha256)throw Error('Payload SHA256 mismatch');const d=JSON.parse(zlib.gunzipSync(bytes));const old=JSON.parse(fs.readFileSync(path.join(root,'monthly_strategy_evidence.json'),'utf8'));const report=verify(d,old);
 if(idx.metrics.length!==148||idx.manuscript_sha256!==d.manuscript_sha256)throw Error('Metric index identity');const pathsByKey=new Map(d.paths.map(p=>[[p.group,p.portfolio,p.cost].join('/'),p]));for(const p of idx.metrics){const q=pathsByKey.get([p.group,p.portfolio,p.cost].join('/'));if(!!q!==p.daily_path_included||(q&&JSON.stringify(p.metrics)!==JSON.stringify(q.metrics)))throw Error('Metric index parity');}
 const a=JSON.parse(fs.readFileSync(path.join(root,'ADAA_ANNUAL_RETURN_EVIDENCE.json'),'utf8'));if(a.source_manuscript_sha256!==d.manuscript_sha256)throw Error('Annual paper identity');const keys=['ADAA_historical','ADAA_equal20','Sleeve_HAA','Benchmark_60_40_SPY_IEF'];const paths=keys.map(k=>d.paths.find(p=>p.group==='five_strategy_core'&&p.portfolio===k&&p.cost==='10'));if(paths.some(p=>!p||p.calendar!==paths[0].calendar||p.initial_fee!==0))throw Error('Annual support');const dates=d.calendars[paths[0].calendar];let prev=0,checks=0;const wealth=[1,1,1,1,1];if(a.annual.length!==19)throw Error('Annual rows');
 for(let n=0;n<19;n++){const year=2008+n,r=a.annual[n],end=dates.findLastIndex(t=>t.startsWith(String(year)));if(r.year!==year||r.partial!==(year===2008||year===2026)||r.start!==dates[prev]||r.end!==dates[end]||end<=prev)throw Error('Annual boundary');for(let k=0;k<4;k++){let got=r.returns[keys[k]];if(Math.abs(got-(paths[k].nav[end]/paths[k].nav[prev]-1))>1e-12)throw Error('Annual cell');wealth[k]*=1+got;checks++;}wealth[4]*=1+r.returns.Benchmark_SPY;prev=end;}
 if(prev!==dates.length-1)throw Error('Annual coverage');for(let k=0;k<4;k++)if(Math.abs(wealth[k]-paths[k].nav.at(-1))>1e-12||Math.abs(wealth[k]-a.terminal_wealth[keys[k]])>1e-12)throw Error('Annual compound');if(Math.abs(wealth[4]-a.terminal_wealth.Benchmark_SPY)>1e-12)throw Error('SPY summary compound');const bm=idx.metrics.find(p=>p.portfolio==='Benchmark_SPY'&&p.cost==='10');if(!bm||Math.abs(wealth[4]-bm.metrics.terminal_wealth)>1e-12)throw Error('SPY summary index');report.annual_return_checks=checks;report.annual_terminal_wealth_checks=4;report.SPY_summary_compounding_checks=1;console.log(JSON.stringify(report,null,2));}
module.exports={verify};
