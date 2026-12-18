/* Fristående övergångar för portalens fiktiva avtalsbeställningar. Anroparen
   arbetar mot en privat kopia och sparar hela transaktionen med Portal.save. */
(() => {
  'use strict';
  const L=window.EstateLifecycle,C=window.EstateContracts, copy=v=>JSON.parse(JSON.stringify(v));
  const names={network:'Elnät',trade:'Elhandel'};
  const labels={registered:'Registrerad',approved:'Godkänd',needs_completion:'Behöver kompletteras',confirmation_sent:'Bekräftad · ångerfrist',confirmed:'Bindande',active:'Aktiv',withdrawn:'Ångrad',rejected:'Avvisad'};
  const products=['Rörligt månadspris','Rörligt kvartspris'];
  const plus=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
  const must=(v,t)=>{if(!v)throw Error(t)};
  const nonempty=v=>typeof v==='string'&&v.trim()&&v.trim().length<=200;
  const holidaySunday=y=>{ // Meeus/Jones/Butcher, gregoriansk påskdag.
    const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25);
    const g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4;
    const l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),v=h+l-7*m+114;
    return new Date(Date.UTC(y,Math.floor(v/31)-1,v%31+1)).toISOString().slice(0,10);
  };
  function deadline(date){
    let d=plus(date,14);
    while(true){
      const wd=new Date(d).getUTCDay(),md=d.slice(5),easter=holidaySunday(Number(d.slice(0,4)));
      const off=wd===0||wd===6||['01-01','01-06','05-01','06-06','12-24','12-25','12-26','12-31'].includes(md)
        ||wd===5&&md>='06-19'&&md<='06-25'||[-2,1,39].some(n=>plus(easter,n)===d);
      if(!off)return d;
      d=plus(d,1);
    }
  }
  const fixtureTenants=[
    {key:'K-101',name:'Ari Exempel',email:'ari@kund.example'},
    {key:'K-102',name:'Mio Exempel',email:'mio@kund.example'}
  ];
  function fullmakt(ctx,cmd,tenant,leaseId){
    const ref='FM-'+ctx.newId();
    must(['both','trade','expired','revoked','missing'].includes(cmd.variant),'Välj ett känt fullmaktsunderlag.');
    const signedOn=ctx.day, validTo=cmd.variant==='expired'?plus(ctx.day,-1):plus(ctx.day,90);
    return {id:ref,partner:ctx.partner,agent:ctx.owner,principal:tenant.key,principalName:tenant.name,lease:leaseId,
      point:cmd.point,signedOn,validTo,scope:cmd.variant==='trade'?['trade']:['network','trade'],revoked:cmd.variant==='revoked',signed:cmd.variant!=='missing'};
  }
  function checkAuthority(a,c,day){
    must(a.signed&&!a.revoked&&a.signedOn<=day&&day<=a.validTo&&a.partner===c.partner&&a.agent===c.landlord&&a.principal===c.tenantKey&&a.lease===c.leaseId&&a.point===c.point&&c.parts.every(k=>a.scope.includes(k)),
      'Fullmakten måste vara signerad, giltig och omfatta valda avtalsdelar för rätt hyresgäst och anläggning.');
  }
  function records(s,p){
    s.moveinContracts||={version:1,partners:{}};
    must(s.moveinContracts.version===1&&s.moveinContracts.partners,'Avtalsunderlaget har ett okänt format.');
    return s.moveinContracts.partners[p]||={cases:[],documents:[],inbox:C.empty()};
  }
  function capture(s,r,c,day,kind,order){
    const id=kind==='receipt'?'KV-'+c.id:'BEK-'+order.id;
    if(r.documents.some(d=>d.id===id))return;
    const rows=s.orderWorkspace.orders.filter(o=>o.partner===c.partner&&(order?o.id===order.id:o.sourceMoveinId===c.id));
    r.documents.push(copy({id,type:kind,at:day,caseId:c.id,move:c,customer:rows[0].customerSnapshot,orders:rows}));
  }
  function register(s,ctx,cmd){
    const r=records(s,ctx.partner),registry=ctx.registry;
    const unit=registry.units.find(u=>u.id===cmd.unit),building=registry.buildings.find(b=>b.id===unit?.building);
    must(unit&&building,'Välj en lägenhet i partnerns bestånd.');
    const tenant=ctx.tenants.find(t=>t.key===cmd.tenant);
    must(tenant&&/^\S+@[^\s@]+\.example$/i.test(tenant.email),'Välj en giltig fiktiv hyresgäst i partnerrummet.');
    must(/^\d{18}$/.test(cmd.point),'Ange ett anläggnings-ID med 18 siffror.');
    must(cmd.checked===true,'Kontrollera och markera testfullmakten.');
    const parts=['network','trade'].filter(k=>cmd.parts?.includes(k));
    must(parts.length&&Array.isArray(cmd.parts)&&parts.length===cmd.parts.length,'Välj elnät, elhandel eller båda.');
    const starts=Object.fromEntries(parts.map(k=>[k,cmd.starts?.[k]||cmd.start]));
    const product=parts.includes('trade')?cmd.product:'';
    const leaseId=JSON.stringify([ctx.partner,unit.id,tenant.key]);
    const prior=r.cases.find(c=>c.leaseId===leaseId || (tenant.existingId && c.customerId===tenant.existingId && c.unit===unit.id));
    if(prior){
      must(!ctx.intake,'Hyresförhållandet har redan en beställning. Öppna den i Inflyttningsservice.');
      must(prior.moveDate===cmd.start&&parts.every(k=>(prior.starts?.[k]||prior.moveDate)===starts[k])&&prior.product===product&&prior.point===cmd.point&&prior.variant===cmd.variant&&prior.parts.join()===parts.join(),
        'Det finns redan en annan beställning för hyresförhållandet. Öppna den i ärendelistan.');
      return prior.id;
    }
    must(C.date(cmd.start)&&cmd.start>=ctx.day,'Ange ett giltigt startdatum från affärsdagen.');
    L?.checkPoint(r,unit.id,cmd.point);
    L?.writable(r,unit.id,ctx.day);
    must(parts.every(k=>C.date(starts[k])&&starts[k]>=ctx.day),'Ange ett giltigt datum för varje avtalsdel.');
    must(!r.cases.some(c=>c.unit===unit.id&&c.parts.some(k=>parts.includes(k)&&(c.starts?.[k]||c.moveDate)===starts[k])),'En avtalsdel är redan beställd för lägenheten och startdatumet.');
    must(!r.cases.some(c=>c.point===cmd.point&&c.unit!==unit.id),'Anläggnings-ID hör redan till en annan lägenhet.');
    must(!r.cases.some(c=>c.point!==cmd.point&&c.unit===unit.id),'Lägenheten har redan ett annat anläggnings-ID.');
    const networkOwner=building.networkOwner?.name||cmd.networkOwner?.trim();
    must(nonempty(networkOwner),'Komplettera den fiktiva nätägaren för fastigheten.');
    must(!ctx.intake||!cmd.networkOwner||networkOwner===cmd.networkOwner,'Nätägaren stämmer inte med fastigheten.');
    const a=fullmakt(ctx,cmd,tenant,leaseId);
    const c={id:'INF-'+ctx.newId(),partner:ctx.partner,unit:unit.id,estateUnitId:unit.id,leaseId,tenantKey:tenant.key,point:cmd.point,
      landlord:ctx.owner,address:building.address,apartment:unit.number,city:building.city,networkOwner,product,parts,variant:cmd.variant,
      moveDate:cmd.start,starts,createdAt:ctx.day,authority:a,orderIds:{}};
    if(ctx.intake)Object.assign(c,copy(ctx.intake));
    checkAuthority(a,c,ctx.day);
    const snap=product?ctx.resolvePrice(product):null;
    const w=s.orderWorkspace;
    const matches=w.customers.filter(x=>x.partner===ctx.partner&&(tenant.existingId?x.id===tenant.existingId:x.identifier===tenant.key));
    must(matches.length<=1,'Flera testkunder har samma identifierare. Utred kundkopplingen.');
    let customer=matches[0];
    must(!customer||customer.type==='private'&&customer.name===tenant.name&&customer.email===tenant.email,'Kundregistret och testfullmakten har olika kunduppgifter. Kontrollera kundkopplingen.');
    if(!customer){customer={id:'customer-'+ctx.newId(),partner:ctx.partner,type:'private',identifier:tenant.key,name:tenant.name,email:tenant.email,phone:tenant.phone||'',postalAddress:'',visitAddress:'',createdAt:ctx.day};w.customers.push(customer)}
    c.customerId=customer.id;
    for(const k of parts)c.orderIds[k]=(k==='trade'?'EH-':'EN-')+ctx.newId();
    for(const kind of parts){
      const trade=kind==='trade',tariff=trade?snap:{listId:'testnat-'+building.id+'-v1',version:'1',product:'Lägenhetstariff',currency:'SEK',vat:'inkl. moms',monthly:125,transfer:24,energy:'Energiskatt tillkommer enligt exempelvillkoret',demo:true};
      const id=c.orderIds[kind],o={id,partner:ctx.partner,createdBy:ctx.userId,sellerId:ctx.userId,customerId:customer.id,customerSnapshot:copy(customer),
        sourceMoveinId:c.id,linkedOrderId:c.orderIds[trade?'network':'trade']||null,contractKind:kind,category:trade?'consumer':'network',
        product:trade?product:'Lägenhetstariff',supplier:trade?'Exempelhandel AB':networkOwner,channel:'Fastighetspartner',mandateVerified:true,mandateId:a.id,
        status:'registered',statusHistory:[{status:'registered',at:ctx.day}],registeredAt:ctx.day,createdAt:ctx.day,startDate:starts[kind],requestedStart:starts[kind],
        termType:'rolling',termMonths:'',priceListId:tariff.listId,priceSnapshot:copy(tariff),facilities:[{installationId:cmd.point,annualKwh:'',area:'SE4',network:networkOwner,profile:Array(12).fill('')}],events:[]};
      w.orders.push(o);
    }
    if(!building.networkOwner?.name){const updated=copy(registry);updated.buildings.find(b=>b.id===building.id).networkOwner={name:networkOwner,source:'fictional',updatedAt:ctx.day+'T12:00:00Z'};(s.estateRegistry||={})[ctx.partner]=updated;ctx.registry=updated;}
    // Länka begäran om avslut till respektive inflyttningsorder. Den
    // tidigare ägarens avtal ändras först när ett eget slutbesked registreras.
    if(L){
      const rows=L.snapshot(r,ctx.partner,unit.id,ctx.day).rows;
      const release=parts.filter(k=>rows.some(x=>x.contract.kind===k&&x.contract.holderRole==='landlord'&&
        !['withdrawn','cancelled'].includes(x.contract.lifecycle)&&(!x.contract.endsOn||x.contract.endsOn>=starts[k]))&&
        !L.changes(r,unit.id,ctx.day).some(a=>a.legs.some(l=>l.kind===k&&l.op==='release'&&['pending','missing'].includes(L.latest(l,ctx.day).status))));
      if(release.length){
        const dates=Object.fromEntries(release.map(k=>[k,L.prior(starts[k])]));
        c.releaseId=L.request(s,ctx,r,{unit:unit.id,point:cmd.point,type:'release',parts:release,date:Object.values(dates).sort()[0],
          release:dates,caseId:c.id,orderIds:c.orderIds}).id;
      }
    }
    r.cases.push(c);capture(s,r,c,ctx.day,'receipt');return c.id;
  }
  function existingNetwork(s,ctx,c){
    const unit=ctx.registry.units.find(u=>u.id===c.unit);
    const {fact:f,meta:m={}}=L.evidence(s,ctx.partner,unit,'network',ctx.day);
    return (m.holderRef===c.customerId||m.holderRef===c.tenantKey)&&C.describe(f,{at:ctx.day,meta:m}).source==='facts'&&(!f.endsOn||f.endsOn>=ctx.day);
  }
  function activate(s,ctx,r,c,o){
    const t=ctx.day+'T12:00:00Z',source='Demo-'+o.contractKind,mid='MAP-'+o.id;
    const evt={schemaVersion:'1.0',eventType:'contract.snapshot',eventId:'START-'+o.id,sourceSystem:source,sourceEnvironment:'offline',sourceRecordId:o.id,mappingRef:mid,sourceRevision:'1',occurredAt:t,
      contract:{kind:o.contractKind,sourceContractId:'AV-'+o.id,meteringPointId:c.point,startsOn:ctx.day,endsOn:null,updatedAt:t,sourceUpdatedAt:t,holderRef:o.customerId,holderRole:'tenant',holderName:o.customerSnapshot.name,payerRef:o.customerId,lifecycle:'active',verification:{state:'verified',evidenceType:'business-confirmation',originSystem:source,originRecordId:'BESKED-'+o.id,verifiedAt:t}}};
    const mapping={id:mid,state:'verified',sourceSystem:source,sourceEnvironment:'offline',meteringPointId:c.point,partnerId:ctx.partner,unitId:c.unit,validFrom:c.createdAt,validTo:null};
    const unit=ctx.registry.units.find(u=>u.id===c.unit),k=o.contractKind;
    L.checkPoint(r,c.unit,c.point);
    L.writable(r,c.unit,ctx.day);
    const {fact,meta}=L.evidence(s,ctx.partner,unit,k,ctx.day);
    const active=fact&&(!fact.endsOn||fact.endsOn>=ctx.day);
    const placeholder=meta?.source==='fictional'&&fact?.contractId?.startsWith('DEMO-')&&!r.changes?.some(a=>a.unit===c.unit)&&!s.estateContractFacts?.[ctx.partner]?.[c.unit]?.[k]?.contractId?.startsWith('contract:');
    must(!r.changes?.some(a=>a.unit===c.unit&&a.legs.some(l=>l.kind===k&&['moveout','release'].includes(l.op)&&['pending','missing'].includes(L.latest(l,ctx.day)?.status))),
      'Invänta slutbesked för föregående avtal.');
    must(!(active&&!placeholder)&&!['conflict','withdrawn'].includes(meta?.quality)&&
      !L.overlapping(r.inbox.records.filter(a=>a.unitId===c.unit),k,ctx.day),
      'Avstämning krävs. Kontrollera tidigare avtal och sista giltighetsdag före start.');
    L.remember(s,ctx,r,unit);
    const applied=L.ingest(r,ctx.partner,c.unit,ctx.day,evt,mapping);
    must(applied.outcome==='applied','Leveransbeskedet kunde inte verifieras. Kontrollera anläggningskopplingen.');
    r.inbox=applied.state;
    const p=C.project(r.inbox,{partnerId:ctx.partner,unitId:c.unit,asOf:ctx.day,now:t,lastSuccessfulSyncAt:t});
    must(p.metadata[o.contractKind]?.quality==='verified'&&p.facts[o.contractKind]?.status==='active','Flera avtal eller otillräckligt underlag för lägenheten. Stäm av avtalsuppgifterna före start.');
    const oldFact=s.estateContractFacts?.[ctx.partner]?.[c.unit]?.[o.contractKind];
    must(!oldFact?.updatedAt||oldFact.updatedAt<=t,'En nyare avtalsuppgift finns redan för lägenheten.');
    const exists=!!(s.estateContractFacts?.[ctx.partner]?.[c.unit]||s.estateContractMeta?.[ctx.partner]?.[c.unit]);
    for(const [key,value,base] of [['estateContractFacts',p.facts,'fact'],['estateContractMeta',p.metadata,'meta']]){
      const partnerValues=((s[key]||={})[ctx.partner]||={}),row=(partnerValues[c.unit]||={});
      if(!exists){for(const k of ['network','trade'])if(unit?.contracts?.[k]?.[base])row[k]=copy(unit.contracts[k][base]);}
      row[o.contractKind]=value[o.contractKind];
    }
  }
  const transitions={approved:['registered'],rejected:['registered'],needs_completion:['registered','approved'],registered:['needs_completion'],confirmation_sent:['approved'],confirmed:['confirmation_sent'],withdrawn:['confirmation_sent'],active:['confirmed']};
  function advance(s,ctx,cmd){
    const r=records(s,ctx.partner),o=s.orderWorkspace.orders.find(o=>o.id===cmd.orderId&&o.partner===ctx.partner&&o.sourceMoveinId);
    const c=r.cases.find(c=>c.id===o?.sourceMoveinId);
    must(o&&c,'Inflyttningsordern saknas i det valda partnerrummet.');
    const step=cmd.step;
    must(Object.hasOwn(transitions,step),'Okänt systembesked.');
    if(o.status===step)return o.id;
    must(transitions[step].includes(o.status),'Beskedet passar inte orderns aktuella status.');
    must(ctx.day>=o.statusHistory.at(-1).at.slice(0,10),'Affärsdatum får inte ligga före föregående orderhändelse.');
    if(step==='needs_completion'||step==='registered')must(nonempty(cmd.note),'Ange vad som behöver kompletteras eller vad som har kompletterats.');
    if(step==='approved')o.approvedAt=ctx.day;
    const n=s.orderWorkspace.orders.find(x=>x.id===c.orderIds.network&&x.partner===ctx.partner);
    if(step==='confirmation_sent'){
      checkAuthority(c.authority,c,ctx.day);
      if(o.contractKind==='trade')must(n?['confirmation_sent','confirmed','active'].includes(n.status):existingNetwork(s,ctx,c),'Invänta ett nätbesked för samma hyresgäst före elhandelsbekräftelsen.');
      o.confirmationSentAt=o.agreementOn=o.informationReceivedOn=ctx.day;o.withdrawalUntil=deadline(ctx.day);
      o.startDate=[o.requestedStart,plus(o.withdrawalUntil,1),o.contractKind==='trade'&&n?n.startDate:''].sort().at(-1);
    }
    if(step==='confirmed'){must(ctx.day>o.withdrawalUntil,'Ångerfristen pågår till och med '+o.withdrawalUntil+'.');o.confirmedAt=ctx.day}
    if(step==='withdrawn')must(ctx.day<=o.withdrawalUntil,'Ångerfristen har löpt ut.');
    if(step==='active'){
      must(ctx.day>=o.startDate,'Leveransstarten ligger framåt i tiden.');
      if(o.contractKind==='trade')must((!n||n.status==='active')&&existingNetwork(s,ctx,c),'Invänta aktivt nätavtal för hyresgästen.');
      activate(s,ctx,r,c,o);o.activeAt=ctx.day;
    }
    if(step==='registered')delete o.approvedAt;
    o.status=step;o.statusHistory.push({status:step,at:ctx.day,actor:ctx.userId,...(cmd.note?{note:cmd.note.trim()}: {})});
    if(step==='confirmation_sent')capture(s,r,c,ctx.day,'confirmation',o);
    return o.id;
  }
  window.MoveInContractModel={records,register,advance,deadline,plus,names,labels,transitions,products,fixtureTenants};
})();
