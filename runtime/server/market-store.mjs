import {validateReport, validateActions, readPublic, metadata} from './market-format.mjs';

// Körs endast av en betrodd importör. En SQL-sats för hela utgåvan.
// Period och revision jämförs i skrivningen så att parallella körningar inte går bakåt.
export async function insertIssue(db, report, internal=null, now=new Date(), registry=null, correction=false) {
  validateReport(report,now);
  if (internal!==null) validateActions(internal,report);
  const a=JSON.stringify(report);
  const b=registry ? JSON.stringify({advice:internal,registry}) : internal===null ? null : JSON.stringify(internal);
  if (new TextEncoder().encode(a).length>85000) throw Error('Rapporten är för stor.');
  const {period:{start},revision,publishedOn} = report;
  const result = await db.prepare(`
    INSERT INTO market_reports(period_start,revision,published_on,public_json,private_json)
    SELECT ?,?,?,?,? WHERE NOT EXISTS (
      SELECT 1 FROM market_reports WHERE (?=0 AND period_start > ?) OR
      (period_start = ? AND (revision >= ? OR published_on > ?))
    ) ON CONFLICT(period_start,revision) DO NOTHING
  `).bind(start,revision,publishedOn,a,b,correction?1:0,start,start,revision,publishedOn).run();
  if (result.meta.changes===1) return 'saved';
  const previous = await db.prepare('SELECT public_json,private_json FROM market_reports WHERE period_start=? AND revision=?')
    .bind(start,revision).first();
  if (previous && previous.public_json===a && previous.private_json===b) return 'unchanged';
  throw Error('Äldre eller motstridig utgåva. Kontrollera period, datum och revision.');
}

export async function latestIssue(env,now) {
  let fallback=false;
  if (env.MARKET_STORAGE==='d1') {
    try {
      // Partnerläsningen hämtar aldrig kolumnen med interna råd.
      const rows = await env.DB.prepare(`
        SELECT period_start,revision,published_on,public_json FROM market_reports
        ORDER BY period_start DESC,revision DESC LIMIT 8
      `).all();
      for (const row of rows.results) {
        try {
          const report=validateReport(JSON.parse(row.public_json),now);
          if (report.period.start!==row.period_start || report.revision!==row.revision ||
            report.publishedOn!==row.published_on) throw Error();
          return {report,meta:metadata(report,now,fallback),origin:'d1'};
        } catch { fallback=true; }
      }
    } catch { fallback=true; }
  }
  if (!env.MARKET_REPORT) {
    if (fallback) throw Error('Otillgänglig lagring eller ogiltig utgåva.');
    return null;
  }
  const report=readPublic(JSON.parse(env.MARKET_REPORT),now);
  return {report,meta:metadata(report,now,fallback),origin:'env'};
}

export async function readActions(env,{report,meta,origin}) {
  let data;
  if (origin==='d1') {
    const row=await env.DB.prepare('SELECT private_json FROM market_reports WHERE period_start=? AND revision=?')
      .bind(report.period.start,report.revision).first();
    if (!row?.private_json) return null;
    data=JSON.parse(row.private_json);
    if (Object.hasOwn(data,'advice')) data=data.advice;
    if (!data) return null;
  } else {
    if (!env.MARKET_ACTIONS) return null;
    data=JSON.parse(env.MARKET_ACTIONS);
    // En äldre lös lista utan utgåva får aldrig följa med av misstag vid veckobyte.
    if (Array.isArray(data) && env.MARKET_ACTIONS_ID===meta.id) {
      data={schemaVersion:1,periodStart:report.period.start,revision:report.revision,publishedOn:report.publishedOn,actions:data};
    }
  }
  return validateActions(data,report).actions;
}
