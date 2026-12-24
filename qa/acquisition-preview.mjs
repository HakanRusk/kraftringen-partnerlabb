// Kör från repots rot. Bygger en fristående visningskopia med enbart påhittad data.
import {readFileSync as file,writeFileSync as write} from 'node:fs';
import {JSDOM} from 'jsdom';
import {samples,original50} from './acquisition-samples.mjs';
const utf=path=>file(path,'utf8');
const embed=path=>file('dist/assets/'+path).toString('base64');
const css=utf('dist/brand-profile.css').split('/* Shared')[0]
  .replace(/^@font-face.*$/gm,row=>/Poppins-(Regular|Medium|Bold)\./.test(row)?row.replace(/assets\/([^']+)/g,(_,name)=>'data:font/woff2;base64,'+embed(name)):'');
const shared=utf('runtime/server/acquisition-search.mjs').replaceAll('export ','');
const logo=embed('brand/logo-white.png');
const render=`
const reports=${JSON.stringify(samples)},old=${JSON.stringify(original50)};
${shared}
const role=document.querySelector('#role'),view=document.querySelector('#view'),detail=document.querySelector('dialog');
let ui;
window.Portal={page:'digital-kundanskaffning',
  prototypeUsers:{current:()=>({id:role.value}),allowed:()=>role.value==='employee'},
  register:(key,mod)=>ui=mod,
  e:value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))};
// En lokal visningskopia använder fiktiva svar. Behörighet och skrivning provas i serverns tester.
window.fetch=async path=>{
  const params=new URL(path,'https://demo.example').searchParams;
  const list=reports.filter(x=>matches(x,params.get('q')||'',params.get('category')||''));
  const items=list.map(({id,headline,publishedOn})=>({id,headline,publishedOn,revision:id===old.id?2:1}));
  const chosen=params.has('id')?list.find(r=>r.id===params.get('id')):list[0];
  if(params.has('id')&&!chosen)return {status:404,ok:false};
  const revised=chosen?.id===old.id;
  const revision=Number(params.get('revision'))||(revised?2:1);
  const versions=[{revision:1,date:chosen?.publishedOn,reason:'Förstautgåva'}];
  if(revised)versions.unshift({revision:2,date:'2026-12-15',reason:'Uppdaterat mätetal för partnerlänkar'});
  return {ok:true,status:200,json:async()=>({items,latestId:reports[0].id,revision,versions,report:revised&&revision===1?old:chosen})};
};
${utf('dist/acquisition.js')}
function draw(){
  if(detail.open)detail.close();
  view.innerHTML=role.value==='employee'?ui.render():
    '<div class="blocked"><h1>Intern åtkomst krävs</h1><p>Som '+(role.value==='partner'?'partner':'kund')+' ser du varken rapporterna eller arkivet i portalen.</p><p>Välj Kraftringen för att återgå till förhandsvisningen.</p></div>';
  if(role.value==='employee')ui.bind();
}
role.onchange=draw;
view.addEventListener('click',ev=>{
  const a=ev.target.closest('.acq-story a');
  if(!a)return;
  ev.preventDefault();
  detail.querySelector('h2').textContent=a.textContent;
  detail.querySelector('blockquote').textContent=a.closest('section').querySelectorAll('p')[1].textContent.slice(8).trim();
  detail.showModal();
});
draw();
`;
const shell=`<!doctype html><html lang="sv"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'">
<title>Digital kundanskaffning · Lokal förhandsvisning</title>
<style>/* ${utf('dist/assets/fonts/Poppins-OFL.txt')} */
${css}
*{box-sizing:border-box}
body{margin:0;color:var(--kf-navy);background:color-mix(in srgb,var(--kf-blue-20) 23%,white);font:1rem/1.5 Poppins,Arial,sans-serif}
h1,h2,h3{letter-spacing:-.025em}
header.preview{background:var(--kf-navy);color:white}
.preview>div,main,.hint{max-width:75rem;margin:auto;padding:0 2rem}
.preview>div{display:flex;align-items:center;gap:1.75rem;min-height:4.8rem;flex-wrap:wrap}
.preview img{width:9.75rem;height:auto;display:block;margin:1.25rem 0}
.preview .demo{font-weight:500;letter-spacing:.01em;color:var(--kf-orange);font-size:.875rem}
.preview label{display:flex;align-items:center;gap:.8rem;margin-left:auto;font-size:.875rem;position:relative}
.preview select{appearance:none;display:block;color:white;background:var(--kf-navy);padding:.5rem 2.45rem .5rem .85rem;border:1px solid var(--kf-navy-40);border-radius:.7rem;font:inherit;cursor:pointer}
.preview label::after{content:'';position:absolute;right:1rem;width:.46rem;height:.46rem;border:solid white;border-width:0 2px 2px 0;transform:translateY(-2px) rotate(45deg);pointer-events:none}
main{padding-top:1.8rem}
.hint{margin:2rem auto;font-size:.875rem;color:var(--kf-navy-80)}
.blocked,dialog{background:white;border:1px solid var(--kf-navy-20);padding:2rem;border-radius:1.12rem;color:var(--kf-navy)}
.blocked h1,dialog h2{margin:0;font-size:1.35rem}
dialog{max-width:min(32rem,94vw);padding:1.65rem}
dialog::backdrop{background:rgba(1,60,87,.48)}
dialog button{background:var(--kf-pink);border:0;border-radius:.7rem;font:inherit;color:inherit;padding:.65rem 1.15rem;cursor:pointer}
dialog blockquote{margin:1rem 0;padding-left:1rem;border-left:3px solid var(--kf-orange)}
@media(max-width:46rem){
  .preview>div,main,.hint{padding-inline:1rem}
  main{padding-top:1.25rem}
  .preview>div{min-height:0;gap:0;justify-content:space-between;padding-bottom:.6rem}
  .preview label span{display:none}
  .preview img{width:7.6rem;margin:1.05rem 0}
  .preview .demo{order:3;flex:0 0 100%;font-size:.83rem}
  .preview select{font-size:1rem;padding:.4rem 1.75rem .4rem .5rem}
  .preview label::after{right:.7rem}
}
${utf('dist/acquisition.css')}</style></head>
<body><header class="preview"><div><img alt="Kraftringen" src="data:image/png;base64,${logo}"><div class="demo">Förhandsvisning · Fiktiva rapporter</div>
<label><span>Visa som</span><select id="role" aria-label="Visa som"><option value="employee">Kraftringen</option><option value="customer">Kund</option><option value="partner">Partner</option></select></label>
</div></header>
<noscript><div class="hint">Här visas senaste exempelrapporten. Öppna filen i en webbläsare med JavaScript för att prova sökning och veckoval.</div></noscript>
<main id="view"></main>
<dialog aria-labelledby="heading"><h2 id="heading"></h2><blockquote></blockquote>
<p>Detta är ett fiktivt underlag. I portalen leder källhänvisningen direkt till originalet.</p><form method="dialog"><button>Stäng</button></form></dialog>
<footer class="hint">Lokal demonstration med simulerade roller och källor. Inga uppgifter skickas till portalen.</footer></body></html>`;
const dom=new JSDOM(shell,{runScripts:'outside-only'});
dom.window.eval(render);
await new Promise(r=>setImmediate(r));
if(dom.window.document.querySelectorAll('.acq-story').length!==4)throw Error('Kunde inte visa senaste rapporten');
const initial=dom.window.document.getElementById('view').innerHTML;
dom.window.close();
write(process.argv[2]||'Digital_kundanskaffning.html',shell.replace('<main id="view"></main>',()=>'<main id="view">'+initial+'</main>').replace('</body>',()=>'<script>'+render+'</script></body>'));
