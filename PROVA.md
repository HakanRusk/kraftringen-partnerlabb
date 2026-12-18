# Lägenhetens avtalsflöde

I portalen, välj Lo Förvaltare och öppna Fastigheter → Exempelgatan 4 → Lägenhet 1002. Välj Visa fiktivt avtalsflöde för genomgången. För ett eget ärende, välj Anmäl utflyttning i beståndet. Registrera systembesked som Kim Admin i Inflyttningsservice för Exempelfastigheter AB. Ändra affärsdatum under Testdata & affärsdatum. Genvägarna i följande instruktion gäller den fristående testfilen.

## Fristående testfil

 Alla personer, anläggningar, avtal och besked i provkörningen är fiktiva. Öppna den separata HTML-filen i en webbläsare på en dator. Tillåt JavaScript och lokal lagring. Ingen installation eller server behövs för att prova fastighetsflödet. Den fristående filen har en egen lagringsnyckel och spärrar nätverksanrop. Den är avgränsad till fastighetstjänsten. Övriga portalvyer kan kräva resurser från projektet, exempelvis Excelbiblioteket.

## Två sätt att prova

**Visa 12 steg** öppnar det ursprungliga exemplet för lägenhet 1001. Steg 6 visar 1 december. Fastighetsägaren betalar elhandeln, Alex Exempel står för nätet och det finns inget besked om fysisk inkoppling. I steg 7 kommer nätbeskedet. Först i steg 8 gäller båda ägaravtalen. I steg 12 har Kim Testsson tagit över. Genomgången använder sin egen klocka och lämnar dina lokala beställningar orörda.

**Fyll i testfall** öppnar ett redigerbart exempel för lägenhet 1002. Utgå från affärsdatum 17 december 2026. Datumen i formuläret räknas från det valda affärsdatumet. Använd en ny lokal testkopia eller en ny webbläsarprofil om du vill börja med tom historik igen.

1. Granska utflyttning och visningsel. Välj **Registrera ändring**. Fyra orderrader väntar nu på besked. Bostadens uthyrningsstatus och fysiska inkoppling är fortfarande okända.
2. Välj **Systembesked**. Registrera sista handelsdag 22 december och sista nätdag 24 december. Bekräfta ägarens elhandel från 23 december. Markera att beskedet anger ägaren som betalare. Lämna gärna nätet ofullständigt för att se hur det presenteras.
3. Prova nätstart 23 december. Överlappet stoppar startbeskedet. Rätta till 25 december och markera betalaren. Välj **Förvaltare**. Jämför affärsdatumen nedan med **Byt datum**.

| Affärsdatum | Elhandel | Elnät |
| --- | --- | --- |
| 22 december | Alex, sista dagen | Alex |
| 23–24 december | Exempelfastigheter AB | Alex, till och med 24 december |
| 25 december | Exempelfastigheter AB | Exempelfastigheter AB |

4. Bekräfta faktisk utflyttning under **Förvaltare** och faktisk inkoppling under **Systembesked**. Ange separata fiktiva referenser och datum. Ingen av statusarna ändras av ett elavtal.
5. Ställ klockan på 25 december. Välj **Förvaltare → Beställ inflyttningsavtal**. Välj Mio Exempel och samma lägenhet. Ange 21 januari 2027 för inflyttning och elnät, 23 januari för elhandel. Kontrollera testfullmakten och registrera beställningen. Förvaltaren kan följa den från lägenheten. Det äldre alternativet för enbart serviceunderlag skapar inga avtal.
6. Välj **Systembesked**. Ange sista nätdag 20 januari och sista handelsdag 22 januari för ägaren. Under registrerade inflyttningar, öppna Mios ärende. Godkänn underlagen och simulera bekräftelser, nät först. Använd datumet i respektive handling för ångerfristen.
7. Byt till 12 januari 2027 och registrera bindande avtal när fristen löpt ut. Simulera nätstart 21 januari och handelsstart 23 januari på respektive affärsdatum. Öppna ärendet igen efter datumbyte. Bekräfta inflyttningen separat från lägenheten. Backa klockan för att kontrollera historiken.

## För granskaren

Utgångspunkt är HakanRusk/kraftringen-partnerlabb, main 2c21837cbc74215fbd0546afb608ed869e1ab650. Den ursprungliga lokala leveransen innehåller en ändringsfil, kodfiler för granskning, automatiska tester och körlogg. Vid verifiering av den integrerade versionen behövs ingen ändringsfil.

- Kör **node qa/estate-twelve.mjs** i den uppackade katalogen för originalscenariots tolv steg. Node 24 räcker. Projektets ursprungliga projektor och scenario medföljer oförändrade.
- För full integration, använd en separat lokal kopia av revisionen ovan. Kör **git apply --check /sökväg/avtalsflode.patch** och sedan **git apply /sökväg/avtalsflode.patch** i kopians rot. Ändringsfilen inkluderar dokumentation och testregistrering. Lägg inte samtidigt in kodfilerna för hand.
- Med projektets QA-beroenden installerade via **npm ci** kör **npm test** för alla sviter eller **node qa/estate-lifecycle.mjs** för avtalsflödet. Den nya sviten innefattar tolvpunktsprovet.
- Den fristående HTML-filen är en separat provkopia med en extra testrad. Kör **python3 qa/estate-preview.py** följt av **node qa/estate-preview.mjs** i projektkopian för att bygga och kontrollera den. Ingen Python behövs för att öppna den färdiga filen.

## Tolkning och gränser

- Serviceordrar lagras i samma partnerrum som inflyttningsärenden, under moveinContracts.partners[partner].changes. Varje orderrad har eget ID och historik. En beställning med båda delarna får länkade orderrader. Avslut vid nästa inflyttning kopplas till motsvarande inflyttningsorder. Ingen försäljningsorder eller provision skapas för visningsel.
- Uppgifterna i avtalsjournalen läses vid valt affärsdatum. Sista giltighetsdagen ingår. Visningsel börjar gälla på bekräftat startdatum om betalningsansvar är bekräftat och det saknas konflikt. Överlapp i önskemål ger varning. Motstridiga startbesked blockeras. Ofullständiga besked kräver komplettering. En avvisad del kan beställas om separat.
- Nästa inflyttning begär avslut av öppna ägaravtal i journalen dagen före respektive önskad start. Handläggaren måste stämma av dagarna om ångerfristen förskjuter starten eller om en beställning avvisas. En senare rättelse av ett redan bekräftat avslut kräver ett nytt verifierat rättelseunderlag. Ingen automatisk förlängning görs.
- Det fasta scenariot läser nästa hyresgästs avtal som externa testbesked. Den vanliga inflyttningen följer PR #135 med egen testfullmakt, ångerfrist, nät före handel och separat leveransstart. Det redigerbara provet använder därför andra datum. Den äldre tjänstens lokala kvitto simuleras i kandidaten.
- Uthyrning och fysisk inkoppling har separata historiker. Ett uteblivet besked om fysisk inkoppling betyder okänt. En önskan om fortsatt inkoppling kan aldrig bekräfta nätläget.
- Ingen anslutning till CRM, Gazelle, fakturering eller nätägare finns. Testkonton utgör ingen säkerhetsgräns. Ingen visuell kontroll i en riktig webbläsare gjordes. Automatiska gränssnittstester kördes med jsdom.
