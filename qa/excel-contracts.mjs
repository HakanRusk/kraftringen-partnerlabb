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
import {createRequire} from 'node:module';
import {setTimeout as delay} from 'node:timers/promises';
const {P,d,w,dom}=await boot();
w.ExcelJS=createRequire(import.meta.url)('../dist/vendor/exceljs-4.4.0.min.js');
// ExcelJS runs in Node, while the example File comes from the jsdom window.
const readFileBytes=w.File.prototype.arrayBuffer;
w.File.prototype.arrayBuffer=async function(){
  return Uint8Array.from(new Uint8Array(await readFileBytes.call(this))).buffer;
};
const sign=id=>assert.ok(P.prototypeUsers.signIn('demo-'+id).ok);
const $=q=>d.querySelector(q);
const click=q=>{const el=$(q);assert.ok(el,q);assert.ok(!el.disabled,q);el.click()};
const until=async(q)=>{
  for(let n=0;n<150;n++){if($(q))return;await delay(15)}
  assert.fail(q+' saknas · '+($('.pi-error')?.textContent||P.page));
};
const state=()=>JSON.stringify(P.state);
const C=P.commerce,B=P.moveinContracts,W=P.orderWorkspace;
const date=day=>assert.ok(C.setClock(day).ok);
const cases=()=>P.state.moveinContracts?.partners.estate1?.cases||[];
const docs=()=>P.state.moveinContracts?.partners.estate1?.documents||[];
const step=(orderId,step,ok=true)=>{
  const result=B.commit({type:'step',orderId,step},'estate1');
  assert.equal(result.ok,ok,step+' '+result.message);
};
sign('admin');assert.ok(C.installDemo().ok);date('2027-03-31');
sign('estate-manager');P.go('movein-contracts');click('#view [data-go="property-import"]');
let buffer;
P.download=(_,b)=>{buffer=b};
await P.propertyIntake.downloadTemplate();
if(process.env.QA_TEMPLATE)fs.writeFileSync(process.env.QA_TEMPLATE,buffer);
const book=new w.ExcelJS.Workbook();await book.xlsx.load(buffer);
const sheet=book.worksheets[0];
assert.equal(sheet.getCell('I2').value,'735999000000000101');
const file=bytes=>({name:'exempel.xlsx',size:bytes.length,arrayBuffer:async()=>bytes});
const parsed=await P.propertyIntake.parseFile(file(buffer));
assert.equal(parsed.length,2);
sheet.getCell('I2').value=735999000000000101;
sheet.getCell('F3').value={formula:'1+1',result:2};
const invalid=await P.propertyIntake.parseFile(file(await book.xlsx.writeBuffer()));
assert.match(invalid[0].parseErrors.join(),/avrundar/);
assert.match(invalid[1].parseErrors.join(),/Formler/);
console.log('PASS Excelmall, 18 siffror som text, spärr mot avrundning och formler');
// Endast lagringsgränsen för binära filer ersätts i DOM-testet. Python-sviten kör IndexedDB.
const blobs=new Map(),api=P.moveinAttachments;
w.indexedDB={
  open(){
    const req={result:{
      transaction(){
        const tx={objectStore:()=>({
          put(record){blobs.set(record.id,record)},
          get(id){const query={result:blobs.get(id)}; queueMicrotask(()=>query.onsuccess());return query},
          delete(id){blobs.delete(id)}
        })};
        queueMicrotask(()=>tx.oncomplete?.());return tx;
      }
    }};
    queueMicrotask(()=>req.onsuccess());return req;
  }
};
const pdfBytes=fs.readFileSync('dist/assets/inflyttning-testbilaga.pdf');
const pdf=name=>new w.File([pdfBytes,Buffer.from('\n% '+name)],name,{type:'application/pdf'});
const upload=(q,f)=>{const el=$(q);assert.ok(el,q);Object.defineProperty(el,'files',{value:[f],configurable:true});el.dispatchEvent(new w.Event('change'))};
w.fetch=async url=>{
  const data=fs.readFileSync('dist/'+url);
  return {ok:true,arrayBuffer:async()=>data};
};
const initial=state();
click('#pi-examples');await until('#pi-checked-1');
assert.equal(state(),initial);
assert.ok(!$('#pi-checked-0').checked&&!$('#pi-checked-1').checked);
assert.match($('.pi-import-preview').textContent,/Rad_2_Kim_testfullmakt.pdf/);
assert.match($('.pi-import-preview').textContent,/Rad_3_Robin_testfullmakt.pdf/);
assert.equal($('#pi-examples'),null);
P.propertyIntake.clearDrafts();P.propertyIntake.open('import','estate1');
console.log('PASS exempelknappen öppnar fil och bilagor utan att godkänna eller skapa order');
const baseline=state(),before=W.data().orders.length,customers=W.data().customers.length,legacy=JSON.stringify(P.state.moveins);
upload('#pi-excel-file',file(buffer));await until('#pi-authority-1');
assert.equal($('#pi-product-0').value,'Rörligt månadspris');
assert.equal($('#pi-product-1').value,'Rörligt kvartspris');
assert.equal(state(),baseline);
click('#pi-import-confirm');click('#pi-import-save');await until('.pi-error');
assert.match($('.pi-error').textContent,/Rad 2/);assert.equal(state(),baseline);
for(const i of [0,1]){
  upload('#pi-authority-'+i,pdf('fullmakt-'+i+'.pdf'));await until('#pi-checked-'+i);
  if(i===1){
    click('#pi-import-save');await until('.pi-error');assert.match($('.pi-error').textContent,/Rad 3/);
    assert.equal(state(),baseline);
  }
  click('#pi-checked-'+i);
}
const draftKey=P.propertyIntake.draftPrefix+'estate1:import';
const draft=JSON.parse(w.sessionStorage.getItem(draftKey));
assert.ok(draft.rows.every(r=>!r.checked));
const second=draft.rows[1].authorityFiles[0],file2=blobs.get(second.id);
assert.deepEqual(Buffer.from(await file2.blob.arrayBuffer()),Buffer.from(await pdf('fullmakt-1.pdf').arrayBuffer()));
blobs.delete(second.id);
click('#pi-import-save');await until('.pi-error');assert.match($('.pi-error').textContent,/Rad 3/);assert.equal(state(),baseline);
blobs.set(second.id,file2);
const save=P.save;let saves=0;
P.save=()=>{saves++;return false};click('#pi-import-save');await until('.pi-error');
assert.match($('.pi-error').textContent,/Kunde inte spara/);assert.equal(saves,1);assert.equal(state(),baseline);
assert.ok(w.sessionStorage.getItem(draftKey));
P.save=()=>{saves++;return save()};
click('#pi-import-save');await until('.pi-success');P.save=save;
assert.equal(saves,2);assert.equal(w.sessionStorage.getItem(draftKey),null);
assert.equal(cases().length,2);assert.equal(docs().length,2);assert.equal(W.data().orders.length,before+4);
assert.equal(W.data().customers.length,customers+2);assert.equal(JSON.stringify(P.state.moveins),legacy);
const [a,b]=cases();assert.equal(a.unit,'a1');assert.notEqual(b.unit,a.unit);
assert.equal(a.intakeBatchId,b.intakeBatchId);assert.equal(a.intakeRow,2);assert.equal(b.intakeRow,3);
assert.equal(b.authorityFiles[0].id,second.id);
for(const c of cases()){
  const orders=W.data().orders.filter(o=>o.sourceMoveinId===c.id);
  assert.equal(orders.length,2);
  assert.equal(orders.find(o=>o.contractKind==='trade').product,c===a?'Rörligt månadspris':'Rörligt kvartspris');
  assert.ok(orders.every(o=>o.customerId===c.customerId&&o.priceSnapshot.version&&o.mandateId===c.authority.id&&o.status==='registered'));
  assert.equal(orders[0].linkedOrderId,orders[1].id);assert.equal(orders[1].linkedOrderId,orders[0].id);
  assert.ok(P.estatePortfolio.registry().units.some(u=>u.id===c.unit));
  assert.equal(await api.removeUnreferenced(c.authorityFiles[0]),false);
}
assert.equal(P.estatePortfolio.registry().buildings.find(x=>x.address===b.address).networkOwner.name,'Demovägens Testnät AB');
click('[data-pi-records]');assert.equal(P.page,'movein-contracts');
assert.equal(d.querySelectorAll('[data-mi="attachment"]').length,2);
P.go('estate-home');
assert.equal($('[data-estate-unit="a1"]').closest('article').textContent.split('Beställning · Registrerad').length,3);
P.go('estate-cases');assert.equal(d.querySelectorAll('[data-contract-case]').length,2);
click('[data-contract-case]');assert.ok($('[data-mi-case][open]'));
console.log('PASS två rader, två kunder, fyra systerordrar, bilagor, bestånd, kvitton, sparfel och återförsök');
P.go('property-import');upload('#pi-excel-file',file(buffer));await until('#pi-import-save');
assert.equal(d.querySelectorAll('.pi-row-invalid').length,2);assert.ok($('#pi-import-save').disabled);
const rows=draft.rows.map(r=>({...r.fields,partner:'estate1',checked:true,authorityFiles:r.authorityFiles,rowNumber:r.rowNumber}));
const batch=(input,check=()=>true)=>B.importRows(input,{batchId:'test',filename:'test.xlsx'},check);
const deny=async(input,check)=>{
  const prior=state(),res=await batch(input,check);
  assert.equal(res.ok,false);assert.equal(state(),prior);return res.message;
};
await deny(rows);await deny(rows,()=>false);
const extra=async(i)=>({...rows[0],point:'73599900000000040'+i,apartment:'200'+i,address:'Ny väg '+i,networkOwner:'Testnät '+i,authorityFiles:await api.storeFiles([pdf('extra'+i+'.pdf')],'estate1')});
const x=await extra(1),y={...await extra(2),rowNumber:3};
await assert.rejects(api.storeFiles([new w.File(['fel'],'fel.pdf',{type:'application/pdf'})],'estate1'),/innehåll matchar inte/);
assert.match(await deny([x,{...y,point:x.point}]),/Rad 3/);
const oldCase={...x,authorityFiles:[],id:'old-legacy',intakeSource:'excel',legacyField:'KEEP'};
P.state.moveins.push(oldCase);assert.match(await deny([x]),/redan/);assert.equal(P.state.moveins.pop(),oldCase);

await deny([{...x,scope:'Elhandel'}]);await deny([{...x,partner:'syd'}]);
await deny([{...x,authorityFiles:[{...x.authorityFiles[0],partner:'syd'}]}]);
await deny([{...x,moveDate:'2027-03-01'}]);await deny([{...x,name:'Annan person'}]);
await deny([{...x,product:'Opti'}]);
const existing={...x,parts:'Elnät',product:'',email:x.email.toUpperCase()};
const trade={...y,parts:'Elhandel',scope:'Elhandel',rowNumber:3};
const more=await batch([existing,trade]);assert.ok(more.ok,more.message);
assert.equal(W.data().customers.length,customers+2);
assert.ok(more.created.every(c=>c.customerId===a.customerId));
assert.deepEqual(Object.keys(more.created[0].orderIds),['network']);
assert.deepEqual(Object.keys(more.created[1].orderIds),['trade']);
assert.ok(P.estatePortfolio.registry().buildings.some(b=>b.networkOwner.name==='Testnät 1'));
assert.ok(P.estatePortfolio.registry().buildings.some(b=>b.networkOwner.name==='Testnät 2'));
const tenant='existing:'+a.customerId;
const single={type:'register',tenant,point:a.point,unit:a.unit,parts:a.parts,product:a.product,start:a.moveDate,checked:true,variant:a.variant};
assert.equal(B.commit(single).id,a.id);assert.equal(cases().length,4);
const manual={...single,unit:'b1',tenant:'K-102',point:'735999000000000102'};
assert.ok(B.commit(manual).ok);
await deny([{...await extra(3),email:'mio@kund.example',name:'Mio Exempel',address:'Parkvägen 8',apartment:'1101',networkOwner:'Södra Testnät AB',point:manual.point}]);
sign('syd-manager');P.go('property-import');
const mixed=await api.storeFiles([pdf('flera-tjänster.pdf')],'syd');
assert.ok(await api.exists(mixed[0]));assert.ok(!await api.exists(second));
assert.ok($('#pi-template'));
sign('vast-manager');await deny([x]);assert.equal(B.commit(single,'estate1').ok,false);
console.log('PASS dubbletter inom fil, mot enskild registrering och vid återimport, kundåteranvändning, enskilda avtalsdelar och åtkomst');
sign('admin');
const month=a.moveDate.slice(0,7),base=C.report('estate1',month).amount;
const {network:n,trade:t}=a.orderIds;
step(n,'approved');step(t,'approved');step(t,'confirmation_sent',false);
step(n,'confirmation_sent');step(t,'confirmation_sent');step(t,'confirmed',false);
sign('estate-manager');P.go('estate-home');
assert.equal($('[data-estate-unit="a1"]').closest('article').textContent.split('Planerad avtalspart: Kim Exempel').length,3);
sign('admin');
const confirmations=docs().filter(doc=>doc.caseId===a.id&&doc.type==='confirmation');
assert.equal(confirmations.length,2);
assert.ok(confirmations.every(doc=>doc.orders.length===1&&doc.orders[0].withdrawalUntil&&doc.move.authority.id===a.authority.id));
step(b.orderIds.network,'rejected');step(b.orderIds.trade,'approved');step(b.orderIds.trade,'confirmation_sent',false);
date(a.moveDate);step(n,'confirmed');step(t,'confirmed');step(t,'active',false);
step(n,'active');assert.equal(C.report('estate1',month).amount,base);
assert.equal(P.state.estateContractMeta.estate1.a1.network.holderRef,a.customerId);
assert.notEqual(P.state.estateContractMeta.estate1.a1.trade.holderRef,a.customerId);
step(t,'active');step(t,'active');
const report=C.report('estate1',month);
assert.equal(report.amount,base+300);assert.equal(report.items.filter(i=>i.id===t).length,1);assert.ok(!report.items.some(i=>i.id===n));
assert.equal(P.state.estateContractMeta.estate1.a1.trade.holderRef,a.customerId);
assert.equal(docs().find(doc=>doc.caseId===a.id&&doc.type==='receipt').orders[0].status,'registered');
const re=await boot(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]));
re.P.prototypeUsers.signIn('demo-estate-manager');re.P.go('movein-contracts');
assert.equal(re.d.querySelectorAll('[data-mi-case]').length,5);
assert.equal(re.P.state.moveinContracts.partners.estate1.cases[1].authorityFiles[0].id,second.id);
assert.equal(JSON.stringify(re.P.state.moveins),legacy);
re.dom.window.close();
sign('estate-manager');
P.propertyIntake.clearDrafts();P.propertyIntake.open('import','estate1');
sheet.getCell('I2').value='735999000000000608';sheet.getCell('I3').value='735999000000000609';
sheet.getCell('F3').value='Robin Exempel';
for(const row of [2,3]){
  sheet.getCell('A'+row).value='Testallén 99';sheet.getCell('B'+row).value='200'+row;
  sheet.getCell('C'+row).value='222 22';sheet.getCell('D'+row).value='Lund';
  sheet.getCell('J'+row).value='Alléns Exempelnät AB';
}
upload('#pi-excel-file',file(await book.xlsx.writeBuffer()));await until('#pi-authority-1');
for(const i of [0,1]){
  upload('#pi-authority-'+i,pdf('urval-'+i+'.pdf'));await until('#pi-checked-'+i);click('#pi-checked-'+i);
}
click('[data-pi-select="1"]');click('#pi-import-confirm');click('#pi-import-save');await until('.pi-success');
assert.equal(cases().length,6);
assert.equal(JSON.parse(w.sessionStorage.getItem(draftKey)).rows.length,1);
click('[data-pi-new]');assert.ok(!$('#pi-checked-0').checked);click('[data-pi-select="0"]');click('#pi-checked-0');
click('#pi-import-confirm');click('#pi-import-save');await until('.pi-success');
assert.equal(cases().length,7);
assert.equal(P.estatePortfolio.registry().buildings.filter(b=>b.address==='Testallén 99').length,1);
assert.ok(await api.exists(cases().at(-1).authorityFiles[0]));
console.log('PASS riktiga PDF-data, äldre Excelärende, delurval med bilagor och fortsatt registrering i samma fastighet');
dom.window.close();
console.log('PASS separat nätbesked, avslag, bekräftelser, ångerfrist, aktivering, register, ersättning en gång och omladdning');
