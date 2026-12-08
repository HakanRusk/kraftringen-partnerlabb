# Gällande produktbeslut

Samlad definition 14 oktober 2026. Källor är Ludwigs direkta instruktioner,
bevarade med datum i [ursprungligt arbetsminne](archive/2026-10-14/PILOT-FACTS.md)
och [ursprungliga regler](archive/2026-10-14/AGENTS.md). Tekniska val och
måttdefinitioner nedan är implementationsförslag, inte nya verksamhetsvillkor.
Vid nytt beslut: ändra definitionen här, notera källa/datum; länka från övriga dokument.
Öppna beslut D-01–D-04 definieras fortsatt enbart i ../PILOT-DECISIONS.md.

## P-01 · Partnertyper och kundsegment

Beslut 10–11 oktober: Partners samlar Säljpartner, Fastighetsbolag och Personalavtal.
Befintlig field-typ bevaras. Säljsegment väljs separat: företag/B2B, konsument/B2C
eller båda. Savera (syd) är B2B, Face2face (vast) är B2C och använder Beest enligt
bekräftelsen 8 oktober. Namnet styr inte funktioner eller katalog. Ingen Beest-
eller Dynamics-integration är beslutad; B2B Veckokollen är ett separat verktyg.

Implementerat: partnerProfiles kompletterar registret. Befintlig typ är låst;
namn får ändras för alla och segment för säljpartners. Historiska rader behåller
sitt segment. Nya partners får inga andra partners exempelutfall. estate1 och
estate2 är fiktiva fastighetsbolag; alla kund-/utfallsrader är exempel.

## P-02 · Valbart CRM

Beslut 14 oktober ersätter den äldre generella begränsningen till externt
säljverktyg: varje säljpartner kan välja Har eget CRM eller Använd Partnerportalen
som CRM vid skapande eller redigering. Befintliga profiler, inklusive Savera och
Face2face, behåller eget CRM om inget väljs. Typ och segment är separata val.

Implementerat: crmMode external/portal, crmRecords med kundkort, kontakt,
ansvarig, steg, nästa aktivitet/datum, förlustorsak och historik. Öppna affärer
kräver nästa aktivitet/datum; Förlorad kräver orsak. Sparat segment är låst;
byte av arbetssätt/konfiguration bevarar rader. Vunnen är en lokal säljstatus,
inte ett avtal, inskickat bekräftelseärende, resultat eller kickback. Delat CRM
återstår. Äldre säljunderlag/utkast bevaras utan att återinföras i aktiv meny.

Tillägg beslutat 15 oktober: kundkort i portal-CRM ska också ha anläggnings-ID,
nätområdeskod och personnummer respektive organisationsnummer. Implementationsval:
personnummer visas för B2C, organisationsnummer för B2B; anläggningsuppgifter
visas för båda. Uppgifter kan kompletteras senare utan att blockera tidig kontakt
eller äldre kundkort. Anläggnings-ID lagras som text (18 siffror), nätområdeskod
som tre versala bokstäver. Organisationsnummer har 10 siffror; personnummer
accepterar 10/12 siffror med bibehållet bindestreck/plustecken. Endast format
kontrolleras, ingen kontrollsiffra, identitetskontroll eller registerverifiering.
Historiken anger ändrade uppgifter utan att kopiera identifierarna till historiktext.

Formatunderlag kontrollerat 15 oktober:
[Kraftringens tecknaflöde](https://prod.kraftringen.se/foretag/el/teckna-elavtal/),
[Skellefteå Kraft om områdes-ID](https://www.skekraft.se/sv/faq/omrades-id-vad-ar-omrades-id/)
och [Skatteverkets individuppgifter](https://www7.skatteverket.se/portal-wapi/open/apier-och-oppna-data/utvecklarportalen/v1/getFile/tjanstebeskrivning-individuppgifter-api/pdf/1.5.0/tjanstebeskrivning-individuppgifter-v1.pdf).

### CRM-arbetsflöde · 15 oktober 2026

Källa: **Ludwig via Claude, 15 oktober**. Uppdraget omfattar genomförande,
test och publicering av nio förbättringar i portal-CRM:

- Tydligt besked vid val, återöppning och sparning av Vunnen; separat avtalsprocess
  kvarstår och inget skickas. Spara vunnet/förlorat datum och visa datum i kundlistan.
- Frivilligt **Elavtal i dag**: nuvarande elleverantör, avtalets slutdatum,
  elområde SE1–SE4, årsförbrukning i kWh och produktintresse från P-07 för kundens
  sparade segment. Inga priser eller besparingsberäkningar.
- Översikten visar kommande sju dagars aktiviteter samt avtal som löper ut inom
  sex månader, sorterade på slutdatum. Snabbdatum: idag, imorgon, en vecka, en månad.
- Klickbara telefon-/e-postuppgifter i lista och kort. Sökning filtrerar under
  inmatning i kunder, pipeline och aktiviteter.
- Pipeline summerar angiven årsförbrukning i MWh per steg. Nästa-steg-knappen
  öppnar ett osparat kundkort med nästa steg förvalt; nästa aktivitet kan fyllas i.
- Partnerns vänstermeny behålls och dubblerande CRM-flikar tas bort. Interna
  CRM-flikar finns kvar där motsvarande vänstermeny saknas.

Implementationsval: datum utgår från Europe/Stockholm. Kommande sju dagar är
imorgon till och med dag sju; utgående avtal är idag till och med samma datum
sex kalendermånader framåt (månadsslut kläms till sista giltiga dagen).
Avtalslistan omfattar alla kundkort med registrerat slutdatum, även avslutade
CRM-affärer, med synlig säljstatus. Saknad förbrukning räknas inte som noll;
pipelinen visar hur många affärer som har underlag. Detta är kundens uppgivna
förbrukning, inte avtalad volym eller försäljningsutfall. Vunnen/Förlorad är
slutsteg utan en automatisk nästa-steg-knapp.

Befintligt closedAt används för aktuellt avslut. wonAt/lostAt bevarar senaste
faktiska markering även vid återöppning; tidigare övergångar finns kvar i events.
Samma avslutade steg behåller datum vid redigering. Äldre kort utan datum visar
Datum saknas och får inget påhittat datum av en vanlig komplettering. Befintlig
v1→v2-migrering, normal-/demoisolering, identifierare och historik bevaras.
Äldre anrop som utelämnar nya fält raderar dem inte. Sparfel och flikkonflikter
hanteras fortsatt utan att skriva över tidigare sparade uppgifter.

### CRM-finputs · uppdrag 2, 15 oktober 2026

Källa: **Ludwig via Claude, 15 oktober**. Åtta korrigeringar med mandat att
genomföra, testa och publicera: svensk kWh-inmatning/visning, enhetliga svenska
datum, lika översiktsrubriker, summering av öppen pipeline utan förbrukningstext
i tomma steg, bibehållet huvudfokus utan ram, kompakta partner-/kunddialoger
med obligatorisk stjärna på samma rad, B2B-produktlista enligt P-07 samt en
kundkortssammanfattning före formuläret.

Nya/ändrade förbrukningsvärden anges i hela kWh. Vanligt mellanslag, hårt
mellanslag och smalt hårt mellanslag accepteras som grupper om tre siffror.
Sparat värde är fortsatt numerisk text; visningen använder svensk gruppering.
Tidigare accepterade decimalvärden bevaras exakt vid annan redigering och
visas med decimaler; de avrundas eller migreras inte automatiskt. Fältet kan
fortsatt lämnas tomt. Feltext: Ange årsförbrukningen i hela kWh, till exempel 250 000.

CRM-datum visas med svensk kort månad, med årtal utanför innevarande år i
Europe/Stockholm. Datumfält och lagring behåller ISO-format; historik sparas
oförändrad och formateras bara vid visning. Pipelinerutan omfattar öppna
affärer i aktuellt filter, med antal och summa angiven års-MWh/täckningsgrad.
Saknade uppgifter visas inte som noll. Kundkortets överblick visar status,
nästa aktivitet/datum, avtalslut, förbrukning och kontaktlänkar och följer
osparade ändringar i formuläret. Avbryt skriver inget.

## P-03 · Partnerns arbetsyta och intern uppföljning

Beslut 10–11 oktober: Kraftringens interna resultatöversikt är huvudvy. Generiska
Kunder & avtal och Insikter ligger under Partners, inte egna Savera-/Face2face-menyer.
Partnern ser egna resultat; interna kostnader/nettobidrag visas inte där.
Säljpartner med eget CRM har fyra stora ingångar: resultat, Avtalsfakta,
Academy och stöd. Portal-CRM ger vald partner en operativ arbetsyta.
Partnerresans åtta steg och två checklistmoment per steg är interna förslag,
sparade per partner i commercial.management; äldre state.journey bevaras.
Arbetslistor härleds ur befintliga poster, inte nya persistenta affärsobjekt.
Nästa insats/datum är inte SLA eller utlovad svarstid.

## P-04 · Inflyttning

Beslut 10 oktober: fastighetsbolaget gör allt aktivt portaljobb. Behåll manuell
registrering och Excel (.xlsx), förhandsgranskning, befintliga fullmaktsbilagor
per hyresgäst och uttrycklig förmedling. Inga aktiva hyresgästformulär, QR eller
direktlänkar; äldre länkar går till partnerns privata registreringsyta.
Kraftringen hanterar elhandel, behövlig elnätshantering och återkoppling.

Implementerat: separata moveins, utkast och lokala binära IndexedDB-bilagor.
Avbryt/navigation skapar inga ärenden. Saknade/misslyckade bilagor redovisas;
filens förekomst är inte verifierat samtycke eller giltig fullmakt. Äldre val,
fullmaktsdemomarkeringar och utkast bevaras utan nya befogenheter. JSON-export
innehåller inte filerna. Formulärfält/filgränser är demoförslag tills D-02 besvarats.

Beslut 11 oktober: Avtalsval har Kvartspris som initialt grundval, alternativ
Opti och Rörligt månadspris. propertyDefaults ger nya utkast en ändringsbar
ögonblicksbild; äldre utkast utan val och dubbletter skrivs inte om.
desiredProduct är önskemål, inte tecknat avtal, fullmakt eller offerChoice.

## P-05 · Fastighetssamarbetet

Beslut 11 oktober: Ert samarbete nås internt och av vald fastighetspartner.
Presentation: konkret inflyttning först, kundinflöde/kickback, föreslagen avlastning
av uthyrarnas elfrågor och egen fastighetsel. Övriga idéer är öppningsbar fördjupning.
Partnerns egen fastighetsel är en separat B2B-affär från hyresgästkanalen.

Bevara sex förslag: hyresgästernas elfrågor, underbyggda kostnadsintervall i
bostadsannonser, onödig förbrukning, elbehov före lokaluthyrning, energiöversikt
vid fastighetsaffär, samt laddning/solceller/batterier/styrning. De är inga
färdiga tjänster, belagda kundprioriteringar, SLA:er eller besparingslöften.
Lokala fokusval är diskussionsunderlag med återställning vid sparfel. De beställer
eller skickar inget. Egna avtals-/anläggnings-/pris-/volymuppgifter saknas och
ska inte lånas från säljpartnernas eller hyresgästernas resultat.

## P-06 · Personalavtal

Beslut 11 oktober: företaget är kanal till anställda; företagets egen el är
separat B2B-affär. Behåll partnertypen och översikten. Erbjudande, villkor,
registrering och ersättning saknar underlag. Bygg inte sådana flöden från typvalet.

## P-07 · Produktkataloger och utbildning

Bekräftade kataloger (senast 10 oktober):

| Segment | Produkter |
| --- | --- |
| B2B | Rörligt pris, Kvartspris, Poolportfölj Trygg, Poolportfölj Offensiv, Individuell portfölj, Kraftringen Stabil |
| B2C | Fastpris, Vintersäkrat, Opti, Kvartspris, Rörligt pris |

Avtalsfakta skiljs från utbildning. Produktnamn innebär inte pris-, behörighets-
eller produktvillkor. Exakt produktblad för Stabil/företagets Kvartspris saknas;
Individuell portfölj har allmän portföljkälla. Behåll källdatum och saknat underlag.
Fiber/andra produktområden ingår inte.

Beslut 8–11 oktober: bevara fullständiga Elakademin från v23, filmer/material,
självtest och sparade framsteg, fyra äldre demokurser samt B2C-samtalsbiblioteket.
B2B-fall/portföljprodukter märks som fördjupning för företag, inte konsumentutbud.
Kursens offentliga sakuppgifter kontrollerades 7 oktober; räkneexempel är antaganden.
Kurs-/självtestresultat är lokala, inte personverifierad partnercertifiering.
Länken till fristående Elakademin synkroniserar inte data. V34 tog bort det äldre
kurskortet, inte historiska framsteg. Samtalsljud/anteckningar ligger lokalt i
IndexedDB per partner och demoyta, ingår inte i JSON-export och delas inte mellan
användare. Använd bara syntetiskt ljud i utveckling.

## P-08 · Resultatmått och källgränser

Behov bekräftat 8–11 oktober; nedanstående måttdefinitioner är demoförslag för D-04.
Nya avtal följer stängningsdatum. MWh är avtalad årsvolym för periodens nya avtal,
inte levererad energi. Nettobidrag är manuellt exempelbidrag minus exempelpartnerkostnad.
Framtida potential ingår inte i utfall. Årsunderlaget 2026 slutar 7 oktober;
hel föregående årsbas saknas. Jämför delperioder med lika lång observerad period.

Aktiva kunder är unika kunder med startat, ej avslutat avtal vid observerat
periodslut; beståndet är inte nya avtal. Avslutades observerade kundtid skiljs
från aktivas ålder. Churn: avgångar ur periodens öppningskohort / samma kohort;
summera inte månaders nämnare för år/kvartal. Förstartsbortfall använder periodens
sålda avtal och avbrott observerade till datadatum, separat från churn.

Insikter anger period, urval, kohort/bas och datum. Popularitet bygger på samma
urval av nya avtal. Scenariot för fortsatt takt visar observerade kalenderdagar,
brytdatum och återstående horisont; saknad bas ger inget fabricerat scenario.
Inga intäkts-, MWh-, bestånds- eller kickbackprognoser utan motsvarande modell.

Fasta aggregat och fiktiva avtalsrader stäms av per månad för avtal/års-MWh.
Historik för bestånd/kundtid är separat fixture. Kundsegment på varje rad består
vid konfigurationsändring; nytt segment utan historik är saknat underlag.
Serviceanmälan, hjälpt inflyttare och nytt elhandelsavtal är skilda händelser.
Produktfilter gäller avtalsutfall, inte serviceaggregat.

Kickback är fristående manuella poster med egen källa/period och föreslagna
statusar. Postperiodens betalningar är inte kassaflöde per betalningsmånad.
Kund-/produkt-/veckofilter fabricerar ingen fördelning av månadsersättning.
Ingen automatisk avstämning mot partnerkostnad eller intjänad provision från
avtal/service finns. Verifierade regler, leadägande, exklusivitet och offertbefogenhet saknas.

## P-09 · Lokal prototyp och app

Nuvarande implementation är statisk och lokal, inte gemensam pilotdrift.
Sites-inloggningen skyddar testlänken; appens demovyer är ingen serverbehörighet.
Normal-/demoisolering och sparfel skyddar lokal användning. App på hemskärmen
använder samma manifest och vanlig portalrot utan partner-/demoparametrar.
Internet och befintlig inloggning behövs; ingen service worker/offlinesynk finns.
Appen och webbläsaren kan ha separat data. Installerad app ger ingen synkronisering.

## P-10 · Återställningsbart orderförslag · 26 oktober 2026

Källa: Håkans direkta nio-punktsuppdrag. Ny säljpartnerstart med orderstatus,
perioder, kund/orderregistrering och partnerspecifik provisionsstatistik.
Korrigering efter Håkans återkoppling 26 oktober: orderöversikten är standard
för säljpartners även via befintliga partnerval och workspace-länkar, utan opt-in.
Intern partnerprofil har **Visa ordrar & status**. Portal-CRM nås via **CRM-översikt**.
Den lokala demoinloggningen och rollmodellen enligt P-13 nedan ersätter det
tidigare partneridentitetsvalet och växeln `?proposal=legacy`. Befintliga
kunddata, äldre resultat, utbildning, installation och kunddemot bevaras.
Rollens partner har företräde framför URL:ens workspace. Sites-åtkomst oförändrad.

- Statusflödet enligt Håkans ändring 27 oktober: Registrerad → Godkänd →
  Orderbekräftelse skickad → Bindande avtal → Aktivt avtal.
  Ej godkänd är avslag från Registrerad. Ångrad kan endast väljas från
  Orderbekräftelse skickad, före Bindande avtal. Bindande avtal ersätter namnet
  Bekräftad och omfattar väntan på avtalsstart. Uppsagd före start kan väljas från Registrerad, Godkänd,
  Behöver kompletteras, Orderbekräftelse skickad och Bindande avtal.
  Aktivt avtal kan endast gå till Uppsagd efter start. Ingen datumstyrd automation eller verkligt utskick.
  Statusbyte är uttrycklig demosimulering; verkliga partners ska inte själva
  godkänna ordrar. Äldre statusar, datum och händelsetexter skrivs inte om.
- Perioden baseras på registreringsdatum, utkast på skapandedatum. ISO-veckor
  måndag–söndag med veckoår. Lodrätt flöde visar dagens läge för samma grupp,
  inte ett rekonstruerat månadsslut. Stegantal är kumulativa och summeras inte.
- Varje steg stäms av: har nått = vidare + kvar + bortfall i just denna fas.
  Behöver kompletteras ingår i Kvar här efter Godkänd och visas som ett varav.
  Uppsagd före start visas separat mellan 1–2, 2–3, 3–4 och 4–5. Klick filtrerar
  både status och fas, med en tydlig rubrik i orderlistan. Så stämmer siffrorna
  visar ekvationerna med aktuella tal. Efter steg 5: aktiva nu + uppsagda efter start.
- Fas för uppsägning bestäms från cancellationFrom, direkt föregående sparat
  historiksteg eller känt bindandedatum före start. Ånger kräver känt utskickssteg
  utan senare bindandesteg. Okänd/motsägande bortfallsfas avskiljs från hela
  det avstämda flödet, men finns kvar i total, statusfilter och orderhistorik.
  Total = flöde med känd fas + okänd bortfallsfas + utkast. Inga datum antas,
  rådata skrivs inte om. Grundexemplets äldre ånger utan utskickshistorik hamnar
  i Okänd bortfallsfas, inte som ett bortfall efter steg 3 utan motsvarande inflöde.
- Behöver kompletteras är ett vänteläge efter Godkänd, inget slutligt bortfall.
  Orsak krävs för komplettering/ej bekräftbar order och sparas i daterad historik:
  nätavtal saknas, felaktig adress, kreditbedömning eller annat. Komplettering
  kan återgå till Godkänd med samma approvedAt; Kan inte bekräftas är terminal.
  Ingen verklig kreditkontroll eller utskick sker. Provisionsformeln ändras inte;
  saknat bindandedatum för en tidig uppsägning är inte ett datakvalitetsfel.
- Äldre awaiting_start visas som confirmed utan omskrivning av lagrade rader
  eller historiska datum. Gamla väntesteg visas som tidigare status i historiken.
- Ordrar & resultat ersätter tre överlappande ingångar. Provision är separat
  för ersättning/avräkning. Äldre rapportdata nås från utfälld resultatutveckling
  och blandas inte med den nya orderstatistiken. order-list-länkar fungerar fortsatt.
- Orderklick visar strukturerad statushistorik med datum (och tid när sparad).
  Endast uttryckliga datum visas; saknade äldre statusdatum markeras. Nya
  statusbyten loggas i statusHistory och sparfel återställer mutationen.
- Exempelpaket flow2026 lägger till 90 fiktiva Face2face-ordrar additivt och
  endast en gång: 30 godkända per månad juli–september med avtal som blir
  bindande senare. Nygenererade exempel har ett separat utskickssteg; redan
  sparade exempelpaket fylls inte på med antagna datum.
  Separat provisionsurval ger juli 36 000, augusti 36 000, september 40 500 och
  oktober 4 500 kr. Gamla ordrar ändras inte; normalyta och kunddemo hålls isär.
- Face2faces modell är bekräftad av Håkan: 1 500 kr per avtal, garanterat
  förskott 80 % av varje godkännandemånads avtal. Bindande avtal räknas mot
  ursprunglig godkännandemånad även när de blir bindande senare. Månadens nya tillägg
  är ökningen av max(0, ackumulerad provision för bindande avtal − gruppens förskott).
  Tidigare beräknade tillägg får inte räknas igen. Ingen kvittning mellan grupper.
  Förskott under 80 % slutlig andel bindande avtal efterskänks vid uttrycklig
  slutavräkning; inget automatiskt månadsavslut eller återkrav. Modellen är
  ersättningsunderlag, inte en faktura-/betalningsreskontra. Ingen momsmodell antas.
- Face2faces provisionsvy visar godkännanden och nya bindande avtal under vald månad,
  samt månadens nya förskott + tillägg. Så här har vi räknat är en initialt
  stängd, tangentbordstillgänglig detaljvy med grupper, månadsutfall och order-ID.
  Ett separat januari–april-räkneexempel ändrar inga ordrar. Nya statussteg
  sparar approvedAt/confirmedAt en gång. confirmed/confirmedAt behålls som
  lagringsnycklar för Bindande avtal så att äldre provision är oförändrad.
  Utskick sparar confirmationSentAt separat och ger ingen bindande provision.
  Ånger före bindande avtal tar inte tillbaka det garanterade förskottet. Äldre ordrar utan händelsedatum bevaras
  och flaggas som ofullständigt underlag; registreringsdatum får inte ersätta dem.
- Savera behåller sin tydligt illustrativa regel 30 kr/uppskattad års-MWh på
  bindande ordrar. Regeln är inte ett bekräftat affärsvillkor. Andra partners
  visar saknat regelunderlag. Ingen verklig utbetalning eller integration.
- Kundens typ är Företag, Enskild firma eller Privatperson; kundnamn, nummer,
  post-/besöksadress, e-post och telefon. Namn/typ krävs; övriga kan kompletteras.
  Privatperson kopplas till Elhandel privat, övriga till Elhandel företag.
- Orderkatalogen i detta förslag ersätter P-07 för **ny orderinmatning**:
  privat: Rörligt månadspris, Rörligt kvartspris, Kraftringen Opti.
  företag: Rörligt månadspris, Rörligt kvartspris, Individuell indexportfölj,
  Kraftringen Stabil, Kraftringen Direkt, Poolportfölj – offensiv, Poolportfölj – trygg.
  Alla säljpartnerdomäner kan prova båda kategorierna via kundtyp. Detta ändrar
  inte partnerns segment i äldre rapporter eller avtalsfakta. Kund kan skapas
  direkt i orderdialogen utan att påbörjad order försvinner.
  Äldre utbildnings-/produktmaterial och historiska produktnamn skrivs inte om.
- Order har flera anläggningar med text-ID (18 siffror), uppskattad års-kWh och
  elområde; företag har dessutom nätområdeskod (3 bokstäver). Avtalstid är
  Rörlig eller ett positivt heltal månader, separat från produktnamnet. Det är
  ett inmatningsförslag, inte verifierade produktvillkor. Ordertabellen visar
  summerad års-kWh och avtalstid; ofullständig volym visas som Underlag saknas,
  äldre företagsorder utan avtalstid som Ej angiven.
  Individuell indexportfölj/Stabil/Direkt kräver tolv månaders kWh-profil per
  anläggning med summa lika års-kWh. Profilen avser januari–december i ett normalår.
  Önskat startdatum är ordergemensamt. Inga register- eller villkorskontroller.
- Samma områdesväljare ligger överst i partnerns arbetsyta även på Avtalsfakta,
  Utbildning och Hjälp & support. Intern partnerkontext bevaras på dessa sidor.
- Additiv `state.orderWorkspace` med version, kunder, ordrar och statushistorik.
  Befintlig CRM/resultatdata migreras inte till orderstatus utan ett beslutat samband.
  Nya kunder här är orderkunder, inte automatiskt nya CRM-affärer. Sparfel/flikkonflikt
  återställer mutation. Normal-/inflyttningsdemoisolering och JSON-export bevaras.

Testinstruktion och återställning: [ORDER-PROPOSAL.md](ORDER-PROPOSAL.md).

## P-11 · Gemensam produktguide och prislistor · 27 oktober 2026

Håkan beställde Produkter med de tio produkterna från P-10, kategorierna
Konsumenter/Företag, målgrupp, kundvärden och säljargument. Tillägg: skapa
order direkt från produkt och slå ihop med Avtalsfakta, behåll fördjupningen.

- Samma katalog driver produktvyn och orderformuläret. Äldre Avtalsfakta-länkar
  blir alias, förutom fastighetspartnerns avgränsade befintliga material.
  Äldre Fastpris/Vintersäkrat nås som utbildningsfördjupning, inte nya orderval.
- Beskrivning skiljs från redaktionellt förslag till målgrupp/argument. Befintligt
  bekräftat utbildningsunderlag används där webben bara har allmän beskrivning.
  Direkt saknar produktdefinition och markeras; inga egenskaper antas av namnet.
- Prislistorna är uttryckligen fiktiva. Standard för alla och varsitt separat
  Face2face-/Savera-exempel. Inga riktiga affärsvillkor införs. Individuella
  företagsprodukter saknar belopp och visar offertbehov, aldrig påhittad nolla.
- Priskomponenter: månadsavgift per anläggning, fast påslag, momsmarkering,
  tillkommande energidel/rörliga kostnader och exkluderat elnät/energiskatt.
  Inget historiskt spotpris görs om till bindande pris eller totalkostnad.
- Ny order tar vald produkt/kategori/lista. Kunder skapas i befintlig dialog
  utan att produktvalet förloras. Prisreferens (ID/version/datum/komponenter)
  sparas som kopia; senare listbyte påverkar inte registrerad order. Utkast
  kan uttryckligen ändras. Äldre ordrar kompletteras inte automatiskt.
- Partnerurval valideras även vid sparning. Det är lokal demologik, inte
  sekretess/behörighet; inga känsliga partnerprislistor får läggas i frontend.
- Faktiska partnerprislistor, giltighet/avgränsning och produktblad behöver
  lämnas/bekräftas av Håkan innan skarpa villkor kan användas.

## P-12 · Kundrum-stil och vattenfall · 27 oktober 2026

Källa: Håkans bildreferens och begäran att samordna hela appens uttryck.
Marinblått, vitt, ljusblått, gult och rosa används gemensamt; befintlig navigation
och material bevaras. Implementationsval: vattenfall på bred skärm med lika
skala, nollinje och sammanbindande linjer. Gult är kvarvarande arbete (inte
bortfall), korall är avslutade bortfall (uppdaterat enligt manualen 28 oktober).
Sista stegets korallsegment är uppsägning
efter start. Klickbara antal, fasvis uppsägning, separat okänd bortfallsfas och
avstämning följer P-10 utan ändrad beräkning. Lodrät vy är valbar på dator och
automatisk under 1100 px. Ingen ny status, datamigrering eller provisionsregel.

### Profilmanual och godkända original · 28 oktober 2026

Håkans grafiska riktlinjer 2022 och logo-ZIP styr framför tidigare uppskattade
färger, Inter-font och prototyplogotyp. Hela UI:t använder lokal Poppins,
gemensam officiell palett, oförändrade originallogotyper med friyta och exakt
symbolutsnitt för appikoner. Regler och avgränsning finns i BRAND-PROFILE.md.
Utbildningsinnehåll bevaras; dess inbyggda media är inte omproducerad eller
fullständigt profilgranskad. Ingen kunddata, behörighet eller affärslogik ändras.

## P-13 · Lokal demoinloggning och roller · 5 november 2026

Källa: Håkans uttryckliga rollbeskrivning, svar på följdfrågorna och förtydligande
att AD inte kan anslutas i prototypen. Lokal simulering är uttryckligen godkänd.

- `admin`: Kraftringens alla vyer, partner- och användaradministration.
- `internal`: Kraftringens affärsvyer och handläggning, inga användar-/partnerändringar.
- `manager`: egna partnerns orders/resultat, individuellt/grupperat säljarurval,
  provision, rättning och omfördelning inom samma partner.
- `seller`: egna orders/resultat och partnerns gemensamma kundregister;
  andra säljares ordrar och provision visas inte. Ingen egen statusgodkännande.
- Aktivt demokonto väljs utan lösenord eller externa anrop. Registrerade lokala
  demokonton använder fiktiva .example-adresser. Inaktivering behåller historik.
  Sista aktiva administratören får inte tas bort genom rollbyte/inaktivering.
- Resultatkurvan visar antal tecknade = bindande avtal på första kända bindandedag,
  dag/ISO-vecka/månad/år. Detta är den dokumenterade implementeringstolkningen av
  tecknade avtal; inte registreringsmånaden eller provisionsförskottets kohort.
- Resultatet följer nuvarande orderansvarig vid omfördelning, vilket förklaras i
  dialogen. Partnerns sammanlagda provision påverkas inte av säljarurval.
- Rättningar kräver orsak och loggas med aktör och före/efter. På redan registrerad
  order bevaras produkt/prisbild/status/datum. Tilldelning kräver aktiv användare
  hos samma partner. Användare med ordrar kan inte flyttas till annan partner.
- Endast kända fiktiva orderpaket får fördelning på fiktiva exempelsäljare.
  Andra äldre ordrar saknar ansvarig tills säljledare/handläggare tilldelat dem.
- Lokal simulering är inte autentisering eller säker behörighet. Före skarp data
  krävs separat serverkontrollerad identitet, tenant-/ägarfilter och driftbeslut.
  Ingen AD/CRM, e-post, betalning, agent eller schemaläggning aktiveras här.
- Rollprototypen använder nya ordervyn; versionsåtergång enligt
  docs/PROTOTYPE-ROLES.md, utan radering av sparad testdata.

## P-14 · Förenklade verkliga testutskick · 6 november 2026
Håkan har beställt TXT med orderns nyckelinformation i stället för PDF i första teststeget. Låst testmottagare hakan.rusk@kraftringen.se. Resend-kvittens ger Skickad, komplett underlag och uttrycklig intern demomottagning ger Registrerad. Fullmakten är en separat testtext när vald; den är inte godkänd avtalsmall. Kundsignering och mejlreturer återstår enligt underlaget i PR #93. Portalens privata åtkomst och lokala datalagring bevaras.

## P-11 · Kraftringens försäljningsarbetsyta, 10 november 2026

Håkan godkände uppdelningen Översikt / Försäljningsanalys / Partners / Ordrar /
Provision & fakturaunderlag. Översikten visar partnerkollektivets orderflöde;
analysen förklarar produkt-, kanal- och bortfallsutfall samt CAC. Partners samlar
samarbetets administration. Partner- och kundperspektiv behandlas senare.

Periodens händelser skiljs från inkomna ordergruppers senare utfall. Okända datum,
orsaker och kostnader redovisas som saknade underlag. Inga nya affärsvillkor eller
integrationer aktiveras. Provisionsmodellversioner är tills vidare beskrivna
förslag; befintlig Face2face-beräkning bevaras. Illustrativa analyskostnader hålls
åtskilda från fakturaunderlag. Detta ersätter tidigare intern navigationsstruktur
i P-03, men inte partnerrollernas arbetsytor eller de separata datakällorna.

## P16 · Utbildningsprogram och orderkrav (10 november 2026)

Uttryckligen beställt: interaktiva utbildningsmoment, alla frågor rätt före godkänt och utbildningskrav före orderläggning. Infört som personliga, versionsbundna demoprov, separat från tidigare egen klarmarkering. Alla äldre utbildningsresurser och framsteg bevaras i materialbiblioteket. Grundmoment följs i ordning; produktmoment kräver grunden. Förvalda produktkrav omfattar fem grundmoment samt relevant portföljproduktmoment. Administratör kan konfigurera varje produkts krav med automatiska förkunskaper; handläggare följer resultat men ändrar inte krav. Partnersäljare och säljledare omfattas, intern handläggning undantas. Befintliga registrerade orderrättningar bevaras.

Detta är lokal prototypkontroll, inte serververifierad behörighet eller personcertifiering. Kunskapsprov ger inte nya produktvillkor. Produktägarens verifiering behövs av exakta beräkningsmodeller, särskilt Stabils utjämningsenhet. Historiska självtest ger ingen behörighet i det nya programmet.

### Gemensamt sidurval och samlad provision · 10 november 2026

Håkan godkänner ett periodurval högst upp på Ordrar & resultat som styr
försäljningsdiagram, orderflöde och orderlista. Datumgrunder behålls: bindandedatum
för tecknade avtal och registreringsdatum för orderkohorten (skapandedatum för
utkast/Skickad, utskicksdatum i utskickslistan). Periodurvalet är sammanhängande för alla periodtyper (förtydligat 17 november 2026).
Provision visar en rad per månad med förskott, tillägg och total. Beräkning
och fakturaunderlag öppnas från raden. Ingen parallell fakturaunderlagstabell
eller extra månadsstyrning. Beräkningsmodell, exportinnehåll och åtkomst bevaras.


### Ett gemensamt periodfält · förtydligat 18 november 2026
Håkan godkänner en knapp och en separat mobilpanel. Periodtyp väljs inne i
panelen. En period eller ett sammanhängande intervall markeras med tryck,
och Visa bekräftar urvalet. Avbryt/Escape återställer utan ändrade rapportfilter.
Ingen dragning eller fristående periodtillägg. Veckor visar veckonummer och datum.
Månader, veckor, år och datum följer samma princip; befintliga begränsade
exempelrapporter och provisionsmånader behåller sina tillgängliga perioder.

## P-18 · Fastighetsbestånd som huvudflöde (19 november)
Fastighetspartner med aktiverad fastighetsfunktion får beståndet direkt på
översikten och tjänstens huvudsida. Gemensam vänstermeny behålls. Sök/öppna
fastighet, välj Anmäl inflyttning eller Starta visningsel på lägenheten.
Inflyttning använder samma underlag och fullmaktsbilagor som manuell registrering
och Excel. Äldre lokala demoavtal/historik finns kvar på lägenhetsdetaljen.
Manuell registrering och Excel är reservvägar. Import granskas radvis och matchar
adress, ort, postnummer och lägenhetsnummer; saknat lägenhetsnummer och avvikande
postnummer måste rättas. Nya fastigheter/lägenheter och serviceunderlag sparas
atomärt. Registrerat serviceunderlag är inte ett bekräftat avtal.

Visningsel kan beställas även när hyresgästens avtal fortfarande gäller. Lokal
beställning anger fastighetsägaren som betalare för både nät och elhandel från
valt datum, med fortsatt inkoppling som önskemål. Inga nätåtgärder görs i demot.

Håkans förtydligande: utflyttningsinformation kommer ofta från CRM. Elhandel och
elnät ska ha oberoende avtalsstatus/slutdatum. Uppsägning visar planerat slut;
avslutat visas först efter avtalets sista giltighetsdag. Bostadens fysiska
uthyrningsstatus får inte härledas från elhandelsuppsägning. CRM-fakta får inte
skrivas över av en servicebeställning och får inte starta visningsel automatiskt.
Frontend har en läsmodell estateContractFacts[partner][unit][trade|network]
med contractId, status, endsOn och updatedAt. Verklig CRM-anslutning, identifierar-
mappning och verifiering av nätstatus återstår; ingen anslutning är aktiverad.

## 20 november 2026 · Periodintervall och aktiveringsbaserad fastighetsprovision
Perioddialogen visar tydligt En/Flera för vald typ. Intervall omfattar alla
mellanliggande dagar, ISO-veckor, månader eller år, även över årsskiften.
Provisionsvyer erbjuder månad och år; år visas som månadsrader.
Fastighetspartnerns Kunder & kickback visar beståndsvattenfall, aktiveringar,
fast ersättning × aktiverade elhandelsavtal, beräkningsdetaljer och Excel per månad.
Ingen ersättning betalas i förskott. Lokala inflyttningar/visningsel skapar inte
aktiveringar eller pengar. Demots aktiveringar är separata månadsaggregat;
enskilda avtals-ID:n saknas. Saknat underlag visas som saknat, inte noll.
Belopp per aktivering har inte angetts av Håkan: det anges som ett lokalt
beräkningsvärde per partner och session, med samma belopp för valda månader.
Det är inte verifierade affärsvillkor. Historiska manuella betalningsposter
bevaras separat och får inte summeras med den nya beräkningen. Excel är ett
preliminärt exempelunderlag; export varken fakturerar eller bokför en betalning.

### Direkta arbetsvyer och Excel · 20 november 2026
Den gemensamma vänstermenyn leder till arbetsvyer med innehåll. Tjänster öppnar
Ordrar & resultat för säljpartners, bestånd/inflyttningar för fastighetspartner
eller personalerbjudanden. Kunder, produkter/prislistor och andra aktiverade
funktioner nås via genvägar på sidan. Resultat & ersättning öppnar provision
för säljledare, orderresultat för säljare och Kunder & kickback för fastigheter.
Kunskap & support öppnar utbildningen för säljpartners, med material och hjälp
på samma navigationsrad. Äldre hubblänkar är kompatibla direktlänkar.
Provisionsintervall visas alltid som separata månadsrader. Varje rad har sin
Excelknapp; saknade/ogiltiga underlag blockerar export med förklaring.
Excel sparas via webbläsarens Spara-dialog där tillgänglig. Annars startas en
vanlig nedladdning med en kvarvarande, klickbar reservlänk. Sparad kvitteras
bara efter verifierad filskrivning. Webbläsarens vanliga nedladdning kan inte
kvitteras som sparad av webbappen. Inbäddad vy erbjuder öppning i egen flik.

### P-18 · Genomförandeförtydligande, 25 november 2026
Håkan beställde ett integrationsunderlag och därefter ”Gör uppdateringarna!”.
Genomförandet behåller beståndet och fyrfältsmodellen. Separat transportfri
projektor/testscenario förbereds i PR; saknade fakta faller inte tillbaka på
beställningar och fysisk uthyrning hålls separat. Mottagningskvitto innebär inte
skapade avtal. Äldre lokala testhandlingar bevaras och märks.
Ingen verklig anslutning, kunddata eller publicering ingår i detta pass.
Systemspecifika fält/koder, säker serverlagring och behörighet återstår enligt
[ESTATE-INTEGRATION.md](ESTATE-INTEGRATION.md); specifikationens målarkitektur
är inte en redan driftsatt integration.

### Gemensamma prototypdataflöden · 2 december 2026

Håkan har beställt att tidigare HTML-prototyper integreras i portalens dataflöden
och testdata: kunder, ordrar, priser och provision. Genomförandet använder
befintligt orderregister och separat bevarade historiska rapporter, med fiktiva
pris-/provisionsvillkor och uttryckligt testpaket. Det innebär inte godkännande
av verkliga affärsvillkor, backend, kunddata eller nya externa integrationer.
Se [SHARED-COMMERCE.md](SHARED-COMMERCE.md) för konkreta prototypregler.

### P-18 · Nätägare och avtalsparter, 2 december 2026

Håkan beställer elnätsägare per fastighet, separata nät-/elhandelsstatusar per
lägenhet och namngiven fastighetsägare/hyresgäst som avtalspart. När hyresgästen
ansvarar själv visas uttryckligen okänd avtalsstatus; känd ansvarig person är
inte automatiskt verifierad avtalspart. Äldre testdata kompletteras additivt.
Sparade avtalsfakta har företräde framför nya fiktiva grundexempel.

### Partnerns ersättningssynlighet · 8 december 2026

Håkan godkänner neutralt Resultat i partnernavigationen och villkorad Ersättningar.
Ingen ersättningsrätt innebär inga ekonomitabeller, tomma provisionsrutor eller
hänvisningar till andra partners villkor. Rätten knyts till partner, tjänst,
modell och månadsperiod; ekonomisk användarbehörighet prövas separat.
Befintlig historik och berättigade nollutfall bevaras. Förhandsvisning använder
samma effektiva partneranvändare. Kraftringens interna administration behålls.
Nya partners får ingen rätt automatiskt. Endast befintliga namngivna fiktiva
upplägg för vast/syd/estate1 har kompatibla standardperioder. Lokalt sparade
uttryckliga villkor går före dessa, även efter installation av testpaketet.
Ingen förändring av verkliga affärsvillkor eller backend ingår.
