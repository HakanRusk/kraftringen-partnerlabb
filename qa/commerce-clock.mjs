import assert from 'node:assert/strict';
import {boot} from './commerce-fixture.mjs';

const {dom,w,d,P}=boot(),A=P.prototypeUsers,C=P.commerce,O=P.orderWorkspace,I=P.internalSales;
A.signIn('demo-admin');
assert.equal(C.installDemo().ok,true);
const stored=JSON.stringify(O.data());
const dec='2026-12',jan='2027-01',feb='2027-02';
const setDay=day=>assert.equal(C.setClock(day).ok,true,day);
const round=n=>Math.round(n*100)/100;
const sum=(rows,key)=>rows.reduce((total,row)=>total+row[key],0);
const format=n=>new Intl.NumberFormat('sv-SE',{maximumFractionDigits:1}).format(n);
const expected=[
  // Datum, decemberkohortens bindande/start/bortfall/provision, januarikohortens dito,
  // bindanden med händelsedatum i januari samt rapporterad månadsprovision per partner.
  ['2026-12-15',[18,0,0,12600],null,0,[[9600,3000,0],[0,0,0],[0,0,0]]],
  ['2027-01-01',[18,0,3,12600],null,0,[[9600,3000,0],[0,0,0],[0,0,0]]],
  ['2027-01-20',[21,15,3,15500],[18,0,3,12600],21,[[9600,3000,0],[10500,3500,1500],[0,0,0]]],
  ['2027-02-20',[21,15,3,15500],[21,15,3,15500],21,[[9600,3000,0],[10500,3500,1500],[900,500,1500]]],
  ['2027-03-31',[21,15,3,15500],[21,15,3,15500],21,[[9600,3000,0],[10500,3500,1500],[900,500,1500]]]
];
function checkCohort(month,expectedGroup){
  Object.assign(I.filters,{mode:'month',selectedMonths:[month],value:month,channel:'all',partner:'all',category:'all'});
  P.go('partner-results');
  const cohort=I.cohort(),cost=C.acquisition(month);
  assert.deepEqual(Array.from(cohort,r=>r.id).sort(),Array.from(C.cohort(month),r=>r.id).sort());
  if(!expectedGroup){
    assert.equal(cohort.length,0);
    assert.equal(cost.rows.length,0);
    assert.equal(cost.total,null);
    assert.equal(cost.commission,null);
    return;
  }
  const [binding,active,lost,commission]=expectedGroup;
  assert.equal(cohort.length,24);
  assert.equal(cost.complete,true,cost.reason);
  assert.equal(sum(cost.rows,'orders'),24);
  assert.equal(sum(cost.rows,'binding'),binding);
  assert.equal(sum(cost.rows,'active'),active);
  assert.equal(sum(cost.rows,'lost'),lost);
  assert.equal(cost.commission,commission);
  assert.equal(cost.total,12000+commission);
  assert.equal(I.costs(cohort).total,cost.total);
  const values=Array.from(d.querySelectorAll('.is-cohort-table tfoot td'),td=>td.textContent);
  assert.deepEqual(values,['24',String(binding),String(active),String(lost),format(binding/24*100)+' %',format(cost.total/binding)+' kr']);
  // Fast journalbelopp och order-ID-baserad fördelning av förskott och tillägg.
  const web=cost.rows.find(r=>r.channel==='Webb');
  assert.equal(web.direct+web.shared,3000);
  assert.equal(web.commission,active?5700:4800);
  assert.equal(web.cacBinding,active?2175:2600);
  assert.equal(web.cacActive,active?2900:null);
  assert.equal(round(cost.total/binding),active?1309.52:1366.67);
  assert.equal(active?round(cost.total/active):null,active?1833.33:null);
}
for(const [day,december,january,januaryBindings,monthly] of expected){
  setDay(day);
  checkCohort(dec,december);
  checkCohort(jan,january);
  assert.equal(Number(d.querySelector('[data-is-binding-total]').textContent),januaryBindings);
  const other=Number(d.querySelector('[data-is-binding-other]').textContent);
  assert.equal(other,januaryBindings?3:0);
  for(const [index,month] of [dec,jan,feb].entries()){
    const amounts=['vast','syd','estate1'].map(p=>{
      const r=C.report(p,month);
      assert.equal(r.issues.length,0);
      assert.ok(r.items.every(item=>item.event<=day));
      return r.amount;
    });
    assert.deepEqual(amounts,monthly[index]);
  }
  const rows=[...C.cohort(dec),...C.cohort(jan)];
  const combined=I.costs(rows);
  const binding=rows.filter(o=>o.confirmedAt).length,active=rows.filter(o=>o.activeAt).length;
  const totals=[rows.length,binding,active,rows.filter(o=>o.status==='withdrawn').length,
    round(binding*100/rows.length),combined.commission,combined.total,
    round(combined.total/binding),active?round(combined.total/active):null];
  const initial=[24,18,0,day==='2026-12-15'?0:3,75,12600,24600,1366.67,null];
  const middle=[48,39,15,6,81.25,28100,52100,1335.90,3473.33];
  const final=[48,42,30,6,87.5,31000,55000,1309.52,1833.33];
  assert.deepEqual(totals,day<'2027-01-20'?initial:day==='2027-01-20'?middle:final);
  for(const p of ['vast','syd','estate1'])assert.equal(C.report(p,'2027-03').amount,0);
  assert.equal(JSON.stringify(O.data()),stored);
  console.log('PASS',day,'december',december,'januari',january,'månadens provisionsrapporter',monthly);
}
// Varje dag över årsskiftet, inklusive dagen före, på och efter varje steg.
for(let t=Date.parse('2026-12-01');t<=Date.parse('2027-03-31');t+=86400000){
  const day=new Date(t).toISOString().slice(0,10);
  const rows=O.observedOrders(day).filter(o=>o.examplePack==='unified2027'&&o.status!=='draft');
  for(const [month,start] of [[dec,'2027-01-20'],[jan,'2027-02-20']]){
    const group=rows.filter(o=>o.createdAt.startsWith(month));
    assert.equal(group.length,day>=month+'-06'?24:0);
    assert.equal(group.filter(o=>o.approvedAt).length,day>=month+'-08'?24:0);
    assert.equal(group.filter(o=>o.confirmedAt).length,(day>=month+'-15'?18:0)+(day>=start?3:0));
    assert.equal(group.filter(o=>o.activeAt).length,day>=start?15:0);
    assert.equal(group.filter(o=>o.status==='withdrawn').length,day>=month+'-18'?3:0);
  }
}
// Första modellförslag utan godkänd version använder samma observation som rapporten.
const versions=P.state.commerce.models.vast;
P.state.commerce.drafts.vast={...versions[0],status:'draft'};
delete P.state.commerce.models.vast;
setDay('2026-12-07');
assert.equal(C.report('vast',dec,'proposal').amount,0);
setDay('2026-12-08');
assert.equal(C.report('vast',dec,'proposal').amount,9600);
P.state.commerce.models.vast=versions;
delete P.state.commerce.drafts.vast;
// Frys hela dokumentet. Backa klockan inuti en låst månad, jämför ekonomi
// och kontrollera att den kan återges exakt även efter omladdning.
setDay('2027-03-31');
for(const partner of ['vast','syd','estate1'])for(const month of [dec,jan])assert.equal(C.lock(partner,month).ok,true);
const locks=JSON.stringify(C.data().locks),lockedReport=JSON.stringify(C.report('vast',jan));
setDay('2027-01-08');
assert.equal(JSON.stringify(C.report('vast',jan)),lockedReport);
assert.equal(C.acquisition(jan).commission,9600);
assert.equal(C.acquisition(dec).commission,12600);
setDay('2026-12-07');
assert.equal(C.acquisition(dec).commission,0);
assert.equal(JSON.stringify(C.data().locks),locks);
const storage=Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]);
const again=boot(storage);
again.P.prototypeUsers.signIn('demo-admin');
assert.equal(again.P.commerce.date(),'2026-12-07');
assert.equal(JSON.stringify(again.P.commerce.data().locks),locks);
assert.equal(JSON.stringify(again.P.commerce.report('vast',jan)),lockedReport);
again.dom.window.close();
// Historisk detalj, skrivspärr, oförändrad pris-/orderhistorik och datumknappar.
setDay('2026-12-05');P.previewPartner('vast');
const id='unified-vast-2026-12-0';
assert.equal(O.orders().find(o=>o.id===id).status,'draft');
O.detail(id);
assert.equal(d.querySelector('[data-ow-edit]'),null);
assert.equal(d.querySelector('[data-ow-send]'),null);
assert.equal(O.saveOrder({},id).ok,false);
assert.equal(O.setStatus(id,'lost_after_start').ok,false);
assert.equal((await O.sendMail(id)).ok,false);
assert.equal(JSON.stringify(O.data()),stored);
P.closeDialog();P.role='internal';P.go('commerce-demo');
d.querySelector('[data-co-day="1"]').click();
assert.equal(C.date(),'2026-12-06');
d.querySelector('[data-co-day="-1"]').click();
assert.equal(C.date(),'2026-12-05');
A.signIn('demo-vast-manager');
assert.ok(O.orders().every(o=>o.partner==='vast'));
assert.equal(C.report('syd',jan).amount,null);
assert.equal(JSON.stringify(C.report('vast',jan)),lockedReport);
assert.equal(JSON.stringify(O.data()),stored);
// Historik och explicita datum, aldrig planerad start eller odaterad slutstatus.
const legacy={createdAt:'2026-12-01',registeredAt:'2026-12-03',confirmedAt:'2027-01-03',
  startDate:'2027-01-20',status:'lost_after_start',statusHistory:[]};
assert.equal(O.observeOrder(legacy,'2026-11-30'),null);
assert.equal(O.observeOrder(legacy,'2026-12-02').status,'draft');
assert.equal(O.observeOrder(legacy,'2027-03-31').activeAt,'');
assert.equal(O.observeOrder({...legacy,activeAt:'2027-02-15'},'2027-02-15').status,'active');
const stages=['registered','approved','needs_completion','approved','confirmation_sent','confirmed','active','lost_after_start'];
const order={status:'lost_after_start',statusHistory:stages.map(status=>({status,at:'2027-01-02T23:15:00Z'}))};
assert.equal(O.observeOrder(order,'2027-01-02'),null); // 3 januari i Sverige
const observed=O.observeOrder(order,'2027-01-03');
assert.equal(observed.status,'lost_after_start');
assert.equal(observed.activeAt,'2027-01-03');
assert.equal(O.reached(observed,'confirmed'),true);
assert.equal(O.reached(observed,'active'),true);
assert.equal(O.observeOrder({statusHistory:order.statusHistory.slice(0,4)},'2027-01-03').status,'approved');
assert.throws(()=>O.observeOrder(legacy,'2027-02-30'));
dom.window.close();
console.log('PASS 121 dagliga observationer, kanal-CAC, modellförslag, lås, omladdning, historiska ordrar och roller.');
