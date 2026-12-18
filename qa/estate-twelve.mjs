import assert from 'node:assert/strict';
import S from '../dist/estate-contract-scenario.js';
import R from '../dist/estate-replay.js';
import L from '../dist/estate-lifecycle.js';
assert.equal(S.steps.length,12);
const original=JSON.stringify(S.steps);
for(const [i,step] of S.steps.entries()){
  const x=R.at(i),expected=S.at(i);
  for(const k of L.kinds){
    const ref=expected.metadata[k];
    assert.equal(x.facts[k].status,expected.facts[k].status);
    assert.equal(x.facts[k].endsOn,expected.facts[k].endsOn);
    for(const key of ['holderRole','holderName','quality','startsOn','currentContractVerified'])
      assert.equal(x.metadata[k][key],ref[key],step.title+' · '+k+' · '+key);
    assert.equal(x.metadata[k].payerRef,ref.payerRef==='landlord'?'estate1':ref.payerRef);
  }
  assert.equal(x.resident.status,i<5||i===11?'occupied':'vacant');
  assert.equal(x.connection?.status,i<6?undefined:'connected');
  assert.equal(x.changes.length,i<1?0:i<2?1:i<8?2:3);
  assert.equal(x.rows.length,expected.state.records.length);
  if(i>=2){
    const a=x.changes[1];
    assert.equal(a.warnings.length,1);assert.match(a.warnings[0],/Elnät/);
    const replies=Object.fromEntries(a.legs.map(l=>[l.kind,L.latest(l,step.day)]));
    assert.equal(replies.trade.date,i<3?undefined:'2026-12-01');
    assert.equal(replies.network.date,i<6?undefined:'2026-12-03');
  }
  if(i>=8){
    const a=x.changes[2];
    assert.equal(a.legs.filter(l=>L.latest(l,step.day).status==='verified').length,i<9?0:i===9?1:2);
  }
  console.log('PASS '+(i+1)+'/12 · '+step.day+' · '+step.title);
}
assert.equal(JSON.stringify(S.steps),original);
