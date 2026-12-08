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


const A=P.prototypeUsers;
const menu=()=>Array.from(d.querySelectorAll('#nav [data-go]'),b=>[b.dataset.go,b.textContent.trim()]);
const text=()=>d.querySelector('#view').textContent.replace(/\s+/g,' ').trim();
const active=()=>Array.from(d.querySelectorAll('#nav [aria-current="page"]')).length;
const routes=['overview','internal-orders','commerce-links','partner-results','kickback','channel-economics','partners','partner-detail','partner-sales','partner-insights','products','movein-contracts','movein-cases','support','customer-cases','academy','academy-library','product-facts','price-admin','commission-models','user-admin','settings','commerce-demo'];
for(const user of ['demo-admin','demo-internal']){
 A.signIn(user);const expected=menu();
 assert.equal(new Set(expected.map(x=>x[0])).size,expected.length);
 assert.equal(new Set(expected.map(x=>x[1])).size,expected.length);
 for(const route of routes){P.go(route);assert.deepEqual(menu(),expected,user+' stable on '+route);assert.equal(P.role,'internal');assert.equal(active(),1,'one selected group on '+P.page);}
 assert.ok(!expected.some(x=>x[0]==='commerce-links'));
}
const propertyRoutes=['overview','estate-home','estate-portfolio','estate-cases','movein-contracts','property-intake','property-import','property-results','academy','academy-library','support','partner-hub-agreement'];
for(const user of ['demo-estate-manager','demo-syd-manager','demo-vast-manager','demo-vast-seller-1']){
 A.signIn(user);const expected=menu();
 for(const route of [...propertyRoutes,'test-sales','test-kundrum','order-list','order-customers','products','shared-commission']){
  P.go(route);assert.deepEqual(menu(),expected,user+' stable on '+route);
  assert.equal(active(),1,'one selected group on '+user+':'+P.page);
 }
}
// Identical content, rights and identity between a real partner login and preview.
for(const user of ['demo-estate-manager','demo-syd-manager','demo-vast-seller-1']){
 A.signIn(user);const partner=P.partner,expectedMenu=menu(),snapshots=new Map();
 const targets=[...propertyRoutes,'test-sales','order-list','order-customers','products'];
 for(const route of targets){if(A.allowed(route)){P.go(route);snapshots.set(route,{page:P.page,body:text()});}}
 A.signIn('demo-admin');const adminMenu=menu();P.previewPartner(partner);assert.ok(A.selectPreview(user));
 assert.equal(w.sessionStorage.getItem('partnerlabb.preview-user.v1'),user);assert.ok(A.isPreview());assert.equal(A.current().id,user);assert.equal(A.signedIn().id,'demo-admin');assert.ok(!A.admin()&&!A.internal());
 assert.deepEqual(menu(),expectedMenu);
 for(const [route,snapshot] of snapshots){P.go(route);assert.equal(P.page,snapshot.page);assert.equal(text(),snapshot.body,'preview matches '+user+':'+route);assert.deepEqual(menu(),expectedMenu);}
 assert.ok(!A.allowed('price-admin'));assert.ok(!A.allowed('user-admin'));assert.ok(!A.scope(partner==='syd'?'vast':'syd'));
 P.returnInternal();assert.equal(A.current().id,'demo-admin');assert.equal(P.role,'internal');assert.deepEqual(menu(),adminMenu);
}
A.signIn('demo-estate-manager');
assert.ok(!menu().some(x=>['estate-home','movein-contracts'].includes(x[0])),'one combined property workspace');
assert.ok(d.querySelector('[aria-label="Fastigheter & inflyttning"] [data-go="movein-contracts"]'));
A.signIn('demo-admin');
const before=JSON.stringify(P.state),expected=menu();
P.openPartnerWork('vast','order-list');assert.equal(new URL(w.location.href).searchParams.get('partner'),'vast');assert.equal(P.role,'internal');assert.deepEqual(menu(),expected);assert.ok(P.orderWorkspace.orders().length);
assert.equal(JSON.stringify(P.state),before,'navigation must not mutate saved data');
P.previewPartner('estate1');assert.equal(A.current().id,'demo-estate-manager');
P.go('movein-contracts');assert.ok(d.querySelector('[data-mi-register]'));assert.ok(!d.querySelector('[data-mi-room]'));
P.returnInternal();
const employee=P.partnerSetup.saveProfile({name:'QA Personalpartner',partnerType:'employee'}).id;
assert.ok(employee);
assert.ok(A.saveUser({name:'QA Personalansvarig',email:'personal@qa.example',role:'manager',partner:employee,active:true}).ok);
const employeeUser=A.previewCandidates(employee)[0];
assert.ok(P.testServices.setRights(employeeUser.id,P.testServices.userLimits(employeeUser)).ok);
P.previewPartner(employee);assert.match(text(),/Personalavtal/);assert.match(text(),/QA Personalpartner/);
const employeeMenu=menu();P.go('employee-overview');assert.deepEqual(menu(),employeeMenu);assert.equal(active(),1);
// An internal selection in a pasted URL must not override its partner workspace.
w.history.replaceState(null,'','/?workspace='+employee+'&partner=syd#overview');
w.dispatchEvent(new w.PopStateEvent('popstate'));
assert.equal(P.partner,employee);assert.match(text(),/QA Personalpartner/);
A.signOut();assert.ok(!A.current()&&!A.isPreview());
dom.window.close();
console.log('PASS stable menus, single active group, partner preview identity/permissions/content, combined property workspace, internal order scope and unchanged data');
