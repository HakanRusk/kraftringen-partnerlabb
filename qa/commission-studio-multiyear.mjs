import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {JSDOM} from 'jsdom';
const require=createRequire(import.meta.url),M=require('../dist/admin-studio/model.js');
const fixture=p=>[{id:`YEAR-${p.id}`,partner:p.id,approved:'2026-12-15',binding:'2027-01-15',active:'2027-02-15'}];
const series=p=>[{...M.baseline(p)},{...M.baseline(p),id:p.id+'-2027',name:'Fiktiv nivå 2027',from:'2027-01-01',to:'2028-12-31',rate:p.kind==='maturity'?2000:p.basis==='binding'?700:450}];
assert.deepEqual(M.monthRange('2026-12','2027-02'),['2026-12','2027-01','2027-02']);
assert.equal(M.monthRange('2025-11','2028-02').length,28);
assert.throws(()=>M.monthRange('2027-02','2026-12'));
assert.throws(()=>M.monthRange('2026-13','2027-01'));
assert.throws(()=>M.monthRange('0000-01','2027-01'));
assert.equal(M.shiftDay('2028-02-28',1),'2028-02-29');
assert.equal(M.shiftDay('2028-02-29',1),'2028-03-01');
for(const p of M.partners){
 const input=fixture(p),vs=series(p),months=M.monthRange('2026-12','2027-03');
 const expected=p.kind==='maturity'?[p.rate*.8,p.rate*.2,0,0]:p.basis==='binding'?[0,700,0,0]:[0,0,450,0];
 assert.deepEqual(months.map(m=>M.calculate(input,vs,m).amount),expected,p.id);
 const added=M.appendVersion([M.baseline(p)],vs[1]);
 assert.equal(added[0].to,'2026-12-31');assert.equal(added[1].from,'2027-01-01');
 assert.throws(()=>M.appendVersion([M.baseline(p)],{...vs[1],from:'2027-01-02'}),/lucka/);
 assert.throws(()=>M.validate([{...vs[0],to:'2027-01-01'},vs[1]]),/luckor eller överlapp/);
 assert.throws(()=>M.validate([vs[0],{...vs[1],id:vs[0].id}]),/unikt ID/);
 if(p.kind==='flat')assert.throws(()=>M.calculate(input,[M.baseline(p)],p.basis==='active'?'2027-02':'2027-01'),/Ingen modell/);
}
for(const basis of ['binding','active']){
 const p=M.partners.find(p=>p.basis===basis&&p.kind==='flat'),vs=series(p);
 const rows=[{id:'old',approved:'2026-12-01',binding:'2026-12-31',active:'2026-12-31'},
 {id:'new',approved:'2026-12-01',binding:'2027-01-01',active:'2027-01-01'}];
 assert.equal(M.calculate(rows,vs,'2026-12').amount,p.rate);
 assert.equal(M.calculate(rows,vs,'2027-01').amount,vs[1].rate);
}
const old=M.initial(),oldBytes=JSON.stringify(old.snapshots);
for(const p of M.partners){
 for(const month of M.monthRange('2026-01','2026-12'))M.calculateReport(M.orders.filter(o=>o.partner===p.id),old.versions[p.id],month,old.snapshots,p.id);
}
assert.equal(JSON.stringify(old.snapshots),oldBytes);
for(const p of M.partners.filter(p=>p.kind==='maturity')){
 const input=fixture(p),vs=series(p),snaps={};
 snaps[p.id+'|2026-12']=M.lockReport(p,vs,'2026-12',input,snaps);
 const bytes=JSON.stringify(snaps);vs[0].rate=9999;vs[0].advance=10;
 assert.equal(M.calculateReport(input,vs,'2027-01',snaps,p.id).amount,p.rate*.2);
 assert.equal(M.calculateReport(input,vs,'2026-12',snaps,p.id).amount,p.rate*.8);
 assert.equal(JSON.stringify(snaps),bytes);
 snaps[p.id+'|2027-01']=M.lockReport(p,vs,'2027-01',input,snaps);
 assert.equal(M.calculateReport(input,vs,'2027-02',snaps,p.id).amount,0);
 assert.throws(()=>M.lockReport(p,vs,'2026-12',input,snaps),/redan låst/);
 assert.throws(()=>M.calculateReport([],vs,'2027-02',snaps,p.id),/saknas/);
 const both=[...input,{...input[0],id:'NEW',approved:'2027-01-01',binding:'2027-02-01',active:'2027-03-01'}];
 assert.equal(M.calculateReport(both,vs,'2027-02',snaps,p.id).amount,400);
}
{
 const p=M.partners[0],vs=series(p),input=Array.from({length:10},(_,i)=>({id:'COHORT-'+i,partner:p.id,approved:'2026-12-10',binding:i<6?'2027-01-10':i<9?'2027-02-10':'2027-03-10',active:''}));
 const snapshots={[p.id+'|2026-12']:M.lockReport(p,vs,'2026-12',input,{})};
 vs[0].rate=8000;
 assert.deepEqual(M.monthRange('2027-01','2027-04').map(m=>M.calculateReport(input,vs,m,snapshots,p.id).amount),[0,1500,1500,0]);
 assert.throws(()=>M.calculate([{id:'UNCOVERED',approved:'2027-01-01',binding:'',active:''}],[M.baseline(p)],'2027-01'),/Ingen modell/);
}
console.log('PASS model: six partners; cross-year rates, advance settlement, boundaries, leap year, gaps, legacy snapshots and locked rules.');
const source=f=>fs.readFileSync('dist/admin-studio/'+f,'utf8');
const key='kraftringen.provisionsstudio.v1';
function open(saved){
 const dom=new JSDOM(source('index.html'),{url:'https://portal.example/admin-studio/#report',runScripts:'outside-only'}),w=dom.window;
 w.structuredClone=structuredClone;w.StudioAccess={allowed:()=>true};
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.localStorage.setItem(key,JSON.stringify(saved));w.eval(source('model.js'));
 w.Model.orders.splice(0,w.Model.orders.length,...M.partners.flatMap(fixture));
 w.eval(fs.readFileSync('dist/vendor/exceljs-4.4.0.min.js','utf8'));w.eval(source('app.js'));
 return dom;
}
const saved=M.initial();saved.snapshots={};for(const p of M.partners)saved.versions[p.id]=series(p);
let dom=open(saved),w=dom.window,d=w.document;
const change=(sel,value)=>{const e=d.querySelector(sel);e.value=value;e.dispatchEvent(new w.Event('change',{bubbles:true}));};
change('#from','2026-12');change('#to','2027-02');
assert.equal(d.querySelectorAll('[data-export]').length,3);
for(const p of M.partners){
 change('#partner',p.id);
 assert.equal(d.querySelectorAll('[data-export]').length,3);
 const expected=p.kind==='maturity'?[p.rate*.8,p.rate*.2,0]:p.basis==='binding'?[0,700,0]:[0,0,450];
 d.querySelector('[data-lock="2026-12"]').click();d.querySelector('#lockconfirm').click();
 const stored=JSON.parse(w.localStorage.getItem(key)),snapBytes=JSON.stringify(stored.snapshots[p.id+'|2026-12']);
 const book=w.buildWorkbook(['2026-12','2027-01','2027-02']);
 const buffer=await book.xlsx.writeBuffer();
 const reopened=new w.ExcelJS.Workbook();await reopened.xlsx.load(buffer);
 const summary=reopened.getWorksheet('Månadsöversikt'),invoice=reopened.getWorksheet('Fakturaunderlag');
 assert.equal(summary.rowCount,4);assert.equal(reopened.worksheets.length,5);
 for(let i=0;i<3;i++){
  assert.equal(summary.getCell(i+2,1).value,['2026-12','2027-01','2027-02'][i]);
  assert.equal(summary.getCell(i+2,6).value,expected[i]);
  const value=invoice.getCell(i+8,4).value;
  assert.equal(value.formula,`B${i+8}+C${i+8}`);assert.equal(value.result||0,expected[i]);
  const single=w.buildWorkbook([['2026-12','2027-01','2027-02'][i]]);
  assert.equal(single.getWorksheet('Månadsöversikt').getCell(2,6).value,expected[i]);
 }
 assert.equal(invoice.getCell(11,4).value.result,expected.reduce((a,b)=>a+b,0));
 assert.equal(JSON.stringify(JSON.parse(w.localStorage.getItem(key)).snapshots[p.id+'|2026-12']),snapBytes);
}
change('#partner','f1');d.querySelector('#nav [data-go="versions"]').click();
d.querySelector('[data-edit="0"]').click();d.querySelector('[name=rate]').value='9999';
d.querySelector('#modelform').dispatchEvent(new w.Event('submit',{cancelable:true}));
const historical=w.buildWorkbook(['2026-12','2027-01','2027-02']);
assert.equal(historical.getWorksheet('Månadsöversikt').getCell(2,6).value,1200);
assert.equal(historical.getWorksheet('Månadsöversikt').getCell(3,6).value,300);
assert.ok(historical.getWorksheet('Modellparametrar').getRows(2,historical.getWorksheet('Modellparametrar').rowCount-1).some(row=>row.getCell(7).value===1500&&row.getCell(11).value==='Regel för tidigare godkännandemånad'));
change('#partner','e2');
for(const view of ['partners','versions','simulation','comparison','report','tests']){
 d.querySelector(`#nav [data-go="${view}"]`).click();assert.equal(d.querySelector('#content .error'),null,view);
}
assert.ok(w.runTests().every(t=>t.ok));
d.querySelector('#nav [data-go="versions"]').click();d.querySelector('[data-addversion]').click();
assert.equal(d.querySelector('[name=from]').value,'2029-01-01');assert.equal(d.querySelector('[name=to]').readOnly,false);
d.querySelector('[name=to]').value='2030-12-31';
d.querySelector('#modelform').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
let persisted=JSON.parse(w.localStorage.getItem(key));assert.equal(persisted.versions.e2.at(-1).to,'2030-12-31');
const snapshotsBefore=JSON.stringify(persisted.snapshots);
d.querySelector('[data-edit="0"]').click();d.querySelector('[name=rate]').value='9999';
d.querySelector('#modelform').dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
persisted=JSON.parse(w.localStorage.getItem(key));assert.equal(JSON.stringify(persisted.snapshots),snapshotsBefore);
const beforeFailure=w.localStorage.getItem(key),proto=w.Storage.prototype,setItem=proto.setItem;
proto.setItem=function(){throw Error('Quota test')};
d.querySelector('[data-edit="0"]').click();d.querySelector('[name=rate]').value='123';
d.querySelector('#modelform').dispatchEvent(new w.Event('submit',{cancelable:true}));
assert.match(d.querySelector('#toast').textContent,/Kunde inte spara/);assert.equal(w.localStorage.getItem(key),beforeFailure);proto.setItem=setItem;
const newer=JSON.parse(beforeFailure);newer.revision++;w.localStorage.setItem(key,JSON.stringify(newer));
d.querySelector('#modelform').dispatchEvent(new w.Event('submit',{cancelable:true}));assert.match(d.querySelector('#toast').textContent,/annan flik/);
dom.window.close();dom=open(newer);w=dom.window;d=w.document;
assert.equal(JSON.stringify(JSON.parse(w.localStorage.getItem(key)).snapshots),snapshotsBefore);
assert.equal(d.querySelector('#from').max,'');assert.equal(d.querySelector('#to').max,'');dom.window.close();
console.log('PASS DOM/XLSX: six partners × three months; 5 sheets; amounts/formulas; six views; extension through 2030; locks; reload; save failure; tab conflict.');
