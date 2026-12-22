import {metadata,validateReport,weekOf} from './market-format.mjs';

export const reply=(data,status=200)=>Response.json(data,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}});
export function validRegistry(value) {
  return value && Object.keys(value).length===2 &&
    ['opportunity','sales'].every(k=>typeof value[k]==='string' && value[k].trim() &&
    value[k].length<=2400 && !/[\ue200-\ue202]/u.test(value[k]));
}
export function serviceRequest(req) {
  // Gäller enbart bakom Sites privata inloggning. Tjänstetrafik saknar besökaridentitet.
  return req.headers.get('x-market-task')==='weekly-v1' &&
    ['origin','cookie','sec-fetch-site','oai-authenticated-user-id','oai-authenticated-user-email']
      .every(key=>!req.headers.has(key));
}
export function validPost(req) {
  return req.method==='POST' && serviceRequest(req) &&
    req.headers.get('content-type')?.split(';')[0].trim()==='application/json';
}
export async function readInput(req) {
  if (Number(req.headers.get('content-length'))>180000) throw Error();
  const raw=await req.text();
  if (raw.length>180000) throw Error();
  return JSON.parse(raw);
}
export function entry(row) {
  const {key,end}=weekOf(row.period_start);
  return {id:key+'-r'+row.revision,start:row.period_start,end,revision:row.revision,publishedOn:row.published_on};
}
export async function archive(db,cursor='') {
  if (cursor && !/^\d{4}-\d\d-\d\d:[1-9]\d*$/.test(cursor)) return reply({error:'cursor'},400);
  const [day,rev]=cursor?cursor.split(':'):['9999-12-31','1'];
  const {results}=await db.prepare(
    'SELECT period_start,revision,published_on FROM market_reports WHERE (period_start,revision)<(?,?) ORDER BY period_start DESC,revision DESC LIMIT 53'
  ).bind(day,Number(rev)).all();
  const items=results.slice(0,52).map(entry),last=items.at(-1);
  return reply({items,next:results.length>52?last.start+':'+last.revision:null});
}
export async function byId(db,id,now) {
  const parts=/^(\d{4})-W(\d{2})-r([1-9]\d*)$/.exec(id);
  if (!parts) return null;
  const jan4=Date.UTC(+parts[1],0,4);
  const monday=jan4+((+parts[2]-1)*7-(new Date(jan4).getUTCDay()+6)%7)*86400000;
  const start=new Date(monday).toISOString().slice(0,10);
  const row=await db.prepare('SELECT public_json FROM market_reports WHERE period_start=? AND revision=?')
    .bind(start,+parts[3]).first();
  if (!row) return null;
  const report=validateReport(JSON.parse(row.public_json),now);
  const meta=metadata(report,now);
  if (meta.id!==id || report.period.start!==start) return null;
  return {report,meta:{...meta,historical:true},origin:'d1'};
}
export async function registryPart(db,r) {
  const row=await db.prepare('SELECT private_json FROM market_reports WHERE period_start=? AND revision=?')
    .bind(r.period.start,r.revision).first();
  const registry=JSON.parse(row?.private_json||'null')?.registry;
  if (!validRegistry(registry)) throw Error('Registerunderlag saknas');
  return registry;
}
export async function signingKey(secret,usage) {
  if (!secret || secret.length<32) throw Error('Nyckel saknas');
  return crypto.subtle.importKey('raw',new TextEncoder().encode(secret),
    {name:'HMAC',hash:'SHA-256'},false,[usage]);
}
