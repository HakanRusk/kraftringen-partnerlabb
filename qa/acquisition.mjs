import {DatabaseSync} from 'node:sqlite';
import {readFileSync as file} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM,VirtualConsole} from 'jsdom';
import {acquisition,appendRevision} from '../runtime/server/acquisition.mjs';

const db=new DatabaseSync(':memory:');
for(const migration of ['0000_military_spitfire','0001_shiny_red_wolf','0002_digital_acquisition','0003_acquisition_revisions','0004_acquisition_reader'])
  db.exec(file('runtime/drizzle/'+migration+'.sql','utf8'));
const env={ACQUISITION_PRIVATE_ORIGIN:'https://demo.example',ACQUISITION_EMPLOYEE_IDS:'["employee-1","employee-2"]',MARKET_OWNER_EMAIL:'test@demo.example',DB:{prepare(sql){
  const stmt=db.prepare(sql);let params=[];
  return {bind(...args){params=args;return this;},first:()=>stmt.get(...params),
    run:()=>({meta:stmt.run(...params)}),all:()=>({results:stmt.all(...params)})};
}}};
const route='digital-kundanskaffning',api='/api/'+route,url='https://demo.example';
const service={'x-acquisition-task':'acquisition-v1','content-type':'application/json'};
const user=(email,id='external')=>({'oai-authenticated-user-id':id,'oai-authenticated-user-email':email});
const employee=user('employee@demo.example','employee-1');
const run=(query='',headers=service,body,date='2026-12-28T07:00:00Z',cfg=env)=>
  acquisition(new Request(url+api+query,{headers,method:body?'POST':'GET',body:JSON.stringify(body)}),cfg,new Date(date));
const load=async(...args)=>(await run(...args)).json();
const build=async date=>{
  const data=(await load('?instructions=1',service,undefined,date)).request;
  Object.assign(data.report,{summary:'Sammanfattning <b>test</b>',headline:'Rapport '+data.report.id});
  for(const key of ['seo','ads','affiliate','flow'])Object.assign(data.report[key],{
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
for(const headers of [employee,user('test@kraftringen.se','employee-2')]){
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
const initial=structuredClone(input);delete initial.report.schemaVersion;delete initial.report.flow;
Object.assign(initial.report,{id:'start',start:'2026-12-01',end:'2026-12-23',publishedOn:'2026-12-23',headline:'Startbild'});
db.prepare('INSERT INTO acquisition_reports VALUES (?,?,?,?)').run('start','2026-12-23','Startbild',JSON.stringify(initial.report));
input.operation='publish';
for(const result of ['saved','unchanged'])assert.deepEqual(await load('',service,input),{id,verified:true,result});
const conflict=structuredClone(input);conflict.report.headline='Rubrik';
assert.equal((await run('',service,conflict)).status,409);
for(const [date,id] of [['2027-01-03T23:15Z','2026-W53'],['2027-01-11','2027-W01']]){
  const item=await build(date);assert.equal(item.report.id,id);item.operation='publish';
  assert.equal((await load('',service,item,date)).verified,true);
}
assert.deepEqual((await load('?id='+id,employee)).report,input.report);
assert.deepEqual((await load()).items.map(x=>x.id),['2027-W01','2026-W53','2026-W52','start']);
assert.equal((await run('?id=okänd',employee)).status,404);

// Samtliga känsliga läsvägar ska ge samma svar även om veckan inte existerar.
for(const headers of [user('kund@demo.example','kund'),user('partner@demo.example','partner'),user(env.MARKET_OWNER_EMAIL),
  user('extern@kraftringen.se'),{...user('p@demo.example'),role:'admin','x-role':'internal'},
  {...user('p@demo.example'),...service},{...service,'oai-authenticated-user-id':'employee-1'}]) {
  for(const query of ['','?q=Nuläge','?id='+id,'?id='+id+'&revision=1','?category=flow','?instructions=1','?id=okänd']) {
    const res=await run(query,headers);
    assert.equal(res.status,403);assert.deepEqual(await res.json(),{error:'denied'});
    assert.match(res.headers.get('cache-control'),/no-store/);
  }
  assert.equal((await run('',headers,input)).status,403);
}
for(const config of [{},{ACQUISITION_PRIVATE_ORIGIN:'https://fel.example'}]){
  assert.equal((await run('',service,undefined,undefined,config)).status,403);
  assert.equal((await run('',service,input,undefined,config)).status,403);
}
for(const config of [{ACQUISITION_EMPLOYEE_IDS:'*'},{ACQUISITION_EMPLOYEE_IDS:undefined},{ACQUISITION_ACCESS:null},
  {ACQUISITION_ACCESS:{fetch(){throw Error();}}},{ACQUISITION_ACCESS:{fetch:()=>Response.json({allow:true})}}])
  assert.equal((await run('',employee,undefined,undefined,{...env,...config})).status,403);
const grant={subject:'employee-1',organization:'kraftringen',type:'employee',active:true,allow:true};
for(const change of [{},{organization:'other'},{type:'partner'},{type:'customer'},{active:false},{subject:'other'},{allow:false}]){
  const cfg={...env,ACQUISITION_ACCESS:{fetch:()=>Response.json({...grant,...change})}};
  assert.equal((await run('',employee,undefined,undefined,cfg)).status,Object.keys(change).length?403:200);
}
assert.equal((await run('',employee,undefined,undefined,{...env,CUSTOMER_SITE:'true'})).status,404);
assert.equal((await run('',{'x-market-task':'weekly-v1'})).status,403);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM market_reports').get().n,0);
for(const mutate of [r=>delete r.flow,r=>r.schemaVersion=1,r=>r.prices=[],r=>r.flow.sources=[],r=>r.flow.sources[0].url='http://example.org/',r=>r.flow.status='ok']){
  const copy=structuredClone(input);mutate(copy.report);assert.equal((await run('',service,copy)).status,422);
}
const correction=structuredClone(input.report);
correction.flow.observation='Mät avbrott vid BankID på en jämförelsesajt';
correction.actions[1].owner='Försäljning';
const change={report:correction,expectedRevision:1,reason:'Rättad mätpunkt'};
const edits=await Promise.allSettled([1,2].map(()=>appendRevision(env.DB,change,new Date('2027-01-02'))));
assert.equal(edits.filter(x=>x.status==='fulfilled').length,1);
assert.deepEqual((await load('?id='+id,employee)).report,correction);
assert.deepEqual((await load('?id='+id+'&revision=1',employee)).report,input.report);
assert.equal((await load('?id='+id,employee)).versions.length,2);
assert.equal((await run('',service,input)).status,409);
assert.equal((await run('?id='+id+'&revision=3',employee)).status,404);
assert.equal((await load('?q=BANKID&category=flow',employee)).report.id,id);
assert.deepEqual((await load('?q=BankID&category=seo',employee)).items,[]);
assert.equal((await load('?q=FÖRSÄLJNING',employee)).items.some(i=>i.id===id),true);
assert.equal((await load('?q=KÄLLA&category=affiliate',employee)).items.length,4);
assert.equal((await load('?category=flow',employee)).items.length,3);
assert.equal((await load('?q=vecka%2053',employee)).report.id,'2026-W53');
assert.equal((await run('?category=prices',employee)).status,400);
assert.equal((await run('?q='+('x'.repeat(101)),employee)).status,400);
assert.equal((await load('?q=BankID',employee)).latestId,'2027-W01');
assert.equal((await load('?q=%25',employee)).report,null);

// Privat förstagångskoppling. Befintligt konto får inte ersättas via ändrad adress eller nytt id.
const pin={...env,ACQUISITION_EMPLOYEE_IDS:undefined,ACQUISITION_ENROLL_EMAIL:'team@demo.example'};
const invited=user('team@demo.example','site-1');
const status=async(headers,cfg=pin)=>(await run('',headers,undefined,undefined,cfg)).status;
assert.equal(await status(user('external@demo.example')),403);
assert.equal(await status({'oai-authenticated-user-email':'team@demo.example'}),403);
assert.equal(await status(invited,{...pin,ACQUISITION_PRIVATE_ORIGIN:undefined}),403);
assert.equal(await status(invited,{...pin,ACQUISITION_ACCESS:null}),403);
assert.equal(await status(invited,{...pin,ACQUISITION_EMPLOYEE_IDS:'[]'}),403);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM acquisition_reader').get().n,0);
assert.equal(await status(invited),200);
assert.equal(await status(invited),200);
assert.equal(await status(user('team@demo.example','site-2')),403);
assert.equal(await status(user('partner@demo.example','site-1')),403);
assert.equal(await status(invited,{...pin,ACQUISITION_ENROLL_EMAIL:undefined}),403);
assert.equal(await status(invited,{...pin,ACQUISITION_EMPLOYEE_IDS:'[]'}),403);
assert.equal(await status({...invited,...service}),403);
assert.equal(db.prepare('SELECT subject FROM acquisition_reader').get().subject,'site-1');
const errors=[],vc=new VirtualConsole();vc.on('jsdomError',err=>errors.push(err.message));
const dom=new JSDOM(file('dist/index.html','utf8'),{url:url+'/#'+route,runScripts:'outside-only',virtualConsole:vc});
const w=dom.window,d=w.document,settle=()=>new Promise(resolve=>setImmediate(resolve));
try{
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.HTMLDialogElement.prototype.close=function(){this.open=false;};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  let calls=0;let fail=false,denied=false;
  w.fetch=async path=>{
    if(!path.startsWith(api))return new Response(null,{status:404});
    calls++;
    if(denied)return run(path.slice(api.length),user('p@demo.example'));
    if(fail)return new Response(null,{status:503});
    return run(path.slice(api.length),employee);
  };
  for(const script of d.querySelectorAll('script[src]')){
    const name=script.getAttribute('src');if(!name.startsWith('vendor/'))w.eval(file('dist/'+name,'utf8'));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded'));await settle();
  const P=w.Portal,A=P.prototypeUsers,nav=()=>d.querySelector('#nav [data-go="'+route+'"]');
  assert.equal(nav(),null);assert.equal(calls,0);
  A.signIn('demo-internal');await settle();assert.equal(P.page,route);assert.ok(nav());
  assert.equal(d.querySelectorAll('.acq-story a').length,4);
  assert.equal(d.querySelector('.acq-lead b'),null);
  const select=d.querySelector('#acq-issue');
  assert.equal(select.options.length,4);assert.equal(select.value,'2027-W01');
  select.value='start';select.dispatchEvent(new w.Event('change'));await settle();
  assert.equal(d.querySelector('#acq-head').textContent,'Startbild');
  fail=true;d.querySelector('[data-latest]').click();await settle();
  assert.equal(select.value,'');assert.match(d.querySelector('[data-message]').textContent,/kunde inte/);
  fail=false;d.querySelector('[data-message] button').click();await settle();
  assert.equal(select.value,'2027-W01');
  const search=d.querySelector('.acq input');
  const enter=async value=>{search.value=value;search.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter'}));await settle();};
  await enter('BANKID');assert.equal(select.value,id);assert.equal(select.options.length,1);
  assert.equal(d.querySelectorAll('.acq-actions li').length,3);
  d.querySelector('[data-channel="flow"]').click();await settle();
  assert.equal(d.querySelectorAll('.acq-story').length,1);
  assert.match(d.querySelector('.acq-story').textContent,/BankID/);
  const versions=d.querySelector('#acq-version');
  versions.value='1';versions.dispatchEvent(new w.Event('change'));await settle();
  assert.doesNotMatch(d.querySelector('.acq-story').textContent,/BankID/);
  assert.match(d.querySelector('.acq-lead').textContent,/Äldre version/);
  await enter('HeltIngaTräffar');assert.equal(d.querySelector('.acq-story'),null);
  d.querySelector('[data-message] button').click();await settle();
  assert.equal(select.options.length,4);assert.equal(search.value,'');
  select.value=id;select.dispatchEvent(new w.Event('change'));await settle();
  d.querySelector('[data-channel="ads"]').click();await settle();
  assert.equal(select.value,id);assert.equal(d.querySelectorAll('.acq-story').length,1);
  denied=true;await enter('Rapport');assert.equal(d.querySelector('.acq-lead'),null);
  assert.equal(select.options.length,0);assert.match(d.querySelector('[data-message]').textContent,/intern åtkomst/);
  denied=false;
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
