(() => {
 'use strict';
 const P=window.Portal,A=P.prototypeUsers,E=P.testServices;
 if(P.demoMode||!A)return;
 const services={sales:'Försäljning',property:'Fastigheter & inflyttning',employee:'Personalavtal'};
 const kinds={none:'Ingen ersättning',commission:'Provision',other:'Annan ersättning'};
 const monthOK=m=>/^20\d{2}-(0[1-9]|1[0-2])$/.test(m)||m==='9999-12';
 const now=()=>P.commerce.date().slice(0,7);
 const primary=id=>P.getPartner(id)?.type==='property'?'property':P.getPartner(id)?.type==='employee'?'employee':'sales';
 // Named, existing fictional arrangements only. A partner type never grants compensation.
 const legacy={vast:{sales:'commission'},syd:{sales:'commission'},estate1:{property:'other'}};
 function defaults(id,service){
  const models=primary(id)===service?P.commerce.data().models[id]||[]:[];
  const first=models.map(v=>v.from.slice(0,7)).sort()[0];
  const rows=[];
  if(!legacy[id]?.[service])return [];
  if(legacy[id]?.[service])rows.push({kind:legacy[id][service],model:'legacy-'+service,from:'2026-01',to:first?prior(first):'9999-12'});
  for(const v of models)rows.push({kind:v.kind==='maturity'?'commission':'other',model:'shared',from:v.from.slice(0,7),to:v.to.slice(0,7)});
  return rows.filter(r=>r.from<=r.to);
 }
 function records(id,service){const value=P.state.partnerCompensation?.[id]?.[service];return value===undefined?defaults(id,service):Array.isArray(value)?value:[];}
 const prior=m=>{const [y,n]=m.split('-').map(Number);return n===1?(y-1)+'-12':y+'-'+String(n-1).padStart(2,'0');};
 function models(id,service){return [...(legacy[id]?.[service]?[['legacy-'+service,'Befintlig exempelmodell']]:[]),...(primary(id)===service&&P.commerce.data().models[id]?.length?[['shared','Fastställda modellversioner']]:[])];}
 function can(id,service,month,model){
  if(A.internal()&&P.role==='internal')return true;
  if(A.current()?.partner!==id||!E.right('results')||!E.has(id,service))return false;
  return records(id,service).some(r=>['commission','other'].includes(r.kind)&&models(id,service).some(([key])=>key===r.model)&&(!model||r.model===model)&&r.from<=now()&&(month?r.from<=month&&month<=r.to:true)&&(r.model!=='shared'||(P.commerce.data().models[id]||[]).some(v=>{const from=v.from.slice(0,7),to=v.to.slice(0,7);return month?from<=month&&month<=to:from<=now()&&from<=r.to&&to>=r.from;})));
 }
 const any=(id=P.partner)=>Object.keys(services).some(s=>can(id,s));
 const sharedService=id=>primary(id);
 const shared=(id,month)=>can(id,sharedService(id),month,'shared');
 const filter=(id,service,months,model)=>months.filter(m=>can(id,service,m,model));
 function save(id,service,input){
  if(!A.admin()||P.role!=='internal')return {ok:false,error:'Endast Kraftringens administratör får ändra villkoren.'};
  if(!P.getPartner(id)||!E.has(id,service)||!Object.hasOwn(kinds,input.kind)||!monthOK(input.from)||!monthOK(input.to||'9999-12')||input.from>(input.to||'9999-12'))return {ok:false,error:'Välj tjänst, ersättningsform och giltig månadsperiod.'};
  if(input.kind!=='none'&&!models(id,service).some(([key])=>key===input.model))return {ok:false,error:'Välj partnerns fastställda modell. Skapa och fastställ modellen först om den saknas.'};
  const row={kind:input.kind,model:input.kind==='none'?'':input.model,from:input.from,to:input.to||'9999-12'};
  const rows=records(id,service),next=[];
  for(const old of rows){
   if(old.to<row.from||old.from>row.to){next.push({...old});continue;}
   if(old.from<row.from)next.push({...old,to:prior(row.from)});
   if(old.to>row.to){const [y,m]=row.to.split('-').map(Number);next.push({...old,from:m===12?(y+1)+'-01':y+'-'+String(m+1).padStart(2,'0')});}
  }
  next.push(row);next.sort((a,b)=>a.from.localeCompare(b.from));
  const before=P.state.partnerCompensation;
  P.state.partnerCompensation={...before,[id]:{...before?.[id],[service]:next}};
  if(!P.save()){if(before===undefined)delete P.state.partnerCompensation;else P.state.partnerCompensation=before;return {ok:false,error:'Kunde inte spara. Tidigare villkor finns kvar.'};}
  return {ok:true};
 }
 function editor(id){
  if(!A.admin()||P.role!=='internal')return;
  const available=E.get(id);
  P.openDialog('Ersättningsvillkor · '+P.getPartner(id).name,`<form id="compensation-form" class="ow-form"><p>Gäller endast den här partnern. Användarens åtkomst till ekonomiska uppgifter hanteras separat. Nya villkor bevarar tidigare perioder.</p><div class="ow-grid"><label class="ow-field">Tjänst<select name="service">${available.map(s=>`<option value="${s}">${services[s]}</option>`).join('')}</select></label><label class="ow-field">Ersättningsform<select name="kind">${Object.entries(kinds).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label><label class="ow-field">Från månad<input name="from" type="month" required value="${now()}"></label><label class="ow-field">Till månad (valfri)<input name="to" type="month"></label><label class="ow-field" id="comp-model-label">Avtalad modell<select name="model"></select></label></div><p>Modellens beräkningsvillkor ändras inte här. Perioder anges per hel månad. Att välja ingen ersättning tar bort ersättningsvyer för perioden; redan berättigade perioder finns kvar som historik.</p><div id="comp-history"></div><p role="alert" id="comp-error"></p><button class="btn btn-primary" type="submit" ${available.length?'':'disabled'}>Spara villkor</button></form>`,()=>{
   const f=document.querySelector('#compensation-form');
   const refresh=()=>{const s=f.elements.service.value,ms=models(id,s);f.elements.model.innerHTML=ms.map(([k,v])=>`<option value="${P.e(k)}">${P.e(v)}</option>`).join('');document.querySelector('#comp-model-label').hidden=f.elements.kind.value==='none';document.querySelector('#comp-history').innerHTML='<h3>Giltighetsperioder</h3>'+records(id,s).map(r=>`<p>${P.e(r.from)} – ${r.to==='9999-12'?'tills vidare':P.e(r.to)} · ${kinds[r.kind]}${r.model?' · '+P.e(ms.find(([k])=>k===r.model)?.[1]||r.model):''}</p>`).join('');};
   f.elements.service.onchange=refresh;f.elements.kind.onchange=refresh;refresh();
   f.onsubmit=ev=>{ev.preventDefault();const result=save(id,f.elements.service.value,Object.fromEntries(new FormData(f)));if(!result.ok){document.querySelector('#comp-error').textContent=result.error;return;}P.closeDialog();P.render();P.toast('Ersättningsvillkoren är sparade.');};
  });
 }
 function resultPage(){
  const rows=P.orderWorkspace.orders(),estate=E.granted('property'),sales=E.granted('sales');
  const cases=estate?P.moveinService.rows(P.partner):[];
  const metric=(label,value)=>`<div><dt>${label}</dt><dd>${value}</dd></div>`;
  return `<div class="hub-page"><header><span class="eyebrow">${P.e(P.getPartner().name)}</span><h1>Resultat</h1><p>Aktuellt läge till och med ${P.e(P.commerce.date())}. Varje tjänst följs separat.</p></header>${sales?`<section class="card test-panel"><h2>Försäljning</h2><dl class="hub-metrics">${metric('Ordrar',rows.length)}${metric('Bindande och aktiva',rows.filter(r=>['confirmed','active'].includes(r.status)).length)}${metric('Aktiva avtal',rows.filter(r=>r.status==='active').length)}</dl><button class="btn btn-secondary" data-go="order-list">Visa orderflödet</button></section>`:''}${estate?`<section class="card test-panel"><h2>Fastigheter & inflyttning</h2><dl class="hub-metrics">${metric('Registrerade serviceärenden',cases.length)}${metric('Behöver kompletteras',cases.filter(r=>r.handoverStatus==='needs_info').length)}${metric('Återkoppling klar',cases.filter(r=>r.handoverStatus==='confirmed').length)}</dl><p>Serviceärenden visar arbetets status och skapar inte automatiskt elhandelsavtal.</p><button class="btn btn-secondary" data-go="${A.allowed('estate-cases')?'estate-cases':'property-registrations'}">Visa ärenden</button></section>`:''}${!sales&&!estate?'<section class="card test-panel"><p>Resultatunderlag saknas ännu.</p></section>':''}</div>`;
 }
 const tabLinks=()=>[['partner-results-overview','Resultat'],...(shared(P.partner)?[['shared-commission','Ersättningar']]:[]),...(can(P.partner,'sales',undefined,'legacy-sales')?[['legacy-order-commission','Ersättningar · försäljning']]:[]),...(can(P.partner,'property',undefined,'legacy-property')?[['property-results','Ersättningar · fastigheter']]:[])];
 P.partnerCompensation={records,can,any,shared,sharedService,filter,save,editor,models,tabLinks};
 P.register('partner-results-overview',{render:resultPage});
})();
