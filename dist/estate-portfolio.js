(() => {
  'use strict';
  const P = window.Portal, e = P.e;
  const seedBuildings = ['Exempelgatan 4', 'Parkvägen 8'];
  const seedUnits = [
    { id:'a1', building:0, number:'1001', initial:'vacant' },
    { id:'a2', building:0, number:'1002', initial:'tenant' },
    { id:'b1', building:1, number:'1101', initial:'viewing' }
  ];
  const norm = value => String(value || '').trim().replace(/\s+/g,' ').toLocaleLowerCase('sv-SE');
  const buildingKey = row => JSON.stringify([norm(row.address),norm(row.city),String(row.postcode||'').replace(/\s/g,'')]);
  const unitKey = row => JSON.stringify([buildingKey(row),norm(row.apartment)]);
  function registry() {
    const mixed=P.partner==='syd';
    const hasLegacy=Object.keys(P.state.estateEvents?.[P.partner]||{}).length || Object.keys(P.state.estateContractFacts?.[P.partner]||{}).length;
    const addresses=['estate1','estate2'].includes(P.partner)||hasLegacy?seedBuildings:mixed?['Testgränd 6']:[];
    const raw=P.state.estateRegistry?.[P.partner] || {
      buildings:addresses.map((address,i)=>({id:'building-'+i,address,city:'Lund',postcode:'222 22',
        ...(mixed?{networkOwner:{name:'Testgrändens Exempelnät AB',source:'fictional',updatedAt:'2026-12-07T09:00:00Z'}}:{})})),
      units:seedUnits.filter(u=>u.building<addresses.length).map(u=>({...u,building:'building-'+u.building}))
    };
    const protectedUnits=[...new Set([...Object.keys(P.state.estateContractFacts?.[P.partner]||{}),...Object.keys(P.state.estateContractMeta?.[P.partner]||{}),...Object.keys(P.state.estateEvents?.[P.partner]||{}),...(P.state.moveins||[]).filter(r=>r.partner===P.partner).map(r=>r.estateUnitId)])];
    return window.EstateContracts.normalizeRegistry(raw,{partner:P.partner,ownerName:P.getPartner(P.partner)?.name||'Exempelfastigheter AB',protectedUnits});
  }
  const units = () => registry().units;
  const buildings = () => registry().buildings;
  function classify(row, catalog = registry()) {
    if (!String(row.apartment||'').trim()) return {kind:'unlinked',label:'Lägenhetsnummer saknas – underlag utan koppling till beståndet'};
    const property = catalog.buildings.find(b=>buildingKey(b)===buildingKey(row));
    if (!property) {
      if(catalog.buildings.some(b=>norm(b.address)===norm(row.address)&&norm(b.city)===norm(row.city))) return {kind:'conflict',label:'Adressen finns med annat postnummer. Kontrollera innan registrering.'};
      return {kind:'property',label:'Ny fastighet och ny lägenhet'};
    }
    const unit=catalog.units.find(u=>u.building===property.id && norm(u.number)===norm(row.apartment));
    return unit?{kind:'existing',label:'Befintlig lägenhet',unit,property}:{kind:'unit',label:'Ny lägenhet i befintlig fastighet',property};
  }
  function prepareUnit(row,catalog) {
      const match=classify(row,catalog);
      if(match.kind==='conflict')throw new Error(match.label);
      if(match.kind==='unlinked')return;
      let property=match.property,unit=match.unit;
      if(!property){property={id:'building-'+P.newId(),address:row.address,city:row.city,postcode:row.postcode};catalog.buildings.push(property);}
      if(!unit){unit={id:'unit-'+P.newId(),building:property.id,number:row.apartment,initial:'unknown'};catalog.units.push(unit);}
      row.estateUnitId=unit.id;
  }
  function prepareIntake(rows) {
    const catalog=JSON.parse(JSON.stringify(registry()));
    for(const row of rows)prepareUnit(row,catalog);
    return {...P.state.estateRegistry,[P.partner]:C.normalizeRegistry(catalog,{partner:P.partner,protectedUnits:catalog.units.map(u=>u.id)})};
  }
  const labels = { movein:'Inflyttning', moveout:'Utflyttning', viewing:'Visningsel',release:'Avsluta visningsel' };
  const networkOwner = u => buildings().find(b=>b.id===u.building)?.networkOwner;
  const grid = u => networkOwner(u)?.name || 'Nätägare okänd – behöver kompletteras';
  const address = u => buildings().find(b=>b.id===u.building)?.address + ', lgh ' + u.number;
  const enabled = id => (P.testServices?.has(id,'property') ?? true) && (P.state.estateFeatures?.[id] ?? (id === 'estate1' || id === 'syd' || P.state.previewServices?.[id]?.includes('property') || !!P.state.estateRegistry?.[id]));
  const canUse = () => P.prototypeUsers?.allowed('estate-portfolio') && P.role === 'partner';
  const today = () => P.commerce?.date() || new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Stockholm',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  function events(u){
    const at=today(),rows=(P.state.estateEvents?.[P.partner]?.[u.id]||[]).filter(r=>!r.createdOn||r.createdOn<=at);
    // Visa även avslutsordrar från nästa inflyttning utan att kopiera dem
    // till den äldre historiken eller skriva om befintliga kvitton.
    const r=P.state.moveinContracts?.partners?.[P.partner];
    const linked=(window.EstateLifecycle?.changes(r,u.id,at)||[]).filter(a=>a.caseId).map(a=>({
      id:a.id,type:a.type,date:a.date,createdOn:a.createdOn,created:a.createdOn+'T12:00:00Z',
      requestStatus:'received',actor:'Inflyttningsservice · '+a.caseId
    }));
    return rows.concat(linked).sort((a,b)=>(a.createdOn||a.created.slice(0,10)).localeCompare(b.createdOn||b.created.slice(0,10)));
  }
  function persist(key,value) {
    const previous = P.state[key];
    P.state[key] = value;
    if (P.save()) return true;
    if (previous === undefined) delete P.state[key];
    else P.state[key] = previous;
    return false;
  }
  function toggle(id) {
    if (!P.prototypeUsers.admin() || P.role !== 'internal' || !P.getPartner(id)) return;
    if (persist('estateFeatures',{...P.state.estateFeatures,[id]:!enabled(id)})) P.render();
  }
  function setting(id) {
    const on = enabled(id);
    return '<p>Fastighetsfunktionen är <strong>'+(on?'aktiverad':'avaktiverad')+'</strong>. '+(P.prototypeUsers.admin()?'<button class="btn btn-secondary" data-estate-toggle="'+e(id)+'">'+(on?'Avaktivera':'Aktivera')+' fastighetsfunktionen</button>':'')+'</p>';
  }
  function status(u, until) {
    let state = u.initial, product = '';
    for (const row of events(u)) {
      if (until && row.date > until) break;
      state = row.type === 'movein' ? 'contract' : row.type === 'viewing' || row.viewing ? 'viewing' : 'vacant';
      product = row.trade?.product || '';
    }
    return {state, product};
  }
  const C = window.EstateContracts;
  function occupancy(unit, at=today()) {
    const rows=P.state.estateOccupancy?.[P.partner]?.[unit.id];
    const latest=(Array.isArray(rows)?rows:[]).slice().reverse().filter(r=>r && ['occupied','vacant','unknown'].includes(r.status) && C.date(r.effectiveOn) && r.effectiveOn<=at && C.timestamp(r.recordedAt) && r.recordedAt.slice(0,10)<=at && r.source)
      .sort((a,b)=>b.effectiveOn.localeCompare(a.effectiveOn)||b.recordedAt.localeCompare(a.recordedAt))[0];
    return latest?{...latest,label:{occupied:'Bebodd',vacant:'Ledig',unknown:'Underlag saknas'}[latest.status]}:{status:'unknown',label:'Underlag saknas'};
  }
  function contractEvidence(unit,kind,at=today()) {
    if(P.estateFlow){
      const current=registry().units.find(u=>u.id===unit.id);
      if(!current)return {};
      return window.EstateLifecycle.evidence(P.state,P.partner,current,kind,at);
    }
    const facts=P.state.estateContractFacts?.[P.partner]?.[unit.id];
    const metadata=P.state.estateContractMeta?.[P.partner]?.[unit.id];
    // Saved evidence, including explicit missing/withdrawn facts, always wins.
    if(facts || metadata) return {fact:facts?.[kind],meta:metadata?.[kind]};
    const current=registry().units.find(u=>u.id===unit.id);
    return current?.contracts?.[kind] || {};
  }
  function contractStatus(unit, kind, at=today()) {
    const {fact,meta}=contractEvidence(unit,kind,at);
    return C.describe(fact,{at,meta,legacy:!meta});
  }
  function factLine(unit,kind) {
    const at=P.commerce?.date()||today();
    const {fact,meta}=contractEvidence(unit,kind,at),value=contractStatus(unit,kind,at),party=C.holder(fact,meta,at);
    const cases=P.state.moveinContracts?.partners?.[P.partner]?.cases||[];
    const ids=new Set(cases.filter(c=>c.unit===unit.id).map(c=>c.orderIds?.[kind]).filter(Boolean));
    const upcoming=ids.size&&P.moveinContracts&&P.prototypeUsers.allowed('movein-contracts')
      ? (P.state.orderWorkspace?.orders||[]).filter(o=>o.partner===P.partner&&ids.has(o.id)&&P.prototypeUsers.canRead(o))
          .map(o=>P.orderWorkspace.observeOrder(o,at)).filter(Boolean).map(o=>{
            if(['confirmation_sent','confirmed'].includes(o.status))
              return '<br><small>Planerad avtalspart: '+e(o.customerSnapshot?.name)+' · start '+e(o.startDate)+'</small>';
            if(['registered','approved','needs_completion'].includes(o.status))
              return '<br><small>Beställning · '+e(window.MoveInContractModel.labels[o.status])+' · önskad start '+e(o.requestedStart)+'</small>';
            return '';
          }).join(''):'';
    const stale=value.stale || (meta?.lastSuccessfulSyncAt && Date.parse(at+'T23:59:59Z')-Date.parse(meta.lastSuccessfulSyncAt)>15*60*1000);
    return e(value.label)+'<br>'+e(party.label)+(P.estateFlow?.payer(fact,meta,at)||"")+upcoming+(party.responsibility?'<br>'+e(party.responsibility):'')+
      (meta?.source==='fictional'?' · fiktivt testunderlag':value.source==='legacy'?' · äldre testunderlag, ej verifierat':'')+
      (value.updatedAt?'<br><small>Uppdaterat '+e(new Intl.DateTimeFormat('sv-SE',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Stockholm'}).format(new Date(value.updatedAt)))+(stale?' · Uppdateringen är fördröjd':'')+'</small>':'');
  }
  function upgradeTestData() {
    if(!P.prototypeUsers?.admin() || P.role!=='internal' || P.demoMode)return {ok:false,message:'Åtkomst saknas.'};
    const previous=P.state,selected=P.partner;
    try {
      const next=JSON.parse(JSON.stringify(previous));
      if(P.orderWorkspace?.healthy())next.orderWorkspace=JSON.parse(JSON.stringify(P.orderWorkspace.data()));
      next.estateRegistry=next.estateRegistry||{};
      for(const partner of new Set(['estate1',...Object.keys(previous.estateRegistry||{})])) {
        P.partner=partner;next.estateRegistry[partner]=registry();
      }
      if(next.orderWorkspace?.orders)for(const order of next.orderWorkspace.orders){
        if(!Object.hasOwn(order,'channel'))order.channel=P.internalSales?.channel(order)||'Ej angiven';
        if(!Object.hasOwn(order,'sourceDealId'))order.sourceDealId=null;
        if(!Object.hasOwn(order,'priceSnapshot'))order.priceSnapshot=null;
        if(!Object.hasOwn(order,'customerSnapshot'))order.customerSnapshot=order.status==='draft' ? JSON.parse(JSON.stringify(next.orderWorkspace.customers.find(c=>c.id===order.customerId&&c.partner===order.partner)||null)) : null;
      }
      for(const row of next.crmRecords||[]){
        if(!Object.hasOwn(row,'customerId'))row.customerId=null;
        if(!Object.hasOwn(row,'orderId'))row.orderId=null;
      }
      next.demoDataVersion=2;
      P.state=next;
      if(!P.save()){P.state=previous;return {ok:false,message:'Kunde inte spara. Tidigare testdata är kvar.'};}
      return {ok:true};
    } catch(error){P.state=previous;return {ok:false,message:error.message};}
    finally {P.partner=selected;}
  }
  function requestNote(row,u) {
    return (P.estateFlow?.summary(row,u)||(row.requestStatus?'Beställt – inväntar avtalsbekräftelse':'Äldre lokal demohändelse – ingen verifierad avtalsbekräftelse'))+(row.viewing?' · Önskad betalare för '+(row.retryOf?(row.billing?.trade?'elhandel':'elnät'):'elnät och elhandel')+': '+(row.landlord||P.getPartner().name)+'. Fortsatt inkoppling önskas.':'')+(Array.isArray(row.requestWarnings)&&row.requestWarnings.length?' · '+'Vid beställningen: '+row.requestWarnings.join(' '):'');
  }
  function receipt(row,u) {
    return ['Mottagningskvitto för '+row.name,
      row.landlord+' har lämnat ett inflyttningsunderlag med fullmaktsreferens '+row.authority+' för '+address(u)+'.',
      'Önskad elhandel: '+row.trade.product+'. Nätägare i exemplet: '+row.network.provider+'. Önskat startdatum: '+row.date+'.',
      'Beställningen är registrerad. Elhandelsavtal och elnätsavtal är ännu inte bekräftade. Varje avtals startdatum bekräftas separat.',
      'Angivet prisunderlag: '+row.trade.terms];
  }
  function showScenario() {
    if(!canUse())return;
    const S=window.EstateContractScenario;
    P.openDialog('Fiktivt avtalsflöde', '<p>Fristående exempel för lägenhet 1001. Inga sparade ärenden ändras och inga meddelanden skickas.</p><label class="field">Händelse<select data-contract-step>'+S.steps.map((s,i)=>'<option value="'+i+'">'+e(s.day+' · '+s.title)+'</option>').join('')+'</select></label><div data-contract-scenario aria-live="polite"></div><div class="hub-actions"><button class="btn btn-secondary" data-prev-step>Föregående</button><button class="btn btn-primary" data-next-step>Nästa steg</button></div>',()=>{
      const select=document.querySelector('[data-contract-step]'),body=document.querySelector('[data-contract-scenario]');
      const prev=document.querySelector('[data-prev-step]'),next=document.querySelector('[data-next-step]');
      const draw=()=>{const i=Number(select.value),s=(window.EstateReplay||S).at(i);
        prev.disabled=i===0;next.disabled=i===S.steps.length-1;
        body.innerHTML='<p>Steg '+(i+1)+' av '+S.steps.length+' · '+e(s.day)+'</p><h3>'+e(s.title)+'</h3>'+['trade','network'].map(kind=>{
        const fact=s.facts[kind],meta=s.metadata[kind];
        return '<p><strong>'+(kind==='trade'?'Elhandel':'Elnät')+':</strong> '+e(C.describe(fact,{at:s.day,meta}).label)+' · '+e(C.holder(fact,meta,s.day).label)+(P.estateFlow?.payer(fact,meta,s.day)||'')+'</p>';
      }).join('')+'<p><strong>Fysisk uthyrning:</strong> '+e(s.occupancy)+'</p><p><strong>Fysisk inkoppling:</strong> '+(s.connection?'Inkopplad enligt separat nätbesked':'Underlag saknas')+'</p><p><strong>Beställningar:</strong> '+e(s.requests)+'</p>';};
      prev.onclick=()=>{select.selectedIndex--;draw()};
      next.onclick=()=>{select.selectedIndex++;draw()};
      select.onchange=draw;draw();select.focus();
    });
  }
  function register(u, type, form) {
    if (!canUse() || P.testServices && !P.testServices.right('move') || !Object.hasOwn(labels,type)) return 'Behörighet för inflyttningsservice saknas.';
    if(P.estateFlow&&type!=='movein')return P.estateFlow.register(u,form);
    const data = new FormData(form), date = data.get('date'), history = P.state.estateEvents?.[P.partner]?.[u.id]||[], last = history.at(-1);
    if (!C.date(date) || date < today() || (last && date < last.date)) return 'Välj dagens datum eller senare, tidigast datumet för den senaste planerade ändringen.';
    if (history.some(r=>r.type===type && r.date===date)) return 'En beställning av samma typ och datum finns redan. Öppna ärendet i historiken.';
    const row = {id:P.newId(),type,date,createdOn:today(),created:new Date().toISOString(),actor:P.prototypeUsers.current().name,requestStatus:'received',viewing:data.has('viewing')};
    if (type === 'viewing' || row.viewing) Object.assign(row,{viewing:true,landlord:P.getPartner().name,previousState:status(u).state,billing:{trade:P.partner,network:P.partner,from:date},supplyAction:'keep-connected'});
    row.requestWarnings=['trade','network'].flatMap(kind=>{
      const fact=P.state.estateContractFacts?.[P.partner]?.[u.id]?.[kind];
      return C.date(fact?.endsOn) && fact.endsOn>=date ? [(kind==='trade'?'Elhandel':'Elnät')+': befintligt slutdatum '+fact.endsOn+' överlappar önskat datum '+date+'. Behöver stämmas av.'] : [];
    });
    if (type === 'movein') {
      const name = String(data.get('name')||'').trim(), email = String(data.get('email')||'').trim(), authority = String(data.get('authority')||'').trim(), product = data.get('product');
      if (!name || !authority || !data.has('valid') || !/^[^@\s]+@[^@\s]+\.example$/i.test(email) || !P.propertyDefaults.choices.includes(product)) return 'Ange fiktiv hyresgäst, en .example-adress, avtalsval och referens till en giltig testfullmakt.';
      Object.assign(row,{name,email,authority,landlord:P.getPartner().name,trade:{id:'UNDERLAG-EL-'+row.id,product,terms:String(data.get('terms') || '').trim() || 'Prisunderlag saknas i detta exempel.'},network:{id:'UNDERLAG-NÄT-'+row.id,provider:grid(u)}});
      row.confirmation = {delivery:'pending',to:email,at:row.created,lines:receipt(row,u)};
    }
    const all = P.state.estateEvents || {};
    if (!persist('estateEvents',{...all,[P.partner]:{...all[P.partner],[u.id]:[...history,row]}})) return 'Kunde inte spara. Kontrollera portalens sparbesked och försök igen.';
    if (row.confirmation) void sendConfirmation(P.partner,u.id,row.id);
    P.render();
    P.toast('Beställningen har registrerats. Avtalsbekräftelser inväntas separat.');
  }
  const sending = new Set();
  async function sendConfirmation(partner, unit, id) {
    const history = () => P.state.estateEvents?.[partner]?.[unit] || [];
    const row = history().find(entry => entry.id === id);
    if (!canUse() || P.partner !== partner || !row?.confirmation || row.confirmation.delivery === 'accepted' || sending.has(id)) return;
    if(P.userTest||P.estateFlow){
      const all=P.state.estateEvents,updated=history().map(entry=>entry.id!==id?entry:{...entry,confirmation:{...entry.confirmation,delivery:'accepted',recipient:'test@demo.example',simulated:true}});
      persist('estateEvents',{...all,[partner]:{...all[partner],[unit]:updated}});
      return;
    }
    sending.add(id);
    try {
      const response = await fetch('/api/order-mail',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({kind:'estate-confirmation',attemptId:id,createdAt:row.created,lines:row.confirmation.lines})});
      const result = await response.json();
      if (!response.ok || !result.accepted) throw new Error(result.error || 'Mejltjänsten har inte kvitterat utskicket.');
      if (!history().some(entry => entry.id === id)) return;
      const updated = history().map(entry => entry.id !== id ? entry : {...entry,confirmation:{...entry.confirmation,delivery:'accepted',recipient:result.recipient}});
      const all = P.state.estateEvents;
      if (!persist('estateEvents',{...all,[partner]:{...all[partner],[unit]:updated}})) throw new Error('Mejlet accepterades men kvittensen kunde inte sparas.');
    } catch (error) {
      if (P.partner === partner) P.toast(error.message);
    } finally {
      sending.delete(id);
      if (canUse() && P.partner === partner && P.page === 'estate-portfolio') P.render();
    }
  }
  function delivery(row) {
    if(row.confirmation.simulated)return '<p>Bekräftelse simulerad. Inget mejl skickades.</p>';
    if (row.confirmation.delivery === 'accepted') return '<p>Testmejl accepterat av mejltjänsten för '+e(row.confirmation.recipient)+'.</p>';
    if (sending.has(row.id)) return '<p role="status">Skickar bekräftelsen till labbets testmottagare…</p>';
    if (Date.now()-Date.parse(row.created)>22*3600000) return '<p>Utskicket saknar kvittens. Kontrollera utskicksloggen.</p>';
    return '<p>Utskicket saknar kvittens. <button type="button" class="text-button" data-estate-retry="'+e(row.id)+'">Försök skicka testmejlet igen</button></p>';
  }
  let selection = null;
  const pending = () => units().flatMap(unit => events(unit).map(row => ({unit,row})));
  const rentalCases = () => (P.testServices?.has(P.partner,'property')??P.getPartner()?.type==='property') ? P.moveinService?.rows(P.partner) || [] : [];
  const sectionTabs = () => '<nav class="hub-tabs" aria-label="Fastighetstjänsten">'+[['estate-home','Översikt'],['estate-portfolio','Fastighetsbestånd'],['estate-cases','Ärenden']].map(([id,label]) =>
    '<button type="button" data-go="'+id+'" aria-current="'+(P.page===id?'page':'false')+'">'+label+'</button>').join('')+'</nav>';
  function shortcuts() {
    return '<div class="hub-actions"><button class="btn btn-primary" data-go="estate-register">Registrera inflyttning</button>'+
      ((P.testServices?.has(P.partner,'property')??P.getPartner()?.type==='property')?'<button class="btn btn-secondary" data-go="property-import">Importera inflyttningar</button>':'')+'</div>';
  }
  function estateHome() {
    return overview();
  }
  function cases() {
    const changes=pending().sort((a,b)=>(b.row.createdOn||b.row.created).localeCompare(a.row.createdOn||a.row.created)).map(({unit,row})=>{
      const waiting=row.confirmation && row.confirmation.delivery!=='accepted';
      const stage=waiting?'waiting':P.estateFlow?.caseState(row,unit)||'registered';
      return '<li data-case-status="'+stage+'"><button class="text-button" data-estate-jump="'+unit.id+'" data-event="'+e(row.id)+'">'+e(address(unit))+' · '+labels[row.type]+'</button><span>'+e(row.date)+' · '+(waiting?'Mottagningskvitto inväntas':e(P.estateFlow?.summary(row,unit)||'Beställt – inväntar avtalsbekräftelse'))+'</span></li>';
    });
    const at=P.commerce?.date(),model=window.MoveInContractModel;
    const orders=P.moveinContracts&&P.prototypeUsers.allowed('movein-contracts')?P.commerce.orderRows(at,P.partner):[];
    const contracts=(P.state.moveinContracts?.partners?.[P.partner]?.cases||[]).flatMap(c=>{
      const rows=orders.filter(o=>o.sourceMoveinId===c.id);
      if(!rows.length)return [];
      const status=rows.some(o=>o.status==='needs_completion')?'missing':rows.some(o=>['registered','approved'].includes(o.status))?'waiting':'registered';
      return ['<li data-case-status="'+status+'"><button class="text-button" data-contract-case="'+e(c.id)+'">'+e(c.address)+' · '+e(c.apartment)+' · '+e(c.authority.principalName)+'</button><span>'+rows.map(o=>e(model.names[o.contractKind])+' · orderstatus '+e(model.labels[o.status])).join(' / ')+'</span></li>'];
    });
    const old=rentalCases().map(row=>'<li data-case-status="'+(row.handoverStatus==='needs_info'?'missing':'service')+'"><button class="text-button" data-service-case="'+e(row.id)+'">'+e(row.address)+' · '+e(row.name)+'</button><span>Serviceunderlag · '+e(P.moveinService.statusLabel(row))+'</span></li>');
    return '<div class="commercial-page"><h1>Ärenden</h1>'+sectionTabs()+'<section class="card hub-panel"><label class="field">Visa ärenden<select data-case-filter><option value="">Alla</option><option value="waiting">Väntar på bekräftelse</option><option value="missing">Behöver kompletteras</option><option value="service">Övriga serviceunderlag</option><option value="registered">Registrerade förändringar</option></select></label><ul class="hub-list">'+[...contracts,...changes,...old].join('')+'</ul><p data-case-empty '+(contracts.length+changes.length+old.length?'hidden':'')+'>Inga ärenden i urvalet.</p></section></div>';
  }
  function chooseUnit() {
    const available=units();
    return '<div class="commercial-page"><h1>Registrera inflyttning</h1>'+sectionTabs()+'<section class="card hub-panel"><h2>Välj lägenhet</h2>'+ (available.map(u=>'<p><button class="text-button" data-estate-jump="'+u.id+'">'+e(address(u))+'</button></p>').join('')||'<p>Ingen ledig lägenhet i beståndet.</p>')+'</section></div>';
  }
  function bindLinks() {
    document.querySelectorAll('[data-estate-jump]').forEach(b=>b.onclick=()=>{
      selection={partner:P.partner,unit:b.dataset.estateJump};
      P.go('estate-portfolio');
      if(b.dataset.event) {
        const entry=document.getElementById('estate-event-'+b.dataset.event);
        entry?.querySelector('details')?.setAttribute('open','');
        entry?.focus();
      }
    });
    document.querySelectorAll('[data-contract-case]').forEach(b=>b.onclick=()=>P.moveinContracts.openCase(b.dataset.contractCase));
    document.querySelectorAll('[data-service-case]').forEach(b=>b.onclick=()=>P.moveinService.open(b.dataset.serviceCase));
    const select=document.querySelector('[data-case-filter]');
    if(select)select.onchange=()=>{
      const rows=[...document.querySelectorAll('[data-case-status]')];
      rows.forEach(row=>row.hidden=!!select.value && row.dataset.caseStatus!==select.value);
      document.querySelector('[data-case-empty]').hidden=rows.some(row=>!row.hidden);
    };
  }
  for (const [page,render] of [['estate-home',estateHome],['estate-cases',cases],['estate-register',chooseUnit]]) {
    P.register(page,{render:()=>canUse()?render():'',bind:()=>{bindLinks();bindPortfolio();}});
  }
  function overview() {
    const catalog=registry();
    return '<div class="commercial-page estate-workspace"><h1>Mina fastigheter</h1><p>Affärsdatum '+e(today())+' · Välj lägenhet för att hantera in- och utflyttning eller visningsel.</p><div class="estate-toolbar"><label class="field">Sök fastighet eller lägenhet<input type="search" data-unit-search placeholder="Adress eller lägenhetsnummer"></label><button class="btn btn-secondary" data-go="estate-cases">Visa ärenden</button></div><p data-unit-empty hidden>Ingen lägenhet matchar sökningen.</p>'+catalog.buildings.map(b=>'<details class="card estate-building" data-building="'+e(b.id)+'"><summary><strong>'+e(b.address)+'</strong><span>'+e(b.city)+' · '+catalog.units.filter(u=>u.building===b.id).length+' lägenheter · Elnätsägare: '+e(b.networkOwner?.name||'Okänd – behöver kompletteras')+(b.networkOwner?.source==='fictional'?' (fiktiv)':'')+'</span></summary><div class="estate-units">'+catalog.units.filter(u=>u.building===b.id).map(u=>{
      const network=factLine(u,'network'),trade=factLine(u,'trade'),next=events(u).at(-1);
      const cases=rentalCases().filter(r=>r.estateUnitId===u.id);
      return '<article class="estate-unit" data-unit-address="'+e(address(u)+' '+b.city)+'"><div><button class="text-button" data-estate-unit="'+e(u.id)+'">Lägenhet '+e(u.number)+'</button><p>Elnät: '+network+'<br>Elhandel: '+trade+'</p>'+'<p>Fysisk uthyrning: '+e(occupancy(u).label)+'</p><p>Fysisk inkoppling: '+e(P.estateFlow?.connection(u)||'Underlag saknas')+'</p>'+(next?'<p>Beställt: '+e(labels[next.type])+' · önskat datum '+e(next.date)+' · '+e(P.estateFlow?.summary(next,u)||'inväntar avtalsbekräftelse')+'</p>':'')+cases.map(r=>'<p><button class="text-button" data-service-case="'+e(r.id)+'">Inflyttning '+e(r.moveDate)+' · '+e(P.moveinService.statusLabel(r))+'</button></p>').join('')+'</div><div class="estate-actions"><button class="btn btn-primary" data-estate-movein="'+e(u.id)+'">Anmäl inflyttning</button><button class="btn btn-secondary" data-estate-out="'+e(u.id)+'">Anmäl utflyttning</button><button class="btn btn-secondary" data-estate-viewing="'+e(u.id)+'">Starta visningsel</button></div></article>';
    }).join('')+'</div></details>').join('')+'<div class="estate-reserve"><span>Saknas bostaden, eller vill du registrera flera?</span><button class="text-button" data-go="property-manual">Registrera manuellt</button><button class="text-button" data-go="property-import">Importera Excel</button></div><p class="muted">Fiktivt bestånd. Avtalsstatus från CRM är ännu inte ansluten.</p></div>';
  }
  function detail(u) {
    const network=factLine(u,'network'),trade=factLine(u,'trade');
    const history=events(u);
    return '<div class="commercial-page"><button class="text-button" data-estate-back>← Fastighetsbestånd</button><h1>'+e(address(u))+'</h1>'+sectionTabs()+'<section class="card"><h2>Avtalsunderlag · '+e(today())+'</h2><p>Elnätsägare: '+e(grid(u))+'</p><p>Elnät: '+network+'</p><p>Elhandel: '+trade+'</p><p>Fysisk uthyrning: '+e(occupancy(u).label)+'</p><p>Fysisk inkoppling: '+e(P.estateFlow?.connection(u)||'Underlag saknas')+'</p><button type="button" class="text-button" data-contract-example>Visa fiktivt avtalsflöde</button></section>'+(P.estateFlow?.orders(u)||'')+'<section class="card"><h2>Registrera ändring</h2><form id="estate-change"><label class="field">Åtgärd<select name="type">'+Object.entries(labels).map(([key,label])=>'<option value="'+key+'">'+label+'</option>').join('')+'</select></label><label class="field">Anmält start- eller slutdatum<input required type="date" name="date" min="'+today()+'"></label><fieldset data-in><legend>Hyresgäst och fullmakt</legend><label class="field">Hyresgästens namn<input required name="name" maxlength="100"></label><label class="field">Hyresgästens testadress<input required type="email" name="email" placeholder="hyresgast@kund.example"></label><label class="field">Elhandelsavtal<select name="product">'+P.propertyDefaults.choices.map(v=>'<option '+(v===P.propertyDefaults.get()?'selected':'')+'>'+e(v)+'</option>').join('')+'</select></label><label class="field">Pris och avtalsvillkor enligt underlaget<input name="terms" maxlength="400" placeholder="Ange prisreferens eller exempelvillkor"></label><p>Nätägare: '+e(grid(u))+'</p><label class="field">Fullmaktsreferens<input required name="authority" maxlength="120" placeholder="Exempelvis hyresavtalets referens"></label><label><input required type="checkbox" name="valid"> Jag har kontrollerat att testfullmakten omfattar både elhandel och elnät.</label></fieldset><fieldset data-out><legend>Efter utflyttning</legend><label><input type="checkbox" name="viewing"> Beställ visningsel på fastighetsägarens bekostnad</label></fieldset>'+(P.estateFlow?.extra(u)||'')+'<p data-viewing-info hidden>Elhandel och elnät följs separat. Hyresgästens slutdatum ska bekräftas från avtalsunderlaget. Önskemålet är att fastighetsägaren betalar både elnät och elhandel från valt datum och att elen förblir inkopplad. Varje avtalsdel behöver bekräftas separat. Detta registrerar en lokal beställning, inte en bekräftelse från nätägaren.</p><p class="ow-notice">Fiktiv beställning. Ett separat besked behövs för varje avtalsdel. Inga mejl skickas.</p><button class="btn btn-primary" type="submit">Registrera ändring</button><p role="alert"></p></form></section><section class="card"><h2>Planerade ändringar och historik</h2>'+([...history].reverse().map(v=>'<article tabindex="-1" id="estate-event-'+e(v.id)+'"><h3>'+labels[v.type]+' · '+e(v.date)+'</h3><p>'+e(requestNote(v,u))+' · registrerad av '+e(v.actor)+'</p>'+(v.confirmation?'<p>Beställd elhandel: '+e(v.trade.product)+' · lokal referens '+e(v.trade.id)+'<br>Önskat elnät: '+e(v.network.provider)+' · lokal referens '+e(v.network.id)+'</p><details><summary>Visa sparat kvitto / äldre demohandling</summary><p>Till '+e(v.confirmation.to)+' · '+e(new Date(v.confirmation.at).toLocaleString("sv-SE"))+'</p>'+v.confirmation.lines.map(s=>'<p>'+e(s)+'</p>').join('')+'</details>'+delivery(v):'')+'</article>').join('')||'<p>Inga ändringar registrerade.</p>')+'</section></div>';
  }
  P.estatePortfolio = {upgradeTestData,contractEvidence,networkOwner,occupancy,showScenario,contractStatus,overview,bind:bindPortfolio,registry,classify,prepareUnit,prepareIntake,unitKey,enabled,toggle,setting,shortcuts,attention:()=>pending().filter(({row,unit})=>['missing','waiting'].includes(P.estateFlow?.caseState(row,unit))||row.confirmation && row.confirmation.delivery!=='accepted').length+rentalCases().filter(row=>row.handoverStatus==='needs_info').length};
  P.register('estate-portfolio',{
    render:()=>{if(!canUse())return '';const u=selection?.partner===P.partner && units().find(u=>u.id===selection.unit);return u?detail(u):overview();},
    bind:bindPortfolio
  });
  function bindPortfolio(){
    if(P.moveinContracts && P.prototypeUsers.allowed('movein-contracts')){
      document.querySelectorAll('[data-estate-movein]').forEach(legacy=>{
        const button=document.createElement('button');
        button.type='button';button.className='btn btn-primary';button.textContent='Beställ inflyttningsavtal';
        button.onclick=()=>P.moveinContracts.openUnit(legacy.dataset.estateMovein);
        legacy.className='btn btn-secondary';legacy.textContent='Anmäl serviceärende';
        legacy.before(button);
      });
    }
    if(P.testServices && !P.testServices.right('move'))document.querySelectorAll('#estate-change,[data-estate-out],[data-estate-movein],[data-estate-viewing]').forEach(n=>n.hidden=true);
      bindLinks();
      document.querySelector('[data-contract-example]')?.addEventListener('click',showScenario);
      document.querySelectorAll('[data-estate-movein]').forEach(b=>b.onclick=()=>{const u=units().find(u=>u.id===b.dataset.estateMovein),property=buildings().find(b=>b.id===u.building);P.propertyIntake.openForUnit({...property,apartment:u.number});});
      document.querySelectorAll('[data-estate-viewing],[data-estate-out]').forEach(b=>b.onclick=()=>{selection={partner:P.partner,unit:b.dataset.estateViewing||b.dataset.estateOut};P.go('estate-portfolio');const form=document.querySelector('#estate-change');form.elements.type.value=b.dataset.estateOut?'moveout':'viewing';form.elements.type.onchange();form.elements.date.focus();});
      const search=document.querySelector('[data-unit-search]');
      if(search)search.oninput=()=>{
        const rows=[...document.querySelectorAll('[data-unit-address]')];
        rows.forEach(row=>row.hidden=!row.dataset.unitAddress.toLowerCase().includes(search.value.trim().toLowerCase()));
        document.querySelector('[data-unit-empty]').hidden=rows.some(row=>!row.hidden);
        document.querySelectorAll('[data-building]').forEach(b=>{b.hidden=![...b.querySelectorAll('[data-unit-address]')].some(r=>!r.hidden);if(search.value.trim())b.open=!b.hidden;});
      };
      document.querySelectorAll('[data-go="estate-portfolio"]').forEach(b=>b.addEventListener('click',()=>{selection=null;}));
      document.querySelectorAll('[data-estate-unit]').forEach(b=>b.onclick=()=>{selection={partner:P.partner,unit:b.dataset.estateUnit};P.go('estate-portfolio');});
      const back=document.querySelector('[data-estate-back]');
      if(back)back.onclick=()=>{selection=null;P.render();};
      const form=document.querySelector('#estate-change');
      if(!form)return;
      document.querySelectorAll('[data-estate-retry]').forEach(button=>button.onclick=()=>sendConfirmation(P.partner,selection.unit,button.dataset.estateRetry));
      const type=form.elements.type,refresh=P.estateFlow?.bind(form);
      const update=()=>{form.querySelector('[data-viewing-info]').hidden=type.value!=='viewing';for(const [selector,show] of [['[data-in]',type.value==='movein'],['[data-out]',type.value==='moveout']]){const group=form.querySelector(selector);group.hidden=group.disabled=!show;}refresh?.();};
      type.onchange=update;update();
      form.onsubmit=event=>{event.preventDefault();if(!form.reportValidity())return;const error=register(units().find(u=>u.id===selection.unit),type.value,form);if(error)form.querySelector('[role=alert]').textContent=error;};
    }
})();
