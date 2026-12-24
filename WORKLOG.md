# Digital kundanskaffning · integration 24 december 2026

Håkan har efter lokal granskning beställt uppdatering av GitHub och publicering
i befintlig privat portal. Bas a6a9ccfd8d06706a23c76ef1d410451581953d4e.
Migrering 0003 sparar rättelser separat. 0004 kopplar ett förvalt internt
konto till dess sajtspecifika id vid första läsning. Inga ändringar av
åtkomstlista eller måndagsschema. Använd serverinställningarna i
docs/DIGITAL-KUNDANSKAFFNING.md. Faktisk publicering verifieras via Sites.

# Digital kundanskaffning · lokal kandidat 24 december 2026

Utgångspunkt är GitHub a6a9ccfd8d06706a23c76ef1d410451581953d4e och version 59.
Sökning, fyra områden, rättelser och explicit kontroll av medarbetare.
Migrering 0003 är endast testad lokalt. Behörigheter och privat ingång
behöver konfigureras inför eventuell drift. Se docs/DIGITAL-KUNDANSKAFFNING.md.
48 lokala sviter och produktionsbygget godkända. Lokal portal med övningsdata
kontrollerad vid 320, 390, 768 och 1440 px. Ingen ändring i GitHub, publicerad
sajt, åtkomstlista, skarp databas eller schemalagd aktivitet.

# Digital kundanskaffning · 23 december 2026

Beställt av Håkan för den interna kundportalen. Bas d1145ac4be384f7d629fd747dab000b554bc8796.
Separat meny och rapportarkiv, D1-migrering, tjänsteimport och serverkontroll.
Åtkomstlistan ändras inte. Lokal kontroll av produktionsbygge, navigation,
arkiv, årsskifte, datakonflikt och rollbyten godkänd. Den nya Chromiumsviten
kontrollerar fyra bredder i CI. Schemaläggning och skarp återläsning sker
efter publicering av den privata sajten.

# Veckoleverans · 22 december 2026

Håkan har beställt att gå vidare med automatisk överföring av måndagsrapporten.
Bas 096ab19a8e49657114b8c9afbcb350f72a51246b. Ny rapporttabell, tjänsteinläsning,
versionsarkiv, återläsning och signerad distribution till Fastighetsregistret.
Portalens tidigare konfiguration finns kvar som reserv. Åtkomst och övriga jobb
bevaras. Veckokollen har inte verifierad redigeringsåtkomst.
Lokalt test av migrering, validering, dubbletter, rättelser och isolering godkänt.

# Integration av elmarknadsrapporten · 22 december 2026

Håkan har beställt GitHub-uppdatering och publicering på den privata sajten.
Basen är PR 150. Version 56 gav fyra prisområden, åtta källor och tre råd.
Den nya läsaren klarade den befintliga partnerutgåvan. Intern åtkomst
kräver Sites-inloggning och matchning mot den skyddade ägaradressen.
Äldre råd kopplas till sin verifierade utgåva via konfiguration.
Testet för marknadskortet ingår även i Chromiumkörningen.
Körning 51115518468 klarade rapportens Chromiumprov vid 320, 390, 768
och 1440 px. Två tester för likhet mellan förhandsvisning och partnervy
läste översikten innan det nya rapportsvaret säkert nått båda vyerna.
Båda inväntar nu färdig knapptext före samma fullständiga jämförelse.
Inga ändringar av schema, målgrupp, andra tjänster eller databas.

# Lokal kandidat för återanvändbar elmarknadsrapport · 22 december 2026

Bas 25b5ecd269b48663ca0ee8e1de1d7382bf982330, PR 150. Separat
partnerutgåva och interna råd. Simulerade veckor 51, 52, 53 och 1.
Validerad import från svensk pristabell och lokal SQLite. Testad med
45 Node-/DOM-sviter utan fel, inklusive åtta konton och partnerförhandsvisning.
Chromiumkontroll, serverbygg, verklig lagring och identitetstjänst återstår.
Oförändrade scheman. Ingen GitHub-ändring eller publicering genom detta prov.

# Elmarknaden på översikten · 21 december 2026

Håkan har beställt rapporten för vecka 51 i Partnerportalen. Basen är
GitHub-main 2dbfc9f72aaf5ff44980b9b8afaf97c16375f433 med samma träd som
privat version 55. Rapporttexten ligger utanför publikt GitHub. Översikten
hämtar texten först när användaren öppnar kortet. Kundvyn saknar kortet.
Ingen ändring av scheman, kunddata eller åtkomst.

Lokalt godkända 42 Node-/DOM-sviter efter korrigering av ett automatiskt
anrop. Kontroll av sex demokonton, åtta källor och interna rekommendationer
med lokal rapportdata. Layout granskad på dator samt vid 320 och 390 px.

# Integration av lägenhetens avtalsflöde · 18 december 2026

Utgångspunkt för kodändringen är 2c21837cbc74215fbd0546afb608ed869e1ab650.
Separata beställningar, avtalsbesked, betalare, fysisk uthyrning och inkoppling.
Samma avtalsjournal och affärsdatum används vid inflyttning och övertagande.
Tidigare data behålls. Se PROVA.md för provkörning och avgränsningar.

Lokalt kördes npm test med Node 24, 42 sviter utan fel inklusive tolv steg och
sammanhängande DOM-test. Den fristående HTML-filen kontrollerades också med
jsdom. Visuell kontroll i lokal webbläsare återstår.
Håkan har därefter beställt GitHub-uppdatering och privat publicering.
Underlaget i version 54 har stämts av mot de 20 ändrade filerna i PR #148.
PR #64 ingår inte. Inga verkliga utskick. Publiceringskvittens följer separat.

# Gemensam integration av Excelimport och inloggning · 17 december 2026

Utgångspunkt är GitHub-main beaa06128476ca5d0f9408f391946c3677359775
och den privata publiceringen av Excelimporten i version 53, Sites-revision
0c135bf76fc18156c14f085244d09673d9a5805b. Håkan har beställt synkronisering
av Excelimporten till GitHub tillsammans med inloggningsrättningen.
PR #64 ingår inte.

Inloggningskortet har en knapp, ”Prova portalen med testanvändare”, med
minst 44 px hög träffyta. Samma namn används vid felaktig demoinloggning.
Befintlig navigering och direktlänken #test-users är kvar. Inloggningskandidaten
från 16 december provades i Chrome vid sex skärmstorlekar från 320 till
1440 px. Den gemensamma testkörningen omfattar nu även webbläsartester för
kontoval, tangentbord, simulerad pekinmatning och import av verkliga XLSX-filer
med fiktiva fullmakter. Resultat för den kombinerade revisionen följs i GitHub
Actions. Uppgifterna om GitHub nedan beskriver läget vid version 53.

# Excelimport till Inflyttningsservice · 17 december 2026

Håkan har provat testversionen och bett om publicering i ordinarie Partnerlabbet.
Underlaget utgår från Sites version 52, beaa06128476ca5d0f9408f391946c3677359775.
Ändringarna gäller privat Sites-publicering. GitHub är oförändrat och behöver
synkroniseras före nästa publicering från huvudgrenen för att behålla ändringarna.

Godkända rader sparas tillsammans i avtalsmodellen. Äldre ärenden bevaras.
Exempelfastigheter kan öppna den fiktiva mallen med två PDF-filer i granskningen.
Inloggningen är oförändrad. Ingen fullmakt godkänns automatiskt.
npm test passerade 41 sviter. Produktionsbygget lyckades. De ändrade Python-testerna
är syntaxkontrollerade men Playwright-sviten kördes inte. Chrome-kontroll av
testversionen omfattade två inflyttningar, fyra ordrar och PDF efter omladdning.
Ordinarie förhandsvisning kontrollerades i Chrome med inloggning, exempelknapp
och dubblettspärr. Publiceringsstatus följs separat i Sites.

# Partnerstyrd ersättningssynlighet · 8 december 2026

Bas: GitHub-main `2137a7c0817a466904939f50c47bb9956d3c9575` (publicerad v51).
Håkan godkände förslaget och beställde uppdatering av appen. Resultat är neutral
partneringång; ekonomiska vyer kräver tjänstens ersättningsrätt och användarens
finansiella rättighet. Administratören kan ange ingen ersättning/provision/annan
ersättning med modell och månadsperiod. Sparfel återställs. Äldre perioder och
orderdata ändras inte vid framåtriktat avslut. Nya partners får ingen rätt.
Export och detaljrapporter kontrollerar partner och period. Hjälptexter i
operativa vyer är neutrala. Exakt partnerförhandsvisning återanvänder reglerna.
Ny DOM-svit täcker inga rättigheter, perioder, historik, nollutfall, export,
partnerisolering och sparfel. Ny Chromium-svit täcker 1440/390/320 px,
administrationsformuläret, omladdning och identiska partnervyer.
Manuell webbläsarkontroll: Kim sparade Ingen ersättning för Exempelfastigheter
från januari 2026; Lo-förhandsvisningen visade neutral Översikt och Resultat
utan ekonomiska tabeller eller länkar. Endast lokala fiktiva testdata ändrades.
Lokalt npm test: 40 sviter utan fel. Runtime-bygget passerade.
Första CI: Node/DOM grönt; 16 av 18 Chromium-sviter passerade. Testet för
nya partners förväntade den avsiktligt borttagna kickbackrutan; ändrat till
neutral vy med oförändrat antal serviceärenden. Det nya testets exakta etikettselektor matchade inte en select med inbäddade
alternativ; den använder nu formulärets namngivna kontroll. Manuellt verifierat
att Annan ersättning maj–september sparas, med Ingen ersättning före och efter.
Kontobyte och arbetsytebyte är också separata, med synlig översikt emellan.
Slutlig CI- och publiceringskvittens lämnas efter omkörningen.

# Konsekvent portalnavigation och exakt partnerförhandsvisning · 8 december 2026

Bas: GitHub-main `d1449bb91f4f265ac611a2c80245d1c83e591a61` (publicerad v50).
Håkans beställning: fast meny per inloggning, gemensamma grupper utan dubbla
toppnivåval och samma vy i partnerförhandsvisningen som faktisk partnerinloggning.
En gemensam navigationsbyggare ersätter sidberoende menyer. Kundkoppling ligger
under Ordrar; Lo får översikt, bestånd, inflyttning och ärenden i samma arbetsyta.
Förhandsvisning använder vald aktiv partneranvändare, inklusive tjänster och
orderurval, med återgång till faktisk intern användare. Intern orderhandläggning
har separat partnerkontext som överlever omladdning. Ingen lagrad affärsdata migreras.
Ny DOM-svit jämför kompletta vyer mellan verklig demoinloggning och förhandsvisning.
Ny Chromium-svit täcker 1440/390/320 px och omladdning; äldre funktionstester
anpassas till nya ingångar och rätt intern roll för handläggning. Visuell lokal
kontroll verifierade samlad fastighetsyta och partnerns inflyttningsformulär.
CI- och publiceringskvittens dokumenteras när genomförda.

# Installationsruta enligt Kundrummet · 8 december 2026

Håkan beställde samma installationsupplägg som Rosenbergs Kundrummet.
Referensens startsidesruta och enhetsväljare granskades i inloggad webbläsare.
Återanvänder PR #139, HEAD 703a2012d5abca539394874b8d9e6d9669ee2c4f,
och kompletterar på aktuell main c45c68a med startsidesruta och gemensam guide.
Rutan visas på översikten och döljs i installerat läge. Ingen lokal data skrivs.
Riktade Node-kontroller passerar; webbläsaren verifierade startsidesknappen,
datorinstruktioner och växling till iPhone/Android. Fysisk OS-installation ej utförd.
Publiceringskvittens lämnas efter CI, bygge och deployment.

# Appguide med enhetsval · 8 december 2026

Bas: GitHub-main `0deece6`. Partnerlabbs befintliga installationsguide visar
nu en förvald knapp för iPhone/iPad, Android eller dator, med möjlighet att byta.
Direktknappen visas bara när webbläsaren erbjuder installation. Manifest,
inloggning och lokal data är oförändrade. 37 Node-/DOM-sviter passerade.
Den fokuserade Chromium-kontrollen verifierade enhetsval, tangentbord, layout
och simulerad installationsdialog; ingen fysisk telefoninstallation utförd.
För ändringen krävs ordinarie granskning och publicering på Håkans privata Site.

# Lokal kandidat för datumstyrda orderutfall · 8 december 2026

Basrevision `779919e436abdcf3d11d1db78b53285fd57da0f2`. Gemensam orderläsning
för ordervyer, försäljningsanalys, kanalekonomi och provisionsrapporter. Separat
rapportperiod och observationsdag, dagknappar samt bevarade låsta månadsunderlag.
Årsskiftespaketets ursprungliga data och ekonomiska villkor används oförändrade.
Ekonomiskt facit finns i docs/SHARED-COMMERCE.md. Lokal verifiering omfattar
37 Node-/DOM-sviter och Chromiumflödet qa/commerce-browser.py med fem datum.

# Samlad tjänsteportal och inflyttningsavtal · 7 december 2026

Utgångspunkt GitHub-main och Sites v46, b7f8032. Funktionerna från den parallella
testsajten (02b4f80), tjänsteprototypen och inflyttningsprototypen har fogats in i
ordinarie portal. Senare individuella rättigheter styr arbetsytorna. Fördjupat
inflyttningsflöde bevarar fullmaktskontroller, nätberoenden, dokument och egna
statussteg. Försäljningsanalysen skiljer inkomna order från periodens bindande avtal.
Portalens befintliga testmejlsfunktion och hostingidentitet bevaras. Förberedande
verifiering omfattar produktionsbygge, lokala Node/DOM-sviter och separat test av
inflyttning mot portalens gemensamma data, sparfel och omladdning. Publiceringskvittens
redovisas efter avslutad CI och deployment.

# Elnätsägare, avtalsparter och äldre testdata · 2 december 2026

Fortsättning i PR #134 efter Håkans beställning. Bas `e3528b1`: GitHub CI
46957831470 klarade Node/DOM, Chromium och QA gate. Denna uppdatering visar
nätägare per fastighet och oberoende namngivna avtalsparter för nät/handel.
Eget hyresgästansvar visas uttryckligen som okänd avtalsstatus/avtalspart.

Äldre bestånd normaliseras utan skrivning vid läsning; administratörens
uppgraderingsknapp sparar tillägg atomärt. Befintliga fakta/händelser skyddas,
nya importer får okända uppgifter och historiska priser skapas inte i efterhand.
Äldre orders befintliga kanalindelning bevaras. Sparfel återställs och upprepad
uppgradering är idempotent. Verifierat: 34 lokala Node/DOM-sviter gröna samt
webbläsarkontroll av uppgradering, två nätägare, ägare, hyresgäst och eget ansvar.
Chromium-CI har utökade kontroller på 320/390/1440 px. Ingen merge/publicering.

# Gemensamma kund-, order-, pris- och provisionsflöden · 2 december 2026

Utvecklingsgren `codex/integrate-html-prototypes`, bas main `32e10ac` (PR #133).
Håkan beställde integration av tidigare HTML-prototyper i GitHub och därefter
uttryckligen sammankopplade dataflöden och uppdaterad testdata. Fyra prototyper
har förts in som native portalmoduler; äldre underlag bevaras. Se
[SHARED-COMMERCE](docs/SHARED-COMMERCE.md) för gränser och teststeg.

Lokalt verifierat: samtliga 33 Node/DOM-sviter gröna. Browserkontroll av admin,
prisbyte i årsskiftesutkast (spärr + godkännande), CRM-orderstart/sparning,
gemensam provisionsrapport, faktisk Excel-nedladdning och saknat CAC-underlag.
Ny Chromium-svit tillagd; dess CI-status hör till PR-kvittensen.
Ingen merge eller Sites-publicering gjord i detta utvecklingspass.

# Textutskick – lokal kandidat 6 november 2026

Håkan har förenklat det beställda mejlflödet till TXT med orderns nyckeluppgifter. RESEND_API_KEY är verifierad som hemlig Site-inställning. Befintlig GitHub-main 3199fc5 och öppna PR 64/90/92/93 kontrollerade; dessa lämnas orörda.

Ny serverdel via Sites Vinext-starter, låst mottagare, Resend-idempotens, UTF-8-bilagor och valfri fullmaktstext. Lokal sparad utskicksavsikt före nätanrop, samma payload vid omförsök, 22-timmarsgräns och lås av utskickad orderversion. Skickad skiljs från registreringskohort och provision. Befintliga exempel behålls. Intern demomottagning kräver explicit bekräftelse.

Verifierat: 19 Node/DOM-sviter gröna; produktionsbygge godkänt. Browserpreview: sparat utkast, fullmaktsval, TXT-knapp och felbesked utan lokal servernyckel. CI/mobil, publicering och riktigt mejl återstår vid denna loggpost. Ingen mejlretur, PDF, kundsignering eller CRM ansluts.

# Senaste arbete och kvittenser

## Browserkontroll för roller · 5 november 2026

PR #91:s första CI-körning 42027252282 klarade Node/DOM, nya rollflöden i
1440/390/320 px, CRM, rapporter, profil och inflyttnings-/partnerflöden.
Ordertestets separata geometriläsningar fångade däremot olika scrollpositioner
efter fokusåterställning på den högre resultatsidan. Manuell DOM-mätning visar
vattenfallets fem kolumner på samma höjd. Testet läser nu relaterade koordinater
i samma bildruta och med dokumentrelativa höjder; geometri- och proportionstoleranser
är oförändrade. Samma test går nu till provision via den kvarvarande områdesfliken
i stället för knappen i den ersatta resultatsammanfattningen. Hela CI körs om
innan integration/publicering. Appkoden ändras inte.


Äldre logg (2 278 rader) bevaras oförändrad i
[docs/archive/2026-10-14/WORKLOG.md](docs/archive/2026-10-14/WORKLOG.md).
Skriv nya faktiska resultat här; kopiera inte produktbesluten från docs/DECISIONS.md.

## GitHub-anslutning återställd · 5 november 2026

Håkan har anslutit GitHub och meddelat klart. Kontot HakanRusk och admin-/push-
behörighet till rätt repository är verifierade via GitHub. main är oförändrad
på 231c08c4350c21c9c0cb51baee38cdce3c0e8b9d. Lokal kodkandidat 711371e718f51aa93f1b1ce1359dfbb90e367951
förs nu till egen PR för fullständig CI före integration/publicering.
Det tidigare åtkomsthindret nedan är löst. Daniels PR #64 och kvittens-PR #90
lämnas utanför denna ändring.

## Lokal demoinloggning och roller · lokal kandidat · 5 november 2026

Håkan har uttryckligen godkänt att inloggningen simuleras lokalt utan AD.
Körmiljön, som tidigare inte gick att starta, fungerar nu. Senaste GitHub-main
hämtad och kontrollerad: `231c08c4350c21c9c0cb51baee38cdce3c0e8b9d`.
Egen gren `codex/local-user-roles`. Öppna PR #90 (profilkvittens) och Daniels
#64 lästes; ingen av dem har ändrats eller integrerats.

Lokala demokonton med fyra roller, adminlista och användarändringar, säljarägda
ordrar, partnergemensamma kunder, gruppurval och dag/vecka/månad/år-kurva för
bindande avtal. Säljledare kan rätta och omfördela; status, registreringsdatum,
godkännande/bindandedatum och prisbild bevaras. P-13 och PROTOTYPE-ROLES.md
beskriver aktuellt beteende, tolkning av resultat och versionsåtergång.

Verifiering: samtliga 17 underhållna Node-/DOM-sviter passerar efter rättning
av partnerregistrets fristående testadapter. Nio nya rollscenarier plus
omladdning, URL-avgränsning, ändring i annan flik och kunddemoisolering.
En tidigare klockberoende orderkontroll har fått ett fixerat testdatum.
`git diff --check` och syntaxkontroller godkända. Nya CI-browserfall och äldre
browseringångar är anpassade till explicit lokalt demokonto.

I riktig webbläsare på lokal preview: säljarens egna orderlista utan provision,
oktoberkurva, säljledarens kombinerade urval (11 bindande avtal för två säljare),
rättning av exempelorder, omfördelning, adminvy samt nytt demokonto med omladdning
har kontrollerats. Testet hittade att `crypto.randomUUID` saknas på lokal HTTP;
record-ID använder nu en UUID-v4-reserv med `crypto.getRandomValues` i berörda
flöden. Detta är ID-generering, inte autentisering. Administratörsvyn finns som
bild i `docs/evidence/local-roles-admin-2026-11-05.jpg`.
Mobilbredderna och hela Chromium-CI är ännu inte körda för denna kandidat.

Kvarstående åtkomsthinder: GitHub-plugin finns att installera men är inte
installerad i sessionen. Git push dry-run misslyckades med saknad GitHub-
användarautentisering (`could not read Username`, prompts avstängda).
Läsning av det publika repot fungerar. Inga credentials efterfrågas i chatten.
Kandidaten är lokal: ingen GitHub-PR, merge eller ny Sites-publicering påstås.
Befintlig privat Site och version 13 lämnas orörda. Nästa steg efter anslutning:
pusha grenen, öppna PR, verifiera CI, integrera auktoriserat eget arbete och
publicera exakt main-SHA enligt RUNBOOK. Inga agent-/schema-/åtkomständringar.

## Grafisk profil och godkända logotyper · kandidat · 28 oktober 2026

Håkans uttryckliga uppdrag med bifogad manual och logo-ZIP. Eget arbete på
codex/official-brand-profile från main 8751e7f0e1e4396faa68682bf91944fcf061624c.
PR #88:s dokumentationskvittens integrerades först efter grön CI 40530058815
för exakt HEAD 46d21a3565e8f39bbbbea7316d68d4ee11659b99. Daniels PR #64 lämnas orörd.

Alla UI-stilmallar använder officiell palett; Poppins laddas lokalt, original-
logotyper bevaras exakt och får föreskriven friyta. Appikoner/favicon använder
oförvrängt symbolutsnitt. Manualens HEX-värden används i CSS; originalens
inbyggda pixelvärden ändras inte. Källor/avgränsning i docs/BRAND-PROFILE.md.
Ingen data-, provisions-, behörighets- eller automationsändring.

Lokal npm test: 16 sviter passerade, inklusive 44 orderkontroller.
Desktop visar originalbild 1170×199, renderad 160 px bred med 20 px friyta,
Poppins faktiskt laddad och inget sidöverflöde. Vattenfall och intern översikt
visuellt granskade. Nya Chromium-kontroller för 3 ingångar × 3 skärmbredder
mäter font, logotyp, friyta och kontrast. CI/merge/publicering kvitteras först
efter faktiskt resultat. Filmer, dokument och demoillustrationer bevaras;
inbyggda mediegrafiken har inte fullständigt profilgranskats.

## Publicerad Kundrum-stil och vattenfall · version 12 · 27 oktober 2026

PR #87 integrerad efter grön CI 40528809087 för exakt HEAD
e3337c2939729bca6ff517d1a596482df4599094. Publicerad main
06b671fe08559b9729b08891345062c62153941d har samma verifierade träd
ebac7a1fed80656cad1f9d6f76a6422016e5238e. Alla 16 Node/DOM-sviter,
Chromium 320/390/1440 px och QA gate passerade. De 44 orderkontrollerna
omfattar bevarad data, tom period och byte av visning. Browserkontrollerna
verifierar gemensam nollinje, verkliga proportioner, flytande avdrag, filter,
formulär, historik, provision och fristående utbildningssidors mobilbredd.
Desktop visuellt granskat: vattenfall, produkter, provision, orderdialog,
utbildning/Elakademin och intern resultatöversikt. Bildreferensen är inte inlagd
bland publika källfiler. Befintlig lokal font och material bevarade.

Native succeeded 2026-10-27T15:19:18.730749+00:00 (16:19 svensk tid).
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_d648f83702b881918b5d907e5381d767
Deployment: appgdep_6ae0c0e9b85081919f4b23c7bb6d736b
Efterkontroll bekräftar version 12, ägarroll och privat policyrevision 1.
Env revision 0 bevarad; Ludwigs Site orörd. Ingen automation aktiverad.
Live-inloggning, fysisk appinstallation och extern filmuppspelning omtestades
inte i detta stilpass. Materialfiler/medieadresser och provisionsmodell ändras
inte. Återställning: revert av PR #87 och publicering av verifierad main;
ingen datamigrering eller radering av lokal historik behövs.
Denna separata dokumentationskvittens ändrar inte dist/ och behöver ingen
ny publicering.

## Kundrum-stil och vattenfall · kandidat · 27 oktober 2026

Egen gren codex/kundrum-style-waterfall från main f10f38c74af79265312f574a2862bd808698e940.
Gemensamt tema efter Håkans bildreferens i portal, formulär, produkter, rapporter
och fristående utbildning. Vattenfall med gemensam skala och nollinje, väntande
gult och bortfall rosa. Samma filter och avstämning; lodrät vy valbar på dator
och automatisk på mobil. Ingen ändrad status-, data- eller provisionsmodell.
Alla 16 Node/DOM-sviter passerar; 44 orderkontroller inklusive tom period och
vybyte utan data-/filterändring. Desktop visuellt granskat för orderflöde,
produktguide och orderdialog. Chromium-geometri, mobil och publicering
kvitteras efter CI. Vattenfallsgeometrin jämförs med verkliga fixturetal.

## Publicerat lodrätt avstämt flöde · version 11 · 27 oktober 2026

PR #85 integrerad efter grön CI 40516542370 för exakt HEAD
ab2e23f66f52f41524aebe0b009ada52d35c5ab8. Publicerad main
7cd05d0ee1194c9b2d3019d5e92e13652bd2352b har samma verifierade träd
e906ff4017d3ff08fa63fbfd298fdd6137d9ad95. Alla 16 Node/DOM-sviter,
Chromium 320/390/1440 px och QA gate passerade. Kö/slutstatus i GitHub
fördröjde publiceringen; inga kontroller kringgicks. Desktop visuellt granskat.
Lodrätt flöde med fasvisa uppsägningar, Kvar här inklusive komplettering,
okänd bortfallsfas separat och ekvationer med verkliga tal. Historik och
provisionsunderlag oförändrade. Varje klickbart antal har verifierat urval.

Native succeeded 2026-10-27T14:06:43.094311+00:00 (15:06 svensk tid).
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_eb4c3eb4451081918929b6770f56f3b6
Deployment: appgdep_6ae0afe6ba4881919b0b2a24453f7053
Privat ägaråtkomst och env revision 0 bevarade. Ludwigs Site orörd.
Live-inloggning och fysisk appinstallation omtestades inte. Inga verkliga
kunduppgifter, kontroller, utskick eller betalningar införda. Återgång kan göras
via revert av PR #85 och ny publicering; ingen datamigrering har gjorts.
Denna separata kvittens ändrar inte dist/ och behöver ingen ny publicering.

## Lodrätt avstämt orderflöde · kandidat · 27 oktober 2026

Egen gren codex/reconciled-vertical-flow från main
f71a1a424b1e345dd98630671be510ee31456b7f. Håkan godkände visat lodrätt förslag.
Varje fas har Kvar här och egna bortfall; uppsägningar delas mellan fyra
övergångar. Komplettering ingår som varav, okänd bortfallsfas avskiljs utan
omskrivning av historik eller provisionsdatum. Klick öppnar exakt samma grupp.
Reproducerad grundexempelavvikelse: 9 registrerade i oktober omfattar 8 med
känd fas samt 1 äldre ånger utan utskickshistorik. Avstämt flöde: 8/6/5/5/2.
Alla 16 Node/DOM-sviter passerade, inklusive 43 orderkontroller: syntetisk
100-ordergrupp, verkliga fixturetal, varje filters urval, okänd/motsägande fas,
komplettering, omladdning, sparfel och provision. Desktop visuellt granskad.
Chromium/CI och publicering återstår vid denna kandidatkvittens.

## Publicerat bortfallsflöde · version 10 · 27 oktober 2026

PR #83 integrerad efter grön CI 40513239625 för exakt HEAD
2782629b682d359c0911dc6def89aaaf45f00106. Publicerad main
96930445dc65c41df17f58ec7f5ba1d85c525b31 har samma verifierade träd
866fe5d0ab164308cef57853ce723589c051ccbb. Alla 16 Node/DOM-sviter,
Chromium 320/390/1440 px och QA gate passerade. Desktop visuellt granskad.
Bortfall mellan stegen, tidiga/sena uppsägningar, komplettering och orsaker
verifierade inklusive historik, omladdning, sparfel och bevarad provisionsmodell.

Native succeeded 2026-10-27T13:38:59.888116+00:00 (14:38 svensk tid).
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_5591818ed7748191a31b0043e840d014
Deployment: appgdep_6ae0a96644108191895a188f281b1584
Privat ägaråtkomst och env revision 0 bevarade. Ludwigs Site orörd.
Live-inloggning och fysisk appinstallation omtestades inte. Inga verkliga
kunduppgifter, kontroller, utskick eller betalningar införda. Vid återgång,
behåll läsningen av nya statusar och cancellationFrom enligt ORDER-PROPOSAL.
Denna separata kvittens ändrar inte dist/ och behöver ingen ny publicering.

## Bortfall mellan orderstegen · kandidat · 27 oktober 2026

Egen gren codex/order-loss-transitions från main d021e08f43d7003bc4de611c6943de64ce43c342.
Håkan godkände förslaget med bortfall mellan stegen, uppsägningar före start
över steg 1–4 samt separat kompletteringsläge. Nya orsaker i daterad historik,
tidig uppsägning bevarar faktiskt uppnått steg, godkännande/bindandedatum och
provisionsformel oförändrade. Ingen destruktiv migrering eller verklig kontroll.
Alla 16 Node/DOM-sviter passerade, inklusive 40 orderkontroller. Testat tidig
uppsägning från varje tillåtet steg, komplettering/återgång, orsakskrav, sparfel,
omladdning och oförändrad provision. Desktop visuellt granskad. Chromium/CI
och publicering återstår vid denna kandidatkvittens.

## Publicerat sammanslaget statusflöde · 27 oktober 2026

PR #81 integrerad efter grön CI 40505437114 för exakt HEAD
1c88dec7c86cd10e267b291d8ab2990becd6a065. Publicerad main
18efd4230a493fdfbbf82ab4fd31d657469f3a67 har samma verifierade träd
aa44d78ee23b5cc3944fc8218cf9bf33578259c5. Alla 16 Node/DOM-sviter,
Chromium 320/390/1440 px och QA gate passerade. Desktop visuellt granskat.
Bindande avtal omfattar väntan på avtalsstart; fem steg och fyra bortfallsfilter.
Legacy-rader, datum, historik och provisionsbelopp bevaras. Återgång via revert
av PR #81 och ny publicering; ingen destruktiv datamigrering gjordes.

Native succeeded 2026-10-27T12:43:33.066591+00:00.
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_ee06bb2af6748191b0240c71c0a2f34c
Deployment: appgdep_6ae09c693a088191bada868a1b43bffb
Privat ägaråtkomst och env revision 0 bevarade. Ludwigs Site orörd.
Live-inloggning och fysisk appinstallation omtestades inte. Inga riktiga
kunduppgifter, utskick, integrationer eller betalningar tillkom.
Denna separata kvittens ändrar inte dist/ och behöver ingen ny publicering.

## Sammanslagen bindandestatus · kandidat · 27 oktober 2026

Gren codex/compact-order-branches från main ee042bda68d03c5875fed4447aed5602ac27decc.
Håkan har uttryckligen valt att slå ihop Bindande avtal och Väntar på avtalsstart.
Fem flödessteg med fyra bortfallsfilter under respektive steg. Äldre väntestatus
normaliseras enbart vid läsning; rådata, historik, datum och provision bevaras.
Node/DOM: övriga 15 sviter passerade; ordertestets historikförväntan korrigerad
och alla 37 orderkontroller passerade därefter. Desktop visuellt kontrollerad.
CI/mobil och publicering återstår vid denna kandidatkvittens.

## Publicerat orderflöde · version 8 · 27 oktober 2026

PR #79 integrerad efter grön CI 40485942838 för exakt HEAD
cf9ea204831faedf106446469f97028d8b2a488a. Publicerad main
dd5117c841110bdf2b7e2a5a9692a4ad3bc13f78 har samma verifierade träd
7300d9df36b17f1627459da940f452d0862d4c4a. Node/DOM (16 sviter), Chromium
vid 320/390/1440 px och QA gate passerade. Tidigare körning ersattes vid
kompletterad dokumentation efter långsam nedladdning av testmiljöns beroenden.

Native succeeded 2026-10-27T10:12:02.765207+00:00, kl. 11:12 svensk tid.
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_13bb0c2791a88191a569aae53e7348ef
Deployment: appgdep_6ae078e56bec81918b668285e84cf99e
Privat ägaråtkomst och env revision 0 bevarade. Ludwigs Site orörd.

Godkänd → Orderbekräftelse skickad → Bindande avtal. Ånger endast från
utskickssteget. Flödesbild/filter, definitioner, datumhistorik och provisionsvyer
följer detta. Utskick räknas inte som bindande; förskott, avräkning per ursprunglig
godkännandemånad och satser är oförändrade. Äldre data och datum bevaras.
Desktop visuellt granskad; interaktiv live-inloggning och fysisk appinstallation
har inte omtestats. Inga verkliga utskick, avtal eller betalningar sker.
Vid återgång måste confirmation_sent fortfarande stödjas så att nya ordrar inte
döljs; se docs/ORDER-PROPOSAL.md. Denna kvittens ändrar bara dokumentation,
inte dist/, och behöver ingen extra deployment.

## Orderbekräftelse och bindande avtal · kandidat · 27 oktober 2026

Egen gren codex/order-binding-flow från main
6ce3728e5897c110e2d8f90a00e3e278c32bf941. Håkans uppdrag: nytt utskickssteg,
Bekräftad byter namn till Bindande avtal, ånger endast däremellan.
Flödesvisualisering, filter, historik, statusdefinitioner och provisionsförklaring
uppdaterade. Lagringsnycklar confirmed/confirmedAt behålls för kompatibilitet;
confirmation_sent/confirmationSentAt är separat och påverkar inte avräkningen.
Gamla sparade ordrar eller händelsetexter migreras inte. Nya exempel visar utskick.
Lokal npm test: 16 sviter godkända. 35 orderkontroller och separata
provisionskontroller omfattar förbjudna genvägar/ånger efter bindande, sparfel,
historik och provision över månadsgränser. Desktop visuellt granskad.
Chromiumflödet testar utskick → bindande och ångerknappens tillgänglighet
vid 320/390/1440 px. CI/publiceringskvittens följer.
Inga riktiga utskick, kunddata, integrationer eller förändrade provisionssatser.

## Publicerad produktjämförelse och partnerurval · version 7 · 27 oktober 2026

PR #77 integrerad efter grön CI 40476158456 på exakt HEAD
3db069a0781ce413cf64a698596b1d3805dae92e. Publicerad main
43d7b47fd90177f0373d0140fad02b87edc0b6f9 har samma verifierade träd
ccbf5320c36e67ec922d472e84a0210b5252a0b3. Node/DOM (16 sviter), Chromium
(inklusive konfiguration/orderflöden vid 320/390/1440 px) och QA gate godkända.
Tidigare browserkörning stoppade på testets antagande om förvald kundtyp efter
att båda kategorier aktiverats; testet väljer nu privatkund uttryckligen.

Native succeeded 2026-10-27T08:53:45.263294+00:00, kl. 09:53 svensk tid.
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_deb9e1f261b881919fbf4c55c7243ff3
Deployment: appgdep_6ae0668d5694819185d97e144e3983fa
get_site_version bekräftar version 7 och samma käll-SHA. Privat ägaråtkomst och
env revision 0 bevarade; Ludwigs Site orörd. Ingen interaktiv live-inloggning
eller fysisk appinstallation har omtestats i detta pass.

Kraftringen: Produkter → Partnerns produktsortiment; även fliken Sortiment &
prislistor på partnerprofilen. Inställningar är lokal demostyrning, inte verklig
behörighet. Äldre orderhistorik och sparade priser bevaras. Skarpa prislistor,
saknade produktblad och eventuell serverbehörighet återstår som separata arbeten.
Återgång: revert av PR #77 och verifierad publicering, alternativt tidigare sparad
Sites-version 6; behåll orderdata. Denna kvittens ändrar bara dokumentation,
inte dist/, och orsakar ingen extra publicering.

## Produktjämförelse och partnerurval · kandidat · 27 oktober 2026

Arbete på codex/product-comparison-access från main
b93b8931c3f528300bf53b77315e57d7156c6774 (PR #76 integrerad efter grön CI).
Kompakta jämförelsetabeller och lokala SVG-ikoner i produktguiden. Kraftringens
vy har partnerurval för kundkategorier, produkter och prislistor via befintlig
atomisk profilsparning. Produktguide och orderval följer samma konfiguration.
Gamla registrerade prisreferenser/historik behålls; borttagna val i utkast markeras.

Lokal npm test: 16 sviter godkända. Utökad orderkontroll: 33 scenarier inklusive
sparfel, partnerisolering, tomt urval, omladdning och bevarad historik. Desktop
visuellt granskad: hela företagstabellen ryms i den använda 1350×926-vyn.
Chromiumflödet har utökats med intern konfiguration, omladdning, produktgenvägar
samt kontroll att tabellen ryms vid 1440×900. CI och publiceringskvittens följer.
Endast fiktiva priser och lokal demostyrning; inget serverbehörighetssystem.
Ingen ändring av scheman, tjänster eller Ludwigs Site. Återgång: revert av denna
ändrings-PR följt av verifierad publicering; sparade orderdata behöver inte raderas.

## Publicerad produktguide · version 6 · 27 oktober 2026

PR #75 integrerad efter grön CI 40468702361 för HEAD
346b333826306ce47ff80cfd7caecc851388ebc8. Publicerad main
0eaea64ad5bc2154f079f02bd6b575b1d259b9f7 har samma verifierade träd
f403df0569e01d64c230bb1b4a0abeccda4f18ac. 16 Node-/DOM-sviter och hela
Chromium-paketet passerar. Produktsida, prisväxling, förifylld orderstart och
övriga orderflöden kontrollerade vid 320/390/1440 px. Desktop visuellt granskad.

Native succeeded 2026-10-27T07:46:40.039059+00:00, kl. 08:46 svensk tid.
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_43238392b5848191a1cf4d13373c7913
Deployment: appgdep_6ae056d498fc8191964183e8c46b6001
Privat ägaråtkomst och env revision 0 bevarade. Ludwigs Site orörd.
Detta är exempelpriser och lokal orderlagring. Godkända prislistor och saknade
produktblad återstår. Ingen interaktiv live-inloggning eller fysisk appinstallation
har omtestats. Föregående version 5 finns kvar; revert av PR #75 och ny
verifierad publicering återställer koden utan att radera sparade data.
Denna kvittens är enbart dokumentation; dist/ oförändrad och ingen extra deployment.

## Produkter, prislistor och direkt orderstart · 27 oktober 2026

Eget auktoriserat arbete på codex/products-price-lists från main 4fb9534.
Föregående dokumentations-PR #74 integrerad efter grön CI 40357377145.
Produkter samlar orderkatalog och säljpartnerns Avtalsfakta. Källor,
redaktionella förslag och saknade produktblad anges. Filmer/material bevaras.
Prislistval på sida och order, förifylld produktstart, versionerad prisreferens
på nya ordrar. Alla belopp är märkta fiktiva; konfidentiella priser införs inte.

31 riktade order-/katalogkontroller passerar lokalt. Full Node-/DOM-körning
samt Chromium-CI för 320/390/1440 px genomförs före integration. Lokal
Chromium visar samlad flik, kategorier och markerade exempelpriser.
Ingen ny publicering kvitteras före native succeeded.

## Publicerad kompakt ordervy · version 5 · 26 oktober 2026

PR #73 integrerad efter grön CI 40356031861 för HEAD
1bb3bb7c29199ef4ce75ed9f222a06ae1578adbf. Publicerad main
0546d9741eddc9b976110c93ae2bec796d746417 har samma verifierade träd
f81a14baee487ea3f76198524eea7bed26f25e2e.
16 Node-/DOM-sviter och hela Chromium-paketet passerar, inklusive de nya
order-/provisionsflödena vid 320/390/1440 px. Lokal visuell kontroll av
flöde och daterad historik genomförd. Livepublicering verifierad av Sites;
interaktiv live-inloggning och fysisk appinstallation inte omtestade.

Native succeeded 2026-10-26T16:14:08.652855+00:00, kl. 17:14 svensk tid.
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_c0fdef7837388191bb9a82beae400084
Deployment: appgdep_6adf7c3e91f08191bab0f7afa19acf61
Privat ägaråtkomst, policyrevision 1 och env revision 0 bevarade.
Inga ändringar till Ludwigs Site. Föregående Sites-version 4 och Git-historik
finns kvar. Kodåtergång sker genom revert-PR, verifiering och ny publicering;
den raderar inte redan sparade exempelordrar. Denna kvittens ändrar bara
anvisningar/dokumentation; dist/ är oförändrad och ingen extra deployment görs.

## Kompakt orderflöde och gemensam resultatvy · 26 oktober 2026

Eget auktoriserat arbete på codex/compact-order-flow från main 3e20264.
Ordrar & resultat samlar tidigare överlappande ingångar; Provision har eget
syfte. Kumulativt klickbart flöde med separata aktuella statusar/bortfall,
statusdefinitioner, daterad orderhistorik och 90 additiva Face2face-exempel.
Äldre rapporter och sparade ordrar bevaras. Inga tjänster eller betalningar aktiveras.

Lokalt passerar 16 Node-/DOM-sviter, inklusive 28 orderfall. Kontroller omfattar
monotont flöde, filter, kronologi, sena provisionstillägg och idempotent migration.
Desktopvyn har granskats i Chromium. Utökad Chromium-CI för 320/390/1440 px
körs på PR före integration. Publicering kvitteras separat när den lyckats.

## Publicerad provisionsöversikt · 26 oktober 2026

PR #71 integrerad efter grön CI 40316314457 för HEAD
0c8c6ae2a4ec58aebc76f715c8d0631063b8c4e4. Publicerad main
8852ebddc4e9f63b3c6056d15bf40ad522d94dfa har samma verifierade träd
12867bc2de014cd5d708c93d8001ff2dfc136ea4.
16 Node-/DOM-sviter och hela Chromium-paketet passerar. Nya order- och
provisionsflöden samt navigation verifierade vid 320/390/1440 px.

Native succeeded 2026-10-26T11:40:19.841652+00:00, kl. 12:40 svensk normaltid.
Privat URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_70ae1d2e5900819186c6093da5410704
Deployment: appgdep_6adf3c14bf9c8191880c580b3b4f80a1
Ägaråtkomst och env revision 0 bevarade. Inga fakturor eller betalningar skapas.
Tidigare versioner och Git-historik finns kvar för återgång. Ingen publicering
har gjorts till Ludwigs projekt. Denna kvittens ändrar bara dokumentation;
dist/ är oförändrad och ingen ytterligare deployment behövs.

## Godkänd GitHub-uppdatering · 26 oktober 2026

Håkan gav klartecken att åter försöka skapa arbetsgrenen och därefter publicera
verifierad main. PR #71 skapad. CI 40315280098 passerade Node/DOM och de nya
order-/provisionsflödena vid 320/390/1440 px. Inflyttningsregressionen pekade
på borttagna .sr-partner-tabs; testet uppdateras till gemensamma .ow-tabs.
Omkörning 40315787252 visade att den gemensamma partnernavigationen också
saknade Mina resultat/Insikter efter att den äldre listen tagits bort. Dessa
två ingångar läggs tillbaka i den gemensamma listen på alla partnersidor.
Full CI körs igen före merge.

## Lokal kandidat · provisionsöversikt och orderflöde · 26 oktober 2026

Arbetsgren codex/order-lifecycle-navigation från main
55f9de57ae627aa72da14f5329884fe8f727a818. Ingen ny GitHub-PR, merge eller
Sites-publicering har gjorts: create_branch returnerade user rejected MCP tool call.
Den nekade grenskapningen har inte upprepats eller kringgåtts.

Håkans bekräftade Face2face-modell visualiseras i tre primära kort: månadens
nya godkännanden, nya bekräftelser oavsett godkännandemånad och berättigad
provision. Så här har vi räknat innehåller gruppavräkning, månadsutfall,
order-ID och ett separat januari–april-exempel. Godkännande-/bekräftelsedatum
sparas uttryckligen för nya händelser; gamla datum fabriceras inte.

Kandidaten omfattar också tidigare begärda fyra livscykelstatusar, gemensam
områdesnavigation, kundtyp/produktval och årsvolym/avtalstid. Sparade data
bevaras. Övriga beställda tillägg (PDF-bilagor, dokumentmallar/prislistor,
fakturaunderlag med betalningsstatus, meddelanden och radering av utkast)
är inte implementerade eller publicerade i denna kandidat.

Verifiering: 16 Node-/DOM-sviter passerade, inklusive 24 orderfall och fem
provisionsgrupper: sena bekräftelser, korrekt månad, 80 %-golv, ingen dubbel
ersättning, saknade datum och bevarad historik. Syntax/diff/Python-kompilering
passerade. Lokal Chromium visade de tre korten, aprilutfallet 7 500 kr och
korrekta januari–april-detaljer; Avtalsfakta behåller områdesväljaren.
Utökad Chromium-CI för 320/390/1440 är förberedd men ännu inte körd.

## Publicerad rättning för befintliga partners · 26 oktober 2026

PR #69 integrerad; verifierad HEAD bcb2c587dec2d10c582c6e49007c6319cef466da.
Publicerad main 0411c3e53570fc8d394823766314415e582a197d har samma gröna träd
8ffe93d5bf87bda7caf3e3953703cfbf98e2bbf1.
[CI 40294466130](https://github.com/HakanRusk/kraftringen-partnerlabb/actions/runs/40294466130)
passerade Node/DOM, Chromium och QA gate. 15 sviter inklusive 19 orderfall;
vanliga partnerval och intern orderingång testade vid 320/390/1440 px.
Lokal browser visade de sju statusrutorna via Saveras interna Kunder & avtal.

Native succeeded 2026-10-26T08:49:44.616296+00:00 (09:49 svensk tid), privat:
https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_2a191c0a6554819180f83a4d5e43a312
Deployment: appgdep_6adf141cb4b08191807a33cfc76bcf14
Ingen åtkomst-/domändataändring. Återgång och gamla testdata bevaras.
Denna kvittens ändrar enbart dokumentation; ingen ny deployment behövs.

## 26 oktober 2026 · Statusrutor på befintliga partners

Håkan rapporterade att statusrutorna saknades på befintliga partners. Orsak:
orderförslaget krävde separat opt-in och vanlig partnerförhandsvisning behöll
äldre startsida. Eget arbete från main 1a6fa236caf75c0c20016667398dc244b697c139;
PR #64 är separat. Orderstart är nu standard utan opt-in för säljpartners.
Intern partnerprofil får Visa ordrar & status; CRM behåller egen ingång.
Uttrycklig återgång respekteras. Intern startsida öppnar ingen oombedd demodialog.
Regressioner provar vanliga roll-/partnerval, direkt workspace-länk, intern
partnerprofil, omladdning och återgång. Inga domändata eller behörigheter migreras.
Lokalt passerar 15 Node-/DOM-sviter, inklusive 19 orderscenarier.
Chromium och lyckad publicering kvitteras efter faktisk kontroll.

## Publicerad v2 i Håkans Site · 26 oktober 2026

PR #67 integrerad efter gröna kontroller för HEAD
`6edffe56deb1db6849fd3942d4cc42b6979fa1e8`. Main/publicerad källa:
`d794db7d5cf40374a80c5a92c4d23150908bb223`; testat och publicerat träd
`ad57b1f77b9f40121ed5d755ba2920bbaa699ff1`.

Sites version 2, owner-private, native **succeeded** 26 oktober 2026 kl. 09:11
svensk normaltid (2026-10-26T08:11:38.027573+00:00).
URL: https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site
Version: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_49b0d3f958cc81919943538516e96b81
Deployment: appgdep_6adf0b2df66081918610b2427f895053
Env revision 0. Privat ägaråtkomst bevarad; Ludwigs Site är orörd.

[GitHub Actions 40289903555](https://github.com/HakanRusk/kraftringen-partnerlabb/actions/runs/40289903555)
passerade Node and DOM, Chromium flows och QA gate. 15 Node-/DOM-sviter,
inklusive 16 nya orderfall. Ny Chromiumsekvens passerade vid 1440, 390 och
320 px: demoinloggning, period/status, kundskapande, flera anläggningar,
registrering/godkänd/bekräftad, omladdning, partnerbyte, produktstyrd årsprofil
samt återgång till tidigare vy. Befintliga browserflöden passerade också.
CI-artefakt 12635526444 innehåller nio nya orderbilder; startsida 390 px och
företagsdialog 320 px granskade visuellt. Lokal preview verifierade dessutom
återinträde från portalroten med sparad Face2face-demoidentitet.

Ingen riktig partnerautentisering, faktisk provisionsregel, registerkontroll,
avtalssändning eller enhetsinstallation har införts/verifierats. Ny portalvy är
valbar via Prova nya partnerflödet. Återgå till tidigare vy bevarar data.
Full kodåtergång: revert-PR och ny publicering; föregående Sites version 1
verifierades finnas kvar. Instruktioner: docs/ORDER-PROPOSAL.md.

Denna kvittens ändrar bara WORKLOG och GITHUB-STATUS. App, tester och manifest
är oförändrade från publicerad v2; dokumentationsrevisionen behöver ingen ny deployment.

## 26 oktober 2026 · Återställningsbart orderförslag, kandidat

Håkans direkta nio-punktsuppdrag; eget Codex-arbete från main
`e10aa76b1d7ca0fa9583c497b1a7ceecf810009f`, gren
`codex/partner-orders-proposal-20261026`. Öppen PR #64 är separat och ingår inte.
Ny valbar orderarbetsyta, demoinloggning, period/status-lista, orderkundregister,
flera anläggningar, produktstyrd profil och illustrativ partnerspecifik provision.
Tidigare vy kan väljas utan dataradering. P-10 definierar antaganden och gränser.

Lokal verifiering: 15 Node-/DOM-sviter passerar, inklusive 16 nya orderscenarier.
Desktoppreview visar rätt Face2face-domän och orderstart efter demoinloggning.
Full Chromiumkontroll och publicering kvitteras först efter faktisk körning.
Ingen riktig inloggning, delning, backend, verkliga villkor eller integration aktiverad.

## Publicerad i Håkans konto · 23 oktober 2026

[PR #65](https://github.com/HakanRusk/kraftringen-partnerlabb/pull/65) är integrerad.
Verifierad PR-HEAD: e5151bf17761e7303bc6237ec86215b546ca09c6.
Publicerad GitHub-main och Sites-källrevision: **dea10e9dc0cab224ca6507b5b2b786efe188cc7c**.
Träd: cac5a1eaad3dd43f654ad9569d7589c76a3d8dbc, identiskt med grön PR-kandidat.

Ny Site: appgprj_6adb2c876a0c8191b1fa3c755a73f61a.
Version-ID: appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_00cacb06c2b481918f183d4dcc10bdc0.
Deployment-ID: appgdep_6adb3117d1b481919d32f23aa8bcc9f0.
Native **succeeded** 2026-10-23T10:04:24.434418+00:00 (12:04 svensk sommartid):
https://kraftringen-partnerlabb-hakan.wry-mite-1036.chatgpt.site.
Privat ägaråtkomst användes; Ludwigs gamla projekt har inte muterats.

[GitHub Actions 39935862892](https://github.com/HakanRusk/kraftringen-partnerlabb/actions/runs/39935862892)
passerade Node and DOM, Chromium flows och QA gate. Alla 14 Node-/DOM-sviter,
centrala Excel-/bilage-/inflyttnings-/partnerflöden, CRM inklusive skapa/redigera/
omladdning och rapportfilter vid **320/390/1440 px** är gröna. Två aktuella
CI-skärmbilder granskades visuellt (Savera Kunder & avtal 390 px, Face2face
Insikter 320 px). Detta är testmiljöbelägg, inte fysiska mobiltester eller
bevis på användarinloggning i den publicerade portalen.

Lokal browser provspelade introduktion och första kapitel och bevarade
kursklarmarkering efter omladdning. Manifest/ikoner/installationsguide testade;
verklig installation på användarens enheter återstår. Ny adress kräver ny appikon.
Gamla lokala framsteg, bilagor och ärenden flyttas inte automatiskt.

Teknisk HTTPS-kontroll efter publicering: samtliga **99 filer** hämtades från
nya privata Siten med auktoriserad teknisk åtkomst och matchade källfilerna
byte för byte (SHA-256). Detta omfattar alla fem PDF:er, PowerPoint-filen,
textningar, manifest, ikoner, HTML, CSS och JavaScript. property-defaults.js
gav först timeout men passerade ett riktat återförsök. Oinloggad hämtning gav
HTTP 403. Ingen delningsinställning ändrades. Detta verifierar leverans och
åtkomstgräns, inte den interaktiva Sites-inloggningen på användarens enhet.

Externa medier: 63 resurser svarade 200; mediernas kontoägande följer inte GitHub.
Sju publika källänkar kunde inte verifieras (403 från kontrollmiljön).
Ingen Partnerlabb-agent/schemaläggning eller annan tjänst aktiverades.
Fullständig redovisning: docs/HANDOVER-2026-10-23.md.

Denna efterhandskvittens ändrar endast dokumentation. dist/, hostingmanifest,
tester och workflow är oförändrade från den publicerade revisionen. En
senare dokumentations-main innebär därför inte en ny frontendpublicering.

## 23 oktober 2026 · Håkans separata övertagande, kandidat

Uttryckligt användaruppdrag från Håkan Rusk: senaste main till ny privat Site,
eget projekt-ID/URL, bevara prototyp/material och ersätt aktuella gamla mål.
GitHub-överföring och HakanRusk-anslutning verifierade. Baslinje
b09d2c8c6e608bb85f35d80e8ab2c2da53bb2787; PR #64 ingår inte.

Ny Site appgprj_6adb2c876a0c8191b1fa3c755a73f61a är registrerad för Håkan,
med endast ägaren i åtkomstlistan. Ingen mutation mot Ludwigs Site.
Aktiva instruktioner/CODEOWNERS pekar på Håkan; historiska original kvar.
Runtimeändringen är enbart academyUrl till den redan inbyggda Elakademin.
Design, arbetsflöden, exempeldata och material bevaras.

14 Node-/DOM-sviter passerade. Lokal browser verifierade navigation,
Academy, två filmstarter och sparad klarmarkering efter omladdning; partner-
registrering blockerades av HTTP-previewens saknade crypto.randomUUID.
63 externa medieresurser svarade 200. Sju publika källänkar gav 403 och
räknas som ej verifierade. Fysisk appinstallation och live-inloggning återstår.
Detaljer: docs/HANDOVER-2026-10-23.md. Ingen automation eller annan tjänst aktiverad.

Publiceringskvittens och kandidatens CI läggs till efter faktisk körning.

## Publicerad v40 · 18 oktober 2026

Mobilfiltren publicerades via
[PR #62](https://github.com/ludros93-prog/kraftringen-partnerlabb/pull/62).
Verifierad PR-HEAD: a9514af50e5f5b62cf168849be782b212694142c.
GitHub-main och publicerad Sites-källa:
**0f7d8d4c98665c6d527156f215f240365f2a114f**.

Rapportfiltren är hopfällbara vid högst 600 px. Period, datadatum och aktivt
urval är fortsatt synliga; desktop är oförändrad. CI-underlaget för kandidaten
visade att kontrollhöjden minskade från 410 till 47 px och att första resultatet
kom 363 px tidigare vid 320/390 px. Det är verifierad layoutgeometri, inte en
användarstudie eller belagd effekt på uppgiftsframgång.

Ren källcheckout verifierades med `npm ci`, samtliga 14 Node-/DOM-sviter,
Python-syntax och `git diff --check`. Native Sites-version:
appgprj_6ac600ecf7d48191923687550810c1d4~appgver_329b37c7544c8191bfa1743651820733.
Deployment-ID: appgdep_6ad4e9f0356c8191abdb0c002e3e0150.
Native status **succeeded** 2026-10-18T15:47:11.016420+00:00:
https://kraftringen-partnerlabb.rosen123.chatgpt.site.
Custom-delning/policyrevision 4 bevarades. Ingen åtkomst, backend, migration,
resultatregel eller sparad domändata ändrades.

## 18 oktober 2026 · Designprinciper och nästa avgränsade hypotes

Efter publiceringen sammanställdes ett källbelagt designunderlag i
[docs/DESIGN-PRINCIPLES.md](docs/DESIGN-PRINCIPLES.md). Det omsätter etablerade
mönster för progressiv visning, tydlig systemstatus, mänsklig kontroll och
transparent underlag till sex konkreta regler för Partnerlabb. Ingen AI-funktion,
ny tjänst eller appändring ingår.

Nästa kandidat DESIGN-01 är en testbar hypotes: låt fastighetsöversiktens första
block styras av partnerns faktiska lokala tillstånd. En ny/tom partner ser start
och registrering först; en partner med öppna ärenden ser uppmärksamhetsbehov och
ärendestatus först. Alla befintliga vägar och data ska bevaras. Baslinje,
320/390/1440 px, tangentbord, omladdning och sparfel ska verifieras innan ett
eventuellt kodförslag. Verklig intuitivitet kräver senare observation med
fastighetsbolag och handläggare; dokumentet påstår inte sådan evidens.

## 17 oktober 2026 · Mobilfilter, fortsättning av PR #62

Baslinje c61cc22 verifierad med grön CI 39023266108: samtliga 14 Node-/DOM-
sviter, befintliga Chromiumflöden och tolv rapportkombinationer passerade.
Sparat domänunderlag var oförändrat. Artifact 12096654545 innehåller geometri
och skärmbilder. Savera Kunder & avtal 390 px, Face2face Insikter 320 px och
Savera 1440 px granskade. Filtren var 410 px höga på mobil; första resultatet
började 987–1034 px ned. Desktop: 192 / 672 px. Detta är layoutbelägg,
inte en användarstudie eller skärmläsarkvittens.

Fortsätter på samma agent/report-mobile-verification, ingen konkurrerande PR.
Kandidaten fäller ihop rapportkontrollerna vid högst 600 px med Visa/Dölj filter,
aria-controls/expanded och bibehållet knappfokus. Period/datadatum/aktivt urval
ligger utanför. Desktopkontrollerna är alltid synliga. Öppningen sparas inte:
omladdning/partnerbyte stänger mobilkontroller utan att rensa rapportfiltren.
Samma urval/mått/fixtures och befintliga extrafilter återanvänds.

DOM-regression täcker toggle/fokus, aktivt säljarurval, sidbyte, partnerisolering,
återställning och oförändrade nyckeltal/domändata. Browsersekvensen utökad med
tangentbord, mobil→desktop-breddbyte och före/efter-geometri. Ny CI krävs för
den ändrade kandidaten; tidigare grön CI gäller endast baslinjen. Ingen merge,
publicering, backend, migrering, åtkomst eller ändrade verksamhetsbeslut.
Lokalt passerar alla 14 Node-/DOM-sviter inklusive nya rapportfallen, Python-
syntax och git diff --check. Lokal browser är fortsatt otillgänglig.

## 17 oktober 2026 · Riktad rapportverifiering för MOBILE-01

Uppföljning av första CI-försöket 39019844112 på c719afc: Node/DOM samt
befintliga Chromiumflöden passerade. Rapportsekvensens fyra 1440 px-flöden
passerade, men slutkontrollen av hela state stoppade före mobilbredderna.
Testet hade inte sparat den initiala översiktens lazily initierade exempeldata
före omladdning; appens readState läser då ett nytt seed. Testfixturen sparas
nu uttryckligt i sin isolerade browserkontext före baslinjen. Djupjämförelse
anger ändrade toppnycklar och en separat kontroll kräver oförändrat sparat
domänunderlag. Ingen appändring eller försvagad domänkontroll. Ny CI krävs;
320/390 px är ännu inte verifierade. Första körningens artifact finns sparat.

Eget agentarbete från main 0876eaeedc5e8f69a3b18403c1d3d9748fa5b830,
gren agent/report-mobile-verification. Inga öppna PR:er vid start.
Ingen ändring i dist/, affärsregler, data, åtkomst eller publicering.

Lokal installation av Playwright 1.63.0 lyckades, men Chromium v1243 gav
åter oläsbart 0 MiB-arkiv (ZIP central directory saknas); browserflödet är
inte lokalt kört. För att få belägg i befintlig CI tillkommer en avgränsad
rapportsekvens: Savera/Face2face, båda rapportsidorna, 320/390/1440 px,
filter/fokus/omladdning/återställning och oförändrade domändata.
Skärmbilder och geometri sparas som CI-artifact även vid lyckad körning.
Filterhöjd/första resultatets position registreras utan att påstå uppmätt
användarnytta eller redan reproducerad mobilbrist. Ingen designändring föreslås nu.

Python-syntax, git diff --check och alla 14 Node-/DOM-sviter passerar lokalt.
Faktisk CI-status kvitteras i PR efter körning. Nästa steg: granska rapportbilder och
geometri från aktuell PR-HEAD, åtgärda bara belagd friktion. D-01–D-04 ändras inte.

## Publicerad v39 · 15 oktober 2026

Alla åtta punkter i uppdrag 2 (**Ludwig via Claude, 15 oktober**) levererade
via [PR #60](https://github.com/ludros93-prog/kraftringen-partnerlabb/pull/60).
PR-HEAD: 41a163ae907a397fef4db96d8bde1d8b824ac044.
Verifierad GitHub-main och publicerad Sites-källa:
**c561f1d75ef72f70a382774217da8b2a3726a719**.
Exakt testat/överfört träd: 78dad76a837579e46438a274edb7fff9014e357f.

[CI-körning 38751827132](https://github.com/ludros93-prog/kraftringen-partnerlabb/actions/runs/38751827132)
completed/success: 14 Node-/DOM-sviter, Chromium flows och QA gate.
Åtta nya DOM-scenarier täcker talgruppering, ogiltiga värden, exakta äldre
decimaler, överblick/avbryt, svenska datum/årtal, öppna pipelinevolymer,
partnerkatalog och omladdning/demo. Befintliga sviter behålls.
Chromium passerar vid **1440, 390 och 320 px**: partner-/kunddialogernas
rubrikavstånd, stjärnans rad, B2B-produkter, fokusflytt utan main-ram,
rubrikstil, formaterad förbrukning, datum, sammanfattningar och tidigare
CRM-/identifierarflöden. Inga scriptfel i kontrollerade flöden. Browserbelägg
kommer från CI; ingen lokal visuell helhets- eller skärmläsargranskning påstås.

Sites uppdaterades fast-forward från v38; ren checkout och exakt testat träd.
Version-ID: appgprj_6ac600ecf7d48191923687550810c1d4~appgver_2af8c40759fc8191b560cf2c6d439288.
Deployment-ID: appgdep_6ad0e42aef688191a253b568ecf75988.
Native **succeeded** 2026-10-15T14:33:30.119333+00:00:
https://kraftringen-partnerlabb.rosen123.chatgpt.site.
Custom-delning/policyrevision 4 bevarad. Inga ändringar av åtkomst, automation,
backend, migrering eller resultatregler. Sparade decimaler och historik bevaras.

CRM-05 är klar. Denna efterhandskvittens ändrar endast WORKLOG, BACKLOG och
GITHUB-STATUS; app, tester och workflow är identiska med publicerad v39.

## 15 oktober 2026 · CRM-finputs, uppdrag 2

Källa: **Ludwig via Claude, 15 oktober**, uttryckligt uppdrag att genomföra,
testa och publicera åtta punkter. Eget arbete från main
7e6ca9765a163847c9f1d0155b20abf14802e52f, gren codex/crm-polish.
Inga öppna PR:er vid start. Beteende och bevarande dokumenteras i P-02.

Svensk kWh-inmatning med grupperade heltal och formaterad visning. Äldre
v38-decimaler bevaras exakt vid annan redigering; ingen tyst avrundning.
Gemensam CRM-datumvisning även för historikens genererade aktivitetsdatum,
utan att skriva om lagrade datum eller historik. Pipeline- och kundkortssummering,
enhetliga rubriker och tomsteg. Partnernamnets stjärna har gemensam textrad;
B2B-kortet listar P-07. Dialogavståndet rättas där styles.css och design.css
lade marginal/padding ovanpå varandra. main behåller fokus men utan ram.

Befintliga sviter behålls; förväntade datum/visningsvärden uppdateras för det
nya beteendet. npm test passerar 14 Node-/DOM-sviter; åtta nya DOM-regressioner
passerar även efter skärpt kontroll av talgruppering. Python-syntax och diffkontroll
passerar. Utökad befintlig Chromiumsekvens vid 320/390/1440 px körs i CI; lokal
browserstyrning saknas. Faktisk CI och publicering kvitteras efter körningen.
Ingen ändring av migration, affärsresultat, åtkomst, automation eller backend.

## Publicerad v38 · 15 oktober 2026

Samtliga nio operativa CRM-förbättringar enligt uppdraget **Ludwig via Claude,
15 oktober** publicerade via [PR #58](https://github.com/ludros93-prog/kraftringen-partnerlabb/pull/58).
Verifierad PR-HEAD: 49bb376ff116de82f699a4c31554e8e5cb2896d6.
GitHub-main och publicerad Sites-källa:
**ef2c08a1076a7d64d6113ae8d3d71c21e1606e99**.
Verifierat och överfört träd: ee6941f75de0a3c0d15b7395559fb45294af68bd.

[CI-körning 38747767459](https://github.com/ludros93-prog/kraftringen-partnerlabb/actions/runs/38747767459)
är completed/success för aktuell HEAD: Node/DOM, Chromium flows och QA gate.
13 Node-/DOM-sviter, inklusive 12 operativa CRM-scenarier, 13 tidigare CRM-
scenarier och 8 identifierarscenarier. Chromium körde de befintliga
inflyttnings-/partnertypsflödena samt både identifierarflödet och det nya
CRM-arbetsflödet vid **1440, 390 och 320 px**. Fältbredd, köer, länkar,
sökning under inmatning med bibehållet fokus, pipeline, avbrutet stegbyte,
avslutsdatum och omladdning passerade utan scriptfel i kontrollerade flöden.
Ingen lokal browserkontroll eller fullständig visuell/skärmläsargranskning påstås.

Första browserförsöket upptäckte ett testurval som räknade kontaktlänkar både
i synlig lista och stängd dialog. Testet avgränsades till kundlistan; slutlig
CI ovan kör alla krav. Riktad regression säkerställer också att äldre kända
closedAt behålls som wonAt/lostAt vid återöppning. Okända datum fabriceras inte.

Sites-källan uppdaterades fast-forward från v37 med ren checkout och exakt
samma träd som grön CI. Version-ID:
appgprj_6ac600ecf7d48191923687550810c1d4~appgver_0c4c854d81608191b452fdac85db75c4.
Deployment-ID: appgdep_6ad0ddc97f248191acc1971ff5bdf01c.
Native **succeeded** 2026-10-15T14:06:17.763634+00:00:
https://kraftringen-partnerlabb.rosen123.chatgpt.site.
Custom-delning/policyrevision 4 bevarad; inga åtkomst-, schema- eller backendändringar.

PR #55:s vägledning och regressioner är återanvända i #58; #55 stängdes som
ersatt utan separat merge av den äldre grenen. CRM-02/04 är klara. Tidigare
CRM-val och kund-/anläggningsidentifierare är klara i v35/v37. Gemensam lagring
är fortsatt ett separat förslag enligt D-03, med färdigt underlag men utan backend.
Vunnen skapar fortsatt inga avtal, resultat, utskick eller kickback.

Denna efterhandskvittens ändrar bara WORKLOG, BACKLOG och GITHUB-STATUS.
Applikation, tester och workflow är identiska med publicerad v38.

## 15 oktober 2026 · Operativt CRM, uppdrag 1

Källa: **Ludwig via Claude, 15 oktober**, med uttryckligt genomförande-, test-
och publiceringsuppdrag. Eget Codex-arbete från main
34b2760f2bba2c30dc563792bcf62aebd947a833, gren codex/crm-sales-workflow.
PR #55 (d7719ae67d7af01d6c67af8fc907d64637a428b7) lästes som befintligt
oberoende agentarbete. Dess Vunnen-besked och regressionskontroller har tagits
in och anpassats till v37, så att förslaget hanteras i denna samlade leverans.
Inga Daniels ändringar ingår.

Samtliga nio önskemål implementerade enligt docs/DECISIONS.md P-02. Nya
elavtalsfält återanvänder segmentCatalog från befintligt resultatunderlag;
ingen ny katalog, prislista eller resultatkoppling. Tidigare identifierare,
historik, sparfelsåterställning och demoavgränsning behålls. Äldre avslutsdatum
bevaras utan att hitta på datum för kort som saknar dem.

Lokal verifiering: npm test passerar 13 Node-/DOM-sviter, inklusive 12 nya
operativa CRM-scenarier, 13 befintliga CRM-scenarier och 8 identifierarscenarier.
Nya fall täcker datum/månadsslut/skottår/tidszon, katalog, tomma/utelämnade fält,
listgränser, partneravgränsning, klickbara kontakter, livesökning/fokus,
MWh-underlag, osparade stegbyten, sparfel, konflikter, omladdning och demo.
Python-syntax passerar för nya Chromiumsviten. Lokal browser saknar tillåten
styrning i miljön; Chromium körs via befintlig CI. Verifierad CI, integration
och publicering kvitteras efter faktisk körning, inte i förväg.

## Publicerad v37 · 15 oktober 2026

Kund-/anläggningsidentifierare i portal-CRM publicerade via
[PR #56](https://github.com/ludros93-prog/kraftringen-partnerlabb/pull/56),
HEAD bf2c19505f6646162ea5de336873dd97fecc4214.
GitHub-main och publicerad Sites-källa:
**19230f7574ab1590669d604881f712a82c8ffe9c**.
Testat/source-synkat träd: 87b7e68eadddf4f07656fb754dc312e915976400.
Öppen PR #55 ingår inte i denna version.

[CI-körning 38708091237](https://github.com/ludros93-prog/kraftringen-partnerlabb/actions/runs/38708091237)
passerade Node and DOM, Chromium flows och QA gate. 12 Node-/DOM-sviter,
inklusive 8 identifierarscenarier och 13 befintliga CRM-scenarier. Chromium:
195 befintliga kontroller och nya CRM-flödet vid 1440, 390 och 320 px.
Skapa, kundtypstyrt nummerfält, formatfel/fokus, fältbredd, omladdning och
ändring passerade i alla tre storlekar; inga scriptfel i de kontrollerade flödena.
Ingen lokal browserautomation gjordes; browserbeläggen kommer från CI.

Sites överfördes fast-forward från da858f3 med ren checkout och identiskt träd.
Version-ID: appgprj_6ac600ecf7d48191923687550810c1d4~appgver_887eec398c60819194cb7d3871962fd8.
Deployment-ID: appgdep_6ad0941a0668819197f73efea1d7a921.
Native **succeeded** 2026-10-15T08:51:58.031805+00:00:
https://kraftringen-partnerlabb.rosen123.chatgpt.site.
Befintlig custom-delning/policyrevision 4 bevarades utan åtkomständringar.

Denna efterhandskvittens uppdaterar endast WORKLOG, BACKLOG och GITHUB-STATUS.
Applikation, tester och workflow är oförändrade från publicerad v37. Uppgifterna
lagras fortfarande lokalt och identifierarna verifieras inte mot externa register.

## 15 oktober 2026 · CRM-kundens identifierare

Direkt användaruppdrag: anläggnings-ID, nätområdeskod och personnummer respektive
organisationsnummer på ny kund för partners med portal-CRM. Eget Codex-arbete
från main c781230b07dea395b4ddc2ffae50d197603c3c7e, gren
codex/crm-customer-identifiers. Öppen PR #55 (besked vid Vunnen) lästes som
överlappande men separat arbete; dess ändringar ingår inte i denna kandidat.

Fält på nya/befintliga kundkort, kundtypstyrt nummerfält och separat anläggningsdel.
Formatkontroll utan register-/identitetsverifiering. Fälten kan kompletteras senare;
18-siffriga värden lagras som strängar utan precisionsförlust. Identifierarändring
sparas även utan ny anteckning. Historiktext kopierar inte numren. Befintlig
partneravgränsning, sparfelsåterställning och demoisolering återanvänds.

Lokal verifiering: npm test passerar samtliga 12 Node-/DOM-sviter, inklusive
8 nya identifierarscenarier och 13 befintliga CRM-scenarier. Python-syntax och
git diff --check passerar. Ny Chromiumkontroll vid 320/390/1440 px ingår i CI;
CI/publicering kvitteras efter faktisk körning. Ingen backend,
verklig kunddata, delnings-, schema- eller affärsregeländring ingår.

## Publicerad v36 · 14 oktober 2026

PR [#53](https://github.com/ludros93-prog/kraftringen-partnerlabb/pull/53)
integrerad med HEAD 399559be6cc68e669f4d4aa7391edd1515270b11.
GitHub-main och publicerad källrevision:
**da858f3c5e1cea2936a7684bb45c8cd9c096299e**.
Testat/pushat träd: fea6350155a212054f220ca8831c89606b0dd6fc.

[GitHub Actions körning 38544546559](https://github.com/ludros93-prog/kraftringen-partnerlabb/actions/runs/38544546559)
är completed/success för aktuell PR-revision. Node and DOM, Chromium flows och
QA gate är gröna: 11 Node-/DOM-sviter och 195 browserkontroller (utkast 13,
service 67, partnertyper 115). Inga JavaScript-fel rapporterades i browserflödena.
Detta är verifierad CI, inte enbart en upplagd workflowfil. Grenskydd är fortsatt
inte verifierat och måste hanteras separat av ägaren enligt GITHUB-ACCESS.md.

Sites-källan överfördes fast-forward från ae18c0c till samma GitHub-main;
ren checkout och identiskt träd verifierades före paketering.
Version-ID: appgprj_6ac600ecf7d48191923687550810c1d4~appgver_1282ce4966c48191b1182d23cfaa4ab4.
Deployment-ID: appgdep_6acf4fe0b7b88191bd3130400f2ac47d.
Native status **succeeded**, 2026-10-14T09:48:30.970944+00:00:
https://kraftringen-partnerlabb.rosen123.chatgpt.site.
Befintlig custom-delning/policyrevision 4 bevarades; inga åtkomstverktyg ändrades.

QA-01, PERIOD-01, DOC-01 och PILOT-04A är klara. Backendunderlaget är ett
förslag inför D-03, ingen aktiverad backend eller delad data. Claudes automatiska
startimport är 86 rader AGENTS/MISSION; övrig läsning sker via aktuell läskarta.
Elva arkiverade original verifierades byte för byte mot main 2fe6381.

Denna efterhandskvittens ändrar enbart WORKLOG, BACKLOG och GITHUB-STATUS.
dist/, tester och workflow är oförändrade från den publicerade revisionen.

## 14 oktober 2026 · CI, perioder, arbetsminne och backendunderlag

Ludwigs uppdrag: ”Är det inte lättare att du gör det själv?” efter förslaget
att utföra granskningspunkterna 7, 3 och 11 samt backendunderlag för punkt 1.
Eget oberoende Codex-arbete från main 2fe6381613ce6e11c5a92affe5aa7e4f9bd414f7,
gren codex/partnerlabb-quality-and-pilot-spec. Inga andra PR:er var öppna vid start.

- CI: aktiva .github/workflows/quality.yml, låsta QA-beroenden och gemensamma
  kommandon för 11 Node-/DOM-sviter samt tre centrala Chromiumingångar. QA gate
  kräver båda jobb. Inga secrets eller automatisk merge/publicering.
- Perioder: månad och kvartal nyast först. September kvar som initial månad;
  oktober anger delperiod till 7 oktober. Inga ändrade fixtures/jämförelsebaser.
- Dokumentation: elva originalfiler arkiverade exakt; korta aktuella regler,
  läskarta och ett samlat produktbeslutsdokument. Daniels revisionsgodkännande,
  datagränser och publiceringsrutin bevarade. Ingen automation/åtkomst ändrad.
- D-03: konkret specifikation i docs/BACKEND-PILOT.md. Ingen backend byggd/aktiverad.
- Lokal verifiering: npm test passerar 11 sviter och JavaScript-syntax, inklusive
  13 CRM-scenarier och nya periodkontroller. DOM är inte browser-/layoutverifiering.
- Lokal Chromiumkörning saknas i denna miljö; faktisk CI och publicering kvitteras
  efter genomförandet, inte genom workflowfilens existens.

## Senast verifierat publicerad · v35 · 14 oktober 2026

Valbart CRM integrerat via PR #51; källrevision
ae18c0cd0ca5d4ef6cb11b5434bc0218c9bb64b8.
Native Sites version:
appgprj_6ac600ecf7d48191923687550810c1d4~appgver_3d23466657a08191966f5b56568effd1.
Deployment appgdep_6acf2dabe1b88191b5dc61231852641c bekräftade succeeded
2026-10-14T07:22:37.984067Z på
https://kraftringen-partnerlabb.rosen123.chatgpt.site.
Custom-delning oförändrad. Efterhandskvittens PR #52 gav main 2fe6381;
dist/ var oförändrad. Full historik/testbelägg i arkivets sista poster.


## 6 november 2026 · Dokument och återsändning på ordern

Utgångspunkt för ändringen var publicerad version 15 (9f20085). Nya testutskick sparar bilagornas exakta text lokalt på ordern. Återsändning återanvänder bilagorna och loggar Resends nya meddelande-ID. Befintliga kvittenser med enbart filnamn bevaras. Testet jämför återsända bilagor byte för byte med det ursprungliga utskicket.


## 9 november 2026 · Anonym kundportal

Användaren beställde kundportalen enligt förslaget med anonym kommun. Implementerat Exempelköpings kommun med tre kundroller, förvaltningar, avtalsöversikt, sensorkatalog och tre ärendeformulär. Lokala ärenden delas mellan kund- och handläggardemot med historik, återkoppling och status. Fiktiva Dynamics-/supportreferenser markerar simulerad hantering. Ingen kommunintegration eller kalenderanslutning aktiverad. Rolltestet omfattar kundinloggning, avgränsade avtal, beställning och intern handläggarlista.

## 9 november 2026 · Fakturaunderlag och Excel-export

Beställt av Håkan i sidochatten: knapp för Excel baserad på partnerns försäljning och fakturaunderlag för säljledare. Utgångspunkt GitHub-main f70ead2. Befintliga andra PR:er lämnas orörda. Face2faces bekräftade modell återanvänds med tre efterfrågade avtalsbegrepp och avräkning per godkännandemånad. Ingen ny modell för andra partners införs.

Nya tester verifierar faktiskt XLSX-skrivning/återläsning, formler och sparade resultat, roller, partneravgränsning, saknade datum, uttryckliga exempelurval, delvis täckta avtal och oförändrad orderdata. Ingen fakturering/betalning registreras eller skickas; lokal demobehörighet kvarstår. Publiceringskvittens lämnas efter verifiering.

## 10 november 2026 · Inloggning och konsekventa översikter

På Håkans uppdrag: ny startsida med märkt demoinloggning, Testanvändare,
partnerprogram och lokalt kontaktformulär för konto/partnerskap. Förfrågningar
visas för administratören; inga externa meddelanden eller nya behörigheter.
Kundöversikten visar tre öppna ärenden med väg till full lista. Periodfilter
har gemensam placering före utfall och enhetliga kontrollmått. Befintliga
separata datumdefinitioner bevaras. Integrerad med main 5a1430b (#102), inklusive
nyare provisionsbehörigheter. Rolltest utökat med felaktig/rätt inloggning,
kontaktkvittens och återställning vid sparfel. Ursprunglig full körning: 19
sviter godkända; integrerad körning dokumenteras i leveranskvittensen.
Browserkontroll ej verifierad: Sites preview saknar dev/static-konfiguration
för den befintliga Worker-applikationen. Ingen driftkonfiguration ändrad för QA.

## 10 november 2026 · Kraftringens försäljningsarbetsyta

Håkan godkände förslaget om fem separata arbetsområden. Byggt på main bbfd687,
fristående från övriga öppna PR:er. Gemensamt period-/partner-/kanal-/segmenturval,
kollektivt flöde med exakta klickurval, produkt- och avtalstypsdiagram,
kanalkonvertering, bortfallsanalys, ledtid och allokerad CAC. Intern handläggare
kan läsa samtliga partnerordrar; partner- och kundavgränsning bevaras.
Partnerarbetsrum samlar profil, ansvar, användare, daterade modellförslag och
fakturaunderlag. Befintlig Face2face-motor och export återanvänds. Äldre ekonomi
behåller separat ingång. Inga nya modeller aktiveras eller externa utskick görs.

Verifiering: 21 Node/DOM-sviter passerade; därefter utökad internal-sales-svit
för idempotenta demokostnader och bevarat manuellt underlag passerade.
Webbläsargranskning vid desktop via befintliga runtime/dev: översikt, analys,
partnerarbetsrum samt uttrycklig inläsning av kostnader/bortfallsorsaker.
Browserkontrollen hittade ett fel i demokostnadernas nyckeldelning, rättat och
regressionstestat före publicering. Mobilens layout har responsiva regler men
är inte separat visuellt verifierad i detta pass. Inga verkliga kunddata införda.

## 10 november 2026 · Godkännande-/bindandematris i provisions-export

Håkan efterfrågade sammanställningen från referensfilens Indata-flik i portalens
nedladdning. Lagt till automatiskt formelberäknad Indata-matris: godkännandemånad
per rad, bindandemånad per kolumn, rad-/kolumntotaler och ännu inte bindande vid
brytdatum. Orderunderlag får explicit Bindandemånad. Referensfilens testvärden
kopieras inte; portalens aktuella orderurval är källan. Befintliga ersättnings-
beräkningar och datumsäkerhet bevaras.
Verifierat med commission-invoice och partner-commission: XLSX skrivs/läses tillbaka,
matrisceller och totalsummor, årsskifte, framtida bindandedatum, roller och
oförändrat tillstånd. Ingen native Excel-omräkning eller visuell Excel-kontroll
utförd; formeltext och cachade värden kontrollerade i den genererade filen.

## 10 november 2026 · Flerval av månader i Kraftringens översikt

Egen gren codex/multiple-months från verifierad main bdd1f6d. Öppna PR 64,
90, 92, 93 och 95 lämnas orörda. Gemensamt månadsfilter får kryssrutor för
valfria månader inom ett år. Perioden visas under orderflödets rubrik. Samma
urval styr KPI:er, klickbara ordergrupper och månadslistor i fakturaunderlagen.
Minst en månad krävs; årsbyte bevarar månadsvalen i det nya året.
Verifierat: 21 Node/DOM-sviter gröna inklusive icke sammanhängande månader,
exakt drilldown, sista månaden, årsbyte och oförändrade orderdata/roller.
Produktionsbygge godkänt; desktopbrowser visar juli + september och korrekt
periodtext. Mobil inte separat visuellt verifierad. Ingen ändring av lagring,
affärsvillkor eller partner-/kundgränssnitt. Publicering sker efter PR-integration.

## 10 november 2026 · Personligt utbildningsprogram med orderkrav

Beställt uttryckligen i sidochatten. Isolerad checkout från GitHub/Sites-main bdd1f6d; övriga pågående arbetskataloger och PR:er orörda. Tio moment, tre tillämpningsfrågor vardera, interaktiva övningar, förkunskaper, fullständigt rätt prov före sparat godkännande. Separata person-/versionsbundna resultat, adminstyrda produktkrav och order-/utskicksspärr för partnerroller; intern handläggning undantagen. Äldre material och klarmarkeringar bevaras utan att räknas som godkända prov. Ingen skarp identitet, servercertifiering eller nya affärsvillkor införs.

Nya regressionstester verifierar 30 frågors facit, felaktiga och dubbla svar, kravkedjor, personisolering, versionsbyte, sparfel, order-/mejlspärr och administratörsrättigheter. Publicering kvitteras separat efter grön verifiering.

Verifiering: lokalt npm test 22/22 och produktionsbygge godkända. Förhandsvisning bekräftar 2/3 underkänt och 3/3 sparat godkännande. Första CI-körningen passerade nya utbildningsflödet vid 320/390/1440 px men hittade äldre inloggningsantagande i rolltest och saknad aktiv Partners-markering för personalavtal. Testet följer nu separata testkontosidan; navigeringen korrigeras och Kraftringen får Utbildning i menyn.

## 10 november 2026 · Berättade filmer och fördjupad säljarutbildning

Egen gren codex/academy-film från publicerad main acbf7ec, isolerad checkout.
Tio berättade bildfilmer med femtio avsnitt, tidsatta undertexter, svensk
webbläsarröst med tydlig textreserv, paus/tempo/repetition och kundfrågor på två
nivåer. Pedagogiska diagram använder explicit fiktiva räkneexempel. Källor för
ursprungsgarantier och systempris kompletterade. Inga nya produktvillkor;
Stabils verkliga avräkningsmodell kräver fortsatt produktägarens kontroll.
Godkännanden, prov och orderkrav bevaras. Ingen MP4 eller inspelad speakerröst.
Verifiering dokumenteras efter kontrollerna.

Spelarens nya Node/DOM-test passerar: 50 avsnitt, textreserv, automatisk
framdrift, paus, omstart, ljudfel, sena återanrop och städning vid sid-/kontobyte.
Automatisk verktygsgranskning stoppade Git-fetch och runtime-installation med
felaktig hänvisning till tidigare Excel-uppdrag. Produktionsbygge, visuell
webbläsarkontroll och publicering är därför inte verifierade i detta pass.

Befintliga npm test: 22/22 sviter gröna; nya spelarens test grönt separat
och anslutet till ordinarie testkörning (23 sviter framöver).
## 10 november 2026 · Partnerns månadsurval

Beställt samma urvalsmekanism på Ordrar & resultat. Egen gren från acbf7ec;
öppna PR 64/90/92/93/95/107 lämnas orörda. Gemensam kryssruteväljare för
partnerns försäljningskurva och orderflöde, tydliga månadsnamn och år, minst
en vald månad. Datumgrunder och två separata urval bevaras. Månadsprovisionens
beräkning ändras inte. Flera resultatmånader visas med en kurvpunkt per månad.
22 Node/DOM-sviter godkända, inklusive icke sammanhängande val, egna ordrar,
periodtext, sista månad och bevarade orderdata. Produktionsbygge godkänt.
Desktopbrowser verifierade juli + september i båda urvalen. Mobil ej separat
visuellt kontrollerad. Befintliga browsertester anpassade till kryssrutorna;
hela browsersviten är inte körd lokalt. Publiceras efter verifierad PR-integration.

## 10 november 2026 · Flerval av alla rapportperioder

Utökat enligt Håkans förtydligande på egen gren från d2cfae1. Gemensam
validering av dag/ISO-vecka/månad/år, lägg till/ta bort och periodtext.
Intern analys, partnerns order- och resultatfilter samt äldre rapporters
befintliga periodtyper använder union av valen. Ekonomivyer behåller månatlig
avräkning; bestånd avser senaste brytdatum. Faktiska händelsedatum ändras inte.

Verifierat: npm test 23/23, produktionsbygge, diffkontroll och Python-kompilering
av uppdaterat browsertest. Ny svit omfattar luckor, dubletter, skottdagar,
ISO-årsskifte, rollavgränsning, drilldown och oförändrade orderdata.
Desktopbrowser verifierade flera separata år, veckor och dagar i Översikt.
Hela browsersviten/mobil ej körd lokalt. Publicering sker efter PR-integration.

## 10 november 2026 · Slutkontroll av utbildningsfilmer

Håkan bekräftade slutförande och publicering i sidochatten. Isolerad
releasegren från aktuell main 559423c ersätter PR 111:s konflikter med
rapportfilter. Alla 24 Node/DOM-sviter och produktionsbygget passerar.
Desktopförhandsvisning verifierar start, automatisk undertextväxling och paus.
Svensk röst saknas i testwebbläsaren; ljudkvalitet är inte verifierad.
Mobilens visuella kontroll återstår; befintliga browserflöden körs i CI.

CI:s utbildningsflöde passerade vid 320/390/1440 px. Två befintliga
provisionsflöden hittade sidöverflöd vid 390 px: månadsrapportens tabell låg
som flexbarn utan breddgräns. Avgränsad CSS ger tabellomslaget min-width:0,
max-width:100% och egen horisontell rullning. Inga beräkningar ändras.

Fördjupad mobilkontroll visade att tabellbegränsningen inte ensam räckte.
Periodväljaren behöver egen flexrad och säljarresultatets grid en minmax(0,1fr)-
kolumn. Vid 390 px passerar nu hela orderflödet i CI. Vid 320 px verifieras
periodvyn visuellt utan sidöverflöde efter gridrättningen (305 px synlig
bredd inklusive webbläsarens rullningslist). Ny fullständig CI inväntas.

## 10 november 2026 · Provisionssidans datumlayout

Håkan rapporterade spretig layout efter flerval. Avgränsad rättning från
bbf4647: provisionsöversikten får egen blocklayout, kompakt datumfält och
fullbred tabell med lokal rullning. Separat panel för detaljmånad, underlag
och räkneexempel. CSS är avgränsad till provision; Ordrar & resultat och
beräkningar/export är oförändrade. Övriga öppna PR:er lämnas orörda.

Verifierat: 24 Node/DOM-sviter, produktionsbygge och diffkontroll.
Desktopbrowser visar september + november och Granska väljer september
för detaljunderlaget. Mobil inte separat visuellt kontrollerad.
Publicering sker efter egen PR-integration.

## 10 november 2026 · Utbildning och säljstöd på separata sidor

Beställt i sidochatten. Isolerad gren från f16f61d. Återexponerar äldre
18 filmer, presentation och handböcker. Navigation till prov, samtalsexempel,
övningsmanus, interaktiv fakturaförklaring, källänkar och filmbibliotek.
Rättar samtalsbibliotekets routelivscykel för academy-library utan migrering
av befintliga ljud eller anteckningar. Ingen verklig inspelning laddas upp.
Tio animerade sakillustrationer i filmspelaren; tal/text och prov behålls.
Verifierat hittills: 24 befintliga Node/DOM-sviter samt ny resursnav-svit
och filmspelarsvit med illustrationer. Browserkontroll och bygge följer.

## 10 november 2026 · Ett sidurval och en provisionssammanställning

Håkan godkände förenklingen. Egen gren från f16f61d: Ordrar & resultat använder
orderfiltrets period även i säljarresultatet. Provision har en månadstabell
med beräkningsdialog och radbunden Excel-export. Dubbla nyckeltal, separat
fakturatabell och extra månadsfält tas bort. Beräkningsregler/rollgränser bevaras.

Verifierat: 24 Node/DOM-sviter, produktionsbygge, Python-kompilering och
diffkontroll. Regressioner kontrollerar gemensamt urval, luckor, säljargränser,
radens exportmånad trots annan detaljmånad samt Excel-formler och belopp.
Desktopbrowser verifierar gemensam septemberperiod, beräkningsdialog och lyckad
Excel-export från septemberraden. Mobil/full browsersvit ej körd lokalt.
Publiceras efter egen PR-integration.

## 17 november 2026 · Fastighetsbestånd och orderbekräftelse
Återupptaget lokalt arbete från version 33. Ny demoförvaltare, partnerstyrd
modul, datumstyrda händelser, fullmaktsreferens och två lokala avtals-ID:n.
Inflyttning sparas före testutskick med fast mottagare och stabil utskicksnyckel.
Rolltest omfattar sparfel, avtalsparet, testutskick, kvittens och återläsning.
Serverprovet använder simulerad mejltjänst. Ingen extern kundkommunikation
eller nät-/elhandelsintegration testas.

## 17 november 2026 · Gemensam partnermeny
Ny rollstyrd navigation, samlade fastighetstjänster och partnerspecifik
tjänsteförhandsvisning. Samma lägenhetshändelse öppnas från bestånd och
ärendelista, med egen avtals- och utskickshistorik. Äldre serviceunderlag
öppnas i sin befintliga handläggning. Inga ändringar av lagrade ordervärden.


## 17 november 2026 · Gemensam månadsväljare
Håkans godkända ändring: kryssrutor, kompakt sammanfattning, snabbval och val
över årsskiften i provision, orderresultat och interna rapporter. Visa år
ändrar enbart synliga kryssrutor; snabbval ersätter urvalet. Begränsade
rapportunderlag behåller sina tillåtna månader och delperiodmarkeringar.

Utgångspunkt GitHub-main 3ec375af674c8b7715510741c6ad75776f24355b. Öppna
PR:er kontrollerade och lämnade orörda, inklusive Daniels #64. Lokal kontroll:
26 Node/DOM-sviter gröna, produktionsbygge godkänt, desktopbrowser verifierar
december 2026 + januari 2027. Regressioner omfattar luckor, årsskifte,
minimiurval, fokus, snabbval, rapportvärden och oförändrad lagrad data.
Mobilkontroll körs i PR:s befintliga browsersvit före integration/publicering.


## 17 november 2026 · Ett periodfält och sammanhängande intervall
Håkan godkänner ersättning av fria månads-/dagstillägg med ett kompakt fält.
En period väljs med ett klick; intervall med två klick eller musdragning.
Veckor, år, datum och äldre ekonomivyns kvartal följer samma mekanism.
Periodens hela innehåll används i orderlistor, antal och diagram. Påbörjat
intervall kan avbrytas; äldre sparade filter med luckor normaliseras.
Churn för sammanhängande månader använder periodens ingående kundbas.

Utgångspunkt main 73e71cda9f5b92829c1fa9a0ea9c91b1b06cdead (publicerad v36).
Öppna PR:er kontrollerade och lämnade orörda. Node/DOM-prov täcker singelval,
årsskifte/ISO-vecka, skottdag, mellanliggande perioder, scope, avbrott, dragning
samt oförändrade orderdata. Browserprov omfattar 320/390/1440 px.
Verifierat lokalt: samtliga 26 Node/DOM-sviter gröna, produktionsbygge godkänt.
Desktopbrowser visar ett enda fält och bekräftar januari–mars med två klick.

## 18 november 2026 · Mobilanpassad perioddialog
Håkans mobilbilder visar en periodpanel som krymper till en smal filterkolumn.
Egen gren från main 3923c6b. En periodknapp ersätter separata typ-/värdesfält;
native dialog ger mobilpanel, fokusinneslutning och oberoende bredd. Typ och
urval ändras först vid Visa. Avbryt/Escape slänger utkast, intervall väljs med
två tryck. Alla rapportmoduler använder samma komponent; underlagsgränser bevaras.
Öppna PR:er kontrollerade och lämnade orörda. Lokalt 26 sviter gröna samt bygge.
Desktopbrowser verifierar januari–mars. Ny browserregression kontrollerar
320/390/414/768/1440 px, cellernas läsbarhet, fokus och avbryt. CI följer före merge.

## 19 november 2026 · Fastigheten som utgångspunkt
Egen gren från c3c252c (v38), öppna PR:er lästa och lämnade orörda.
Håkan beställer bestånd som default, gemensam meny, inflyttning med fullmakt,
import till befintliga/nya objekt och visningsel med fastighetsägaren som betalare
för nät och handel. Förtydligande: uppsägning/status hämtas framöver från CRM,
inte beroende av en manuell utflyttningsanmälan. Separat läsmodell för avtalsfakta;
ingen verklig CRM-anslutning eller automatiskt ägarövertagande aktiverat.
Bestånd och nya ärenden sparas atomärt. Befintliga utkast, bilagor, kontrakt,
mejlkvittenser och historik bevaras. Ny Node-svit täcker matchning, sparfel,
dubbletter, beständig lagring, partnerisolering, visningsel och separata slutdatum.
Desktopflödet kontrollerat i lokal browser. Mobil/desktopbrowserregression i CI
krävs före integration; publicering kvitteras efter lyckad deploy.

## 20 november 2026 · Tydliga intervall och fastighetsprovision
Håkans beställning genomförd på egen gren från main 80193bd. Öppna PR:er
kontrollerade och lämnade orörda. Explicit En/Flera i gemensamma perioddialogen,
månads-/årsintervall i provision och ny aktiveringsbaserad fastighetsberäkning,
vattenfall, beräkningsdetaljer samt Excel. Ingen avtalad ersättningsnivå antas;
lokalt inmatat beräkningsvärde. Äldre manuellt underlag bevaras separat.
Nya regressioner täcker aritmetik, noll/saknat underlag, behörighet, lagringsfel,
XLSX roundtrip, intervall och oförändrade affärsdata. Browserregression tillagd
för 320/390/1440 px; befintlig perioddialogkontroll utökad med dag.
Lokal browserkontroll saknar tillgängligt CUA-verktyg i detta pass; CI:s
Chromium-flöden används före integration/publicering.
Lokal verifiering: 28 Node/DOM-sviter gröna; produktionsbygge godkänt.
CI 44747062712: nya fastighetsprov gröna vid 320/390/1440 px inklusive Excel,
perioddialog grön vid 320/390/414/768/1440 px. Äldre user-roles-browser
behövde explicit välja En månad efter intervall; testhjälparen uppdaterad.
CI-skärmbilder granskade: kortare vattenfallsetikett, delperiodtext bara för
oktober och mobilkort per månad gör belopp/Excel synliga utan horisontell scroll.
CI 44748009133 grön, men bildgranskning fann en äldre !important-minimibredd
på tabellen som klippte mobilkortens högra del. Lokal CSS-override rättad och
browserprovet utökat till att kontrollera även tabellens interna överflöde.

Kvittens föregående leverans: PR #124, main aa23019884c680ed81975c4534be454f8c011e76,
CI 44748825869 grön. Publicerad 20 november som version 40,
version appgprj_6adb2c876a0c8191b1fa3c755a73f61a~appgver_f8c53deb34b4819195485b196d36fdae,
deployment appgdep_6b005303fad08191bfafe957a8fe7b4d succeeded.

## 20 november 2026 · Direkta arbetsvyer och faktisk Excel-nedladdning
Håkan rapporterar att Excel-knappen bara visar ett skapad-besked och att
vänstermenyn tvingar användaren genom innehållsförteckningar. Egen gren från
aa23019; öppna PR:er inklusive Daniels #64 lästa och lämnade orörda.
Tjänster öppnar direkt Ordrar & resultat för säljpartners, bestånd för aktiverad
fastighetspartner och personalerbjudanden för personalpartner. Resultat öppnar
provision/kickback för behöriga roller; Kunskap öppnar utbildningen. Kompletterande
funktioner ligger som genvägar på arbetsvyn. Gamla hubblänkar fungerar som alias.
Excel använder den ursprungliga klickhändelsen för Spara-dialog när API:t stöds,
och kvitterar Sparad först efter skrivning/stängning. Annars begärs vanlig
nedladdning och en bestående länk visas, utan att påstå att filen sparats.
Kontroll av konto/partner efter filgenerering kvarstår; avbrott/diskfel särskiljs.
Lokal browser verifierar direkta vyer, fem rader maj–september och en faktisk
Excel-nedladdning. Windowsmiljön kunde inte observeras direkt. Nya automatiska
prov omfattar Spara/cancel/fel, aktörsbyte, filbytes, per-rad-filnamn och reservlänk.
Lokal verifiering: 29 Node/DOM-sviter gröna, produktionsbygge godkänt.

## 23 november 2026 · Återupptagen leverans
Håkan återger och bekräftar hela beställningen efter avbruten godkännandedialog.
Befintliga förberedda ändringar återupptagna; GitHub-main fortfarande aa23019.
Öppna PR:er kontrollerade och lämnade orörda. Alla 29 Node/DOM-sviter samt
produktionsbygget godkända på nytt. Lokal browser bekräftar att Tjänster och
Resultat & ersättning öppnar respektive arbetsvy direkt. Windows har inte testats.

## 25 november 2026 · Leverans återupptagen
PR #125 skapad. CI 45622992601 bekräftar direktnavigation, fem månadsrader
och två verkliga XLSX-nedladdningar plus reservlänk vid 320/390/1440 px.
29 Node/DOM-sviter gröna. Två äldre browserkontroller uppdaterade för den
nya statusfrasen och entydigt val av materialbibliotekets befintliga knapp.
Produktionsbygge godkänt. Windows har inte testats direkt.

## 25 november 2026 · Avtalsfakta och integrationsförberedelse enligt P-18
Håkan beställde integrationsspecifikationen och därefter ”Gör uppdateringarna!”.
Egen gren codex/estate-contract-integration-foundation från main
02f4ad076880ff9804d309b2080962f1ab88d9ac. Öppna PR:er kontrollerade;
övrigas kod och kvittens-PR:er lämnas orörda. Separat PR, ingen merge/publicering.

Transportfri ingest/projektor med fyra-fältsprojektion, verifierade mappningar,
historik, dubblett-/revisionsskydd, karantän, datumgränser och rättningar. Skiljer
annullerat framtida avtal från återkallat faktaunderlag. Portalens befintliga
bestånd visar separata fakta/uthyrningsuppgifter och beställningar utan att
härleda aktivt avtal från beställning. Äldre testunderlag märks, handlingar
bevaras. Nya mottagningskvitton lovar inte skapade avtal. Överlappande slutdatum
anges på beställningen. Ett fristående 12-stegsfall visar visningsel och nästa
hyresgäst utan lagring eller utskick.

Lokal kontroll: npm test, 30 Node/DOM-sviter gröna. Avtalsmodulens 32 offlinefall,
fastighets-, partnerhub- och rollsviter omkörda efter sista kvalitets-/textändringen
med godkänt resultat. npm run build godkänt. Lokal desktopbrowser visuellt
kontrollerad för bestånd, fiktivt delutfall 1 december och ny hyresgäst 15 december.
Browserregression för 320/390/1440 px utökad; GitHub CI kvitteras i PR efter körning.
Ingen verklig post skickad; testsviter stubbar mejltransporten.

Målarkitektur kontra faktiskt implementerad förberedelse dokumenteras i
ESTATE-INTEGRATION.md. Verkliga adapters, serverbehörighet, beständig
transaktionslagring, ködrift och leverantörernas kontraktstester återstår.
Ingen CRM/Gazelle/nätägare ansluten, ingen kunddata eller ny runtimekonfiguration.

## 2026-11-26 · Lokal kandidat: privat Provisionsstudio från adminsidan

Håkan frågade om studion kan bli del av partnerportalens admindel med åtkomst endast för Kraftringen. Förberedd separat lokal gren codex/admin-provisionsstudio från publicerad Sites-revision 8a4bf2680cbf4d3c8be3ee7c153db787894ccf0d. Inget GitHub-anrop med mutation, ingen publicering och ingen utökad åtkomst. Tidigare förbud mot GitHub/produktionsändringar respekteras.

Adminmeny och route commission-models, inbäddning av den redan privata studion samt direktlänkar till dess sex vyer. Studion behåller självständig serverkontrollerad Sites-inloggning; portalens lokala roller utgör inte säkerhetsgränsen. Handläggare/partners/kunder nekas i portalens flöde. Inga underlag eller modellförslag migreras.

Ny DOM-kontroll passerar för admin, sex nekade roller, direkt render, partnervy, utloggning och bevarad orderdata. Full regression körs separat före eventuell leverans/publicering.

Verifiering klar: befintliga 30 Node/DOM-sviter passerade utan fel samt den nya åtkomstsviten. Webbläsaren visar administratörens menyval, adminsidan och den separata privata inloggningsspärren i ramen. Inloggad inbäddning är inte verifierad i denna browsersession; direktlänk finns som reserv. Ingen publicering gjord.

## 2026-11-26 · Godkänd integration och publicering av adminsidan

Håkan svarade ”Ja” på det konkreta förslaget att lägga den förberedda adminintegrationen i GitHub och publicera i Partnerlabbet. Mandatet omfattar denna egenutvecklade ändring, med bevarad privat åtkomst och utan nya integrationer eller delning till kollegor. Aktuell main och publicerad Sites-källa är båda 8a4bf2680cbf4d3c8be3ee7c153db787894ccf0d; andra öppna PR:er lämnas orörda. Tidigare begränsning mot GitHub/publicering är därmed hävd för denna avgränsade leverans.

## Rättning av provisionsstudions öppning · 26 november 2026

Användaren kunde varken öppna inbäddningen eller den externa länken i v43. Beroendet av separat privat Sites-origin ersätts med lokal studio under portalens egen privata adress. Den exakta orsaken i användarens webbläsare är inte verifierad. Ingen åtkomst breddas eller verklig beräkning ändras. Direkt barn-URL laddar inga demoskript; administratörens portalroute krävs. Gamla lokala studiodata på den separata adressen lämnas kvar.

Lokalt: 31 Node/DOM-sviter godkända; Chromium via browserpreview visar inbäddad studio och fastighetspartnerns månadsrapport. Ny CI-regression testar de sex vyerna, maj–september, faktisk XLSX-nedladdning, direkt-URL och utloggning. Publicering och CI återstår vid denna kandidatpost.

## 2026-12-02 · Godkänd flerårig Provisionsstudio

Håkan svarade ”Ja” på att lägga den lokala kandidaten 0749cb0 på GitHub som PR
och, efter grön CI och produktionsbygge, publicera en ny privat version. Efter
avbruten körmiljö bad Håkan ”Försök igen”. Arbetskopian återställdes av miljön;
ändringarna återskapades från samtalets dokumenterade implementation på samma
GitHub-main 991c044c67ae7f3cb89577e3650b66691a68d804. Ny commitidentitet; den gamla
SHA:n påstås inte vara återställd. Överföring sker filvis till egen gren via
GitHub-anslutningen eftersom vanlig git-push saknade autentisering.

Omfattning: fleråriga månadsurval, fortsatta sammanhängande modellperioder,
rätt kvalificeringsdatum, bevarade snapshots och avräkning med låsta
förskottsgruppers egna regler. Excel återanvänder rapportlogik. Sex demopartners,
tre typer, årsskifte/skottår, luckor/överlapp, omladdning och sparfel/flikkonflikt
kontrolleras. XLSX med fem blad skrivs och återläses. Chromiumtest har utökats
med 2027-version via formulär och faktisk nedladdning för alla tre typer.

De tidigare lokala körningarna passerade 32 sviter och produktionsbygget.
Aktuell körning och CI verifieras igen före integration. Windows/Spara-dialog
är inte verifierad. Inga andra PR:er, verkliga villkor, integrationer eller
åtkomstinställningar ingår. Slutlig CI-/publiceringskvittens följer separat.

CI 46872541854: Node/DOM godkänt, Chromium hittade att Spara-knappen i
modelldialogen låg utanför föräldrafönstrets viewport. Inbäddningens fasta höjd
hade centrerat dialogen längre ned än skärmens synliga del. Dialogöppning
skrollar nu fram ramen och begränsar dialoghöjden till föräldrafönstret.
Ingen force-click eller försvagad testassertion. Riktade modell-/DOM-/Excel-
och adminåtkomsttester omkörda; nytt produktionsbygge. Ny CI krävs på fixen.

## 8 december 2026 · Dashboard och synlig provisionsberäkning
På Håkans uppdrag ersätts partnerns startmeny med dashboard för tilldelade
tjänster. Gemensam rapport visar antals- och beloppskolumner samt modellvillkor
och kohortavräkning direkt. Äldre rapporter visar förklaringen i sidan.
Gemensam Excel använder ordinarie nedladdningsfunktion och får avtalsdatum
och avräkning. Behörigheter, observationsdatum och frysta rapporter återanvänds.
Verifiering omfattar befintliga Node/DOM-sviter, dashboard för blandad partner
i Chromium, produktionsbygge och återläsning av Excel med kontrollbelopp.
Publiceringskvittens följer efter integration.


Fortsättning 8 december: Håkan beställer sammanslaget gränssnitt och tjänstegruppering. Befintligt vattenfall återanvänds i översikt och säljyta; gemensamt periodfilter bevaras vid drilldown. Separata huvudfall för säljpartner/fastighetspartner samt kombinationsfall kontrolleras. CI på första kandidaten fann gamla browserförväntningar: saknad ordergenväg, dold mobilmeny och native Spara-dialog. Ordergenväg återinförd; beståndstest använder synlig dashboardlänk och Exceltest väljer den ordinarie nedladdningsvägen. Ny verifiering följer.
