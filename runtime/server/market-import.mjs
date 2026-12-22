import {localClock,parseNumber,parseEdition,weekOf,validateReport,validateActions} from './market-format.mjs';

// Den schemalagda sammanfattningen är fritext. Läs bara identifierbara prisrader.
// Rubrik, brödtext, käll-URL:er och råd väljs uttryckligen i separata fält.
// Text kan även innehålla interna råd före tabellen och olösta källreferenser.
export function fromWeeklyText(text, editorial, now=new Date()) {
  const clean=text.replace(/\*/g,'').replace(/[\u00a0\u202f]/g,' ');
  const dates=[...clean.matchAll(/\b(\d{1,2}(?:\s+[a-zåäö]+(?:\s+\d{4})?)?\s*[–-]\s*\d{1,2}\s+[a-zåäö]+\s+\d{4})\s*,?\s*vecka\s+(\d{1,2})\b/gi)];
  if (dates.length!==1) throw Error('Saknad eller tvetydig prisperiod.');
  const [,interval,week]=dates[0];
  const period=parseEdition('Vecka '+week+' · '+interval);
  if (period.start!==editorial.period.start || period.end!==editorial.period.end ||
      Object.hasOwn(editorial,'prices')) throw Error('Kontrollera redaktionens period och undvik dubbla priser.');
  const monday=Date.parse(period.start);
  const previous=weekOf(new Date(monday-7*86400000).toISOString().slice(0,10));
  const rows=clean.split(/\r?\n/).map(line=>line.trim()).filter(line=>line.startsWith('|'))
    .map(line=>line.replace(/^\||\|$/g,'').split('|').map(v=>v.trim()));
  const headers=rows.filter(row=>/^elområde$/i.test(row[0]) && /spotpris/i.test(row[1]));
  const header=headers[0];
  if (headers.length!==1 || header.length!==3 || !/öre\s*\/\s*kwh/i.test(header[1]) ||
    /inkl/i.test(header[1]) || !/exkl(?:usive|\.)\s+moms/i.test(clean) ||
    !new RegExp('^förändring mot (?:vecka 0?'+previous.week+'|föregående vecka)$','i').test(header[2])) {
    throw Error('Kontrollera spotpris, öre/kWh, moms och jämförelsevecka.');
  }
  const i=rows.indexOf(header);
  if (!rows[i+1]?.every(s=>/^:?-{2,}:?$/.test(s))) throw Error('Tabellens skiljerad saknas.');
  const prices=rows.slice(i+2,i+6).map(row=>{
    if (row.length!==3) throw Error('Tre kolumner krävs.');
    const area=/^(SE[1-4])(?:,\s*inklusive Skåne)?$/i.exec(row[0])?.[1].toUpperCase();
    return {area,orePerKWh:parseNumber(row[1]),changePct:parseNumber(row[2],true)};
  });
  if (rows.filter(row=>/^SE\d\b/i.test(row[0])).length!==4) throw Error('Tvetydig pristabell.');
  return validateReport({...editorial,period,prices},now);
}

export function prepareIssue(input,now=new Date()) {
  let weeklyText=input.weeklyText;
  if (Object.hasOwn(input,'latest_result')) {
    const run=input.latest_result;
    if (weeklyText!==undefined || !run || run.is_failure_message!==false ||
        run.content_truncated!==false || typeof run.content_text!=='string' ||
        !run.completed_at || localClock(new Date(run.completed_at)).today!==input.report.publishedOn) {
      throw Error('Ofullständigt körresultat eller fel publiceringsdag.');
    }
    weeklyText=run.content_text;
  }
  const report=weeklyText===undefined ? validateReport(input.report,now) :
    fromWeeklyText(weeklyText,input.report,now);
  const internal=input.internal==null ? null : validateActions(input.internal,report);
  return {report,internal};
}
