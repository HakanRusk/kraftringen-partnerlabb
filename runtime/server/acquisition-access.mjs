// Endast Sites får fylla i identitetshuvuden. Använd aldrig demokontot som bevis.
export async function employee(req,env) {
  const subject=req.headers.get('oai-authenticated-user-id')?.trim();
  if(!subject || subject.includes(',') || subject.length>256) return false;
  try {
    if(env.ACQUISITION_ACCESS !== undefined) {
      // Separat betrodd bindning. Vid avslag/fel görs ingen lokal reservprövning.
      const res=await env.ACQUISITION_ACCESS.fetch(new Request('https://access.internal/acquisition/read',{
        method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({subject,permission:'acquisition.read'})
      }));
      if(res.status!==200)return false;
      const a=await res.json();
      return a.subject===subject && a.organization==='kraftringen' && a.type==='employee' &&
        a.active===true && a.allow===true;
    }
    // Ett Sites-id för inloggningen kan skilja sig från kontots id i åtkomstlistan.
    // Endast i en ägarprivat sajt och endast för en i förväg utsedd läsare.
    // Explicit id-lista eller åtkomsttjänst stänger denna möjlighet.
    if(env.ACQUISITION_EMPLOYEE_IDS===undefined && env.ACQUISITION_ENROLL_EMAIL){
      const url=new URL(req.url);
      const email=req.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
      if(url.protocol!=='https:' || url.origin!==env.ACQUISITION_PRIVATE_ORIGIN ||
        !email || !/^[^@,\s]+@[^@,\s]+$/u.test(email) ||
        email!==env.ACQUISITION_ENROLL_EMAIL.trim().toLowerCase())return false;
      const pinned=()=>env.DB.prepare('SELECT subject FROM acquisition_reader WHERE slot=1').first();
      let member=await pinned();
      if(!member){
        await env.DB.prepare('INSERT INTO acquisition_reader(slot,subject) VALUES (1,?) ON CONFLICT(slot) DO NOTHING')
          .bind(subject).run();
        member=await pinned();
      }
      return member?.subject===subject;
    }
    const ids=JSON.parse(env.ACQUISITION_EMPLOYEE_IDS||'[]');
    return Array.isArray(ids) && ids.every(v=>typeof v==='string' && v.trim()===v && v!=='*' && v) && ids.includes(subject);
  } catch {return false;}
}

// Tjänsteåtkomst fungerar bara bakom ägarprivat Sites-ingång. Sites förbrukar
// Bearer före Worker. Markören identifierar protokollet, den är ingen nyckel.
// Utan en uttryckligt betrodd ingång stängs denna väg även i lokal utveckling.
export function privateTask(req,env) {
  const url=new URL(req.url);
  return url.protocol==='https:' && url.origin===env.ACQUISITION_PRIVATE_ORIGIN &&
    req.headers.get('x-acquisition-task')==='acquisition-v1' &&
    ['origin','cookie','authorization','sec-fetch-site','sec-fetch-mode','referer',
     'oai-authenticated-user-id','oai-authenticated-user-email','oai-authenticated-user-full-name']
      .every(key=>!req.headers.has(key));
}
