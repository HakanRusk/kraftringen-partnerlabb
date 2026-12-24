import {DatabaseSync} from 'node:sqlite';
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM,VirtualConsole} from 'jsdom';
import {acquisition} from '../runtime/server/acquisition.mjs';

const db=new DatabaseSync(':memory:');
for(const migration of ['0000_military_spitfire','0001_shiny_red_wolf','0002_digital_acquisition'])
  db.exec(file('runtime/drizzle/'+migration+'.sql','utf8'));
const env={MARKET_OWNER_EMAIL:'test@demo.example',DB:{prepare(sql){
  const stmt=db.prepare(sql);let params=[];
  return {bind(...args){params=args;return this;},first:()=>stmt.get(...params),
    run:()=>({meta:stmt.run(...params)}),all:()=>({results:stmt.all(...params)})};
}}};
const route='digital-kundanskaffning',api='/api/'+route,url='https://demo.example';
const service={'x-acquisition-task':'acquisition-v1','content-type':'application/json'};
const user=email=>({'oai-authenticated-user-id':'test','oai-authenticated-user-email':email});
const owner=user(env.MARKET_OWNER_EMAIL);
const run=(query='',headers=service,body,date='2026-12-28T07:00:00Z',cfg=env)=>
  acquisition(new Request(url+api+query,{headers,method:body?'POST':'GET',body:JSON.stringify(body)}),cfg,new Date(date));
const load=async(...args)=>(await run(...args)).json();
const build=async date=>{
  const data=(await load('?instructions=1',service,undefined,date)).request;
  Object.assign(data.report,{summary:'Sammanfattning <b>test</b>',headline:'Rapport '+data.report.id});
  for(const key of ['seo','ads','affiliate'])Object.assign(data.report[key],{
    status:'exempel',observation:'Nuläge',example:'Elhandel',implication:'Hypotes',
    sources:[{title:'Källa '+key,url:'https://example.org/'+key}]
  });
  for(const action of data.report.actions)Object.assign(action,{owner:'Webb',task:'Testa',metric:'Andel avtal'});
  return data;
};
const input=await build(),id='2026-W52';
assert.equal(input.report.id,id);
for(const headers of [{},{role:'admin'},{...service,origin:url},{...service,cookie:'x'},{...service,'sec-fetch-site':'same-origin'},user('kund@demo.example'),user('test@kraftringen.se.example'),{'oai-authenticated-user-email':'a@kraftringen.se'}]){
  assert.equal((await run('?role=internal',headers)).status,403);
  assert.equal((await run('',headers,input)).status,403);
}
for(const headers of [owner,user('test@kraftringen.se')]){
  assert.equal((await run('?instructions=1',headers)).status,403);
  assert.equal((await run('',headers,input)).status,403);
  assert.equal((await run('',headers)).status,200);
}
assert.equal((await run('',service,input,undefined,{...env,CUSTOMER_SITE:'true'})).status,404);
for(const mutate of [r=>r.ads.sources[0].url='javascript:alert(1)',r=>r.actions.pop(),r=>r.id='2025-W52',r=>delete r.affiliate,r=>r.seo.example='',r=>r.end='2026-12-25']){
  const copy=structuredClone(input);mutate(copy.report);assert.equal((await run('',service,copy)).status,422);
}
assert.equal((await load('',service,input)).result,'validated');
assert.deepEqual((await load()).items,[]);
const initial=structuredClone(input);initial.operation='publish';
Object.assign(initial.report,{id:'start',start:'2026-12-01',end:'2026-12-23',publishedOn:'2026-12-23',headline:'Startbild'});
assert.equal((await load('',service,initial,'2026-12-23')).verified,true);
input.operation='publish';
for(const result of ['saved','unchanged'])assert.deepEqual(await load('',service,input),{id,verified:true,result});
const conflict=structuredClone(input);conflict.report.headline='Rubrik';
assert.equal((await run('',service,conflict)).status,409);
for(const [date,id] of [['2027-01-03T23:15Z','2026-W53'],['2027-01-11','2027-W01']]){
  const item=await build(date);assert.equal(item.report.id,id);item.operation='publish';
  assert.equal((await load('',service,item,date)).verified,true);
}
assert.deepEqual((await load('?id='+id,owner)).report,input.report);
assert.deepEqual((await load()).items.map(x=>x.id),['2027-W01','2026-W53','2026-W52','start']);
assert.equal((await run('?id=okänd',owner)).status,404);

const errors=[],vc=new VirtualConsole();vc.on('jsdomError',err=>errors.push(err.message));
const dom=new JSDOM(file('dist/index.html','utf8'),{url:url+'/#'+route,runScripts:'outside-only',virtualConsole:vc});
const w=dom.window,d=w.document,settle=()=>new Promise(resolve=>setImmediate(resolve));
try{
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  let calls=0;let fail=false;
  w.fetch=async path=>{
    if(!path.startsWith(api))return new Response(null,{status:404});
    calls++;
    if(fail)return new Response(null,{status:503});
    return run(path.slice(api.length),owner);
  };
  for(const script of d.querySelectorAll('script[src]')){
    const name=script.getAttribute('src');if(!name.startsWith('vendor/'))w.eval(file('dist/'+name,'utf8'));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded'));await settle();
  const P=w.Portal,A=P.prototypeUsers,nav=()=>d.querySelector('#nav [data-go="'+route+'"]');
  assert.equal(nav(),null);assert.equal(calls,0);
  A.signIn('demo-internal');await settle();assert.equal(P.page,route);assert.ok(nav());
  assert.equal(d.querySelectorAll('.acq-story a').length,3);
  assert.equal(d.querySelector('.acq-lead b'),null);
  const select=d.querySelector('#acq-issue');
  assert.equal(select.options.length,4);assert.equal(select.value,'2027-W01');
  select.value='start';select.dispatchEvent(new w.Event('change'));await settle();
  assert.equal(d.querySelector('#acq-head').textContent,'Startbild');
  fail=true;d.querySelector('[data-latest]').click();await settle();
  assert.equal(select.value,'start');assert.match(d.querySelector('[data-message]').textContent,/kunde inte/);
  fail=false;d.querySelector('[data-message] button').click();await settle();
  assert.equal(select.value,'2027-W01');
  A.signOut();assert.equal(d.querySelector('.acq'),null);
  A.signIn('demo-admin');nav().click();await settle();assert.equal(P.page,route);
  const before=calls;P.previewPartner('vast');assert.equal(nav(),null);assert.equal(A.allowed(route),false);
  for(const role of ['customer','customer-admin','customer-manager','vast-seller-1','syd-manager','estate-manager']){
    A.signIn('demo-'+role);P.go(route);await settle();assert.equal(nav(),null);
    assert.notEqual(P.page,route);assert.equal(d.querySelector('.acq'),null);
  }
  assert.equal(calls,before);assert.deepEqual(errors,[]);
  console.log('PASS digital kundanskaffning, server, dubbelimport, årsskifte, arkiv, roller, direktlänk, återförsök och utloggning');
}finally{w.close();db.close();}
