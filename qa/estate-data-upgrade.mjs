import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';

const dom=new JSDOM(fs.readFileSync('dist/index.html','utf8'),{url:'https://demo.example/',runScripts:'outside-only'});
const w=dom.window, d=w.document;
await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=()=>{};
w.matchMedia=()=>({matches:false,addEventListener(){}});
w.HTMLDialogElement.prototype.close=function(){this.open=false};
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
for(const script of d.querySelectorAll('script[src]')) {
  if(!script.getAttribute('src').startsWith('vendor/'))w.eval(fs.readFileSync('dist/'+script.getAttribute('src'),'utf8'));
}
d.dispatchEvent(new w.Event('DOMContentLoaded'));
const P=w.Portal, click=selector=>{const button=d.querySelector(selector);assert.ok(button,selector);button.click()};


const A=P.prototypeUsers,E=P.estatePortfolio,C=w.EstateContracts;
A.signIn('demo-estate-manager');
let r=E.registry();assert.equal(r.version,2);assert.equal(r.buildings[0].networkOwner.name,'Exempelnät AB');assert.equal(r.buildings[1].networkOwner.name,'Södra Testnät AB');
assert.equal(E.contractStatus(r.units[0],'network').label,'Aktivt avtal');
assert.match(E.overview(),/Fastighetsägare: Exempelfastigheter AB/);
assert.match(E.overview(),/Hyresgäst: Alex Exempel/);
assert.match(E.overview(),/Robin Exempel ansvarar själv/);
assert.match(E.overview(),/Avtalspart okänd/);
assert.equal(E.contractStatus(r.units[2],'trade').source,'unknown');
assert.equal(E.upgradeTestData().ok,false);
const savedFact={contractId:'saved-contract',status:'active',endsOn:null,updatedAt:'2026-12-01T10:00:00Z'};
P.state.estateContractFacts={estate1:{a2:{network:savedFact}}};
P.state.estateContractMeta={estate1:{a2:{network:{quality:'verified',holderRole:'landlord',holderName:'Sparad Ägare AB'},trade:{quality:'tenant_managed',responsibleName:'Sparad Hyresgäst'}}}};
assert.equal(E.contractStatus(r.units[1],'trade').label,'Okänd status – hyresgästen ansvarar själv');
assert.match(E.overview(),/Fastighetsägare: Sparad Ägare AB/);
assert.doesNotMatch(E.overview(),/Alex Exempel/,'Do not fill holder names from demo when saved evidence exists');
A.signIn('demo-admin');
const original=P.orderWorkspace.data();P.state.orderWorkspace=JSON.parse(JSON.stringify(original));
const historical=P.state.orderWorkspace.orders.find(o=>o.status!=='draft');delete historical.priceSnapshot;delete historical.customerSnapshot;delete historical.channel;
const registeredBefore=JSON.stringify(historical.statusHistory),channelBefore=P.internalSales.channel(historical);
P.state.estateRegistry={estate1:{buildings:[{id:'building-0',address:'Exempelgatan 4',city:'Lund',postcode:'222 22'},{id:'custom',address:'Egen fastighet',city:'Malmö',postcode:'20000',networkOwner:{name:'Bevarat Nät AB',source:'manual'}}],units:[{id:'a2',building:'building-0',number:'1002',initial:'tenant'},{id:'custom-unit',building:'custom',number:'1001',initial:'unknown'}]}};
const before=JSON.stringify(P.state),save=P.save;P.save=()=>false;
assert.equal(E.upgradeTestData().ok,false);assert.equal(JSON.stringify(P.state),before);
P.save=save;assert.equal(E.upgradeTestData().ok,true);
assert.equal(P.state.estateRegistry.estate1.version,2);
assert.equal(P.state.estateRegistry.estate1.buildings[1].networkOwner.name,'Bevarat Nät AB');
assert.equal(P.state.estateRegistry.estate1.units[1].contracts.trade.fact,null);
assert.deepEqual(JSON.parse(JSON.stringify(P.state.estateContractFacts.estate1.a2.network)),savedFact);
const updated=P.state.orderWorkspace.orders.find(o=>o.id===historical.id);
assert.equal(updated.priceSnapshot,null);assert.equal(updated.customerSnapshot,null);assert.equal(updated.channel,channelBefore);assert.equal(JSON.stringify(updated.statusHistory),registeredBefore);
const upgraded=JSON.stringify(P.state);assert.equal(E.upgradeTestData().ok,true);assert.equal(JSON.stringify(P.state),upgraded,'Upgrade is idempotent');
const stored=JSON.parse(w.localStorage.getItem('partnerlabb.portal.v2'));
assert.equal(stored.demoDataVersion,2);assert.equal(stored.estateRegistry.estate1.buildings[1].networkOwner.name,'Bevarat Nät AB');
A.signIn('demo-estate-manager');P.go('overview');assert.match(d.querySelector('#view').textContent,/Bevarat Nät AB/);
// Names are text, not markup; unknown data must never assert an actual holder.
assert.equal(C.holder(savedFact,{quality:'tenant_managed',responsibleName:'Robin'},'2026-12-02').name,null);
assert.equal(C.holder(savedFact,{quality:'verified',holderRole:'tenant'},'2026-12-02').label,'Hyresgäst: namn saknas');
A.signOut();assert.equal(E.upgradeTestData().ok,false);
dom.window.close();console.log('PASS legacy schema upgrade, independent contract holders, tenant-managed unknowns, grid owners, preservation, idempotency, save rollback and roles');
