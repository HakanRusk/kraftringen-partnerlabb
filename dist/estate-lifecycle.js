/* Fiktiv avtalsjournal. Alla ändringar görs på transaktionens privata kopia.
   Försäljningsordrar ligger kvar i orderWorkspace. Serviceordrar hör till samma
   partnerrum, anläggning och inkorg men ger ingen provision. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./estate-contracts.js'));
  else root.EstateLifecycle=factory(root.EstateContracts);
})(globalThis,C=>{
  'use strict';
  const kinds=['network','trade'], names={network:'Elnät',trade:'Elhandel'};
  const titles={moveout:'Utflyttning',viewing:'Visningsel',release:'Avslut av visningsel'};
  const must=(v,t)=>{if(!v)throw Error(t)};
  const copy=v=>JSON.parse(JSON.stringify(v));
  const noon=d=>d+'T12:00:00Z';
  const prior=d=>new Date(Date.parse(d)-86400000).toISOString().slice(0,10);
  const scope=(p,u,day)=>({partnerId:p,unitId:u,asOf:day,now:noon(day)});
  const changes=(r,u,day)=> (r?.changes||[]).filter(x=>x.unit===u&&x.createdOn<=day);
  const latest=(leg,day)=>leg.history.filter(h=>h.day<=day).at(-1);
  // Rekonstruera senast kända revision vid valt affärsdatum. Senare besked,
  // inklusive uppsägningar, får inte läcka bakåt när klockan ställs om.
  function snapshot(r,p,u,day){
    const current=new Map((r?.inbox?.records||[]).filter(a=>a.partnerId===p&&a.unitId===u).map(a=>[a.contractId,a]));
    const records=new Map();
    for(const h of r?.inbox?.history||[]){
      if(h.receivedAt.slice(0,10)>day)continue;
      const match=current.get(h.contractId);
      if(match)records.set(h.contractId,{...match,contract:h.event.contract,receivedAt:h.receivedAt,sourceRevision:h.event.sourceRevision});
    }
    const rows=[...records.values()];
    return {...C.project({records:rows},scope(p,u,day)),rows};
  }
  function stored(s,p,u,kind,unit){
    const f=s.estateContractFacts?.[p]?.[u],m=s.estateContractMeta?.[p]?.[u];
    return f||m?{fact:f?.[kind],meta:m?.[kind]}:unit?.contracts?.[kind]||{};
  }
  function evidence(s,p,unit,kind,day){
    const u=unit.id,r=s.moveinContracts?.partners?.[p],raw=stored(s,p,u,kind,unit);
    const snap=snapshot(r,p,u,day),meta=snap.metadata[kind];
    const archived=r?.inbox?.records.some(x=>x.partnerId===p&&x.unitId===u&&x.contract.kind===kind&&x.contractId===raw.fact?.contractId);
    // En nyare eller uttryckligen återkallad CRM-uppgift får inte döljas av demot.
    if(!archived&&raw.meta?.source!=='fictional'&&raw.fact?.updatedAt?.slice(0,10)>day)return {};
    if(!archived&&raw.meta?.source!=='fictional'&&
      (['withdrawn','conflict'].includes(raw.meta?.quality)||raw.fact?.updatedAt>snap.facts[kind]?.updatedAt))return raw;
    if(meta.quality!=='missing')return {fact:snap.facts[kind],meta:{...meta,source:'fictional',stale:false}};
    if(archived){
      const base=r.baselines?.[u]?.[kind];
      return base?.meta?.source!=='fictional'&&base?.fact?.updatedAt?.slice(0,10)>day?{}:base||{};
    }
    return raw;
  }
  function remember(s,ctx,r,unit){
    const p=ctx.partner,u=unit.id;
    if(r.baselines?.[u])return;
    const base={};
    for(const k of kinds){
      const v=stored(s,p,u,k,unit);
      if(!r.inbox.records.some(x=>x.partnerId===p&&x.unitId===u&&x.contractId===v.fact?.contractId))base[k]=copy(v);
    }
    (r.baselines||={})[u]=base;
  }
  function pointFor(r,u){
    return r?.cases?.find(c=>c.unit===u)?.point||r?.changes?.find(c=>c.unit===u)?.point||
      r?.inbox?.records.find(a=>a.unitId===u)?.meteringPointId||({a1:'735999000000000101',a2:'735999000000000103',b1:'735999000000000102'})[u]||'';
  }
  function checkPoint(r,u,point){
    must(typeof point==='string'&&/^\d{18}$/.test(point),'Ange ett fiktivt anläggnings-ID med 18 siffror.');
    for(const a of [...r.cases,...r.changes||[],...r.inbox.records]){
      must(((a.unit||a.unitId)===u)===((a.point||a.meteringPointId)===point),'Anläggning och lägenhet stämmer inte överens.');
    }
  }
  function writable(r,u,day){
    must(C.date(day)&&!(r.changes||[]).some(a=>a.unit===u&&a.legs.some(l=>l.history.at(-1).day>day))&&
      !r.inbox.records.some(a=>a.unitId===u&&a.receivedAt.slice(0,10)>day)&&
      !r.cases.some(c=>c.unit===u&&c.createdAt>day),'Senare händelser finns. Flytta fram affärsdatumet innan du sparar.');
  }
  function request(s,ctx,r,cmd){
    const {partner,day,owner}=ctx,{type,point,date,unit:u}=cmd;
    const unit=ctx.registry.units.find(a=>a.id===u);
    must(unit&&Object.hasOwn(titles,type),'Välj en lägenhet och en giltig åtgärd.');
    checkPoint(r,u,point);writable(r,u,day);
    must(C.date(date)&&date>=day,'Välj affärsdatum eller senare.');
    const a={id:'FT-'+ctx.newId(),type,partner,unit:u,point,date,createdOn:day,actor:ctx.userId,
      owner,caseId:cmd.caseId||null,retryOf:cmd.retry||null,legs:[],warnings:[]};
    must(!cmd.retry||!r.changes?.some(x=>x.retryOf===cmd.retry),'Den avvisade delen är redan ombeställd.');
    const ops=type==='moveout'?['moveout',...(cmd.viewing?['viewing']:[])]:[type];
    for(const op of ops)for(const kind of kinds){
      if(cmd.parts&&!cmd.parts.includes(kind))continue;
      if(cmd.retry&&!(r.changes||[]).some(a=>a.unit===u&&a.legs.some(l=>l.id===cmd.retry&&l.op===op&&l.kind===kind&&latest(l,day)?.status==='rejected')))continue;
      const start=op==='viewing',role=op==='moveout'?'tenant':'landlord';
      const when=cmd[op]?.[kind]||date;
      must(C.date(when)&&when>=day,'Kontrollera önskat datum för '+names[kind]+'.');
      const existing=changes(r,u,day).flatMap(x=>x.legs).filter(l=>l.kind===kind&&l.op===op);
      must(!existing.some(l=>['pending','missing'].includes(latest(l,day).status)||
        (l.when===when&&latest(l,day).status!=='rejected')),names[kind]+' har redan en motsvarande beställning.');
      const {fact,meta}=evidence(s,partner,unit,kind,day);
      const known=C.describe(fact,{at:day,meta,legacy:!meta}).source!=='unknown';
      const active=known&&(!fact.endsOn||fact.endsOn>=day);
      const future=snapshot(r,partner,u,day).rows.filter(x=>x.contract.kind===kind&&x.contract.startsOn>day&&!['cancelled','withdrawn'].includes(x.contract.lifecycle));
      const planned=op==='release'?future.find(x=>x.contract.holderRole==='landlord'):null;
      const target=planned?.contractId||(active&&meta?.holderRole===role?fact.contractId:null);
      if(start){
        if(active&&(!fact.endsOn||fact.endsOn>=when)||future.some(x=>!x.contract.endsOn||x.contract.endsOn>=when))
          a.warnings.push(names[kind]+': risk för överlapp från '+when+(fact?.endsOn?' till '+fact.endsOn:'')+'. Stäm av före start.');
      }else if(!target)a.warnings.push(names[kind]+': avtalspart eller avtal saknas. Komplettera före avslut.');
      a.legs.push({id:'DEL-'+ctx.newId(),kind,op,when,target,holderRef:start?partner:planned?.contract.holderRef||meta?.holderRef||null,
        payerRequested:start?partner:null,linkedOrderId:cmd.orderIds?.[kind]||null,history:[{day,status:'pending',actor:ctx.userId}]});
    }
    must(a.legs.length,'Välj minst en avtalsdel.');
    for(const l of a.legs)l.siblingId=a.legs.find(b=>b.op===l.op&&b.kind!==l.kind)?.id||null;
    remember(s,ctx,r,unit);
    (r.changes||=[]).push(a);
    return a;
  }
  function mappings(r,p){
    return [...new Map(r.inbox.records.map(a=>[a.mappingRef,{id:a.mappingRef,state:'verified',partnerId:p,unitId:a.unitId,
      meteringPointId:a.meteringPointId,sourceSystem:JSON.parse(a.recordKey)[0],sourceEnvironment:JSON.parse(a.recordKey)[1],validFrom:'0001-01-01',validTo:null}])).values()];
  }
  function ingest(r,p,u,day,evt,map){
    const all=mappings(r,p).filter(m=>m.id!==map.id);
    must(map.partnerId===p&&map.unitId===u,'Beskedet tillhör ett annat objekt.');
    const result=C.ingest(r.inbox,evt,[...all,map],{asOf:day,receivedAt:noon(day)});
    r.inbox=result.state;
    return result;
  }
  function overlapping(rows,kind,from,until=null,except=null){
    return rows.some(x=>x.contractId!==except&&x.contract.kind===kind&&!['cancelled','withdrawn'].includes(x.contract.lifecycle)&&
      (!until||x.contract.startsOn<=until)&&(!x.contract.endsOn||x.contract.endsOn>=from));
  }
  function decide(s,ctx,r,cmd){
    const {partner:p,day,userId}=ctx;
    const a=r.changes?.find(x=>x.partner===p&&x.legs.some(l=>l.id===cmd.id));
    const unit=ctx.registry.units.find(u=>u.id===a?.unit);
    must(a&&unit,'Beställningen saknas i partnerrummet.');
    writable(r,a.unit,day);checkPoint(r,a.unit,a.point);
    const l=a.legs.find(x=>x.id===cmd.id),last=latest(l,day),start=l.op==='viewing',kind=l.kind;
    if(last.status===cmd.status&&last.date===cmd.date&&last.ref===cmd.ref&&(!start||last.payerRef===cmd.payer))return last;
    must(['pending','missing'].includes(last.status),'Beställningen har redan ett slutligt besked.');
    const log=(status,note,extra={})=>{
      const h={day,status,note,actor:userId,...extra};l.history.push(h);return h;
    };
    if(['missing','rejected'].includes(cmd.status))return log(cmd.status,cmd.status==='missing'?'Ofullständigt besked. Inväntar komplettering.':'Avvisad av testsystemet.');
    must(cmd.status==='verified','Okänt besked.');
    const ref=cmd.ref?.trim(),date=cmd.date;
    if(!ref||ref.length>100||!C.date(date)||start&&cmd.payer!==p)return log('missing','Datum, beskedsreferens eller bekräftad betalare saknas.');
    must(!r.inbox.history.some(h=>h.event.contract.verification.originRecordId===ref),'Beskedsreferensen är redan använd.');
    const {fact,meta}=evidence(s,p,unit,kind,day);
    const snap=snapshot(r,p,a.unit,day),old=!start&&snap.rows.find(x=>x.contractId===l.target);
    if(start){
      must(!r.changes.some(x=>x.unit===a.unit&&x.legs.some(v=>v.op==='moveout'&&v.kind===kind&&['pending','missing'].includes(latest(v,day)?.status))),
        'Invänta slutbeskedet för hyresgästens avtal.');
      must(date>=a.createdOn,'Avtalet kan inte starta före beställningen.');
      must(!['conflict','withdrawn','tenant_managed'].includes(meta?.quality)&&
        !overlapping(snap.rows,kind,date)&&!(fact&&(!fact.endsOn||fact.endsOn>=date)),
        'Överlapp eller osäkert slutdatum. Bekräfta föregående avslut eller rätta startdatumet.');
    }else{
      const role=l.op==='moveout'?'tenant':'landlord';
      must(!['conflict','withdrawn'].includes(meta?.quality)&&
        (!fact||fact.contractId===l.target||old?.contract.startsOn>day)&&l.target&&l.holderRef&&((old&&old.contract.holderRole===role&&old.contract.holderRef===l.holderRef)||
        (fact?.contractId===l.target&&meta?.quality==='verified'&&meta.holderRole===role&&meta.holderRef===l.holderRef)),
        'Verifierad koppling till tidigare avtal saknas. Avtalet har inte ändrats.');
      must(!fact?.endsOn||fact.contractId!==l.target||date<=fact.endsOn,'Senare slut kräver ett särskilt rättelsebesked.');
      must(date>=(old?.contract.startsOn||meta?.startsOn)&&date>=a.createdOn,'Slutdatum ligger före avtalet eller beställningen.');
      must(!overlapping(snap.rows,kind,date,date,l.target),'Slutdatum överlappar ett annat avtal.');
    }
    const t=noon(day),[sourceSystem,sourceEnvironment,sourceRecordId]=old?JSON.parse(old.recordKey):['Fastighet-'+kind,'offline',l.id];
    const map={id:old?.mappingRef||'MAP-'+l.id,state:'verified',sourceSystem,sourceEnvironment,meteringPointId:a.point,
      partnerId:p,unitId:a.unit,validFrom:a.createdOn,validTo:null};
    const contract=old?copy(old.contract):{kind,meteringPointId:a.point,sourceContractId:start?'AV-'+l.id:l.target,
      holderRole:start?'landlord':meta.holderRole,holderName:start?a.owner:meta.holderName,holderRef:l.holderRef,
      payerRef:start?cmd.payer:meta.payerRef,startsOn:start?date:meta.startsOn};
    // Ett slutbesked för ett äldre testavtal styrker inte dess betalare.
    if(!contract.payerRef)contract.payerRef='unknown';
    Object.assign(contract,{endsOn:start?null:date,lifecycle:start?'active':'termination_scheduled',sourceUpdatedAt:t,updatedAt:t,
      verification:{state:'verified',evidenceType:'business-confirmation',originSystem:sourceSystem,originRecordId:ref,verifiedAt:t}});
    const evt={schemaVersion:'1.0',eventType:'contract.snapshot',eventId:'SVAR-'+ctx.newId(),sourceSystem,sourceEnvironment,sourceRecordId,
      sourceRevision:old?String(BigInt(old.sourceRevision)+1n):'1',occurredAt:t,mappingRef:map.id,contract};
    const result=ingest(r,p,a.unit,day,evt,map);
    if(result.outcome!=='applied')return log('missing','Kontrollera systembeskedet · '+(result.code||result.outcome));
    return log('verified','Bekräftat',{ref,date,contractId:C.contractId(evt),payerRef:contract.payerRef});
  }
  function status(r,a,l,day){
    const h=latest(l,day);
    if(!h)return '';
    if(h.status!=='verified')return {pending:'Inväntar besked',missing:'Behöver kompletteras',rejected:'Avvisad'}[h.status];
    if(l.op!=='viewing')return (day>h.date?'Avslutat ':'Uppsagt · gäller till ')+h.date;
    const snap=snapshot(r,a.partner,a.unit,day),row=snap.rows.find(x=>x.contractId===h.contractId);
    if(!row||['withdrawn','cancelled'].includes(row.contract.lifecycle))return 'Kontrollera avtalsunderlaget';
    if(row.contract.endsOn&&day>row.contract.endsOn)return 'Avslutat '+row.contract.endsOn;
    if(day<h.date)return 'Bekräftat från '+h.date;
    return snap.facts[l.kind]?.contractId===h.contractId?'Aktivt från '+h.date:'Motstridiga besked';
  }
  function physical(s,p,u,day,key){
    const rows=s[key]?.[p]?.[u]||[];
    return rows.filter(x=>C.date(x.effectiveOn)&&x.effectiveOn<=day&&C.timestamp(x.recordedAt)&&x.recordedAt.slice(0,10)<=day&&x.source)
      .sort((a,b)=>a.effectiveOn.localeCompare(b.effectiveOn)||a.recordedAt.localeCompare(b.recordedAt)).at(-1);
  }
  function record(s,ctx,cmd){
    const {partner:p,day}=ctx,{unit:u,status,effectiveOn,ref}=cmd;
    const supply=cmd.type==='supply',key=supply?'estateSupply':'estateOccupancy';
    must(ctx.registry.units.some(a=>a.id===u)&&C.date(effectiveOn)&&effectiveOn<=day&&ref?.trim()&&ref.length<=100,'Ange lägenhet, referens och faktiskt datum senast på affärsdagen.');
    must((supply?['connected','disconnected','unknown']:['occupied','vacant','unknown']).includes(status),'Ogiltigt fysiskt besked.');
    const list=(((s[key]||={})[p]||={})[u]||=[]);
    const old=list.find(x=>x.ref===ref.trim());
    if(old){must(old.effectiveOn===effectiveOn&&old.status===status,'Referensen har ett annat innehåll.');return old;}
    must(!list.some(x=>x.recordedAt?.slice(0,10)>day),'Senare besked finns. Flytta fram affärsdatumet.');
    const row={effectiveOn,recordedAt:noon(day),status,source:supply?'nätägare-test':'förvaltare-test',ref:ref.trim(),actor:ctx.userId};
    list.push(row);return row;
  }
  return {request,decide,record,physical,snapshot,status,changes,evidence,remember,latest,pointFor,checkPoint,writable,ingest,overlapping,prior,names,titles,kinds};
});
