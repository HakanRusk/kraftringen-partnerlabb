# Gemensamma dataflöden · 2 december 2026

Utgångspunkt: de tidigare separata HTML-prototyperna
`Partnerlabbet_prisadministration.html`, `Kraftringen_forsaljningsanalys_2027.html`,
`Provisionsstudio_gemensam_prototyp.html` och `Partnerlabbet_CRM_till_order.html`.
Funktionerna är implementerade som portalmoduler, inte inbäddade HTML-appar.

## Underlag och bevarande

- CRM-affären länkar via `customerId` och `orderId`. Ordern använder samma
  `orderWorkspace.customers` och har `sourceDealId`. Upprepad orderstart återöppnar
  samma utkast. Identifierare matchas inom partner; tvetydiga kopplingar spärras.
- Kunduppdateringar synkas mellan länkad CRM-post och kundregister.
  Orderns `customerSnapshot` och `priceSnapshot` är historiska kopior.
- `state.commerce` lagrar prisfamiljer/versioner, modellförslag/fastställda
  modeller, låsta rapporter, kostnadsjournal, kostnadstäckning och händelselogg.
  Ordinarie `Portal.save` ger atomisk återställning och flikkonfliktsskydd.
- Provisionsmotorn läser orderregistrets ID:n och daterade händelser. Den skapar
  inget separat aktivt avtalsregister. Fastighetspartnerns testordrar är uttryckliga
  fiktiva elhandelsavtal; inflyttningsärenden och CRM-status Vunnen skapar inga avtal.
- Äldre studioförslag finns på `#legacy-commission-studio`; äldre orderrapporter
  på `#legacy-order-commission`. Fastighetsrapporten använder äldre aggregat för
  perioder före gemensam modellstart. Underlagen summeras inte ihop automatiskt.

## Prisregler för denna prototyp

Affärsdatumet vid registrering styr gällande pris, inte önskad leveransstart.
Giltighetsdagarna är inkluderande. Prioritet: kampanj, partnerpris, standard.
Lika prioriterade listor för samma partner/produkt/dag blockerar prisval.
Både produktbehörighet, prisfamiljstilldelning och versionens partnerurval gäller.

Fastställda prisuppgifter redigeras inte. En ny version kan korta föregångarens
slutdatum, men ändrar aldrig orderkopior. Retroaktiv fastställning spärras.
Ett utkast måste uttryckligen acceptera ändrad prisbild före sparande/registrering.
En offertprodukt kräver adminens formel, priser, villkor och giltighet före
registrering. Kampanjvillkor/efterpris sparas med ordern; ingen faktureringsmotor
eller faktisk automatisk övergång av kundens faktura ingår.

## Provision och kanalekonomi

Rak ersättning följer modellversionen vid bindande respektive aktiverat avtal.
Förskott och senare avräkning följer godkännandemånadens modell. Modeller är
sammanhängande och får inte ändra låsta perioder. En månadsrapport låses i ordning
från första modellmånaden och bevarar order-/modellkopior. Förslag visas separat
från fastställda villkor. Admin och partner läser exakt samma rapportfunktion.

Övergången är avgränsad till ordrar med godkännande (eller inkomstdatum för ännu
ej godkända) från modellstart. Äldre orderkohorter ligger kvar i äldre rapporter;
ingen automatisk ekonomisk migrering eller dubbel summering görs.

Kanalekonomi följer inkomna ordermånadens kohort. Provision summeras från
månadsposter via order-ID, aldrig genom att samtidigt lägga på äldre
partnerkostnadsjournal. Förskottsavräkning fördelas deterministiskt över
kvalificerande orderrader i datum-/ID-ordning; raden är en fördelning av
kohortens utfall, inte en separat ersättningsrätt. Kostnader kan fördelas lika,
efter order/bindande/startade eller egna procent. Unika referenser spärrar
identiska kostnadsreferenser, men kan inte upptäcka samma faktura med annat namn.
Kostnadstäckning måste bekräftas. Delvis kanalurval ger inte falskt exakt CAC.
Prognosen är illustrativ; provision följer bindande volym och inga kapacitetssteg
eller faktisk marginalkostnadsmodell ingår.

## Testa i portalen

1. Logga in som Kim Admin. Öppna Testdata & affärsdatum och installera testpaketet.
   48 kunder och registrerade orderfall, 34 CRM-poster, ett årsskiftesutkast,
   tre partners/modeller, två kostnadsmånader och sju prisversioner tillkommer.
   Befintliga exempel, utbildningsframsteg och sparad historik bevaras.
2. Sätt datum 2027-01-01. Öppna årsskiftesutkastet. Savera går från 59 kr/mån
   och 5 öre/kWh till 69 kr/mån och 6 öre/kWh. Spara utan godkännande: spärr.
   Godkänn ändringen: sparning lyckas. Den registrerade decemberordern har v1 kvar.
3. Öppna prisadministration. Kopiera en lista, skapa en ny version med framtida
   datum och välj produkter/partners. Fastställ. Prova överlappande prioritet.
4. Öppna Kunder & orderkoppling, starta Testkund Ny affär AB. Samma order öppnas
   vid nästa klick. Testkund Offert AB kräver individuell demoffert under samma
   interna sida innan ordern kan registreras. Återgå till Demovy Kraftringen
   efter att orderdialogen öppnats i partnerns arbetsrum.
5. Sätt datum 2027-03-31. Face2faces gemensamma rapport visar 9 600 kr i december,
   10 500 kr i januari och 900 kr i februari. Savera visar 3 000 kr i december;
   fastighetspartnern 1 500 kr i januari. Samma belopp visas för partnerns säljledare.
6. Skapa/fastställ modellförslag och jämför utfall. Lås december, prova ändring
   som berör låsningen och ladda ned Excel med rapport, orderrader och modeller.
7. Kanalekonomi januari: Webb visar CAC/startat 2 900 kr vid ursprungligt testpaket.
   Avmarkera kostnadstäckning: CAC blir Underlag saknas. Prova fördelningsnycklar
   och prognosreglage. Ladda om: sparade ändringar finns kvar.

### Följ årsskiftet dag för dag

I **Administration → Testdata** väljer Kim Admin affärsdatum och sparar. Knapparna
**Föregående dag** och **Nästa dag** flyttar klockan en kalenderdag. Rapportperioden
väljs separat i respektive rapport. I Försäljningsanalys kan december ligga kvar
medan observationsdagen flyttas in i januari. Partnerorderns periodfilter följer
som tidigare registreringsdatum, med skapandedatum för utkast och skickade ordrar.

Orderläsmodellen använder daterade statussteg och explicita registerfält. Händelser
ingår från och med sin svenska kalenderdag. Före första kända dag syns ingen order.
En skapad order visas som utkast fram till första belagda försäljningssteg. För
äldre data visas senast belagda status. Ett önskat startdatum eller en odaterad
slutstatus ger inget aktiverings- eller bortfallsdatum. Efter uppsägning finns
tidigare daterade bindanden och starter kvar. Historiska vyer beräknas vid läsning.

Följande facit gäller hela testpaketets två ordermånader, december och januari.
Utkast är undantagna. Konvertering avser bindande delat med inkomna. Provision
avser ackumulerad ersättning per order-ID. CAC använder kohortens hela fasta
månadskostnad om 12 000 kr plus uppnådd provision. Journalen anger kostnad per
månad och saknar dagbelopp. En tom kohort tillför ingen kostnad i jämförelsen.

| Observationsdag | Inkomna | Bindande | Starter | Bortfall | Konvertering | Provision | Kostnad inkl. provision | CAC per bindande | CAC per start |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2026-12-15 | 24 | 18 | 0 | 0 | 75 % | 12 600 | 24 600 | 1 366,67 | — |
| 2027-01-01 | 24 | 18 | 0 | 3 | 75 % | 12 600 | 24 600 | 1 366,67 | — |
| 2027-01-20 | 48 | 39 | 15 | 6 | 81,25 % | 28 100 | 52 100 | 1 335,90 | 3 473,33 |
| 2027-02-20 | 48 | 42 | 30 | 6 | 87,5 % | 31 000 | 55 000 | 1 309,52 | 1 833,33 |
| 2027-03-31 | 48 | 42 | 30 | 6 | 87,5 % | 31 000 | 55 000 | 1 309,52 | 1 833,33 |

Beloppen är fiktiva kronor. Streck betyder att nämnaren är noll.

**Stäm av december i Försäljningsanalys och Kanalekonomi.** Decembergruppen har
24 ordrar vid alla fem kontrollpunkter. Den går från 18 till 21 bindande och
från 0 till 15 starter den 20 januari. Bortfallet är 0 den 15 december och 3
från den 18 december. Vid färdigutvecklad kohort ger Webb 3 000 kr i
journalförd kostnad och 5 700 kr i provision. Delat på tre starter blir det
2 900 kr per start. Under januari blir 21 avtal bindande, varav tre inkom i december.

**Stäm av provisionsmånaderna.** Slutliga belopp med oförändrade testmodeller:

| Rapporteringsmånad | Face2face | Savera | Fastighetspartner | Totalt |
|---|---:|---:|---:|---:|
| December | 9 600 | 3 000 | 0 | 12 600 |
| Januari | 10 500 | 3 500 | 1 500 | 15 500 |
| Februari | 900 | 500 | 1 500 | 2 900 |
| Mars | 0 | 0 | 0 | 0 |

I januari innehåller Face2faces 10 500 kr januaris förskott på 9 600 kr och
900 kr i avräkning från december. Fastighetspartnerns 1 500 kr uppstår när
fem elhandelsavtal har startat. Den frysta månadsrapporten och dess export visar
hela det låsta underlaget även vid återspolning. Vid en observation mitt i en
låst månad beräknar kanalekonomin delutfallet från låsets order- och modellkopior.

Inga verkliga mejl, kunddata, utbetalningar, CRM-anslutningar eller behörigheter
har lagts till. Befintligt uttryckligt testmejlflöde är separat.

## Verifiering

`npm test` inkluderar `qa/commerce-integration.mjs`: kopplingar, prisbyte,
offertspärr, gemensamma rapporter, historiska lås, kostnader, roller, omladdning,
sparfel och flikkonflikt. `qa/commerce-browser.py` ingår i Chromium-CI och provar
utkast, CRM-order, faktisk XLSX, kostnadstäckning, omladdning och partneråtkomst.

## Äldre testdata och fastighetsregister (tillägg 2 december)

`EstateContracts.normalizeRegistry` läser äldre bestånd som version 2 och
bevarar okända/tillkommande fält. Fastighetens `networkOwner` innehåller namn,
källa och uppdateringstid. Lägenhetens `contracts.network` och `contracts.trade`
är märkta fiktiva grundexempel; sparade `estateContractFacts` och
`estateContractMeta` har alltid företräde. Eget ansvar lagras per avtalsdel som
`quality: tenant_managed` och `responsibleName`. Det ger okänd status och
okänd faktisk avtalspart, inte ett påhittat aktivt hyresgästavtal.

Avtalsprojektorn behåller sina fyra befintliga faktfält. Metadata kompletteras
med `holderRef` och valfritt `holderName` tillsammans med `holderRole`.
Äldre händelser utan namn kan fortfarande läsas; då visas namn saknas.
Fysisk uthyrning, beställningar och faktisk avtalsstatus är fortfarande skilda.

Det ursprungliga beståndet har Exempelnät AB (Exempelgatan 4) och Södra Testnät AB
(Parkvägen 8). Lägenhet 1001 visar Exempelfastigheter AB som avtalspart, 1002
Alex Exempel och 1101 Robin Exempel som själv ansvarig med okända avtal.
Samtliga är fiktiva. Egna fastigheter eller lägenheter får inga gissade avtal.

Adminens Uppdatera äldre testdata sparar även saknade tilläggsfält på äldre
order-/CRM-rader. Känd kanal behålls; saknad historisk kund-/priskopia blir null.
Endast utkast får en aktuell kundkopia. Ingen retroaktiv prisversion eller
provisionsrätt skapas. Registrerade orderdatum/statushistorik och existerande
kopplingar ändras inte. Åtgärden är atomisk, idempotent och flikkonfliktskyddad.
