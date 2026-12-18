import {JSDOM,VirtualConsole} from 'jsdom';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const errors=[],vc=new VirtualConsole();
vc.on('jsdomError',e=>{errors.push(e.message);console.error(e.message.slice(0,200),e.cause?.stack?.slice(0,240))});
const x=new JSDOM(readFileSync('Partnerlabbet_Avtalsflode.html','utf8'),{url:'https://demo.example/',runScripts:'dangerously',virtualConsole:vc,beforeParse(w){
w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
w.matchMedia=()=>({matches:false,addEventListener(){}});
w.HTMLDialogElement.prototype.close=function(){this.open=false};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
w.fetch=()=>{throw Error('nätanrop')};
}});
const w=x.window,d=w.document,$=s=>d.querySelector(s);
await new Promise(r=>w.addEventListener('load',r));
console.log($('h1')?.textContent,$('#clock').value,w.Portal.page);
$('#tour').click();
for(let i=0;i<12;i++){
assert.match($('[data-contract-scenario]').textContent,new RegExp('Steg '+(i+1)+' av 12'));
if(i<11)$('[data-next-step]').click();
}
w.Portal.closeDialog();$('#fillExample').click();
const f=$('#estate-change');
assert.equal(f.elements.type.value,'moveout');
assert.equal(f.elements.moveoutnetwork.value,'2026-12-24');
assert.equal(f.elements.viewingtrade.value,'2026-12-23');
assert.equal(f.elements.viewingnetwork.value,'2026-12-25');
f.requestSubmit();
assert.equal(f.querySelector('[role=alert]').textContent,'');
$('#staff').click();
assert.equal(d.querySelectorAll('[data-answer]').length,4);
for(let i=0;i<4;i++){const a=$('[data-answer]');if(a.elements.payer)a.elements.payer.click();a.requestSubmit();assert.equal(a.querySelector('[role=alert]').textContent,'')}
assert.equal(d.querySelectorAll('[data-answer]').length,0);
$('#clock').value='2026-12-23';$('#setDay').click();$('#landlord').click();
assert.match($('#view').textContent,/Partiell visningsel/);
$('#clock').value='2026-12-25';$('#setDay').click();
assert.match($('#view').textContent,/Visningsel aktiv för både/);
assert.match($('#view').textContent,/Fysisk inkoppling: Underlag saknas/);
assert.deepEqual(errors,[]);
console.log('PASS Fristående HTML · guide, rollbyte, delbesked, affärsdatum och aktivering');
w.close();
