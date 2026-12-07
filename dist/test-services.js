(() => {
  'use strict';
  const P=window.Portal;
  const keys=['sales','property','employee'];
  const areaLabels={sales:'Försäljning',move:'Inflyttningsservice',stock:'Fastighetsbestånd',results:'Resultat & ersättning',learn:'Utbildning',employee:'Personalavtal'};
  const byService={sales:['sales','results','learn'],property:['move','stock','results','learn'],employee:['employee']};
  function get(id){
    const org=P.getPartner(id);
    if(!id||!org)return [];
    const saved=P.state.previewServices?.[id];
    if(Array.isArray(saved))return keys.filter(k=>saved.includes(k));
    if(['sales','field'].includes(org.type))return id==='syd'?['sales','property']:['sales'];
    return org.type==='property'?['property']:org.type==='employee'?['employee']:[];
  }
  const has=(id,key)=>get(id).includes(key);
  const limits=services=>[...new Set(services.flatMap(k=>byService[k]||[]))];
  const userLimits=u=>['manager','seller'].includes(u?.role)?limits(get(u.partner)):[];
  function rights(user){
    if(!user?.partner||!['manager','seller'].includes(user.role))return [];
    const available=userLimits(user),record=P.state.partnerUserRights?.[user.id];
    if(record)return record.partner===user.partner?available.filter(k=>record.areas.includes(k)):[];
    const prior=P.state.previewUserServices?.[user.id];
    const base=Array.isArray(prior)?limits(get(user.partner).filter(k=>prior.includes(k))):available;
    return base.filter(k=>user.role==='manager'||['sales','learn'].includes(k));
  }
  function right(k){
    const A=P.prototypeUsers;
    if(A?.internal())return limits(get(P.partner)).includes(k);
    return rights(A?.current()).includes(k);
  }
  function forUser(u){
    const r=rights(u);
    return get(u?.partner).filter(k=>k==='property'?r.some(a=>['stock','move'].includes(a)):r.includes(k));
  }
  const granted=k=>P.prototypeUsers?.internal()?has(P.partner,k):forUser(P.prototypeUsers?.current()).includes(k);
  const admin=()=>P.prototypeUsers?.admin()&&P.role==='internal';
  function persist(updates){
    const before=P.state;
    P.state={...before,...updates};
    if(P.save())return {ok:true};
    P.state=before;
    return {ok:false,error:'Kunde inte spara. Ladda om vid en flikkonflikt.'};
  }
  function set(id,services){
    if(!admin()||!P.getPartner(id)||!Array.isArray(services)||services.some(k=>!keys.includes(k)))return {ok:false,error:'Välj partner och giltiga tjänster som administratör.'};
    if(services.some(k=>(k==='employee')!==(P.getPartner(id).type==='employee')))return {ok:false,error:'Personalavtal kräver en personalpartner.'};
    const scope=limits(services),records={...P.state.partnerUserRights};
    for(const u of P.prototypeUsers.staff(id)){
      const retained=rights(u).filter(k=>scope.includes(k));
      records[u.id]={partner:id,areas:retained};
    }
    return persist({previewServices:{...P.state.previewServices,[id]:[...new Set(services)]},partnerUserRights:records});
  }
  function setRights(id,areas){
    const u=P.prototypeUsers?.users().find(x=>x.id===id);
    if(!admin()||!u?.partner||!Array.isArray(areas)||areas.some(k=>!userLimits(u).includes(k)))return {ok:false,error:'Rättigheterna måste ingå i organisationens tjänster.'};
    return persist({partnerUserRights:{...P.state.partnerUserRights,[id]:{partner:u.partner,areas:[...new Set(areas)]}}});
  }
  function setUser(id,services){
    const u=P.prototypeUsers.users().find(x=>x.id===id);
    if(!u||!Array.isArray(services)||services.some(k=>!get(u.partner).includes(k)))return {ok:false,error:'Ogiltig tjänst.'};
    return setRights(id,limits(services));
  }
  P.testServices={get,has,set,forUser,userLimits,setUser,granted,right,rights,setRights,areaLabels};
})();
