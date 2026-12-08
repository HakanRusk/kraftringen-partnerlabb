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
  function commit(cmd,p=partner()){
    if(!see(p)||cmd.type==='register'&&!T.has(p,'property')||cmd.type==='step'&&!internal()&&cmd.step!=='registered')return {ok:false,message:'Åtkomst saknas för åtgärden.'};
    if(!P.orderWorkspace.healthy())return {ok:false,message:'Orderregistret behöver kontrolleras.'};
    const before=P.state;
    try{
      const ctx=context(p),next=copy(before);
      next.orderWorkspace=copy(P.orderWorkspace.data());
      const id=cmd.type==='register'?M.register(next,ctx,cmd):cmd.type==='step'?M.advance(next,ctx,cmd):null;
      if(!id)throw Error('Okänd åtgärd.');
      P.state=next;if(!P.save())throw Error('Kunde inte spara. Kontrollera portalens sparbesked och ladda om vid flikkonflikt.');
      return {ok:true,id};
    }catch(error){P.state=before;return {ok:false,message:error.message};}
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
    return '<article><h3>'+e(confirmation?'Orderbekräftelse · '+M.names[o.contractKind]:'Mottagningskvitto')+'</h3><p>'+e(doc.id)+' · '+date(doc.at)+' · Till '+e(doc.customer.email)+'</p><p>Hej '+e(doc.customer.name)+'!</p><p>'+e(c.landlord)+' har med stöd av fullmakt '+e(c.authority.id)+' '+(confirmation?'tecknat '+e(o.product)+' med '+e(o.supplier):'beställt '+e(c.parts.map(k=>M.names[k].toLowerCase()).join(' och ')))+' för '+e(c.address)+', lägenhet '+e(c.apartment)+'. Anmält startdatum är '+date(c.moveDate)+'.</p><p>Fullmakten är signerad '+date(c.authority.signedOn)+' och gäller till '+date(c.authority.validTo)+' för anläggning '+e(c.point)+'.</p><ul>'+doc.orders.map(x=>'<li>'+e(x.id)+' · '+e(M.names[x.contractKind])+' · '+e(x.product)+'</li>').join('')+'</ul>'+(confirmation?'<p>Planerad leveransstart '+date(o.startDate)+'. Tills vidare enligt testvillkoren. Prisversion '+e(snap.version)+' · '+e(snap.monthly)+' kr/mån och '+e(o.contractKind==='trade'?snap.markup:snap.transfer)+' öre/kWh inkl. moms. '+e(snap.energy)+'.</p><h4>Din ångerrätt</h4><p>Demobekräftelsen utgår från ett konsumentavtal på distans. Avtalet ingicks och fullständig ångerinformation togs emot '+date(o.agreementOn)+'. Du kan ångra avtalet utan att ange skäl till och med '+date(o.withdrawalUntil)+'. Meddela leverantören före fristens utgång, exempelvis på '+(o.contractKind==='trade'?'anger@elhandel.example':'anger@elnat.example')+' och ange order-ID. Du kan även använda Konsumentverkets ångerblankett. I testfallet har tidig start inte begärts.</p>':'<p>Beställningen har tagits emot för handläggning. Separata bekräftelser visar respektive avtals planerade start, ångerfrist och kontaktväg. I exemplet är ångerfristen 14 dagar från avtalets ingående, tidigast när föreskriven information har lämnats.</p>')+'<p class="muted">Fiktiv kundhandling · visas lokalt i portalens demo.</p></article>';
  }
  function picker(p,ctx){
    if(!ctx.registry.units.length)return '<p>Lägg till ett fiktivt bestånd i partnerrummet först.</p>';
    const us=ctx.registry.units.map(u=>[u.id,(ctx.registry.buildings.find(b=>b.id===u.building)?.address||'Okänd fastighet')+' · lgh '+u.number]);
    const start=M.plus(day(),28);
    return '<form data-mi-register><div class="ow-form-grid">'+field('Lägenhet','<select name="unit">'+opts(us,selectedUnit)+'</select>')+field('Fiktiv hyresgäst','<select name="tenant">'+opts(ctx.tenants.map(t=>[t.key,t.name+' · '+t.email]))+'</select>')+field('Anmält startdatum','<input required type="date" name="start" min="'+date(day())+'" value="'+start+'">')+field('Fiktivt anläggnings-ID','<input name="point" required pattern="[0-9]{18}" inputmode="numeric" maxlength="18">')+field('Elnätsägare','<input name="networkOwner" required maxlength="200" placeholder="Ange fiktiv nätägare">')+field('Elhandelsprodukt','<select name="product">'+opts(M.products.map(x=>[x,x]))+'</select>')+'</div><fieldset><legend>Beställning med testfullmakt</legend><label><input name="parts" type="checkbox" value="network" checked> Elnät</label> <label><input name="parts" type="checkbox" value="trade" checked> Elhandel</label></fieldset>'+field('Fullmaktsunderlag','<select name="variant">'+opts([['both','Signerad · elnät och elhandel'],['trade','Signerad · endast elhandel'],['expired','Utgången'],['revoked','Återkallad'],['missing','Signatur saknas']])+'</select>')+'<p data-mi-price></p><p data-mi-authority></p><label><input type="checkbox" name="checked" required> Jag har kontrollerat fullmakten för hyresgästen och anläggningen.</label><p><button class="btn btn-primary" type="submit">Registrera beställning</button></p><p role="alert" data-mi-error hidden></p></form>';
  }
  function formInfo(form,p,resetPoint){
    const ctx=context(p),v=form.elements,u=ctx.registry.units.find(u=>u.id===v.unit.value),b=ctx.registry.buildings.find(b=>b.id===u?.building);
    if(!b)return;
    const c=ctx.tenants.find(c=>c.key===v.tenant.value);
    const net=b.networkOwner?.name;
    if(resetPoint){
      const fixtureIds={a1:'101',a2:'103',b1:'102'},suffix=fixtureIds[u.id];
      v.point.value=suffix?'735999000000000'+suffix:'';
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
    }).join('')+'<h3>Kundhandlingar</h3><div class="hub-actions">'+r.documents.filter(d=>d.caseId===c.id&&d.at<=day()).map(d=>action('document',d.id,d.type==='receipt'?'Mottagningskvitto':'Bekräftelse · '+M.names[d.orders[0].contractKind])).join('')+'</div><p role="alert" data-mi-error hidden></p></details>';
  }
  function render(){
    const p=partner();if(!see(p))return '<div class="ow-page"><h1>Inflyttningsservice</h1><p>Inga tillgängliga partnerrum för inflyttningsservice.</p></div>';
    if(lastRoom!==p||scopedUser!==A.current().id){selectedUnit='';lastRoom=p;scopedUser=A.current().id;}
    const cases=stored(p).cases.filter(c=>c.createdAt<=day());
    return '<div class="ow-page"><header><span class="eyebrow">'+e(P.getPartner(p).name)+'</span><h1>Inflyttningsservice</h1><p>Affärsdatum '+date(day())+' · Fiktiva beställningar och kundhandlingar.</p></header>'+(internal()?field('Partnerrum','<select data-mi-room>'+opts(rooms().map(g=>[g.id,g.name]),p)+'</select>'):'')+(!internal()&&T.has(p,'property')?box('Ny inflyttning',picker(p,context(p))):'')+(internal()?'<p class="muted">Handlägg ordrarna nedan. Administratören kan flytta portalens gemensamma affärsdatum under Testdata &amp; affärsdatum.</p>':'')+box('Registrerade inflyttningar',cases.length?cases.slice().reverse().map(c=>card(p,c)).join(''):'<p>Inga avtalsbeställningar i detta partnerrum.</p>')+'</div>';
  }
  function openCase(id){const detail=Array.from(document.querySelectorAll('[data-mi-case]')).find(el=>el.dataset.miCase===id);if(detail){detail.open=true;detail.scrollIntoView?.({block:'nearest'});}}
  function bind(){
    const p=partner(),view=document.querySelector('#view');if(!see(p)||!view)return;
    const select=view.querySelector('[data-mi-room]');if(select)select.onchange=()=>{room=select.value;P.render()};
    const form=view.querySelector('[data-mi-register]');
    if(form){
      formInfo(form,p,true);
      form.onchange=ev=>{if(ev.target.name!=='checked')form.elements.checked.checked=false;formInfo(form,p,ev.target.name==='unit')};
      form.onsubmit=ev=>{
        ev.preventDefault();const fd=new FormData(form),res=commit({type:'register',unit:fd.get('unit'),tenant:fd.get('tenant'),start:fd.get('start'),point:fd.get('point'),networkOwner:fd.get('networkOwner'),parts:fd.getAll('parts'),product:fd.get('product'),variant:fd.get('variant'),checked:fd.has('checked')},p);
        if(!res.ok)return err(form,res.message);
        P.render();openCase(res.id);P.toast('Beställningen finns i portalen med kundkvitto.');
      };
    }
    view.querySelectorAll('[data-mi]').forEach(b=>b.onclick=()=>{
      if(!see(p))return;
      const step=b.dataset.mi,id=b.dataset.miId,cid=b.closest('[data-mi-case]')?.dataset.miCase;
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
  P.moveinContracts={commit,openUnit(id){const p=partner();if(!see(p))return;lastRoom=p;scopedUser=A.current().id;selectedUnit=id;P.go('movein-contracts');}};
  P.register('movein-contracts',{render,bind});
})();
