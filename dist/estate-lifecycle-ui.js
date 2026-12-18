(() => {
  'use strict';
  const P=window.Portal,L=window.EstateLifecycle,E=P.estatePortfolio,B=P.moveinContracts,e=P.e;
  if(!B||P.demoMode)return;
  const day=()=>P.commerce.date(),room=p=>P.state.moveinContracts?.partners?.[p];
  const supply={connected:'Inkopplad',disconnected:'Frånkopplad',unknown:'Okänd'};
  const field=(title,input)=>'<label class="ow-field">'+e(title)+input+'</label>';
  const grid=html=>'<div class="ow-form-grid">'+html+'</div>';
  const input=(name,value='',type='text',extra='')=>'<input type="'+type+'" name="'+name+'" value="'+e(value)+'" '+extra+'>';
  const ref=()=>field('Beskedsreferens',input('ref','','text','required maxlength="100" placeholder="Fiktiv referens"'));
  const opts=rows=>rows.map(([k,v])=>'<option value="'+e(k)+'">'+e(v)+'</option>').join('');
  const submit=text=>'<p><button class="btn btn-secondary" type="submit">'+e(text)+'</button></p><p role="alert"></p>';
  const canEdit=()=>P.testServices.right('move')&&P.prototypeUsers.allowed('movein-contracts');
  const current=(u,p=P.partner)=>L.changes(room(p),u,day());
  const legText=(r,a,l)=>L.names[l.kind]+' · '+L.titles[l.op]+' · '+L.status(r,a,l,day());
  function summary(row,u){
    const a=current(u.id).find(x=>x.id===row.id);
    if(!a)return '';
    const states=a.legs.map(l=>L.latest(l,day()).status);
    if(states.every(x=>x==='pending'))return 'Beställt – inväntar avtalsbekräftelse';
    return a.legs.map(l=>legText(room(P.partner),a,l)).join(' / ');
  }
  function caseState(row,u){
    const a=current(u.id).find(x=>x.id===row.id);
    const states=a?.legs.map(l=>L.latest(l,day()).status)||[];
    return states.includes('missing')?'missing':states.includes('pending')?'waiting':'registered';
  }
  function connection(u,p=P.partner){
    const h=L.physical(P.state,p,u.id,day(),'estateSupply');
    return h?supply[h.status]+' · '+h.effectiveOn+' · '+h.ref:'Underlag saknas';
  }
  function payer(f,m,at){
    if(!f||!m?.payerRef||m.payerRef==='unknown'||m.quality!=='verified'||f.endsOn&&f.endsOn<at||m.startsOn>at)return '';
    return '<br>Betalare: '+e(m.payerRef===m.holderRef?m.holderName||m.payerRef:'Annan betalare · '+m.payerRef);
  }
  function orders(u){
    const p=P.partner,r=room(p),at=day();
    const list=current(u.id).slice().reverse().map(a=>'<article><h3>'+e(L.titles[a.type])+' · '+e(a.date)+'</h3>'+
      '<p>Registrerad '+e(a.createdOn)+' · Anläggning '+e(a.point)+'</p>'+a.legs.map(l=>{
        const h=L.latest(l,at);
        return '<p><strong>'+e(legText(r,a,l))+'</strong><br>Önskat '+(l.op==='viewing'?'startdatum ':'slutdatum ')+e(l.when)+
          (l.payerRequested?(h.status==='verified'&&h.payerRef===p?' · Bekräftad betalare ':' · Önskad betalare ')+e(a.owner):'')+(h.ref?' · Besked '+e(h.ref):'')+'</p>'+
          (canEdit()&&h.status==='rejected'&&!current(u.id).some(x=>x.retryOf===l.id)?'<form data-retry-leg="'+e(l.id)+'" data-op="'+l.op+'" data-point="'+e(a.point)+'" data-unit="'+e(u.id)+'">'+field('Nytt önskat datum · '+L.names[l.kind],input('date',l.when<at?at:l.when,'date','required min="'+at+'"'))+submit('Beställ avvisad del på nytt')+'</form>':'')+
          '<details><summary>Orderhistorik · '+e(L.names[l.kind])+'</summary><p>'+e(l.id)+(l.linkedOrderId?' · Inflyttningsorder '+e(l.linkedOrderId):'')+'</p><ul>'+
          l.history.filter(x=>x.day<=at).map(x=>'<li>'+e(x.day)+' · '+e(x.note||'Beställning mottagen')+(x.date?' · '+e(x.date):'')+'</li>').join('')+'</ul></details>';
      }).join('')+'</article>');
    const snap=L.snapshot(r,p,u.id,at);
    const count=L.kinds.filter(k=>snap.metadata[k].currentContractVerified&&snap.metadata[k].holderRole==='landlord'&&snap.metadata[k].payerRef===p).length;
    const viewing=count===2?'Visningsel aktiv för både elnät och elhandel.':count===1?'Partiell visningsel · endast '+(snap.metadata.network.payerRef===p&&snap.metadata.network.currentContractVerified?'elnät':'elhandel')+' gäller för ägaren.':'';
    const links=canEdit()?(r?.cases||[]).filter(c=>c.unit===u.id&&c.createdAt<=at).map(c=>
      '<p><button class="text-button" data-flow-case="'+e(c.id)+'">Inflyttning · '+e(c.authority.principalName)+' · '+e(c.moveDate)+'</button></p>'):[];
    const physical=['estateOccupancy','estateSupply'].flatMap(key=>(P.state[key]?.[p]?.[u.id]||[]).filter(x=>x.recordedAt?.slice(0,10)<=at&&x.effectiveOn<=at)
      .map(x=>'<li>'+e(x.effectiveOn)+' · '+e(({...supply,occupied:'Bebodd',vacant:'Ledig'})[x.status])+' · '+e(x.source)+' · '+e(x.ref||'äldre besked')+'</li>'));
    return '<section class="card hub-panel" data-flow><h2>Beställningar och besked</h2>'+(viewing?'<p><strong>'+e(viewing)+'</strong></p>':'')+[...links,...list].join('')+
      (!links.length&&!list.length?'<p>Inga nya avtalsärenden.</p>':'')+(physical.length?'<details><summary>Fysiska besked</summary><ul>'+physical.join('')+'</ul></details>':'')+
      (canEdit()?'<div class="hub-actions"><button class="btn btn-primary" data-flow-next="'+e(u.id)+'">Beställ inflyttningsavtal</button></div>'+
       '<details><summary>Bekräfta faktisk in- eller utflyttning</summary>'+physicalForm(u.id,false)+'</details>':'')+'</section>';
  }
  function extra(u){
    const p=P.partner;
    const dates=op=>'<fieldset data-flow-op="'+op+'"><legend>'+e(L.titles[op])+' · '+(op==='viewing'?'önskad start':'sista giltighetsdag')+'</legend>'+
      '<p>Tomma fält använder datumet ovan.</p>'+grid(L.kinds.map(k=>field(L.names[k],input(op+k,'','date','min="'+day()+'"'))).join(''))+'</fieldset>';
    return '<div data-flow-fields>'+field('Fiktivt anläggnings-ID',input('point',L.pointFor(room(p),u.id),'text','required inputmode="numeric" pattern="[0-9]{18}" maxlength="18"'))+
      dates('moveout')+dates('viewing')+dates('release')+'</div>';
  }
  function physicalForm(u,isSupply){
    return '<form data-physical="'+(isSupply?'supply':'occupancy')+'" data-unit="'+e(u)+'">'+grid(
      field(isSupply?'Fysiskt nätbesked':'Uthyrningsstatus','<select name="status">'+opts(Object.entries(isSupply?supply:{vacant:'Ledig',occupied:'Bebodd',unknown:'Okänd'}))+'</select>')+
      field('Faktiskt datum',input('effectiveOn',day(),'date','required max="'+day()+'"'))+ref())+submit(isSupply?'Spara nätbesked':'Spara förvaltarbesked')+'</form>';
  }
  function register(u,form){
    const f=new FormData(form),type=f.get('type');
    const cmd={type,unit:u.id,date:f.get('date'),point:f.get('point'),includeViewing:f.has('viewing')};
    for(const op of Object.keys(L.titles))cmd[op]=Object.fromEntries(L.kinds.map(k=>[k,f.get(op+k)]));
    const result=B.lifecycle(cmd);
    if(!result.ok)return result.message;
    P.render();P.toast('Beställningen har registrerats. Invänta separata besked.');
  }
  function desk(p,registry){
    const r=room(p);
    const units=registry.units.map(u=>{
      const rows=current(u.id,p).flatMap(a=>a.legs.map(l=>{
        const h=L.latest(l,day()),pending=['pending','missing'].includes(h.status),start=l.op==='viewing';
        return '<section><h4>'+e(legText(r,a,l))+'</h4><p>Önskat datum '+e(l.when)+' · '+e(a.point)+(l.op==='viewing'?' · '+e(a.owner):'')+(h.status==='missing'?' · '+e(h.note):'')+(h.ref?' · '+e(h.ref):'')+'</p>'+
          (pending?'<form data-answer="'+e(l.id)+'" data-unit="'+e(u.id)+'">'+grid(
            field('Systembesked','<select name="status">'+opts([['verified','Bekräftat'],['missing','Ofullständigt'],['rejected','Avvisat']])+'</select>')+
            field(start?'Bekräftad start':'Sista giltighetsdag',input('date',l.when,'date'))+
            field('Fiktiv beskedsreferens',input('ref','TEST-'+l.id.slice(-10),'text','maxlength="100"')))+
            (start?'<label><input type="checkbox" name="payer" value="'+e(p)+'"> Beskedet anger '+e(a.owner)+' som betalare</label>':'')+
            submit('Registrera testbesked')+'</form>':'')+'</section>';
      }));
      return '<details data-desk-unit="'+e(u.id)+'"><summary>'+e(registry.buildings.find(b=>b.id===u.building)?.address)+' · '+e(u.number)+' · '+rows.length+' orderrader</summary>'+
        rows.join('')+'<h4>Fysisk inkoppling · '+e(connection(u,p))+'</h4>'+physicalForm(u.id,true)+'</details>';
    });
    return '<section class="card hub-panel" data-flow><h2>Utflyttning och visningsel</h2><p>Simulera separata avtalsbesked och nätbesked. Inga utskick eller nätåtgärder görs.</p>'+units.join('')+'</section>';
  }
  function bindDesk(p){
    for(const f of document.querySelectorAll('[data-physical],[data-answer]'))f.onsubmit=ev=>{
      ev.preventDefault();
      const cmd={...Object.fromEntries(new FormData(f)),type:f.dataset.physical||'answer',unit:f.dataset.unit,id:f.dataset.answer};
      const result=B.lifecycle(cmd,p);
      if(!result.ok){f.querySelector('[role=alert]').textContent=result.message;return}
      P.render();
      const unit=Array.from(document.querySelectorAll('[data-desk-unit]')).find(n=>n.dataset.deskUnit===cmd.unit);
      if(unit){unit.open=true;unit.querySelector('summary').focus()}
      P.toast(result.answer?.note||'Fysiskt besked sparat.');
    };
  }
  function bind(form){
    bindDesk(P.partner);
    for(const f of document.querySelectorAll('[data-retry-leg]'))f.onsubmit=ev=>{
      ev.preventDefault();
      const {op,unit,point,retryLeg}=f.dataset;
      const result=B.lifecycle({type:op,unit,point,retry:retryLeg,date:f.elements.date.value});
      if(!result.ok){f.querySelector('[role=alert]').textContent=result.message;return}
      P.render();P.toast('Ny beställning registrerad för den avvisade delen.');
    };
    const next=document.querySelector('[data-flow-next]');
    if(next)next.onclick=()=>B.openUnit(next.dataset.flowNext);
    for(const el of document.querySelectorAll('[data-flow-case]'))el.onclick=()=>B.openCase(el.dataset.flowCase);
    const update=()=>{
      const v=form.elements,type=v.type.value;
      const view=type==='viewing'||type==='moveout'&&v.viewing.checked;
      form.querySelector('[data-viewing-info]').hidden=!view;
      form.querySelector('[data-flow-fields]').hidden=v.point.disabled=type==='movein';
      for(const field of form.querySelectorAll('[data-flow-op]')){
        field.disabled=field.hidden=!(field.dataset.flowOp===type||field.dataset.flowOp==='viewing'&&view);
      }
    };
    form.addEventListener('change',update);form.elements.viewing.onchange=update;update();
    return update;
  }
  P.estateFlow={summary,caseState,connection,payer,orders,extra,register,desk,bindDesk,bind};
})();
