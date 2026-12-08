import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';

const dom=new JSDOM(fs.readFileSync('dist/index.html','utf8'),{url:'https://demo.example/',runScripts:'outside-only'});
const w=dom.window, d=w.document;
await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
w.scrollTo=()=>{}; w.HTMLElement.prototype.scrollIntoView=()=>{};
w.matchMedia=()=>({matches:false,addEventListener(){}});
w.HTMLDialogElement.prototype.close=function(){this.open=false};
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
for(const script of d.querySelectorAll('script[src]')) {
  if(!script.getAttribute('src').startsWith('vendor/'))w.eval(fs.readFileSync('dist/'+script.getAttribute('src'),'utf8'));
}
d.dispatchEvent(new w.Event('DOMContentLoaded'));
const P=w.Portal, click=selector=>{const button=d.querySelector(selector);assert.ok(button,selector);button.click()};
function menu(){return Array.from(d.querySelectorAll('#nav button'),b=>b.textContent.trim())}
P.prototypeUsers.signIn('demo-vast-seller-1');assert.ok(menu().includes('Säljyta'));assert.ok(!menu().includes('Fastighetsbestånd')); click('#nav [data-go="test-sales"]');assert.equal(P.page,'test-sales');
P.prototypeUsers.signIn('demo-syd-manager');assert.ok(menu().includes('Säljyta'));assert.ok(menu().includes('Fastigheter & inflyttning'));
click('#nav [data-go="estate-home"]');assert.equal(P.page,'estate-home');assert.equal(P.prototypeUsers.current().id,'demo-syd-manager');
click('#nav [data-go="test-sales"]');assert.equal(P.page,'test-sales');assert.equal(P.prototypeUsers.current().id,'demo-syd-manager');
P.prototypeUsers.signIn('demo-vast-manager');click('#nav [data-go="partner-hub-results"]');assert.equal(P.page,'partner-results-overview');click('.hub-tabs [data-go="legacy-order-commission"]');assert.ok(d.querySelector('.oc-monthly-table'));click('#nav [data-go="academy"]');assert.equal(P.page,'academy');assert.ok(d.querySelector('#view [data-go="academy-library"]'));
P.prototypeUsers.signIn('demo-estate-manager');assert.ok(menu().includes('Översikt'));assert.ok(!menu().includes('Fastighetsbestånd'));assert.ok(!menu().includes('Säljyta'));click('#nav [data-go="partner-hub-results"]');assert.equal(P.page,'partner-results-overview');click('.hub-tabs [data-go="property-results"]');
P.go('estate-home');assert.ok(d.querySelector('[data-unit-search]'));click('[data-estate-unit="a1"]');
assert.equal(P.page,'estate-portfolio');
const form=d.querySelector('#estate-change');
assert.ok(form);
form.elements.name.value='Hyresgäst Exempel'; form.elements.email.value='test@kund.example';
form.elements.date.value=form.elements.date.min; form.elements.authority.value='TEST-34';
form.elements.valid.checked=true;
w.fetch=async()=>({ok:true,json:async()=>({accepted:true,recipient:'test@demo.example'})});
form.requestSubmit();
await new Promise(resolve=>setTimeout(resolve,0));
const row=P.state.estateEvents.estate1.a1[0];
click('[data-go="estate-cases"]');click('[data-event="'+row.id+'"]');
assert.ok(d.getElementById('estate-event-'+row.id).querySelector('details').open);
assert.equal(P.state.estateEvents.estate1.a1.length,1);
click('[data-estate-back]');
const search=d.querySelector('[data-unit-search]');search.value='Parkvägen';search.oninput();
assert.equal(d.querySelectorAll('[data-unit-address]:not([hidden])').length,1);
P.prototypeUsers.signIn('demo-admin');P.go('partners');
click('[data-is-partner="estate1"]');click('[data-is-tab="services"]');click('[data-is-preview-services="estate1"]');
assert.equal(P.page,'overview');
click('#view [data-go="estate-home"]');assert.ok(d.querySelector('[data-unit-search]'));
P.prototypeUsers.signIn('demo-admin');
assert.equal(P.commerce.installDemo().ok,true);
P.prototypeUsers.signIn('demo-vast-manager');P.go('partner-hub-services');
assert.ok(d.querySelector('#view [data-go="commerce-links"]'));
assert.doesNotMatch(d.querySelector('#view').textContent,/commerce-links,Kunder/);
P.prototypeUsers.signIn('demo-estate-manager');P.go('partner-hub-results');
assert.equal(P.page,'partner-results-overview');click('.hub-tabs [data-go="shared-commission"]');
assert.match(d.querySelector('#view').textContent,/1\s?500 kr/);

P.go('overview');assert.ok(d.querySelector('.hub-dashboard'));
assert.match(d.querySelector('#view').textContent,/Fastighetsbestånd/);
assert.match(d.querySelector('#view').textContent,/Så här har vi räknat/);
P.prototypeUsers.signIn('demo-syd-manager');P.go('overview');
assert.match(d.querySelector('#view').textContent,/Försäljning/);
assert.match(d.querySelector('#view').textContent,/Fastighetsbestånd/);
P.prototypeUsers.signIn('demo-vast-seller-1');P.go('overview');
assert.doesNotMatch(d.querySelector('#view').textContent,/Fastighetsbestånd|Så här har vi räknat/);
P.prototypeUsers.signIn('demo-vast-manager');P.go('shared-commission');
assert.equal(d.querySelectorAll('[data-co-report]').length,0,'Details are visible inline');
assert.match(d.querySelector('#view').textContent,/Godkända|Kvalificerade/);
assert.match(d.querySelector('#view').textContent,/Avräkning per godkännandemånad/);
assert.equal(d.querySelectorAll('[data-co-excel]').length,3);

// Real service grouping, shared waterfall and one shared multi-period selection.
for(const [user,groups] of [['demo-vast-manager',['sales','compensation','support']],['demo-estate-manager',['property','compensation','support']],['demo-syd-manager',['sales','property','compensation','support']]]){
 P.prototypeUsers.signIn(user);P.go('overview');
 assert.deepEqual(Array.from(d.querySelectorAll('[data-hub-service]'),n=>n.dataset.hubService),groups);
 assert.equal(d.querySelectorAll('[aria-label="Periodfilter"]').length,1);
}
P.prototypeUsers.signIn('demo-vast-manager');
Object.assign(P.orderWorkspace.dashboardFilter(),{mode:'month',year:'2026',month:'12',multi:{month:['2026-12','2027-01']}});P.go('overview');
assert.equal(d.querySelectorAll('[data-co-excel]').length,2);
const flow=d.querySelector('.ow-flow').textContent;
click('[data-ow-stage="confirmed"]');assert.equal(P.page,'order-list');
assert.equal(P.orderWorkspace.dashboardFilter().status,'stage:confirmed');
assert.equal(d.querySelector('.ow-flow .pm-period').textContent.includes('2027'),true);
P.go('test-sales');assert.ok(d.querySelector('.ow-flow'));
const open=P.orderWorkspace.startProductOrder;let preset;
P.orderWorkspace.startProductOrder=v=>preset=v;click('[data-hub-order]');assert.ok(preset.product);P.orderWorkspace.startProductOrder=open;
assert.equal(d.querySelector('[data-hub-service="property"]'),null);
dom.window.close();
console.log('PASS anpassad meny, samlade tjänster, samma inflyttning och ärende, beståndssökning och intern förhandsvisning');
