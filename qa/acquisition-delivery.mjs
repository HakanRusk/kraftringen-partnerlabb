// Endast Node 24. Simulerar gränsen mellan privat ingång och Worker utan nättrafik.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync as file} from 'node:fs';
import {acquisition,appendRevision} from '../runtime/server/acquisition.mjs';
import {samples,original50} from './acquisition-samples.mjs';

const sql=new DatabaseSync(':memory:');
const migration=name=>sql.exec(file(new URL('../runtime/drizzle/'+name+'.sql',import.meta.url),'utf8'));
migration('0002_digital_acquisition');
const start=structuredClone(samples[0]);
Object.assign(start,{id:'start',start:'2026-11-01',end:'2026-11-23',publishedOn:'2026-11-23',headline:'Arkivets start'});
delete start.schemaVersion;delete start.flow;
sql.prepare('INSERT INTO acquisition_reports VALUES (?,?,?,?)').run(start.id,start.publishedOn,start.headline,JSON.stringify(start));
migration('0003_acquisition_revisions');

const root='https://private.example';
const env={ACQUISITION_EMPLOYEE_IDS:'["team"]',ACQUISITION_PRIVATE_ORIGIN:root,DB:{prepare(q){
  const stmt=sql.prepare(q);let params=[];
  return {bind(...args){params=args;return this;},first:()=>stmt.get(...params),
    run:()=>({meta:stmt.run(...params)}),all:()=>({results:stmt.all(...params)})};
}}};
const taskHeader={'X-Acquisition-Task':'acquisition-v1','Content-Type':'application/json'};
const gateway=(actor,day,query='',body,headers={})=>{
  // Testdubbel. Plattformen validerar tjänsteåtkomst och ersätter identitetshuvuden.
  if(!actor)return new Response(null,{status:401});
  const h=new Headers(headers);
  for(const key of [...h.keys()])if(key.startsWith('oai-'))h.delete(key);
  if(actor!=='scheduled')h.set('oai-authenticated-user-id',actor);
  const req=new Request(root+'/api/digital-kundanskaffning'+query,{headers:h,method:body?'POST':'GET',body:JSON.stringify(body)});
  return acquisition(req,env,new Date(day+'T07:00:00Z'));
};
const at=day=>async(query='',body)=>{const res=await gateway('scheduled',day,query,body,taskHeader);
  const data=await res.json();assert.equal(res.status,200,JSON.stringify(data));return data;};
const publish=async report=>{
  const send=at(report.publishedOn),{request}=await send('?instructions=1');
  for(const field of ['id','start','end','publishedOn','schemaVersion'])assert.equal(report[field],request.report[field]);
  assert.deepEqual(Object.keys(report).sort(),Object.keys(request.report).sort());
  const current=await send();
  if(current.items.some(i=>i.id===report.id))return 'reuse';
  request.report=report;
  assert.equal((await send('',request)).result,'validated');
  assert.equal((await send()).items.length,current.items.length);
  request.operation='publish';
  const saved=await send('',request);assert.equal(saved.verified,true);assert.equal(saved.id,report.id);
  const read=await send('?id='+report.id);
  assert.deepEqual(read.report,report);assert.equal(read.items.filter(i=>i.id===report.id).length,1);
  return saved.result;
};
try{
  const day='2026-12-28',send=at(day);
  assert.deepEqual((await send()).report,start);
  for(const report of [samples[2],original50,samples[0]])assert.equal(await publish(report),'saved');
  assert.equal(await appendRevision(env.DB,{expectedRevision:1,report:samples[1],reason:'Uppdaterat mätetal för partnerlänkar'},new Date('2026-12-15')),2);
  assert.deepEqual((await send('?id=2026-W50')).report,samples[1]);
  assert.deepEqual((await send('?id=2026-W50&revision=1')).report,original50);
  const template=(await send('?instructions=1')).request.report;
  assert.equal(template.id,'2026-W52');assert.equal(template.start,'2026-12-21');assert.equal(template.end,'2026-12-27');
  const weekly={...samples[0],id:template.id,start:template.start,end:template.end,publishedOn:day,headline:'Fiktiv kontroll av veckoleveransen'};
  assert.equal(await publish(weekly),'saved');assert.equal(await publish(weekly),'reuse');
  assert.equal((await send()).items.length,5);
  for(const actor of [null,'customer','partner']){
    const spoof={...taskHeader,'oai-authenticated-user-id':'team','x-role':'internal'};
    for(const query of ['','?instructions=1','?q=flytt','?category=seo','?id=2026-W50&revision=1']){
      const res=await gateway(actor,day,query,undefined,spoof);
      assert.equal(res.status,actor?403:401);
      assert.doesNotMatch(await res.text(),/2026-W|headline|summary/);
    }
    assert.equal((await gateway(actor,day,'',{operation:'publish',report:weekly},spoof)).status,actor?403:401);
  }
  assert.equal((await gateway('team',day)).status,200);
  assert.equal((await gateway('team',day,'?instructions=1')).status,403);
  const stamp=Date.parse('2027-01-04T07:00:00Z');
  for(let i=0;i<30;i++){
    const date=new Date(stamp+7*i*86400000).toISOString().slice(0,10);
    const {id,start,end,publishedOn}=(await at(date)('?instructions=1')).request.report;
    assert.equal(await publish({...weekly,id,start,end,publishedOn}),'saved');
  }
  assert.deepEqual((await send('?q=flyttdatum')).items.map(x=>x.id),['2026-W50']);
  assert.equal((await send('?category=flow')).items.length,34);
  assert.equal((await send()).items.at(-1).id,'start');
  console.log('PASS migrering från v59, måndag 28/12, fyra ämnen, återläsning, omkörning, rättelse, 35 arkivposter och simulerad privat ingång.');
}finally{sql.close();}
