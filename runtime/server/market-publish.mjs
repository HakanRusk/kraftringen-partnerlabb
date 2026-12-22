import {localClock,metadata,validateReport,validateActions} from './market-format.mjs';
import {insertIssue,latestIssue,readActions} from './market-store.mjs';
import {byId,readInput,registryPart,reply,serviceRequest,signingKey,validPost,validRegistry} from './market-archive.mjs';
import {instructions} from './market-instructions.mjs';

async function transfer(env,issue) {
  const {report,meta}=issue;
  const registry=await registryPart(env.DB,report);
  const payload=JSON.stringify({target:'registry-v1',id:meta.id,report,registry});
  const key=await signingKey(env.MARKET_SYNC_SECRET,'sign');
  const signature=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(payload));
  return {payload,signature:btoa(String.fromCharCode(...new Uint8Array(signature)))};
}
function ready(input,now) {
  const r=validateReport(input.report,now);
  validateActions(input.internal,r);
  const all=r.sections.map(s=>s.title+' '+s.text).join(' ');
  const strings=JSON.stringify(r);
  if (!validRegistry(input.registry) || input.reviewed!==true ||
      !r.sections.some(s=>s.kind==='forecast') ||
      !r.sections.some(s=>['decision','unchanged'].includes(s.kind)) ||
      r.sections.some(s=>s.kind==='legacy') ||
      !/privatkund|hushåll/i.test(all) || !/småföretag/i.test(all) ||
      !/avtal/i.test(all) || !/elstöd|högkostnadsskydd/i.test(all) ||
      r.sources.some(s=>/\.(example|invalid|test)$|^localhost$/i.test(new URL(s.url).hostname)) ||
      /interna (råd|rekommendationer)|säljteam|LeadDesk|Dynamics 365|sälj- och marknads/i.test(strings) ||
      [...input.internal.actions,input.registry.sales,input.registry.opportunity].some(t=>strings.includes(JSON.stringify(t)))) {
    throw Error('Granska partnertext, källor och interna fält');
  }
}
export async function publish(request,env,now=new Date()) {
  if (env.CUSTOMER_SITE==='true' || !serviceRequest(request)) return reply({error:'denied'},403);
  const params=new URL(request.url).searchParams;
  if (request.method==='GET' && params.has('instructions')) {
    return reply({instructions,...localClock(now)});
  }
  if (!env.DB || env.MARKET_STORAGE!=='d1' || !env.MARKET_SYNC_SECRET) return reply({error:'storage'},503);
  try {
    if (request.method==='GET' && params.has('transfer')) {
      const issue=await byId(env.DB,params.get('transfer'),now);
      return issue ? reply(await transfer(env,issue)) : reply({error:'missing'},404);
    }
    if (!validPost(request)) return reply({error:'method'},405);
    let input;
    try {
      input=await readInput(request);
      if (!validRegistry(input.registry)) throw Error();
      if (input.operation==='seed') {
        // Kopiera den redan verifierade utgåvan från serverns skyddade inställningar.
        const old=await latestIssue({MARKET_REPORT:env.MARKET_REPORT},now);
        if (!old || old.meta.id!==env.MARKET_ACTIONS_ID) throw Error();
        const actions=await readActions(env,old);
        input.report=old.report;
        input.internal={schemaVersion:1,periodStart:old.report.period.start,
          revision:old.report.revision,publishedOn:old.report.publishedOn,actions};
        validateActions(input.internal,input.report);
      } else {
        if (!['publish','correct','check'].includes(input.operation)) throw Error();
        ready(input,now);
        const {today,expectedStart}=localClock(now);
        if (input.report.publishedOn!==today ||
          (input.operation!=='correct' && input.report.period.start!==expectedStart)) throw Error();
      }
    } catch { return reply({error:'invalid_input',...localClock(now)},422); }
    const {report,internal,registry,operation}=input;
    const meta=metadata(report,now);
    if (operation==='check') return reply({id:meta.id,result:'validated'});
    const prior=await env.DB.prepare('SELECT MAX(revision) AS rev FROM market_reports WHERE period_start=?')
      .bind(report.period.start).first();
    const rev=prior?.rev||0;
    if ((operation==='correct' && (!rev || report.revision<2)) ||
        (operation!=='correct' && report.revision!==1) ||
        report.revision<rev || report.revision>rev+1) return reply({error:'revision',latest:rev},409);
    let result;
    try { result=await insertIssue(env.DB,report,internal,now,registry,operation==='correct'); }
    catch (err) {
      if (/Äldre|motstridig/.test(err.message)) return reply({error:'conflict'},409);
      throw err;
    }
    const saved=await byId(env.DB,meta.id,now);
    if (!saved || !(await readActions(env,saved)) || !(await registryPart(env.DB,report))) throw Error();
    return reply({id:meta.id,result,verified:true});
  } catch { return reply({error:'unavailable'},503); }
}
