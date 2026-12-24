# Digital kundanskaffning i Partnerlabbet

## Var rapporterna hör hemma

Måndagsjobbet är länkat till Kraftringen Partnerlabb. Där finns kundportalen, internvyn och partnervyerna i samma app. Utgångspunkten är version 59 och PR [#153](https://github.com/HakanRusk/kraftringen-partnerlabb/pull/153) på `a6a9ccfd8d06706a23c76ef1d410451581953d4e`. Internvyn använder `/#digital-kundanskaffning`. Den separata kundbekräftelsen saknar detta API.

Kandidaten behåller befintlig meny, adress och leveransordning. [PR #152](https://github.com/HakanRusk/kraftringen-partnerlabb/pull/152) bidrar med svensk kalender, ISO-veckor, begränsad JSON-inläsning och svar utan cache. Elmarknadens priser, partnerutgåva, råd, behörigheter, tabeller och vidareleverans till Fastighetsregistret lämnas orörda.

## Så används arkivet

- Veckoväljaren visar senaste rapporten överst. Startbilden ligger sist. Den som väljer **Visa senaste** återställer även sökningen och områdesvalet.
- Sökningen matchar alla angivna ord oavsett skiftläge i den senaste versionen av varje vecka. Den omfattar rubrik, introduktion, datum, vecka, observation, exempel, bedömning, källa, ansvarig funktion, rekommendation och mätetal.
- Ett valt område begränsar sökningen till avsnittet och perioduppgifterna. Området visas före de tre rekommendationerna. Den aktuella veckan ligger kvar om den matchar. Äldre rapporter utan eget avtalsavsnitt får inget påhittat innehåll.
- Källorna finns i anslutning till varje avsnitt. I portalen öppnas HTTPS-länkar i en ny flik utan referer. I den fristående förhandsvisningen visas fiktiva källutdrag.
- En rättad vecka har en versionsväljare med datum och skäl. Växla mellan utgåvorna för att se vad som ändrats. Vid nekad åtkomst töms innehållet och veckolistan.

## Läsbehörighet

Webbplatsens privata ingång måste autentisera besökaren, ta bort egenpåstådda identitetsfält och skicka sitt stabila, sajtspecifika användar-id till servern. En fristående publik Worker får inte ta emot denna trafik direkt. Varken e-postdomän, ägaradress, webbläsarlagring, menyn eller demokontot ger behörighet.

Servern kontrollerar åtkomst före frågor mot databasen. Det gäller även sökning, veckolista, källor och rättelser. Välj en serverkontroll för läsning.

| Inställning | Användning |
| --- | --- |
| `ACQUISITION_EMPLOYEE_IDS` | Serverlagrad JSON-lista över enskilda, verifierade Kraftringen-medarbetares Sites-id. Förvalta tilldelning och återkallelse. Tom eller ogiltig lista nekar åtkomst. |
| `ACQUISITION_ACCESS` | Valfri betrodd tjänstebindning som ersätter listan. Vid avslag, fel eller ogiltigt svar nekas åtkomst utan reservväg. |

Bindningen får POST till `https://access.internal/acquisition/read` med `{"subject":"<id>","permission":"acquisition.read"}`. Ett godkännande kräver HTTP 200 och `{"subject":"<samma id>","organization":"kraftringen","type":"employee","active":true,"allow":true}`. Webbläsarens kakor, e-post och lösenord skickas inte vidare. Interna läsare får inte publicera.

Nuvarande sajt är begränsad på plattformsnivå. Att ange en medarbetare i rapportmodulen ger ingen åtkomst till sajten i sig. För fler läsare måste även portalens inloggning och målgrupp vara godkända för dem. Ingen sådan ändring ingår.

### Första läsaren i den ägarprivata portalen

När endast ett verifierat internt konto har tillgång till sajten kan dess exakta inloggningsadress ställas in separat som hemligheten `ACQUISITION_ENROLL_EMAIL`. Använd endast den förhandskontrollerade adressen för den utsedda läsaren. Kontots id i åtkomstlistan är inte en tillförlitlig ersättning för det sajtspecifika id som Sites skickar vid inloggning.

Migrering 0004 lägger till `acquisition_reader`. Vid första öppningen av arkivet bakom den privata ingången måste både inloggningsadress och användar-id finnas och adressen stämma exakt. Servern låser kopplingen till ett enda sajtspecifikt id. Därefter krävs samma adress och id. Nytt id kan inte ersätta ett befintligt. Adressen sparas inte i databasen. Ta bort hemligheten för att återkalla den här åtkomsten. Vid övergång till fler användare ersätts denna väg av en uttrycklig id-lista eller en behörighetstjänst. Båda har företräde, även vid avslag.

## Måndagsjobbets anrop

Den befintliga aktiviteten hämtar instruktionen vid varje körning. Behåll transportmarkören `X-Acquisition-Task: acquisition-v1` och skicka `OAI-Sites-Authorization: Bearer <tjänsteåtkomst>` från Sites enbart till den länkade sajtens `current_live_url`. Tjänsteåtkomsten måste stanna i minnet. Inga omdirigeringar, webbläsarkakor eller loggade nycklar.

**Viktig driftgräns.** Det är den privata Sites-ingången som verifierar och förbrukar tjänstens Bearer. Markören och adressen är inga hemligheter och autentiserar ingen. Sätt `ACQUISITION_PRIVATE_ORIGIN` till exakt HTTPS-origin utan avslutande snedstreck först efter kontroll av den skyddade ingången. Utan värdet är tjänstevägen stängd. Tjänsteflödet avvisar bland annat besökaridentitet, webbläsarkakor och Origin. Om ingången blir publik eller kan nås direkt måste tjänstevägen hållas stängd tills det finns oberoende tjänsteautentisering. Testerna simulerar plattformsgränsen lokalt.

Alla anrop gäller `/api/digital-kundanskaffning`.

| Steg | Anrop | Förväntat resultat |
| --- | --- | --- |
| 1 | GET `?instructions=1` | Tjänsten får `request`, `format` och `steps`. Datum avser föregående avslutade måndag–söndag i Stockholm. |
| 2 | GET utan parametrar | `items`, `latestId`, `report`, `revision` och `versions` för senaste utgåvan när arkivet har innehåll. Om veckan finns, hämta den och återanvänd den utan ny skrivning. |
| 3 | POST JSON med `operation=check` | `result=validated` och rätt id. Ingen lagring. |
| 4 | POST samma JSON med `operation=publish` | `verified=true` och `saved` eller `unchanged`. Annat innehåll för samma vecka ger 409. |
| 5 | GET `?id=2026-W52` | Jämför hela `report` med leveransen och verifiera att id förekommer exakt en gång i `items`. Vid osäkerhet, läs före nytt försök. |

För den 28 december 2026 kl. 08.00 gäller `2026-W52`, start 21 december och slut 27 december. Inga framtida rapporter har lagts in. Använd aldrig exempelunderlag i skarp drift.

### Rapportformat

[JSON Schema](./acquisition-v2.schema.json) beskriver inleveransen. `schemaVersion=2` gäller innehållet. Den befintliga tjänstemarkören är oförändrad. De fyra obligatoriska nycklarna är `seo` för SEO/AEO, `ads` för annonsering, `affiliate` för affiliateförsäljning och `flow` för digitala avtalsflöden.

Varje område innehåller status, observation, exempel, bedömning och 1–5 namngivna HTTPS-källor. Redovisa datum, svensk tillgänglighet och osäkerhet i texten. Använd `oförändrat` när inget väsentligt kunnat bekräftas. Ange då vad som granskats. Tre tester i prioritetsordning anger ansvarig funktion, genomförande och mätetal. Servern verifierar bland annat datum, fält, längder, tre olika källadresser totalt och exakt tre åtgärder. Den kan inte avgöra om en källa belägger ett påstående.

Läsfiltret `?q=bankid&category=flow` returnerar träfflistan och första matchande rapporten. Välj ursprunglig version med `?id=2026-W50&revision=1`. Ogiltiga filter ger 400, avslag 403, saknad utgåva 404, olämplig innehållstyp 415, ogiltig leverans 422 och lagringsfel 503. Ingen läsare får alla fulltexter i en hämtning.

## Lagring, rättelser och kontroll före drift

1. Kontrollera befintlig migrering 0002. Den nya migreringen 0003 lägger enbart till `acquisition_revisions` med nyckeln rapport-id och versionsnummer. Den uppdaterar inga äldre rader. Behåll originalen i `acquisition_reports`.
2. En betrodd redaktörsprocess kan anropa `appendRevision(db,{report,expectedRevision,reason})` i servermodulen. Ny version kräver en ändring, oförändrad period, ursprungligt publiceringsdatum och förklaring. Samtidiga rättelser från samma version kan inte båda vinna. Funktionen exponeras inte via webb- eller jobb-API.
3. Kontrollera även migrering 0004. Konfigurera avsedd läsbehörighet och den betrodda privata ingången. Testa med en behörig medarbetare, kund och partner bakom den faktiska inloggningen före användning med verkligt material.
4. Kontrollera med tjänsteåtkomst att instruktionen går att läsa, att en validering inte sparar något och att första avsedda leveransen kan läsas tillbaka. En skarp körning har inte gjorts för denna kandidat. Ändra inte schemat för att prova.
5. Vid problem kan föregående läsare inte visa rättelser. Behåll därför båda tabellerna och säkra aktuell version innan ett återställningsbeslut.

## Lokala prov

Kör från projektets rot med Node 24. Leveransprovet använder en minnesdatabas. Övriga tester använder projektets QA-beroenden. Den fristående HTML-filen innehåller övningsdata och får inte läggas i webbrot.

```sh
node qa/acquisition-delivery.mjs
node qa/acquisition.mjs
node qa/acquisition-preview.mjs ../Digital_kundanskaffning.html
npm test
npm run build
```

Bygget förutsätter installerade beroenden i både projektrot och runtime. Inga kommandon ovan publicerar ändringar.
