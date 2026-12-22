import {readFileSync} from 'node:fs';
import {openLocal} from './market-local-db.mjs';
import {prepareIssue} from '../runtime/server/market-import.mjs';
import {insertIssue} from '../runtime/server/market-store.mjs';
import {metadata} from '../runtime/server/market-format.mjs';

// Ingen nätåtkomst. Syntax: node scripts/market-import.mjs underlag.json lokal.sqlite [veckotext.md]
const [input,path,weekly]=process.argv.slice(2);
if (!input || !path) throw Error('Ange underlag.json och en lokal databasfil.');
process.umask(0o077);
const raw=JSON.parse(readFileSync(input,'utf8'));
if (weekly) {
  const value=readFileSync(weekly,'utf8');
  if (weekly.endsWith('.json')) raw.latest_result=JSON.parse(value);
  else raw.weeklyText=value;
}
const {report,internal}=prepareIssue(raw);
const db=openLocal(path);
try {
  const result=await insertIssue(db,report,internal);
  console.log(metadata(report).id,result);
} finally { db.close(); }
