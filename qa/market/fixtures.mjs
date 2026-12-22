// Enbart syntetiska testvärden. Ingen verklig prognos eller rekommendation.
export const cases=[
  ['2026-12-14','2026-12-20','2026-12-21',112.5,-4],
  ['2026-12-21','2026-12-27','2026-12-28',135,20],
  ['2026-12-28','2027-01-03','2027-01-04',108,-20],
  ['2027-01-04','2027-01-10','2027-01-11',108,0]
];
export function sample(index=0,revision=1) {
  const [start,end,publishedOn,price,delta]=cases[index];
  const report={schemaVersion:1,revision,period:{start,end},publishedOn,
    headline:['Lägre veckopris i söder','Priset stiger i södra Sverige','Priset sjunker över årsskiftet','Oförändrat pris i söder'][index],
    intro:'Den här övningsrapporten visar hur en avslutad prisvecka presenteras i de tre tjänsterna. Alla priser och besked är påhittade.',
    prices:[['SE1',45.5,2],['SE2',51.2,-1],['SE3',75,0],['SE4',price,delta]].map(([area,orePerKWh,changePct])=>({area,orePerKWh,changePct})),
    notes:'SE4 omfattar bland annat Skåne. Förändringen avser veckan före den redovisade perioden.',
    priceSourceId:'spot',
    sources:[{id:'spot',label:'Prisunderlag · testkälla',url:'https://pris.example/veckor/'+start},
      {id:'news',label:'Marknadsbesked · testkälla',url:'https://nyheter.example/besked'}],
    sections:[
      {kind:'forecast',title:'Prisutsikter',text:'I testscenariot väntas milt väder. Prognosen är osäker och kan ändras med temperaturen.',sourceIds:['news']},
      {kind:'unchanged',title:'Högkostnadsskydd',text:'I den här simuleringen finns inga nya beslut om stöd.',sourceIds:['news']},
      {kind:'analysis',title:'Privatkunder och elavtal',text:'Jämför villkoren för fast och rörligt pris utifrån hushållets förbrukning.',sourceIds:[]},
      {kind:'analysis',title:'Småföretag',text:'Kontrollera när verksamheten använder mest el och vilka timmar som styr kostnaden.',sourceIds:[]}
    ]};
  const internal={schemaVersion:1,periodStart:start,publishedOn,revision,actions:[
    'Förbered ett räkneexempel för ett typhushåll.',
    'Ta fram en jämförelse för småföretag med hög förbrukning dagtid.',
    'Stäm av veckans kundfrågor med säljteamet.'
  ]};
  return {report,internal};
}
export function time(index) {return new Date(cases[index][2]+'T09:10:00+01:00');}
