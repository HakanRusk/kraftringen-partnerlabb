(() => {
  'use strict';
  const P=window.Portal,A=P?.prototypeUsers;
  if(!A||P.demoMode)return;
  const route='digital-kundanskaffning',api='/api/'+route,e=P.e;
  const channels={seo:'SEO/AEO',ads:'Annonsering',affiliate:'Affiliateförsäljning',flow:'Digitala avtalsflöden'};
  const badges={nyhet:'Nyhet',exempel:'Branschexempel',oförändrat:'Ingen bekräftad förändring'};
  const issue=id=>id==='start'?'Startbild':'Vecka '+Number(id.slice(-2))+' · '+id.slice(0,4);
  const date=d=>new Intl.DateTimeFormat('sv-SE',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d));
  const symbols={
    search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 3h2"/>',
    link:'<path d="m9 15 6-6m-5-2 2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2"/>',
    all:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    seo:'<circle cx="10" cy="12" r="6.5"/><path d="m15 17 5 5M18 2v6m-3-3h6"/>',
    ads:'<path d="M3 9h5l12-5v15L8 14H3zM8 9v5m-3 0 2 6h4l-2-5"/>',
    affiliate:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',
    flow:'<path d="M6 3h8l5 5v13H5V3h1m8 0v5h5m-11 7 3 3 5-6"/>',
    down:'<path d="m6 9 6 6 6-6"/>'
  };
  const icon=key=>`<svg aria-hidden="true" class="acq-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[key]}</svg>`;
  function landscape(){
    const turbine=(x,y,n,angle)=>`<g transform="translate(${x} ${y}) scale(${n})">
      <path d="M-1.6 0 -4 131H4L1.6 0" fill="currentColor"/>
      <g transform="rotate(${angle})" fill="currentColor">${[0,120,240].map(a=>`<path transform="rotate(${a})" d="M-1 0Q-1 -8 -3 -20Q-2 -57 1 -76Q4 -55 3 -18L1 0Z"/>`).join('')}</g>
      <circle r="4.3" fill="currentColor"/></g>`;
    return `<svg class="acq-art" viewBox="0 0 360 260" aria-hidden="true">
      <circle cx="266" cy="138" r="116" fill="none" stroke="var(--kf-blue)" opacity=".55"/>
      <circle cx="266" cy="138" r="140" fill="none" stroke="var(--kf-blue)" opacity=".4"/>
      <circle cx="266" cy="138" r="91" fill="var(--kf-orange)"/>
      <path fill="var(--kf-pink)" d="M253 125q5-10 17-8 8-18 25-16 13 0 20 9 17-6 28 10 8-3 17 5Z"/>
      <path fill="var(--kf-blue)" d="M2 260Q82 181 174 179T360 127V260Z"/>
      <g style="color:var(--kf-blue-20)">${turbine(117,159,.47,8)}${turbine(301,116,.58,41)}</g>
      <path fill="var(--kf-cyan)" d="M84 260Q185 154 360 175V260Z"/>
      <g style="color:var(--kf-white)">${turbine(195,111,1.02,-20)}</g>
      <path fill="var(--kf-navy)" d="M0 260Q78 184 174 208T360 187V260Z"/>
      <path fill="var(--kf-blue)" d="M132 260Q281 238 360 203V260Z"/>
      <path d="M225 260Q303 242 360 222M279 260Q316 250 360 235" stroke="var(--kf-cyan)" fill="none"/>
      <path d="M100 78q6 -1 9 4 3-7 11-7m-39 24q6-1 10 4 3-6 9-7" fill="none" stroke="var(--kf-cyan-40)" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;
  }
  function source({title,url}){
    if(!/^https:\/\//i.test(url))return e(title);
    return `<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(title)}</a>`;
  }
  function channel(key,s){
    return `<section class="acq-story">
      <header><h3>${icon(key)}${channels[key]}</h3><span>${e(badges[s.status])}</span></header>
      <p>${e(s.observation)}</p>
      <p><strong>Exempel</strong> ${e(s.example)}</p>
      <p><strong>För Kraftringen</strong> ${e(s.implication)}</p>
      <footer><strong>${icon('link')} Källor</strong><ul>${s.sources.map(link=>'<li>'+source(link)+'</li>').join('')}</ul></footer>
    </section>`;
  }
  function article(r,latest,category,versions,revision){
    const history=versions.length>1,old=history&&revision!==versions[0].revision;
    const sections=Object.keys(channels).filter(k=>r[k]&&(!category||k===category));
    const actions=`<section class="acq-actions"><h2>Tre prioriterade åtgärder</h2>
      <ol>${r.actions.map(a=>`<li><strong>${e(a.owner)}</strong><p>${e(a.task)}</p><p><b>Mätetal</b> ${e(a.metric)}</p></li>`).join('')}</ol>
    </section>`;
    const stories=`<div class="acq-stories"><h2>${category?'Valt område':'Omvärldsbevakning'}</h2>
      ${sections.map(k=>channel(k,r[k])).join('') || '<p>Området saknas i den här versionen.</p>'}
      ${!r.flow&&!category?'<p>Den här utgåvan publicerades innan digitala avtalsflöden blev ett eget område.</p>':''}</div>`;
    return `<article aria-labelledby="acq-head">
      <header class="acq-lead">
        ${landscape()}
        <div class="acq-copy">
          <div class="acq-note"><span>${e(issue(r.id))}</span> ${old?'Äldre version':r.id===latest?'Senaste rapporten':'Tidigare rapport'}</div>
          <h2 tabindex="-1" id="acq-head">${e(r.headline)}</h2>
          <p>${e(r.summary)}</p>
          <div class="acq-dates">${icon('calendar')}<span>${date(r.start)} – ${date(r.end)}</span><span>Publicerad ${date(r.publishedOn)}</span></div>
        </div>
      </header>
      ${history?`<div class="acq-history"><label for="acq-version">Version</label><div class="acq-field"><select id="acq-version">${versions.map(v=>`<option value="${v.revision}" ${revision===v.revision?'selected':''}>v${v.revision} · ${date(v.date)} · ${e(v.reason)}</option>`).join('')}</select>${icon('down')}</div></div>`:''}
      ${category?stories+actions:actions+stories}
    </article>`;
  }
  function render(){
    return A.allowed(route)?`<div class="acq">
      <div class="acq-title"><div><span>Internt rapportarkiv</span><h1>Digital kundanskaffning</h1></div>
        <button type="button" class="acq-reset" data-latest hidden>Visa senaste</button></div>
      <div class="acq-archive" hidden>
        <div class="acq-controls">
          <div class="acq-field">${icon('search')}<input type="search" aria-label="Sök i rapportarkivet" maxlength="100" placeholder="Sök i rapporterna" autocomplete="off"></div>
          <div class="acq-field">${icon('calendar')}<select id="acq-issue" aria-label="Välj rapport i arkivet"></select>${icon('down')}</div>
        </div>
        <div class="acq-channels" role="group" aria-label="Filtrera efter område">
          ${Object.entries({'':'Alla områden',...channels}).map(([key,title])=>`<button type="button" data-channel="${key}" aria-pressed="${!key}">${icon(key||'all')}${title}</button>`).join('')}
        </div>
        <div data-results role="status" hidden></div>
      </div>
      <p data-message role="status">Hämtar rapporterna…</p>
      <div data-reading></div>
    </div>`:'';
  }
  function bind(){
    const root=document.querySelector('#view .acq');
    if(!root||!A.allowed(route))return;
    const person=A.current().id,get=s=>root.querySelector(s),select=get('#acq-issue'),latest=get('[data-latest]');
    const message=get('[data-message]'),reading=get('[data-reading]'),search=get('input'),archive=get('.acq-archive');
    const buttons=[...root.querySelectorAll('[data-channel]')],results=get('[data-results]');
    let current='',seq=0,category='',timer;
    const valid=call=>root.isConnected&&seq===call&&P.page===route&&A.allowed(route)&&A.current().id===person;
    function clear(){
      current='';reading.replaceChildren();select.replaceChildren();archive.hidden=latest.hidden=results.hidden=true;
      results.textContent='';
    }
    async function show(id='',focus=false,version='',keepWeek=false){
      clearTimeout(timer);
      const call=++seq,q=search.value.trim();
      if(!valid(call))return;
      message.hidden=false;message.textContent='Hämtar rapporten…';select.disabled=true;
      const params=new URLSearchParams();
      if(id)params.set('id',id);
      if(q)params.set('q',q);
      if(category)params.set('category',category);
      if(version)params.set('revision',version);
      try{
        const res=await fetch(api+(params.size?'?'+params:''),{cache:'no-store',credentials:'same-origin',redirect:'error'});
        if(!valid(call))return;
        if(res.status===401||res.status===403){
          clear();search.value='';
          message.textContent='Rapporterna kräver intern åtkomst till Kraftringens portal.';return;
        }
        if(keepWeek && res.status===404)return show();
        if(!res.ok)throw Error();
        const {report,items,latestId=items[0]?.id,versions=[],revision=1}=await res.json();
        if(!valid(call))return;
        if(!items.length&&!report){
          clear();
          if(q||category){
            archive.hidden=latest.hidden=false;
            select.innerHTML='<option value="">Inga träffar</option>';
            message.innerHTML='Inga rapporter matchar ditt urval. <button class="acq-reset" type="button">Rensa filter</button>';
            get('[data-message] button').onclick=reset;
          }else message.textContent='Ännu finns inga publicerade rapporter.';
          return;
        }
        if(!report||report.id!==(id||items[0].id)||version&&revision!==Number(version))throw Error();
        const html=article(report,latestId,category,versions,revision);
        select.innerHTML=items.map(x=>`<option value="${e(x.id)}">${e(issue(x.id))} · ${e(x.headline)}</option>`).join('');
        current=select.value=report.id;
        latest.hidden=!(q||category||current!==latestId||revision<(versions[0]?.revision||1));
        archive.hidden=false;
        results.hidden=!q&&!category;
        results.textContent=items.length+(items.length===1?' rapport':' rapporter')+' i urvalet';
        reading.innerHTML=html;message.hidden=true;message.textContent='';
        const history=get('#acq-version');
        if(history)history.onchange=()=>show(current,true,history.value);
        if(focus)get('#acq-head').focus({preventScroll:true});
      }catch{
        if(!valid(call))return;
        clear();
        message.innerHTML='Rapporten kunde inte hämtas. <button type="button" class="acq-reset">Försök igen</button>';
        get('[data-message] button').onclick=()=>show(id,true,version);
        latest.hidden=false;
      }finally{if(valid(call))select.disabled=!current;}
    }
    function filter(key,keepWeek=true){
      category=key;
      for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.channel===key));
      show(keepWeek?current:'',false,'',keepWeek&&Boolean(current));
    }
    function reset(){search.value='';filter('',false);}
    search.oninput=()=>{seq++;clearTimeout(timer);timer=setTimeout(()=>show(),220);};
    search.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();show();}};
    buttons.forEach(b=>b.onclick=()=>filter(b.dataset.channel));
    select.onchange=()=>show(select.value,true);
    latest.onclick=reset;
    show();
  }
  P.register(route,{render,bind});
})();
