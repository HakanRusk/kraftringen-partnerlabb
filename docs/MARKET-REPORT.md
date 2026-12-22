# Elmarknaden · integration och drift

En rapport är en avslutad svensk prisvecka. Ett publiceringsdatum kan ligga i nästa ISO-år. Partnerlabbet visar en sammanfattning och en läsvy ur samma validerade partnerutgåva. Fastighetsregistret Skåne och Veckokollen kan använda samma JSON via egen server, även utan portalens användarmodell.

## Vad som fungerar lokalt

- Kör Node 24 i katalogen med `runtime`, `scripts` och `qa`. Exemplet nedan kräver inga npm-paket. Använd en tom testkatalog för databasen och exporten.
- Importen gör inga nätanrop. Provet har fiktiva texter, exempeladresser och priser. Databasen innehåller även övningsråd. Håll verkliga underlag och databaser utanför kodarkiv och webbrot.

```sh
node qa/market-report.mjs
node scripts/market-import.mjs qa/market/redaktion.json lokal.sqlite qa/market/veckotext.md
node scripts/market-export.mjs lokal.sqlite > partner.json
```

Upprepad identisk import ger `unchanged`. Exporten ger ett enda partnerobjekt. Skriv till en ny temporär fil och kontrollera att processen avslutats utan fel innan någon befintlig export ersätts. Databasen är originalet. Varning om en gammal exempelperiod är väntad vid senare prov.

## Från befintligt måndagsjobb till ny utgåva

1. Läs senaste avslutade körningens `latest_result` från den befintliga aktiviteten **Svenska elmarknaden**. Låt schemat vara kvar. En framtida betrodd importör behöver kunna läsa resultatet. Det schemalagda jobbet skapar numera strukturerade data direkt. Manuell inläsning är ett alternativ.
2. Använd `qa/market/redaktion.json` som mall för strukturerade data. Fyll i verifierad period, publiceringsdag, partnertext och riktiga HTTPS-källor. Källdata i chattens hänvisningar behöver lösas till källornas webbadresser. Markera fakta, beslut, förslag, prognoser, egna analyser och frånvaro av nya besked i respektive avsnitt. Skriv prognosens källa, datum och osäkerhet i avsnittet. Skilj på privatkunder och småföretag. För in de tre interna råden i det separata objektet `internal`, eller utelämna objektet om det saknas granskade råd.
3. Ge importkommandot som tredje argument antingen en Markdown-fil eller en JSON-fil med enbart objektet `latest_result`. Vid JSON kontrolleras `is_failure_message`, `content_truncated`, `completed_at` och `content_text`. Vid Markdown saknas körmetadata. Tabellen ska ange öre/kWh, spotpris och jämförelsevecka, och texten ska ange exklusive moms. Tvetydiga datum, kolumner och enheter avvisas. Den här läsaren avser formen i provfilen. Om språket eller tabellstrukturen ändras kan man ge en fullständig strukturerad utgåva med `report.prices` utan tredje argument.
4. En betrodd serverprocess kan i stället anropa `prepareIssue({report, internal, latest_result})` och `await insertIssue(env.DB, issue.report, issue.internal)`. För strukturerad indata används `prepareIssue({report, internal})`. Importören stoppar vid fel före skrivning. För privat drift används tjänstegränssnittet nedan. Kontrollera innehållet redaktionellt innan lagring. Validering kan inte avgöra om en mening med interna råd har skrivits in i rubriken eller ett publikt textfält.

Måndagsjobbet innehåller ibland säljslutsatser redan i ingressen. Därför importeras bara priser från den fria texten. Partnertext och rekommendationer är uttryckligt valda data. Kopierad fritext skickas aldrig som reservrapport. Ett fullt automatiserat flöde förutsätter en betrodd överföring och en kvalitetssäkrad strukturering av text och källor.

## Datakontrakt version 1

Strukturen för partnerdelen anges i `market-report.v1.schema.json` och för råd i `market-actions.v1.schema.json`. Scheman följer JSON Schema 2020-12. De kompletteras av `runtime/server/market-format.mjs`, som också kontrollerar kalender, referenser, utgåvans koppling till råden och numerisk precision.

| Fält i partnerdelen | Betydelse |
| --- | --- |
| schemaVersion, revision | Format 1. Positivt heltal för revision. Höj vid rättelse av samma vecka, även vid ändring av råd. |
| period.start, period.end | Giltig måndag och följande söndag, ÅÅÅÅ-MM-DD. År och veckonummer räknas fram. |
| publishedOn | Strikt efter periodens slut och högst dagens datum i Stockholm. |
| prices | Exakt en post per SE1, SE2, SE3 och SE4 i valfri ordning. Välj område med `area`, aldrig index. |
| orePerKWh, changePct | Tal med upp till fyra decimaler. Veckomedel spot i öre/kWh före moms, skatt, elnät, påslag och fasta avgifter. Procent mot föregående vecka, exempelvis −4 för fyra procents nedgång. Noll och negativa priser är giltiga. |
| headline, intro, notes | Rubrik, ingress och prisnot. Endast partnergodkänd text. |
| priceSourceId, sources | Referens till priskälla och lista med unika id, label och url. Endast HTTPS. |
| sections | Varje del har kind, title, text, sourceIds. Hänvisningar måste finnas. Faktauppgifter och prognoser måste ha källa. |
| kind | fact, decision, proposal, forecast, analysis, unchanged. legacy är reserverat för äldre avsnitt utan känd klassning. |

Råd har `schemaVersion`, `periodStart`, `revision`, `publishedOn` och `actions` med exakt tre texter. Samtliga utgåvefält ska stämma med partnerdelen. Prisförändringen kommer från veckounderlagets jämförelse, även om den föregående veckan saknas i den lokala databasen.

## Hämtning i de tre apparna

| Konsument | Läsning |
| --- | --- |
| Partnerlabbet | Kortet använder `GET /api/market-report.json?view=summary`. Öppning gör ett nytt `GET /api/market-report.json`. Senare utgåva uppdaterar kort och dialog tillsammans. |
| Fastighetsregistret Skåne | Använd samma partnerformat och välj SE4 med områdeskod. Visa mätperiod, publiceringsdag, varning och länkade källor. |
| Veckokollen | Läs hela partnerobjektet. Behåll källor och klassning. Interna råd tillkommer enbart efter separat serverkontroll. |

API-svar innehåller `meta` med id, week, isoYear, edition, expectedStart, stale och fallback samt `report`. Kortsvaret är ett begränsat urval med enbart SE4. Helsvaret innehåller hela partnerobjektet och `kinds` med svenska etiketter. Vid fristående JSON-export används `validateReport(report, now)` följt av `metadata(report, now)` i respektive server. Presentera text som text, aldrig som HTML. Låt varje app använda sin egen betrodda serveranslutning. Den privata portalens åtkomst är inte en generell integration för andra ursprung.

## Åtkomst och lagring

- Partnerfrågor hämtar bara publika kolumner. Servern skickar aldrig råden i sammanfattningen eller helrapporten. Kundsajtens tidigare avgränsning ligger kvar. Inloggningssida och kundroller visar inget kort.
- `GET /api/market-report.json?actions=1&issue=2026-W53-r1` är ett separat exempel. På den ägarprivata sajten måste både Sites användar-id och en e-postadress som matchar den skyddade inställningen `MARKET_OWNER_EMAIL` finnas. Den kontrollen gäller endast bakom Sites inloggning. Tjänsteanrop får inga råd utan verifierad besökare. Före fleranvändardrift ska IT ersätta detta med en betrodd tjänstebindning `MARKET_ACCESS.fetch` som prövar verklig session och rätt att läsa marknadsråd. Endast Cookie och Authorization skickas till den fasta interna sökvägen `/market/actions`. Endast HTTP 200 med `{"allow":true}` godkänns. Oansluten eller nekad kontroll ger 403. Fel utgåva ger 409. En konfigurerad tjänst har företräde framför ägarkontrollen. Demoroller bestämmer endast presentationen.
- Alla svar använder privat no-store. Saknat underlag ger 404, oläsbart underlag utan reserv ger 503 och andra metoder än GET ger 405. Ingen skyddad text ingår i felmeddelanden. Kundsidans övriga rutter och orderflöden är oförändrade.
- Förval är befintlig miljövariabel `MARKET_REPORT` som JSON för en partnerutgåva. Det finns en läsare för den äldre svenska PR 150-formen. `MARKET_ACTIONS` ska vara ett separat versionsbundet objekt. Äldre listor kräver en uttrycklig `MARKET_ACTIONS_ID` som matchar utgåvan. Den gamla fasta korttexten behövs inte. Äldre format är provat med fiktiva data. Det privata partnersvaret har också kontrollerats mot läsaren vid integrationen.
- För historik används den separata tabellen i `runtime/server/market.sql` och `MARKET_STORAGE=d1` med bindningen `DB`. Båda delarna skrivs atomärt som en enda rad. Äldre perioder och motstridiga rättelser får inte ersätta en nyare utgåva. Läsningen söker bland de åtta nyaste raderna efter en giltig partnerdel, därefter i miljövariabeln om sådan finns. Rent miljövariabelläge har ingen egen versionshistorik. Tabellen skapas vid publicering genom Drizzle.
- Om en uppdatering saknas efter måndag 08.00 i Stockholm markeras föregående rapport med sitt riktiga datum. Det flexibla schemat kan då fortfarande arbeta. Kortet kontrolleras vid öppning, vid återanslutning, när fliken blir synlig och var 15:e minut i synlig översikt. Vid nätfel kan en tidigare öppnad partnerutgåva återläsas med varning i samma vy. Inga råd sparas lokalt. Ingen giltig utgåva ger felbesked och nytt försök utan pris.

## Manuell verifiering i separat testmiljö

Verifiera avtalet med verkliga miljövariablers form i en privat testmiljö. Välj lagring och betrodd mottagare av körresultat. Verifiera identitetstjänst och dataåtkomst med IT. Kör ordinarie byggsteg och webbläsartester i miljö med Chromium. Ingen konfiguration, schemaläggning eller publicering görs av kodpaketet.

## Automatisk leverans och rättelser

Bara bakom den ägarprivata Sites-gränsen. Tjänstetrafik använder Sites aktuella
inloggningsuppgift för respektive värd, utan cookies, Origin eller besökaridentitet.
Ändra inte publik utan att först ersätta skrivkontrollen. Skyddade miljövariabler är
MARKET_STORAGE=d1, MARKET_OWNER_EMAIL, MARKET_SYNC_SECRET och tidigare rapportinställningar.
Inga nycklar eller verkliga rapporter i Git. Hämta körinstruktioner från
GET /api/market-publish?instructions=1 med X-Market-Task weekly-v1.
POST /api/market-publish kontrollerar format, källkopplingar och explicit granskning.
check skriver inget. publish använder revision 1. seed används för befintligt underlag
som redan är godkänt, med utgåva låst till MARKET_ACTIONS_ID.
Vid uttrycklig rättelse används correct med samma period, dagens publiceringsdatum
och revisionsnummer ett högre än det senaste i den perioden. Tidigare rader
finns kvar. Samma begäran kan upprepas utan dubblett. En äldre rättelse flyttar
inte aktuellt kort bakåt. GET /api/market-report.json?view=archive listar
52 utgåvor per sida. Skicka next som cursor för nästa sida. history=ID hämtar vald version.

För leverans till registret hämtas ?transfer=ID på publiceringsrutten.
Det signerade paketet innehåller enbart den valda partnerdelen och två separata
registertexter. Skicka det oförändrat till registrets /api/market-feed med registrets
egen Sites-åtkomst och samma X-Market-Task. Läs därefter tillbaka båda och kontrollera
id, datum och priser. Vid fel i registret kan samma signerade utgåva levereras igen.
Om Veckokollen senare ansluts behövs separat verifierad mottagare och behörighet.
