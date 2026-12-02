(function(root){
const months=Array.from({length:12},(_,i)=>`2026-${String(i+1).padStart(2,'0')}`);
const partners=[{id:'f1',name:'Sund Dialog',type:'Face2face',kind:'maturity',rate:1500,advance:80,basis:'binding'},{id:'f2',name:'Kustens Säljteam',type:'Face2face',kind:'maturity',rate:1500,advance:80,basis:'binding'},{id:'b1',name:'Nordljus Rådgivning',type:'Företagsrådgivare',kind:'flat',rate:500,advance:0,basis:'binding'},{id:'b2',name:'Björk Energidialog',type:'Företagsrådgivare',kind:'flat',rate:650,advance:0,basis:'binding'},{id:'e1',name:'Lindgården Fastigheter',type:'Fastighetspartner',kind:'flat',rate:300,advance:0,basis:'active'},{id:'e2',name:'Ängsrum Bostäder',type:'Fastighetspartner',kind:'flat',rate:350,advance:0,basis:'active'}];
function addMonth(date,n){const d=new Date(date+'T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+n);return d.toISOString().slice(0,10)}
const orders=partners.flatMap((p,pi)=>months.flatMap((m,mi)=>Array.from({length:14+((mi*7+pi*3)%19)},(_,i)=>{const approved=m+'-'+String(3+i%20).padStart(2,'0');const binding=i%11===0?'':addMonth(approved,i%5===0?2:i%3===0?1:0);return {id:`DEMO-${p.id}-${mi+1}-${i+1}`,partner:p.id,approved,binding,active:binding?addMonth(binding,1):'',lost:i%11===0};})));
function baseline(p){return {id:`${p.id}-v1`,name:'Grundmodell 2026',from:'2026-01-01',to:'2026-12-31',kind:p.kind,rate:p.rate,advance:p.advance,basis:p.basis,status:'Granskad i demo'}}
function versions(p){return [{...baseline(p),to:'2026-06-30'},{...baseline(p),id:`${p.id}-v2`,name:'Ny nivå från juli',from:'2026-07-01',rate:p.rate*1.2,status:'Förslag'}]}
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function validate(vs){if(new Set(vs.map(v=>v.id)).size!==vs.length)throw Error('Varje modellversion måste ha ett unikt ID.');if(!vs.length)throw Error('Minst en modellversion krävs.');if(vs.some(v=>v.kind!==vs[0].kind||v.basis!==vs[0].basis))throw Error('Använd samma modelltyp och kvalificeringsgrund inom en serie.');const sorted=[...vs].sort((a,b)=>a.from.localeCompare(b.from));for(let i=0;i<sorted.length;i++){const v=sorted[i];if(!validDate(v.from)||!validDate(v.to)||v.from>v.to)throw Error('Ange giltiga datum i stigande ordning.');if(!Number.isFinite(v.rate)||v.rate<0||!Number.isFinite(v.advance)||v.advance<0||v.advance>100)throw Error('Nivån måste vara minst 0 kr och förskottet 0–100 %.');if(!['flat','maturity'].includes(v.kind)||!['binding','active'].includes(v.basis))throw Error('Okänd modell eller kvalificeringsgrund.');if(i){const next=new Date(sorted[i-1].to+'T00:00:00Z');next.setUTCDate(next.getUTCDate()+1);if(next.toISOString().slice(0,10)!==v.from)throw Error('Giltighetsperioderna måste följa varandra utan luckor eller överlapp.');}}return sorted}
// Calendar helpers are independent of the finite 2026 demo dataset.
const validMonth=m=>typeof m==='string'&&/^\d{4}-(0[1-9]|1[0-2])$/.test(m)&&m>='0001-01';
function monthRange(from,to){
 if(!validMonth(from)||!validMonth(to)||from>to)throw Error('Välj giltiga månader där från inte är efter till.');
 const index=m=>Number(m.slice(0,4))*12+Number(m.slice(5))-1;
 const first=index(from),last=index(to);
 if(last-first>=1200)throw Error('Välj högst 100 år per rapport.');
 return Array.from({length:last-first+1},(_,i)=>`${String(Math.floor((first+i)/12)).padStart(4,'0')}-${String((first+i)%12+1).padStart(2,'0')}`);
}
function shiftDay(day,n){const d=new Date(day+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function appendVersion(vs,next){
 const result=validate(vs).map(v=>({...v})),last=result.at(-1);
 if(!validDate(next.from)||next.from<=last.from||next.from>shiftDay(last.to,1))throw Error('Starta inom sista versionen eller dagen efter dess slut, utan lucka.');
 if(next.to<last.to)throw Error('Den nya versionen får inte förkorta modellseriens täckning.');
 last.to=shiftDay(next.from,-1);result.push({...next});return validate(result);
}
function calculate(input,vs,month){if(!validMonth(month))throw Error('Ogiltig månad');validate(vs);const end=month+'-31',prev=month+'-01';const seen=new Map();let duplicate=0;for(const o of input){if(seen.has(o.id)){if(JSON.stringify(seen.get(o.id))!==JSON.stringify(o))throw Error('Motstridiga dubbletter: '+o.id);duplicate++;}else seen.set(o.id,o)}const rows=[...seen.values()];const groups=new Map(),items=[];let approved=0,qualified=0;for(const o of rows){if(!validDate(o.approved)|| (o.binding&&(!validDate(o.binding)||o.binding<o.approved))||(o.active&&(!validDate(o.active)||!o.binding||o.active<o.binding)))throw Error('Saknat eller felaktigt händelsedatum: '+o.id);if(o.approved>end)continue;if(o.approved.startsWith(month))approved++;
// Each order selects exactly one model. Maturity retains approval-date version;
// flat compensation uses its qualifying event date, including mid-month changes.
const matches=vs.filter(v=>{const d=v.kind==='maturity'?o.approved:o[v.basis];return d&&d>=v.from&&d<=v.to});if(matches.length>1)throw Error('Modellbyte ger dubbla kvalificeringsgrunder för '+o.id+'. Behåll modelltyp och datumgrund i en sammanhängande serie.');const v=matches[0];if(!v){if(vs[0].kind==='maturity'||(o[vs[0].basis]&&o[vs[0].basis]<=end))throw Error('Ingen modell täcker avtalet '+o.id+' på '+(vs[0].kind==='maturity'?o.approved:o[vs[0].basis])+'. Lägg till en sammanhängande modellversion för datumet.');continue}const event=o[v.basis];if(event&&event.startsWith(month))qualified++;
if(v.kind==='flat'){if(event&&event.startsWith(month))items.push({id:o.id,version:v.id,cohort:o.approved.slice(0,7),event,advance:0,extra:v.rate,amount:v.rate});continue;}
const key=o.approved.slice(0,7)+'|'+v.id;if(!groups.has(key))groups.set(key,{key,month:o.approved.slice(0,7),version:v.id,rate:v.rate,pct:v.advance,orders:[]});groups.get(key).orders.push(o);}
const cohorts=[...groups.values()].map(g=>{const v=vs.find(v=>v.id===g.version);const count=g.orders.length,advanceTotal=Math.round(count*g.rate*g.pct)/100;const before=g.orders.filter(o=>o[v.basis]&&o[v.basis]<prev).length,now=g.orders.filter(o=>o[v.basis]&&o[v.basis]<=end).length;const previousExtra=Math.max(0,before*g.rate-advanceTotal),extra=Math.max(0,now*g.rate-advanceTotal)-previousExtra,advance=g.month===month?advanceTotal:0;return {...g,count,before,now,advanceTotal,advance,extra,previousExtra,remaining:Math.max(0,advanceTotal-now*g.rate),amount:advance+extra}});
const advance=cohorts.reduce((s,g)=>s+g.advance,0),extra=cohorts.reduce((s,g)=>s+g.extra,0)+items.reduce((s,g)=>s+g.extra,0);return {month,approved,qualified,advance,extra,amount:Math.round((advance+extra)*100)/100,cohorts,items,duplicate};}
function snapshot(p,vs,m,input=orders.filter(o=>o.partner===p.id),report=calculate(input,vs,m)){return JSON.parse(JSON.stringify({id:`DEMO-${p.id}-${m}`,partner:p.id,partnerName:p.name,month:m,lockedAt:'2026-07-03T09:00:00Z',versions:vs,orders:input.filter(o=>o.approved<=m+'-31').map(o=>({...o,binding:o.binding<=m+'-31'?o.binding:'',active:o.active<=m+'-31'?o.active:''})),report}));}
// Locked approval cohorts retain their own rules during later settlements.
// Simulation still uses the freely editable proposal; reports use this function.
function calculateReport(input,vs,month,snapshots={},partner){
 const locked=snapshots[partner+'|'+month];
 if(locked)return {...locked.report,locked:true,snapshot:locked};
 const previous=Object.values(snapshots).filter(s=>s.partner===partner&&s.month<month);
 const frozen=new Map(),paidFlat=new Set();
 for(const snap of previous){
  for(const item of snap.report.items)paidFlat.add(item.id);
  for(const g of snap.report.cohorts){
   if(g.month!==snap.month)continue;
   const rule=g.rule||snap.versions.find(v=>v.id===g.version);
   if(!rule)throw Error('Modellparametrar saknas i låst underlag '+snap.id);
   for(const o of g.orders)frozen.set(o.id,{order:snap.orders.find(saved=>saved.id===o.id)||o,rule,cohort:g.key});
  }
 }
 const groups=new Map(),fresh=[];
 for(const o of input){
  const pin=frozen.get(o.id);
  if(pin){
   if(!groups.has(pin.cohort))groups.set(pin.cohort,{rule:pin.rule,orders:[]});
   groups.get(pin.cohort).orders.push({...o,approved:pin.order.approved});
  }else if(!paidFlat.has(o.id))fresh.push(o);
 }
 // Missing members would change the guaranteed advance denominator: stop, don't invent a settlement.
 for(const id of frozen.keys())if(!input.some(o=>o.id===id))throw Error('Avtal från låst förskottsunderlag saknas: '+id);
 const result=calculate(fresh,vs,month);result.rules=vs.map(v=>({...v}));
 for(const g of result.cohorts)g.rule={...vs.find(v=>v.id===g.version)};
 for(const group of groups.values()){
  const r=calculate(group.orders,[group.rule],month);
  for(const g of r.cohorts)g.rule={...group.rule};
  for(const key of ['approved','qualified','advance','extra','amount','duplicate'])result[key]+=r[key];
  result.cohorts.push(...r.cohorts);result.items.push(...r.items);
  if(!result.rules.some(v=>JSON.stringify(v)===JSON.stringify(group.rule)))result.rules.push({...group.rule});
 }
 result.amount=Math.round(result.amount*100)/100;result.locked=false;return result;
}
function lockReport(p,vs,month,input,snapshots){
 if(snapshots[p.id+'|'+month])throw Error('Månaden är redan låst.');
 const report=calculateReport(input,vs,month,snapshots,p.id);
 const snap=snapshot(p,report.rules,month,input,report);
 return JSON.parse(JSON.stringify(snap));
}
function initial(){const state={revision:0,versions:{},snapshots:{},localRates:{},audit:[]};partners.forEach(p=>{state.versions[p.id]=versions(p);state.localRates[p.id]=p.rate;months.slice(0,6).forEach(m=>state.snapshots[p.id+'|'+m]=snapshot(p,[baseline(p)],m));});return state;}
const api={monthRange,validMonth,shiftDay,appendVersion,calculateReport,lockReport,months,partners,orders,baseline,versions,calculate,validate,snapshot,initial};if(typeof module!=='undefined')module.exports=api;else root.Model=api;
})(globalThis);
