// Arithmetic and manuscript-exhibit checks only; no strategy replay.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const d=JSON.parse(fs.readFileSync(path.join(__dirname,'DF_AGGREGATE_EVIDENCE.json'),'utf8'));
const close=(x,y,t=1e-10)=>assert.ok(Math.abs(x-y)<=t,x+' != '+y);
const expected4D=[["0","11.47","10.68","-13.43","1.072","10.65","9.30"],["10","11.64","10.37","-12.77","1.115","10.87","9.60"],["15","11.71","10.24","-12.44","1.135","10.96","9.71"],["20","11.78","10.13","-12.15","1.152","11.04","9.82"]];
const expectedC2=[["8.80","8.65","8.81","0.54"],["-0.41","-0.80","-2.33","1.56"],["15.21","15.27","21.93","2.03"],["25.87","25.68","14.66","0.40"],["14.63","14.86","15.77","-0.10"],["-6.82","-6.40","-15.91","1.40"],["13.37","13.29","17.52","4.46"],["11.47","11.94","14.85","5.19"],["24.19","24.82","13.56","4.15"],["9.71","9.43","4.97","3.33"]];
const series=['DF15','DF20','SPY_AGG_60_40','BIL'];
let n=0;
assert.equal(d.schema,'ADAA_DF_AGGREGATE_EVIDENCE_V1');
assert.equal(d.table_4d.length,4);assert.equal(d.table_c2.length,10);assert.equal(d.capital_allocations.length,4);
d.table_4d.forEach((m,i)=>{const r=expected4D[i];assert.equal(m.df_weight_pct,Number(r[0]));
const vals=[m.cagr_10bp_pct,m.volatility_10bp_pct,m.mdd_10bp_pct,m.sharpe_10bp_zero_rate,m.cagr_25bp_pct,m.cagr_50bp_pct];
vals.forEach((v,j)=>{assert.equal(v.toFixed(j===3?3:2),r[j+1]);n++});});
d.table_c2.forEach((r,i)=>{assert.equal(r.year,2017+i);assert.equal(r.partial,i===0||i===9);series.forEach((k,j)=>{assert.equal((100*r[k]).toFixed(2),expectedC2[i][j]);n++});});
d.capital_allocations.forEach((r,i)=>{const w=[0,10,15,20][i];assert.equal(r.df_weight_pct,w);close(r.LAA,.25);close(r.MVAR,.10);close(r.DF,w/100);const scale=(.65-w/100)/.65;for(const k of ['HAA','TFAA'])close(r[k],.15*scale);for(const k of ['BAA','ADM','FAA'])close(r[k],(.35/3)*scale);close(Object.entries(r).filter(([k])=>k!=='df_weight_pct').reduce((v,[,x])=>v+x,0),1);});
const years=(Date.parse(d.period.end)-Date.parse(d.period.initial_mark))/86400000/365.25;
for(const k of series){const wealth=d.table_c2.reduce((v,r)=>v*(1+r[k]),1);close(wealth,d.terminal_wealth[k]);if(k==='DF15'||k==='DF20'){const row=d.table_4d.find(m=>m.df_weight_pct===Number(k.slice(2)));close(100*(wealth**(1/years)-1),row.cagr_10bp_pct);}}
const a=d.table_4d[0],b=d.table_4d[2];assert.deepEqual([b.cagr_10bp_pct-a.cagr_10bp_pct,a.volatility_10bp_pct-b.volatility_10bp_pct,b.mdd_10bp_pct-a.mdd_10bp_pct].map(x=>x.toFixed(2)),['0.24','0.44','0.99']);
assert.deepEqual(d.stress_10bp_pct.flatMap(x=>[x.q4_2018.toFixed(2),x.year_2022.toFixed(2)]),['-4.26','-8.09','-5.15','-6.82']);
console.log('PASS: '+n+' printed table cells; capital allocation, annual compounding, CAGR, marginal and stress comparisons.');
