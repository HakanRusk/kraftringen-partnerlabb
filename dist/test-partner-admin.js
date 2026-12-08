(() => {
 'use strict';
 const P=window.Portal,A=P.prototypeUsers,e=P.e,E=P.testServices;
 if(P.demoMode)return;
 const labels={sales:'Försäljning',property:'Fastigheter & inflyttning',employee:'Personalavtal'};
 const filters=new Map();
 function toolbar(table,key,searchLabel,status=false){
  const bar=document.createElement('div');bar.className='test-admin-tools';
  bar.innerHTML=`<label class="ow-field">${e(searchLabel)}<input type="search" autocomplete="off"></label>${status?'<label class="ow-field">Status<select><option value="">Alla</option><option>Aktiv</option><option>Inaktiv</option></select></label>':''}<small aria-live="polite"></small>`;
  (table.closest('.table-wrap')||table).before(bar);
  const q=bar.querySelector('input'),s=bar.querySelector('select'),count=bar.querySelector('small'),prior=filters.get(key)||{};
  q.value=prior.q||'';if(s)s.value=prior.s||'';
  const filter=()=>{
   const words=q.value.trim().toLocaleLowerCase('sv-SE'), status=s?.value||'';filters.set(key,{q:q.value,s:status});
   let n=0;
   for(const row of table.tBodies[0]?.rows||[]){
    if(row.cells.length<=1)continue;
    const search=Array.from(row.cells).slice(0,-1).map(c=>c.textContent.toLocaleLowerCase('sv-SE')).join(' ');
    const current=Array.from(row.cells).find(c=>['Aktiv','Inaktiv'].includes(c.textContent.trim()))?.textContent.trim();
    row.hidden=!(search.includes(words)&&(!status||status===current));
    if(!row.hidden)n++;
   }
   count.textContent=n+' visas';
  };
  q.oninput=filter;if(s)s.onchange=filter;filter();
 }
 function action(label,fn,primary=false){
  const b=document.createElement('button');b.type='button';b.className='btn '+(primary?'btn-primary':'btn-secondary');b.textContent=label;b.onclick=fn;return b;
 }
 function form(available,selected,save){
  const card=document.createElement('section');card.className='card is-panel test-entitlements';
  const edit=A.admin()&&P.role==='internal';
  card.innerHTML=`<form><div class="is-section-head"><h2>Tjänsteåtkomst</h2>${edit?'<button class="btn btn-primary" type="submit">Spara tjänster</button>':''}</div><div class="test-actions">${available.map(key=>`<label class="test-choice"><input type="checkbox" name="service" value="${key}" ${selected.includes(key)?'checked':''} ${edit?'':'disabled'}>${e(E.areaLabels[key]||labels[key])}</label>`).join('')||'<span>Inga tjänster tilldelade.</span>'}</div><p role="alert" hidden></p></form>`;
  card.firstElementChild.onsubmit=ev=>{
   ev.preventDefault();if(!A.admin()||P.role!=='internal')return;
   const result=save(new FormData(ev.target).getAll('service')),error=card.querySelector('[role="alert"]');
   if(!result.ok){error.hidden=false;error.textContent=result.error;return;}
   if(card.isConnected && card.closest('dialog'))P.closeDialog();
   P.render();P.toast('Tjänster sparade i portalen.');
  };
  return card;
 }
 function profile(view){
  const id=P.getPartner(P.selectedPartnerId)?.id||P.partnerRegistry[0]?.id;
  if(!id)return;
  const heading=view.querySelector('.page-head'),nav=view.querySelector('.is-tabs');
  if(heading){
   const wrap=document.createElement('div');wrap.className='test-actions';
   if(A.admin())wrap.append(action('Ersättningsvillkor',()=>P.partnerCompensation.editor(id)));
   if(A.admin()&&P.partnerSetup?.canEdit(id))wrap.append(action('Redigera partner',()=>{if(A.admin()&&P.role==='internal')P.partnerSetup.open(id);}));
   wrap.append(action('Förhandsvisa',()=>{if(A.internal()&&P.role==='internal'&&A.scope(id))P.partnerHub.openPreview(id);},true));
   heading.append(wrap);
  }
  const tab=nav?.querySelector('[aria-current="page"]')?.dataset.isTab;
  if(tab==='services' && A.admin())heading?.insertAdjacentHTML('beforeend','<a class="btn btn-secondary" href="ovning/tjansteportal.html" target="_blank" rel="noopener">Övningsportal och funktionskarta</a>');
  if(tab==='users'){
   const table=view.querySelector('.is-panel table');if(table)toolbar(table,'partner/'+id,'Sök användare',true);
  }
  if(tab!=='services'||!nav)return;
  const choices=P.getPartner(id)?.type==='employee'?['employee']:['sales','property'];
  nav.after(form(choices,E.get(id),services=>E.set(id,services)));
  if(heading)view.querySelector('[data-is-preview-services]')?.setAttribute('hidden','');
  const old=view.querySelector('[data-estate-toggle]')?.closest('p');if(old)old.hidden=true;
 }
 function userActions(view){
  if(!A.admin())return;
  for(const node of view.querySelectorAll('[data-pu-edit]')){
   const id=node.dataset.puEdit,user=A.users().find(u=>u.id===id);if(!user?.partner)continue;
   node.after(action('Tjänster',()=>{
    if(!A.admin()||P.role!=='internal')return;
    P.openDialog(user.name,'<div id="test-user-grants"></div>',()=>{
     document.querySelector('#test-user-grants')?.append(form(E.userLimits(user),E.rights(user),keys=>E.setRights(id,keys)));
    });
   }));
  }
 }
 const original=P.render;
 P.render=function(){
  original();const view=document.querySelector('#view');if(!view||!A.current())return;
  if(P.page==='user-admin'&&A.allowed('user-admin')){
   const table=view.querySelector('.ow-page table');if(table)toolbar(table,'users/'+A.current().id,'Sök namn, e-post eller partner',true);
   const p=view.querySelector('.ow-page > p');if(p)p.textContent='Demokonton · endast fiktiva uppgifter';
   const heading=view.querySelector('h1');if(heading)heading.textContent='Användare';
   const add=view.querySelector('[data-pu-partner]');
   if(add){add.removeAttribute('data-pu-partner');if(!A.admin())add.hidden=true;else{add.type='button';add.textContent='Partners';add.onclick=()=>P.go('partners');}}
   userActions(view);return;
  }
  if(!A.internal()||P.role!=='internal'||!['partners','partner-detail'].includes(P.page))return;
  const desc=view.querySelector('.page-head p');if(desc)desc.hidden=true;
  if(P.page==='partner-detail'){profile(view);userActions(view);return;}
  const table=view.querySelector('.is-panel table');if(table)toolbar(table,'partners','Sök partner');
  const heading=view.querySelector('.page-head');if(heading&&A.admin())heading.append(action('Användare',()=>P.go('user-admin')));
 };
})();
