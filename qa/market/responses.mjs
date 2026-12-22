import {sample,time} from './fixtures.mjs';
import {marketResponse} from '../../runtime/server/market-api.mjs';
import {insertIssue} from '../../runtime/server/market-store.mjs';
import {openLocal} from '../../scripts/market-local-db.mjs';

export async function examples() {
  const db=openLocal(), responses={};
  const env={MARKET_STORAGE:'d1',DB:db,MARKET_ACCESS:{
    fetch:async req=>Response.json({allow:req.headers.get('Cookie')==='test=intern'})
  }};
  async function capture(name,now,config=env) {
    const read=async(suffix,headers={})=>{
      const req=new Request('https://test.example/api/market-report.json'+suffix,{headers});
      const res=await marketResponse(req,config,now);
      return {status:res.status,body:await res.json()};
    };
    const summary=await read('?view=summary'),full=await read('');
    const action='?actions=1&issue='+full.body.meta?.id;
    const internal=await read(action,{Cookie:'test=intern'}),denied=await read(action);
    responses[name]={summary,full,internal,denied};
  }
  try {
    await capture('empty',time(0));
    await capture('bad',time(0),{MARKET_REPORT:'{'});
    for (const [i,key] of ['w51','w52','w53','w01'].entries()) {
      if (i===1) await capture('late',time(i));
      const {report,internal}=sample(i);
      await insertIssue(db,report,internal,time(i));
      await capture(key,time(i));
      if (i===1) {
        db.prepare("UPDATE market_reports SET public_json='{' WHERE period_start=?").bind(report.period.start).run();
        await capture('invalid',time(i));
        db.prepare('UPDATE market_reports SET public_json=? WHERE period_start=?')
          .bind(JSON.stringify(report),report.period.start).run();
      }
    }
  } finally { db.close(); }
  return responses;
}
if (process.argv.includes('--json')) console.log(JSON.stringify(await examples()));
