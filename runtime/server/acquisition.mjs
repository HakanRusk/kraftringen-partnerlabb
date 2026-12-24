import {localClock,weekOf} from './market-format.mjs';
import {reply,readInput} from './market-archive.mjs';
import {employee,privateTask} from './acquisition-access.mjs';
import {matches,topics} from './acquisition-search.mjs';

const channels=Object.keys(topics);
const states=['nyhet','exempel','oförändrat'];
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
    request:{operation:'check',report:{...period(now),schemaVersion:2,headline:'',summary:'',
      seo:section(),ads:section(),affiliate:section(),flow:section(),
      actions:Array.from({length:3},()=>({owner:'',task:'',metric:''}))}},
    format:[
      'Fyll i request på svenska. Behåll schemaVersion 2, id och datum. Rubrik högst 135 tecken, sammanfattning högst 750. Endast klartext.',
      'seo avser SEO och AI-svar (AEO), ads annonsering, affiliate affiliateförsäljning och flow digitala avtalsflöden från pris till signering. I varje avsnitt krävs status nyhet, exempel eller oförändrat.',
      'Skriv observation (max 1200 tecken), example (max 700) och implication (max 700). Ange datum, svensk tillgänglighet och osäkerhet. Vid oförändrat, säg vad som bevakats. Skilj befintliga branschexempel från nyheter.',
      'Ange 1–5 daterade, verifierade HTTPS-källor per avsnitt med titel inklusive avsändare (max 140) och direktlänk. Minst tre olika källor totalt.',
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
function validate(r,now,legacy=false){
  const dates=period(now,r?.id==='start');
  const keys=legacy?channels.slice(0,3):channels;
  shape(r,[...Object.keys(dates),'headline','summary',...keys,'actions',...(legacy?[]:['schemaVersion'])]);
  if(!legacy)check(r.schemaVersion===2 && r.id!=='start','schemaVersion');
  for(const [key,val] of Object.entries(dates))check(r[key]===val,key);
  label(r.headline,135,'headline');label(r.summary,750,'summary');
  const links=new Set();
  for(const key of keys){
    const s=r[key];
    shape(s,['status','observation','example','implication','sources']);
    check(states.includes(s.status),key+'.status');
    label(s.observation,1200,key+'.observation');label(s.example,700,key+'.example');
    label(s.implication,700,key+'.implication');
    check(Array.isArray(s.sources)&&s.sources.length>0&&s.sources.length<=5,key+'.sources');
    for(const src of s.sources){
      shape(src,['title','url']);label(src.title,140,'title');label(src.url,1800,'url');
      const u=URL.canParse(src.url)?new URL(src.url):null;
      check(u && /^https:\/\//i.test(src.url) && !/[\s\\]/u.test(src.url) && u.protocol==='https:' && u.hostname.includes('.') && !u.username && !u.password &&
        !/\.(example|test|invalid|local)$/i.test(u.hostname),'https');
      u.hash='';links.add(u.href);
    }
  }
  check(links.size>=3,'sources');
  check(Array.isArray(r.actions)&&r.actions.length===3,'actions');
  for(const a of r.actions){
    shape(a,['owner','task','metric']);label(a.owner,80,'owner');
    label(a.task,700,'task');label(a.metric,350,'metric');
  }
}
// Återförsök kan serialisera nycklar i annan ordning.
function stable(value){
  if(Array.isArray(value))return value.map(stable);
  if(value && typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,stable(value[k])]));
  return value;
}
const encode=r=>JSON.stringify(stable(r));

// Den publicerade startbilden och gamla veckor ligger kvar utan schemaVersion.
function decode(row){
  const report=JSON.parse(row.report_json);
  check(report.id===row.id && report.publishedOn===row.publishedOn && report.headline===row.headline,'arkiv');
  validate(report,new Date(row.publishedOn+'T12:00:00Z'),!Object.hasOwn(report,'schemaVersion'));
  return report;
}
const current=` FROM acquisition_reports b LEFT JOIN acquisition_revisions r
  ON r.report_id=b.id AND r.revision=(SELECT MAX(t.revision) FROM acquisition_revisions t WHERE t.report_id=b.id)`;
const fields=`b.id,b.published_on AS publishedOn,COALESCE(r.headline,b.headline) AS headline,
  COALESCE(r.revision,1) AS revision`;
const content='COALESCE(r.report_json,b.report_json) AS report_json';
async function latest(db,id){
  const row=await db.prepare('SELECT '+fields+','+content+current+' WHERE b.id=?').bind(id).first();
  return row?{report:decode(row),revision:row.revision}:null;
}
async function archive(db,params) {
  const q=(params.get('q')||'').trim(),category=params.get('category')||'';
  const requested=params.get('id'),version=params.get('revision');
  if(q.length>100 || category&&!Object.hasOwn(topics,category) ||
    version!==null && (!requested || !/^[1-9]\d{0,6}$/.test(version)) ||
    [...params.keys()].some(k=>!['id','q','category','revision'].includes(k)||params.getAll(k).length!==1))
    return reply({error:'filter'},400);
  const items=[];
  let latestId=null,after='';
  // Läs korta sidor för sökning. Bara sammanfattande metadata skickas för andra veckor.
  const scan=Boolean(q||category),limit=scan?24:256;
  do{
    const rows=await db.prepare('SELECT '+fields+(scan?','+content:'')+current+
      (after?' WHERE b.id<?':'')+' ORDER BY b.id DESC LIMIT '+limit);
    const {results}=await (after?rows.bind(after):rows).all();
    latestId??=results[0]?.id||null;
    for(const row of results){
      if(scan&&!matches(decode(row),q,category))continue;
      const {id,headline,publishedOn,revision}=row;
      items.push({id,headline,publishedOn,revision});
    }
    after=results.length===limit?results.at(-1).id:'';
  }while(after);
  // Startbilden sorteras alltid sist, också om dess datum råkar vara samma dag.
  if(items[0]?.id==='start')items.push(items.shift());
  if(latestId==='start')latestId=(await db.prepare("SELECT id FROM acquisition_reports WHERE id!='start' ORDER BY id DESC LIMIT 1").first())?.id||'start';
  const id=requested??items[0]?.id;
  if(id===undefined)return reply({latestId,items,report:null,versions:[]});
  const match=items.find(i=>i.id===id);
  if(!match)return reply({error:'missing'},404);
  const revision=version?Number(version):match.revision;
  const {results:versions}=await db.prepare(`SELECT revision,revised_on AS date,reason FROM acquisition_revisions
    WHERE report_id=? AND revision<=? ORDER BY revision DESC`).bind(id,match.revision).all();
  versions.push({revision:1,date:match.publishedOn,reason:'Förstautgåva'});
  if(!versions.some(v=>v.revision===revision))return reply({error:'missing'},404);
  const row=revision===1?
    await db.prepare('SELECT id,published_on AS publishedOn,headline,report_json FROM acquisition_reports WHERE id=?').bind(id).first():
    await db.prepare(`SELECT b.id,b.published_on AS publishedOn,r.headline,r.report_json
      FROM acquisition_reports b JOIN acquisition_revisions r ON r.report_id=b.id
      WHERE b.id=? AND r.revision=?`).bind(id,revision).first();
  return reply({items,latestId,versions,revision,report:decode(row)});
}

// Tillgänglig för en betrodd redaktörsprocess på servern, aldrig för webb- eller veckoklienten.
export async function appendRevision(db,{report,expectedRevision,reason},now=new Date()){
  label(reason,240,'reason');
  check(Number.isSafeInteger(expectedRevision)&&expectedRevision>0,'revision');
  const prior=await latest(db,report.id);
  check(prior && prior.revision===expectedRevision,'conflict');
  check(prior.report.publishedOn===report.publishedOn,'publishedOn');
  validate(report,new Date(report.publishedOn+'T12:00:00Z'));
  const date=localClock(now).today;
  check(date>=report.publishedOn,'date');
  const body=encode(report);
  check(body!==encode(prior.report),'unchanged');
  const revision=expectedRevision+1;
  const inserted=await db.prepare(`INSERT INTO acquisition_revisions
    (report_id,revision,revised_on,reason,headline,report_json) VALUES (?,?,?,?,?,?)
    ON CONFLICT(report_id,revision) DO NOTHING`)
    .bind(report.id,revision,date,reason,report.headline,body).run();
  check(inserted.meta.changes===1,'conflict');
  return revision;
}

export async function acquisition(req,env,now=new Date()){
  if(env.CUSTOMER_SITE==='true')return reply({error:'missing'},404);
  const params=new URL(req.url).searchParams;
  const writer=privateTask(req,env);
  if(!writer && (req.method!=='GET'||params.has('instructions')||req.headers.has('x-acquisition-task')||
    !await employee(req,env)))return reply({error:'denied'},403);
  const db=env.DB;
  if(!db)return reply({error:'storage'},503);
  try{
    if(req.method==='GET'){
      if(params.has('instructions'))return reply(instructions(now));
      return await archive(db,params);
    }
    if(req.method!=='POST')return reply({error:'method'},405);
    if(params.size)return reply({error:'filter'},400);
    if(req.headers.get('content-type')?.split(';')[0].trim()!=='application/json')return reply({error:'json'},415);
    let input;
    try{
      input=await readInput(req);
      shape(input,['operation','report']);
      check(['check','publish'].includes(input.operation),'operation');
      validate(input.report,now);
    }catch(error){return reply({error:'invalid',field:error instanceof TypeError?error.message:'json'},422);}
    const {report,operation}=input,{id,publishedOn,headline}=report,body=encode(report);
    const prior=await latest(db,id);
    if(prior&&encode(prior.report)!==body)return reply({error:'conflict',id},409);
    if(operation==='check')return reply({id,result:'validated'});
    const result=await db.prepare('INSERT INTO acquisition_reports (id,published_on,headline,report_json) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING')
      .bind(id,publishedOn,headline,body).run();
    const saved=await latest(db,id);
    if(!saved)return reply({error:'storage'},503);
    if(encode(saved.report)!==body)return reply({error:'conflict',id},409);
    return reply({id,verified:true,result:result.meta.changes?'saved':'unchanged'});
  }catch{return reply({error:'unavailable'},503);}
}
