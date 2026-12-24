// Matcha senaste versionen för varje vecka. Använd ren text och svenska tecken.
export const topics={seo:'SEO/AEO AI-svar sök',ads:'Annonsering',affiliate:'Affiliateförsäljning jämförelsesajter',flow:'Digitala avtalsflöden'};
const norm=s=>s.normalize('NFC').toLocaleLowerCase('sv-SE').replace(/\s+/gu,' ').trim();
export function matches(report,q='',category=''){
  if(category && !report[category])return false;
  if(!q)return true;
  const text=[report.id,report.start,report.end,report.publishedOn,
    report.id==='start'?'Startbild':'Vecka '+Number(report.id.slice(-2))];
  if(!category)text.push(report.headline,report.summary,...report.actions.flatMap(a=>[a.owner,a.task,a.metric]));
  for(const key of category?[category]:Object.keys(topics)){
    const s=report[key];
    if(s)text.push(topics[key],s.status,s.observation,s.example,s.implication,...s.sources.flatMap(x=>[x.title,x.url]));
  }
  const combined=norm(text.join(' '));
  return norm(q).split(' ').every(term=>combined.includes(term));
}
