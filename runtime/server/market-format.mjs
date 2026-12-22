// Delat datakontrakt. Inga beroenden till Portal, databas eller lokal demoklocka.
const day = 86400000;
const stockholm = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Stockholm', year:'numeric', month:'2-digit', day:'2-digit',
  hour:'2-digit', hourCycle:'h23'
});
const months = 'januari februari mars april maj juni juli augusti september oktober november december'.split(' ');
export const kinds = Object.freeze({
  fact:'Fakta', decision:'Beslut', proposal:'Förslag', forecast:'Extern prognos',
  analysis:'Egen analys', unchanged:'Inga nya besked', legacy:'Rapportavsnitt'
});

function check(ok, field) {
  if (!ok) throw new TypeError('Ogiltigt rapportfält · ' + field);
}
function shape(obj, fields) {
  const keys = fields.split(' ');
  check(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj,k)), fields);
}
function label(value, max=240) {
  check(typeof value === 'string' && value.trim() && value.length <= max &&
    !/[\u0000-\u0008\u000b-\u001f\ue200-\ue202]/u.test(value), 'text');
}
function list(values, max, min=1) {
  check(Array.isArray(values) && values.length >= min && values.length <= max, 'lista');
}
function date(value) {
  check(typeof value === 'string' && /^\d{4}-\d\d-\d\d$/.test(value), 'datum');
  const ms = Date.parse(value + 'T00:00:00Z');
  check(Number.isFinite(ms) && iso(ms) === value, 'datum');
  return ms;
}
function iso(ms) { return new Date(ms).toISOString().slice(0,10); }
export function localClock(now = new Date()) {
  const p = Object.fromEntries(stockholm.formatToParts(now).map(t => [t.type,t.value]));
  const today = [p.year,p.month,p.day].join('-');
  const weekday = (new Date(today).getUTCDay()+6)%7;
  // Måndag kl 08 i Stockholm förväntas föregående avslutade vecka.
  const due = date(today) - (weekday + (weekday===0 && +p.hour<8 ? 14 : 7))*day;
  return {today, expectedStart:iso(due)};
}
export function weekOf(start) {
  const ms = date(start);
  check(new Date(ms).getUTCDay() === 1,'måndag');
  const thursday = ms + 3*day;
  const isoYear = new Date(thursday).getUTCFullYear();
  const week = 1 + Math.floor((thursday-Date.UTC(isoYear,0,1))/(7*day));
  const key = isoYear + '-W' + String(week).padStart(2,'0');
  return {isoYear,week,key,end:iso(ms+6*day)};
}
function range(start,end) {
  const [a,b,c] = start.split('-').map(Number);
  const [x,y,z] = end.split('-').map(Number);
  return c + (a===x && b===y ? '' : ' '+months[b-1]) + (a===x ? '' : ' '+a) +
    '–' + z + ' ' + months[y-1] + ' ' + x;
}
export function metadata(r, now, fallback=false) {
  const {start,end} = r.period;
  const {week,isoYear,key} = weekOf(start);
  const {expectedStart} = localClock(now);
  return {id:key+'-r'+r.revision,week,isoYear,edition:'Vecka '+week+' · '+range(start,end),
    expectedStart,stale:start<expectedStart,fallback};
}
export function validateReport(r, now=new Date()) {
  shape(r, 'schemaVersion revision period publishedOn headline intro prices notes priceSourceId sources sections');
  check(r.schemaVersion===1 && Number.isSafeInteger(r.revision) && r.revision>0, 'version');
  shape(r.period,'start end');
  check(weekOf(r.period.start).end===r.period.end,'period');
  date(r.publishedOn);
  check(r.publishedOn>r.period.end && r.publishedOn<=localClock(now).today,'publiceringsdatum');
  label(r.headline); label(r.intro,3000); label(r.notes,3000);
  list(r.prices,4,4);
  const areas = new Set(['SE1','SE2','SE3','SE4']);
  for (const p of r.prices) {
    shape(p, 'area orePerKWh changePct');
    check(areas.delete(p.area), 'elområde');
    for (const n of [p.orePerKWh,p.changePct]) {
      check(Number.isFinite(n) && Math.abs(n)<1e9 && Number(n.toFixed(4))===n, 'pris/förändring');
    }
  }
  list(r.sources,40);
  const ids = new Set();
  for (const source of r.sources) {
    shape(source,'id label url');
    label(source.label); label(source.url,2048); label(source.id,40);
    check(/^[A-Za-z0-9_-]+$/.test(source.id) && !ids.has(source.id),'käll-id');
    ids.add(source.id);
    const u = new URL(source.url);
    check(/^https:\/\/[^\s\\]+$/i.test(source.url) && u.protocol==='https:' && !u.username && !u.password,'källa');
  }
  check(ids.has(r.priceSourceId),'priskälla');
  list(r.sections,32);
  for (const s of r.sections) {
    shape(s,'kind title text sourceIds');
    check(typeof s.kind==='string' && Object.hasOwn(kinds,s.kind),'avsnitt');
    label(s.title); label(s.text,6000);
    list(s.sourceIds,40,['analysis','legacy'].includes(s.kind)?0:1);
    check(s.sourceIds.every(id=>ids.has(id)) && new Set(s.sourceIds).size===s.sourceIds.length,'källhänvisning');
  }
  return r;
}
export function validateActions(privatePart, report) {
  shape(privatePart,'schemaVersion periodStart revision publishedOn actions');
  check(privatePart.schemaVersion===1 && privatePart.periodStart===report.period.start &&
    privatePart.revision===report.revision && privatePart.publishedOn===report.publishedOn,'rekommendationernas utgåva');
  list(privatePart.actions,3,3);
  for (const value of privatePart.actions) label(value,3000);
  return privatePart;
}

// Konvertera svenska tabellvärden utan att göra tomma fält till noll.
export function parseNumber(value, percent=false) {
  if (typeof value==='number') return value;
  check(typeof value==='string','tal');
  const str = value.trim().replace(/^−/,'-').replace(',','.');
  check((percent ? /^[+-]?\d+(?:\.\d{1,4})?\s*%$/ : /^[+-]?\d+(?:\.\d{1,4})?$/).test(str),'tal/enhet');
  return Number(str.replace('%','').trim());
}
function swedishDate(d,m,y) {
  const value = y+'-'+String(months.indexOf(m.toLowerCase())+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  date(value);
  return value;
}
export function parseEdition(edition) {
  const match = /^Vecka\s+(\d{1,2})\s*[·,]\s*(\d{1,2})(?:\s+([a-zåäö]+)(?:\s+(\d{4}))?)?\s*[–-]\s*(\d{1,2})\s+([a-zåäö]+)\s+(\d{4})$/i.exec(edition);
  check(match, 'veckobeteckning');
  const [,w,a,m,y,b,n,z] = match;
  const start = swedishDate(a,m||n,y||z);
  const end = swedishDate(b,n,z);
  const actual = weekOf(start);
  check(actual.week===Number(w) && actual.end===end,'veckobeteckning');
  return {start,end};
}
// Kompatibilitet med PR 150. Endast specificerade publika fält förs vidare.
export function readPublic(value, now) {
  if (Object.hasOwn(value,'schemaVersion')) return validateReport(value,now);
  const {date:stamp,edition,headline,intro,notes} = value;
  let publishedOn = stamp;
  const d = /^(?:Publicerad\s+)?(\d{1,2})\s+([a-zåäö]+)\s+(\d{4})$/i.exec(stamp);
  if (d) publishedOn=swedishDate(...d.slice(1));
  const prices = value.prices.map(([area,price,delta])=>({
    area,orePerKWh:parseNumber(price),changePct:parseNumber(delta,true)
  }));
  const sources = value.sources.map(([label,url],i)=>({id:'s'+i,label,url}));
  const sections = value.sections.map(([group,title,text,refs=[]])=>({
    kind:'legacy',title:[group,title].filter(Boolean).join(' · '),text,
    sourceIds:(refs??[]).map(i=>{check(Number.isInteger(i),'källindex');return 's'+i;})
  }));
  return validateReport({schemaVersion:1,revision:1,period:parseEdition(edition),publishedOn,
    headline,intro,notes,prices,priceSourceId:'s0',sources,sections},now);
}
