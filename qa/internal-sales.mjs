import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const dom=new JSDOM(fs.readFileSync('dist/index.html','utf8'),{url:'https://portal.example/',runScripts:'outside-only'}),w=dom.window,d=w.document;
await new Promise(r=>w.addEventListener('load',r,{once:true}));
w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};w.matchMedia=()=>({matches:false,addEventListener(){}});w.confirm=()=>true;
w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};w.HTMLDialogElement.prototype.close=function(){this.open=false;};
for(const n of ['partner-setup','app','partner-crm','commercial','product-facts','partner','partner-commission','product-catalog','partner-orders','prototype-users','customer-services','internal-sales'])w.eval(fs.readFileSync('dist/'+n+'.js','utf8'));
d.dispatchEvent(new w.Event('DOMContentLoaded'));
const P=w.Portal,A=P.prototypeUsers,I=P.internalSales,O=P.orderWorkspace;
const stateBefore=JSON.stringify(P.state.orderWorkspace);
A.signIn('demo-internal');assert.equal(P.role,'internal');assert.equal(I.all().length,130);
assert.equal(d.querySelectorAll('[data-is-stage]').length,5);assert.match(d.querySelector('#nav').textContent,/Försäljningsanalys/);assert.doesNotMatch(d.querySelector('#nav').textContent,/Kickback/);
const count=I.cohort().filter(r=>O.reached(r,'approved')).length;
d.querySelector('[data-is-stage="approved"]').click();assert.equal(P.page,'internal-orders');assert.equal(d.querySelectorAll('[data-is-order]').length,count);
P.go('partner-results');assert.match(d.querySelector('#view').textContent,/Bortfallsorsaker/);assert.match(d.querySelector('#view').textContent,/Ej angiven/);assert.equal(I.costs(I.cohort()).complete,false);
assert.equal(I.eventDate({status:'active',startDate:'2026-01-01'},'active'),'');
assert.equal(I.channel({id:'real',partner:'vast'}),'Ej angiven');
assert.equal(I.commit(m=>m.models.push({})),false);
A.signIn('demo-admin');P.go('partners');d.querySelector('[data-is-partner="vast"]').click();assert.equal(P.page,'partner-detail');
d.querySelector('[data-is-tab="users"]').click();assert.equal(d.querySelectorAll('[data-pu-edit]').length,4);assert.doesNotMatch(d.querySelector('#view').textContent,/Sam Säljledare/);
d.querySelector('[data-is-tab="models"]').click();d.querySelector('[data-is-model]').click();let form=d.querySelector('#is-form');form.elements.title.value='Testmodell';form.elements.from.value='2027-01-01';form.elements.description.value='Fiktiva villkor';
const save=P.save;P.save=()=>false;form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(P.state.internalSales,undefined);assert.match(form.textContent,/Kunde inte spara/);P.save=save;
form.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));assert.equal(P.state.internalSales.models.length,1);assert.equal(P.state.internalSales.models[0].from,'2027-01-01');
I.filters.value='2026-07';I.filters.mode='month';I.filters.partner='vast';I.filters.channel='all';I.filters.category='all';const group=I.cohort();assert.equal(group.length,30);
I.commit(m=>m.costs.push({partner:'vast',month:'2026-07',commission:40000,leads:1000,campaign:2000,other:500}));assert.equal(I.costs(group).total,43500);assert.equal(I.costs(group.slice(0,10)).complete,false);
P.go('partner-results');assert.match(d.querySelector('#view').textContent,/43\s?500/);
I.filters.mode='year';I.filters.value='2026';I.filters.partner='all';P.go('partner-results');d.querySelector('[data-is-examples]').click();assert.equal(I.costs(I.cohort()).complete,true);assert.equal(P.state.internalSales.costs.find(c=>c.partner==='vast'&&c.month==='2026-07').commission,40000);assert.equal(P.state.internalSales.costs.length,6);d.querySelector('[data-is-examples]').click();assert.equal(P.state.internalSales.costs.length,6);assert.ok(I.cohort().some(r=>I.lossReason(r)==='Ånger'));
P.go('kickback');assert.match(d.querySelector('#view').textContent,/Fakturaunderlag/);assert.equal(d.querySelectorAll('[data-is-stage]').length,0);
// Nonconsecutive month selection updates cohort, drilldown and visible period.
I.filters.mode='month';I.filters.value='2026-07';I.filters.selectedMonths=[];P.go('overview');
const change=(selector,value)=>{const el=d.querySelector(selector);el.value=value;el.dispatchEvent(new w.Event('change',{bubbles:true}));};
d.querySelector('[data-period-interval="internal"]').click();
d.querySelector('[data-period-cell="internal"][data-value="2026-07"]').click();
d.querySelector('[data-period-cell="internal"][data-value="2026-09"]').click();d.querySelector('[data-period-apply="internal"]').click();
const expected=I.all().filter(r=>r.status!=='draft'&&['2026-07','2026-08','2026-09'].includes(I.entryDate(r).slice(0,7)));
assert.deepEqual(Array.from(I.cohort(),r=>r.id).sort(),Array.from(expected,r=>r.id).sort());
assert.match(d.querySelector('.is-period-label').textContent,/Juli–september 2026/);
assert.equal(d.querySelector('[data-period-picker="internal"]').open,false);
d.querySelector('[data-is-slice="cohort"]').click();assert.equal(d.querySelectorAll('[data-is-order]').length,expected.length);
P.go('overview');d.querySelector('[data-period-single="internal"]').click();change('[data-period-year="internal"]','2027');d.querySelector('[data-period-cell="internal"][data-value="2027-09"]').click();d.querySelector('[data-period-apply="internal"]').click();
assert.deepEqual(Array.from(I.filters.selectedMonths),['2027-09']);assert.equal(I.cohort().length,0);
d.querySelector('[data-period-mode="internal"][data-mode="year"]').click();d.querySelector('[data-period-cancel="internal"]').click();assert.equal(d.querySelector('[data-period-cell="internal"][data-value="2027-09"]').getAttribute('aria-pressed'),'true');
assert.equal(JSON.stringify(P.state.orderWorkspace),stateBefore);
// Independently verify the order-entry cohort and the first binding event.
const sample=[
 {id:'period-cross',partner:'vast',category:'consumer',channel:'Periodtest',createdAt:'2026-12-31',registeredAt:'2026-12-31',status:'confirmed',confirmedAt:'2027-01-02'},
 {id:'period-same',partner:'vast',category:'consumer',channel:'Periodtest',createdAt:'2027-01-04',registeredAt:'2027-01-04',status:'active',confirmedAt:'2027-01-05',startDate:'2027-01-06'},
 {id:'period-next',partner:'vast',category:'consumer',channel:'Periodtest',createdAt:'2027-01-30',registeredAt:'2027-01-30',status:'confirmed',confirmedAt:'2027-02-01'},
 {id:'period-loss',partner:'vast',category:'consumer',channel:'Periodtest',createdAt:'2027-01-25',registeredAt:'2027-01-25',status:'rejected'},
 {id:'period-other-partner',partner:'syd',category:'business',channel:'Periodtest',createdAt:'2026-12-31',registeredAt:'2026-12-31',status:'confirmed',confirmedAt:'2027-01-02'},
 {id:'period-draft',partner:'vast',category:'consumer',channel:'Periodtest',createdAt:'2027-01-15',status:'draft'}
];
assert.ok(O.mutate(data=>{data.orders.push(...sample);return {ok:true};}).ok);
I.filters.partner='vast';I.filters.channel='Periodtest';I.filters.category='all';I.filters.mode='month';
function verifyPeriod(month,count,bound,started,lost,total,group,other){
 I.filters.value=month;I.filters.selectedMonths=[month];P.go('partner-results');
 const row=d.querySelector('.is-cohort-table tfoot tr');
 assert.deepEqual([...row.cells].slice(0,5).map(c=>c.textContent),['Totalt',count,bound,started,lost].map(String));
 assert.equal(d.querySelector('[data-is-binding-total]').textContent,String(total));
 assert.equal(d.querySelector('[data-is-binding-from-group]').textContent,String(group));
 assert.equal(d.querySelector('[data-is-binding-other]').textContent,String(other));
}
verifyPeriod('2026-12',1,1,0,0,0,0,0);
verifyPeriod('2027-01',3,2,1,1,2,1,1);
verifyPeriod('2027-02',0,0,0,0,1,0,1);
I.filters.channel='all';I.filters.partner='all';

A.signIn('demo-vast-seller-1');assert.equal(I.all().length,0);P.go('internal-orders');assert.equal(P.page,'overview');assert.equal(d.querySelectorAll('[data-is-stage]').length,0);assert.equal(I.commit(()=>{}),false);
A.signIn('demo-customer');assert.equal(P.page,'customer-home');assert.equal(I.all().length,0);
console.log('PASS internal navigation, cohort drilldown, missing dates/costs, channel scope, partner users, model save rollback, and untouched partner/customer views');
dom.window.close();
