# Partnerlabb – B2B-prototyp

Kraftringens interna resultatöversikt och arbetsytor för säljpartners,
fastighetsbolag och personalavtal. [Öppna portalen](https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site).
Privat Sites-inloggning gäller; källkoden är publik.

Ägare och samordnare: **Håkan Rusk (HakanRusk)**. Huvudkälla:
[HakanRusk/kraftringen-partnerlabb](https://github.com/HakanRusk/kraftringen-partnerlabb).
Övertagandet använder en ny, separat privat Site. Endast projekt-ID i
`.openai/hosting.json` är publiceringsmål; Ludwigs tidigare Site ska inte ändras.
Verifierad publiceringsstatus och kvarstående kontroller finns i WORKLOG.md
och GITHUB-STATUS.md. Utvecklingsagent och schemaläggning aktiveras separat.

## Elmarknaden på översikten

Kortet hämtar period, publiceringsdatum, SE4 och prisförändring från
`/api/market-report.json?view=summary`. **Läs rapporten** hämtar samma utgåvas
partneruppgifter med källor och uppdaterar även kortet vid ett veckobyte.
En sen utgåva får en varning. Rapporten är oberoende av demoklockan.
Tre interna råd kräver ett separat anrop med serververifierad behörighet.
Den statiska demon saknar tjänsten. Inga verkliga rapporter lagras i koden.

[Rapportformat, inläsning, migration och provning](docs/MARKET-REPORT.md).
Måndagsjobbet använder det privata gränssnittet för rapportarkivet.
Läsaren visar tidigare utgåvor och rättelser under rapporttexten.

## Resultat och partnerns ersättningsvillkor

Partnerns meny heter **Resultat**. Flikar, tabeller, beräkningar och Excelunderlag
för **Ersättningar** visas bara för partnerns berättigade tjänster och perioder,
och bara om användaren har åtkomst till ekonomiska uppgifter. Ingen ersättning
visas inte som noll eller saknad provisionsmodell. Berättigat nollutfall visas däremot.
Förhandsvisningen följer samma regler som vald partneranvändares inloggning.

Kim Admin: **Partner- & tjänsteadministration → Öppna samarbete → Ersättningsvillkor**.
Välj tjänst, ingen ersättning/provision/annan ersättning, månadsperiod och egen
fastställd modell. Ett nytt villkor ersätter den valda perioden och bevarar
perioderna utanför den. Avsluta normalt framåt i tiden så att historik finns kvar.
Nya partners har ingen rätt till ersättning som standard. Befintliga namngivna
fiktiva upplägg för Face2face, Savera och Exempelfastigheter bevaras tills de ändras.
Modellversioner fastställs fortfarande i modelladministrationen. Beräkningsmotorn
har en gemensam modellfamilj per partner, kopplad till huvudtjänsten; andra tjänster
får ingen rätt automatiskt. Detta är lokala prototypregler, inte serverbehörighet.

## Konsekvent navigation och partnerförhandsvisning

Vänstermenyn är fast för den inloggade användarens tjänster och rättigheter.
Undersidor ligger som flikar inom samma arbetsyta. Kraftringens vy samlar
kundkoppling under **Ordrar** och har extra partner-, tjänste- och administration.
För Lo ligger översikt, bestånd, inflyttning och ärenden i samma fastighetsyta.

Kim/Robin kan välja **Demovy → Partner · förhandsvisning**, organisation och
**Visa som** för en aktiv partneranvändare. Innehåll, orderurval och kontroller
följer exakt den användarens lokala demorättigheter. Valet bevaras vid omladdning.
**Avsluta förhandsvisning** återgår till intern vy. Intern orderhandläggning
behåller internmenyn även när en viss partners order öppnas. Saknas en aktiv
partneranvändare måste ett demokonto först skapas och få tjänster tilldelade.
Detta är fortsatt lokal prototypinloggning, inte serverbaserad behörighet.

## Gemensamma kunder, priser och provision

Administratören kan öppna **Testdata & affärsdatum → Installera testpaket
2026–2027**. Paketet lägger till 48 sammanhängande orderfall och ett
årsskiftesutkast utan att ersätta äldre data. CRM-affärer, kundregistret,
prisversioner, orderhistorik och provisionsrapporter delar portalens sparning.
Alternativet **Börja med befintliga data** aktiverar administration utan testpaket;
efter egna modeller har skapats installeras inte paketet över dem.

Prisadministration hanterar standard-, partner- och kampanjpriser samt
individuella demofferter. Ett utkast med ändrat pris kräver aktiv granskning;
registrerade orderkopior och låsta provisionsmånader bevaras. Kanalekonomi
fördelar direkta/gemensamma kostnader och hämtar provision via samma order-ID.
Saknad kostnadstäckning eller provisionsmodell blockerar CAC.

[Dataflöden, gränser och testfall](docs/SHARED-COMMERCE.md). Alla belopp och
kunder är fiktiva. Ändringen är ett PR-underlag; publicerad version framgår av
WORKLOG. Lokal rollstyrning ersätter inte serverbaserad behörighet.

## Fastighetsbestånd och äldre testdata

Varje fastighet visar sin elnätsägare. Lägenheterna visar separat status och
namngiven avtalspart för elnät respektive elhandel. Vid eget hyresgästansvar
visas namngiven ansvarig och **Okänd status – hyresgästen ansvarar själv**;
ansvaret innebär inte att avtalsparten är verifierad.

Det ursprungliga fiktiva beståndet kompletteras vid läsning. Administratören kan
spara uppgraderingen via **Testdata & affärsdatum → Uppdatera äldre testdata**.
Sparade avtalsfakta, egna nätägare, orderhistorik och prisversioner behålls.
Importerade fastigheter får okänd nätägare tills underlaget kompletterats.

## Gemensamt periodurval

Ett enda periodfält visar vald månad, vecka, år eller datumperiod. Ett klick
väljer en period och stänger väljaren. Välj intervall låter användaren klicka
på början och slutet; musdragning är en genväg. Alla mellanliggande perioder
ingår, även över årsskiften. Escape avbryter ett påbörjat intervall. Samma
princip gäller kvartal i den äldre ekonomivyn. Begränsade exempelunderlag
behåller sina tillåtna perioder och delperiodmarkeringar. Tidigare sparade
rapportfilter med luckor läses som ett sammanhängande intervall.
Operativa datum och bokföringsfält använder fortfarande sina datumfält.

## Nytt orderförslag att prova

Välj **Prova portalen med testanvändare** under **Logga in** och öppna ett
fiktivt konto. **Till inloggningen** tar dig tillbaka utan att välja konto.
Du kan även ange testadressen och demolösenordet `demo` på startsidan.
För orderförslaget finns fyra roller. De är Kraftringens
administratör och handläggare samt partnerns säljledare och säljare.
Säljaren ser sina egna ordrar/resultat och partnerns gemensamma kunder.
Säljledaren väljer en, flera eller alla säljare och kan rätta/omfördela ordrar.
Provision visas endast för säljledare och Kraftringen. **Användare & roller**
finns för administratören; där skapas demokonton och partners och roller/aktivitet ändras.
Kraftringenkonton har kvar **Partner · förhandsvisning** för handläggning.

**Ordrar & resultat** samlar en kurva för bindande avtal per dag/vecka/månad/år
med orderlistan och det befintliga vattenfallet. Försäljningsresultatet använder
bindandedatum; flödet använder ett separat urval efter registreringsdatum.
**Kvar här** och bortfallen filtrerar samma ordergrupp. Orderdialogen visar
sparad statushistorik, ansvarig säljare och loggade rättningar/omfördelningar.
Den registrerade orderns produkt, prisbild, status och historiska datum bevaras.

Detta är lokal rollsimulering utan lösenord, AD, e-postutskick eller
serverbehörighet. Kontoväljaren ersätter inte Sites privata åtkomst. Data delas
inte mellan datorer. Se [roller, datamodell och återgång](docs/PROTOTYPE-ROLES.md).
Äldre växeln **Återgå till tidigare vy** används inte i rollprototypen; en riktig
versionsåtergång görs via GitHub och Sites. Face2faces provisionsvy använder den bekräftade modellen med 1 500 kr per avtal
och 80 % garanterat förskott per godkännandemånad. Månadssammanfattningen har
fördjupning under **Så här har vi räknat** och ett separat räkneexempel.
90 nya fiktiva Face2face-ordrar (juli–september, sena bekräftelser till oktober)
läggs till en gång utan att ändra gamla ordrar. Välj dessa i provisionsvyn för
ett komplett daterat underlag. Äldre resultatrapporter finns kvar i Kraftringens partnerprofiler och blandas
inte med orderstatistiken.
Savera har fortsatt illustrativa villkor. Alla orderdata är exempel; inga betalningar görs.

## Produkter och prislistor

**Produkter** samlar produktguiden och säljpartnerns tidigare Avtalsfakta.
Välj Konsumenter/Företag och prislista. Varje produkt visar beskrivning,
passande kund, kundvärden, säljargument och länkar till befintliga filmer,
produktspecifikationer och villkor. **Skapa order** förifyller produkt,
kategori och prislista; kund kan skapas i samma flöde. Äldre Avtalsfakta-länkar
fungerar; fastighetspartnerns avgränsade avtalsfakta bevaras.

Alla belopp är tydligt märkta fiktiva exempel, inte webbplatsens skarpa priser.
Standard visas för alla; Face2face/Savera har varsin separat exempelprislista.
Urvalet är en demofunktion, inte serverbaserad behörighet. Individuella
företagsprodukter visar Prisunderlag saknas. Nya ordrar sparar list-ID,
version, datum och priskomponenter; registrerade ordrar ändras inte när
prislistvalet ändras. Äldre ordrar får inga påhittade prisreferenser.

Komplettera med godkända prislistor, giltighet, omfattning, moms och fulla
prisformler samt produktblad för framför allt Kraftringen Direkt och
företagens kvartspris. Källor och avgränsningar: docs/PRODUCT-CATALOG.md.

## Skapa partner och välj CRM

I Kraftringens interna demovy: **Partners → Ny partner**. Välj partnertyp;
för Säljpartner väljer du företag, konsumenter eller båda samt **Har eget CRM**
eller **Använd Partnerportalen som CRM**. Befintliga partners behåller eget CRM.
**Redigera partner** kan ändra arbetssätt utan att kundhistoriken försvinner.

Portal-CRM nås via **Öppna CRM** på partnerprofilen eller partnerns arbetsyta.
Kundkort har kontakt, ansvarig säljare, anteckningar och historik.
Organisationsnummer visas för B2B och personnummer för B2C. Anläggnings-ID
och nätområdeskod finns under Anläggningsuppgifter. Fälten kan kompletteras
senare och sparas även på befintliga kundkort. Ifyllda värden formatkontrolleras;
ingen kontroll mot kund- eller anläggningsregister görs. Pipeline:
Ny kontakt, Dialog pågår, Möte bokat, Offert skickad, Vunnen och Förlorad.
Öppna affärer behöver nästa aktivitet/datum; Förlorad behöver orsak.
**Elavtal i dag** samlar frivillig elleverantör, slutdatum, elområde, årsförbrukning
(hela kWh, exempelvis 250 000) och produktintresse från kundsegmentets bekräftade katalog. Översikten visar
idag/försenat, kommande sju dagar och avtal som löper ut inom sex månader.
Telefon och e-post är klickbara i kundlista och kundkort. Sökning i kunder,
pipeline och aktiviteter filtrerar direkt medan du skriver. Nästa aktivitet har
snabbval för idag, imorgon, om en vecka och om en månad.

Kundkortet börjar med en överblick över status, nästa aktivitet, avtalslut,
förbrukning och klickbara kontaktuppgifter. Formuläret finns under överblicken.
Datum visas med svensk kort månad och årtal för andra år. Äldre sparade decimaler
i förbrukningen bevaras exakt när andra uppgifter ändras.

Pipeline visar antal öppna affärer och deras angivna års-MWh för aktuellt filter,
samt årsförbrukning per steg och hur många affärer som har underlag. **Flytta till nästa steg** öppnar kortet med nästa steg förvalt;
du kan fylla i nästa aktivitet och spara eller avbryta. Avslutade steg har ingen
sådan knapp. Partnern använder vänstermenyn utan dubbla flikar; interna CRM-vyer
behåller flikarna.

Vunnen ger ett tydligt besked på kortet och efter sparning om separat
avtalsprocess och att inget har skickats. Datumkolumnen visar avslutsdatum för
Vunnen/Förlorad; okänt äldre datum visas som Datum saknas. Datum och historik
bevaras vid redigering. Vunnen skapar inget avtal eller resultat.
Använd fiktiva uppgifter; data delas ännu inte mellan användare.

## Övriga arbetsflöden

- Interna **Partners → Kunder & avtal / Insikter** visar fiktiva periodutfall,
  bestånd och villkorade scenarier. Periodlistor är nyast först; september är
  initialt månadsval. Oktober/kvartal 4/år 2026 har underlag till **7 oktober**.
  På mobil öppnas kontrollerna med **Visa filter**; period, datadatum och aktivt
  urval syns även när filtren är stängda. **Dölj filter** ändrar inga urval.
  Desktop visar kontrollerna direkt. Öppningen är tillfällig och återgår till
  stängd vid omladdning eller partnerbyte utan att rensa sparade rapportfilter.
- Säljpartner ser egna resultat, Avtalsfakta, Academy och stöd; portal-CRM
  tillkommer för partnern som valt det arbetssättet.
- Fastighetsbolag registrerar manuellt eller granskar Excel, bifogar befintliga
  fullmakter och förmedlar till Kraftringen. Hyresgästen har inga portalsteg.
  **Ert samarbete** visar inflyttning, egna resultat och ytterligare tjänsteförslag.
- Personalavtal har partnertyp/översikt; erbjudande och anmälningsflöde inväntar underlag.
- Fullständiga Elakademin, äldre demokurser och B2C-samtalsbibliotek finns kvar.

## Lokal data och app på hemskärmen

All appdata sparas lokalt i webbläsaren (localStorage/IndexedDB). Demoväljaren
är inget behörighetssystem. **?demo=inflyttning** har separat fiktiv lagring.
JSON-export innehåller inte fullmaktsfiler eller samtalsljud och är inte en
fullständig backup. Testa inte med verkliga kunduppgifter.

**Installera app** på översikten och **Lägg till som app** i menyn visar instruktioner för iPhone/iPad, Android och dator.
Din enhet är förvald och du kan byta. På iPhone: Safari → Dela → Lägg till på
hemskärmen. Direktknappen visas när webbläsaren erbjuder installation.
Internet och Sites-inloggning behövs. App/webbläsare kan ha separat lokal data;
installation synkroniserar inget. Ingen service worker/offlinekopia finns.

Den nya webbadressen har egen webbläsarlagring. Exempeldata följer med koden;
personliga utkast, bilagor, samtalsljud och utbildningsframsteg från den gamla
adressen flyttas inte automatiskt. En gammal appikon öppnar fortfarande den
gamla portalen: lägg till appen från den nya adressen. Den inbyggda fullständiga
Elakademin och lokala materialfiler följer med. Filmer strömmas fortfarande
från sina befintliga externa medieadresser; ingen ny medietjänst har aktiverats.

## Kör och testa

Portalen har inget byggsteg eller runtimeberoende:

```sh
python -m http.server 8000 --directory dist
```

QA använder Node 24 och Python 3.12:

```sh
npm ci
npm test
```

16 underhållna Node-/DOM-sviter plus JavaScript-syntaxkontroll. Browsermiljö och
kommandon: [qa/README.md](qa/README.md). GitHub Actions kör Node/DOM och centrala
Chromiumflöden på PR, push till main och manuell start. **QA gate** kräver båda
jobben. Workflowen använder inga secrets och publicerar inte. Grenskydd måste
aktiveras separat för att tekniskt kräva kontrollen; status finns i GITHUB-STATUS.md.

## Läskarta

| Behov | Läs |
| --- | --- |
| Starta utvecklingspass | AGENTS.md, MISSION.md, senaste WORKLOG-posten |
| Produktbeslut eller ändra flöde | docs/DECISIONS.md, berörd QA |
| Välj nästa uppgift | BACKLOG.md |
| GitHub, integration, publicering | RUNBOOK.md, GITHUB-STATUS.md; samarbete i COLLABORATION.md |
| Förbereda pilot | PILOT-MISSION.md, PILOT-FACTS.md, PILOT-ACCEPTANCE.md |
| Öppna verksamhetsbeslut | PILOT-DECISIONS.md |
| Konkret förslag till gemensam lagring | docs/BACKEND-PILOT.md |
| Historiskt belägg | docs/archive/2026-10-14/INDEX.md och Git-historik |

Historik arkiveras; nya beslut skrivs en gång i beslutsdokumentet och länkas
från övrigt arbetsminne. Arkivets gamla instruktioner gäller inte framför aktuella regler.

Produktguiden har en kompakt jämförelsetabell med ikoner och genvägar till
produktkorten. I Kraftringens vy: **Produkter → Partnerns produktsortiment**
(även **Sortiment & prislistor** på partnerns flikrad) väljs kundkategorier,
produkter och prislistor per säljpartner. Valen styr produktguiden och nya
order/utkast; äldre registrerade ordrar och prisögonblicksbilder behålls.
Ett äldre utkast med borttaget val måste ändras uttryckligen innan det kan sparas.
Inställningarna är lokala demodata, inte serverbehörighet eller delad lagring.
Utan tilldelade produkter/prislistor spärras nya ordrar. Standard utan sparad
konfiguration följer partnerprofilens kundkategorier och tidigare prislisturval.

Orderflödet använder nu **Godkänd → Orderbekräftelse skickad → Bindande avtal**.
Ånger visas som en avgrening efter utskicket och är bara valbar före bindande
avtal. Provisionsförskott/avräkning utgår fortsatt från Godkänd respektive
Bindande avtal (tidigare Bekräftad); utskicket i sig ger ingen ytterligare
provision. Äldre orderdatum, priser och historik bevaras. Inga verkliga utskick.

Bindande avtal omfattar även väntan på avtalsstart; nästa steg är Aktivt avtal.
Äldre väntestatus visas sammanslagen utan att ändra sparad historik eller provision.

Kan inte bekräftas är slutligt bortfall före utskick. Behöver kompletteras är
ett separat vänteläge med sparad orsak, utan att räknas som slutligt bortfall.

**Så stämmer siffrorna** visar avstämningen för varje fas. Äldre ordrar med
okänd bortfallsfas finns kvar i totalen men redovisas utanför det avstämda flödet.

## Gemensam Kundrum-stil

Marinblå navigation, gul aktiv huvudmeny, rosa primärknappar och ljusblå
informationsytor följer Håkans bildreferens från 27 oktober. Samma tema används
i partner- och internvyer, formulär, produktguide och fristående utbildning.
Från 28 oktober följer gränssnittet den bifogade grafiska manualen: lokal
Poppins, exakta profilfärger och godkända originallogotyper med friyta även
i utbildningssidor och appikoner. Korall visar bortfall, orange väntande arbete.
Se [grafisk profil](docs/BRAND-PROFILE.md) för regler, källor och avgränsningar.
Befintliga filmer, dokument och demoillustrationer är bevarade; deras inbyggda
grafik är inte därmed fullständigt profilgranskad.
Stilen och diagramvisningen kan återställas via Git-revert och ny publicering
utan att kund-/orderdata, historik eller provisionsvillkor ändras.

## Textmejl i prototypen

Spara utkast, öppna ordern och välj **Skicka testmejl med TXT**. Fullmaktsvalet ger en separat testtext. Alla verkliga mejl går till hakan.rusk@kraftringen.se via Resend. Servernyckeln finns endast i Sites.

Nya testutskick sparar bilagornas exakta text i orderns avsnitt **Skickade dokument**. Öppna filnamnet för att läsa texten eller välj **Skicka om testmejlet** för att skicka samma bilagor. Återsändningen loggas med tid och meddelande-ID. Äldre utskick visar de sparade filnamnen.

Resends kvittens sätter **Skickad**, aldrig Registrerad. Filtrera på **Skickade ordrar (utskicksdatum)** för även senare registrerade utskick. Intern handläggare kan efter kontroll av kompletta handlingar uttryckligen simulera mottagning. Inga kundsigneringar eller mejlreturer är anslutna. Orderdata och utskickskvittenser sparas fortfarande i webbläsaren. Ett osäkert utskick återupptas med samma låsta underlag inom 22 timmar; därefter krävs manuell avstämning i Resend. Ingen automatisk omsändning.

`dist/` är fortsatt frontendkällan för QA. `runtime/` använder Sites Vinext-starter och `POST /api/order-mail`. `npm run build` kopierar frontend till runtime och genererar ignorerade `dist/server`, `dist/client` och `dist/.openai` för publicering. Kör Sites installation i runtime vid ny checkout. Huvudportalen måste behålla ägarprivat Sites-åtkomst: API:et förlitar sig på den plattformsgränsen, inte demokontot. Ingen publik kundlänk införs i detta steg.


## Kundportal · anonym tjänstedemo

Välj Alex Kund, Sam Förvaltning eller Robin Kundadmin i demoinloggningen. Exempelköpings kommun, dess förvaltningar, personer, avtal och sensorer är fiktiva. Kundportalen visar avtal och utrustning, dialogförfrågningar, sensorbeställningar och support. Kraftringens handläggare öppnar Kundärenden för status och återkoppling.

Kundanvändaren ser egna ärenden inom sin förvaltning. Förvaltningsansvarig ser förvaltningens ärenden. Kundadministratören ser alla förvaltningar och kan hantera kundroller. Delningen är en lokal demosimulering i samma webbläsare. Kommunens Dynamics-registrering, vidarebefordran och mötesbokning simuleras. Kalender, priser, teknisk kundportal och verklig integration behöver konfigureras inför pilot. Beställningar över 20 sensorer och möjliga dubletter flaggas med illustrativa regler.

### Excelbaserat fakturaunderlag för Face2face

Under Provision kan partnerns säljledare och Kraftringen välja månad och ladda ned fakturaunderlag som Excel. Vyn och exporten använder Godkända avtal, Bindande avtal som täcks av förskott och Bindande avtal utöver förskotten. Varje godkännandemånad avräknas separat; ett delvis täckt avtal räknas i tredje gruppen med endast återstående ersättning.

Exporten omfattar partnerns underlag oberoende av säljarfilter och innehåller formler, månadsöversikt, avräkning och order-ID utan kunduppgifter. Ofullständiga händelsedatum stoppar export; fristående räkneexempel kan inte exporteras som försäljningsunderlag. Ett uttryckligen valt exempelpaket märks som urval. Säljare och kundroller saknar funktionen. Rollsepareringen är fortfarande lokal prototyplogik. Andra partners saknar bekräftad provisionsmodell och får inte Face2faces fakturaunderlag.

Filen visar beräknad ersättning, inte faktisk betalning eller tidigare fakturering. Den skickar ingen faktura. Kraftringens export innehåller separat konfigurerbar merkostnad (39 kr); partnerexporten innehåller ingen intern kostnad.

### Inloggning och kontakt i prototypen
Startsidan visar demoinloggning och partnerinformation. Använd en adress från
**Testanvändare** och lösenordet `demo`, eller välj profilen direkt på testsidan.
**Logga ut** återgår till startsidan. Detta är inte säker autentisering.
Konto- och partnerförfrågningar sparas endast i aktuell webbläsare och kan läsas
av administratörens demokonto under **Användare & roller**. Ingen e-post skickas.
En verklig mottagare och leverans behöver anslutas inför pilot.
Kundstartsidan visar högst tre öppna ärenden; **Mina ärenden** innehåller hela listan.
Periodfilter ligger före berörda siffror; bindandedatum och registreringsdatum
är separata urval eftersom de svarar på olika frågor.

### Kraftringens arbetsyta (november 2026)
Kraftringens demokonton har fem arbetsområden: Översikt, Försäljningsanalys,
Partners, Ordrar och Provision & fakturaunderlag. Partner- och kundroller behåller
sina befintliga vyer. Flödesstaplar öppnar exakt motsvarande orderurval.
Analysen använder lokala ordrar, inte fristående äldre rapportfixturer. Inkomna
ordrar är skapade i perioden (registreringsdatum används om skapandedatum saknas),
exklusive utkast. Händelse-KPI använder första sparade händelsedatum; önskat
startdatum ersätter aldrig en saknad aktiv-händelse. Vattenfallet visar däremot
ordergruppens hittills uppnådda steg, även efter vald period.

Kostnader allokeras explicit per partner och inkomstmånad. CAC för delurval visas
bara när hela kostnadsgruppen täcks; okända kostnader blir inte noll. Administratören
kan välja **Ladda fiktivt analysunderlag** för illustrativa kostnader och
bortfallsorsaker för befintliga exempelordrar. Befintliga värden ersätts inte.
Kompletteringarna ändrar inte orderhistorik eller faktisk provisionsberäkning.
Nya ordrar utan kanal visas som Ej angiven. Fält/telefon för ursprungliga
exempelpaket är uttryckliga demoantaganden.

Partnerarbetsrummen samlar profil, ansvar, användare, modellbeskrivningar och
underlag. Modellversioner är daterade förslag, inte aktiverade nya beräkningsregler.
Face2faces befintliga motor och Excel-export återanvänds; saknade datum blockerar
summor. Granskningsstatus och anteckningar är lokal demo, inte fakturering eller
betalning. Äldre ekonomiskt underlag finns kvar via en separat ingång i ekonomivyn.

Excel-exportens flik **Indata** visar godkännandemånad på rader och
bindandemånad i kolumner, med antal godkända, bindande och ännu inte bindande
vid exportmånadens slut. Matrisen fylls automatiskt från samma orderurval som
fakturaunderlaget. Orderunderlag visar båda månaderna per order. Årsskiften stöds;
framtida bindandedatum räknas inte före exportens brytdatum.

Kraftringens gemensamma periodfilter stödjer flera valfria månader inom valt år.
Välj Period → Månad och kryssa i månaderna. Minst en månad behålls; ett årsbyte
flyttar valda månader till det nya året. Diagrammet Från order till aktivt avtal
visar perioden uttryckligen och dess orderurval följer samma månader. Trenddiagrammet
visar en punkt per vald period.

### Utbildningsprogram med personliga kunskapsprov

Utbildning öppnar nu ett program med tio moment och tre tillämpningsfrågor per moment. Alla svar ska vara rätt i samma försök; förkunskaper måste vara godkända. Interaktiva övningar visar nätroller, balans, områdespriser, förbrukningsvägt pris, säkringsgrad och fördelning av säkringsvärde. Produktinnehållet bygger på beställarens bilder och länkade källor; exakta affärsvillkor och Stabils avräkningsenhet måste produktgranskas.

Resultat sparas per demokonto och innehållsversion. Äldre filmer, Elakademin och klarmarkeringar finns via Filmer & tidigare material, men ger inga automatiska provgodkännanden. Förvald orderregel för partnersäljare och säljledare kräver de fem grundmomenten; de fyra portföljprodukterna kräver även relevant produktmoment. Intern handläggning är undantagen. Spärren kontrolleras när utkast sparas, order registreras via orderfunktionen och dokument skickas; befintliga ordrar bevaras. Administratören kan ändra kraven per produkt under Utbildning → Kraftringen · utbildningsuppföljning och krav. Reglerna gäller alla partners som har produkten.

Resultat, krav och ändringslogg är lokala prototypdata med återställning vid sparfel. Detta är inte en säker certifieringslösning: identitet, provrättning, resultat och orderkontroll måste flyttas till server vid skarp drift.

### Berättade utbildningsfilmer

Varje moment inleds med en automatiskt spelad bildfilm med fem avsnitt, undertexter,
svensk webbläsartalsyntes när tillgänglig, tempo, paus och repetition. Utan svensk
röst eller vid ljudfel fortsätter tidsatta undertexter med tydligt besked. Det är
webbfilmer, inte inspelade MP4-filer. Filmvisning ger aldrig provgodkännande.
Flikbyte pausar, sid-/kontobyte avslutar ljudet. Manus och kundfrågor finns i
expanderbar fördjupning; grundsammanfattning och interaktiva övningar bevaras.
Tio manus med sammanlagt femtio avsnitt fördjupar kunddialog, prisreferenser,
profil-/volymrisk och produktjämförelser. Diagrammens räknevärden är illustrativa.
Provversionen och befintliga godkännanden ändras inte av denna innehållsutökning.
Rapporterna använder ett enda periodfält. Öppna det för att välja månad, vecka,
år eller datum (äldre ekonomirapport har även kvartal). På mobilen öppnas en
bred dialog nederst på skärmen. En period markeras med ett tryck och bekräftas
med Visa. Sammanhängande period aktiverar start- och slutmarkering; alla perioder
däremellan ingår. Avbryt/Escape lämnar både periodtyp och rapporturval oförändrade.
Veckor visar även datum. Ingen dragning, periodbrickor eller fristående tillägg.
Samma urval styr resultat på bindandedatum och orderflöde på registreringsdatum.
Äldre rapporter begränsas av tillgängligt exempelunderlag. Aktiva kundbestånd
avser senaste brytdatum; sammanhängande churn använder periodens ingående bas.
Provision visas per månad utan dubbelräkning av kumulativa saldon. Dag-/veckourval
i fakturaunderlag visar uttryckligen hela berörda månadsunderlag. Detaljgranskning
och Excel öppnas från respektive månadsrad och gäller den månaden.
Enskilda händelsedatum, exempelvis leveransstart, är fortsatt ett datum.

Provisionsfliken har en enda tabell med godkända avtal, nya bindande avtal,
förskott, tillägg och total provision per vald månad. Visa beräkning öppnar
månadens avräkning i en dialog. Fakturaunderlag (Excel) exporterar just den
radens månad, oavsett vilken beräkning som senast öppnades. Saknat underlag
eller fristående räkneexempel spärrar export med förklaring vid raden.
Ordrar & resultat har ett gemensamt periodval ovanför resultat och orderflöde.

### Utbildning och säljstöd

Gemensam navigation skiljer Kurser & prov från Samtalsexempel, Säljmanus,
Förstå elfakturan, Viktiga länkar och Filmer & handböcker. De 18 befintliga
Elakademin-filmerna, PowerPoint och PDF:er har direkta ingångar. Äldre
demokurser, bokmärken och klarmarkeringar finns kvar via tidigare översikt.
B2C-ljudbiblioteket fungerar även på academy-library; dess partner-/demoavgränsning
och lokala IndexedDB bevaras. Skrivna bra/dåliga dialogexempel är fiktiva.
Nya kursillustrationer är animerade SVG-diagram, inte nyproducerade MP4-filmer.
Paus och reducerad rörelse respekteras. Godkännanden och orderkrav ändras inte.

### Fastighetsbestånd
Öppna beståndet som Lo Förvaltare och välj en lägenhet. Beställ inflyttningsavtal
för en ny hyresgäst via Inflyttningsservice. Det äldre lokala serviceunderlaget
har ett simulerat kvitto. Välj Anmäl utflyttning för separata sista avtalsdagar.
Handlägg testbesked i det interna partnerrummet under Inflyttningsservice.
Se [provkörning och avgränsningar](PROVA.md).
Kraftringens administratör styr funktionen per partner under Samarbete & produkter.

Partnerkonton delar fem menyingångar. Tjänster visar partnerns tilldelade
säljinriktningar och aktiverade fastighetsfunktion. Under Fastigheter finns
Översikt, Fastighetsbestånd och Ärenden. Inflyttning från startsidan och
lägenheten använder samma registrering. Äldre serviceunderlag från Excel har
kvar sin tidigare handläggning. Nya rader går till Inflyttningsservice. Under Partners → Tjänster kan Kraftringen
förhandsvisa den valda partnerns arbetsyta.

### Fastighetspartnerns huvudflöde
Översikten visar Mina fastigheter för fastighetspartner med aktiverad funktion.
Sök bostad eller öppna en fastighet. Anmäl inflyttning förifyller bostaden och
använder det befintliga flödet för fullmaktsbilagor. Excel matchar befintliga
bostäder och sparar nya fastigheter, lägenheter och avtalsbeställningar i samma steg
efter granskningen. Manuellt underlag utan lägenhetsnummer kan fortfarande sparas,
men kopplas inte till beståndet. Äldre ärenden och demoavtal bevaras.
Visningsel kräver separat bekräftad betalare och start för varje avtalsdel.
Beställningen ger ingen fysisk inkoppling. Registrera nätbesked och faktisk
uthyrning oberoende av avtalen. Ingen verklig integration är ansluten.

### Sammanhängande perioder och fastighetsprovision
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

### Avtalsunderlag i fastighetsbeståndet

Elhandel och elnät visas oberoende från läsmodellen. Saknade fakta ger
Underlag saknas; en beställning är inte ett aktivt avtal eller faktisk utflyttning.
Äldre testunderlag märks som ej verifierat, och historiska handlingar behålls.
Lägenhetens ”Visa fiktivt avtalsflöde” visar olika slutdatum, partiell visningsel
samt nästa hyresgäst utan att ändra sparad data eller skicka något.

Transportfri projektor, tekniskt användningsexempel, tester och återstående
systemverifiering finns i [docs/ESTATE-INTEGRATION.md](docs/ESTATE-INTEGRATION.md).
Ingen anslutning till CRM, Gazelle eller nätägare är aktiverad.

## Provisionsmodeller i administrationen – 26 november 2026

Intern adminsida `commission-models` laddar nu studion från `admin-studio/index.html` under Partnerlabbets egen adress. Ingen separat Sites-inloggning eller extern länk behövs. Alla sex studiovyer och Excel-export finns lokalt i samma leverans.

Endast Kraftringens demoadministratör får öppna vyn; direkt öppning av barnsidans URL laddar inte appen. Demoroller är fortfarande inte serverautentisering. Portalens riktiga privata ägaråtkomst bevaras. Endast fiktiva data finns i studion. Studions lokala lagring är separat från portalens orderdata; tidigare förslag på den fristående studions adress migreras inte automatiskt.

## Provisionsstudion: flera kalenderår

Från/Till månad skapar sammanhängande månadsrader över årsskiften (högst 100 år
per urval). Modellversioner → Ny version föreslår dagen efter sista versionens
slut. Ange slutdatum och nivå; även senare kalenderår kan väljas. Sista versionen
kan också delas. Luckor, överlapp och förkortning av modellkedjan stoppas.
Befintliga 2026-serier förlängs inte automatiskt: lägg uttryckligen till önskad
fortsättning. Saknad modelltäckning ger fel med avtals-ID/datum, inte nollersättning.
Demots godkännanden ligger 2026; senare bindande/aktivering finns även 2027.

Rak ersättning använder bindande-/aktiveringsdatum. Förskottsmodeller behåller
nivån från godkännandet. Rapporter använder låsta godkännandemånaders egna regler
även vid senare års avräkning. Simulatorn visar fortsatt hypotetiska ändringar.
Gamla snapshots och lagringsnyckeln bevaras utan automatisk omskrivning. Låst
månad kan inte låsas om. Excel använder samma rapportlogik och anger regelkälla.
Fortsatt lokal demo, inte ekonomisystem eller gemensam beräkningsmotor för portalen.

`qa/commission-studio-multiyear.mjs` ingår i `npm test`: sex partners/tre typer,
årsskifte, gränsdatum, skottår, gamla låsningar, förskottsavräkning, omladdning,
sparfel/flikkonflikt och faktisk XLSX-serialisering/återläsning. Chromiumtestet
provar dessutom modellfortsättning och faktisk Excel-nedladdning för tre typer.

## Tjänster, användare och inflyttningsavtal · december 2026

Öppna Testanvändare och välj Saveras säljledare för att prova försäljning, kundrum,
inflyttningsservice, bestånd, resultat och utbildning i ett partnerrum.
Face2face visar försäljning och Exempelfastigheter visar fastighetstjänster.
Kraftringens administratör väljer organisationens tjänster under Partners → Tjänster
och användarens rättigheter under Administration → Användare → Tjänster.
En ny användare får sina arbetsytor efter uttrycklig tilldelning.

Inflyttningsservice skapar ett mottagningskvitto och en order per vald avtalsdel.
Kraftringen handlägger beställningarna under Inflyttningsavtal. En simulerad
bekräftelse skapar en kundhandling med fullmakt, startdatum och ångerinformation.
Avtalsfakta uppdateras vid ett uttryckligt startbesked. Elhandel följer partnerns
fastställda provisionsmodell. Den separata tjänsten för äldre serviceärenden,
utkast och bilagor är fortfarande tillgänglig. Alla nya handlingar är lokala demohandlingar.

Vid demoinloggningen finns också en fristående övningsportal. Dess funktionskarta
och tolv kontroller nås via Kim Admin. Övningen återställs vid omladdning.
Ordinarie partnerrum använder den befintliga lokala sparningen. Individuella
rättigheter är demobehörigheter i webbläsaren.

### Excel till Inflyttningsservice

Välj Lo Förvaltare → Inflyttningsservice → Importera inflyttningar från Excel.
Knappen **Prova med två inflyttningar** hos Exempelfastigheter öppnar Excelmallen
med två fiktiva PDF-bilagor när inget utkast finns. Inget registreras vid öppning.
Mallen har två fiktiva rader med datum relativt affärsdagen. Skriv anläggnings-ID
som text med 18 siffror. Komplettera avtalsdelar, produkt, nätägare och fullmaktens
omfattning i granskningen vid behov. Bifoga och kontrollera testfullmakten per rad.
Endast valda giltiga rader ingår. Om någon av dem inte kan registreras sparas
inga beställningar i urvalet. Övriga rader finns kvar som utkast i fliken.

Inom samma partner återanvänds en entydig privatkund med samma fiktiva e-post
och namn. Motstridiga kunduppgifter stoppar importen. Testbilagor finns i IndexedDB.
Befintliga serviceärenden konverteras inte. Den separata guiden ?demo=inflyttning
har kvar sitt isolerade serviceflöde. Inga verkliga utskick görs vid Excelimport.
Kör node qa/excel-contracts.mjs och python qa/property-intake.py --suite excel.

## Testklocka för order och rapporter

Under Administration → Testdata kan du flytta affärsdatumet dag för dag. Välj
rapportperiod i Försäljningsanalys, Kanalekonomi och provisionsvyn. Fem
avstämningar med förväntade volymer, CAC och provision finns i
[Gemensamma dataflöden](docs/SHARED-COMMERCE.md#följ-årsskiftet-dag-för-dag).
Kör det riktade testet med `node qa/commerce-clock.mjs` efter `npm ci` (Node 24).

### Dashboard och provisionsöversikt
Partnerns Översikt visar försäljning, arbetsköer, fastighetsstatus och ersättning
för tilldelade tjänster och behörigheter. Månadsvalet styr försäljning och
ersättning, medan aktuellt bestånd och arbetsköer följer portalens affärsdatum.
Gemensam provisionsrapport visar månadsantal, modellnivåer, förskott, tillägg,
total och kvarvarande avräkningssaldo. Så här har vi räknat visas direkt på sidan.
Excel innehåller rapport, orderrader, modeller, avtalsdatum och avräkning.
Äldre rapporter behåller sina underlag och visar också beräkningsförklaringen på sidan.


Den gemensamma översikten grupperar innehåll och åtgärder per tjänst: försäljning, fastigheter/inflyttning, ersättning och kontakt. Samma periodväljare och vattenfall används i säljyta, översikt och ordervyn. Ersättning redovisas per berörd hel månad; aktuella arbetslistor är oberoende av urvalet. Inloggningssidan leder till den gemensamma portalens testanvändare; den äldre fristående övningsfilen finns kvar som referens.

## Digital kundanskaffning

I den gemensamma portalens interna meny öppnar **Digital kundanskaffning**
(`#digital-kundanskaffning`) senaste rapporten och ett arkiv med samtliga utgåvor.
Kraftringens administratör och handläggare ser menyn. Den döljs i partnerns
förhandsvisning samt för kund- och partnerkonton. Den separata kundbekräftelsen
har ingen rapportväg. Ren statisk körning ger ingen rapportdata.

Servern kontrollerar identiteten från den privata webbplatsen. Ägaren enligt
befintlig intern behörighet och insläppta besökare med inloggad adress på
kraftringen.se kan läsa. En ansluten behörighetstjänst har företräde. Demorollen
styr endast vyn. Att öppna sajten för allmänheten kräver ny autentisering
av tjänsteanropen. Behåll nuvarande privata åtkomst.

Veckouppdraget hämtar aktuell sajtadress och tjänsteåtkomst från Sites get_site.
Skicka endast till den egna current_live_url med OAI-Sites-Authorization enligt
Sites och X-Acquisition-Task satt till acquisition-v1. Inga omdirigeringar,
webbläsaruppgifter eller sparade nycklar. Läs GET
`/api/digital-kundanskaffning?instructions=1` för datum, schema och arbetsgång.
Utgå från föregående avslutade svenska ISO-vecka. Sök och kontrollera primärkällor
för sök och AI-svar, annonsering och affiliate inom svensk elhandel. Redovisa
exempel, analys och tre prioriterade, mätbara åtgärder för webbteckning.
Kontrollera arkivet före publicering. Validera, publicera och läs tillbaka enligt
serverns instruktioner. Varje vecka har ett unikt id. Startbilden ligger separat.
Ingen ändring av källkod eller publicering av ny sajtversion krävs vid veckokörning.
D1-tabellen acquisition_reports skapas med migrering 0002. Rapportinnehåll
ingår varken i appkoden, lokal export eller elmarknadsrapportens flöde.
