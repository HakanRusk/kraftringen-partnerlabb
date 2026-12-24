(() => {
  'use strict';
  const P=window.Portal,A=P?.prototypeUsers;
  if(!A||P.demoMode)return;
  const route='digital-kundanskaffning',api='/api/'+route,e=P.e;
  const date=d=>new Intl.DateTimeFormat('sv-SE',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d));
  const channels=[['seo','SEO och AI-svar (AEO)'],['ads','Annonsering'],['affiliate','Affiliateförsäljning']];
  const badges={nyhet:'Nyhet',exempel:'Branschexempel',oförändrat:'Ingen bekräftad förändring'};
  const issue=id=>id==='start'?'Startbild':'Vecka '+Number(id.slice(-2))+' · '+id.slice(0,4);
  function source({title,url}){
    if(!/^https:\/\//i.test(url))return e(title);
    return `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(title)}</a>`;
  }
  function channel(key,title,s){
    return `<section class="acq-story">
      <header><h3>${e(title)}</h3><span>${e(badges[s.status])}</span></header>
      <p>${e(s.observation)}</p>
      <p><strong>Exempel</strong> ${e(s.example)}</p>
      <p><strong>För Kraftringen</strong> ${e(s.implication)}</p>
      <footer><strong>Källor</strong><ul>${s.sources.map(link=>'<li>'+source(link)+'</li>').join('')}</ul></footer>
    </section>`;
  }
  function article(r,latest){
    return `<article aria-labelledby="acq-head">
      <header class="acq-lead">
        <div><span>${e(issue(r.id))}</span> ${r.id===latest?'Senaste rapporten':'Tidigare rapport'}</div>
        <h2 tabindex="-1" id="acq-head">${e(r.headline)}</h2>
        <p>${e(r.summary)}</p>
        <small>Bevakad period ${date(r.start)} – ${date(r.end)} · Publicerad ${date(r.publishedOn)}</small>
      </header>
      <section class="acq-actions"><h2>Tre prioriterade åtgärder</h2>
        <ol>${r.actions.map(a=>`<li><strong>${e(a.owner)}</strong><p>${e(a.task)}</p><p><b>Följ upp</b> ${e(a.metric)}</p></li>`).join('')}</ol>
      </section>
      <h2>Omvärldsbevakning</h2>
      ${channels.map(([key,title])=>channel(key,title,r[key])).join('')}
    </article>`;
  }
  function render(){
    return A.allowed(route)?`<div class="acq">
      <div class="page-head"><div><span class="eyebrow">Kraftringen · Internt</span>
      <h1>Digital kundanskaffning</h1><p>Omvärldsrapport varje måndag om hur fler kan teckna elavtal på kraftringen.se.</p></div></div>
      <div class="acq-archive" hidden><label for="acq-issue">Rapportarkiv</label>
        <div><select id="acq-issue"></select></div>
        <button type="button" class="btn btn-secondary" data-latest>Visa senaste</button>
      </div>
      <p data-message role="status">Hämtar rapporterna…</p>
      <div data-reading></div>
    </div>`:'';
  }
  function bind(){
    const root=document.querySelector('#view .acq');
    if(!root||!A.allowed(route))return;
    const person=A.current().id,select=root.querySelector('select'),latest=root.querySelector('[data-latest]');
    const message=root.querySelector('[data-message]'),reading=root.querySelector('[data-reading]');
    let current='',seq=0;
    async function show(id='',focus=false){
      const call=++seq;
      const valid=()=>root.isConnected&&seq===call&&P.page===route&&A.allowed(route)&&A.current().id===person;
      if(!valid())return;
      message.hidden=false;message.textContent='Hämtar rapporten…';
      select.disabled=latest.disabled=true;
      try{
        const res=await fetch(api+(id?'?id='+encodeURIComponent(id):''),{cache:'no-store',credentials:'same-origin',redirect:'error'});
        if(!valid())return;
        if(res.status===403){
          root.querySelector('.acq-archive').hidden=true;
          select.replaceChildren();reading.replaceChildren();
          message.textContent='Rapporterna kräver intern åtkomst till Kraftringens portal.';return;
        }
        if(!res.ok)throw Error();
        const {report,items}=await res.json();
        if(!valid())return;
        if(!items.length&&!report){message.textContent='Ännu finns inga publicerade rapporter.';return;}
        if(!report||report.id!==(id||items[0].id))throw Error();
        const html=article(report,items[0].id);
        select.innerHTML=items.map(x=>`<option value="${e(x.id)}">${e(issue(x.id))} · ${e(x.headline)}</option>`).join('');
        current=select.value=report.id;
        latest.hidden=current===items[0].id;
        root.querySelector('.acq-archive').hidden=false;
        reading.innerHTML=html;message.hidden=true;
        if(focus)root.querySelector('#acq-head').focus({preventScroll:true});
      }catch{
        if(!valid())return;
        select.value=current;
        message.innerHTML='Rapporten kunde inte hämtas. '+(current?'Den öppna rapporten ligger kvar. ':'')+
          '<button type="button" class="text-button">Försök igen</button>';
        message.querySelector('button').onclick=()=>show(id,true);
      }finally{if(valid())select.disabled=latest.disabled=false;}
    }
    select.onchange=()=>show(select.value,true);
    latest.onclick=()=>show('',true);
    show();
  }
  P.register(route,{render,bind});
})();
