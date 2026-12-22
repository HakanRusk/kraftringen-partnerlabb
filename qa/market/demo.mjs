// Bygg ett helt lokalt gränssnittsprov med riktiga JSON-svar från testdatabasen.
import {readFileSync,writeFileSync} from 'node:fs';
import {examples} from './responses.mjs';
const read=path=>readFileSync(new URL('../../dist/'+path,import.meta.url),'utf8');
const font=name=>readFileSync(new URL('../../dist/assets/fonts/Poppins-'+name+'.woff2',import.meta.url)).toString('base64');
const css=['Regular','Medium','Bold'].map((name,i)=>`@font-face{font-family:Poppins;src:url(data:font/woff2;base64,${font(name)}) format("woff2");font-weight:${[400,500,700][i]}}`).join('\n');
const html=`<!doctype html>
<html lang="sv"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Elmarknaden · Prova veckobyten</title>
<style>
/* ${read('assets/fonts/Poppins-OFL.txt')} */
${css}
${read('brand-profile.css').split(':root {')[1].split('}')[0].replace(/^/,' :root {')}}
*{box-sizing:border-box}
body{margin:0;color:var(--kf-navy);background:#f1f6f7;font:400 16px/1.55 Poppins,Arial,sans-serif}
main{width:min(1060px,93%);margin:clamp(20px,5vw,62px) auto}
header{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #bed3da;padding:0 0 15px;gap:12px}
header b,header span,.sub{font-size:.77rem;letter-spacing:.07em;text-transform:uppercase;font-weight:700}
header span{font-size:.72rem;color:var(--kf-navy-80);text-align:right}
h1{font-size:clamp(1.9rem,5vw,3rem);line-height:1.15;letter-spacing:-.04em;margin:28px 0 10px}
main>p{margin:0 0 1.55rem;max-width:68ch;color:var(--kf-navy-80)}
section.test{border:1px solid #d5e1e4;padding:clamp(15px,3vw,32px);border-radius:1.2rem;background:white}
.controls{display:grid;grid-template-columns:1.15fr 1fr 1fr;gap:14px}
label{font-weight:700;font-size:.88rem}
select{display:block;width:100%;margin:.3rem 0 0;font:400 .94rem Poppins,Arial,sans-serif;color:inherit;padding:.75rem .45rem;border:1px solid var(--kf-navy-40);border-radius:.6rem;background:white}
select:focus-visible,button:focus-visible{outline:3px solid #007da8;outline-offset:3px}
#view{margin:1.65rem 0 .4rem;min-height:110px}
.sub{margin:0 0 7px;font-size:.71rem;color:var(--kf-navy-80)}
#check{border-top:1px solid #d6e0e5;padding-top:1rem;margin-top:1.25rem}
#hint{font-size:.95rem;margin:.5rem 0 0}
#empty{padding:1.25rem;border-radius:.9rem;background:#eef5f7}
nav{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:1.4rem}
nav button{display:grid;text-align:left;background:white;border:1px solid var(--kf-navy-20);border-radius:12px;padding:1rem;font:inherit;color:inherit;cursor:pointer}
nav button[aria-pressed=true]{background:var(--kf-orange-20);border-color:#b17410;box-shadow:inset 0 0 0 1px #b17410}
nav button:hover{border-color:var(--kf-navy)}
nav span{font-size:.78rem}
footer{font-size:.8rem;margin:1.2rem 0;color:var(--kf-navy-80)}
@media(max-width:750px){.controls{grid-template-columns:1fr}nav{grid-template-columns:1fr 1fr}nav button{padding:.75rem;font-size:.9rem}main{width:94%}label select{font-size:1rem}header b,header span{font-size:.65rem}}
${read('market-report.css')}
</style></head>
<body><main>
<header><b>Partnerlabbet</b><span>Lokalt prov · Fiktiva data</span></header>
<h1>Elmarknaden vid årsskiftet</h1>
<p>Välj en måndag och öppna rapporten. Jämför SE4 på kortet med den markerade raden i tabellen.</p>
<section class="test" aria-label="Prova rapportkortet">
<div class="controls">
<label>Publiceringsdag<select id="day">
<option value="w51">21 december 2026</option><option value="w52" selected>28 december 2026</option>
<option value="w53">4 januari 2027</option><option value="w01">11 januari 2027</option></select></label>
<label>Inloggning<select id="user"><option value="manager">Partner</option><option value="internal">Kraftringen internt</option><option value="preview">Partnerförhandsvisning</option><option value="denied">Nekad intern åtkomst</option><option value="customer">Kund</option></select></label>
<label>Rapportläge<select id="mode"><option value="ok">Ny rapport</option><option value="late">Försenad rapport</option><option value="invalid">Skadat underlag</option><option value="empty">Ingen historik</option><option value="bad">Fel utan reserv</option></select></label>
</div>
<div id="view"></div>
<div id="check"><div class="sub">Det här ska du se</div><p id="hint" role="status"></p></div>
</section>
<nav aria-label="Prova fyra veckor">
<button data-key="w51"><span>21 dec 2026</span><strong>Vecka 51</strong></button>
<button data-key="w52"><span>28 dec 2026</span><strong>Vecka 52</strong></button>
<button data-key="w53"><span>4 jan 2027</span><strong>Vecka 53</strong></button>
<button data-key="w01"><span>11 jan 2027</span><strong>Vecka 1</strong></button>
</nav>
<footer>Provet använder lokala testsvar. Källänkarna är exempel och öppnar inga webbplatser. Alla roller och behörighetsbesked är simulerade.</footer>
</main>
<script>
const samples=${JSON.stringify(await examples()).replaceAll('<','\\u003c')};
const by=id=>document.getElementById(id);
const day=by('day'),mode=by('mode'),user=by('user'),view=by('view');
const account=()=>user.value==='preview'?'manager':user.value==='denied'?'internal':user.value;
window.Portal={page:'overview',prototypeUsers:{current:()=>({id:'demo',role:account()}),internal:()=>account()==='internal',isPreview:()=>user.value==='preview'}};
window.fetch=async url=>{
  const data=samples[mode.value==='ok'?day.value:mode.value];
  const result=url.includes('summary')?data.summary:url.includes('actions=')?(user.value==='internal'?data.internal:data.denied):data.full;
  return {ok:result.status===200,status:result.status,json:async()=>result.body};
};
document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();});
</script>
<script>
${read('market-report.js')}
</script>
<script>
const hints={
  w51:'Vecka 51 avser 14–20 december. SE4 ligger på 112,5 öre/kWh, en nedgång med 4 %.',
  w52:'Vecka 52 avser 21–27 december. SE4 stiger till 135,0 öre/kWh, en ökning med 20 %.',
  w53:'Vecka 53 tillhör 2026 och löper från 28 december till 3 januari. SE4 sjunker till 108,0 öre/kWh.',
  w01:'Vecka 1 tillhör 2027. SE4 ligger kvar på 108,0 öre/kWh och förändringen är 0 %.',
  late:'Den 28 december väntar vi på vecka 52. Kortet och rapporten visar fortfarande vecka 51 med en varning.',
  invalid:'Vecka 52 innehåller ett fel. Den senast godkända rapporten för vecka 51 ligger kvar och är tydligt märkt.',
  empty:'Kortet saknar pris. Du kan försöka igen eller välja Ny rapport.',
  bad:'Ingen giltig utgåva finns att visa. Kortet visar ett felmeddelande och inget pris.'
};
function render(){
  const blocked=['late','invalid'].includes(mode.value);
  if(blocked)day.value='w52';
  day.disabled=blocked;
  window.Portal.role=account()==='internal'?'internal':'partner';
  view.replaceChildren();
  window.Portal.mountMarketReport(view);
  const customer=account()==='customer';
  if(customer){const box=document.createElement('div');box.id='empty';box.textContent='Kundöversikt utan rapportkort';view.append(box);}
  const key=mode.value==='ok'?day.value:mode.value;
  const note=['bad','empty'].includes(key)?'':user.value==='internal'?' Tre interna råd visas längst ned i rapporten.':user.value==='denied'?' Rapporten öppnas utan interna råd.':' Partnern ser inga interna råd.';
  by('hint').textContent=customer?'Kundvyn ska varken visa kortet eller hämta rapporten.':hints[key]+note;
  for(const b of document.querySelectorAll('[data-key]'))b.setAttribute('aria-pressed',String(day.value===b.dataset.key));
}
for(const field of [day,mode,user])field.addEventListener('change',render);
for(const button of document.querySelectorAll('[data-key]'))button.addEventListener('click',()=>{mode.value='ok';day.value=button.dataset.key;render();});
render();
</script></body></html>`;
writeFileSync(process.argv[2]||'Elmarknaden_prova.html',html);
