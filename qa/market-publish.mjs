import {test} from 'node:test';
import assert from 'node:assert/strict';
import {openLocal} from '../scripts/market-local-db.mjs';
import {publish} from '../runtime/server/market-publish.mjs';
import {marketResponse} from '../runtime/server/market-api.mjs';
import {sample,time} from './market/fixtures.mjs';

const env=()=>({DB:openLocal(),MARKET_STORAGE:'d1',MARKET_SYNC_SECRET:'x'.repeat(48)});
const registry={opportunity:'Exempel för fastighetsägare',sales:'Exempel för säljarna'};
const url='https://portal.example/api/market-publish';
const input=(i=0,n=1)=>{
  const data=sample(i,n);
  data.report.sources.forEach(s=>s.url='https://example.org/'+s.id);
  return {...data,registry,reviewed:true,operation:n===1?'publish':'correct'};
};
const send=(e,x,now=time(0),headers={})=>publish(new Request(url,{method:'POST',
  headers:{'X-Market-Task':'weekly-v1','content-type':'application/json',...headers},body:JSON.stringify(x)}),e,now);
const read=(e,q='',now=time(0))=>marketResponse(new Request('https://portal.example/api/market-report.json'+q),e,now);
test('Bara tjänstetrafik på ägarprivat sajt. Underlag med utelämnade kontroller eller intern text stoppas',async t=>{
  const e=env();t.after(()=>e.DB.close());
  for(const headers of [{origin:'https://demo.example'},{'sec-fetch-site':'same-origin'},{'oai-authenticated-user-id':'guest'},{'X-Market-Task':''}])
    assert.equal((await send(e,input(),time(0),headers)).status,403);
  for(const mutate of [x=>x.report.intro=x.internal.actions[0],x=>x.reviewed=false,x=>x.report.prices.pop(),
      x=>x.registry=null,x=>x.report.sections.shift(),x=>x.internal.revision=7]) {
    const data=input();mutate(data);assert.equal((await send(e,data)).status,422);
  }
  assert.equal((await send(e,input(),time(1))).status,422);
  assert.equal((await send(e,{...input(),operation:'check'})).status,200);
  assert.equal((await read(e)).status,404);
});
test('Samma data vid omförsök, historik, interna avgränsningar, rättelser och årsskifte',async t=>{
  const e=env();t.after(()=>e.DB.close());
  for(let i=0;i<4;i++){
    const data=input(i);
    for(const result of ['saved','unchanged'])assert.equal((await (await send(e,data,time(i))).json()).result,result);
    data.report.headline='Konflikt';
    assert.equal((await send(e,data,time(i))).status,409);
  }
  const fix=input(0,2);fix.report.publishedOn=fix.internal.publishedOn='2027-01-11';
  assert.equal((await send(e,fix,time(3))).status,200);
  const a=await (await read(e,'?view=archive',time(3))).json();
  assert.equal(a.items.length,5);assert.equal(a.items[0].id,'2027-W01-r1');
  const past=await (await read(e,'?history=2026-W51-r2',time(3))).json();
  assert.equal(past.meta.historical,true);
  assert.equal((await read(e,'?history=2027-W53-r1',time(3))).status,404);
  assert.equal((await read(e,'?history=2026-W51-r2&issue=2026-W51-r2&actions=1',time(3))).status,403);
  assert.ok(!JSON.stringify(past).includes(registry.sales));
  const packet=await (await publish(new Request(url+'?transfer=2026-W51-r2',{headers:{'X-Market-Task':'weekly-v1'}}),e,time(3))).json();
  assert.deepEqual(JSON.parse(packet.payload).registry,registry);
  assert.ok(!packet.payload.includes(fix.internal.actions[0]));
});
test('Migrering hämtar bara befintlig utgåva från skyddade inställningar',async t=>{
  const e=env();t.after(()=>e.DB.close());
  e.MARKET_REPORT=JSON.stringify(sample().report);
  e.MARKET_ACTIONS=JSON.stringify(sample().internal.actions);
  const data={operation:'seed',registry};
  assert.equal((await send(e,data)).status,422);
  e.MARKET_ACTIONS_ID='2026-W51-r1';
  assert.equal((await send(e,data)).status,200);
  delete e.MARKET_REPORT;
  const r=await (await read(e)).json();assert.equal(r.meta.id,'2026-W51-r1');
});
