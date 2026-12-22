import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';

const droot='dist/',html=fs.readFileSync(droot+'index.html','utf8');
async function boot(saved=[]){
  const dom=new JSDOM(html,{url:'https://demo.example/',runScripts:'outside-only'});
  const w=dom.window,d=w.document;
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.HTMLDialogElement.prototype.close=function(){this.open=false};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  for(const [k,v] of saved)w.localStorage.setItem(k,v);
  for(const el of d.querySelectorAll('script[src]')){
    const name=el.getAttribute('src');
    if(!name.startsWith('vendor/'))w.eval(fs.readFileSync(droot+name,'utf8'));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded'));return {dom,w,d,P:w.Portal};
}
import './estate-twelve.mjs';
const {P,d,w,dom}=await boot(),A=P.prototypeUsers,B=P.moveinContracts,E=P.estatePortfolio,L=w.EstateLifecycle;
let sent=0;
w.fetch=(url,options={})=>{
  // Översikten läser enbart rapportkortet. Behåll spärren mot alla utskick.
  if(url==='/api/market-report.json?view=summary' && (options.method??'GET')==='GET' && options.body==null)
    return Promise.resolve({ok:false,status:404});
  sent++;throw Error('Oväntat anrop');
};
const p='estate1',unit='a2',point='735999000000000103';
const r=()=>P.state.moveinContracts.partners[p],u=()=>E.registry().units.find(x=>x.id===unit);
const manager=()=>A.signIn('demo-estate-manager'),admin=()=>A.signIn('demo-admin');
function ok(result){assert.ok(result.ok,result.message);return result}
function clock(day){admin();ok(P.commerce.setClock(day))}
function change(cmd){return ok(B.lifecycle({...cmd,unit,point},p))}
function answer(l,date,extra={}){return {type:'answer',id:l.id,ref:'REF-'+l.id,date,payer:p,status:'verified',...extra}}
const leg=(i,kind,op)=>r().changes[i].legs.find(l=>l.kind===kind&&(!op||l.op===op));
const evidence=k=>E.contractEvidence(u(),k),move=(orderId,step)=>ok(B.commit({type:'step',orderId,step},p));
const stop={type:'moveout',unit,point,date:'2026-12-23',moveout:{trade:'2026-12-22',network:'2026-12-24'}};
admin();ok(P.commerce.installDemo());clock('2026-12-17');manager();
P.go('estate-home');d.querySelector('[data-estate-out="a2"]').click();
const f=d.querySelector('#estate-change');assert.equal(f.elements.type.value,'moveout');
f.elements.date.value=stop.date;f.elements.moveouttrade.value=stop.moveout.trade;f.elements.moveoutnetwork.value=stop.moveout.network;
const saved=JSON.stringify(P.state),save=P.save;P.save=()=>false;
f.requestSubmit();assert.equal(JSON.stringify(P.state),saved);
P.save=save;f.requestSubmit();
assert.equal(r().changes.length,1);
assert.equal(B.lifecycle(stop,p).ok,false);
assert.equal(E.occupancy(u()).status,'unknown');
assert.equal(evidence('trade').fact.endsOn,null);
assert.equal(B.lifecycle(answer(leg(0,'trade'),'2026-12-22'),p).ok,false);
admin();B.openDesk(p);assert.ok(d.querySelector('[data-answer]'));
const first=answer(leg(0,'trade'),'2026-12-22');
const snapshot=JSON.stringify(P.state);P.save=()=>false;
assert.equal(B.lifecycle(first,p).ok,false);assert.equal(JSON.stringify(P.state),snapshot);P.save=save;
change(first);change(first);assert.equal(r().inbox.history.length,1);
change(answer(leg(0,'network'),'2026-12-24'));
manager();const view={type:'viewing',date:'2026-12-23'};
change(view);assert.equal(r().changes[1].warnings.length,1);
assert.equal(B.lifecycle({...view,unit,point:'735999000000000999'},p).ok,false);
assert.equal(B.lifecycle({...view,unit,point},'syd').ok,false);
const trade=leg(1,'trade'),net=leg(1,'network');
assert.equal(trade.siblingId,net.id);assert.equal(net.payerRequested,p);
admin();
assert.equal(change(answer(net,'2026-12-23',{payer:''})).answer.status,'missing');
assert.equal(B.lifecycle(answer(net,'2026-12-23'),p).ok,false);
assert.equal(r().inbox.history.length,2);
change(answer(trade,'2026-12-23'));
clock('2026-12-22');manager();assert.equal(evidence('trade').meta.holderRole,'tenant');
clock('2026-12-23');manager();
assert.equal(evidence('trade').meta.payerRef,p);assert.equal(evidence('network').meta.holderRole,'tenant');
assert.equal(P.estateFlow.connection(u()),'Underlag saknas');
change({type:'occupancy',status:'vacant',effectiveOn:'2026-12-23',ref:'LEDIG'});
assert.equal(E.occupancy(u()).status,'vacant');
clock('2026-12-24');change(answer(net,'2026-12-25'));
change({type:'supply',status:'connected',effectiveOn:'2026-12-24',ref:'NÄT-01'});
clock('2026-12-25');manager();
for(const k of L.kinds)assert.equal(evidence(k).meta.payerRef,p);
assert.match(P.estateFlow.connection(u()),/Inkopplad/);
const req={type:'register',unit,point,tenant:'K-102',start:'2027-01-21',starts:{trade:'2027-01-23',network:'2027-01-21'},
  product:'Rörligt månadspris',parts:['network','trade'],checked:true,variant:'both'};
ok(B.commit(req,p));
const c=r().cases[0],n=c.orderIds.network,t=c.orderIds.trade;
assert.equal(c.releaseId,r().changes[2].id);assert.equal(leg(2,'network').linkedOrderId,n);
assert.equal(leg(2,'trade').when,'2027-01-22');assert.equal(leg(2,'network').when,'2027-01-20');
admin();for(const id of [n,t]){move(id,'approved');move(id,'confirmation_sent')}
clock('2027-01-12');for(const id of [n,t])move(id,'confirmed');
change(answer(leg(2,'network'),'2027-01-20'));
clock('2027-01-21');move(n,'active');manager();
assert.equal(evidence('network').meta.holderRef,c.customerId);
assert.equal(evidence('trade').meta.holderRef,p);
clock('2027-01-23');
assert.equal(B.commit({type:'step',orderId:t,step:'active'},p).ok,false);
change(answer(leg(2,'trade'),'2027-01-22'));move(t,'active');manager();
assert.equal(E.occupancy(u()).status,'vacant');
change({type:'occupancy',status:'occupied',effectiveOn:'2027-01-23',ref:'IN'});
for(const k of L.kinds)assert.equal(evidence(k).meta.holderRef,c.customerId);
const history=JSON.stringify(r());
clock('2026-12-23');manager();
assert.equal(evidence('trade').meta.holderRef,p);assert.equal(evidence('network').meta.holderRole,'tenant');
assert.equal(P.estateFlow.connection(u()),'Underlag saknas');
assert.equal(E.occupancy(u()).status,'vacant');assert.equal(JSON.stringify(r()),history);
assert.equal(B.lifecycle({...stop,date:'2027-02-01'},p).ok,false);
clock('2026-12-16');manager();P.go('estate-home');
assert.doesNotMatch(d.querySelector('#view').textContent,/Uppsagt|Beställt:/);
clock('2027-01-23');manager();
const raw=Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]);
const re=await boot(raw);re.P.prototypeUsers.signIn('demo-estate-manager');
assert.equal(JSON.stringify(re.P.state.moveinContracts.partners[p]),history);
assert.equal(re.P.estatePortfolio.occupancy(u()).status,'occupied');
assert.equal(re.P.estatePortfolio.contractEvidence(u(),'trade').meta.holderRef,c.customerId);
// Ett avslag får följas av en ny beställning för endast den saknade delen.
const newOut={type:'moveout',date:'2027-02-01'};
change(newOut);
const rejected=leg(3,'trade');
admin();change({type:'answer',id:rejected.id,status:'rejected'});
manager();P.go('estate-home');d.querySelector('[data-estate-unit="a2"]').click();
const retry=d.querySelector('[data-retry-leg]');assert.ok(retry);retry.requestSubmit();
assert.equal(r().changes[4].legs.length,1);assert.equal(r().changes[4].legs[0].kind,'trade');
assert.equal(r().changes[4].retryOf,rejected.id);
assert.equal(B.lifecycle({...newOut,unit,point,retry:rejected.id},p).ok,false);
assert.equal(E.contractEvidence(u(),'trade').meta.holderRef,c.customerId);
assert.equal(sent,0);
re.dom.window.close();dom.window.close();
console.log('PASS sammanhängande portalflöde, åtkomst, separata datum, överlapp, betalare, fysisk status, sparfel, testklocka och omladdning.');
