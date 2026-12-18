"""Bygg en enda lokal förhandsvisning från dist, utan nätverk eller server."""
from pathlib import Path
import base64, mimetypes, re
dist=Path(__file__).resolve().parents[1]/'dist'
page=(dist/'index.html').read_text()
scripts=[]
def bundle(m):
    name=m[1]
    if name.startswith('vendor/'):return ''
    src=(dist/name).read_text().replace('partnerlabb.', 'partnerlabb-livscykel.').replace('</script','<\\/script')
    scripts.append('<script>\n'+src+'\n</script>')
    return ''
page=re.sub(r'<script src="([^"]+)" defer></script>',bundle,page)
page=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>\n'+(dist/m[1]).read_text()+'\n</style>',page)
page=re.sub(r'<link rel="(manifest|apple-touch-icon|icon)"[^>]+>','',page)
page=page.replace('<head>',"""<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'">""")
bar="""
<style>
#trial{background:var(--kf-navy);color:white;display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;padding:.8rem 1rem;font:500 14px Poppins,sans-serif}
#trial button,#trial input{min-width:0;max-width:100%;font:inherit;padding:.45rem .65rem;background:white;color:var(--kf-navy);border:0;border-radius:.5rem;cursor:pointer}
#trial button:first-of-type{background:var(--kf-pink)}
#trial label{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap}
#trial button:focus-visible,#trial input:focus-visible{outline:2px solid var(--kf-orange);outline-offset:3px}
</style>
<div id="trial" role="region" aria-label="Lokal provkörning">
<strong>Lokalt test · 1002</strong>
<button id="tour">Visa 12 steg</button>
<button id="fillExample">Fyll i testfall</button><button id="landlord">Förvaltare</button><button id="staff">Systembesked</button>
<label>Affärsdatum <input type="date" id="clock"></label><button id="setDay">Byt datum</button>
<span id="trialMsg" role="status"></span>
</div>"""
page=page.replace('<main class="main"',bar+'<main class="main"')
panel="""
<script>
document.addEventListener('DOMContentLoaded',()=>{
  const P=window.Portal,A=P.prototypeUsers,el=id=>document.getElementById(id);
  const partner=()=>{A.signIn('demo-estate-manager');P.go('estate-home');document.querySelector('[data-estate-unit="a2"]').click()};
  const admin=()=>{A.signIn('demo-admin');P.moveinContracts.openDesk('estate1');const f=document.querySelector('[data-desk-unit="a2"]');if(f)f.open=true};
  el('landlord').onclick=partner;
  el('fillExample').onclick=()=>{
    partner();
    const f=el('estate-change'),v=f.elements,plus=n=>window.MoveInContractModel.plus(P.commerce.date(),n);
    v.type.value='moveout';v.viewing.checked=true;
    v.type.dispatchEvent(new Event('change',{bubbles:true}));
    v.date.value=plus(6);
    v.moveouttrade.value=plus(5);v.moveoutnetwork.value=plus(7);
    v.viewingtrade.value=plus(6);v.viewingnetwork.value=plus(8);
    el('trialMsg').textContent='Granska datumen och registrera. Välj sedan Systembesked.';
    f.scrollIntoView({block:'start'});v.date.focus({preventScroll:true});
  };
  el('staff').onclick=admin;
  el('tour').onclick=()=>{partner();P.estatePortfolio.showScenario()};
  el('setDay').onclick=()=>{
    const internal=A.internal(),day=el('clock').value;
    if(!day)return;
    A.signIn('demo-admin');
    if(!P.commerce.enabled()&&!P.commerce.initialize().ok){el('trialMsg').textContent='Kunde inte spara.';return}
    const result=P.commerce.setClock(day);
    if(internal)admin();else partner();
    el('trialMsg').textContent=result.ok?'Affärsdatum ändrat':result.message;
    el('clock').value=P.commerce.date();
  };
  if(!P.commerce.enabled()){
    A.signIn('demo-admin');
    if(P.commerce.initialize().ok)P.commerce.setClock('2026-12-17');
  }
  el('clock').value=P.commerce.date();
  partner();
  el('trialMsg').textContent='Välj 12 steg för genomgång eller fyll i ett eget testfall.';
});
</script>"""
page=page.replace('</body>','\n'.join(scripts)+panel+'</body>')
def asset(m):
    file=dist/m[0]
    if not file.is_file():return m[0]
    return 'data:'+mimetypes.guess_type(str(file))[0]+';base64,'+base64.b64encode(file.read_bytes()).decode()
page=re.sub(r'assets/(?:fonts|brand)/[\w.-]+\.(?:png|woff2)|assets/(?:wind|office|home|solar)\.jpg|assets/app-icon-192.png|assets/inter-variable.woff2',asset,page)
licenses='\n'.join((dist/f).read_text() for f in ['assets/fonts/Poppins-OFL.txt','assets/inter-license.txt'])
Path('Partnerlabbet_Avtalsflode.html').write_text(page+'\n<!-- '+licenses.replace('--','—')+' -->')
