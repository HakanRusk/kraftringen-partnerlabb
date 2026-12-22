import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {examples} from './market/responses.mjs';

const examplesByKey=await examples();
const script=readFileSync(new URL('../dist/market-report.js',import.meta.url),'utf8');
const settle=()=>new Promise(resolve=>setImmediate(resolve));

async function setup(t,role='manager',key='w51') {
  const dom=new JSDOM('<main></main>',{runScripts:'outside-only',url:'https://portal.example/'});
  const w=dom.window,d=w.document,view=d.querySelector('main');
  const state={role,key,allow:true,preview:false,calls:[]};
  const P=w.Portal={page:'overview',prototypeUsers:{
    current:()=>state.role && {id:'test-'+state.role,role:state.role},
    internal:()=>['admin','internal'].includes(state.role),
    isPreview:()=>state.preview
  }};
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  w.fetch=async (url,options)=>{
    assert.equal(options.cache,'no-store');
    const which=url.includes('summary')?'summary':url.includes('actions=')?(state.allow?'internal':'denied'):'full';
    state.calls.push(which);
    if (state.offline) throw Error();
    const res=structuredClone(examplesByKey[state.key][which]);
    if (state.wait) await state.wait;
    if (state.mutate) state.mutate(res.body);
    return {ok:res.status===200,status:res.status,json:async()=>res.body};
  };
  w.eval(script);
  state.mount=async()=>{
    view.replaceChildren();
    P.role=P.prototypeUsers.internal()&&!state.preview?'internal':'partner';
    P.mountMarketReport(view);
    await settle();
  };
  state.find=selector=>d.querySelector(selector);
  state.card=()=>state.find('.market-open');
  state.open=async()=>{state.card().click();await settle();};
  state.close=()=>state.find('.market-close').click();
  state.wake=async()=>{w.dispatchEvent(new w.Event('online'));await settle();};
  state.P=P;
  t.after(()=>{view.replaceChildren();dom.window.close();});
  await state.mount();
  return state;
}
test('Ingen hämtning utan konto, i kundroller eller utanför översikten',async t=>{
  const x=await setup(t,'');
  for(const role of ['customer','customer_manager','customer_admin','unknown']) {
    x.role=role;await x.mount();assert.equal(x.card(),null);
  }
  x.role='manager';x.P.page='partners';await x.mount();
  assert.equal(x.card(),null);assert.deepEqual(x.calls,[]);
});
test('Partnerkortet hämtar bara metadata. Alla veckobyten mellan laddning och öppning ger en enhetlig vy',async t=>{
  const x=await setup(t);
  assert.deepEqual(x.calls,['summary']);
  for (const [key,week,price,delta] of [['w51',51,'112,5','−4 %'],['w52',52,'135,0','+20 %'],['w53',53,'108,0','−20 %'],['w01',1,'108,0','0 %']]) {
    x.key=key;
    await x.open();
    assert.ok(x.card().textContent.includes('Vecka '+week+' · '));
    assert.ok(x.card().textContent.includes(price));
    assert.equal(x.find('.market-se4 td').textContent,price);
    assert.equal(x.find('.market-change').textContent,delta);
    assert.equal(x.find('.market-se4 td:last-child').textContent,delta);
    assert.equal(x.find('.market-edition span').textContent,x.find('.market-date').textContent);
    assert.equal(x.find('.market-published').textContent,x.find('.market-bar strong').textContent);
    assert.equal(x.find('.market-internal'),null);
    assert.equal(x.find('.market-reader a').rel,'noopener noreferrer');
    x.close();assert.equal(x.find('dialog'),null);
    assert.equal(x.card().ownerDocument.activeElement,x.card());
  }
  assert.ok(!x.calls.includes('internal'));
});
test('Interna råd kräver rätt svar. Partnerförhandsvisning, roller och nekad åtkomst',async t=>{
  const x=await setup(t,'admin');
  await x.open();assert.equal(x.find('.market-internal ol').children.length,3);x.close();
  x.allow=false;x.role='internal';await x.mount();await x.open();
  assert.equal(x.find('.market-internal ol'),null);assert.match(x.find('.market-internal').textContent,/inte tillgängliga/);x.close();
  x.allow=true;x.preview=true;await x.mount();await x.open();
  assert.equal(x.find('.market-internal'),null);assert.equal(x.calls.at(-1),'full');x.close();
  x.preview=false;x.role='seller';await x.mount();await x.open();assert.equal(x.find('.market-internal'),null);
});
test('Nätfel använder tidigare läst utgåva med varning. Försenad och skadad rad är daterade',async t=>{
  const x=await setup(t,'manager','late');
  assert.match(x.find('.market-status').textContent,/Uppdatering saknas/);
  await x.open(); x.close();
  x.offline=true;await x.open();
  assert.match(x.find('dialog .market-status').textContent,/misslyckades/);x.close();
  x.offline=false;x.key='invalid';await x.mount();
  assert.match(x.find('.market-status').textContent,/senast godkända/);
  x.key='w52';await x.wake();assert.match(x.card().textContent,/135,0/);
  x.key='w51';await x.wake();assert.match(x.card().textContent,/135,0/);
  assert.match(x.find('.market-status').textContent,/misslyckades/);
});
test('Inget pris vid tomt eller ogiltigt svar, återhämtning och säkert renderad text',async t=>{
  const x=await setup(t,'manager','empty');
  assert.equal(x.find('.market-quote'),null);
  x.key='bad';await x.open();assert.equal(x.find('dialog'),null);
  x.key='w51';x.mutate=d=>d.report.prices.pop();await x.open();
  assert.equal(x.find('.market-quote'),null);
  x.mutate=d=>d.report.sources[0].url='javascript:alert(1)';await x.open();assert.equal(x.find('dialog'),null);
  x.mutate=d=>d.report.headline='<img src=x onerror=alert(1)>';await x.open();
  assert.equal(x.find('dialog img'),null);assert.match(x.find('dialog h2').textContent,/img src/);
});
test('Ett fördröjt svar kan inte öppna fel vy efter rollbyte eller dubbelklick',async t=>{
  const x=await setup(t,'internal');
  let done;
  x.wait=new Promise(resolve=>{done=resolve;});
  x.card().click();x.card().click();assert.equal(x.calls.filter(c=>c==='full').length,1);
  x.role='customer';await x.mount();done();await settle();
  assert.equal(x.find('dialog'),null);assert.equal(x.card(),null);assert.ok(!x.calls.includes('internal'));
});
test('Återbesök uppdaterar även förseningsflaggan på en tidigare öppnad reservkopia',async t=>{
  const x=await setup(t);
  await x.open();x.close();x.key='late';await x.wake();
  x.offline=true;await x.open();
  assert.match(x.find('dialog .market-status').textContent,/Uppdatering saknas/);
});
