(() => {
  'use strict';
  const P=window.Portal;
  const url='/api/market-report.json';
  const number=new Intl.NumberFormat('sv-SE',{maximumFractionDigits:4});
  const price=new Intl.NumberFormat('sv-SE',{minimumFractionDigits:1,maximumFractionDigits:4});
  const date=new Intl.DateTimeFormat('sv-SE',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const delta=n=>(n>0?'+':'')+number.format(n)+' %';
  const el=(tag,cls,label)=>{
    const node=document.createElement(tag);
    if (cls) node.className=cls;
    if (label!=null) node.textContent=label;
    return node;
  };
  function audience() {
    const u=P.prototypeUsers?.current();
    if (P.page!=='overview' || !u || !['admin','internal','manager','seller'].includes(u.role)) return '';
    return [u.id,u.role,P.role,P.partner].join('/');
  }
  function parse(data,full) {
    const {meta,report:r}=data;
    if (!meta || !/^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])-r[1-9]\d*$/.test(meta.id) ||
        typeof meta.edition!=='string' || !meta.edition || typeof meta.stale!=='boolean' ||
        typeof meta.fallback!=='boolean' || r.schemaVersion!==1 || !Number.isSafeInteger(r.revision) ||
        !/^\d{4}-\d\d-\d\d$/.test(r.period.start) || !/^\d{4}-\d\d-\d\d$/.test(r.publishedOn) ||
        !Number.isFinite(Date.parse(r.publishedOn))) throw Error();
    const areas=new Set(full?['SE1','SE2','SE3','SE4']:['SE4']);
    for (const p of r.prices) {
      if (!areas.delete(p.area) || !Number.isFinite(p.orePerKWh) || !Number.isFinite(p.changePct)) throw Error();
    }
    if (areas.size) throw Error();
    if (full) {
      if (![r.headline,r.intro,r.notes].every(t=>typeof t==='string' && t.trim()) ||
          !r.sources.length || !r.sections.length) throw Error();
      const sources=new Map(r.sources.map(s=>[s.id,s]));
      if (!sources.has(r.priceSourceId) || r.sources.some(s=>!s.label || new URL(s.url).protocol!=='https:') ||
          r.sections.some(s=>!s.text || !s.title || !Object.hasOwn(data.kinds,s.kind) ||
            !s.sourceIds.every(id=>sources.has(id)))) throw Error();
    }
    return data;
  }
  async function get(suffix,signal) {
    const abort=new AbortController();
    const cancel=()=>abort.abort();
    signal.addEventListener('abort',cancel,{once:true});
    const timeout=setTimeout(cancel,10000);
    try {
      const res=await fetch(url+suffix,{cache:'no-store',credentials:'same-origin',signal:abort.signal});
      if (!res.ok) throw Error(String(res.status));
      return await res.json();
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener('abort',cancel);
    }
  }
  const warning=meta=>meta.historical?'Arkiverad utgåva · '+meta.id:[
    meta.fallback?'Senaste underlaget kunde inte läsas. Visar senast godkända rapport.':'',
    meta.stale?'Uppdatering saknas för veckan som börjar '+date.format(new Date(meta.expectedStart))+'.':''
  ].filter(Boolean).join(' ');
  let dispose;
  P.mountMarketReport=view=>{
    dispose?.();
    const who=audience();
    if (!who) return;
    const internal=P.role==='internal' && P.prototypeUsers.internal() && !P.prototypeUsers.isPreview?.();
    const box=el('div','market-brief'), button=el('button','market-open');
    const status=el('div','market-status');
    status.setAttribute('role','status');
    button.type='button';
    button.setAttribute('aria-haspopup','dialog');
    button.append(el('strong','','Elmarknaden'),el('span','market-cta','Hämtar …'));
    box.append(button,status);
    view.prepend(box);
    const lifetime=new AbortController();
    const active=()=>box.isConnected && !lifetime.signal.aborted && who===audience();
    let issue, cached, busy=false, reader, tick;
    const cleanup=new MutationObserver(()=>{if (!active()) stop();});
    cleanup.observe(view,{childList:true});
    function stop() {
      cleanup.disconnect();
      lifetime.abort();
      clearTimeout(tick);
      document.removeEventListener('visibilitychange',wake);
      window.removeEventListener('online',wake);
      box.remove();
    }
    dispose=stop;
    function draw(data,err='') {
      const title=el('span','market-edition');
      title.append(el('strong','','Elmarknaden'));
      button.replaceChildren(title);
      if (data) {
        const {report,meta}=data;
        const se4=report.prices.find(p=>p.area==='SE4');
        title.append(el('span','',meta.edition),el('span','market-published','Publicerad '+date.format(new Date(report.publishedOn))));
        const quote=el('span','market-quote');
        quote.append(el('strong','','SE4  '+price.format(se4.orePerKWh)+' öre/kWh'),
          el('span','market-change',delta(se4.changePct)),el('span','market-unit','Spotpris exkl. moms · mot föregående vecka'));
        button.append(quote);
      }
      button.append(el('span','market-cta',!data || (err && !cached)?'Försök igen':'Läs rapporten'));
      status.textContent=[err,data && warning(data.meta)].filter(Boolean).join(' ');
    }
    async function refresh(open=false) {
      if (!active() || busy || reader?.open) return;
      busy=true;
      button.setAttribute('aria-busy','true');
      if (open) button.querySelector('.market-cta').textContent='Hämtar …';
      try {
        const next=parse(await get(open?'':'?view=summary',lifetime.signal),open);
        if (!active()) return;
        const r=next.report,old=issue?.report;
        if (old && (old.period.start>r.period.start || (old.period.start===r.period.start &&
            old.revision>r.revision))) throw Error();
        if (next.meta.id!==issue?.meta.id) cached=null;
        if (cached && !open) {
          const previous=cached.report.prices.find(p=>p.area==='SE4');
          const current=r.prices[0];
          if (current.orePerKWh!==previous.orePerKWh || current.changePct!==previous.changePct ||
              cached.report.publishedOn!==r.publishedOn) cached=null;
          else cached.meta=next.meta;
        }
        issue=next;
        if (open) cached=next;
        draw(issue);
        if (open) show(next);
      } catch (e) {
        if (!active()) return;
        const error=issue?'Uppdateringen misslyckades. Visar senast hämtade uppgifter.':
          e.message==='404'?'Ingen rapport har publicerats ännu.':'Rapporten kan inte hämtas just nu.';
        draw(issue,error);
        if (open && cached && !reader?.open) show(cached,error);
      } finally {
        busy=false;
        button.removeAttribute('aria-busy');
        if (active()) schedule();
      }
    }
    function schedule() {
      clearTimeout(tick);
      tick=setTimeout(wake,15*60*1000);
    }
    function wake() {
      if (!active()) return stop();
      if (document.visibilityState==='hidden' || reader?.open || busy) return schedule();
      refresh();
    }
    function show(data,error='') {
      const {meta,report:r,kinds}=data;
      const dialog=el('dialog','market-reader');
      reader=dialog;
      dialog.setAttribute('aria-labelledby','market-title');
      const bar=el('div','market-bar');
      function closeButton(label) {
        const b=el('button','market-close',label);
        b.type='button'; b.addEventListener('click',()=>dialog.close());
        return b;
      }
      bar.append(el('strong','','Publicerad '+date.format(new Date(r.publishedOn))),closeButton('Stäng'));
      const article=el('article','market-article');
      const heading=el('h2','',r.headline); heading.id='market-title';
      const notice=[error,warning(meta)].filter(Boolean).join(' ');
      if (notice) article.append(el('div','market-status',notice));
      article.append(el('p','market-date',meta.edition),heading,el('p','market-lead',r.intro),el('h3','','Veckans spotpriser'));
      const table=el('table','market-prices');
      const top=table.createTHead().insertRow();
      for (const title of ['Elområde','Öre/kWh','Mot föreg. vecka']) {
        const th=el('th','',title); th.scope='col'; top.append(th);
      }
      const body=table.createTBody();
      for (const p of [...r.prices].sort((a,b)=>a.area.localeCompare(b.area))) {
        const row=body.insertRow(), name=el('th','',p.area); name.scope='row';
        row.append(name,el('td','',price.format(p.orePerKWh)),el('td','',delta(p.changePct)));
        if (p.area==='SE4') row.className='market-se4';
      }
      const source=id=>{
        const s=r.sources.find(s=>s.id===id);
        const a=el('a','',s.label);
        a.href=s.url; a.target='_blank'; a.rel='noopener noreferrer';
        return a;
      };
      article.append(table,el('p','market-caption','Veckomedel exklusive moms, energiskatt, elnät, påslag och fasta avgifter. Kundens totala kostnad beror på avtal och förbrukning.'),
        el('p','',r.notes),source(r.priceSourceId));
      for (const section of r.sections) {
        article.append(el('h3','',section.title),el('p','market-date',kinds[section.kind]),el('p','',section.text));
        const links=el('div','market-sources');
        for (const id of section.sourceIds) links.append(source(id));
        if (links.childElementCount) article.append(links);
      }
      const advice=el('section','market-internal');
      if (internal) article.append(advice);
      const archive=el('details','market-history');
      archive.append(el('summary','','Tidigare rapporter och rättelser'));
      const results=el('div','market-list');
      const more=el('button','market-more','Visa rapporter');
      more.type='button';
      const msg=el('p','market-date');
      msg.setAttribute('role','status');
      let cursor='',loaded=false;
      async function loadPage() {
        if (more.disabled) return;
        more.disabled=true;
        try {
          const page=await get('?view=archive&cursor='+encodeURIComponent(cursor),lifetime.signal);
          if (!active() || !dialog.open) return;
          for (const item of page.items) {
            const b=el('button','',item.start+' – '+item.end+' · version '+item.revision);
            b.type='button';
            b.disabled=item.id===meta.id;
            b.addEventListener('click',async()=>{
              b.disabled=true;
              try {
                const data=parse(await get('?history='+encodeURIComponent(item.id),lifetime.signal),true);
                if (data.meta.id!==item.id) throw Error();
                if (active() && dialog.open && reader===dialog) {
                  dialog.close();dialog.remove();show(data);
                }
              } catch {msg.textContent='Kunde inte öppna utgåvan.';}
              finally {b.disabled=false;}
            });
            results.append(b);
          }
          cursor=page.next;loaded=true;
          msg.textContent=results.childElementCount?'':'Inga sparade rapporter ännu.';
          more.hidden=!cursor;more.textContent='Visa fler';
        } catch {msg.textContent='Kunde inte läsa arkivet. Försök igen.';}
        finally {more.disabled=false;}
      }
      more.addEventListener('click',loadPage);
      archive.addEventListener('toggle',()=>{if (archive.open && !loaded) loadPage();});
      archive.append(results,msg,more);
      article.append(archive,closeButton('Tillbaka till översikten'));
      dialog.append(bar,article); box.append(dialog);
      dialog.addEventListener('close',()=>{
        dialog.remove();
        if (active() && reader===dialog) button.focus({preventScroll:true});
      },{once:true});
      dialog.showModal();
      if (internal && !error) {
        advice.setAttribute('aria-live','polite');
        get('?actions=1&issue='+encodeURIComponent(meta.id)+(meta.historical?'&history='+encodeURIComponent(meta.id):''),lifetime.signal).then(result=>{
          if (!active() || !dialog.open || reader!==dialog || !P.prototypeUsers.internal()) return;
          if (result.id!==meta.id || result.actions?.length!==3 || !result.actions.every(t=>typeof t==='string' && t.trim())) throw Error();
          const list=el('ol');
          for (const text of result.actions) list.append(el('li','',text));
          advice.append(el('h3','','Interna rekommendationer för sälj och marknad'),list);
        }).catch(()=>{
          if (active() && dialog.open && reader===dialog) advice.append(el('p','market-date','Interna råd är inte tillgängliga för den här utgåvan eller inloggningen.'));
        });
      }
    }
    button.addEventListener('click',()=>refresh(true));
    document.addEventListener('visibilitychange',wake);
    window.addEventListener('online',wake);
    // Vänta tills den färdiga översikten visas. Snabba vybyten ska inte starta onödiga anrop.
    if (window.requestAnimationFrame) window.requestAnimationFrame(()=>refresh());
    else queueMicrotask(()=>refresh());
  };
})();
