import {existsSync} from 'node:fs';
import {openLocal} from './market-local-db.mjs';
import {latestIssue} from '../runtime/server/market-store.mjs';

// Bara validerad partnerdata får gå till standardutmatningen.
const file=process.argv[2];
if (!file || !existsSync(file)) throw Error('Ange en befintlig lokal databas.');
const db=openLocal(file);
try {
  const result=await latestIssue({MARKET_STORAGE:'d1',DB:db},new Date());
  if (!result || result.meta.fallback) throw Error('Ingen godkänd aktuell rad för export.');
  if (result.meta.stale) console.error('OBS. Försenad utgåva '+result.meta.id);
  console.log(JSON.stringify(result.report,null,2));
} finally { db.close(); }
