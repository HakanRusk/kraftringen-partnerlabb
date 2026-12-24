// Endast lokala övningar. Inga nyheter, utfall eller verkliga branschkällor.
const make=(week,start,end,publishedOn,headline,summary,stories,tests)=>{
  const report={id:'2026-W'+week,start,end,publishedOn,headline,summary,schemaVersion:2};
  for(const [key,[observation,example,implication,name,status='exempel']] of Object.entries(stories)){
    report[key]={status,observation,example,implication,sources:[
      {title:name+' · '+end+' (övningskälla)',url:'https://example.org/ovning/'+week+'/'+key}
    ]};
  }
  report.actions=tests.map(([owner,task,metric])=>({owner,task,metric}));
  return report;
};
const w51=make(51,'2026-12-14','2026-12-20','2026-12-21',
  'Visa hela priset före signering',
  'En kund som jämför elavtal behöver förstå både månadsavgiften och kostnaden per kWh. Låt samma prisexempel följa med från sökresultat till signering.',
  {
    seo:['I övningen söker en lägenhetskund efter vad ett rörligt elavtal kostar per månad.',
      'Exempelsidan visar hur 2 000 kWh per år påverkar kostnaden. Antaganden om pris och elområde står intill beloppet.',
      'Lägg ett kort svar före prisräknaren. Skriv vilka avgifter som ingår och vad som tillkommer.','Sökstudie för lägenheter'],
    ads:['Två exempelannonser för rörligt elpris leder till samma startsida trots att de gäller olika boendeformer.',
      'En villaägare måste själv hitta rätt förbrukningsprofil efter klicket.',
      'Prova en länk som öppnar prisräknaren med rätt boendeform. Låt kunden ändra förvalet.','Annonstest för rörligt pris'],
    affiliate:['En fiktiv jämförelsetjänst visar påslaget först och lägger månadsavgiften i en fotnot.',
      'Kunden kan uppfatta ett lägre påslag som ett lägre totalpris.',
      'Ge partnern ett fullständigt, daterat exempel och jämför det varje vecka med erbjudandet på vår egen webb.','Jämförelse av prislistor'],
    flow:['I testflödet syns månadsavgiften i prisräknaren men försvinner i sista steget.',
      'Kunden behöver gå tillbaka för att kontrollera avgiften innan BankID öppnas.',
      'Visa vald produkt, beräknad månadskostnad och villkorslänk tillsammans precis före signering.','Mobiltest av signeringssteget']
  },[
    ['Webbteamet','Visa en sammanräknad månadskostnad precis före BankID. Testa mot dagens prisrad.','Giltiga avtal per påbörjad signering.'],
    ['Sök och innehåll','Besvara prisfrågan med ett räkneexempel för lägenhet ovanför prisräknaren.','Giltiga avtal per besök från organisk sökning.'],
    ['Marknad','Låt villaannonsen öppna prisräknaren med villa vald. Jämför med startsidan.','Annonskostnad per giltigt webbavtal.']
  ]);
const w50=make(50,'2026-12-07','2026-12-13','2026-12-14',
  'Gör flyttdatumet tydligt från första klicket',
  'Vid en flytt behöver kunden veta när elen kan börja levereras. Pröva att fråga efter inflyttningsdag före produktvalet.',
  {
    seo:['En sökning om el vid flytt rymmer två frågor. När behöver jag teckna avtal och vem ordnar elnätet?',
      'En fiktiv flyttguide besvarar frågorna var för sig.','Ge varje fråga en egen rubrik och en tydlig väg till nästa steg.','Sökfrågor vid flytt'],
    ads:['I övningen utlovar annonstexten en flyttguide. Besökaren hamnar direkt på ett prisformulär.',
      'På mobil saknas förklaring till varför adressen behövs.','Jämför formuläret med en kort flyttguide som leder till samma formulär.','Flyttkampanjens landningssida'],
    affiliate:['Ett bostadsbolag i exemplet länkar från sin checklista för inflyttning.',
      'Länken öppnar en allmän produktsida.','Pröva en särskild länk till flyttguiden och följ upp giltiga avtal per partner.','Exempel på partnerlänk'],
    flow:['I prototypen efterfrågas önskat startdatum först i sista steget.',
      'Kunden får sent besked om att det önskade datumet behöver ändras.','Låt kunden välja datum tidigt och behåll det vid byte av produkt.','Testprotokoll för inflyttning']
  },[
    ['Produkt','Flytta datumvalet till början av flödet på mobil.','Slutförda avtal per startat flyttärende.'],
    ['Webbteamet','Testa två korta svar om elhandel och elnät överst i flyttguiden.','Andel läsare som påbörjar ett avtal.'],
    ['Partneransvarig','Ge en bostadspartner en egen länk till flyttguiden.','Giltiga webbavtal per hundra klick.']
  ]);
const old50=structuredClone(w50);
old50.actions[2].metric='Klick på länken till flyttguiden.';
const w49=make(49,'2026-11-30','2026-12-06','2026-12-07',
  'Följ jämförelsesajten hela vägen till avtal',
  'Klick säger lite om vilka partnerbesök som leder till affär. Jämför förmedlingskostnaden med antalet giltiga avtal för varje kanal.',
  {
    seo:['I exemplet söker kunder efter skillnaden mellan fast och rörligt pris.',
      'En tabell visar samma förbrukning för båda alternativen.','Testa tabellen på en sida med många jämförande sökningar.','Analys av produktfrågor'],
    ads:['Inga nya annonsformat har bekräftats i övningsmaterialet.',
      'Kampanjen jämför i stället två befintliga sökord.','Håll budget och målgrupp lika när kostnaden jämförs.','Rapport om sökord','oförändrat'],
    affiliate:['I ett fiktivt underlag räknas alla skickade beställningar som försäljning.',
      'Även en order som senare avbryts ingår i partnerns totalsiffra.','Stäm av beställningar mot bekräftade avtal innan ni jämför kostnader.','Avstämning av partnerorder'],
    flow:['Prisvalet försvinner efter ett klick från jämförelsesajten.',
      'Kunden behöver välja om avtalet trots att produkten redan har valts.','Öppna rätt produkt och låt kunden kontrollera valet.','Kontroll av produktlänkar']
  },[
    ['Analys','Räkna om förmedlingskostnaden för samma kundgrupp efter avstämning.','Kronor per giltigt partneravtal.'],
    ['Partneransvarig','Kontrollera ett urval produktlänkar tillsammans med jämförelsesajten.','Andel länkar som öppnar rätt produkt.'],
    ['Webbteamet','Testa en jämförelsetabell intill produktvalet.','Andel besök som ger ett avtal.']
  ]);
export const samples=[w51,w50,w49];
export const original50=old50;
