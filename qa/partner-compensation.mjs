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



const A=P.prototypeUsers,C=P.partnerCompensation;
const text=()=>d.querySelector('#view').textContent;
const clean=()=>assert.doesNotMatch(d.querySelector('#nav').textContent+' '+text(),/provision|kickback|ersättning|förskott|fakturaunderlag/i,P.page);
A.signIn('demo-admin');
for(const [id,s] of [['vast','sales'],['syd','sales'],['estate1','property']])assert.ok(C.save(id,s,{kind:'none',from:'2026-01'}).ok);
for(const user of ['demo-vast-manager','demo-syd-manager','demo-estate-manager','demo-vast-seller-1']){
 A.signIn(user);
 for(const route of ['overview','partner-hub-results','test-sales','order-list','order-customers','estate-home','estate-portfolio','estate-cases','movein-contracts','property-results','partner-hub-agreement']){
  if(!A.allowed(route))continue;P.go(route);clean();
 }
 assert.equal(C.any(),false);assert.equal(A.allowed('shared-commission'),false);assert.equal(A.allowed('legacy-order-commission'),false);
 assert.equal(P.commerceUI.reportPanel(P.partner,['2026-10']),'');
 assert.ok(d.querySelector('#nav [data-go="partner-hub-results"]'));
}
A.signIn('demo-admin');
assert.ok(C.save('vast','sales',{kind:'commission',model:'legacy-sales',from:'2026-05',to:'2026-09'}).ok);
const before=JSON.stringify(P.state),save=P.save;P.save=()=>false;
assert.equal(C.save('vast','sales',{kind:'none',from:'2026-06'}).ok,false);assert.equal(JSON.stringify(P.state),before);P.save=save;
assert.equal(C.save('vast','sales',{kind:'commission',model:'unknown',from:'2026-06'}).ok,false);
assert.equal(C.save('vast','property',{kind:'none',from:'2026-06'}).ok,false);
A.signIn('demo-vast-manager');
assert.ok(C.can('vast','sales','2026-05'));assert.ok(C.can('vast','sales','2026-09'));assert.equal(C.can('vast','sales','2026-10'),false);assert.equal(C.can('syd','sales','2026-05'),false);
P.go('partner-hub-results');assert.ok(d.querySelector('[data-go="legacy-order-commission"]'));
P.go('legacy-order-commission');assert.ok(!d.querySelector('[data-oc-export="2026-10"]'));
const body=text();A.signIn('demo-admin');P.previewPartner('vast');A.selectPreview('demo-vast-manager');P.go('legacy-order-commission');assert.equal(text(),body);
A.signIn('demo-vast-seller-1');assert.equal(C.any(),false);P.go('partner-hub-results');clean();
A.signIn('demo-admin');
const id=P.partnerSetup.saveProfile({name:'QA Ny partner',partnerType:'property'}).id;
assert.deepEqual(Array.from(C.records(id,'property')),[]);
assert.ok(A.saveUser({name:'QA Förvaltare',email:'qa@partner.example',role:'manager',partner:id,active:true}).ok);
const u=A.previewCandidates(id)[0];assert.ok(P.testServices.setRights(u.id,P.testServices.userLimits(u)).ok);
P.previewPartner(id);P.go('property-results');clean();assert.equal(C.any(),false);
A.signIn('demo-admin');assert.ok(P.commerce.installDemo().ok);assert.ok(P.commerce.setClock('2027-02-28').ok);
// An explicit no-entitlement setting survives installing shared models.
A.signIn('demo-estate-manager');assert.equal(C.shared('estate1'),false);
A.signIn('demo-admin');assert.ok(C.save('estate1','property',{kind:'other',model:'shared',from:'2026-12',to:'2027-01'}).ok);
A.signIn('demo-estate-manager');assert.ok(C.shared('estate1','2027-01'));assert.equal(C.shared('estate1','2027-02'),false);
assert.equal(P.commerce.report('estate1','2027-02').amount,null);
const panel=P.commerceUI.reportPanel('estate1',['2026-12','2027-01','2027-02']);assert.match(panel,/data-co-excel="estate1\|2027-01"/);assert.doesNotMatch(panel,/data-co-excel="estate1\|2027-02"/);
A.signIn('demo-admin');assert.ok(P.commerce.setClock('2026-12-01').ok);A.signIn('demo-estate-manager');assert.equal(P.commerce.report('estate1','2026-12').amount,0);assert.match(P.commerceUI.reportPanel('estate1',['2026-12']),/data-co-excel/);
dom.window.close();console.log('PASS compensation visibility, dated rights, no-entitlement defaults, preview parity, cross-partner isolation, export gating and save rollback');
