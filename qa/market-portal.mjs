// Hela översikten med befintliga demokonton och lokala svar. Körs i portalens QA-miljö.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {JSDOM,VirtualConsole} from 'jsdom';
import {examples} from './market/responses.mjs';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
const errors=[],vc=new VirtualConsole();
vc.on('jsdomError',e=>errors.push(e.message));
const dom=new JSDOM(source('index.html'),{url:'https://demo.example/',runScripts:'outside-only',virtualConsole:vc});
const w=dom.window,d=w.document;
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const mock=(await examples()).w53,calls=[];
try {
  await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
  w.scrollTo=()=>{};w.HTMLElement.prototype.scrollIntoView=()=>{};
  w.matchMedia=()=>({matches:false,addEventListener(){}});
  w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
  w.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new w.Event('close'));};
  w.fetch=async url=>{
    calls.push(url);
    const kind=url.includes('summary')?'summary':url.includes('actions=1')?'internal':'full';
    return {ok:true,json:async()=>mock[kind].body};
  };
  for (const script of d.querySelectorAll('script[src]')) {
    const name=script.getAttribute('src');
    if (!name.startsWith('vendor/')) w.eval(source(name));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded'));await settle();
  const P=w.Portal,A=P.prototypeUsers;
  const card=()=>d.querySelector('.market-open');
  assert.equal(card(),null);
  for (const role of ['customer','customer-admin','customer-manager']) {
    assert.equal(A.signIn('demo-'+role).ok,true);await settle();assert.equal(card(),null);
  }
  assert.equal(calls.length,0);
  for (const role of ['vast-manager','vast-seller-1','estate-manager','internal','admin','preview']) {
    calls.length=0;
    if (role==='preview') P.previewPartner('vast');
    else assert.equal(A.signIn('demo-'+role).ok,true);
    await settle();
    assert.equal(P.page,'overview');assert.equal(d.querySelectorAll('.market-open').length,1);
    assert.deepEqual(calls,['/api/market-report.json?view=summary']);
    assert.match(card().textContent,/Vecka 53/);
    card().click();await settle();
    const inside=['admin','internal'].includes(role);
    assert.equal(d.querySelectorAll('.market-internal li').length,inside?3:0);
    assert.equal(calls.length,inside?3:2);
    assert.equal(d.querySelector('.market-se4 td').textContent,'108,0');
    d.querySelector('.market-close').click();await settle();assert.equal(d.activeElement,card());
  }
  A.signOut();await settle();assert.equal(card(),null);
  assert.deepEqual(errors,[]);
  console.log('PASS portalens översikt, åtta demokonton, förhandsvisning, rollanrop, dialog, fokus och utloggning');
} finally { dom.window.close(); }
