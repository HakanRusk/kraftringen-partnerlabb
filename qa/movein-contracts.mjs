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
const {P,d,w,dom}=await boot(),A=P.prototypeUsers,C=P.commerce,B=P.moveinContracts,OW=P.orderWorkspace;
const date=day=>{const out=C.setClock(day);assert.equal(out.ok,true,out.message)};
const sign=id=>A.signIn('demo-'+id);
const req={type:'register',unit:'a1',tenant:'K-101',point:'735999000000000101',parts:['network','trade'],product:'Rörligt månadspris',variant:'both',checked:true,start:'2027-01-04'};
const run=(cmd,p='estate1')=>{const result=B.commit(cmd,p);assert.ok(result.ok,result.message);return result.id};
const deny=(cmd,p='estate1')=>assert.equal(B.commit(cmd,p).ok,false);
const status=(orderId,step,note)=>({type:'step',orderId,step,note});
sign('admin');assert.ok(C.installDemo().ok);date('2026-12-07');const before=JSON.stringify(OW.data());
sign('estate-manager');P.go('movein-contracts');assert.ok(d.querySelector('[data-mi-register]'));
deny({...req,checked:false});deny({...req,variant:'trade'});deny({...req,point:'x'});deny(req,'syd');
const save=P.save;P.save=()=>false;deny(req);assert.equal(JSON.stringify(OW.data()),before);assert.equal(P.state.moveinContracts,undefined);P.save=save;
const f=d.querySelector('[data-mi-register]');f.elements.start.value=req.start;f.elements.checked.checked=true;f.requestSubmit();
const rr=P.state.moveinContracts.partners.estate1,c=rr.cases[0],n=c.orderIds.network,t=c.orderIds.trade;
assert.equal(rr.documents.length,1);assert.equal(c.point,req.point);assert.equal(run(req),c.id);assert.equal(P.state.moveinContracts.partners.estate1.cases.length,1);
assert.ok(d.querySelector('[data-mi-case]').open);
d.querySelector('[data-mi=document]').click();assert.match(d.querySelector('#dialog-body').textContent,/ångerrätt|ångerfrist/);P.closeDialog();
deny(status(n,'approved'));sign('admin');
const reference=C.report('estate1','2027-01').amount;
run(status(n,'needs_completion','Fullmaktsreferensen behöver förtydligas.'));
sign('estate-manager');run(status(n,'registered','Testunderlag kontrollerat.'));sign('admin');
run(status(n,'approved'));run(status(t,'approved'));deny(status(t,'confirmation_sent'));
run(status(n,'confirmation_sent'));run(status(t,'confirmation_sent'));deny(status(n,'confirmed'));
assert.equal(P.state.moveinContracts.partners.estate1.documents.length,3);date('2026-12-22');
run(status(n,'confirmed'));run(status(t,'confirmed'));deny(status(n,'active'));date('2027-01-04');
deny(status(t,'active'));run(status(n,'active'));assert.equal(C.report('estate1','2027-01').amount,reference);
run(status(t,'active'));const report=C.report('estate1','2027-01');assert.equal(report.amount,reference+300);assert.equal(report.items.filter(i=>i.id===t).length,1);assert.equal(report.items.filter(i=>i.id===n).length,0);
assert.equal(P.state.estateContractFacts.estate1.a1.trade.status,'active');
assert.equal(P.state.estateContractMeta.estate1.a1.trade.holderName,'Ari Exempel');
sign('estate-manager');assert.equal(run(req),c.id);deny({...req,start:'2027-01-06'});
const other=run({...req,unit:'b1',point:'735999000000000102',tenant:'K-102',parts:['network'],start:'2027-02-01'});
assert.equal(P.state.moveinContracts.partners.estate1.cases.find(x=>x.id===other).orderIds.trade,undefined);
sign('vast-manager');P.go('movein-contracts');assert.notEqual(P.page,'movein-contracts');deny(req);
sign('admin');const raw=Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]);
const re=await boot(raw);re.P.prototypeUsers.signIn('demo-estate-manager');re.P.go('movein-contracts');assert.match(re.d.querySelector('#view').textContent,/Ari Exempel/);assert.equal(re.P.state.moveinContracts.partners.estate1.documents.length,4);
assert.equal(w.MoveInContractModel.deadline('2027-03-12'),'2027-03-30');
assert.equal(w.MoveInContractModel.deadline('2027-06-11'),'2027-06-28');
dom.window.close();re.dom.window.close();console.log('PASS inflyttningsordrar, pris- och kundkopior, åtkomst, fullmakt, sparfel, dubbelförsök, komplettering, bekräftelser, avtalsstart, provision, röda dagar och omladdning.');
