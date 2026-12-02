(function(root){
'use strict';
const copy=v=>JSON.parse(JSON.stringify(v));
const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const dayBefore=d=>new Date(Date.parse(d)-86400000).toISOString().slice(0,10);
const end=m=>new Date(Date.UTC(+m.slice(0,4),+m.slice(5,7),0)).toISOString().slice(0,10);
const money=n=>Math.round((n+Number.EPSILON)*100)/100;
function months(from,to){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(from)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(to)||from>to)throw Error('Välj en sammanhängande period i stigande ordning.');const result=[];for(let m=from;m<=to;){result.push(m);if(result.length>60)throw Error('Välj högst 60 månader.');const d=new Date(m+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+1);m=d.toISOString().slice(0,7);}return result;}
function validate(vs){if(!vs.length)throw Error('Modellunderlag saknas.');const sorted=copy(vs).sort((a,b)=>a.from.localeCompare(b.from));const ids=new Set();for(let i=0;i<sorted.length;i++){const v=sorted[i];if(ids.has(v.id))throw Error('Modell-ID måste vara unikt.');ids.add(v.id);if(!valid(v.from)||!valid(v.to)||v.from>v.to)throw Error('Ogiltig giltighetsperiod.');if(!['flat','maturity'].includes(v.kind)||!['binding','active'].includes(v.basis))throw Error('Okänd modell eller kvalificering.');if(!Number.isFinite(v.rate)||v.rate<0||v.rate>1000000||!Number.isFinite(v.advance)||v.advance<0||v.advance>100||!Number.isFinite(v.minMWh)||v.minMWh<0)throw Error('Kontrollera nivå, förskott och volymgräns.');if(v.kind==='flat'&&v.advance!==0)throw Error('Rak ersättning har inget förskott.');if(i&&dayBefore(v.from)!==sorted[i-1].to)throw Error('Perioderna måste följa varandra utan luckor eller överlapp.');}return sorted;}
function calculate(input,vs,month){
 months(month,month);vs=validate(vs);const stop=end(month),start=month+'-01',issues=[],seen=new Map(),groups=new Map(),items=[];
 for(const row of input){if(!row.id){issues.push('Avtals-ID saknas');continue;}if(seen.has(row.id)){if(JSON.stringify(seen.get(row.id))!==JSON.stringify(row))issues.push('Motstridig dubblett: '+row.id);continue;}seen.set(row.id,row);}
 let approved=0,qualified=0;
 for(const o of seen.values()){
  const issue=t=>issues.push(o.id+': '+t);
  if(!valid(o.approved)){issue('godkännandedatum saknas eller är ogiltigt');continue;}if(o.approved>stop)continue;
  if(!o.partner||!o.product){issue('partner- eller produktkoppling saknas');continue;}
  if((o.binding&&(!valid(o.binding)||o.binding<o.approved))||(o.active&&(!valid(o.active)||!o.binding||o.active<o.binding))||(o.cancelled&&(!valid(o.cancelled)||o.cancelled<o.approved))){issue('ogiltig händelseordning');continue;}
  if(o.cancelled&&o.binding&&o.cancelled<o.binding){issue('bortfall före registrerat bindandedatum');continue;}
  if(o.product!=='trade')continue;
  const approvalVersion=vs.find(v=>o.approved>=v.from&&o.approved<=v.to);
  const eventVersion=vs.find(v=>v.kind==='flat'&&o[v.basis]&&o[v.basis]>=v.from&&o[v.basis]<=v.to);
  const v=approvalVersion?.kind==='maturity'?approvalVersion:(eventVersion||approvalVersion);
  if(!v){issue('godkänd modell saknas för datumet');continue;}
  if(v.requireMandate&&typeof o.mandate!=='boolean'){issue('fullmaktsstatus saknas');continue;}
  if(v.minMWh>0&&!Number.isFinite(o.annualMWh)){issue('årsvolym saknas');continue;}
  const eligible=(!v.requireMandate||o.mandate)&&(!v.minMWh||o.annualMWh>=v.minMWh);
  const event=eligible?o[v.basis]:'';
  if(o.approved.startsWith(month))approved++;
  if(event&&event>=start&&event<=stop)qualified++;
  if(v.kind==='flat'){
   if(event&&event>=start&&event<=stop)items.push({id:o.id,version:v.id,event,cohort:o.approved.slice(0,7),advance:0,extra:v.rate,amount:v.rate});
  }else{
   const key=o.approved.slice(0,7)+'|'+v.id;
   if(!groups.has(key))groups.set(key,{key,version:v.id,month:o.approved.slice(0,7),rate:v.rate,pct:v.advance,orders:[]});
   groups.get(key).orders.push({...o,event});
  }
 }
 const cohorts=[...groups.values()].map(g=>{
  const advanceTotal=money(g.orders.length*g.rate*g.pct/100),before=g.orders.filter(o=>o.event&&o.event<start).length,now=g.orders.filter(o=>o.event&&o.event<=stop).length;
  const advance=g.month===month?advanceTotal:0,previousExtra=money(Math.max(0,before*g.rate-advanceTotal)),extra=money(Math.max(0,now*g.rate-advanceTotal)-previousExtra);
  // Deterministic allocation exposes the cohort delta, not standalone earned entitlement.
  const sorted=g.orders.filter(o=>o.event&&o.event>=start&&o.event<=stop).sort((a,b)=>a.event.localeCompare(b.event)||a.id.localeCompare(b.id));
  let count=before;
  for(const [index,o] of g.orders.entries()){let rowAdvance=g.month===month?money(money((index+1)*g.rate*g.pct/100)-money(index*g.rate*g.pct/100)):0;let rowExtra=0;const pos=sorted.findIndex(r=>r.id===o.id);if(pos>=0)rowExtra=money(Math.max(0,(count+pos+1)*g.rate-advanceTotal)-Math.max(0,(count+pos)*g.rate-advanceTotal));if(rowAdvance||rowExtra)items.push({id:o.id,version:g.version,event:o.event||o.approved,cohort:g.month,advance:rowAdvance,extra:rowExtra,amount:money(rowAdvance+rowExtra)});}
  return {...g,count:g.orders.length,before,now,advanceTotal,advance,extra,previousExtra,remaining:money(Math.max(0,advanceTotal-now*g.rate)),amount:money(advance+extra)};
 });
 const advance=money(cohorts.reduce((s,c)=>s+c.advance,0)),extra=money(items.reduce((s,r)=>s+r.extra,0));
 return {month,approved,qualified,advance:issues.length?null:advance,extra:issues.length?null:extra,amount:issues.length?null:money(advance+extra),cohorts,items,issues};
}
function proposed(state,id,draft){
 const vs=copy(state.approved[id]);if(!vs)throw Error('Okänd partner.');const last=vs[vs.length-1];
 if(!valid(draft.from)||draft.from<=last.from||dayBefore(draft.from)>last.to)throw Error('Ny version måste börja efter senaste versionens start och inom giltighetstiden.');
 const locked=Object.values(state.locks).filter(l=>l.partner===id).map(l=>end(l.month)).sort().at(-1);
 if(locked&&draft.from<=locked)throw Error('Modelländringen får inte beröra låst historik.');
 last.to=dayBefore(draft.from);
 const v={...copy(draft),id:id+'-v'+(vs.length+1),to:draft.to||state.approved[id].at(-1).to,status:'draft'};vs.push(v);return validate(vs);
}
function draftFrom(state,id){const last=state.approved[id].at(-1);const next=new Date(last.from+'T00:00:00Z');next.setUTCDate(1);next.setUTCMonth(next.getUTCMonth()+1);return {...copy(last),from:next.toISOString().slice(0,10)>'2027-01-01'?next.toISOString().slice(0,10):'2027-01-01',rate:money(state.approved[id].at(-1).rate*1.2),status:'draft'};}
function report(state,id,month,mode='approved'){
 const lock=state.locks[id+'|'+month];if(lock)return {...copy(lock.report),locked:true,lockedAt:lock.lockedAt};
 let vs=state.approved[id];if(mode==='proposal'&&state.drafts[id])vs=proposed(state,id,state.drafts[id]);if(mode==='previous'&&state.comparisons[id])vs=state.comparisons[id];
 return {...calculate(state.orders.filter(o=>o.partner===id),vs,month),locked:false};
}
function approve(state,id,actor='Demo: Kraftringen'){
 if(!state.drafts[id])throw Error('Spara ett modellförslag först.');const next=proposed(state,id,state.drafts[id]);
 state.comparisons[id]=copy(state.approved[id]);state.approved[id]=next.map(v=>({...v,status:'approved'}));delete state.drafts[id];state.audit.push({at:new Date().toISOString(),actor,action:'Modell godkänd i demo',partner:id,versions:copy(state.approved[id])});
}
const api={copy,months,end,calculate,validate,proposed,draftFrom,report,approve};if(typeof module!=='undefined')module.exports=api;else root.SharedCommission=api;
})(globalThis);