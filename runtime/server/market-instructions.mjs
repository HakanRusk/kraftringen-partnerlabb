// Endast körinstruktion. Inga nycklar eller verkliga rapporter i källkoden.
export const instructions={
  format:'Elmarknad v1. Skapa ett JSON-objekt. Använd svaret today och expectedStart, svensk tid. Prisperiodens slut är söndagen sex dagar efter expectedStart.',
  request:{
    operation:'publish',reviewed:true,
    report:{schemaVersion:1,revision:1,period:{start:'expectedStart',end:'YYYY-MM-DD'},publishedOn:'today',
      headline:'Partnergodkänd rubrik',intro:'Partnergodkänd sammanfattning',
      prices:['SE1','SE2','SE3','SE4'].map(area=>({area,orePerKWh:'tal',changePct:'tal'})),
      notes:'Källa, metod och eventuella begränsningar',priceSourceId:'spot',
      sources:[{id:'spot',label:'Källnamn och datum',url:'fullständig HTTPS-länk'}],
      sections:[{kind:'fact',title:'Rubrik',text:'Faktatext',sourceIds:['spot']}]},
    internal:{schemaVersion:1,periodStart:'expectedStart',revision:1,publishedOn:'today',
      actions:['Första rådet','Andra rådet','Tredje rådet']},
    registry:{opportunity:'Affärsmöjlighet för fastighetsägare',sales:'Konkret säljuppföljning för fastighetsrådgivare'}
  },
  review:[
    'Byt alla mallvärden. Publicera bara korrekt verifierade veckomedel utan moms, skatt, påslag, nät eller fasta avgifter. Ange öre/kWh och signerad förändring i procent mot föregående vecka, JSON-tal högst fyra decimaler. Gissa inte och ersätt aldrig saknat värde med noll.',
    'Källor har unika korta id. Lägg till riktiga länkar, inga chattmarkörer. Elpoolen om den faktiskt används. Varje avsnitt ska ha käll-id utom egen analys. Ange källa, datum och osäkerhet för prognos. Skilj beslut, förslag och oförändrat läge.',
    'Skapa flera sections. Tillåtna kind är fact, forecast, decision, proposal, unchanged, analysis. Minst en forecast och en decision eller unchanged behövs. Behandla elavtal, elstöd eller högkostnadsskydd, privatkunder och småföretag uttryckligen.',
    'Granska samtliga publika fält. Inga interna slutsatser, målgrupper för kampanjer, säljråd eller interna länkar får förekomma i report. Exakt tre råd i internal.actions. Endast separat fastighetsanalys i registry. Sätt reviewed till true först efter kontroll.',
    'Högst 240 tecken per rubrik och källnamn, 3000 per intro, notes och råd, 6000 per avsnitt, 2400 per registerfält. Max 32 avsnitt och 40 källor.'
  ],
  steps:[
    'Läs senaste partnerutgåva först. Om perioden redan finns, återanvänd dess id för synkronisering utan ny skrivning. Annars POST JSON till /api/market-publish med operation check, därefter publish med identiska data. Spara id från svaret. Vid osäker skrivning läs tillbaka före identiskt återförsök. Ändra aldrig revision automatiskt.',
    'Hämta GET /api/market-publish?transfer=ID från Partnerlabbet med X-Market-Task weekly-v1. Skicka endast exakt returnerat JSON-objekt med payload och signature via POST /api/market-feed till Fastighetsregistret med dess egna tjänsteuppgifter. Skriv inte ut paketet.',
    'Läs tillbaka /api/market-report.json och ?view=summary samt registrets /api/market-feed. Kontrollera meta.id, period, publishedOn och alla fyra prisrader. Använd bara respektive sajts current_live_url och egen tjänsteåtkomst. Följ inga omdirigeringar.'
  ]
};
