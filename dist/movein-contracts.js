(() => {
  'use strict';
  const P=window.Portal,M=window.MoveInContractModel,A=P?.prototypeUsers,T=P?.testServices;
  if(!M||!A||!T||P.demoMode)return;
  const e=P.e,copy=v=>JSON.parse(JSON.stringify(v));
  const internal=()=>A.internal()&&P.role==='internal';
  const see=p=>A.allowed('movein-contracts')&&!!P.getPartner(p)&&(internal()||(P.partner===p&&A.scope(p)&&T.right('move')));
  const rooms=()=>P.partnerRegistry.filter(g=>T.has(g.id,'property')||P.state.moveinContracts?.partners?.[g.id]?.cases?.length);
  let room='',selectedUnit='',scopedUser='',lastRoom='';
  const partner=()=>internal()?(rooms().some(g=>g.id===room)?room:rooms().find(g=>g.id===P.selectedPartnerId)?.id||rooms()[0]?.id):P.partner;
  const day=()=>P.commerce.date();
  function registry(p){const prior=P.partner;try{P.partner=p;return P.estatePortfolio.registry()}finally{P.partner=prior}}
  function tenants(p){
    const choices=M.fixtureTenants.map(t=>({...t}));
    for(const c of P.orderWorkspace.data().customers.filter(c=>c.partner===p&&c.type==='private'&&/^\S+@[^\s@]+\.example$/i.test(c.email))){
      if(!choices.some(t=>t.key===c.identifier))choices.push({key:'existing:'+c.id,existingId:c.id,name:c.name,email:c.email});
    }
    return choices;
  }
  function context(p){return {partner:p,owner:P.getPartner(p).name,userId:A.current().id,day:day(),registry:registry(p),tenants:tenants(p),newId:()=>P.newId(),resolvePrice:product=>{
    const v=P.commerce.resolve(p,'consumer',product,day(),'movein');if(!v.snapshot)throw Error(v.error||'Giltig tilldelad prisversion saknas.');return v.snapshot;
  }}}
  // Samma transaktionsgräns för en beställning, en hel fil och ett enskilt besked.
  function transact(p,mutate){
    const before=P.state;
    try{
      if(!P.orderWorkspace.healthy())throw Error('Orderregistret behöver kontrolleras.');
      const ctx=context(p),next=copy(before);
      next.orderWorkspace=copy(P.orderWorkspace.data());
      const result=mutate(next,ctx);
      P.state=next;
      if(!P.save())throw Error('Kunde inte spara. Kontrollera portalens sparbesked och ladda om vid flikkonflikt.');
      return {ok:true,...result};
    }catch(error){P.state=before;return {ok:false,message:error.message};}
  }
  function commit(cmd,p=partner()){
    if(!see(p)||cmd.type==='register'&&!T.has(p,'property')||cmd.type==='step'&&!internal()&&cmd.step!=='registered')return {ok:false,message:'Åtkomst saknas för åtgärden.'};
    return transact(p,(next,ctx)=>{
      const id=cmd.type==='register'?M.register(next,ctx,cmd):cmd.type==='step'?M.advance(next,ctx,cmd):null;
      if(!id)throw Error('Okänd åtgärd.');
      return {id};
    });
  }
  function lifecycle(cmd,p=partner()){
    const admin=internal(),action=cmd.type;
    const allowed=admin?['answer','supply']:['moveout','viewing','release','occupancy'];
    if(!see(p)||!allowed.includes(action)||!T.has(p,'property')||!admin&&(!A.allowed('estate-portfolio')||!T.right('stock')||!T.right('move')))
      return {ok:false,message:'Åtkomst saknas för åtgärden.'};
    return transact(p,(s,ctx)=>{
      const L=window.EstateLifecycle,r=M.records(s,p);
      if(action==='answer')return {answer:L.decide(s,ctx,r,cmd)};
      if(action==='supply'||action==='occupancy')return {record:L.record(s,ctx,cmd)};
      const unit=ctx.registry.units.find(u=>u.id===cmd.unit);
      if(!unit)throw Error('Lägenheten saknas.');
      const history=(((s.estateEvents||={})[p]||={})[unit.id]||=[]);
      if(!cmd.retry&&history.some(a=>a.type===action&&a.date===cmd.date))throw Error('En beställning av samma typ och datum finns redan.');
      const change=L.request(s,ctx,r,{unit:unit.id,point:cmd.point,type:action,date:cmd.date,retry:cmd.retry,
        moveout:cmd.moveout,viewing:action==='moveout'&&!cmd.includeViewing?null:cmd.viewing,release:cmd.release});
      const view=change.legs.filter(l=>l.op==='viewing');
      const row={id:change.id,type:action,date:cmd.date,created:new Date().toISOString(),createdOn:ctx.day,actor:A.current().name,
        requestStatus:'received',requestWarnings:change.warnings,viewing:!!view.length,landlord:ctx.owner,
        previousState:unit.initial,retryOf:cmd.retry||null,orderIds:change.legs.map(l=>l.id)};
      if(view.length)Object.assign(row,{billing:{...Object.fromEntries(view.map(l=>[l.kind,p])),from:view.every(l=>l.when===view[0].when)?view[0].when:null,starts:Object.fromEntries(view.map(l=>[l.kind,l.when]))},supplyAction:'keep-connected'});
      history.push(row);
      (s.estateRegistry||={})[p]=ctx.registry;
      return {id:change.id};
    });
  }
  const norm=v=>String(v||'').trim().replace(/\s+/g,' ').toLocaleLowerCase('sv-SE');
  const kinds=new Map([['Elnät och elhandel',['network','trade']],['Elnät',['network']],['Elhandel',['trade']]]);
  const scopes=new Map([['Elnät och elhandel','both'],['Elhandel','trade']]);
  function reviewRow(row,match){
    const parts=kinds.get(row.parts),variant=scopes.get(row.scope),owner=match?.property?.networkOwner?.name;
    const errors=[];
    if(!row.apartment&&!match)errors.push('Ange lägenhetsnummer i Excel.');
    if(row.moveDate<day())errors.push('Välj ett datum från affärsdagen '+day()+'.');
    if(!/^\d{18}$/.test(row.point))errors.push('Ange anläggnings-ID som 18 siffror i en textcell.');
    if(!owner&&!row.networkOwner)errors.push('Ange nätägare.');
    if(owner&&row.networkOwner&&owner!==row.networkOwner)errors.push('Registrerad nätägare är '+owner+'.');
    if(!parts)errors.push('Välj avtalsdelar.');
    if(!variant||variant==='trade'&&parts?.includes('network'))errors.push('Kontrollera fullmaktens omfattning för valda avtalsdelar.');
    let price='';
    if(parts?.includes('trade')){
      if(!M.products.includes(row.product))errors.push('Välj en elhandelsprodukt.');
      else{
        const {snapshot:v,error}=P.commerce.resolve(P.partner,'consumer',row.product,day(),'movein');
        if(!v)errors.push(error||'Prisversion saknas.');
        else price=v.listName+' v'+v.version+' · '+v.monthly+' kr/mån och '+v.markup+' öre/kWh inkl. moms. '+v.energy;
      }
    }
    const cases=stored(P.partner).cases;
    const duplicate=cases.some(c=>c.unit===match?.unit?.id&&c.moveDate===row.moveDate&&c.parts.some(k=>parts?.includes(k)));
    if(cases.some(c=>c.point===row.point&&c.unit!==match?.unit?.id))errors.push('Anläggningen är kopplad till en annan lägenhet.');
    return {errors,duplicate,price,parts,variant};
  }
  function importTenant(w,ctx,row){
    const email=norm(row.email),same=t=>norm(t.email)===email;
    const matches=w.customers.filter(c=>c.partner===ctx.partner&&same(c));
    const fixture=M.fixtureTenants.find(same),customer=matches[0];
    if(matches.length>1||customer&&customer.type!=='private'||[fixture,customer].some(t=>t&&norm(t.name)!==norm(row.name)))
      throw Error('E-postadressen kan inte kopplas entydigt till hyresgästen. Kontrollera kundregistret.');
    if(customer){
      const key=fixture&&fixture.key===customer.identifier?fixture.key:'existing:'+customer.id;
      return {key,existingId:customer.id,name:customer.name,email:customer.email};
    }
    return fixture?{...fixture,phone:row.phone}:{key:'K-'+ctx.newId(),name:row.name,email,phone:row.phone};
  }
  async function importRows(input,options,isCurrent){
    const p=P.partner,user=A.current()?.id,at=day();
    const allowed=()=>P.role==='partner'&&P.partner===p&&user&&user===A.current()?.id&&see(p)&&T.has(p,'property')&&at===day()&&isCurrent();
    try{
      if(!allowed())throw Error('Kontrollera partner, behörighet och affärsdatum.');
      if(!Array.isArray(input)||!input.length||input.length>200||typeof options?.filename!=='string'||!/[.]xlsx$/i.test(options.filename)||options.filename.length>180||typeof options.batchId!=='string'||!options.batchId||options.batchId.length>100||/[\x00-\x1f\x7f]/.test(options.filename+options.batchId))
        throw Error('Kontrollera importfilens namn och antal rader.');
      const rows=copy(input),files=new Set(),a=P.moveinAttachments;
      const used=[...(P.state.moveins||[]).filter(c=>c?.partner===p),...stored(p).cases];
      for(const item of used)for(const meta of item.authorityFiles||[])if(meta?.id)files.add(meta.id);
      for(const row of rows){
        const fail=msg=>{throw Error('Rad '+row.rowNumber+' · '+msg)};
        if(row.partner!==p||!Number.isInteger(row.rowNumber)||row.rowNumber<2||row.rowNumber>10000)fail('Kontrollera rad och partnerrum.');
        if(row.checked!==true||!Array.isArray(row.authorityFiles)||!row.authorityFiles.length||row.authorityFiles.length>3)fail('Bifoga och kontrollera fullmakten för hyresgästen.');
        for(const file of row.authorityFiles){
          if(!allowed()||file.partner!==p||files.has(file.id)||!a.validMeta(file)||!await a.exists(file))fail('Fullmaktsfilen saknas, är redan använd eller hör till en annan arbetsyta. Bifoga filen igen.');
          files.add(file.id);
        }
      }
      if(!allowed())throw Error('Arbetsytan har ändrats. Granska importen igen.');
      return transact(p,(next,ctx)=>{
        const created=[];
        for(const row of rows){
          try{
            const errors=P.propertyIntake.validate(row);
            const match=P.estatePortfolio.classify(row,ctx.registry);
            const check=reviewRow(row,match);
            if(errors.length||check.errors.length)throw Error([...errors,...check.errors].join(' '));
            if(check.duplicate||P.propertyIntake.hasLegacy(row))throw Error('Inflyttningen finns redan.');
            if(row.authorityFiles.some(f=>!a.hasVerified(f)))throw Error('Kontrollera fullmaktsbilagorna igen.');
            P.estatePortfolio.prepareUnit(row,ctx.registry);
            const tenant=importTenant(next.orderWorkspace,ctx,row);
            ctx.tenants=[tenant];
            ctx.intake={intakeSource:'excel',intakeFilename:options.filename,intakeBatchId:options.batchId,
              intakeRow:row.rowNumber,authorityFiles:row.authorityFiles,postcode:row.postcode,phone:row.phone};
            const id=M.register(next,ctx,{unit:row.estateUnitId,tenant:tenant.key,start:row.moveDate,point:row.point,
              networkOwner:row.networkOwner,parts:check.parts,product:row.product,variant:check.variant,checked:row.checked});
            created.push(next.moveinContracts.partners[p].cases.find(c=>c.id===id));
          }catch(error){throw Error('Rad '+row.rowNumber+' · '+error.message);}
        }
        (next.estateRegistry||={})[p]=window.EstateContracts.normalizeRegistry(ctx.registry,{partner:p,protectedUnits:ctx.registry.units.map(u=>u.id)});
        return {created,saved:true};
      });
    }catch(error){return {ok:false,message:error.message};}
  }
  const opts=(rows,v)=>rows.map(([key,label])=>'<option value="'+e(key)+'" '+(key===v?'selected':'')+'>'+e(label)+'</option>').join('');
  const button=(act,id,title,kind='secondary')=>'<button type="button" class="btn btn-'+kind+'" data-mi="'+e(act)+'" data-mi-id="'+e(id)+'">'+e(title)+'</button>';
  const field=(title,html)=>'<label class="ow-field">'+e(title)+html+'</label>';
  const date=d=>e(d||'—');
  const box=(title,html)=>'<section class="card hub-panel"><h2>'+e(title)+'</h2>'+html+'</section>';
  const action=(act,id,title)=>button(act,id,title);
  const stored=p=>P.state.moveinContracts?.partners?.[p]||{cases:[],documents:[]};
  const err=(scope,message)=>{const n=scope.querySelector('[data-mi-error]');if(n){n.textContent=message;n.hidden=false}else P.toast(message)};
  function receipt(doc){
    const c=doc.move,o=doc.orders[0],confirmation=doc.type==='confirmation',snap=o.priceSnapshot;
    return '<article><h3>'+e(confirmation?'Orderbekräftelse · '+M.names[o.contractKind]:'Mottagningskvitto')+'</h3><p>'+e(doc.id)+' · '+date(doc.at)+' · Till '+e(doc.customer.email)+'</p><p>Hej '+e(doc.customer.name)+'!</p><p>'+e(c.landlord)+' har med stöd av fullmakt '+e(c.authority.id)+' '+(confirmation?'tecknat '+e(o.product)+' med '+e(o.supplier):'beställt '+e(c.parts.map(k=>M.names[k].toLowerCase()).join(' och ')))+' för '+e(c.address)+', lägenhet '+e(c.apartment)+'. Anmält startdatum är '+date(c.moveDate)+'.</p><p>Fullmakten är signerad '+date(c.authority.signedOn)+' och gäller till '+date(c.authority.validTo)+' för anläggning '+e(c.point)+'.</p><ul>'+doc.orders.map(x=>'<li>'+e(x.id)+' · '+e(M.names[x.contractKind])+' · '+e(x.product)+' · önskad start '+date(x.requestedStart)+'</li>').join('')+'</ul>'+(confirmation?'<p>Planerad leveransstart '+date(o.startDate)+'. Tills vidare enligt testvillkoren. Prisversion '+e(snap.version)+' · '+e(snap.monthly)+' kr/mån och '+e(o.contractKind==='trade'?snap.markup:snap.transfer)+' öre/kWh inkl. moms. '+e(snap.energy)+'.</p><h4>Din ångerrätt</h4><p>Demobekräftelsen utgår från ett konsumentavtal på distans. Avtalet ingicks och fullständig ångerinformation togs emot '+date(o.agreementOn)+'. Du kan ångra avtalet utan att ange skäl till och med '+date(o.withdrawalUntil)+'. Meddela leverantören före fristens utgång, exempelvis på '+(o.contractKind==='trade'?'anger@elhandel.example':'anger@elnat.example')+' och ange order-ID. Du kan även använda Konsumentverkets ångerblankett. I testfallet har tidig start inte begärts.</p>':'<p>Beställningen har tagits emot för handläggning. Separata bekräftelser visar respektive avtals planerade start, ångerfrist och kontaktväg. I exemplet är ångerfristen 14 dagar från avtalets ingående, tidigast när föreskriven information har lämnats.</p>')+'<p class="muted">Fiktiv kundhandling · visas lokalt i portalens demo.</p></article>';
  }
  function picker(p,ctx){
    if(!ctx.registry.units.length)return '<p>Lägg till ett fiktivt bestånd i partnerrummet först.</p>';
    const us=ctx.registry.units.map(u=>[u.id,(ctx.registry.buildings.find(b=>b.id===u.building)?.address||'Okänd fastighet')+' · lgh '+u.number]);
    const start=M.plus(day(),28);
    return '<form data-mi-register><div class="ow-form-grid">'+field('Lägenhet','<select name="unit">'+opts(us,selectedUnit)+'</select>')+field('Fiktiv hyresgäst','<select name="tenant">'+opts(ctx.tenants.map(t=>[t.key,t.name+' · '+t.email]))+'</select>')+field('Anmält startdatum','<input required type="date" name="start" min="'+date(day())+'" value="'+start+'">')+field('Önskad nätstart om annan','<input type="date" name="networkStart" min="'+date(day())+'">')+field('Önskad handelsstart om annan','<input type="date" name="tradeStart" min="'+date(day())+'">')+field('Fiktivt anläggnings-ID','<input name="point" required pattern="[0-9]{18}" inputmode="numeric" maxlength="18">')+field('Elnätsägare','<input name="networkOwner" required maxlength="200" placeholder="Ange fiktiv nätägare">')+field('Elhandelsprodukt','<select name="product">'+opts(M.products.map(x=>[x,x]))+'</select>')+'</div><fieldset><legend>Beställning med testfullmakt</legend><label><input name="parts" type="checkbox" value="network" checked> Elnät</label> <label><input name="parts" type="checkbox" value="trade" checked> Elhandel</label></fieldset>'+field('Fullmaktsunderlag','<select name="variant">'+opts([['both','Signerad · elnät och elhandel'],['trade','Signerad · endast elhandel'],['expired','Utgången'],['revoked','Återkallad'],['missing','Signatur saknas']])+'</select>')+'<p data-mi-price></p><p data-mi-authority></p><label><input type="checkbox" name="checked" required> Jag har kontrollerat fullmakten för hyresgästen och anläggningen.</label><p><button class="btn btn-primary" type="submit">Registrera beställning</button></p><p role="alert" data-mi-error hidden></p></form>';
  }
  function formInfo(form,p,resetPoint){
    const ctx=context(p),v=form.elements,u=ctx.registry.units.find(u=>u.id===v.unit.value),b=ctx.registry.buildings.find(b=>b.id===u?.building);
    if(!b)return;
    const c=ctx.tenants.find(c=>c.key===v.tenant.value);
    const net=b.networkOwner?.name;
    if(resetPoint){
      const fixtureIds={a1:'101',a2:'103',b1:'102'},suffix=fixtureIds[u.id];
      v.point.value=window.EstateLifecycle?.pointFor(stored(p),u.id)||(suffix?'735999000000000'+suffix:'');
      v.networkOwner.value=net||'';
    }
    v.networkOwner.readOnly=!!net;
    const trade=form.querySelector('input[value="trade"]').checked;
    v.product.disabled=!trade;
    const snap=trade?P.commerce.resolve(p,'consumer',v.product.value,day(),'movein'):null;
    form.querySelector('[data-mi-price]').textContent=trade?(snap?.snapshot?snap.snapshot.monthly+' kr/mån och '+snap.snapshot.markup+' öre/kWh inkl. moms · '+snap.snapshot.listName+' v'+snap.snapshot.version+'. Energidel och rörliga kostnader tillkommer.':snap?.error||'Giltigt pris saknas.'):'Enbart nätavtal.';
    const scope=v.variant.value==='trade'?'elhandel':'elnät och elhandel';
    form.querySelector('[data-mi-authority]').textContent='Testunderlag · '+c.name+' ger '+ctx.owner+' fullmakt för '+scope+' på '+b.address+', lgh '+u.number+'. Affärsdatum '+day()+'.';
  }
  function card(p,c){
    const r=stored(p),os=P.commerce.orderRows(day(),p).filter(o=>o.sourceMoveinId===c.id);
    return '<details class="card hub-panel" data-mi-case="'+e(c.id)+'"><summary><strong>'+e(c.address)+' · '+e(c.apartment)+'</strong> · '+e(c.authority.principalName)+' · '+date(c.moveDate)+'</summary><p>'+e(c.id)+' · '+e(c.parts.map(k=>M.names[k]).join(' och '))+'</p>'+os.map(o=>{
      const latest=o.statusHistory.at(-1),options=P.orderWorkspace.historical(o)?[]:Object.entries(M.transitions).filter(([dest,from])=>from.includes(o.status)&&(internal()||dest==='registered')&&(!['withdrawn','confirmed','active'].includes(dest)||dest==='withdrawn'&&day()<=o.withdrawalUntil||dest==='confirmed'&&day()>o.withdrawalUntil||dest==='active'&&day()>=o.startDate));
      const verbs={approved:'Godkänn underlag',rejected:'Avvisa',registered:'Lämna komplettering',needs_completion:'Begär komplettering',confirmation_sent:'Simulera bekräftelse',confirmed:'Registrera bindande',withdrawn:'Registrera ånger',active:'Simulera leveransstart'};
      return '<section><h3>'+e(M.names[o.contractKind])+' · '+e(M.labels[o.status]||o.status)+'</h3><p>'+e(o.id)+' · '+e(o.product)+' · '+e(o.supplier)+(o.linkedOrderId?' · Systerorder '+e(o.linkedOrderId):'')+'</p><p>Önskad start '+date(o.requestedStart)+(o.withdrawalUntil?' · Ångerfrist t.o.m. '+date(o.withdrawalUntil)+' · Planerad start '+date(o.startDate):'')+'</p>'+(latest.note?'<p>'+e(latest.note)+'</p>':'')+'<div class="hub-actions">'+options.map(([dest])=>action(dest,o.id,verbs[dest])).join('')+'</div><details><summary>Orderhistorik</summary><ul>'+o.statusHistory.map(h=>'<li>'+date(h.at)+' · '+e(M.labels[h.status])+(h.note?' · '+e(h.note):'')+'</li>').join('')+'</ul></details></section>';
    }).join('')+(c.authorityFiles?.length?'<h3>Fullmakt</h3><p>Excel · rad '+e(c.intakeRow)+' · '+e(c.intakeFilename)+'</p><div class="hub-actions">'+c.authorityFiles.map(f=>action('attachment',f.id,'Ladda ned '+f.name)).join('')+'</div>':'')+'<h3>Kundhandlingar</h3><div class="hub-actions">'+r.documents.filter(d=>d.caseId===c.id&&d.at<=day()).map(d=>action('document',d.id,d.type==='receipt'?'Mottagningskvitto':'Bekräftelse · '+M.names[d.orders[0].contractKind])).join('')+'</div><p role="alert" data-mi-error hidden></p></details>';
  }
  function render(){
    const p=partner();if(!see(p))return '<div class="ow-page"><h1>Inflyttningsservice</h1><p>Inga tillgängliga partnerrum för inflyttningsservice.</p></div>';
    if(lastRoom!==p||scopedUser!==A.current().id){selectedUnit='';lastRoom=p;scopedUser=A.current().id;}
    const cases=stored(p).cases.filter(c=>c.createdAt<=day());
    return '<div class="ow-page"><header><span class="eyebrow">'+e(P.getPartner(p).name)+'</span><h1>Inflyttningsservice</h1><p>Affärsdatum '+date(day())+' · Fiktiva beställningar och kundhandlingar.</p></header>'+(internal()?field('Partnerrum','<select data-mi-room>'+opts(rooms().map(g=>[g.id,g.name]),p)+'</select>'):'')+(!internal()&&T.has(p,'property')?box('Ny inflyttning','<p><button class="btn btn-secondary" data-go="property-import">Importera inflyttningar från Excel</button></p>'+picker(p,context(p))):'')+(internal()?'<p class="muted">Handlägg ordrarna nedan. Administratören kan flytta portalens gemensamma affärsdatum under Testdata &amp; affärsdatum.</p>':'')+(internal()&&T.has(p,'property')?P.estateFlow?.desk(p,registry(p))||'':'')+box('Registrerade inflyttningar',cases.length?cases.slice().reverse().map(c=>card(p,c)).join(''):'<p>Inga avtalsbeställningar i detta partnerrum.</p>')+'</div>';
  }
  function openCase(id){const detail=Array.from(document.querySelectorAll('[data-mi-case]')).find(el=>el.dataset.miCase===id);if(detail){detail.open=true;detail.scrollIntoView?.({block:'nearest'});}}
  function bind(){
    const p=partner(),view=document.querySelector('#view');if(!see(p)||!view)return;
    if(internal())P.estateFlow?.bindDesk(p);
    const select=view.querySelector('[data-mi-room]');if(select)select.onchange=()=>{room=select.value;P.render()};
    const form=view.querySelector('[data-mi-register]');
    if(form){
      formInfo(form,p,true);
      form.onchange=ev=>{if(ev.target.name!=='checked')form.elements.checked.checked=false;formInfo(form,p,ev.target.name==='unit')};
      form.onsubmit=ev=>{
        ev.preventDefault();const fd=new FormData(form),res=commit({type:'register',unit:fd.get('unit'),tenant:fd.get('tenant'),start:fd.get('start'),starts:{network:fd.get('networkStart'),trade:fd.get('tradeStart')},point:fd.get('point'),networkOwner:fd.get('networkOwner'),parts:fd.getAll('parts'),product:fd.get('product'),variant:fd.get('variant'),checked:fd.has('checked')},p);
        if(!res.ok)return err(form,res.message);
        P.render();openCase(res.id);P.toast('Beställningen finns i portalen med kundkvitto.');
      };
    }
    view.querySelectorAll('[data-mi]').forEach(b=>b.onclick=()=>{
      if(!see(p))return;
      const step=b.dataset.mi,id=b.dataset.miId,cid=b.closest('[data-mi-case]')?.dataset.miCase;
      if(step==='attachment'){
        const file=stored(p).cases.find(c=>c.id===cid&&c.createdAt<=day())?.authorityFiles?.find(f=>f.id===id&&f.partner===p);
        if(file)P.moveinAttachments.download(file).catch(error=>err(b.closest('[data-mi-case]'),error.message));
        return;
      }
      if(step==='document'){
        const d=stored(p).documents.find(x=>x.id===id&&x.at<=day());if(d)P.openDialog('Kundhandling',receipt(d));return;
      }
      const submit=(note='',scope=b.closest('[data-mi-case]'))=>{const res=commit({type:'step',step,orderId:id,note},p);if(!res.ok){err(scope,res.message);return}P.closeDialog();P.render();openCase(cid);P.toast('Orderhistoriken har uppdaterats.')};
      if(['needs_completion','registered'].includes(step)){
        P.openDialog(step==='registered'?'Lämna komplettering':'Begär komplettering','<form data-mi-note>'+field('Fiktiv anteckning','<textarea name="note" required maxlength="200"></textarea>')+'<button class="btn btn-primary">Spara komplettering</button><p role="alert" data-mi-error hidden></p></form>',()=>{const f=document.querySelector('[data-mi-note]');f.onsubmit=ev=>{ev.preventDefault();submit(f.elements.note.value,f)}});return;
      }
      submit();
    });
  }
  P.moveinContracts={lifecycle,commit,importRows,reviewRow,openDesk(p){if(internal()&&see(p)){room=p;P.go('movein-contracts');}},openCase(id){P.go('movein-contracts');openCase(id);},openUnit(id){const p=partner();if(!see(p))return;lastRoom=p;scopedUser=A.current().id;selectedUnit=id;P.go('movein-contracts');}};
  P.register('movein-contracts',{render,bind});
})();
