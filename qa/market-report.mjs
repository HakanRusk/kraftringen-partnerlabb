// Kör direkt med Node 24. Endast lokala fiktiva data och SQLite i minnet.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {sample,time,cases} from './market/fixtures.mjs';
import {openLocal} from '../scripts/market-local-db.mjs';
import {validateReport,weekOf,localClock,parseEdition,readPublic} from '../runtime/server/market-format.mjs';
import {prepareIssue} from '../runtime/server/market-import.mjs';
import {insertIssue,latestIssue} from '../runtime/server/market-store.mjs';
import {marketResponse} from '../runtime/server/market-api.mjs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const envFor=(i=0)=>{
  const {report,internal}=sample(i);
  return {MARKET_REPORT:JSON.stringify(report),MARKET_ACTIONS:JSON.stringify(internal)};
};
const base='https://test.example/api/market-report.json';
const query=(env,suffix='',now=time(0),opts={})=>marketResponse(new Request(base+suffix,opts),env,now);
const json=async(...args)=>(await query(...args)).json();
const save=(db,i,rev=1,now=time(i))=>{
  const {report,internal}=sample(i,rev);
  return insertIssue(db,report,internal,now);
};
const allow={fetch:async req=>Response.json({allow:req.headers.get('Cookie')==='session=intern'})};
const opts={headers:{Cookie:'session=intern'}};
const actions='?actions=1&issue=2026-W51-r1';
const editorial=()=>JSON.parse(read('./market/redaktion.json'));
const text=read('./market/veckotext.md');

test('Fyra måndagar. Samma period, datum, SE4 och ändring i kort och rapport',async()=>{
  const keys=['2026-W51','2026-W52','2026-W53','2027-W01'];
  for (const [i,[start,end,publishedOn,orePerKWh,changePct]] of cases.entries()) {
    const env=envFor(i);
    const brief=await json(env,'?view=summary',time(i)),full=await json(env,'',time(i));
    assert.deepEqual(brief.meta,full.meta);
    assert.equal(brief.meta.id,keys[i]+'-r1');
    assert.equal(brief.meta.expectedStart,start);
    assert.equal(brief.meta.stale,false);
    assert.deepEqual(brief.report.period,{start,end});
    assert.equal(brief.report.publishedOn,publishedOn);
    assert.deepEqual(brief.report.prices,[{area:'SE4',orePerKWh,changePct}]);
    assert.deepEqual(brief.report.prices[0],full.report.prices.find(p=>p.area==='SE4'));
    assert.equal(full.report.prices.length,4);
    assert.ok(!('intro' in brief.report));
    if(i===2) assert.equal(brief.meta.edition,'Vecka 53 · 28 december 2026–3 januari 2027');
  }
});
test('Stockholm före och efter 08.00 vintertid och sommartid, söndag och nyår',()=>{
  for (const [instant,expected] of [
    ['2026-12-27T23:15Z','2026-12-14'],['2026-12-28T06:59:59Z','2026-12-14'],
    ['2026-12-28T07:00Z','2026-12-21'],['2027-01-03T22:59Z','2026-12-21'],
    ['2027-01-04T07:00Z','2026-12-28'],['2027-03-29T05:59Z','2027-03-15'],
    ['2027-03-29T06:00Z','2027-03-22'],['2027-11-01T07:00Z','2027-10-25']
  ]) assert.equal(localClock(new Date(instant)).expectedStart,expected);
  assert.equal(weekOf('2025-12-29').key,'2026-W01');
  assert.equal(weekOf('2026-12-28').key,'2026-W53');
  assert.throws(()=>parseEdition('Vecka 53 · 4–10 januari 2027'));
});
test('Försenad rapport behåller mätperiod och pris samt får förseningsflagga',async()=>{
  const result=await json(envFor(),'',time(1));
  assert.equal(result.meta.stale,true); assert.equal(result.meta.expectedStart,'2026-12-21');
  assert.equal(result.meta.week,51); assert.equal(result.report.prices[3].orePerKWh,112.5);
});
test('Felaktiga utgåvor avvisas helt. Inget felvärde eller intern text läcker',async()=>{
  for (const mutate of [
    r=>r.schemaVersion=2,r=>r.revision=0,r=>r.publishedOn='2026-02-29',
    r=>r.publishedOn='2026-12-20',r=>r.publishedOn='2026-12-22',r=>r.period.start='2026-12-15',
    r=>r.period.end='2026-12-19',r=>r.period.start='2026-12-32',r=>r.period.week=51,
    r=>r.headline=' ',r=>delete r.notes,r=>r.prices.pop(),r=>r.prices[0].area='SE4',
    r=>r.prices[3].orePerKWh=null,r=>r.prices[3].changePct='0',r=>r.prices[3].changePct=Infinity,
    r=>r.prices[1].orePerKWh=1.23456,r=>r.sources[0].url='javascript:alert(1)',
    r=>r.sources[1].url='https://name:secret@test.example/',r=>r.sources[1].id='spot',
    r=>r.sections[0].sourceIds=['saknas'],r=>r.sections[0].kind='opinion',
    r=>r.sections[0].actions=['HEMLIG'],r=>r.actions=['HEMLIG'],r=>r.priceSourceId='saknas',
    r=>r.intro='olöst \ue200genui\ue202referens'
  ]) {
    const {report}=sample(); mutate(report);
    assert.throws(()=>validateReport(report,time(0)),String(mutate));
    const res=await query({MARKET_REPORT:JSON.stringify(report)});
    assert.equal(res.status,503); assert.deepEqual(await res.json(),{error:'unavailable'});
  }
});
test('Noll, negativa priser, omkastade elområden och positiva ändringar bevaras',async()=>{
  const {report}=sample();report.prices.reverse();
  report.prices[0].orePerKWh=-1.1;report.prices[0].changePct=0;
  let row=await json({MARKET_REPORT:JSON.stringify(report)},'?view=summary');
  assert.deepEqual(row.report.prices,[{area:'SE4',orePerKWh:-1.1,changePct:0}]);
});
test('Tidigare rapportformat med svensk datering, tabell, källindex och oberoende veckonummer',async()=>{
  const old={edition:'Vecka 52 · 21–27 december 2026',date:'28 december 2026',
    headline:'Övning',intro:'Text',notes:'Not',prices:[['SE1','0','0 %'],['SE2','1','+1 %'],['SE3','2','−2 %'],['SE4','3,2','−5 %']],
    sources:[['Källa','https://pris.example/']],sections:[['Läge','Kort','Text',[0]]],actions:['HEMLIG']};
  const r=readPublic(old,time(1));
  assert.equal(r.prices[3].changePct,-5);assert.equal(r.prices[3].orePerKWh,3.2);
  assert.equal(r.actions,undefined);assert.equal(r.period.start,cases[1][0]);
  assert.throws(()=>readPublic({...old,edition:'Vecka 51 · 21–27 december 2026'},time(1)));
  assert.throws(()=>readPublic({...old,sections:[['Läge','Rubrik','Text',[6]]]},time(1)));
});
test('Svensk schematext ger fyra priser. Fritext och interna råd stannar utanför partnerfält',()=>{
  const issue=prepareIssue({...editorial(),weeklyText:text},time(0));
  assert.deepEqual(issue.report,sample().report);
  assert.ok(!JSON.stringify(issue.report).includes('Internt'));
  assert.deepEqual(issue.internal,sample().internal);
  for (const bad of [text+text,text.replace('−4 %',''),text.replace('112,5','112,5 kr'),
    text.replace('vecka 50','vecka 49'),text.replace('vecka 51','vecka 52'),
    text.replace('öre/kWh','kr/MWh'),text.replace('exklusive','inklusive'),
    text.replace('SE4','SE5'),text.replace('SE2','SE1')]) {
    assert.throws(()=>prepareIssue({...editorial(),weeklyText:bad},time(0)));
  }
  assert.throws(()=>prepareIssue({...sample(),weeklyText:text},time(0)));
  const next=editorial();next.report.period.start=cases[1][0];
  assert.throws(()=>prepareIssue({...next,weeklyText:text},time(1)));
});
test('Lagring är atomär, idempotent och ordnad. Felaktig rättelse förstör inte tidigare utgåva',async t=>{
  const db=openLocal(); t.after(()=>db.close());
  const env={MARKET_STORAGE:'d1',DB:db,MARKET_ACCESS:allow};
  assert.equal(await save(db,0),'saved');assert.equal(await save(db,0),'unchanged');
  const bad=sample(1);bad.internal.revision=2;
  await assert.rejects(insertIssue(db,bad.report,bad.internal,time(1)));
  assert.equal((await latestIssue(env,time(1))).meta.id,'2026-W51-r1');
  const conflict=sample(0);conflict.report.headline='Ändrad';
  await assert.rejects(insertIssue(db,conflict.report,conflict.internal,time(1)));
  assert.equal(await save(db,1),'saved');assert.equal(await save(db,1,2),'saved');
  await assert.rejects(save(db,0,9,time(1)));
  const current=await json(env,'',time(1));
  assert.equal(current.meta.id,'2026-W52-r2');assert.equal(current.meta.stale,false);
  assert.equal((await query(env,actions,time(1),opts)).status,409);
  const a=await json(env,'?actions=1&issue=2026-W52-r2',time(1),opts);
  assert.deepEqual(a.actions,sample(1,2).internal.actions);
});
test('Skadad senaste rad ger föregående godkända rapport och varning. Nästa vecka återhämtar sig',async t=>{
  const db=openLocal();t.after(()=>db.close());
  const env={MARKET_STORAGE:'d1',DB:db};
  await save(db,0);await save(db,1);
  db.prepare("UPDATE market_reports SET public_json='{' WHERE period_start=?").bind(cases[1][0]).run();
  const previous=await json(env,'',time(1));
  assert.equal(previous.meta.id,'2026-W51-r1');assert.equal(previous.meta.fallback,true);assert.equal(previous.meta.stale,true);
  await save(db,2);
  const current=await json(env,'',time(2));assert.equal(current.meta.fallback,false);assert.equal(current.meta.id,'2026-W53-r1');
  assert.equal((await json({...envFor(),MARKET_STORAGE:'d1'})).meta.fallback,true);
});
test('Partnerfrågor hämtar inte privat kolumn, råd, text i kortet eller användarstyrd behörighet',async t=>{
  const db=openLocal();t.after(()=>db.close());await save(db,0);
  const statements=[];
  const env={MARKET_STORAGE:'d1',DB:{prepare(sql){statements.push(sql);return db.prepare(sql);}},MARKET_ACCESS:allow};
  for (const path of ['','?role=internal','?view=summary']) {
    const res=await query(env,path);
    assert.equal(res.status,200);assert.equal(res.headers.get('cache-control'),'private, no-store');
    const body=await res.text();
    assert.ok(!body.includes('actions') && !body.includes(sample().internal.actions[0]));
  }
  assert.ok(statements.every(s=>!s.includes('private_json')&&!s.includes('*')));
  for (const headers of [{},{Cookie:'session=partner','X-Role':'internal'},{Authorization:'internal'}]) {
    assert.equal((await query(env,actions,time(0),{headers})).status,403);
  }
  assert.equal(statements.length,3);
});
test('Interna svar kräver godkänd serverkontroll och rätt utgåva. Fel påverkar inte partnerdelen',async()=>{
  const env={...envFor(),MARKET_ACCESS:allow};
  for (const access of [undefined,{fetch:()=>{throw Error();}},{fetch:()=>Response.json({allow:'true'})}]) {
    assert.equal((await query({...env,MARKET_ACCESS:access},actions,time(0),opts)).status,403);
  }
  assert.deepEqual((await json(env,actions,time(0),opts)).actions,sample().internal.actions);
  env.MARKET_ACTIONS=envFor(1).MARKET_ACTIONS;
  assert.equal((await query(env,actions,time(0),opts)).status,503);
  assert.equal((await query(env)).status,200);
  env.MARKET_ACTIONS=JSON.stringify(sample().internal.actions);
  assert.equal((await query(env,actions,time(0),opts)).status,503);
  env.MARKET_ACTIONS_ID='2026-W51-r1';
  assert.equal((await query(env,actions,time(0),opts)).status,200);
  delete env.MARKET_ACTIONS;
  assert.equal((await query(env,actions,time(0),opts)).status,404);
});
test('Inget underlag, ogiltig JSON, kundsajt och otillåtna metoder',async()=>{
  assert.equal((await query({})).status,404);
  assert.equal((await query({MARKET_REPORT:'{'})).status,503);
  assert.equal((await query({...envFor(),CUSTOMER_SITE:'true'})).status,404);
  for (const method of ['POST','PUT','DELETE','PATCH']) {
    const res=await query(envFor(),'',time(0),{method});
    assert.equal(res.status,405);assert.equal(res.headers.get('allow'),'GET');
  }
});
test('Worker-routing från index.ts med isolerade externa beroenden',async()=>{
  const js=stripTypeScriptTypes(read('../runtime/worker/index.ts')).replace(/^import .*$/gm,'')
    .replace('import.meta.env.DEV','false').replace('export default worker;','return worker;');
  const worker=Function('marketResponse','customerApproval','sendOrderMail',js)(marketResponse,()=>11,()=>12);
  const req=path=>new Request('https://test.example'+path);
  assert.equal((await worker.fetch(new Request(base),{CUSTOMER_SITE:'true'},{})).status,404);
  assert.equal((await worker.fetch(new Request(base),{},{})).status,404);
  assert.equal(worker.fetch(req('/api/internal/approval'),{CUSTOMER_SITE:'true'},{}),11);
  assert.equal(worker.fetch(req('/api/order-mail'),{},{}),12);
});
test('Körresultat från schemat kräver fullständig text, rätt publiceringsdatum och lyckad körning',()=>{
  const latest_result={completed_at:'2026-12-21T07:48:00Z',is_failure_message:false,content_truncated:false,content_text:text};
  const input={...editorial(),latest_result};
  assert.deepEqual(prepareIssue(input,time(0)).report,sample().report);
  for (const change of [{content_truncated:true},{completed_at:null},{is_failure_message:true},
    {completed_at:'2026-12-21T23:15:00Z'},{content_text:'ingen tabell'}]) {
    assert.throws(()=>prepareIssue({...input,latest_result:{...latest_result,...change}},time(0)));
  }
});

test('Privat Sites-inloggning kräver både identitet och matchande ägaradress för rätt utgåva',async()=>{
  const env={...envFor(),MARKET_OWNER_EMAIL:'owner@example.org',MARKET_ACTIONS_ID:'2026-W51-r1',
    MARKET_ACTIONS:JSON.stringify(sample().internal.actions)};
  const identity={'oai-authenticated-user-id':'user-demo','oai-authenticated-user-email':'Owner@example.org'};
  for (const headers of [{},{'X-Role':'admin'},{...identity,'oai-authenticated-user-id':''},
      {...identity,'oai-authenticated-user-email':'partner@example.org'}]) {
    assert.equal((await query(env,actions,time(0),{headers})).status,403);
  }
  assert.equal((await query(env,actions,time(0),{headers:identity})).status,200);
  assert.equal((await query({...env,MARKET_ACCESS:allow},actions,time(0),{headers:identity})).status,403);
  assert.equal((await json(env,'',time(0),{headers:identity})).actions,undefined);
});
