import {archive,byId} from './market-archive.mjs';
import {latestIssue,readActions} from './market-store.mjs';
import {kinds} from './market-format.mjs';

const reply=(body,status=200)=>Response.json(body,{status,headers:{
  'Cache-Control':'private, no-store', 'Vary':'Cookie, Authorization',
  'X-Content-Type-Options':'nosniff', ...(status===405?{Allow:'GET'}:{})
}});

// Valfritt, betrott tjänsteanrop. Roll i URL, lokal lagring och egna rollhuvuden ger aldrig rättigheter.
export async function canReadActions(env,request) {
  // På den privata sajten kontrollerar Sites besökarens inloggning och
  // tillför identitetsfälten. Ett tjänsteanrop saknar besökaridentitet.
  // En eventuell separat behörighetstjänst har alltid företräde.
  if (!env.MARKET_ACCESS) {
    const visitor=request.headers.get('oai-authenticated-user-id')?.trim();
    const email=request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
    const owner=env.MARKET_OWNER_EMAIL?.trim().toLowerCase();
    return Boolean(visitor && owner && email===owner);
  }
  if (!env.MARKET_ACCESS.fetch) return false;
  const headers=new Headers();
  for (const key of ['Authorization','Cookie']) {
    if (request.headers.has(key)) headers.set(key,request.headers.get(key));
  }
  if (![...headers.keys()].length) return false;
  try {
    const result=await env.MARKET_ACCESS.fetch(new Request('https://access.internal/market/actions',{headers,redirect:'error'}));
    return result.status===200 && (await result.json()).allow===true;
  } catch { return false; }
}

export async function marketResponse(request,env,now=new Date()) {
  if (env.CUSTOMER_SITE==='true') return reply({error:'unavailable'},404);
  if (request.method!=='GET') return reply({error:'method'},405);
  const params=new URL(request.url).searchParams;
  const actions=params.has('actions');
  if (actions && !await canReadActions(env,request)) return reply({error:'forbidden'},403);
  try {
    if (params.get('view')==='archive') return archive(env.DB,params.get('cursor')||'');
    const issue=params.has('history') ? await byId(env.DB,params.get('history'),now) : await latestIssue(env,now);
    if (!issue) return reply({error:'missing'},404);
    const {report,meta}=issue;
    if (actions) {
      if (params.get('issue')!==meta.id) return reply({error:'edition_changed'},409);
      const values=await readActions(env,issue);
      return values ? reply({id:meta.id,actions:values}) : reply({error:'missing'},404);
    }
    if (params.get('view')==='summary') {
      const {period,publishedOn,revision,schemaVersion}=report;
      return reply({meta,report:{period,publishedOn,revision,schemaVersion,prices:report.prices.filter(p=>p.area==='SE4')}});
    }
    return reply({meta,report,kinds});
  } catch { return reply({error:'unavailable'},503); }
}
