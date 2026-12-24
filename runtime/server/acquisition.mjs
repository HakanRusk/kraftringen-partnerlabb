import {localClock,weekOf} from './market-format.mjs';
import {reply,readInput} from './market-archive.mjs';
import {canReadActions} from './market-api.mjs';

const channels=['seo','ads','affiliate'];
const states=['nyhet','exempel','oförändrat'];
const service=req=>req.headers.get('x-acquisition-task')==='acquisition-v1' &&
  ['origin','cookie','sec-fetch-site','oai-authenticated-user-id','oai-authenticated-user-email']
    .every(key=>!req.headers.has(key));

// Sites styr vilka som alls får besöka den privata portalen. Lokala demokonton
// ger inga serverrättigheter. Respektera en ansluten behörighetstjänst.
async function employee(req,env) {
  if(!req.headers.get('oai-authenticated-user-id')?.trim())return false;
  const mail=req.headers.get('oai-authenticated-user-email')?.trim()||'';
  if(!env.MARKET_ACCESS && /^[^\s@]+@kraftringen\.se$/i.test(mail))return true;
  return canReadActions(env,req);
}

function period(now,initial=false){
  const {today}=localClock(now);
  if(initial)return {id:'start',start:today.slice(0,8)+'01',end:today,publishedOn:today};
  const day=new Date(today);
  day.setUTCDate(day.getUTCDate()-7-(day.getUTCDay()+6)%7);
  const start=day.toISOString().slice(0,10),{key,end}=weekOf(start);
  return {id:key,start,end,publishedOn:today};
}
function instructions(now){
  const section=()=>({status:'',observation:'',example:'',implication:'',sources:[{title:'',url:''}]});
  return {
    request:{operation:'check',report:{...period(now),headline:'',summary:'',
      seo:section(),ads:section(),affiliate:section(),
      actions:Array.from({length:3},()=>({owner:'',task:'',metric:''}))}},
    format:[
      'Fyll i request på svenska. Behåll id och datum. Rubrik högst 135 tecken, sammanfattning högst 750. Endast klartext.',
      'seo avser SEO och AI-svar (AEO), ads annonsering och affiliate affiliateförsäljning. I varje avsnitt krävs status nyhet, exempel eller oförändrat.',
      'Skriv observation (max 1200 tecken), example (max 700) och implication (max 700). Ange datum, svensk tillgänglighet och osäkerhet. Vid oförändrat, säg vad som bevakats. Skilj befintliga branschexempel från nyheter.',
      'Ange 1–5 verifierade HTTPS-källor per avsnitt med titel inklusive avsändare (max 140) och direktlänk. Minst tre olika källor totalt.',
      'Tre prioriterade tester för fler tecknade elavtal på kraftringen.se. Ange ansvarig funktion (max 80), konkret åtgärd (max 700) och mätetal med jämförelse (max 350). Undvik kunddata och påhittade resultat.'
    ],
    steps:[
      'GET /api/digital-kundanskaffning ger arkiv och senaste rapport. Läs med ?id=ID. Om veckans id redan finns, återanvänd den och skriv ingenting.',
      'POST request som application/json till samma sökväg utan parametrar. Kräv validated och rätt id. Ändra bara operation till publish, POST igen. Kräv verified och samma id.',
      'Läs tillbaka rapport och arkiv via GET ?id=ID. Jämför hela report med underlaget och kontrollera att id finns en gång i items. Om osäkert, läs före omförsök. Vid konflikt skriv aldrig över. Vid tillfälliga fel försök igen efter 5, 15 och 45 sekunder.'
    ]
  };
}
function check(ok,field){if(!ok)throw new TypeError(field);}
function shape(obj,keys){
  check(obj && typeof obj==='object' && !Array.isArray(obj) &&
    Object.keys(obj).length===keys.length && keys.every(k=>Object.hasOwn(obj,k)),keys.join(', '));
}
function label(value,n,key){
  check(typeof value==='string' && value.trim() && value.length<=n &&
    !/[\u0000-\u0008\u000b-\u001f\ue200-\ue202]/u.test(value),key);
}
function validate(r,now){
  const dates=period(now,r?.id==='start');
  shape(r,[...Object.keys(dates),'headline','summary',...channels,'actions']);
  for(const [key,val] of Object.entries(dates))check(r[key]===val,key);
  label(r.headline,135,'headline');label(r.summary,750,'summary');
  const links=new Set();
  for(const key of channels){
    const s=r[key];
    shape(s,['status','observation','example','implication','sources']);
    check(states.includes(s.status),key+'.status');
    label(s.observation,1200,key+'.observation');label(s.example,700,key+'.example');
    label(s.implication,700,key+'.implication');
    check(Array.isArray(s.sources)&&s.sources.length>0&&s.sources.length<=5,key+'.sources');
    for(const src of s.sources){
      shape(src,['title','url']);label(src.title,140,'title');label(src.url,1800,'url');
      const u=URL.canParse(src.url)?new URL(src.url):null;
      check(u && u.protocol==='https:' && u.hostname.includes('.') && !u.username && !u.password &&
        !/\.(example|test|invalid|local)$/i.test(u.hostname),'https');
      links.add(u.href);
    }
  }
  check(links.size>=3,'sources');
  check(Array.isArray(r.actions)&&r.actions.length===3,'actions');
  for(const a of r.actions){
    shape(a,['owner','task','metric']);label(a.owner,80,'owner');
    label(a.task,700,'task');label(a.metric,350,'metric');
  }
}
async function read(db,id){
  const row=await db.prepare('SELECT report_json FROM acquisition_reports WHERE id=?').bind(id).first();
  return row?JSON.parse(row.report_json):null;
}
// Återförsök kan serialisera nycklar i annan ordning.
function stable(value){
  if(Array.isArray(value))return value.map(stable);
  if(value && typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));
  return value;
}
const encode=r=>JSON.stringify(stable(r));

export async function acquisition(req,env,now=new Date()){
  if(env.CUSTOMER_SITE==='true')return reply({error:'missing'},404);
  const params=new URL(req.url).searchParams;
  const writer=service(req);
  if(!writer && (req.method!=='GET'||params.has('instructions')||!await employee(req,env)))return reply({error:'denied'},403);
  if(!env.DB)return reply({error:'storage'},503);
  const db=env.DB;
  try{
    if(req.method==='GET'){
      if(params.has('instructions'))return reply(instructions(now));
      const {results:items}=await db.prepare('SELECT id, published_on AS publishedOn, headline FROM acquisition_reports ORDER BY published_on DESC, id DESC').all();
      const id=params.get('id')??items[0]?.id;
      if(id!==undefined&&!items.some(item=>item.id===id))return reply({error:'missing'},404);
      const report=id?await read(db,id):null;
      return reply({items,report});
    }
    if(req.method!=='POST')return reply({error:'method'},405);
    if(req.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return reply({error:'json'},415);
    let input;
    try{
      input=await readInput(req);
      shape(input,['operation','report']);
      check(['check','publish'].includes(input.operation),'operation');
      validate(input.report,now);
    }catch(error){return reply({error:'invalid',field:error instanceof TypeError?error.message:'json'},422);}
    const {report,operation}=input,{id,publishedOn,headline}=report,body=encode(report);
    const prior=await read(db,id);
    if(prior&&encode(prior)!==body)return reply({error:'conflict',id},409);
    if(id==='start'&&!prior&&await db.prepare('SELECT id FROM acquisition_reports LIMIT 1').first())return reply({error:'started'},409);
    if(operation==='check')return reply({id,result:'validated'});
    const result=await db.prepare('INSERT INTO acquisition_reports (id,published_on,headline,report_json) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING')
      .bind(id,publishedOn,headline,body).run();
    const saved=await read(db,id);
    if(!saved)return reply({error:'storage'},503);
    if(encode(saved)!==body)return reply({error:'conflict',id},409);
    return reply({id,verified:true,result:result.meta.changes?'saved':'unchanged'});
  }catch{return reply({error:'unavailable'},503);}
}
