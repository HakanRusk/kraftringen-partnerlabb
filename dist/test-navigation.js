(() => {
 'use strict';
 const P=window.Portal,A=P.prototypeUsers,e=P.e;
 if(P.demoMode)return;
 const E=P.testServices;
 const sales=()=>E.granted('sales');
 const estate=()=>E.granted('property');
 const catalogs=()=>P.productCatalog.allowedCategories(P.partner);
 const goButton=(route,title,primary=false)=>`<button type="button" class="btn ${primary?'btn-primary':'btn-secondary'}" data-go="${route}">${e(title)}</button>`;
 const action=(title,attr,primary=false)=>`<button type="button" class="btn ${primary?'btn-primary':'btn-secondary'}" ${attr}>${e(title)}</button>`;
 const pageHead=(title,actions='')=>`<div class="page-head"><div><h1>${e(title)}</h1></div><div class="test-actions">${actions}</div></div>`;
 const compact=(title,html)=>`<section class="card test-panel"><h2>${e(title)}</h2>${html}</section>`;
 const hasCRM=()=>P.getPartner()?.crmMode==='portal'&&A.allowed('crm');
 P.salesCoach=(category,product)=>{
  const facts=P.productCatalog.items.find(i=>i.category===category&&i.name===product);
  if(!facts||!sales())return '';
  const learn=A.allowed('academy');
  return `<details class="card"><summary>Säljsamtal · ${e(product)}</summary><h3>Inledning och behov</h3><p>”Hur använder ni el och vad vill ni kunna påverka med ert avtal?”</p><p>${e(facts.pitch)}</p><h3>Produktargument</h3><p>${facts.values.map(e).join(' · ')}</p><h3>”Kan ni lova att det blir billigare?”</h3><p>${e(facts.caution)}</p><p>Jämför avgifter och energidel med kunden. Bekräfta önskat startdatum.</p>${learn?'<details><summary>Utbildningsmaterial för samtalet</summary>'+window.PartnerElakademin.modules[0].sections.map(s=>'<h4>'+e(s.heading)+'</h4>'+s.body.map(t=>'<p>'+e(t)+'</p>').join('')).join('')+'</details>':''}</details>`;
 };
 const salesView=()=>{
  if(!A.allowed('test-kundrum'))return '';
  const c=catalogs();
  const quick=goButton('order-list','Ordrar')+goButton('test-kundrum','Kundrum')+goButton('products','Produkter')+(hasCRM()?goButton('crm','Kunddialoger')+(P.commerce?.enabled()&&A.allowed('commerce-links')?goButton('commerce-links','CRM till order'):''):'');
  return `<div class="hub-page">${pageHead('Säljyta',c.length?action('Ny order','data-test-order',true):'')}${compact('Kunder & affärer',`<div class="test-actions">${quick}</div>`)}${compact('Säljstöd',`<div class="test-actions">${goButton('academy','Utbildning')}${goButton('academy-library','Filmer & samtalsexempel')}${goButton('product-facts','Produktfakta')}</div>`)}</div>`;
 };
 P.register('test-sales',{render:salesView});
 const account=()=>A.current()?.id;
 let selected='';
 function customerRows(){return P.orderWorkspace.customers();}
 function productsFor(c){return P.productCatalog.availableProducts(c?.type==='private'?'consumer':'business',P.partner);}
 function offerKey(c){return c?P.partner+'|'+c.id:'';}
 const offer=key=>Object.hasOwn(P.state.previewCustomerRooms||{},key)?P.state.previewCustomerRooms[key]:{};
 function room(){
  if(!A.allowed('test-kundrum'))return '';
  const rows=customerRows(),c=rows.find(x=>x.id===selected)||rows[0];
  const key=offerKey(c),v=offer(key),products=productsFor(c),picked=Array.isArray(v?.products)?v.products.filter(x=>products.includes(x)):[];
  const chosen=products.map(x=>`<label class="test-choice"><input type="checkbox" name="product" value="${e(x)}" ${picked.includes(x)?'checked':''}> ${e(x)}</label>`).join('');
  return `<div class="hub-page">${pageHead('Kundrum',goButton('order-customers','Kunder'))}${compact('Offertjämförelse',rows.length?`<form id="test-room-form" class="ow-form"><label class="ow-field">Kund<select name="customer" id="test-room-customer">${rows.map(x=>`<option value="${e(x.id)}" ${x.id===c.id?'selected':''}>${e(x.name)}</option>`).join('')}</select></label><div class="ow-grid"><label class="ow-field">Årsförbrukning (kWh)<input name="use" type="number" min="1" step="1" value="${e(v.use||'')}" required></label><label class="ow-field">Kundens behov<input name="need" maxlength="160" value="${e(v.need||'')}"></label></div><fieldset><legend>Jämför två avtal</legend><div class="test-actions">${chosen||'Inga produkter tilldelade.'}</div></fieldset><div class="test-actions"><button type="submit" class="btn btn-primary" ${products.length<2?'disabled':''}>Förhandsvisa kundrum</button></div><p role="alert" id="test-room-error"></p></form>`:'<p>Ingen kund i urvalet.</p>'+goButton('order-customers','Öppna kundregistret',true))}</div>`;
 }
 function bindRoom(){
  const form=document.querySelector('#test-room-form');if(!form)return;
  form.elements.customer.onchange=()=>{selected=form.elements.customer.value;P.render();document.querySelector('#test-room-customer')?.focus();};
  const partner=P.partner,actor=account();
  form.onsubmit=ev=>{
   ev.preventDefault();if(!A.allowed('test-kundrum')||P.partner!==partner||account()!==actor)return;
   const f=new FormData(form),c=customerRows().find(x=>x.id===f.get('customer')),products=[...new Set(f.getAll('product'))];
   const error=document.querySelector('#test-room-error');
   if(!c||products.length!==2||products.some(x=>!productsFor(c).includes(x))){error.textContent='Välj två avtal från partnerns sortiment.';return;}
   const use=Number(f.get('use')),need=String(f.get('need')||'').trim();
   if(!Number.isSafeInteger(use)||use<=0){error.textContent='Ange en giltig årsförbrukning.';return;}
   const old=P.state.previewCustomerRooms;
   if(!A.internal()){
    P.state.previewCustomerRooms={...old,[offerKey(c)]:{products,use,need}};
    if(!P.save()){if(old===undefined)delete P.state.previewCustomerRooms;else P.state.previewCustomerRooms=old;error.textContent='Kunde inte spara kundrummet.';return;}
   }
   const cat=c.type==='private'?'consumer':'business', fmt=n=>new Intl.NumberFormat('sv-SE').format(n), priceList=P.productCatalog.selected(partner);
   const blocks=products.map(name=>{
    const f=P.productCatalog.items.find(i=>i.category===cat&&i.name===name);
    const price=P.productCatalog.snapshot?.(priceList,cat,name,partner);
    return compact(name,`<p>${e(f?.description||'Produktbeskrivning saknas.')}</p>${price&&Number.isFinite(price.monthly)&&Number.isFinite(price.markup)?`<dl><dt>Månadsavgift</dt><dd>${fmt(price.monthly)} kr</dd><dt>Fast påslag</dt><dd>${fmt(price.markup)} öre/kWh</dd></dl><p>Elpris och övriga kostnader tillkommer.</p>`:'<p>Individuellt offertunderlag krävs.</p>'}`);
   }).join('');
   P.openDialog('Offertjämförelse',`<p><strong>${e(c.name)}</strong> · ${fmt(use)} kWh/år</p>${need?'<p>'+e(need)+'</p>':''}<div class="test-split">${blocks}</div><p>Förhandsvisning · fiktiva priser. Ingen order har skapats.</p>`);
  };
 }
 P.register('test-kundrum',{render:room,bind:bindRoom});

 const inPartner=()=>P.role==='partner'&&P.partnerHub?.active();
 const adminRoutes=['product-access','price-admin','commission-models','legacy-commission-studio','user-admin','commerce-demo','settings'];
 const propertyRoutes=['estate-home','estate-register','estate-portfolio','estate-cases','property-intake','property-manual','property-import','property-registrations','movein','property-default','property-partnership'];
 const results=['order-commission','legacy-order-commission','shared-commission','property-results','partner-results','kickback','channel-economics','internal-analysis'];
 const learning=['academy','academy-library','product-facts'];
 const activeFor=(current)=>{
  if(propertyRoutes.includes(current))return 'estate-home';
  if(results.includes(current))return 'partner-hub-results';
  if(learning.includes(current))return 'academy';
  if(['test-kundrum','crm','crm-customers','crm-pipeline','crm-activities','order-customers','products','test-sales','commerce-links'].includes(current))return 'test-sales';
  return current;
 };
 const navButton=([id,label,icon],active)=>`<button class="nav-button ${active?'active':''}" type="button" data-go="${id}" aria-current="${active?'page':'false'}">${P.icon(icon)}<span>${e(label)}</span></button>`;
 function setNav(nav,links,active){
  nav.innerHTML=links.filter(([id])=>A.allowed(id)).map(row=>navButton(row,active===row[0])).join('');
 }
 const partnerSales=[['test-sales','Säljyta','briefcase'],['order-list','Ordrar','file'],['academy','Utbildning','graduation']];
 const propertyNav=()=>['estate-home','Fastighetsbestånd','home'];
 const saleTabs=()=>[['test-sales','Säljyta'],...(hasCRM()?[['crm','Kunddialoger']]:[]),['order-customers','Kunder'],['test-kundrum','Kundrum'],['products','Produkter']];
 const academyTabs=[['academy','Program'],['academy-library','Filmer & material'],['product-facts','Produktfakta']];
 const adminTabs=[['product-access','Produkter'],['price-admin','Prislistor'],['commission-models','Provisionsmodeller'],['user-admin','Användare'],['commerce-demo','Testdata'],['settings','Inställningar']];
 const stashNav=(list,label)=>`<nav class="hub-tabs test-tabs" aria-label="${label}">${list.filter(([id])=>A.allowed(id)).map(([id,title])=>`<button type="button" data-go="${id}" aria-current="${P.page===id?'page':'false'}">${e(title)}</button>`).join('')}</nav>`;
 const oldRender=P.render;
 P.render=function(){
  oldRender();
  const nav=document.querySelector('#nav'),view=document.querySelector('#view');if(!nav||!view||!A.current())return;
  if(inPartner()){
   const items=[['overview','Start','home'],...(sales()?partnerSales.slice(0,2):[]),...(E.right('move')?[['movein-contracts','Inflyttningsservice','file']]:[]),...(E.right('stock')?[propertyNav()]:[]),...(E.right('results')?[['partner-hub-results',sales()?'Resultat & ersättning':'Uppföljning & bonus','chart']]:[]),...(E.right('learn')?[partnerSales[2]]:[]),...(E.granted('employee')?[['employee-overview','Personalavtal','users']]:[]),['support','Stöd & ärenden','headphones'],['partner-hub-agreement','Samarbete','briefcase']];
   const active=P.page==='property-intake'&&!P.estatePortfolio.enabled(P.partner)?'property-intake':activeFor(P.page);
   setNav(nav,items,active);
   if(active==='test-sales'||active==='academy'){
    view.querySelector(':scope > .hub-tabs')?.remove();
    if(active==='test-sales'&&P.page!=='test-sales')view.insertAdjacentHTML('afterbegin',stashNav(saleTabs(),'Försäljning'));
    if(active==='academy')view.insertAdjacentHTML('afterbegin',stashNav(academyTabs,'Utbildning'));
   }
   if(A.internal())document.querySelector('#profile-role').textContent='Förhandsvisning · '+P.getPartner().name;
   if(P.page==='test-sales'||P.page==='test-kundrum')document.querySelector('#current-page').textContent=P.page==='test-sales'?'Säljyta':'Säljyta / Kundrum';
   if(active==='academy')document.querySelector('#current-page').textContent='Utbildning';
  } else if(A.internal()&&P.role==='internal'){
   if(!A.admin()&&adminRoutes.includes(P.page))return;
   nav.insertAdjacentHTML('beforeend',navButton(['movein-contracts','Inflyttningsavtal','file'],P.page==='movein-contracts'));
   const existing=[...nav.querySelectorAll('[data-go]')];
   if(A.admin()&&existing.some(b=>adminRoutes.includes(b.dataset.go))){
    const route=adminRoutes.includes(P.page)?P.page:'price-admin';
    for(const node of existing.filter(b=>adminRoutes.includes(b.dataset.go)))node.remove();
    nav.insertAdjacentHTML('beforeend',navButton([route,'Administration','settings'],adminRoutes.includes(P.page)));
    if(adminRoutes.includes(P.page)){
     view.insertAdjacentHTML('afterbegin',stashNav(adminTabs,'Administration'));
     if(P.page==='price-admin'||P.page==='commission-models'){
      const h=view.querySelector('h1');if(h)h.textContent=P.page==='price-admin'?'Prislistor':'Provisionsmodeller';
      const bits=view.querySelectorAll('.co-page > header > .eyebrow,.co-page > header > p');bits.forEach(el=>{el.hidden=true;});
      document.querySelector('#current-page').textContent='Administration / '+(h?.textContent||'');
     }
    }
   }
   if(learning.includes(P.page))view.insertAdjacentHTML('afterbegin',stashNav(academyTabs,'Utbildning'));
  }
 };
 document.addEventListener('click',ev=>{
  if(!ev.target.closest('[data-test-order]')||!sales()||P.role!=='partner')return;
  P.orderWorkspace.openOrder();
 });
})();
