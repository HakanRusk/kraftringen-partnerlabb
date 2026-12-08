(() => {
  'use strict';
  const P = window.Portal, A = P.prototypeUsers;
  if (!A) return;
  const active = () => P.role === 'partner' && ['manager','seller'].includes(A.current()?.role);
  const main = [
    ['overview','Översikt','home'],
    ['partner-hub-services','Tjänster','layers'],
    ['partner-hub-results','Resultat & ersättning','chart'],
    ['partner-hub-learning','Kunskap & support','book'],
    ['partner-hub-agreement','Vårt samarbete','briefcase']
  ];
  const sales = () => !P.testServices||P.testServices.granted('sales')?P.productCatalog.allowedCategories(P.partner):[];
  const estate = () => A.allowed('estate-home');
  const property = () => P.testServices?.granted('property')??P.getPartner().type === 'property';
  const label = {consumer:'Privatkundsförsäljning',business:'Företagsförsäljning'};
  const jump = (id,title,description='') => '<button class="hub-link" data-go="'+id+'"><strong>'+P.e(title)+'</strong>'+(description?'<small>'+P.e(description)+'</small>':'')+'<span aria-hidden="true">→</span></button>';
  const panel = (title,content) => '<section class="card hub-panel"><h2>'+P.e(title)+'</h2>'+content+'</section>';
  const page = (title,content) => '<div class="commercial-page hub-page"><header><span class="eyebrow">'+P.e(P.getPartner().name)+'</span><h1>'+P.e(title)+'</h1></header>'+content+'</div>';
  function services() {
    const links = P.userTest&&sales().length?[jump('test-sales','Säljyta')]:sales().map(cat=>jump('partner-hub-'+cat,label[cat],cat==='consumer'?'Kunder, produkter och ordrar':'Kunder, portföljprodukter och offerter'));
    if (estate()) links.push(jump('estate-home',P.userTest?'Fastigheter & inflyttning':'Fastigheter',P.userTest?'':'Bestånd, inflyttningar och ärenden'));
    else if(property()) links.push(jump('property-intake','Inflyttningsservice'),jump('property-registrations','Serviceärenden'));
    if(P.commerce?.enabled()&&A.allowed('commerce-links'))links.push(jump('commerce-links','Kunder & orderkoppling'));
      if(P.getPartner().type==='employee')links.push(jump('employee-overview','Personalerbjudanden'));
    return links.join('') || '<p>Inga tjänster har aktiverats.</p>';
  }
  function salesPage(category) {
    if(!sales().includes(category))return page('Tjänster',services());
    const products=P.productCatalog.availableProducts(category,P.partner);
    const links=jump('order-customers','Kunder')+jump('order-list','Ordrar & resultat')+jump('products','Produkter och prislistor');
    const crm=P.getPartner().crmMode==='portal' && A.allowed('crm')?jump('crm','Kunddialoger och affärsmöjligheter'):'';
    return page(label[category],'<button class="btn btn-primary" data-hub-order="'+category+'">'+(category==='consumer'?'Skapa order':'Skapa offert')+'</button>'+panel('Kundarbete',links+crm)+panel('Tilldelade produkter','<ul>'+products.map(v=>'<li>'+P.e(v)+'</li>').join('')+'</ul>'));
  }
  const serviceSection=(key,title,description,actions,body)=>'<section class="hub-service" data-hub-service="'+key+'" aria-labelledby="hub-service-'+key+'"><header class="hub-service-head"><div><h2 id="hub-service-'+key+'">'+P.e(title)+'</h2><p>'+P.e(description)+'</p></div><div class="hub-actions">'+actions+'</div></header><div class="hub-dashboard">'+body+'</div></section>';
  const link=(route,title)=>'<button class="btn btn-secondary" data-go="'+route+'">'+P.e(title)+'</button>';
  const dashboardTable = (headers, rows) => '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+P.e(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const metrics = values => '<dl class="hub-metrics">'+values.map(([label,value])=>'<div><dt>'+P.e(label)+'</dt><dd>'+P.e(String(value))+'</dd></div>').join('')+'</dl>';
  function home(salesOnly=false) {
    const date=P.commerce?.date()||new Intl.DateTimeFormat('sv-SE').format(new Date()), O=P.orderWorkspace, f=O.dashboardFilter();
    const period=O.dashboardPeriod(), ranges=(f.multi?.[f.mode]||[f.mode==='year'?f.year:f.mode==='week'?f.year+'-W'+f.week:f.mode==='day'?f.day:f.year+'-'+f.month]).map(v=>P.periodSet.range(f.mode,v));
    const months=[...new Set(ranges.flatMap(([a,b])=>{const out=[];for(let m=a.slice(0,7);m<=b.slice(0,7);){out.push(m);const [y,n]=m.split('-').map(Number);m=n===12?(y+1)+'-01':y+'-'+String(n+1).padStart(2,'0');}return out;}))];
    const inPeriod=value=>!!value&&ranges.some(([a,b])=>value.slice(0,10)>=a&&value.slice(0,10)<=b);
    const orders=(P.commerce?.orderRows(date,P.partner)||P.orderWorkspace.orders()).filter(o=>o.partner===P.partner&&o.contractKind!=='network');
    const actions=sales().map(cat=>'<button class="btn btn-primary" data-hub-order="'+cat+'">'+(cat==='consumer'?'Ny order · privat':'Ny order · företag')+'</button>').join('');
    let content='',sections='';
    if(sales().length){
      const inMonth=key=>orders.filter(o=>inPeriod(o[key])).length;
      content+=panel('Periodens försäljning',metrics([['Inkomna i perioden',inMonth('registeredAt')],['Godkända i perioden',inMonth('approvedAt')],['Bindande i perioden',inMonth('confirmedAt')],['Leveransstarter i perioden',inMonth('activeAt')]]));
      content+=O.dashboardFlow();
      const waiting=orders.filter(o=>['draft','sent','needs_completion'].includes(o.status)).slice(0,5);
      content+=panel('Ordrar att följa upp',waiting.length?dashboardTable(['Kund','Produkt','Status','Order'],waiting.map(o=>[P.e(o.customerSnapshot?.name||o.customerId||'Kunduppgift saknas'),P.e(o.product||'—'),P.e(P.orderWorkspace.statuses[o.status]||o.status),'<button class="text-button" data-ow-open="'+P.e(o.id)+'">Öppna</button>'])):'<p>Inga ordrar väntar på åtgärd.</p>');
    }
    if(sales().length){sections+=serviceSection('sales','Försäljning','Periodens händelser och utvecklingen för periodens ordergrupp.',actions+link('order-list','Alla ordrar')+(salesOnly?'':link('test-sales','Säljyta')),content);content='';}
    if(!salesOnly&&estate()){
      const E=P.estatePortfolio, registry=E.registry();
      content+=panel('Fastighetsbestånd',metrics([['Fastigheter',registry.buildings.length],['Hyresobjekt',registry.units.length],['Ärenden att följa upp',E.attention()]])+
        dashboardTable(['Hyresobjekt','Nätägare','Elnät','Elhandel'],registry.units.slice(0,5).map(u=>[P.e((registry.buildings.find(b=>b.id===u.building)?.address||'')+' · '+u.number),P.e(E.networkOwner(u)?.name||'Underlag saknas'),P.e(E.contractStatus(u,'network',date).label),P.e(E.contractStatus(u,'trade',date).label)]))+'<button class="text-button" data-go="estate-home">Visa hela beståndet</button>');
    }
    if(!salesOnly&&A.allowed('movein-contracts')){
      const cases=(P.state.moveinContracts?.partners?.[P.partner]?.cases||[]);
      const service=P.moveinService?.rows(P.partner)||[];
      content+=panel('Inflyttningar och ärenden',metrics([['Registrerade inflyttningar',cases.length],['Serviceunderlag',service.length],['Behöver kompletteras',service.filter(r=>r.handoverStatus==='needs_info').length]])+
        (service.length?dashboardTable(['Hyresgäst','Adress','Inflyttning','Status'],service.slice(0,5).map(r=>[P.e(r.name),P.e(r.address),P.e(r.moveDate||'—'),P.e(P.moveinService.statusLabel(r))])):'<p>Inga serviceunderlag registrerade.</p>')+
        '<button class="text-button" data-go="movein-contracts">Hantera inflyttningar</button>');
    }
    if(content){sections+=serviceSection('property','Fastigheter & inflyttning','Aktuellt bestånd och registrerade underlag vid affärsdatumet. Periodurvalet ändrar inte nuläget.',(estate()?link('estate-home','Öppna beståndet'):'')+(A.allowed('movein-contracts')?link('movein-contracts','Anmäl inflyttning'):''),content);content='';}
    if(!salesOnly&&A.allowed('shared-commission')&&P.commerce?.data().models[P.partner]){
      content+=P.commerceUI.reportPanel(P.partner,months);
    }else if(!salesOnly&&A.allowed('order-commission')&&sales().length){
      content+=panel('Försäljningsersättning',dashboardTable(['Månad','Godkända','Bindande','Förskott','Tillägg','Total ersättning'],months.map(m=>{const c=P.face2faceCommission.calculate(orders,m),money=n=>c.missing.length?'Underlag saknas':P.face2faceCommission.money(n);return [P.e(m),c.approved,c.confirmed,money(c.advance),money(c.extra),money(c.amount)];}))+link('order-commission','Visa beräkning och Excel'));
    }else if(!salesOnly&&property()&&P.testServices?.right('results')){
      content+=panel('Fastighetsersättning',dashboardTable(['Månad','Nya aktiveringar','Kr per avtal','Beräknad ersättning'],months.map(m=>{const c=P.propertyCommission.calculate(P.partner,m);return [P.e(m),c.activated??'Underlag saknas',c.rate===null?'Underlag saknas':P.face2faceCommission.money(c.rate),c.amount===null?'Underlag saknas':P.face2faceCommission.money(c.amount)];}))+link('property-results','Visa beräkning och Excel'));
    }
    if(content){sections+=serviceSection('compensation','Ersättning','Samlad rapport enligt partnerns tilldelade ersättningsmodell. Excel och beräkningsvillkor visas direkt.',link('partner-hub-results','Alla ersättningsunderlag'),content);content='';}
    if(!salesOnly&&P.testServices?.granted('employee'))sections+=serviceSection('employee','Personalavtal','Partnerns erbjudande och aktuella underlag.',link('employee-overview','Visa personalavtal'),'<p>Underlag saknas tills erbjudandet har konfigurerats.</p>');
    if(!salesOnly&&A.allowed('support')){
      const requests=(Array.isArray(P.state.support)?P.state.support:[]).filter(r=>r.partner===P.partner).slice().sort((a,b)=>String(b.created).localeCompare(String(a.created)));
      sections+=serviceSection('support','Ärenden & kontakt','Lokala testförfrågningar. Inga meddelanden skickas till Kraftringen.',link('support','Nytt ärende'),panel('Senaste förfrågningar',requests.length?dashboardTable(['Ärende','Område','Skapat','Status'],requests.slice(0,5).map(r=>[P.e(r.title),P.e(r.type),P.e(String(r.created||'').slice(0,10)),'Lokalt test'])):'<p>Inga testförfrågningar registrerade.</p>'));
    }
    return page(salesOnly?'Säljyta':'Översikt',(!salesOnly?'<div class="hub-welcome"><strong>Välkommen, '+P.e(A.current()?.name||'')+'</strong><p>Din arbetsöversikt · '+P.e(P.getPartner().name)+'</p></div>':'')+period+'<p>Utfall till och med '+date+'. Ersättning redovisas per hel kalendermånad som berörs av urvalet. Aktuella arbetslistor visas oberoende av period.</p>'+sections);

  }
  function agreement() {
    const m=P.state.internalSales?.partners?.[P.partner] || {};
    return page('Vårt samarbete',panel('Partneruppgifter','<p>'+P.e(P.getPartner().name)+'</p><p>'+P.e(m.description || 'Beskrivning saknas.')+'</p><p>Ansvarig hos Kraftringen: '+P.e(m.owner || 'Ej angiven')+'</p>')+
      (property()?jump('property-partnership','Fastighetssamarbetet'):'')+(A.current().role==='manager'?panel('Partnerns användare','<ul>'+A.staff(P.partner).map(u=>'<li>'+P.e(u.name)+' · '+P.e(A.roles[u.role])+'</li>').join('')+'</ul>'):''));
  }
  const routes = {
    home, services:()=>page('Tjänster',services()),consumer:()=>salesPage('consumer'),business:()=>salesPage('business'),
    results:()=>page('Resultat & ersättning',(sales().length?jump('order-list','Ordrar & resultat'):'')+(sales().length && A.allowed('order-commission')?jump('order-commission','Provision och fakturaunderlag'):'')+(property()?jump('property-results','Kunder & kickback'):'')+(!sales().length&&!property()?'<p>Resultatunderlag saknas.</p>':'')),
    learning:()=>page('Kunskap & support',(sales().length?jump('academy','Utbildning')+jump('academy-library','Materialbibliotek'):'')+jump('product-facts','Avtalsfakta')+jump('support','Hjälp & support')),
    agreement
  };
  for(const [key,render] of Object.entries(routes))P.register('partner-hub-'+key,{render:()=>active()?render():''});
  document.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-hub-order]');if(!b||!active())return;
    const category=b.dataset.hubOrder;if(!sales().includes(category))return;
    const product=P.productCatalog.availableProducts(category,P.partner)[0];
    if(!product)return P.toast('Inga produkter är tilldelade.');
    P.orderWorkspace.startProductOrder({category,product,priceListId:P.productCatalog.selected(P.partner)});
  });
  function group(id) {
    if(main.some(([key])=>key===id))return id;
    if(['order-list','order-commission','legacy-order-commission','shared-commission','property-results'].includes(id))return 'partner-hub-results';
    if(['academy','academy-library','product-facts','support'].includes(id))return 'partner-hub-learning';
    if(id==='property-partnership')return 'partner-hub-agreement';
    return 'partner-hub-services';
  }
  let section='partner-hub-services';
  function destination(id){
    if(!active())return id;
    if(id==='partner-hub-home')return 'overview';
    if(['partner-hub-services','partner-hub-consumer','partner-hub-business'].includes(id)){
      section='partner-hub-services';
      return property()?(estate()?'estate-home':'property-intake'):sales().length?'order-list':P.getPartner().type==='employee'?'employee-overview':'support';
    }
    if(id==='partner-hub-results'){
      section=id;if(!A.allowed('partner-hub-results'))return 'overview';
      if(P.commerce?.data().models[P.partner] || (!sales().length && !property()) || A.current()?.role==='seller')return 'shared-commission';
      return property()?'property-results':sales().length?(A.allowed('order-commission')?'order-commission':'order-list'):'employee-overview';
    }
    if(id==='partner-hub-learning'){section=id;return sales().length?'academy':'product-facts';}
    if(['order-customers','products','crm','estate-home','estate-cases','property-intake','property-registrations'].includes(id))section='partner-hub-services';
    return id;
  }
  const go=P.go;
  P.go=P.navigate=(id,options)=>go(destination(id),options);
  function directLinks(current){
    let links=[];
    if(current==='partner-hub-services'){
      if(property())links.push([estate()?'estate-home':'property-intake','Fastigheter & inflyttningar'],[estate()?'estate-cases':'property-registrations','Inflyttningsärenden']);
      if(sales().length){links.push(['order-list','Ordrar & resultat'],['order-customers','Kunder'],['products','Produkter & prislistor']);if(P.getPartner().crmMode==='portal'&&A.allowed('crm'))links.push(['crm','Kunddialoger']);}
      if(P.commerce?.enabled()&&A.allowed('commerce-links'))links.push(['commerce-links','Kunder & orderkoppling']);
      if(P.getPartner().type==='employee')links.push(['employee-overview','Personalerbjudanden']);
    }else if(current==='partner-hub-results'){
      if(P.commerce?.data().models[P.partner]&&A.allowed('shared-commission'))links.push(['shared-commission','Gemensam provisionsrapport']);
      if(property())links.push(['property-results','Kunder & kickback']);
      if(sales().length){if(A.allowed('order-commission'))links.push(['order-commission','Provision & fakturaunderlag']);links.push(['order-list','Ordrar & resultat']);}
    }else if(current==='partner-hub-learning'){
      if(sales().length)links.push(['academy','Utbildning'],['academy-library','Materialbibliotek']);
      links.push(['product-facts','Avtalsfakta'],['support','Hjälp & support']);
    }
    return links.length>1?'<nav class="hub-tabs" aria-label="Genvägar på arbetsytan">'+links.filter(([id])=>A.allowed(id)).map(([id,title])=>'<button type="button" data-go="'+id+'" aria-current="'+(P.page===id?'page':'false')+'">'+P.e(title)+'</button>').join('')+'</nav>':'';
  }
  const previous=P.render;
  P.render=()=>{
    P.page=destination(P.page);
    previous();
    if(!active())return;
    const current=P.page==='order-list'?section==='partner-hub-results'?section:'partner-hub-services':group(P.page);
    document.querySelector('#nav').innerHTML=main.map(([id,title,icon])=>'<button class="nav-button '+(id===current?'active':'')+'" data-go="'+id+'" aria-current="'+(id===current?'page':'false')+'">'+P.icon(icon)+'<span>'+title+'</span></button>').join('');
    document.querySelector('#view .ow-tabs')?.remove();
    document.querySelector('#view')?.insertAdjacentHTML('afterbegin',directLinks(current));
    const sectionTitle=main.find(([id])=>id===current)[1], heading=document.querySelector('#view h1')?.textContent || sectionTitle;
    document.querySelector('#current-page').textContent=heading===sectionTitle?sectionTitle:sectionTitle+' / '+heading;
  };
  document.addEventListener('click',ev=>{if(active()&&['overview','partner-hub-home','test-sales'].includes(P.page)&&ev.target.closest('[data-ow-status],[data-ow-stage]'))P.go('order-list');});
  P.partnerHub={active,salesDashboard:()=>home(true),openPreview(id){P.previewPartner(id);if(active())P.go('overview');}};
})();
