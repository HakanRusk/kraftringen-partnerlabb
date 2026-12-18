/* Spela upp originalets externa besked mot samma funktioner som i portalen.
   Endast lokala kopior. Den externa inflyttningen är inget säljflöde. */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./estate-contracts.js'),require('./estate-lifecycle.js'),require('./estate-contract-scenario.js'));
  else root.EstateReplay=factory(root.EstateContracts,root.EstateLifecycle,root.EstateContractScenario);
})(globalThis,(C,L,S)=>{
  'use strict';
  function at(index){
    if(!Number.isInteger(index)||!S.steps[index])throw Error('Ogiltigt steg.');
    const [map]=S.mappings,p=map.partnerId,u=map.unitId,point=map.meteringPointId;
    const r={cases:[],inbox:C.empty()},s={moveinContracts:{partners:{[p]:r}}};
    let seq=0,occupancy,requests,moveout,viewing,release;
    const ctx={partner:p,registry:{units:[{id:u}]},owner:'Exempelfastigheter AB',userId:'test',newId:()=>String(++seq)};
    const request=(type,date,extra={})=>L.request(s,ctx,r,{unit:u,type,point,date,...extra});
    const physical=(type,status)=>L.record(s,ctx,{type,unit:u,status,ref:'TEST-'+type+ctx.day,effectiveOn:ctx.day});
    for(const [i,step] of S.steps.slice(0,index+1).entries()){
      const day=ctx.day=step.day;
      if(step.occupancy){occupancy=step.occupancy;physical('occupancy',i===5?'vacant':'occupied')}
      requests=step.requests||requests;
      if(i===1)moveout=request('moveout','2026-12-01',{moveout:{trade:'2026-11-30',network:'2026-12-02'}});
      if(i===2)viewing=request('viewing','2026-12-01');
      if(i===6)physical('supply','connected');
      if(i===8){
        const c={id:'EXT-2',unit:u,point,createdAt:day,moveDate:'2026-12-15',orderIds:{trade:'trade-t2',network:'network-t2'}};
        r.cases.push(c);
        release=request('release',L.prior(c.moveDate),{caseId:c.id,orderIds:c.orderIds});
      }
      for(const evt of step.events){
        const c=evt.contract;
        if(c.holderRole==='tenant'&&!c.endsOn){
          if(i&&r.cases[0]?.orderIds[c.kind]!==evt.sourceRecordId)throw Error('Fel extern inflyttningsorder.');
          const result=L.ingest(r,p,u,day,evt,map);
          if(result.outcome!=='applied')throw Error(result.code||result.outcome);
        }else{
          const a=c.holderRole==='tenant'?moveout:c.endsOn?release:viewing;
          const leg=a.legs.find(x=>x.kind===c.kind);
          const answer=L.decide(s,ctx,r,{id:leg.id,status:'verified',date:c.endsOn||c.startsOn,
            payer:c.payerRef==='landlord'?p:c.payerRef,ref:c.verification.originRecordId});
          if(answer.status!=='verified')throw Error(answer.note);
        }
      }
    }
    const step=S.steps[index];
    return {...step,occupancy,requests,...L.snapshot(r,p,u,step.day),changes:r.changes||[],
      connection:L.physical(s,p,u,step.day,'estateSupply'),resident:L.physical(s,p,u,step.day,'estateOccupancy')};
  }
  return {at};
});
