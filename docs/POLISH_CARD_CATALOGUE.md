# Polska wersja: katalog kart do kodowania

**Stan — referencja 2.48, 1 stycznia 2027. Wszystkie partie przejrzane; brak otwartych pytań; wszystkie karty wdrożone (etapy 0–8 planu implementacji); teksty kart mają też wersję polską (referencja 23.23); obecną linię kart stanowisk, Składek i Programu gospodarczego można potwierdzić (referencja 23.24); doradcy występują w grze jako Centralny Komitet Wykonawczy (referencja 23.25); opisy wyborów podają skutki słowami, a liczby na życzenie (referencja 23.26); dziewięć uwag z gry zmienia m.in. pieniądze partii, organizacje, B2, reformę konstytucyjną, stosunek do rządu i program (referencja 23.29); trzynaście kolejnych uwag zmienia program, wspólną listę, karty przypięte, kontrolę wojska, strajki i opis wyborów prezydenta (referencja 23.30); od 0.58 TUR można założyć od startu, a wspólną listę partnerzy przyjmują od relacji 75 (referencja 23.31); od 0.59 B5 ma opcję rozbicia nabożeństw przez Milicję, a karta związków jest opisana słowami (referencja 23.32); od 0.60 trzy talie mają po dwa miejsca ręki, a kartę odrzuca się na niej samej (referencja 23.33); od 0.61 tworzenie gabinetu ma cztery kroki z jawną oceną partnerów i resortami za punkty wpływu (referencja 23.34); 0.62 nie zmienia kart: trasa miesiąca jest odporna na błąd wyświetlania (referencja 23.35); od 0.64 karta 7.6 ma dwie postaci: „Poparcie dla rządu” przy tolerowaniu i „Sprawy koalicji” w rządzie (referencja 23.37); od 0.66 karta 8.3 to dwie karty Skarbu, a każda karta ministerstwa ma znaczek resortu (referencja 23.39); od 0.67 po wyborach 1922 r. gabinet z PPS potrzebuje 185 posłów własnych klubów, a rząd bez Piasta na głosach mniejszości napotyka głosy przeciw (referencja 23.40); od 0.68 karta 5.3 nie ma kolportażu prasy, który zostaje w karcie 5.1 (referencja 23.41); 0.70 nie zmienia kart: z kodu usunięto nieużywane funkcje kolportażu (referencja 23.43); od 0.71 karta 7.1 jest kreatorem z planszą wstępną, wariantem z rolą PPS, premierem swojego okresu, resortami i podsumowaniem z rozwijanymi ocenami (referencja 23.44); od 0.72 wydarzenie 9.1 ma jedną odpowiedź, a PPS wybiera w karcie 7.1 (referencja 23.45); od 0.74 karty 7.3, 7.4 i 7.6 oraz przygotowane reformy są kartami pilnymi talii zamiast kart przypiętych (referencja 23.47); od 0.75 strona „Nowy skład CKW” pokazuje przy każdym kandydacie portret, pogrubioną frakcję, biogram i jego akcje (referencja 23.48); od 0.76 użyta karta partii odpoczywa 3 M (karty linii partyjnej razem 6 M, Agenda partii wcale), skład CKW wymaga trzech osób, a gabinet fachowców wbrew kandydatowi Naczelnika kosztuje relację z Piłsudskim −5 i 1 R (referencja 23.49); od 0.77 karta mediów to dwie karty — „Kampania” (pięć kampanii w sprawach) i „Prasa” — zwykłe karty rządu odpoczywają 3 M, a karta ostrzeżenia partnera tłumaczy sprawę (referencja 23.50); od 0.78 karta Organizacje składa jedną inwestycję, obecny skład CKW można zatwierdzić bez kosztu, praca organizacyjna to dwie opcje Agendy, a kursy TUR mają własną kartę (referencja 23.51); od 0.79 odrzucanie nie ma limitu, Kampania jest darmowa, kandydaci na premiera są opisani w linijkach, Ziemięcki ma nadzwyczajną zbiórkę, a karta jedności tłumaczy sprawę (referencja 23.52); warianty rządu, Kampania i teksty scen mówią prostymi słowami, bez uwag warsztatowych (referencja 23.53); karty D1/D2 i kontroli sejmowej nad wojskiem zastąpiła karta „Inicjatywa ustawodawcza” (referencja 23.54); kartę „Reforma konstytucyjna” zastąpiła lista wniosków PPS w wydarzeniu debaty konstytucyjnej i karta głosowania (referencja 23.55).** Katalog zbiera w jednym miejscu to, co [referencja techniczna](POLISH_TECHNICAL_REFERENCE.md) mówi o każdej karcie i wydarzeniu pierwszego rozdziału. Jest ściągą do kodowania: jedna tabela na kartę. Katalog powstał w całości w wersji 0.32. Wszystkie sześć partii użytkownik przejrzał w 0.33–0.38. Rozstrzygnięte pytania pogrupowano w rozdziale 10.

## 1. Jak czytać katalog

- **Katalog nie tworzy reguł.** Każda liczba pochodzi z sekcji referencji wskazanej w wierszu „Źródła i testy”. Gdy katalog i referencja się różnią, obowiązuje referencja. Skrypt [`analysis/card-catalogue/check.cjs`](../analysis/card-catalogue/check.cjs) wykrywa rozbieżności kosztów i odnowień oraz brakujące karty.
- **Kolejność wdrażania:** etap, w którym powstaje każda karta, podaje [plan implementacji](POLISH_IMPLEMENTATION_PLAN.md), dodatek A.
- **Oznaczenia** są takie jak w rozdziale 1 referencji: K — kod, Z — zatwierdzone, P — propozycja do testów, H — historia ze źródła, B — potrzebne badanie (`TBD — historical research required`). „Z / P” oznacza: opcja zatwierdzona, liczby do testów.
- **Jednostki:**
  - T — czas: 1 T to jedyna główna akcja miesiąca, 0 T to krok tej samej sprawy albo obowiązkowa odpowiedź;
  - R — środki PPS;
  - B — punkt budżetu państwa, czyli obciążenie, nie wydatek z kasy;
  - M — miesiąc;
  - „cd” — odnowienie liczone od zatwierdzenia, nie od obejrzenia.
- **Obecny kod** opisuje pliki, które dziś są w `source/` (K). Nazwa niemieckiej sceny oznacza tylko, że dotyczy tego samego tematu. Przy przejęciu domeny jej stare skutki trzeba wyłączyć według 20.2.
- **Nagłówek karty z talii** ma pola: Talia i pula, Dostęp, Koszt, Limit wyboru, Odnowienie, Wyjątek, Zapisuje, Odczytują, Co zostaje po karcie, Obecny kod, Źródła i testy. Odpowiadają one polom `ActionDefinition` z 17.1.
- **Nagłówek wydarzenia** ma pola: Rodzaj, Wyzwalacz, Okno, Kolejka, Powtarzalność, Koszt odpowiedzi, Bez odpowiedzi, Zapisuje, Odczytują, Co zostaje po karcie, Obecny kod, Źródła i testy. Odpowiadają one `EventDefinition` z 17.3 i kolejce z 4.5.
- **Tabela opcji** ma kolumny: Opcja (ID), Zablokowana, gdy, Skutek od razu, Skutek później, Status.
- **Otwarte pytania** to luki i sprzeczności znalezione przy wypełnianiu. Nie są rozstrzygnięte; do czasu decyzji obowiązuje tekst referencji.

## 2. Wspólne zasady wszystkich kart

Z 4.3, 4.4 i 17.1 referencji; dotyczą każdej karty poniżej i nie są powtarzane w tabelach.

**Z — 1.90 (uwagi użytkownika i decyzje 1A, 3A i 7B z 13 XII 2026):** opcja, której nie można wybrać, zachowuje swój opis, a pod nim w osobnym wierszu, kapitalikami, stoi powód (`out/html/game.js`, `describeUnavailable`). Karta „Organizacje PPS” waży w losowaniu dwa razy więcej niż inne (`PolishRules.CARD_DRAW_WEIGHTS`); pozostałe karty losuje się jak dotąd, każdą z tym samym prawdopodobieństwem. Zakładka „Państwo” pokazuje po rządzie listę klubów Sejmu z liczbą posłów (`status.sejm_clubs`), kluby rozłamowców pod nazwą ich partii; tabela sondaży nie bierze już stylu etykiet górnego paska.

- **Ręka:** łącznie trzy miejsca, nie trzy na talię. Gracz wybiera talię, a silnik losuje jedną z N legalnych kart z prawdopodobieństwem 1/N. Przy N=0 dobieranie jest niedostępne z podanym powodem.
- **Legalność karty:** aktywny polski manifest, dostępna data, brak wyczerpania wizyt, spełnione `view-if`, brak tej samej instancji w ręce i upłynięte odnowienie. `choose-if` sprawdza konkretną opcję jeszcze raz w chwili użycia.
- **Koszt dopiero po zatwierdzeniu:** oglądanie i anulowanie są bezpłatne. Transakcja `ActionTxn` przechodzi `preview → committed → settled`. Po zatwierdzeniu „powrót” jest tylko nawigacją.
- **Odrzucanie:** jedno dobrowolne odrzucenie karty na miesiąc jest darmowe. Karta, która przestała być ważna, znika bez skutku i bez zwrotu.
- **Odnowienie** zapisujemy jako datę: `available_at = t + cd`. Nie zmniejszamy go przy każdym wejściu do `post_event`.
- **Poza ręką:** od 0.93 (decyzja 4A) nie ma karty „Przygotowane reformy”: wybór reformy na karcie resortu od razu ją uruchamia (referencja 12.2). Wcześniej: projekty i obowiązkowe odpowiedzi są w agendzie; od 0.74 jest nią karta pilna „Przygotowane reformy”, a odpowiedzi na pakiet budżetowy i na sprawy partnerów są kartami pilnymi swoich talii (referencja 4.4). Ich wykonanie kosztuje akcję, chyba że są odpowiedzią w trwającym wydarzeniu (0 T). Kroki projektu to `project.prepare` i `project.launch` (12.2): mała reforma 1 T wdrożenia, duża 1 T przygotowania i 1 T wdrożenia. Głosowania ustaw rozlicza wewnętrzne `parliament.bill` (7.2), bez osobnego menu.
- **Doradca** może zastąpić koszt czasu jednego wskazanego kroku (0 T i wspólne odnowienie doradców). Nie płaci R ani B i nie zastępuje prawa ani wykonawcy.
- **Nazwa doradców w grze (Z — 0.52):** gracz widzi ich jako Centralny Komitet Wykonawczy PPS (CKW; ang. Central Executive Committee), a jedną osobę jako członka CKW. Katalog zachowuje termin techniczny „doradca”.
- **Opisy w grze (Z — 0.53):** gra nazywa skutki opcji słowami, a liczby z tabel katalogu pokazuje w nawiasach tylko wtedy, gdy gracz włączy w Opcjach „Liczby w opisach wyborów”. Koszty są pisane słowami: akcja miesiąca, jednostki środków partii, jednostki budżetu.
- **Niedostępne opcje (Z — 1.69, decyzja użytkownika 8A z 9 XII 2026):** na każdej stronie opcje niedostępne są zwinięte pod jednym wierszem „Pokaż niedostępne opcje (N)” w miejscu pierwszej z nich; kliknięcie rozwija je z powodami, a drugie znów zwija (`foldUnavailable` w `out/html/game.js`, style w `out/html/game.css`).
- **Niedostępne opcje (Z — 1.92, uwaga użytkownika 11 i decyzja 11A z 13 XII 2026):** zwijanie z 1.69 zniknęło. Opcje, których nie można teraz wybrać, stoją wyszarzone na swoich miejscach, z opisem i powodem w osobnym wierszu; opcje, które już nie wrócą (np. wykorzystana groźba strajku), znikają z karty.
- **„Nie teraz” (Z — 1.92, decyzja użytkownika 13A z 13 XII 2026):** opcja zniknęła z 24 kart, które ją miały (m.in. „Budżet w kryzysie”, „Konkordat”, list pasterski, karty następstw `polish_followup_*`, od 2.45 wydarzenia). Nieotwarta karta pilna nadal leży w ręce, a bez odpowiedzi toczy się jak dotąd.
- **Podakcje z 17.2** nie są osobnymi kartami do losowania. Mają jedno ID, jeden koszt i jedno odnowienie niezależnie od drogi wejścia.
- **Pula, agenda, wydarzenie:** „pula” to zwykły dobór, „agenda” daje gwarantowany dostęp po otwarciu sprawy, „wydarzenie” pojawia się po wyzwalaczu.
- **Stanowiska (Z — 0.51, zastępuje Z — 0.32):** obecną linię można potwierdzić. Kosztuje to akcję miesiąca (1 T) i zwykłe odnowienie karty, ale nic więcej nie zmienia: bez premii, reakcji frakcji i wpisu w historii linii. Tak samo działają „Utrzymać” w Składkach i ten sam zestaw w Programie gospodarczym. Wyjście z karty bez działania nazywa się „Odłóż na rękę” (ang. „Return to hand”, dawniej „Close card”) i nic nie kosztuje. Karty Organizacje, Jedność, Stosunek do rządu, Kontrola wojska i karty rządowe od 0.34–0.37 nie mają płatnych opcji bez skutku.
- **Praca organizacyjna:** zawsze dostępne działanie `party.organize_without_funds` (5.7 katalogu) chroni przed utknięciem bez pieniędzy.
- **Wdrożenie (K, etap 1, 0.42):** dobieranie i odnowienia doradców działają już według tych zasad. Odziedziczone karty pobierają koszt przy otwarciu, ale zamknięcie z pierwszej strony cofa go w całości; darmowe odrzucenie daje karta „Discard a card”. Nowe karty z tego katalogu dostaną pełną transakcję.
- **Wdrożenie (K, etap 2, 0.43):** wybór marszałka (7.8), wybór prezydenta (7.9), wybory 1922 (9.3) i następne wybory (9.16) działają w kodzie. Karta 7.7 przeszła do etapu 3, bo zgoda partnerów wymaga oceny oferty i umów z tego etapu.
- **Wdrożenie (K, etap 3, 0.44):** rozmowy z partiami (6.1), tworzenie gabinetu (7.1), stosunek do rządu (7.6) i porozumienie wyborcze (7.7) działają w kodzie; trzy ostatnie leżą w nowej talii „Parliament”. Nowe karty zapisują jedną transakcję dopiero przy zatwierdzeniu. Karta 9.1 przeszła do etapu 7, bo wymaga relacji z Piłsudskim.
- **Wdrożenie (K, etap 4, 0.45):** ustawa D (7.2), karta Budżet (7.3), reforma konstytucyjna (7.4), trzynaście kart rządowych (8.1–8.11, 8.13, 8.16) i trzy wydarzenia gospodarcze (9.11–9.13) działają w kodzie. Karty rządowe trafiają do talii tylko przy resorcie PPS. Opcje zależne od systemów etapów 5–7 są widoczne i zablokowane z powodem. Stała karta „Agenda” uruchamia przygotowane duże programy i składa wnioski konstytucyjne. Odziedziczone niemieckie karty gospodarcze zostają w repozytorium, zablokowane warunkiem `not polish_economy_system`.
- **Wdrożenie (K, etap 5, 0.46):** osiem kart stanowisk (4.1–4.8), karty i pozycje partii (5.1–5.9), program gospodarczy, Jedność z czystką, zmiana doradców, akcje doradców i agenda współpracy z KPP (6.2–6.7) oraz karta E3 (9.10) działają w kodzie. Talia partyjna ma 16 kart manifestu, a zbiórka, aparat, praca organizacyjna, kursy TUR, spółdzielnie i kroki z KPP leżą w stałej karcie „Party Agenda”. Opcje zależne od etapów 6–7 są widoczne i zablokowane z powodem. Odziedziczone karty partyjne zostają w repozytorium, zablokowane warunkiem `not polish_party_rules`, a trzy dawne sceny kryzysu frakcji nie trafiają do kolejki.

## 3. Spis kart

Liczba w ostatniej kolumnie to otwarte pytania przy karcie. Razem: 69 pozycji i 0 pytań.

| Nr | Karta | ID | Pytania |
|---|---|---|---:|
| 4.1 | [Kierunek polityczny](#41-kierunek-polityczny--partydirection) | `party.direction` | 0 |
| 4.2 | [Główny przeciwnik](#42-główny-przeciwnik--partymain_opponent) | `party.main_opponent` | 0 |
| 4.3 | [Wpływ Piłsudskiego](#43-wpływ-piłsudskiego--partypils_influence) | `party.pils_influence` | 0 |
| 4.4 | [Jakiej władzy chcemy](#44-jakiej-władzy-chcemy--partyform_of_power) | `party.form_of_power` | 0 |
| 4.5 | [Charakter partii](#45-charakter-partii--partyelectoral_base) | `party.electoral_base` | 0 |
| 4.6 | [Mniejszości słowiańskie: autonomia](#46-mniejszości-słowiańskie-autonomia--partyslavic_autonomy) | `party.slavic_autonomy` | 0 |
| 4.7 | [Współpraca z organizacjami żydowskimi](#47-współpraca-z-organizacjami-żydowskimi--partyjewish_cooperation) | `party.jewish_cooperation` | 0 |
| 4.8 | [PPS wobec modelu sowieckiego](#48-pps-wobec-modelu-sowieckiego--partyussr_position) | `party.ussr_position` | 0 |
| 5.1 | [Organizacje PPS](#51-organizacje-pps--partyorganizations) | `party.organizations` | 0 |
| 5.2 | [Milicja PPS](#52-milicja-pps--partymilitia) | `party.militia` | 0 |
| 5.3 | [Media i kampania](#53-media-i-kampania--partymedia) | `party.media` | 0 |
| 5.4 | [Składki](#54-składki--partydues) | `party.dues` | 0 |
| 5.5 | [Zbiórka nadzwyczajna](#55-zbiórka-nadzwyczajna--partyfundraise) | `party.fundraise` | 0 |
| 5.6 | [Rozbudowa aparatu](#56-rozbudowa-aparatu--partyapparatus) | `party.apparatus` | 0 |
| 5.7 | [Praca organizacyjna](#57-praca-organizacyjna--partyorganize_without_funds) | `party.organize_without_funds` | 0 |
| 5.8 | [Kurs TUR](#58-kurs-tur--partytur_course) | `party.tur_course` | 0 |
| 5.9 | [Uruchomienie spółdzielni](#59-uruchomienie-spółdzielni--partycooperative) | `party.cooperative` | 0 |
| 5.10 | [Kroki sprawy związkowej](#510-kroki-sprawy-związkowej--unionprepare-unionalign-unionmediate-unionstrike) | `union.prepare`, `union.align`, `union.mediate`, `union.strike` | 0 |
| 6.1 | [Stosunki z partiami](#61-stosunki-z-partiami--partyoutreach) | `party.outreach` | 0 |
| 6.2 | [Program gospodarczy](#62-program-gospodarczy--partyeconomic_program) | `party.economic_program` | 0 |
| 6.3 | [Jedność i kierownictwo](#63-jedność-i-kierownictwo--partyunity) | `party.unity` | 0 |
| 6.4 | [Usunięcie części frakcji](#64-usunięcie-części-frakcji--partyfaction_expulsion) | `party.faction_expulsion` | 0 |
| 6.5 | [Zmiana doradców](#65-zmiana-doradców--partyadvisors) | `party.advisors` | 0 |
| 6.6 | [Akcje doradców](#66-akcje-doradców--advisor) | `advisor.*` | 0 |
| 6.7 | [Współpraca z KPP: agenda](#67-współpraca-z-kpp-agenda--kpptrial-kpprules-kppagreement) | `kpp.trial`, `kpp.rules`, `kpp.agreement` | 0 |
| 6.8 | [Ocena sił bezpieczeństwa](#68-ocena-sił-bezpieczeństwa--securityassess) | `security.assess` | 0 |
| 7.1 | [Tworzenie gabinetu i udział PPS](#71-tworzenie-gabinetu-i-udział-pps--parliamentcabinet_formation) | `parliament.cabinet_formation` | 0 |
| 7.2 | [Zabezpieczenie bezrobotnych, D1 i D2](#72-zabezpieczenie-bezrobotnych-d1-i-d2--parliamentlegislative_program) | `parliament.legislative_program` | 0 |
| 7.3 | [Budżet i koszty kryzysu](#73-budżet-i-koszty-kryzysu--parliamentfinance_amendment) | `parliament.finance_amendment` | 0 |
| 7.4 | [Reforma konstytucyjna](#74-reforma-konstytucyjna--parliamentconstitution_project) | `parliament.constitution_project` | 0 |
| 7.5 | [Parlamentarna kontrola wojska](#75-parlamentarna-kontrola-wojska--parliamentarmy_oversight) | `parliament.army_oversight` | 0 |
| 7.6 | [Stosunek do rządu](#76-stosunek-do-rządu--parliamentgovernment_support) | `parliament.government_support` | 0 |
| 7.7 | [Porozumienie wyborcze](#77-porozumienie-wyborcze--parliamentlist_agreement) | `parliament.list_agreement` | 0 |
| 7.8 | [Wybór marszałka](#78-wybór-marszałka--parliamentspeaker_election) | `parliament.speaker_election` | 0 |
| 7.9 | [Wybór prezydenta](#79-wybór-prezydenta--presidencyelection) | `presidency.election` | 0 |
| 7.10 | [Ugoda i reakcja na represje](#710-ugoda-i-reakcja-na-represje--parliamentstrike_response) | `parliament.strike_response` | 0 |
| 8.1 | [Prawa pracownicze](#81-prawa-pracownicze--governmentlabor_rights) | `government.labor_rights` | 0 |
| 8.2 | [Świadczenia i pomoc bezrobotnym](#82-świadczenia-i-pomoc-bezrobotnym--governmentsocial_welfare) | `government.social_welfare` | 0 |
| 8.3 | [Polityka finansowa](#83-polityka-finansowa--governmentfinance_package) | `government.finance_package` | 0 |
| 8.4 | [Stabilizacja waluty](#84-stabilizacja-waluty--governmentcurrency_stabilisation) | `government.currency_stabilisation` | 0 |
| 8.5 | [Kapitał na inwestycje](#85-kapitał-na-inwestycje--governmentinvestment_fund) | `government.investment_fund` | 0 |
| 8.6 | [Polityka wobec przemysłu](#86-polityka-wobec-przemysłu--governmentindustrial_policy) | `government.industrial_policy` | 0 |
| 8.7 | [Roboty publiczne](#87-roboty-publiczne--governmentpublic_works) | `government.public_works` | 0 |
| 8.8 | [Wykonanie reformy rolnej](#88-wykonanie-reformy-rolnej--governmentland_program) | `government.land_program` | 0 |
| 8.9 | [Modernizacja rolnictwa](#89-modernizacja-rolnictwa--governmentagriculture_development) | `government.agriculture_development` | 0 |
| 8.10 | [Polityka oświatowa](#810-polityka-oświatowa--governmenteducation_program) | `government.education_program` | 0 |
| 8.11 | [Prawa językowe i szkoły mniejszości](#811-prawa-językowe-i-szkoły-mniejszości--governmentminority_school_rights) | `government.minority_school_rights` | 0 |
| 8.12 | [Policja i bezpieczeństwo wewnętrzne](#812-policja-i-bezpieczeństwo-wewnętrzne--governmentinternal_security) | `government.internal_security` | 0 |
| 8.13 | [Wymiar sprawiedliwości](#813-wymiar-sprawiedliwości--governmentjustice_policy) | `government.justice_policy` | 0 |
| 8.14 | [Polityka wojskowa](#814-polityka-wojskowa--governmentmilitary_policy) | `government.military_policy` | 0 |
| 8.15 | [Porozumienie z Piłsudskim](#815-porozumienie-z-piłsudskim--governmentpils_agreement) | `government.pils_agreement` | 0 |
| 8.16 | [Wawel albo Zamek Królewski](#816-wawel-albo-zamek-królewski--governmentheritage_restoration) | `government.heritage_restoration` | 0 |
| 9.1 | [Kryzys gabinetowy 1922](#91-kryzys-gabinetowy-1922--openingcabinet_1922) | `opening.cabinet_1922` | 0 |
| 9.2 | [Krytyka parlamentu przez Piłsudskiego](#92-krytyka-parlamentu-przez-piłsudskiego--politicspils_parliament_criticism) | `politics.pils_parliament_criticism` | 0 |
| 9.3 | [Wybory do Sejmu 1922](#93-wybory-do-sejmu-1922--electionsejm_1922) | `election.sejm_1922` | 0 |
| 9.4 | [Zagrożenie prezydenta](#94-zagrożenie-prezydenta--presidencysecurity_crisis) | `presidency.security_crisis` | 0 |
| 9.5 | [Mobilizacja po zabójstwie prezydenta](#95-mobilizacja-po-zabójstwie-prezydenta--presidencyassassination_response) | `presidency.assassination_response` | 0 |
| 9.6 | [Kult Niewiadomskiego](#96-kult-niewiadomskiego--societyniewiadomski_cult) | `society.niewiadomski_cult` | 0 |
| 9.7 | [Współpraca z komunistami podczas strajku](#97-współpraca-z-komunistami-podczas-strajku--societystrike_communist_cooperation) | `society.strike_communist_cooperation` | 0 |
| 9.8 | [Strajki 1923 i Kraków](#98-strajki-1923-i-kraków--societystrike_1923) | `society.strike_1923` | 0 |
| 9.9 | [Uczestnicy odrzucają ugodę (E6)](#99-uczestnicy-odrzucają-ugodę-e6--societystrike_settlement_rejection) | `society.strike_settlement_rejection` | 0 |
| 9.10 | [Część frakcji grozi odejściem (E3)](#910-część-frakcji-grozi-odejściem-e3--partyfaction_split) | `party.faction_split` | 0 |
| 9.11 | [Stabilizacja](#911-stabilizacja--economystabilization) | `economy.stabilization` | 0 |
| 9.12 | [Kryzys kredytowy](#912-kryzys-kredytowy--economycredit_crisis) | `economy.credit_crisis` | 0 |
| 9.13 | [Oszczędności i przegląd osłon](#913-oszczędności-i-przegląd-osłon--cabinetausterity_1926) | `cabinet.austerity_1926` | 0 |
| 9.14 | [Powrót Chjeno-Piasta](#914-powrót-chjeno-piasta--cabinetchjeno_return_1926) | `cabinet.chjeno_return_1926` | 0 |
| 9.15 | [Zamach: sekwencja F](#915-zamach-sekwencja-f--coupattempt) | `coup.attempt` | 0 |
| 9.16 | [Następne wybory](#916-następne-wybory--electionsuccessor) | `election.successor` | 0 |
| 9.17 | [Sceny informacyjne G](#917-sceny-informacyjne-g--bez-id) | — | 0 |

## 4. Partia 1 — stanowiska partii

Osiem kart, którymi PPS ogłasza trwałą linię (10.5–10.10). Mają wspólny kontrakt: 1 T, 0 R, jeden wybór i zapis jednego pola w `S.actors.pps.strategy`. Karta sowiecka ma odnowienie 12 M, pozostałe 6 M.

**Reakcje frakcji — profil testowy `faction_stance_profile_v1` (Z — 0.32).** Zmiana na linię, którą profil frakcji odrzuca, daje tej frakcji +3 sprzeciwu, raz na decyzję. Przy zmianie kilku elementów naraz jest to najwyżej +8 (10.5). Profil jest zbudowany wyłącznie z tego, co dokumentacja już mówi:
- Piłsudczycy odrzucają `pils_influence=oppose_military_interference`;
- Centrum odrzuca `pils_influence=support`;
- karty „Jakiej władzy chcemy” i „PPS wobec modelu sowieckiego” mają tylko swoje reakcje szczególne z 10.8 i 10.10;
- pozostałe pięć kart nie ma odrzucanych wariantów. Historyczne stanowiska frakcji: badania 8f (`PL-PPS-CURRENTS-1922-1926`) dają mocne oparcie regule piłsudczyków i częściowe regule Centrum; stanowiska Lewicy przed 1926 r.: `TBD — historical research required`.

**Status partii:** przejrzana przez użytkownika 26 IX 2026; wszystkie pytania rozstrzygnięte w 0.33 (referencja 23.6).

### 4.1. Kierunek polityczny — `party.direction`

**Z — 1.90 (uwaga użytkownika i decyzja 5A z 13 XII 2026):** „Niezależna polityka klasowa” nazywa się „Bez koalicji z partiami burżuazyjnymi”, a „Obrona zdobyczy robotniczych” — „Razem ze związkami zawodowymi”. Każda z czterech linii mówi zdaniem „PPS ogłasza, że…”, co partia deklaruje, i potem, co to daje: które kampanie są silniejsze i które charakterystyki rosną co miesiąc.

**Z — 1.71 (decyzje użytkownika 2 i 3A z 10 XII 2026), wszystkie karty linii 4.1–4.8:** pod obecną linią nie ma już zdania „Zmiana linii nie zabiera miesiąca; następną można ogłosić za pół roku.”. Wynik każdej opcji zaczyna się jednym zdaniem o tym, co PPS ogłasza („PPS ogłasza, że jest partią robotników i chłopów.”) albo potwierdza („PPS potwierdza, że…”), a dopiero potem idą reakcje; bez reakcji nie ma dopisku „Bez natychmiastowej reakcji”, a potwierdzenie nie ma już „nic więcej się nie zmienia”. Koszty, oczekiwanie i skutki bez zmian.

**Z — 1.07 (charakterystyka partii):** kampanie zgodne z kierunkiem +25% (było +10%); kierunek, jak inne karty linii, przyspiesza zgodne cechy partii. Nowa karta pilna „Kongres PPS” (`polish_party_congress`) przyjmuje cechy uchwałą. Referencja 10.5.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922, bez dodatkowych warunków | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M dla tej karty | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.direction`; na starcie `parliamentary_socialism` | P |
| Odczytują | `strategyFactor` kampanii (5.3, 10.6); nastawienie organizacji przez kampanie zgodne z linią (10.3: kampania danej linii +8). Oferty partnerzy oceniają po treści, nie po deklaracji (10.5) | Z / P |
| Co zostaje po karcie | Nic w agendzie; po odnowieniu karta wraca do puli | P |
| Obecny kod | `source/scenes/party_affairs/polish_party_direction.scene.dry` (etap 5, 0.46): cztery kierunki, obecny można potwierdzić bez skutków (0.51), 1 T i odnowienie 6 M; reakcje frakcji z profilu `faction_stance_profile_v1` zapisują przyczynę, którą może cofnąć E3. Reguły w `source/rules/polish_party.js`. Odziedziczona `source/scenes/party_affairs/ideology.scene.dry` („Questions of Ideology”) ma warunek `not polish_party_rules` | K |
| Źródła i testy | 10.5, 10.6, 17.2; test „Demokracja zależna od sytuacji” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Socjalizm parlamentarny (`parliamentary_socialism`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii, bez premii | Kampania o temacie parlamentarnym: `strategyFactor` 1,10, gdy istnieje adresat i żądanie | Z / P |
| Samodzielna polityka klasowa (`class_independence`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii | Kampania klasowa 1,10. Sojusze są dozwolone, ale wspólna lista sprzeczna z publiczną obietnicą wymaga renegocjacji | Z / P |
| Obrona zdobyczy robotniczych (`workers_gains`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii | Kampania obrony zdobyczy 1,10, a 1,15, gdy w agendzie jest ograniczenie tej zdobyczy | Z / P |
| Szeroki ruch demokratyczny (`democratic_movement`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii | Kampania demokratyczna 1,00 bez zagrożenia i 1,15 przy `democraticThreat`, czyli presji ≥40 albo aktywnej sprawie przemocy antykonstytucyjnej | Z / P |
| Reakcja frakcji na zmianę | — | Brak w profilu `faction_stance_profile_v1` | — | P; historycznie B |

**Otwarte pytania:** brak.

### 4.2. Główny przeciwnik — `party.main_opponent`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922, bez dodatkowych warunków | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja; nie ma opcji „obecny gabinet” | Z |
| Odnowienie | cd 6 M dla tej karty | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.main_opponent`; na starcie `nationalist_right` | P |
| Odczytują | Cel kampanii polemicznej (5.3, 10.6); relacja zaatakowanego adresata. Bez adresata linię można przyjąć, ale kampania polemiczna jest zablokowana z powodem „brak adresata” | Z / P |
| Co zostaje po karcie | Nic w agendzie; sam wybór nie obala gabinetu ani nie zrywa umowy | P |
| Obecny kod | `source/scenes/party_affairs/polish_party_main_opponent.scene.dry` (etap 5, 0.46): cztery stanowiska, obecne można potwierdzić bez skutków (0.51); adresaci polemiki w karcie Media (5.3 katalogu); przy linii „przemoc antykonstytucyjna” adresatem jest od etapu 7 (0.48) partia, której potwierdzone śledztwo MSW przypisało otwartą sprawę przemocy (nigdy sama PPS). Odziedziczona `source/scenes/party_affairs/enemies.scene.dry` ma warunek `not polish_party_rules` | K |
| Źródła i testy | 10.5, 10.6, 5.3, 9.5, 17.2; testy „Preferencje”, „Wrogość a kanał” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Prawica narodowa (`nationalist_right`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis celu; adresat: ZLN | Kampania polemiczna przenosi głosy do PPS tylko z puli adresata w komórce, z limitem jej wielkości; adresat −2 relacji raz na kampanię | Z / P |
| Komuniści (`communists`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis celu; adresat: KPP | Jak wyżej wobec KPP; kampanie po −2 mogą zbić relację z KPP poniżej 10 i zamknąć drogę do kontaktu (9.5) | Z / P |
| Obrońcy kapitału i ziemiaństwa (`capital_land`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis celu; adresaci: partie z ideałem `fiscal` ≤ −1 i `land` ≤ −1 w aktualnym profilu 8.6 (test: PSChD i ZLN) | Zmiana profilu partii zmienia listę adresatów | Z / P |
| Przemoc przeciw konstytucji, niezależnie od strony (`unconstitutional_force`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis celu; adresat: partia z otwartą sprawą przemocy antykonstytucyjnej w dzienniku 15.2 | Bez takiej sprawy kampania polemiczna jest zablokowana | Z / P |
| Reakcja frakcji na zmianę | — | Brak w profilu `faction_stance_profile_v1` | — | P; historycznie B |

PSChD nie należy do puli prawicy narodowej, choć w grze tworzy z ZLN listę `chzjn` (6.5). Przypisanie adresatów to reguła gry (P).

**Otwarte pytania:** brak.

### 4.3. Wpływ Piłsudskiego — `party.pils_influence`

**Z — 1.93 (decyzje użytkownika 2B i 3B z 13 XII 2026):** karta znika na stałe, gdy obóz Piłsudskiego ma stanowisko w wojsku: jego generał w Ministerstwie Spraw Wojskowych po ugodzie zamachu, funkcja pod nadzorem ministra i Sejmu albo inspektorat; nie przychodzi też, gdy Piłsudski jest w areszcie domowym albo czeka na proces. Inspektorat nie wymaga stosunków z Piłsudskim, który zawsze go przyjmuje. Funkcję pod nadzorem ministra i Sejmu Piłsudski może odrzucić: szansa zgody równa się naszym stosunkom z nim, a odmowa zużywa decyzję miesiąca i niczego nie zmienia („Piłsudski odrzuca stanowisko pod nadzorem ministra i Sejmu: nie chce podlegać władzy cywilnej. Nic się nie zmienia.”). Podporządkowanie wojska nie zrywa więc już porozumienia, bo przy funkcji karty nie ma (`pilsClosedReason`, `pilsPostHeld` w `polish_security.js`).

**Z — 1.71 (decyzja użytkownika 1A z 10 XII 2026):** karta nazywa się „Piłsudski i wojsko” i w rozdziale I przychodzi dopiero od lipca 1923, gdy Piłsudski nie pełni już żadnej funkcji w wojsku; do tego czasu obowiązuje linia początkowa. W rozdziale II dostępność bez zmian (ukryta na ścieżkach S i L). Wstęp mówi, gdzie jest Piłsudski (od lipca 1923 poza wojskiem albo z powrotem w wojsku na mocy porozumienia z rządem), że trwa spór o to, kto ma dowodzić armią, i — na prośbę użytkownika — że to tylko stanowisko partii, a nie ustawa: samo niczego w wojsku nie zmienia, ale decyduje o tym, co możemy zaproponować Piłsudskiemu i jak partia zachowa się przy zamachu. Opcje: „Oddajmy wojsko Piłsudskiemu” (dawne poparcie), „Piłsudski w wojsku, ale pod ministrem odpowiedzialnym przed Sejmem” (dawne poparcie pod warunkami), „Wojsko podlega rządowi i Sejmowi, bez osobnej władzy dla Piłsudskiego” (dawny sprzeciw); wartości w stanie gry i wszystkie skutki bez zmian. Spór o organizację naczelnych władz wojskowych: PL-MILITARY-CASE-1923-1926 i PL-CARDS-1.71.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922, bez dodatkowych warunków | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M dla tej karty | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.pils_influence`; na starcie `conditional` | P |
| Odczytują | Ustępstwa wobec Piłsudskiego (16.7); reakcje frakcji (10.5); reakcje Centrum na F4 i warunki PPS w zamachu (16.8.7) | P |
| Co zostaje po karcie | Nic w agendzie; po odnowieniu karta wraca do puli | P |
| Obecny kod | `source/scenes/party_affairs/polish_party_pils_influence.scene.dry` (etap 5, 0.46): trzy stanowiska; poparcie daje Centrum +3 sprzeciwu i relację z Piłsudskim +4 (nie częściej niż raz na 12 M), sprzeciw wobec ingerencji wojska Piłsudczykom +3 i relację −4. Relacja w `S.actors.relations.pilsudski`, reguły w `source/rules/polish_party.js` | K |
| Źródła i testy | 10.5, 10.7, 16.7, 16.8, 17.2; test „Dwie decyzje Piłsudskiego” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Popierać wpływ (`support`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Relacja z Piłsudskim +4, bez powtórki przy powrocie do tej linii w ciągu 12 M; Centrum +3 sprzeciwu | Wszystkie ustępstwa z 16.7 dostępne, przy ich relacji i zgodach. W F4 poparcie Piłsudskiego kosztuje Centrum +3 zamiast +8 | Z / P |
| Popierać warunkowo (`conditional`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Relacja bez zmian | Ustępstwa z 16.7 z gwarancją: funkcja pod kontrolą cywilną i premierostwo legalnego gabinetu spełniają ją z definicji, a inspektorat wymaga zapisu o odpowiedzialności przed Sejmem. Linia z gwarancjami zapisuje warunki PPS przed zamachem (16.8.7) | Z / P |
| Sprzeciwiać się ingerencji wojska (`oppose_military_interference`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Relacja −4; Piłsudczycy +3 sprzeciwu | Do jawnej zmiany linii blokuje samodzielny inspektorat, czyli władzę wojskową niezależną od rządu. Pozostałe ustępstwa, rozmowy i poparcie legalnego premiera zostają dostępne | Z / P |

Linia nie jest warunkiem karty 16.7, tylko ogranicza dostępne ustępstwa (10.7).

**Otwarte pytania:** brak.

### 4.4. Jakiej władzy chcemy — `party.form_of_power`

**Z — 1.90 (uwaga użytkownika i decyzja 4A z 13 XII 2026):** wniosek „Arbitraż prezydencki” w debacie konstytucyjnej jest otwarty przy każdej linii tej karty. Jego ogłoszenie oznacza przyjęcie linii „Silniejsza prezydentura” (`PolishParty.adoptLine`), co opcja mówi z góry, a wynik debaty potwierdza. Arbitraż i wnioski o izbach wykluczają się nawzajem.

**Z — 1.89 (uwaga użytkownika i decyzja 5B z 13 XII 2026):** ostrzeżenie „To sprzeczne z naszą linią parlamentaryzmu…” i dodatkowe niezadowolenie Centrum (+3) przychodzą tylko wtedy, gdy PPS sama wybrała parlamentaryzm na tej karcie albo ma charakterystykę „Parlamentaryzm”. Sama linia z początku gry nie daje ostrzeżenia.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922, bez dodatkowych warunków | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M dla tej karty | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.form_of_power`; na starcie `parliamentarism` | P |
| Odczytują | Oś metody ustrojowej w `programFit` (10.8, 8.3); kampanie (5.3); raport rozdziału jako program (19) | P |
| Co zostaje po karcie | Nic w agendzie. Deklaracja nie zmienia obowiązującego ustroju | Z |
| Obecny kod | `source/scenes/party_affairs/polish_party_form_of_power.scene.dry` (etap 5, 0.46): parlamentaryzm, silniejsza prezydentura i rady robotnicze (za pierwszym razem Lewica +4 siły, Centrum +3 sprzeciwu); żadna nie wprowadza reformy. Silniejsza prezydentura otwiera arbitraż prezydenta z karty reformy (7.4 katalogu) | K |
| Źródła i testy | 10.5, 10.8, 7.6, 17.12.7; testy „Trzy ustroje”, „Cele ustrojowe” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Parlamentaryzm (`parliamentarism`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś ustrojowa +2 | Zachowuje drogę większości, odpowiedzialności gabinetu i demokratyzacji | Z / P |
| Silniejsza prezydentura (`strong_presidency`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś 0 | Tylko przy tej linii PPS może przygotować arbitraż prezydenta (7.4 katalogu); późniejsza zmiana linii nie kasuje projektu. Legalna reforma prezydentury nie jest ingerencją wojska | Z / P |
| Rady robotnicze (`workers_councils`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Oś −2. Przy pierwszym przyjęciu w rozdziale: Lewica +4 surowej siły, potem jedna normalizacja; Centrum +3 sprzeciwu zamiast reakcji ogólnej | Powrót do tej linii nie daje ponownie siły. Nie daje głosów KPP, reprezentacji pracowniczej ani wyborców. Państwo rad należy do kontynuacji | Z / P |

**Otwarte pytania:** brak.

### 4.5. Charakter partii — `party.electoral_base`

**Z — 1.68 (decyzja użytkownika 8A z 5 XII 2026):** karta nazywa się w grze „Kogo reprezentujemy” (do 1.67 „Na kogo stawiamy”), także w tekstach, które się do niej odwołują; identyfikator, opcje i skutki bez zmian.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922, bez dodatkowych warunków | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M dla tej karty | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.electoral_base`; na starcie `workers` | P |
| Odczytują | Mnożnik rozbudowy zasięgu w docelowym środowisku (10.6); oczekiwania partnerów i zaplecza | P |
| Co zostaje po karcie | Nic w agendzie. Wybór nie daje pieniędzy, kadry TUR, ludzi Milicji ani głosów | Z |
| Obecny kod | `source/scenes/party_affairs/polish_party_electoral_base.scene.dry` (etap 5, 0.46): cztery stanowiska; rozbudowa organizacji w środowisku partii ×1,10 (z kadrą TUR najwyżej ×1,30). Odziedziczona `source/scenes/party_affairs/peoples_party.scene.dry` zależy od niemieckich pól i nie pojawia się w polskiej talii | K |
| Źródła i testy | 10.5, 10.6, 13.2 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Partia robotnicza (`workers`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii | +0,10 do mnożnika rozbudowy: trzy branże związkowe i komórki robotników, w tym robotników rolnych | Z / P |
| Partia robotniczo-chłopska (`workers_peasants`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii | Jak wyżej oraz komórki chłopów | Z / P |
| Szeroka partia demokratyczna (`broad_democratic`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii | +0,10 w komórkach inteligencji i drobnomieszczaństwa | Z / P |
| Reakcja frakcji na zmianę | — | Brak w profilu `faction_stance_profile_v1` | — | P; historycznie B |

Od 0.57 karta nie oferuje linii „Własny profil i docieranie przez sojusze” (`allied_reach`): zapisywała linię bez żadnego skutku (referencja 23.30). Zapis gry, który ją zadeklarował, zachowuje jej nazwę do następnej zmiany.

Rozbudową zasięgu jest każde podniesienie zasięgu branży związkowej albo `base_reach_pps` komórek docelowego środowiska: rozbudowa branży (5.1 katalogu), praca organizacyjna (5.7 katalogu) i akcje Pużaka, Arciszewskiego i Ziemięckiego (6.6 katalogu). Zasięg prasy się nie liczy. Łączny mnożnik rozbudowy z TUR jest ograniczony testowo do 1,30; nasycenie kampanii obowiązuje nadal.

**Otwarte pytania:** brak. Od 0.34 praca organizacyjna buduje zasięg także w komórkach chłopów, inteligencji i drobnomieszczaństwa (5.7 katalogu).

### 4.6. Mniejszości słowiańskie: autonomia — `party.slavic_autonomy`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922, bez dodatkowych warunków | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M dla tej karty | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.slavic_autonomy`; na starcie `cultural_rights` | P |
| Odczytują | Oś praw i autonomii w ocenie ofert (10.8, 8.3), temat `autonomy`; ideały testowe z 8.6: ZLN −2, reprezentacja pozostałych mniejszości +1, reszta 0. Treść żądań ustrojowych i praw mniejszości; raport jako program | Z / P |
| Co zostaje po karcie | Nic w agendzie. Brak przycisku wdrożenia, negocjacji zagranicznych i zmiany granic | Z |
| Obecny kod | `source/scenes/party_affairs/polish_party_slavic_autonomy.scene.dry` (etap 5, 0.46): federacja, autonomia województw, prawa kulturalne i polonizacja (oś +2…−2); ideał PPS `autonomy` w ofertach; autonomia od +1 przekracza czerwoną linię ZLN. Bez nowej populacji i praw. Od etapu 8 (0.49) linią startową PPS jest autonomia województw (`regional_autonomy`), jak projekt Niedziałkowskiego z X 1921, a ideały `autonomy` partii są datowane według badań 8f (`actor_profiles_v2`) | K |
| Źródła i testy | 10.5, 10.8, 17.12.6, 17.12.7; testy „Cztery stanowiska autonomii”, „Cele ustrojowe” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Federacja (`federation`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś +2 | Program krajowej przebudowy z członami ukraińskim i białoruskim; wykonanie w kontynuacji. Dozwolone zgodne kroki pośrednie | Z / P |
| Autonomia wojewódzka (`regional_autonomy`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś +1 | Państwo jednolite z przekazanymi kompetencjami. W rozdziale 1 wykonalna jest tylko ograniczona autonomia z 17.12.6 | Z / P |
| Swobody języka, szkół i organizacji bez autonomii (`cultural_rights`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś 0 | Prawa językowe, szkolne i organizacyjne bez autonomii politycznej | Z / P |
| Polonizacja (`polonisation`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś −2 | Odrzuca odrębną autonomię i instytucje narodowe | Z / P |
| Reakcja frakcji na zmianę | — | Brak w profilu `faction_stance_profile_v1` | — | P; historycznie B |

Żadna deklaracja nie daje od razu poparcia agregatu `other_minorities`. Temat słowiański nie oznacza, że każdy wyborca tego agregatu jest Ukraińcem albo Białorusinem (10.8).

Skutek dla gracza: linia za autonomią pomaga w rozmowach z reprezentacją mniejszości, a szkodzi w rozmowach z ZLN. Historyczne stanowiska partii w latach 1922–1926 zapisuje od etapu 8 (0.49) profil `actor_profiles_v2` według badań 8f (`PL-MINORITY-AUTONOMY-1922-1926`).

**Otwarte pytania:** brak.

### 4.7. Współpraca z organizacjami żydowskimi — `party.jewish_cooperation`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922, bez dodatkowych warunków | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M dla tej karty | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.jewish_cooperation`; na starcie `labour_only` | P |
| Odczytują | Oś współpracy w ocenie ofert (10.8, 8.3); dopuszczalny zakres porozumień, zwłaszcza z Bundem (5.5) | P |
| Co zostaje po karcie | Nic w agendzie. Istniejące obietnice trzeba wykonać, renegocjować albo wypowiedzieć | Z |
| Obecny kod | `source/scenes/party_affairs/polish_party_jewish_cooperation.scene.dry` (etap 5, 0.46): szeroka, tylko pracownicza albo żadna; bez nowej populacji i praw. Zaufanie Bundu w `S.actors.bund` zmienia tylko wykonana wspólna akcja: od etapu 6 (0.47) strajk przemysłu przy linii innej niż „żadna” daje +5 za zakończenie zgodne z ugodą i −5 za złamanie ugody przez PPS | K |
| Źródła i testy | 10.5, 10.8, 9.2; test „Cztery stanowiska autonomii” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Szeroka współpraca i prawa w programie (`broad`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś +2 | Dopuszcza porozumienie o prawach i wspólne działania | Z / P |
| Współpraca pracownicza (`labour_only`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś 0 | Dopuszcza porozumienia pracy, zwłaszcza z Bundem | Z / P |
| Brak współpracy (`none`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Zapis linii; oś −2 | Blokuje inicjowanie nowych wspólnych działań. Nie cofa już obowiązujących praw obywateli | Z / P |
| Reakcja frakcji na zmianę | — | Brak w profilu `faction_stance_profile_v1` | — | P; historycznie B |

Bund nie jest partią (5.5): nie ma go na liście partii i relacji, na listach wyborczych ani w Sejmie. Jest organizacją robotniczą, partnerem wspólnych akcji pracowniczych. Jego zaufanie zaczyna od 50 i zmienia się tylko przez wykonane wspólne akcje.

**Otwarte pytania:** brak.

**Z — 2.00 (decyzje użytkownika z 18 XII 2026; konspekt rozdziałów III–IV, §5, „Wdrożone w 2.00”):** opcja „Wspólne akcje z Bundem w miastach” liczy się jako wspólna akcja z Bundem i podnosi jego zaufanie (+5), a ogłoszenie linii „Szeroka współpraca” liczy się tak raz (decyzja P1B). Zaufanie Bundu co najmniej 60 jest jednym z warunków drogi z mniejszościami, która otwiera wspólną listę z Bundem (karta 7.7). Nowej karty „Sojusz z mniejszościami” ani nowej opcji z Bundem nie ma (decyzja użytkownika).

### 4.8. PPS wobec modelu sowieckiego — `party.ussr_position`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór; nie jest wydarzeniem B13 | Z |
| Dostęp | Od początku rozdziału; nie wymaga oferty komunistów ani nowego doniesienia | P |
| Koszt | 1 T, 0 R, 0 B | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 12 M | P |
| Wyjątek | Otwarte ultimatum albo obowiązkowy kryzys daje odpowiedź mimo odnowienia, raz na sprawę | P |
| Zapisuje | `S.actors.pps.strategy.ussr_stance`; na starcie `uncommitted`, więc przy pierwszym użyciu dostępne są wszystkie trzy opcje | P |
| Odczytują | Relacja KPRP/KPP i droga do kontaktu (9.5); sprzeciw frakcji; zgodność warunków ofert z obroną pluralizmu (8.3) | P |
| Co zostaje po karcie | Nic w agendzie. Bez dyplomacji, pomocy z Moskwy i zmiany `form_of_power` | Z |
| Obecny kod | `source/scenes/party_affairs/polish_party_ussr_position.scene.dry` (etap 5, 0.46): solidarność, niezależność i potępienie; 1 T, odnowienie 12 M; solidarność daje raz +5 relacji z KPP i Centrum +5 sprzeciwu, potępienie −5 relacji bez reakcji frakcji | K |
| Źródła i testy | 10.10, 9.5, 17.13; testy „ZSRR”, „Sowiecki model B13”, „Wrogość a kanał” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Solidaryzować się z państwem sowieckim jako próbą budowy socjalizmu (`sympathetic`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Relacja KPRP/KPP +5, jednorazowo w rozdziale; Centrum +5 sprzeciwu | Łatwiejsze rozmowy z komunistami; trudniejsza wiarygodność tam, gdzie oferta wymaga potępienia autorytaryzmu | Z / P |
| Zachować niezależność (`independent`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Bez zmiany relacji i sprzeciwu | Możliwa ograniczona współpraca na konkretnych warunkach | Z / P |
| Potępić sowiecki autorytaryzm (`critical`) | — (obecna linia: potwierdzenie za 1 T, bez skutków) | Relacja KPRP/KPP −5; bez reakcji frakcji | Większa zgodność ofert obrony pluralizmu. Relacja poniżej 10 zamyka drogę do kontaktu (9.5) | Z / P |

Reakcję frakcji przy potępieniu usunięto w 0.33: dokumentacja nie wskazuje frakcji popierającej model sowiecki.

**Z — 2.05 (decyzja użytkownika 14A z 20 XII 2026):** dopóki PPS potępia sowiecki autorytaryzm (`critical`), Moskwa nie składa ofert pieniędzy (9, „Pieniądze z Moskwy”); źródło: PL-CARDS-2.05.

**Z — 2.06 (decyzja użytkownika 13B z 20 XII 2026):** dopóki PPS potępia sowiecki autorytaryzm, komuniści nie proponują rewolucji (9, „Komuniści chcą zamienić strajk w rewolucję”); źródło: PL-CARDS-2.06.

**Z — 2.07 (decyzja użytkownika M4A z 26 XII 2026):** potępienie sowieckiego autorytaryzmu raz w grze poprawia ukryte stosunki z Międzynarodówką o 5, także gdy zapadło przed rozdziałem III (`PolishSecurity.lsiSettle`, PL-CARDS-2.07).

**Z — 2.08 (decyzje użytkownika R1A i 7A z 21–26 XII 2026):** potępienie modelu sowieckiego zamyka już tylko opcję „Wzniecamy czyn rewolucyjny razem z komunistami” na karcie „Robotnicy chcą chwycić za broń” i opcję „Prosimy Moskwę o pomoc” w czasie wojny; czyn rewolucyjny bez komunistów pozostaje możliwy (PL-CARDS-2.08).

**Otwarte pytania:** brak.

## 5. Partia 2 — zasoby i organizacje partii

Cztery karty talii partyjnej (Organizacje, Milicja, Media, Składki) oraz stałe działania agendy: zbiórka, aparat, praca organizacyjna, kursy TUR, uruchomienie spółdzielni i kroki sprawy związkowej (13–14, 17.2). Podakcje mają jedno ID i jeden koszt bez względu na drogę wejścia.

**Status partii:** przejrzana przez użytkownika 26 IX 2026; wszystkie pytania rozstrzygnięte w 0.34 (referencja 23.7).

### 5.1. Organizacje PPS — `party.organizations`

**Z — 1.91 (uwaga użytkownika 1 i decyzja 1C z 13 XII 2026):** z karty zniknęło „Poszerz kolportaż prasy”, bo dawało to samo co Towarzystwo Uniwersytetu Robotniczego — więcej wyborców — bez żadnej ceny poza środkami. Na karcie zostały Towarzystwo Uniwersytetu Robotniczego, robotnicza spółdzielnia spożywców i opcje Milicji. Zasięg prasy zmienia się teraz tylko przez format „Robotnika” (gazeta popularna +10) i konfiskaty (−10); nowa gra zaczyna z zasięgiem 30. Gazeta popularna sprzedaje się od zasięgu 40 zamiast 50 (`PRESS_SALES_REACH`), żeby opcja zmiany formatu dalej mówiła prawdę o dochodzie ze sprzedaży; konfiskata wstrzymuje sprzedaż. Karta jest w ręce, póki nie ma Towarzystwa Uniwersytetu Robotniczego albo działającej spółdzielni lub póki da się wykonać opcję Milicji.

**Z — 1.90 (uwaga użytkownika i decyzja 3A z 13 XII 2026):** opcje Milicji (5.2) są na tej karcie: rozbudowa, Akcja Socjalistyczna, weterani i opcje par charakterystyk; opis karty podaje stan Milicji. Opcja już wykonana znika z karty. Karta jest w ręce, póki da się przeprowadzić którąkolwiek inwestycję albo opcję Milicji, i waży w losowaniu dwa razy więcej niż inne karty.

**Z — 1.89 (uwaga użytkownika i decyzja 13B z 13 XII 2026):** opcja „Załóż Towarzystwo Uniwersytetu Robotniczego” kosztuje raz 2 jednostki środków i od razu otwiera wszystkie kursy karty „Kursy TUR”. Nie ma poziomów, opcji „Rozbuduj” ani premii 5% do pracy organizatorów. Działające Towarzystwo (także na poziomie 1 albo 2 w starszym zapisie) zamyka tę opcję z powodem „Towarzystwo Uniwersytetu Robotniczego już działa.”

**Z — 1.87 (uwaga użytkownika i decyzja 4A z 13 XII 2026):** karta znika z ręki, gdy żadnej z jej trzech inwestycji nie da się w ogóle przeprowadzić: prasa ma największy zasięg, TUR ma pełny poziom albo buduje następny, a spółdzielnia działa. Brak środków jej nie ukrywa. Zdanie „Milicja ma własną kartę” zniknęło z jej wstępu.

**Z — 1.69 (decyzja użytkownika 1A z 9 XII 2026):** Towarzystwo Uniwersytetu Robotniczego powstaje, a potem wchodzi na każdy kolejny poziom od razu, a nie po dwóch miesiącach; kursy nadal trwają dwa miesiące, a budowa ze starego zapisu kończy się jak dawniej. Opcja nazywa się „Załóż Towarzystwo Uniwersytetu Robotniczego”, a od poziomu 1 „Rozbuduj Towarzystwo Uniwersytetu Robotniczego”. Opis mówi, że to oświatowa organizacja PPS, dzięki której praca organizacyjna przynosi więcej, i kilkoma słowami wyjaśnia kurs, który otwiera kolejny poziom (kurs obywatelski, kurs dla związkowców, ogólnokrajowa kampania oświatowa), bez zdania o czytelniach, bibliotekach i kursach dla robotników.

**Z — 0.92 (decyzja użytkownika z 24 X 2026):** opcje karty to kolportaż prasy, TUR i „Załóż robotniczą spółdzielnię spożywców” (1 R, raz; spółdzielnia sprzedaje strajkującym na kredyt, więc zasiłek strajkowy kosztuje partię o połowę mniej). Referencja 13.2.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922; od 0.58 także pakiet TUR (wcześniej od I 1923, daty założenia historycznego TUR; wcześniejsze założenie to historia alternatywna gry) | P / H |
| Koszt | 1 T; suma R wybranych pakietów | P |
| Limit wyboru | 1–2 różne organizacje, najwyżej jedna podakcja w każdej (`selection_limit=2`); zamknięcie bez wyboru jest bezpłatne | Z |
| Odnowienie | cd 2 M dla karty; odnowienia wybranych podakcji obowiązują osobno | P |
| Wyjątek | Doradca może zastąpić czas jednego etapu (10.4.4), nie całego pakietu | P |
| Zapisuje | `ActionTxn.selected_options`; zasięg lub fundusz branży, `press.reach`, `tur.active_build`, stan Milicji, `cooperatives.projects` | P |
| Odczytują | Utrzymanie (13.1), rejestr organizacji (13.2), Milicja (13.3), związki (14.1), zasięg kampanii (5.3) | P |
| Co zostaje po karcie | Budowa TUR w toku; przygotowana spółdzielnia czeka w agendzie (5.9 katalogu); od 0.56 bez miesięcznego utrzymania organizacji | P |
| Obecny kod | Z — 0.57: wybór na drugiej stronie wykonuje się od razu, bez strony potwierdzenia (zostaje strona wyniku); „Inwestuj tylko w: …” nazywa pierwszą inwestycję; opcja TUR to „Załóż TUR” albo „Rozpocznij kolejny etap TUR”. Z — 0.56: pakiety związkowe są w osobnej karcie `source/scenes/party_affairs/polish_party_union_investments.scene.dry` (`party.union_investments`: jedna inwestycja w akcji, cd 2 M), a w tej karcie zostają prasa, TUR, Milicja i spółdzielnie, najwyżej 7 wyborów na stronie. Wcześniej `source/scenes/party_affairs/polish_party_organizations.scene.dry` (etap 5, 0.46): 12 pakietów, do dwóch różnych w jednej akcji ze wspólnym potwierdzeniem; nic nie jest pobierane przed potwierdzeniem. Reguły w `source/rules/polish_party.js`. Odziedziczona `source/scenes/party_affairs/party_organizations.scene.dry` ma warunek `not polish_party_rules` | K |
| Źródła i testy | 13.5, 13.1, 13.2, 13.3, 14.1, 17.2; testy „Dwie organizacje”, „Podmenu i doradcy”, „TUR” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Związki (od 0.56 osobna karta): rozbudować jedną branżę (`union.organize`) | brak środków; odnowienie podakcji 2 M | −1 R; zasięg branży +15 z modyfikatorami, do 100 | Zasięg działa w kampaniach (5.3), celu członkostwa (13.1) i potencjale strajku (14.2) | Z / P |
| Związki (od 0.56 osobna karta): zasilić fundusz branży (`union.fund`) | brak środków | −1 R; fundusz branży +1 | To pieniądze związku; PPS nie może ich odebrać (14.1) | Z / P |
| Prasa: rozszerzyć dystrybucję (`party.press_distribution`) | brak środków; cd 2 M | −1 R; `press.reach` +10, do 100 | Kampanie prasowe (5.3) | Z / P |
| TUR: rozpocząć kolejny etap (`party.tur`) | przed datą TUR; poziom 3; trwa inna budowa | −2 R; start budowy | Po 2 M: poziom +1 i kadra +10 (od 0.56 bez utrzymania) | Z / P |
| Milicja: rekrutacja (`militia.recruit`) | organizacja nieaktywna albo nielegalna; cd 2 M (od 0.56 bez rezerwy) | −1 R; +100 ludzi | Od 0.56 bez utrzymania | Z / P |
| Milicja: militaryzacja (`militia.militarize`) | sprawność ≥0,70; cd 3 M (od 0.56 bez rezerwy) | −2 R; sprawność +0,10, do 0,70; `militarized=true` | Pierwsza militaryzacja: Centrum +3 sprzeciwu | Z / P |
| Spółdzielczość: przygotować mały projekt (`party.cooperative`) | brak wskazanych odbiorców; brak środków | −1 R; projekt przygotowany | Uruchomienie w agendzie za 1 T i 2 R (5.9 katalogu) | Z / P |

Nie ma płatnej opcji „Zachować środki”: zamknięcie karty bez wyboru jest bezpłatne, a karta zostaje w ręce (Z — 0.34). Jedna organizacja nie zajmuje obu miejsc: rekrutacja i militaryzacja to ta sama organizacja. AS nie należy do tej karty. Brak środków blokuje cały pakiet, zamiast kupić tańszą połowę. Rezerwę utrzymania Milicji sprawdzamy po wszystkich jednorazowych wydatkach pakietu.

**Otwarte pytania:** brak.

**Z — 0.78 (decyzja 2A użytkownika z 8 X 2026):** karta ma jedną stronę i jedną inwestycję wykonaną od razu (kolportaż, TUR, spółdzielnia robotnicza, spółdzielnia wiejska); Milicja jest tylko na karcie 5.2. Opis dwóch inwestycji powyżej opisuje regułę, której karta już nie składa (referencja 13.5).

**Z — 1.69 (decyzja użytkownika 5A z 9 XII 2026, ze słowem „siła”, i „tak” z 9 XII 2026):** każda opcja karty „Związki zawodowe: organizowanie” podaje „Obecna siła organizacji: …” (bardzo słaba poniżej 20 zasięgu, słaba poniżej 40, średnia poniżej 60, mocna poniżej 80, bardzo mocna), a wynik mówi, jak się zmieniła, np. „siła organizacji branży kolejowej wzrosła, ale nadal jest słaba” albo „wzrosła ze słabej do średniej”. Zakładka Partia pisze „siła organizacji: słaba” zamiast „zasięg słaby”. Zasięg i skutki bez zmian.

**Z — 1.66 (decyzje użytkownika 4A i 5 z 5 XII 2026):** góra karty „Związki zawodowe: organizowanie” mówi, że silne związki pomagają zdobywać poparcie robotników i dają więcej pieniędzy z każdej zbiórki partii, oraz że karta wraca za dwa miesiące. Opcje branż mają zdania użytkownika i zasięg: przemysł rozwija poparcie miejskiego proletariatu i poprawia organizację strajków; kolej zwiększa kontrolę infrastruktury strategicznej, przydatną przy nacisku na rząd i w realnym konflikcie domowym; robotnicy rolni dają więcej głosów na wsi, a silne związki rolnicze pozwalają kontrolować i zwoływać strajki chłopskie (słowo „chłopskich” zostaje na życzenie użytkownika, choć strajk na wsi to w grze strajk żniwny robotników rolnych). Skutki bez zmian.

**Z — 0.86 (decyzje użytkownika z 24 X 2026):** karta związków nazywa się „Związki zawodowe: organizowanie” i ma trzy opcje: zorganizowanie przemysłu, kolei albo robotników rolnych (1 jednostka środków, zasięg +15 z mnożnikami), każda z zasięgiem po inwestycji i celem branży; opcje funduszy zniknęły razem z funduszami związków. Silne związki dodają do każdej zbiórki 1% za punkt średniego zasięgu ponad 20 (referencja 14.1).

### 5.2. Milicja PPS — `party.militia`

**Z — 2.05 (decyzje użytkownika 3B i 15A z 20 XII 2026):** trzecia oferta Moskwy dodaje Milicji 100 bojowców KPP we wspólnych oddziałach, a Milicja wyszkolona w ZSRR ma siłę ×1,5 w każdym starciu (`militiaForce`); rozbudowa Milicji w ostatnim półroczu podnosi ryzyko, że prasa dowie się o pieniądzach z Moskwy. Źródło: PL-CARDS-2.05.

**Z — 2.06 (uwaga użytkownika z 20 XII 2026 i decyzje 6B i 10):** w czasie rewolucji Milicja (albo Akcja Socjalistyczna) nazywa się Armią Ludową na każdej stronie (`PolishRules.militiaWords`, `pps_militia_name`); po klęsce zostaje rozwiązana i zakazana do końca rozdziału, a po rozejmie znów jest Milicją z połową ludzi (PL-CARDS-2.06).

**Z — 2.08 (decyzja użytkownika P8A z 26 XII 2026):** w czasie czynu rewolucyjnego, z komunistami i bez nich, Milicja nazywa się Gwardią Ludową, nie Armią Ludową; to nazwa alternatywnej historii, bo prawdziwe Gwardie Ludowe powstały dopiero w czasie okupacji (PL-CARDS-2.08).

**Z — 1.92 (uwagi użytkownika 3 i 4, decyzja 4A z 13 XII 2026):** „Rozbuduj Milicję” mówi: „Do Milicji wstępują nowi członkowie, a ćwiczenia podnoszą jej wyszkolenie, więc lepiej chroni strajkujących i ma większe szanse w oporze zbrojnym.”, a przed pierwszym szkoleniem dodaje „Centrum PPS jest podejrzliwe wobec militaryzacji partii (+3).”; zdanie o następnej rozbudowie za dwa miesiące zniknęło (odstęp zostaje i widać go w powodzie). „Akcja Socjalistyczna” to zdyscyplinowana siła, która w razie zamachu stanu może stanąć do walki po stronie, którą wybierze partia; jej wymagania są w jednym wierszu powodu. Na prośbę użytkownika Milicja i AS chronią naraz dowolnie wiele strajków i wieców: każda sprawa bierze po kolei do 4 jednostek siły, a ostatnia resztę (wcześniej jedna sprawa, jako AS trzy).

**Z — 1.90 (decyzja 3A z 13 XII 2026):** karta nie przychodzi już sama; jej opcje (sceny `polish_party_militia.*`) wybiera się na karcie „Organizacje PPS” (5.1). Plik sceny zostaje.

**Z — 1.89 (uwaga użytkownika i decyzja 12A z 13 XII 2026):** werbunek i szkolenie zastąpiła jedna opcja „Rozbuduj Milicję”: koszt 2 jednostki środków, +150 członków (tyle, ile dawał werbunek) i +1 poziom wyszkolenia, do 800 członków i poziomu 5. Pierwsze szkolenie nadal niepokoi Centrum PPS (+3). Kolejna rozbudowa za dwa miesiące, przy straży w dzielnicach za miesiąc. Przekształcenie w Akcję Socjalistyczną bez zmian.

**Z — 1.68 (decyzja użytkownika 12B z 5 XII 2026):** po przekształceniu w Akcję Socjalistyczną (etap 2) karta w ręce i wszystkie teksty na ekranie nazywają organizację „Akcja Socjalistyczna” zamiast „Milicja” (w odpowiednim przypadku: „Akcji Socjalistycznej”, „Akcję Socjalistyczną”, „Akcją Socjalistyczną”). Robi to jedna funkcja, `PolishRules.militiaWords`, wywoływana dla każdego tekstu na ekranie i dla tytułu karty w ręce. Teksty, które już nazywają AS, oraz etap 1 zostają bez zmian.

**Z — 0.89 (decyzje użytkownika z 24 X 2026):** karta mówi zwykłymi zdaniami, do czego służy samoobrona (chroni strajki, wiece i lokale organizacji, a gdy konflikt w kraju się zaostrzy, może stanąć po stronie, którą wybierze partia), i podaje członków oraz poziom wyszkolenia, bez sił i bez zapowiedzi wydarzeń. Opcje: „Przeprowadź werbunek” (1 R, +150 członków do 800), „Przeprowadź szkolenie” (1 R, jeden poziom z pięciu; pierwsze szkolenie: sprzeciw Centrum +3), oba z odnowieniem 2 M, oraz „Przekształć w Akcję Socjalistyczną” (2 R, raz; 500 członków i poziom 3). Referencja 13.3.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór; te same podakcje także przez Organizacje PPS i agendę | Z |
| Dostęp | Organizacja aktywna i legalna; opcja AS po spełnieniu `canFormAS` | P |
| Koszt | 1 T; rekrutacja 1 R, militaryzacja 2 R, AS 2 R | P |
| Limit wyboru | 1 opcja; rekrutacja i AS nie w jednej transakcji | Z |
| Odnowienie | Rekrutacja cd 2 M, militaryzacja cd 3 M, AS jednorazowo | P |
| Wyjątek | Doradca może zastąpić czas jednego kroku | P |
| Zapisuje | `pps_militia_strength`, `pps_militia_militancy`, `pps_militia_stage` (1 albo 2), `militarized` | P |
| Odczytują | Ochrona spraw przed zamachem (13.4, 16.5); zadanie w zamachu (16.8.3); utrzymanie (13.3) | P |
| Co zostaje po karcie | Miesięczne utrzymanie; niedofinansowanie daje +5 zmęczenia na miesiąc | P |
| Obecny kod | `source/scenes/party_affairs/polish_party_militia.scene.dry` (etap 5, 0.46): rekrutacja, militaryzacja i przejście do AS według 13.3 na `S.militia`; bez współpracy ze związkami i bez rozwiązania oddziału. Odziedziczona `source/scenes/party_affairs/reichsbanner.scene.dry` („PPS Self-Defence”) ma warunek `not polish_party_rules` | K |
| Źródła i testy | 13.3, 13.4, 13.5, 16.5, 16.8.3; testy „AS”, „Posłuch AS”, „Jedna akcja Milicji”, „Mała AS i czwarta sprawa”, „AS w zamachu”, „Podwójny przydział” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Rekrutacja (`militia.recruit`) | organizacja nieaktywna albo nielegalna; brak rezerwy na koszt i 3 M utrzymania; zaległości | −1 R; +100 ludzi, bez premii sprawności | Wyższe utrzymanie | Z / P |
| Militaryzacja (`militia.militarize`) | sprawność ≥0,70; brak rezerwy; zaległości | −2 R; sprawność +0,10, do 0,70; `militarized=true` | Pierwsza militaryzacja: Centrum +3 sprzeciwu. Dalsze etapy możliwe także po AS | Z / P |
| Utworzyć AS (`militia.as`) | brak `canFormAS`: etap 1, militaryzacja, ≥500 ludzi, brak zakazu i represji, R ≥ 2 + 3 × przyszłe utrzymanie, brak zaległości | −2 R; etap 2 | Posłuch członków +0,15, do 1; przed zamachem do trzech równoczesnych spraw, w zamachu jedno zadanie; utrzymanie +0,10 R/M | Z / P |

Milicja obsługuje jedną sprawę naraz (13.4). Próg 500 ludzi odblokowuje opcję AS, ale jej nie wykonuje i nie cofa etapu po późniejszych stratach.

**Otwarte pytania:** brak.

### 5.3. Media i kampania — `party.media`

**Z — 1.95 (uwaga użytkownika „Usuńmy te opcje” z 14 XII 2026):** przełącznik „Praca i płace wspólnie z KPP” zniknął z karty „Kampania”, więc karta nie ma już przełączników; karta „Kontakt z Komunistyczną Partią Polski” zostaje.

**Z — 1.92 (uwagi użytkownika 1 i 2 z 13 XII 2026):** „Przekształć »Robotnika« w gazetę popularną” mówi pełnymi zdaniami: „»Robotnik« zdobędzie więcej czytelników (+10), także wśród inteligencji i drobnomieszczaństwa, i zacznie zarabiać na sprzedaży, ale czytelnicy będą mu mniej ufać (−5). Ta decyzja nie spodoba się Centrum PPS (+3).” Reportaże: „Zyskujemy wyborców wśród …, a połowę z nich traci nasz główny przeciwnik, endecja. Prasa zyskuje też na wiarygodności.”

**Z — 1.91 (uwaga użytkownika 3 i decyzja 3A z 13 XII 2026):** z karty „Prasa” zniknęło „Śledztwo prasowe”. Karta ma trzy opcje: reportaże o warunkach pracy i życia, otwartą dyskusję na łamach i zmianę charakteru „Robotnika”. Funkcje śledztwa zostają w `source/rules/polish_party.js` nieużywane. Ponieważ nie ma już śledztwa, które mogło ujawnić konfiskatę, konfiskata kosztuje na końcu zawsze −2 wiarygodności prasy.

**Z — 1.93 (uwaga użytkownika 8 z 13 XII 2026: „Usuńmy te opcje”):** przełącznik „razem z partiami chłopskimi” pod „Ziemia dla chłopów” zniknął także przy sojuszu robotniczo-włościańskim; kampanię o ziemię prowadzi sama PPS, a na karcie zostaje jeden przełącznik, „wspólnie z KPP” (`land_peasants` ma `retired: true`).

**Z — 1.90 (uwaga użytkownika i decyzja 6A z 13 XII 2026):** karta „Kampania” ma najwyżej pięć kampanii: „Praca i płace” (obrona ośmiogodzinnego dnia pracy i płace nadążające za cenami w jednej), „Praca i zasiłek dla bezrobotnych”, „Ziemia dla chłopów”, „W obronie Republiki” i, z wielonarodowością, „Równe prawa narodowości”. Z radykalizmem pod „Pracą i płacami” jest przełącznik „wspólnie z KPP”, z sojuszem robotniczo-włościańskim pod „Ziemią dla chłopów” — „razem z partiami chłopskimi”; przełącznik nic nie kosztuje i zmienia kampanię nad sobą. „Ziemia bez wykupu” i „Robotnik i chłop razem” zniknęły z karty na słowo użytkownika; zostają w kodzie dla zapisów starszych gier.

**Z — 2.09 (decyzja użytkownika F3A z 26 XII 2026):** gdy w partii są chłopi z PPS, każda kampania o ziemię mówi „Chłopi z PPS są zadowoleni (−2).” i obniża ich niezadowolenie o 2 (PL-CARDS-2.09).

**Z — 1.85 (decyzje 4A i 5A z 13 XII 2026):** karta „Prasa” nazywa pismo: „„Robotnik”, nasze pismo partyjne” albo „nasza gazeta popularna”, a zmiana formatu to „Przekształć „Robotnika” w gazetę popularną” i „Przywróć „Robotnikowi” charakter pisma partyjnego”. Kampania prasowa i reportaż to jedna opcja „Reportaże o warunkach pracy i życia” (1 środek): głosy od razu w grupach formatu, połowa od głównego przeciwnika, i wiarygodność prasy +2; dawne zaufanie +3 zniknęło.

**Z — 0.90 (decyzje użytkownika z 24 X 2026):** karta „Prasa” mówi krótko, pełnymi zdaniami, do kogo prasa dociera, jak bardzo czytelnicy jej ufają i o ile wzmacnia kampanie z karty Kampania; opcje: prasa w służbie kampanii, reportaż (zaufanie grup +3, wiarygodność +2), otwarta dyskusja, śledztwo prasowe (wiarygodność +4) i zmiana formatu (gazeta popularna: zasięg +10 do 100, inteligencja i drobnomieszczaństwo, wiarygodność −5, sprzedaż 0,1 R miesięcznie od zasięgu 50). Przy rządzie prawicy kampania i śledztwo mogą kosztować skonfiskowany numer (jeden na cztery). Kolportaż zostaje na karcie Organizacje PPS (pismo partyjne do 60, gazeta popularna do 100). Referencja 13.2.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922; kampania wymaga wskazanych komórek i tematu | P |
| Koszt | 1 T; każdy wariant 1 R | P |
| Limit wyboru | 1 wariant, nie wszystkie naraz | Z |
| Odnowienie | Karta nie ma własnego odnowienia (Z — 0.34). Format cd 6 M; kampanie bez odnowienia, z nasyceniem tematu przez 6 M | Z / P |
| Wyjątek | Kampanię można prowadzić przez związki i spotkania, gdy prasa jest ograniczona albo słaba (13.2) | P |
| Zapisuje | `press.reach`, `press.format`, `press.credibility`, `press.campaigns`; preferencje i frekwencja komórek (5.3) | P |
| Odczytują | Kampania (5.3), `strategyFactor` (10.6), sprzedaż popularnego wydania (13.1–13.2) | P |
| Co zostaje po karcie | Rekord kampanii i licznik nasycenia w komórce; format działa do zmiany; prasa kosztuje 0,10 R/M | P |
| Obecny kod | `source/scenes/party_affairs/polish_party_media.scene.dry` (etap 5, 0.46): format prasy oraz kampania prasowa, przez związki, polemika i mobilizacja; najpierw temat, potem odbiorcy. Od etapu 7 (0.48) śledztwo prasowe działa na zapisanej sprawie przemocy albo bezprawnej restrykcji, której prasa jeszcze nie ujawniła: 1 T, 1 R, wiarygodność +4 raz; bez sprawy PPS i bez sporu o wojsko. Komórki i zysk kampanii w `source/rules/polish_electorate.js`. Odziedziczone `source/scenes/party_affairs/media.scene.dry` i `source/scenes/party_affairs/campaigning.scene.dry` mają warunek `not polish_party_rules`. Od 0.68 (uwaga użytkownika z 7 X 2026) karta nie ma kolportażu prasy; `party.press_distribution` jest tylko pakietem karty Organizacje (5.1) | K |
| Źródła i testy | 5.3, 10.6, 13.2, 17.2; testy „Preferencje”, „Nasycenie”, „Zmiana formatu prasy”, „Konfiskata”, „Kolportaż w Organizacjach 0.68”, „Kampania 0.77”, „Prasa 0.77” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Zmienić format prasy (`party.press_format`) | cd 6 M; brak środków | −1 R; `party_journal` ↔ `popular`. Pierwsze przyjęcie formatu popularnego: Centrum +3 sprzeciwu | Popularny: efektywny zasięg +10, wiarygodność −5; przy efektywnym zasięgu ≥50 i opłaconym utrzymaniu +0,10 R/M sprzedaży | Z / P |
| Kampania o preferencje (`party.campaign`) | brak komórek albo tematu; brak środków | −1 R; zysk PPS `gain_pp` według 5.3: zasięg, zaufanie, spójność, nasycenie, `strategyFactor` | Licznik tematu w komórce na 6 M | Z / P |
| Kampania polemiczna (`party.campaign`, wariant) | brak adresata wskazanego w 4.2 | −1 R; głosy tylko z puli adresata | Adresat −2 relacji raz na kampanię | Z / P |
| Kampania przez związki i spotkania (`party.campaign`, wariant) | brak środków | −1 R; zasięg z właściwej branży, bez premii prasy | — | Z / P |
| Kampania mobilizacyjna (`party.turnout`) | brak środków | −1 R; frekwencja wskazanej komórki +0,04, do 0,90 | Wygasa po wyborach | Z / P |
| Śledztwo prasowe (`party.press_investigation`) | brak istniejącej sprawy i dowodów | −1 R; `press.credibility` +4; ujawniony fakt zapisany raz | Nie tworzy fikcyjnego skandalu | Z / P |

Kampania mobilizacyjna i śledztwo prasowe należą do tej karty (Z — 0.34). Śledztwo jest dostępne tylko przy prawdziwej sprawie i dowodach.

**Z — 1.77 (uwaga użytkownika i decyzja 1A z 11 XII 2026):** na karcie „Kampania” zamiast dwóch wspólnych kampanii o ziemię, osobno z PSL „Wyzwolenie” i z PSL „Piast”, jest jedna: „Ziemia dla chłopów, razem z partiami chłopskimi” (przy sojuszu robotniczo-włościańskim). Jej opis zaczyna się od zdania „Wspólne wiece z oboma PSL docierają do większej liczby chłopów niż nasza własna kampania.”, a stosunki z oboma PSL rosną o 2. Nowa kampania „Ziemia bez wykupu” jest dostępna zawsze: „Żądamy wywłaszczenia wielkich majątków bez odszkodowania.” Działa mocniej wśród chłopów niż „Ziemia dla chłopów”, a burżuazja i ziemiaństwo są jej bardziej przeciwne; Centrum PPS protestuje (+3), a prawica się niepokoi. Liczy się jako kampania o ziemię.

**Z — 0.77 (decyzje użytkownika z 8 X 2026):** karta dzieli się na dwie karty talii partii. „Kampania” (`polish_party_campaign`, `party.campaign`) ma pięć kampanii w sprawach — 8-godzinny dzień pracy, drożyzna, ziemia dla chłopów, obrona Republiki, praca i zasiłek dla bezrobotnych — każdą za 1 T i 1 R, przez zebrania, wiece i związki, naraz w kilku grupach z wagami 5.3, z szacunkiem na karcie; w ostatnich trzech miesiącach przed wyborami także wiece (`party.turnout`, +0,04 frekwencji robotników i grup charakteru partii). „Prasa” (`polish_party_media`) ma kampanię prasową w grupach formatu z połową zysku od wyborców głównego przeciwnika (`party.campaign`), reportaże (`party.press_reportage`, 1 R, zaufanie +3), otwartą dyskusję (`party.press_debate`, 0 R, sprzeciw frakcji −3), śledztwo i format. Tabela opcji powyżej opisuje stan do 0.76: polemika, kampania przez związki z wyborem tematu i mobilizacja wskazanej grupy nie są już opcjami kart (referencja 5.3, 10.6).

**Otwarte pytania:** brak.

**Z — 0.80 (decyzja 1A użytkownika z 20 X 2026):** kampanie opisane słowami — „bardzo popularna wśród…”, „nielubiana wśród…”, zmiana w nawiasie według ustawienia liczb — bez sumy w kraju; opcji „Wiece przed wyborami” nie ma na karcie (referencja 5.3).

### 5.4. Składki — `party.dues`

**Z — 1.68 (decyzja użytkownika 10 z 5 XII 2026):** każdy poziom składek powyżej albo poniżej 2 zmienia zbiórkę o pół kroku: waga składek to 2 + (składki − 2) × 0,5, czyli 1,5 / 2 / 2,5 / 3 przy składkach 1 / 2 / 3 / 4 (wcześniej 1 / 2 / 3 / 4). Utrata członków przy podwyżce i cel członkostwa bez zmian. Pomiar przypadku gracza (N_B i N_C, dwa ziarna, karta składek przy każdej okazji, mało wydatków): w I 1926 około 26–27 jednostek środków po podwyżkach zamiast 38–39 w 1.67, przy składkach 2 około 17.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922 | P |
| Koszt | 1 T, 0 R | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M | P |
| Wyjątek | — | — |
| Zapisuje | `dues` w granicach 1–4, na starcie 2; `apparatus.member_index`; od 0.56 kasa PPS + zbiórka | P |
| Odczytują | Miesięczne wpływy i cel członkostwa (13.1) | P |
| Co zostaje po karcie | Nic w agendzie; od 0.56 każda opcja od razu przynosi zbiórkę: składki × członkostwo/100, +25% za każdy poziom aparatu powyżej pierwszego (model z oryginału) | P |
| Obecny kod | Od 2.44 karty nie ma w grze: partia ma stałe roczne wpływy i wydatki (PL-CARDS-2.44). `polish_party_dues` (scena usunięta w 2.44) (etap 5, 0.46): składki 1–4; od 0.51 „utrzymać” za 1 T i odnowienie; od 0.56 każda opcja, także „utrzymać”, od razu zbiera składki, a miesięcznych wpływów i kosztów nie ma (`source/rules/polish_party.js`) | K |
| Źródła i testy | 13.1, 10.5, 17.2; testy „Składki”, „Cel członkostwa” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Podwyższyć | składki na poziomie 4 | Indeks członkostwa ×0,95, gdy płace realne <90 albo bezrobocie ≥8, a w innych warunkach ×0,98 | Zbiórka przy nowych składkach (od 0.56); cel członkostwa −5% za każdy poziom powyżej 2 | Z / P |
| Obniżyć | składki na poziomie 1 | Indeks członkostwa +2 punkty, najwyżej 150 | Zbiórka przy nowych składkach (od 0.56); cel członkostwa +5% przy poziomie 1 | Z / P |
| Utrzymać (`keep`) | — | Składki i członkostwo bez zmian; od 0.56 zbiórka przy obecnych składkach | Karta czeka 6 M jak po zmianie | Z |

„Utrzymać” to potwierdzenie obecnego poziomu: kosztuje akcję miesiąca i odnowienie 6 M, a od 0.56 przynosi zbiórkę jak w oryginale; odłożenie karty na rękę bez wyboru jest bezpłatne (Z — 0.51, zastępuje bezpłatne pozostawienie z 0.34). Strata członków nie przechodzi automatycznie na preferencje wyborcze (13.1).

**Otwarte pytania:** brak.

### 5.5. Zbiórka nadzwyczajna — `party.fundraise`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Agenda partii; od 0.57 zwykła karta talii Partia (wcześniej poza ręką) | P |
| Dostęp | Zawsze po upłynięciu odnowienia | P |
| Koszt | 1 T, 0 R | P |
| Limit wyboru | Jedno działanie | P |
| Odnowienie | cd 3 M | P |
| Wyjątek | — | — |
| Zapisuje | Kasa PPS +`dues*member_index/100` R, od 0.56 z dodatkiem aparatu (+25% za poziom powyżej 1) | P |
| Odczytują | — | — |
| Co zostaje po karcie | Nic; od 0.56 nie ma wpływu miesięcznego, więc zbiórki i karta Składki są stałymi źródłami pieniędzy | P |
| Obecny kod | Pozycja stałej karty `source/scenes/polish_party_agenda.scene.dry` (etap 5, 0.46): składki × członkostwo/100 R, odnowienie 3 M. Odziedziczona `source/scenes/party_affairs/fundraising.scene.dry` ma warunek `not polish_party_rules` | K |
| Źródła i testy | 13.1, 17.2; test „Brak gotówki” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Przeprowadzić zbiórkę (`party.fundraise`) | odnowienie | +`dues*member_index/100` R z dodatkiem aparatu; przy składkach 2, indeksie 100 i aparacie 1: +2 R | — | P |

**Otwarte pytania:** brak.

### 5.6. Rozbudowa aparatu — `party.apparatus`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Agenda partii; od 0.57 zwykła karta talii Partia (wcześniej poza ręką) | P |
| Dostęp | Poziom aparatu <4 | P |
| Koszt | 1 T, 2 R | P |
| Limit wyboru | Jedno działanie | P |
| Odnowienie | Brak w 17.2; kolejne poziomy można budować miesiąc po miesiącu | P |
| Wyjątek | — | — |
| Zapisuje | `apparatus.level` +1 | P |
| Odczytują | Miesięczne wpływy i utrzymanie (13.1) | P |
| Co zostaje po karcie | Od 0.56: każda zbiórka +25% za każdy poziom powyżej pierwszego; bez stałego kosztu | P |
| Obecny kod | Pozycja stałej karty `source/scenes/polish_party_agenda.scene.dry` (etap 5, 0.46): 2 R za kolejny poziom aparatu; od 0.56 aparat podnosi zbiórki (+25% za poziom) zamiast miesięcznych wpływów (M18) | K |
| Źródła i testy | 13.1, 17.2; testy „Zwrot aparatu”, „Otwarcia finansowe” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Rozbudować aparat (`party.apparatus`) | poziom 4; brak 2 R | −2 R; poziom +1 | Wpływy +0,15 × członkostwo/100 R/M i koszt +0,10 R/M. Przy pełnym członkostwie netto +0,05 R/M, zwrot po ok. 40 M (M18) | Z / P |

**Otwarte pytania:** brak.

### 5.7. Praca organizacyjna — `party.organize_without_funds`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Gwarantowane działanie poza ręką (4.4) | P |
| Dostęp | Zawsze | P |
| Koszt | 1 T, 0 R | P |
| Limit wyboru | Jedna branża związkowa albo komórki jednej wybranej klasy; bez prasy i TUR | Z / P |
| Odnowienie | Brak | P |
| Wyjątek | — | — |
| Zapisuje | Zasięg branży +2 albo `base_reach_pps` komórek wybranej klasy +2 | Z / P |
| Odczytują | Kampanie (5.3), cel członkostwa (13.1) | P |
| Co zostaje po karcie | Nic; fundusz nie rośnie | P |
| Obecny kod | Pozycja stałej karty `source/scenes/polish_party_agenda.scene.dry` (etap 5, 0.46): 1 T, 0 R, +2 zasięgu jednej branży albo bazy PPS w jednej klasie; dostępna także przy pustej kasie | K |
| Źródła i testy | 4.4, 17.2, 13.2; test „Brak gotówki” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Praca w branży związkowej (`party.organize_without_funds`) | — | Zasięg branży +2, do 100 | Mnożnik charakteru partii (4.5 katalogu), gdy branża należy do docelowego środowiska | Z / P |
| Praca w komórkach wybranej klasy (`party.organize_without_funds`) | — | `base_reach_pps` komórek tej klasy +2, do 100 | Mnożnik charakteru partii, gdy klasa należy do docelowego środowiska | Z / P |

Działanie jest darmowe, ale słabe. Przydaje się, gdy brakuje pieniędzy albo gdy PPS chce powoli budować zaplecze w nowym środowisku (Z — 0.34).

**Otwarte pytania:** brak.

**Z — 0.78 (decyzja 4A użytkownika z 8 X 2026):** w Agendzie są dwie opcje bez drugiej strony: praca w związkach (najsłabsza branża) i wśród naszych wyborców (grupy charakteru partii), z celem i zyskiem w podtytule (referencja 4.4).

### 5.8. Kurs TUR — `party.tur_course`

**Z — 1.89 (decyzja 13B z 13 XII 2026):** każdy kurs wymaga tylko działającego Towarzystwa; nie ma poziomów Towarzystwa.

**Z — 0.91 (decyzje użytkownika z 24 X 2026):** karta „Kursy TUR” (`polish_party_tur`) ma trzy kursy: „Poprowadź kurs obywatelski” (poziom 1, grupa charakteru partii), „Poprowadź kurs dla związkowców” (poziom 2, branża, która najmniej ufa partii: zaufanie +3, sprzeciw −4) i „Poprowadź kampanię oświatową w całym kraju” (poziom 3: robotnicy, chłopi i inteligencja). Kurs obywatelski i kampania oświatowa trwale podnoszą zaufanie do PPS w swoich grupach o 4, najwyżej do 70 z kursów; nie ma już premii kampanii, radykalizacji ani kursu przygotowania reformy. Koszt: akcja miesiąca i 1 R, dwa miesiące, następny kurs 4 M po starcie. Budowa na karcie Organizacje PPS: każdy poziom daje +5% do pracy organizatorów zamiast kadr. Referencja 13.2.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Agenda TUR po wykonaniu co najmniej poziomu 1; od 0.57 agenda partii jest zwykłą kartą talii Partia | P |
| Dostęp | Poziom TUR wymagany przez wybrany kurs | P |
| Koszt | 1 T, 1 R; program trwa 2 M finansowanego działania | P |
| Limit wyboru | Jeden kurs naraz | P |
| Odnowienie | Wspólne cd 4 M od rozpoczęcia kursu | P |
| Wyjątek | Kurs przerwany niedofinansowaniem czeka, zamiast nagradzać upływ czasu | P |
| Zapisuje | `tur.active_course`; po zakończeniu skutek kursu i wpis w `tur.prepared_campaigns` | P |
| Odczytują | Mnożnik kampanii 1,10 w objętej komórce (5.3); przygotowanie projektu (12.2) | P |
| Co zostaje po karcie | Zużywalny wpis kampanii albo przygotowany projekt | P |
| Obecny kod | Pozycja stałej karty `source/scenes/polish_party_agenda.scene.dry` (etap 5, 0.46): cztery kursy według poziomu TUR; kurs czeka w miesiącu bez finansowania, a ukończony daje jednorazową premię kampanii | K |
| Źródła i testy | 13.2, 17.2, 5.3; test „TUR” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Prawa obywatelskie i praktyka demokracji | brak poziomu 1; brak wskazanej komórki albo organizacji | −1 R; start kursu | Po 2 M: radykalizacja objętej komórki −3; następna kampania o demokracji w ciągu 6 M +0,10 do mnożnika, raz | P |
| Kadry związkowe i wyjaśnienie linii PPS | brak poziomu 2; branża nie przyjęła zakresu | −1 R; start kursu | Zaufanie branży +3, jej sprzeciw −4; bez nakazu poparcia innej linii | P |
| Przygotowanie reformy społecznej | brak poziomu 2; brak dużego, jeszcze nieuruchomionego projektu pracy, oświaty, mieszkalnictwa lub spółdzielczości | −1 R; start kursu | Pełne przygotowanie projektu (100) i wykonanie krótsze o 1 M, najmniej 1 M; raz na projekt; nie dotyczy D ani konstytucji | P |
| Ogólnokrajowa kampania edukacyjna | brak poziomu 3 | −1 R; start kursu | Jak kurs praw obywatelskich, w do trzech rozłącznych komórkach | P |

Budowę samego TUR (`party.tur`) opisuje 5.1 katalogu.

**Otwarte pytania:** brak.

**Z — 0.78 (decyzja 5A użytkownika z 8 X 2026):** kursy mają własną kartę „Kursy TUR” (`polish_party_tur`), dostępną, gdy TUR działa; każdy kurs to jedno kliknięcie z celem wybranym przez grę (referencja 13.2).

**Z — 0.80 (uwaga użytkownika z 20 X 2026):** w tekstach pełna nazwa „Towarzystwo Uniwersytetu Robotniczego”; skrót tylko w tytule karty „Kursy TUR” (referencja 13.2).

### 5.9. Uruchomienie spółdzielni — `party.cooperative`

**Z — 0.92 (decyzja użytkownika z 24 X 2026):** tej karty już nie ma. Jedną robotniczą spółdzielnię spożywców zakłada się od razu na karcie Organizacje PPS (5.1) za akcję miesiąca i 1 R; płaci ona połowę zasiłku strajkowego. Spółdzielni wiejskiej i ulgi nie ma. Referencja 13.2.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Agenda po przygotowaniu projektu w Organizacjach PPS (5.1 katalogu); od 0.57 agenda partii jest zwykłą kartą talii Partia | P |
| Dostęp | Przygotowany mały projekt z wskazanymi odbiorcami | P |
| Koszt | 1 T, 2 R | P |
| Limit wyboru | Jeden projekt | P |
| Odnowienie | Brak w 17.2 | P |
| Wyjątek | — | — |
| Zapisuje | Rekord w `cooperatives.projects`: odbiorcy, finansowanie, wykonanie, utrzymanie | P |
| Odczytują | Ulga odbiorców (13.2); utrzymanie 0,10 R/M (13.1) | P |
| Co zostaje po karcie | Działająca spółdzielnia kosztuje 0,10 R/M; bez publicznych B | P |
| Obecny kod | Pozycja stałej karty `source/scenes/polish_party_agenda.scene.dry` (etap 5, 0.46): uruchomienie przygotowanej spółdzielni za 2 R; działająca spółdzielnia jest wykonawcą wariantów spółdzielczych w `source/scenes/government_affairs/polish_gov_investment.scene.dry` i `source/scenes/government_affairs/polish_gov_agriculture.scene.dry` | K |
| Źródła i testy | 17.2, 13.1, 13.2, 12.4 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Uruchomić spółdzielnię (`party.cooperative`) | brak przygotowania; brak 2 R | −2 R; start działania | Ulga +1 dla odbiorców, dopóki działanie jest opłacone; suma ulg w komórce najwyżej 6 | Z / P |

Liczba spółdzielni nie ma osobnego limitu; ogranicza ją koszt oraz limit ulgi 6 w komórce (Z — 0.34).

**Otwarte pytania:** brak.

### 5.10. Kroki sprawy związkowej — `union.prepare`, `union.align`, `union.mediate`, `union.strike`

**Z — 1.92 (uwaga użytkownika 10 i decyzja 10A z 13 XII 2026):** gdy rząd odrzuci groźbę strajku, ta sama karta od razu mówi „Rząd odrzuca nasze warunki.” i ma dwie opcje: „Rozpoczynamy strajk” (zwykła strona strajku; strajk zaczyna się w tym samym miesiącu, a groźba i strajk to jedna decyzja miesiąca) i „Nie podejmujemy walki”, bez opisu związków i bez „Odłóż na rękę”. Karta nie wraca już do tego sporu, a wykorzystana groźba znika z karty (11A).

**Z — 1.89 (uwaga użytkownika z 13 XII 2026):** karta sporu płacowego mówi w jednym zdaniu, co spór wywołało, i dodaje: „W ich związkach przewodzą działacze PPS, więc to my decydujemy, czy podjąć walkę.” Gałęzie mają po jednej linijce („Przemysł: organizacja słaba, gotowość do walki duża, zaufanie do PPS średnie.”). Rząd i wpływy komunistów są w jednym zdaniu, a zyski wygranego strajku w opisie opcji strajku.

**Z — 1.87 (uwagi użytkownika i decyzja 1A z 13 XII 2026):** spór robotników rolnych przychodzi najwyżej raz w rozdziale: przy pierwszych żniwach (lipiec–sierpień), przy których związek robotników rolnych ma zasięg co najmniej 40. Gałąź, która w jednym z wcześniejszych strajków wywalczyła rady zakładowe, nie dostaje już celu „Płace, warunki pracy i rady zakładowe”; opcja jest wyszarzona z powodem. Przy sojuszu robotniczo-włościańskim karta sporu żniwnego ma opcję „Ugoda z pomocą ludowców” (koszt 0, decyzja miesiąca): przez dwa miesiące płace robotników rolnych rosną o połowę tego, co dałby wygrany strajk, zaufanie związku +2, stosunki z PSL „Wyzwolenie” +3.

**Z — 1.87 (uwaga użytkownika z 13 XII 2026):** strajk z celem „Dymisja rządu” obniża stosunki z partią premiera o 5, a gdy rządzi obóz Piłsudskiego przez BBWR, z BBWR i z Piłsudskim; opis celu i wynik mówią, że rząd jest wściekły.

**Z — 1.86 (uwagi użytkownika i decyzja 1A z 13 XII 2026):** strona strajku nie ma już strajku powszechnego. Komuniści, ochrona Milicji i strajk solidarnościowy to trzy opcje zaznaczane i odznaczane kliknięciem (□/■), każda z linią kosztu: komuniści 0, Milicja pół jednostki środków, strajk solidarnościowy zasiłek strajkowy dla jednej gałęzi więcej co miesiąc. Komuniści mogą do nas dołączyć od stosunków „chłodnych” (15), czyli nie przy „wrogich” i „lodowatych” (założenie: słowo użytkownika „słabe” nie jest stopniem skali gry). Zapis z trwającym strajkiem powszechnym zachowuje jego nacisk (PL-CARDS-1.86).

**Z — 1.73 (decyzja użytkownika 1A i uwagi 2 i 3 z 10 XII 2026):** karta sporu płacowego mówi najpierw, jaka jest sytuacja i co ją wywołało („Płace realne, czyli to, ile robotnik może kupić za swoją pensję, spadły do 75, ponieważ ceny rosną szybciej niż zarobki. Robotnicy w przemyśle i na kolei żądają podwyżek.”), potem, że w związkach klasowych tych branż prym wiodą działacze PPS, więc to my decydujemy, czy podjąć walkę; pod linijkami branż stoją wpływy komunistów wśród robotników i to, jak łatwo rząd ustąpi przed groźbą (albo że już ją odrzucił), a na końcu to, co możemy zrobić („Możemy wezwać do strajku, zagrozić strajkiem w nadziei, że rząd ustąpi od razu, albo nie podejmować walki.”). Opis „Rozpocznij strajk” mówi, że na następnej stronie wybierzemy cel strajku i zdecydujemy, czy strajkujemy razem z komunistami i czy Milicja ma chronić strajkujących. Rząd, który ustępuje przed groźbą, „przyjmuje nasze żądania: wyższe płace i lepsze warunki pracy”, a PPS, która przyjmuje ofertę w czasie strajku, „przyjmuje ofertę rządu: …”. Skutki bez zmian.

**Z — 1.71 (uwaga 8 i decyzje użytkownika 9A i 10B z 10 XII 2026):** karta sporu płacowego ma tytuł „Spór o płace w przemyśle i na kolei” (spór żniwny nadal „Spór robotników rolnych”); przyczyna kończy się na żądaniu („Robotnicy w przemyśle i na kolei żądają podwyżek.”, „…wyższej płacy i lepszych warunków.”) bez „i patrzą na PPS”; stan branż stoi w osobnych linijkach: „Przemysł — siła organizacji: słaba; gotowość do walki: duża; zaufanie do PPS: średnie”, siła słowami kart związkowych z 1.69.

**Z — 1.68 (decyzja użytkownika 6A z 5 XII 2026):** karta „Związek zawodowy ma żal do PPS” podaje miesiąc przyczyny (np. „o to, że w lipcu 1922 wezwało do zakończenia strajku bez wywalczonych warunków”) i mówi, że spór trwa najdłużej rok, a robotnicy branży „niechętnie idą za wezwaniami partii” (zamiast „gorzej słucha”). Przyczyna starsza niż 12 miesięcy wygasa na początku miesiąca (`expired`); sprzeciw i zaufanie branży zostają, a bez otwartej przyczyny karta znika z ręki.

**Z — 1.65 (decyzja użytkownika 2B z 5 XII 2026):** spór branży z kierownictwem nazywa się na karcie „Związek zawodowy ma żal do PPS” i mówi zwykłym zdaniem, która branża ma żal i o co (wezwanie do zakończenia strajku bez wywalczonych warunków, ugoda, na którą związek się nie zgadzał, strajkujący bez zasiłków), oraz że do końca sporu robotnicy tej branży gorzej słuchają wezwań partii. „Spotkaj się z działaczami związku” (dawna mediacja) odpowiada na wszystkie otwarte żale branży naraz (sprzeciw −8). Nowa opcja „Nie ustępuj” kończy spór bez kosztu akcji miesiąca, obniża zaufanie związku i nie zmniejsza sprzeciwu.

**Z — 1.85 (decyzje 7A i 8A z 13 XII 2026):** „Nie podejmuj walki” daje stosunki z partią premiera +3, a w sporze w przemyśle i na kolei także nacisk przemysłowców −3 („przemysłowcy są zadowoleni”); spór żniwny daje tylko stosunki z rządem, bo gra nie mierzy ziemian. Spór żniwny nie wymaga sojuszu robotniczo-chłopskiego: związek robotników rolnych prowadziła PPS (PL-UNIONS-FARM-LABOUR-1918-1922). Linia kosztu strajku jest krótsza: „Koszt: ćwierć jednostki środków na miesiąc strajku w każdej branży. Cel strajku oraz udział komunistów i Milicji wybierzemy na następnej stronie.”

**Z — 0.87 (decyzje użytkownika z 24 X 2026):** kroki zastąpiła karta „Związki zawodowe: spór” (`polish_union_agenda`): opisuje spór płacowy albo żniwny i daje trzy opcje — „Rozpocznij strajk” (strona strajku: cel, komuniści tak albo nie, ochrona Milicji, potem „Ogłoś strajk”, 1 T), „Zagroź strajkiem” (1 T: gotowość +15 i jedna runda rozmów) i „Nie podejmuj walki” (0 T: zaufanie −3); przy sporze branży z kierownictwem karta ma mediację. Oferta rządu przychodzi na pilnej karcie „Oferta rządu” (`polish_strike_offer`, 0 T: przyjąć, strajkować dalej, zakończyć bez ugody). Referencja 14.3.

**Z — 2.04 (decyzja użytkownika 13A z 20 XII 2026):** od rozdziału III opcja „strajkować dalej” na karcie „Oferta rządu”, gdy rząd nie składa oferty, a policja działa przeciw strajkującym, obniża zaufanie policji o 3 i mówi o tym (`PolishUnions.offerCardChoose`, PL-CARDS-2.04).

**Z — 2.06 (decyzja użytkownika 1A z 20 XII 2026):** w rozdziale III policja rządu obozu albo rządu prawicy rozbija nasze strajki po odrzuconej rundzie rozmów (profil `repress` w `PolishUnions.cabinetProfile`, jak Chjeno-Piast w rozdziale I), a od I 1934 robotnicy raz w roku stawiają nowe żądania płacowe, gdy płace są niskie albo niezadowolenie wysokie (`watchWages`), więc karta sporu wraca; rozbity strajk może otworzyć kartę rewolucji (9, PL-CARDS-2.06).

**Z — 2.08 (decyzje użytkownika N1B z jego uwagą, N2B, N3A, D1A i D2A z 26 XII 2026):** w rozdziale III od I 1934 każdy nasz strajk, który w następnym miesiącu jeszcze trwa albo został rozbity przez policję, a nie skończył się porozumieniem, może otworzyć kartę „Robotnicy chcą chwycić za broń”, pod każdym rządem oprócz naszego; po odmowie karta wraca przy następnym strajku (9, PL-CARDS-2.08).

**Z — 0.86 (decyzje użytkownika z 24 X 2026):** każdy miesiąc strajku kosztuje partię pół jednostki środków za każdą strajkującą branżę; bez pieniędzy połowa strajkujących odchodzi, a sprzeciw branży rośnie o 3. Robotnicy rolni strajkują tylko w lipcu i sierpniu, od zasięgu 40, z wagą 70 (referencja 14.1).

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Agenda konkretnej branży albo sporu; nie ma osobnej karty strategii związkowej. Od 0.57 karta „Związki zawodowe” jest zwykłą kartą talii Partia, gdy trwa spór albo jest jego przyczyna (płace realne <80, rozgoryczenie ≥60, otwarty spór z kierownictwem) | Z |
| Dostęp | Istniejąca branża; strajk wymaga celu, branży, roszczenia i planu zakończenia | P |
| Koszt | 1 T, 0 R za każdy krok | P |
| Limit wyboru | Jeden krok | P |
| Odnowienie | Uzgodnienie postulatów cd 2 M; pozostałe kroki bez odnowienia w 14.1 | P |
| Wyjątek | Charakter protestu wybiera wydarzenie strajkowe (9.8 katalogu), nie ta agenda | Z |
| Zapisuje | `UnionBranch.readiness`, `alignment`, `dissent`; rekord `Strike` | P |
| Odczytują | Potencjał akcji i ugoda (14.2–14.4); zgoda na ugodę (17.4) | P |
| Co zostaje po karcie | Strajk przechodzi fazy `prepared → negotiating → active → settlement_pending → ended`; każdy aktywny miesiąc pobiera fundusz | P |
| Obecny kod | Od 0.59 karta mówi, dlaczego jest w talii, objaśnia liczby i podaje następny krok każdej branży; od 0.57 zwykła karta talii (`PolishUnions.agendaCardAvailable`); wcześniej stała karta `source/scenes/polish_union_agenda.scene.dry` (etap 6, 0.47): trzy branże, a w każdej uzgodnienie postulatów ograniczonych albo szerokich, zebranie o linii strajku albo uzgodnionego końca, mediacja i rozpoczęcie protestu; każdy krok 1 T i 0 R. Po rozpoczęciu kroki strajku w `polish_strike_steps` (scena usunięta w 2.41). Reguły w `source/rules/polish_unions.js`. Odziedziczona `source/scenes/government_affairs/labor_affairs.scene.dry` wymaga SPD, a `source/scenes/events/unions_declare_independence.scene.dry` ma warunek `not polish_union_rules` | K |
| Źródła i testy | 14, 14.1, 14.2, 14.3, 17.2, 17.5; testy „Zgoda na ugodę”, „Groźba bez pieniędzy 0.86”, „Pełna oferta i czerwona linia” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Uzgodnić postulaty i koniec akcji (`union.prepare`) | cd 2 M | Gotowość branży +15; zapis celu i warunków zakończenia | Warunki zakończenia czyta ugoda (14.4–14.5) | P |
| Wspólne zebranie o linii politycznej (`union.align`) | brak przyjętego porozumienia | `alignment` wybranej linii +15 | Wyższy posłuch w wezwaniach (10.3) | P |
| Mediacja sporu z kierownictwem (`union.mediate`) | brak uzgodnionej konkretnej zmiany | Sprzeciw branży −8 | — | P |
| Rozpocząć protest (`union.strike`) | brak uzgodnionego celu | Rekord strajku | Koszty z funduszu branży co aktywny miesiąc (14.2) | P |

**Otwarte pytania:** brak.

## 6. Partia 3 — relacje, program, jedność i doradcy

Karty talii partyjnej, które budują kontakty, program gospodarczy i spójność kierownictwa. Do tego akcje doradców, kroki współpracy z komunistami i ocena sił bezpieczeństwa (8.1, 9.5, 10.1–10.9, 16.8.1, 17.2).

**Status partii:** przejrzana przez użytkownika 26 IX 2026; wszystkie pytania rozstrzygnięte w 0.35 (referencja 23.8).

**Z — 1.94 (projekt użytkownika w punkcie 9 z 13 XII 2026: „jak nie wystarczająco dobrze realizujemy program klasowy (albo rząd generalnie) to jest karta niezadowolenia związków i możemy się ustosunkować”):** gdy PPS jest w gabinecie, związki klasowe mają ukryte niezadowolenie. Co miesiąc rośnie o 1, o 2 więcej przy spadku płac realnych i przy wzroście bezrobocia; rośnie o 10 przy cięciu zasiłku, o 8 przy podatkach pośrednich i o 10 przy rozkazie zakończenia strajku. Spada o 10 przy ustawie albo programie robotniczym PPS i przy spełnionym strajku, o 5 przy arbitrażu, a poza rządem o 5 co miesiąc. Od 50 przychodzi pilna karta talii rządowej „Związki są niezadowolone” (`polish_gov_union_mood`), bez terminu: „Rozmowy z kierownictwem związków” (1 jednostka środków, niezadowolenie −20), „Podwyżki w przedsiębiorstwach państwowych” (1 jednostka budżetu, −35, niezadowolenie przemysłowców wzrasta o 5) albo „Nie reagujemy” (zaufanie wszystkich związków −5, komuniści zyskują w związkach, niezadowolenie Lewicy PPS wzrasta o 5; za drugim i każdym kolejnym razem część robotników odwraca się od PPS). Po odpowiedzi karta odpoczywa trzy miesiące. W pomiarze rządu centrolewicy karta przyszła po 14–20 miesiącach rządzenia, a potem co około pół roku.

**Z — 1.12 (decyzja 7A z 8 XI 2026):** gdy PPS jest w gabinecie, spór o płace (sprawa płacowa i żniwna) nie przychodzi na tę kartę; związki strajkują same, a rząd odpowiada na pilnej karcie talii rządowej `polish_gov_strike` „Strajk: odpowiedź rządu” bez kosztu akcji: spełnij żądania (1 B), arbitraż (połowa podwyżki), nakaz zakończenia (narzucone zakończenie, Lewica +6) albo nic (strajk trwa, karta wraca; po trzech miesiącach strajk upada). Spór branży z kierownictwem PPS zostaje na tej karcie (referencja 23.85).

### 6.1. Stosunki z partiami — `party.outreach`

**Z — 1.94 (decyzja użytkownika 5A „ale nie za ostro też” z 13 XII 2026):** stosunki z partiami same wracają w stronę stanu z 1922 roku: co dwa miesiące o 1 punkt, tylko gdy różnica przekracza 10 punktów; Kościół i Piłsudski nie wracają. W miesiącu przed wyborami stosunki z partiami spoza naszej listy spadają o 5, a z partnerami na liście rosną o 3. Rząd centrolewicy w rozdziale I wymaga stosunków co najmniej 65 z PSL „Wyzwolenie”, PSL „Piast” i NPR, więc trzeba je co jakiś czas podtrzymywać rozmowami.

**Z — 2.07 (decyzje użytkownika M1B i M3 z jego uwagami z 26 XII 2026; konspekt rozdziałów III–IV, §5, „Wdrożone w 2.07”):** od rozdziału III talia Partia ma kartę „Międzynarodówka” (`party_affairs/polish_party_international`), raz na rok od II 1931: „Płacimy składki i wysyłamy delegatów” (1 jednostka środków, decyzja miesiąca), jeden kontakt z socjalistami innego kraju, za każdym razem inny i nigdy powtórzony (uwaga użytkownika z 26 XII 2026; Austria: nauka organizowania oddziałów do I 1934 albo uciekinierzy od II 1934 tylko z PPS w rządzie; skandynawscy socjaldemokraci od 1933; belgijscy socjaliści od I 1934; brytyjscy związkowcy; wzajemna pomoc z socjalistami czechosłowackimi do IX 1933; niemieccy socjaliści na wygnaniu od III 1933; za 1 jednostkę środków i decyzję miesiąca), albo „Nie zajmujemy się tym teraz” (niezadowolenie Centrum −2). Stosunki z Międzynarodówką są ukryte i nie stoją na liście stosunków (`PolishSecurity.lsiCardChoose`, PL-CARDS-2.07).

**Z — 1.89 (uwagi użytkownika i decyzje 3B i 4A z 13 XII 2026):** karta „Rozmowy z innymi partiami” należy do talii Parlament. Po rozmowie odpoczywa cztery miesiące, a odpoczywająca karta nie otwiera talii. W 26 kampaniach rozdziału I talia Parlament była zamknięta w 602 z 1264 miesięcy w 1.88 i w żadnym w 1.89. Wstęp karty „Kontakt z KPP” to słowa użytkownika: „Komuniści w związkach zawodowych szukają pól do współpracy. Nawiązanie kontaktu z KPP pozwoli nam na współpracę przy akcjach strajkowych oraz w Sejmie.” Dopóki kontakt trwa, posłowie KPP głosują za projektami PPS (nie rządu). Odmowa nie mówi już, że decyzja miesiąca zostaje wolna, a karta wraca po dwóch latach.

**Z — 1.90 (uwaga użytkownika i decyzja 8A z 13 XII 2026):** list pasterski przychodzi najwyżej raz na dwa lata, także ten po naszej kampanii przeciw władzy duchowieństwa nad szkołą.

**Z — 1.79 (prośba użytkownika i decyzje A, B, C2, D i F z 12 XII 2026):** stosunki z Kościołem katolickim są jedną ze skal stosunków (0–100, na starcie 30, zakładka „Partia” i Biblioteka); każda ich zmiana przesuwa o połowę stosunki z chadecją. Karta „Rozmowy z innymi partiami” ma opcję „Rozmowy z biskupami” (decyzja miesiąca, +4, a od 70 +2, raz na trzy miesiące; sprzeciw Lewicy PPS +2). Stosunki zmieniają też obie karty „Konkordat”, pogrzeb Niewiadomskiego, „Prawica na ulicach”, karty resortów „Oświata” i „Prawo i rodzina”, wniosek „Rozdział Kościoła od państwa” i karty ustaw o szkole świeckiej i przerwaniu ciąży. Poniżej 25 ambona przed wyborami odbiera PPS głosy polskich chłopów i drobnomieszczaństwa, poniżej 20 biskupi mogą wydać „List pasterski” (pilna karta w talii Partia, najwyżej raz w roku). Od 60: ambona milczy przed wyborami (A), chadecja i jej związki chętniej popierają nasze ustawy socjalne i strajki (B), kampanie mocniej trafiają do polskich chłopów i drobnomieszczaństwa (C2), karta „Konkordat” ma opcję poparcia za szybką parcelację ziemi kościelnej, która daje reformie rolnej więcej ziemi i zdejmuje zasadniczy sprzeciw PSL „Piast” (D), a sprzeciw Lewicy PPS rośnie co trzy miesiące (F). Źródła i wartości: `PL-CARDS-1.79`.

**Z — 1.69 (decyzja użytkownika 2A z 9 XII 2026):** wstęp karty „Kontakt z KPP” to słowa użytkownika: „Komuniści ze związków zawodowych szukają pól do współpracy z nami. Stały kontakt z KPP pozwoli im w pełni współpracować przy naszych strajkach.”; powód wyszarzenia brzmi „Nasze stosunki z KPP są zbyt chłodne.”. Nowa opcja „Nie podejmuj kontaktu” kosztuje 0, nie zużywa decyzji miesiąca, niczego nie zmienia, a karta wraca po sześciu miesiącach (`CARD_REST_MONTHS`).

**Z — 1.65 (decyzje użytkownika 7, 7a, 7b i 7c A z 5 XII 2026):** karta „Rozmowy z innymi partiami” prowadzi rozmowy z grupami partnerów: „Rozmowy z lewicą parlamentarną” (PSL Wyzwolenie i NPR), „Rozmowy z PSL Piast”, „Rozmowy z prawicą” (chadecja i endecja), „Rozmowy z klubami mniejszości narodowych”, „Rozmowy z komunistami” (dawna współpraca z komunistami) i „Rozmowy z BBWR” albo „z ZNR”, gdy ugrupowanie obozu Piłsudskiego już istnieje. Jedna rozmowa daje +4, a od 70 +2, każdej partii grupy, która ma posłów; rozmowa z ugrupowaniem obozu poprawia tylko stosunki z Piłsudskim. Odnowienie to 3 miesiące na grupę. Otwarcie kontaktu z KPP zeszło z tej karty na osobną jednorazową kartę talii partyjnej „Kontakt z KPP” (`polish_party_kpp_contact`) z tym samym skutkiem. Dawne opcje pojedynczych partnerów zostają w scenie tylko dla starych zapisów.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Partner z aktualnego składu: Wyzwolenie, Piast, NPR, PSChD albo inny dopuszczony; KPP dopiero po otwarciu kanału (9.5) | Z / P |
| Koszt | 1 T, 0 R | P |
| Limit wyboru | 1 partner | Z |
| Odnowienie | cd 3 M dla tego partnera | P |
| Wyjątek | — | — |
| Zapisuje | Relacja PPS z partnerem, 0–100 | P |
| Odczytują | Ocena ofert (8.3, waga 0,25); bramki list (6.5) i gabinetów (8.6); progi 10/20/30/50 z KPP (9.5–9.6) | P |
| Co zostaje po karcie | Nic; bez deklaracji głosowania, stanowisk i list. Podpisanie oferty pozostaje parlamentarne | Z |
| Obecny kod | `source/scenes/party_affairs/inter_party_relationships.scene.dry`: karta „Talks with Other Parties” według tej tabeli (etap 3, 0.44): jeden partner, +4 albo +2 od 70, odnowienie 3 M na partnera, bez R i bez zmian frakcji, kontakt z KPP. Reguły w `source/rules/polish_government.js`. Dawny roboczy `parliament.outreach` zastępuje `party.outreach` (17.2) | K |
| Źródła i testy | 8.1, 9.5, 10.5, 17.2; testy „Droga do KPP”, „Wrogość a kanał” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Rozmowa z partnerem (`party.outreach`) | cd 3 M dla tego partnera; KPP bez otwartego kanału | Relacja +4, a od 70: +2 | Relacja działa w ocenach ofert i bramkach list oraz gabinetów | Z / P |
| Otworzyć kontakt z KPP (`kpp.contact`) | relacja z KPP <10; kanał już otwarty | `contact_open=true`; relacja +4 | Od następnego miesiąca rozmowy obejmują KPP; dalsze kroki w agendzie „Współpraca z KPP” (6.7 katalogu). Droga: lekka koordynacja po 3 akcjach, pełna po 5 (M17) | Z / P |

**Otwarte pytania:** brak.

### 6.2. Program gospodarczy — `party.economic_program`

**Z — 1.66 (decyzja użytkownika 6A z 5 XII 2026): karta wycofana razem ze skutkami.** Nie wchodzi do talii (`PolishParty.programmeAvailable` zwraca fałsz), kampanie nie mają premii 10% w grupach, którym program służył, a wyborcy nie reagują na zgodne i sprzeczne z programem środki rządu (`PolishProjects.programmeOf` zwraca pustą listę). Agenda partii nie pokazuje priorytetów. Program zapisany w starej grze nie działa. Karta „Na kogo stawiamy” zachowuje własną premię kampanii. Scena i tabela poniżej zostają tylko jako zapis.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Od stycznia 1922 | P |
| Koszt | 1 T, 0 R | P |
| Limit wyboru | Zestaw 0–3 z sześciu priorytetów w jednej transakcji (od 0.56; wcześniej pięciu); bez programu pusty zestaw jest niedostępny | Z |
| Odnowienie | cd 6 M | P |
| Wyjątek | Doraźne osłony i wymagane odpowiedzi są dostępne także poza listą priorytetów | P |
| Zapisuje | `S.actors.pps.strategy.economic_priorities`, zbiór; na starcie pusty | P |
| Odczytują | Od 0.57 kampanie PPS (×1,10 w grupach priorytetów) i reakcje wyborców na zgodne i sprzeczne działania (+1/−1 pp; `PolishProjects.PROGRAMME_LINKS`); agenda przygotowania projektów (12.2), oceny ofert i obietnice ich nie czytają (referencja 23.29) | P |
| Co zostaje po karcie | Przyjęte priorytety trafiają do agendy jako dostępne przygotowanie, każde z kosztami 12.2 | P |
| Obecny kod | Od 0.57 pierwsza strona: obecny program, jego skutki, ostatnie reakcje oraz „Zatwierdź obecny program: [lista]” albo „Zmień program”; menu przyjmuje tylko zmieniony zestaw. `polish_party_economic_program` (scena usunięta w 2.41) (etap 5, 0.46): do trzech z sześciu priorytetów (od 0.56: „Reforma rolna i modernizacja wsi” zamiast programu agrarno-robotniczego, szósty priorytet „Spółdzielczość i mieszkania”, zdanie opisu pod każdym, etykieta „Obecny program” przy priorytetach, bez programu pusty zestaw niedostępny); od 0.51 ten sam zestaw można potwierdzić za 1 T bez skutków; nie wprowadza reformy. Odziedziczona `source/scenes/party_affairs/crisis_program.scene.dry` zależy od niemieckich pól i nie pojawia się w polskiej talii | K |
| Źródła i testy | 10.5, 12.2, 17.2; test „Program gospodarczy” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Stabilizacja z osłonami (`stabilisation_with_protection`) | czwarty element zestawu | Zapis priorytetu | Wariant tolerowania Grabskiego i osłony płac oraz bezrobotnych (9.7) | Z / P |
| Roboty publiczne i zatrudnienie (`public_works`) | czwarty element zestawu | Zapis priorytetu | Projekt pracy i inwestycji; później finansowanie i wykonawca | Z / P |
| Podatki majątkowe i kapitał na inwestycje (`wealth_and_investment`) | czwarty element zestawu | Zapis priorytetu | Wybór instrumentu z 11.9; deklaracja nie dodaje B | Z / P |
| Uspołecznienie wybranych przedsiębiorstw (`socialisation`) | czwarty element zestawu | Zapis priorytetu | Przygotowanie zakresu przejęć, rekompensat i zarządzania | Z / P |
| Reforma rolna i modernizacja wsi (`agrarian_labour`) | czwarty element zestawu | Zapis priorytetu | Wariant parcelacji, modernizacji albo ochrony pracy rolnej (12.6) | Z / P |
| Spółdzielczość i mieszkania (`cooperatives_housing`) | czwarty element zestawu | Zapis priorytetu | Spółdzielnie spożywców i drobnych gospodarzy, kredyt przez spółdzielnie i mieszkania spółdzielcze (od 0.56) | Z / P |
| Pusty zestaw | — (przy pustym obecnym zestawie: potwierdzenie za 1 T, bez skutków) | Świadome wycofanie priorytetów, bez nagrody | Nie kasuje ukończonej ustawy, wydatku ani podpisanej obietnicy | Z |

Zatwierdzić można także zestaw równy obecnemu: to potwierdzenie za 1 T i odnowienie 6 M, bez innych skutków; odłożenie karty na rękę bez zatwierdzenia jest bezpłatne (Z — 0.51, zastępuje Z — 0.35). Ponowne wybranie istniejącego priorytetu nie daje postępu projektu. Zestaw może łączyć stabilizację i roboty publiczne; o zgodności decydują finansowanie i zakres oferty.

**Otwarte pytania:** brak.

### 6.3. Jedność i kierownictwo — `party.unity`

**Z — 1.76 (uwaga użytkownika z 10 XII 2026, „nie powinno być dwóch na raz”):** karta mówi o jednej frakcji naraz — najpierw o tej, która już stanowczo żąda, potem o tej z żądaniem, potem o najbardziej niezadowolonej. Opcje dotyczą tylko jej, a „Nie reaguj” podnosi jej niezadowolenie (+5), gdy pozostałe frakcje stają za kierownictwem (−3 każda). Inna niezadowolona frakcja przychodzi na tej karcie w następnym miesiącu.

**Z — 1.74 (decyzja użytkownika 2A i uwagi z 10 XII 2026):** opcji „Idź w zaparte” już nie ma; „Nie reaguj” ma jej skutki — każda niezadowolona frakcja +5, każda spokojna −3 („Kierownictwo odrzuca żądanie: niezadowolenie frakcji rośnie (+5), ale pozostałe frakcje stają za kierownictwem (−3 każda).”, a gdy frakcja nie ma żądania, „Kierownictwo nie reaguje: …”) — i nadal nie zabiera decyzji miesiąca. Ustępstwo (Koszt: 0, frakcja −8, bez dopisku o czterech miesiącach) jest tylko wobec frakcji z żądaniem, a opis kończy się zdaniem „Możemy zadowolić frakcję ustępstwem, zanim niezadowolenie zamieni się w otwarty bunt.”; frakcję bez żądania można „Przekonać” za 1 jednostkę środków (frakcja −8, decyzja miesiąca), a opis mówi „Możemy przekonać frakcję, zanim niezadowolenie zamieni się w otwarty bunt.”. Strona miesiąca nie pokazuje już zdania „Charakterystyka: zaczyna działać …”.

**Z — 1.67 (decyzje użytkownika 10a A i 10d A z 5 XII 2026), dla wszystkich trzech frakcji:** „Ustępstwo wobec …” nie kosztuje środków (Koszt: 0; frakcja −8), a kolejne ustępstwo wobec tej samej frakcji jest możliwe za cztery miesiące, tak jak karta wraca po odpoczynku. Opcja „Przekonaj …, by poczekało” zeszła z karty; sprawa odroczona w starej grze nadal czeka do swojej daty. Nowa „Idź w zaparte wobec …” (Koszt: 0, zużywa decyzję miesiąca): kierownictwo odrzuca żądanie, sprzeciw tej frakcji +5, pozostałych −3 każda. Nowa „Nie reaguj” (Koszt: 0): nic się nie zmienia, decyzja miesiąca zostaje wolna, a karta odpoczywa cztery miesiące. „Usuń część frakcji” bez zmian.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór | Z |
| Dostęp | Tylko gdy któraś frakcja ma sprzeciw ≥30 albo kanał z KPP jest otwarty | Z / P |
| Koszt | Zależnie od opcji: ustępstwo dla frakcji 1 T i 1 R; linia współpracy z KPP 1 T, 0 R; odroczenie 1 T, 0 R; czystka 1 T i 1 R | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | Ustępstwo cd 3 M; linia współpracy z KPP cd 6 M; odroczenie raz na sprawę; czystka cd 12 M | P |
| Wyjątek | — | — |
| Zapisuje | Siła i sprzeciw frakcji; `S.faction_cases`, w tym termin odroczenia; `pps_internal_acceptance` przy kompromisie w sprawie komunistów | P |
| Odczytują | Spójność (10.1), posłuch (10.3), E3 (10.2), współpraca z KPP (9.5–9.6) | P |
| Co zostaje po karcie | Zamknięta, odroczona albo nadal otwarta sprawa frakcji; przy czystce manifest odejścia | P |
| Obecny kod | `source/scenes/party_affairs/polish_party_unity.scene.dry` (etap 5, 0.46): w puli przy sprzeciwie frakcji ≥ 30 albo przy otwartym kanale z KPP; ustępstwo, linia współpracy z KPP, odroczenie sprawy frakcji i czystka (6.4 katalogu). Odziedziczona `source/scenes/party_affairs/party_disunity.scene.dry` ma warunek `not polish_party_rules` | K |
| Źródła i testy | 10.1, 10.2, 10.5, 10.9, 9.5, 17.2; testy „Kompromis w PPS”, „Akceptacja a KPP”, „Czystka”, „Odroczenie sprawy frakcji”, „Dwa warianty kompromisu”, „Dostęp karty Jedność” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Kompromis: ustępstwo dla jednej frakcji (`party.faction_conference`) | brak ustępstwa zgodnego z profilem frakcji; brak 1 R; cd 3 M | −1 R; sprzeciw tej frakcji −8 | — | Z / P |
| Kompromis: linia współpracy z komunistami | kanał z KPP zamknięty; cd 6 M | +15 poparcia układu w każdej frakcji (`pps_internal_acceptance`, start 50) | Od 60: brak kary Centrum w 9.6 i spełniona jedna z bramek trwałego frontu (M13) | Z / P |
| Przekonać do odroczenia | brak konkretnego żądania frakcji; sprzeciw <45; sprawa już raz odroczona | Sprawa odroczona o 3 M; sprzeciw bez zmian | Przez 3 M ta sprawa nie wywołuje E3, potem wraca | Z / P |
| Usunąć część frakcji (`party.faction_expulsion`) | warunki 10.9 | Zob. 6.4 katalogu | — | Z / P |

Nie ma zwykłego „Utrzymać linię”; w kryzysie E3 utrzymanie linii zostaje odpowiedzią (9.10 katalogu). Zmiana doradców jest osobną kartą (6.5 katalogu). Zasady od 0.35.

**Otwarte pytania:** brak.

**Z — 0.79 (decyzja 8A użytkownika z 14 X 2026):** karta mówi, która frakcja jest niezadowolona, czego chce i co grozi, i pokazuje tylko pasujące opcje; spokojne frakcje w jednym zdaniu (referencja 10.2).

**Z — 1.98 (konspekt rozdziałów III–IV, §3.5):** w rozdziale III, gdy związki mają zasięg 60 w dwóch z trzech branż, w partii powstaje czwarta frakcja, związkowcy (siła 12, niezadowolenie 10). Karta obejmuje ich tak jak inne frakcje: „Ustępstwo wobec związkowców”, „Przekonaj związkowców” i „Usuń z partii część związkowców”. W rozdziałach I i II nic się nie zmienia.

**Z — 2.09 (decyzje użytkownika L3A z jego uwagą i F1A–F6A z 26 XII 2026; konspekt rozdziałów III–IV, §5, „Wdrożone w 2.09”):** gdy PSL „Wyzwolenie” wejdzie do PPS, w partii powstaje frakcja „Chłopi” (w opisach „chłopi z PPS”). Jej siła to udział dawnych posłów „Wyzwolenia” w naszym klubie, najwyżej 40 (decyzja użytkownika z 27 XII 2026), a pozostałe frakcje tracą siłę w tej samej proporcji; niezadowolenie zaczyna od 10. Karta obejmuje ją tak jak inne frakcje: ustępstwo, przekonywanie i usunięcie części frakcji. Chłopi nie mają miejsca w CKW i nie wystawiają kandydata na prezydenta. Niezadowolenie chłopów wzrasta po porozumieniu z KPP (+8), po zmianie linii na rady robotnicze, sympatię do ZSRR albo partię robotników (+3), po pakcie z Lewiatanem (+5) i po wizji Polski rad albo Polski na wzór sowiecki w czasie czynu rewolucyjnego (+8). Spada po uchwaleniu reformy rolnej (−5, wywłaszczenie bez odszkodowania −8), po kampanii o ziemię (−2) i po wizji republiki ludowej (−3). Co miesiąc działający biegun „Partia robotników i chłopów” obniża je o 1, a biegun „Partia miast” podnosi o 1; stosunki z „Piastem” co najmniej 60 obniżają je o 0,5, a poniżej 30 podnoszą o 0,5. Frakcja co miesiąc przesuwa skalę „Podstawa” w stronę „Partii robotników i chłopów” (0,5). Gdy chłopi odchodzą w rozłamie albo zostają usunięci, odtwarzają PSL „Wyzwolenie”: zabierają swoich posłów i wyborców w proporcji do części frakcji, która odchodzi, a stosunki z „Wyzwoleniem” spadają o 15. Rozłam chłopów jest jeden i całkowity (PL-CARDS-2.09).

### 6.4. Usunięcie części frakcji — `party.faction_expulsion`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Opcja karty Jedność i kierownictwo albo agenda sporu | Z |
| Dostęp | Frakcja ma dodatnią siłę i `dissent ≥ max(30, 100*Q.dissent)` | P |
| Koszt | 1 T, 1 R | P |
| Limit wyboru | 1 wskazana frakcja | Z |
| Odnowienie | Wspólne cd 12 M | P |
| Wyjątek | Rozłam i czystka nie mogą drugi raz usunąć tej samej osoby | P |
| Zapisuje | `S.faction_cases` (`resolution=expulsion`, `departure_manifest_id`); siły i sprzeciw frakcji, `member_index`, preferencje PPS, `faction_seats` | P |
| Odczytują | Spójność (10.1); większość własnego gabinetu po odejściu posłów | P |
| Co zostaje po karcie | Posłowie zachowują mandaty w innym klubie albo jako niezrzeszeni; podpisane zobowiązania zostają | Z |
| Obecny kod | Opcja czystki w `source/scenes/party_affairs/polish_party_unity.scene.dry` (etap 5, 0.46): 1 T, 1 R, wspólne odnowienie 12 M, bramka `max(30, sprzeciw partii)`; odejście tym samym rachunkiem co rozłam E3 w `source/rules/polish_party.js` | K |
| Źródła i testy | 10.9, 10.2, 17.2; testy „Czystka”, „Rozłam i czystka”, „Zamrożeni posłowie” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Usunąć 25% zaplecza wskazanej frakcji | warunek sprzeciwu niespełniony; brak 1 R | Udział odchodzących = 0,25 × siła/100; siła ×0,75 i jedna normalizacja; sprzeciw frakcji −15; członkostwo i preferencje PPS ×(1 − udział); głosy do rywala z manifestu albo `other`; 25% posłów frakcji, zaokrąglone raz | Doradcy wskazani w rosterze odchodzą bez dodatkowej kary odwołania; Milicja i związki tracą tylko ludzi wskazanych w manifeście | Z / P |

Przykład z 10.9: frakcja o sile 20 ma potem ok. 15,79 siły; PPS traci 5% poparcia; sprzeciw spada np. z 60 do 45.

**Otwarte pytania:** brak.

### 6.5. Zmiana doradców — `party.advisors`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Partia, zwykły dobór; osobna karta (od 0.35) | Z |
| Dostęp | Osoby dostępne według dat profili; trzy aktywne miejsca | Z / P |
| Koszt | 1 T | P |
| Limit wyboru | Jedna końcowa obsada trzech miejsc w jednej transakcji; od 0.76 zatwierdzenie wymaga trzech osób, chyba że do wyboru zostało mniej | P |
| Odnowienie | cd 6 M; nie resetuje odnowienia akcji doradców | P |
| Wyjątek | — | — |
| Zapisuje | Aktywne miejsca, `appointed_once`, siły i sprzeciw frakcji | P |
| Odczytują | Akcje doradców (6.6 katalogu), spójność (10.1) | P |
| Co zostaje po karcie | Nic w agendzie | P |
| Obecny kod | `source/scenes/party_affairs/polish_party_advisers.scene.dry` (etap 5, 0.46): jedna końcowa obsada do trzech osób, 1 T, odnowienie 6 M, bez resetu odnowienia akcji; od 0.52 karta nazywa się „Zmiana składu Centralnego Komitetu Wykonawczego” (ang. „Change the Central Executive Committee”); w rozdziale 1 bez Próchnika, Drobnera i Dubois. Odziedziczona `source/scenes/party_affairs/shuffle_leadership.scene.dry` ma warunek `not polish_party_rules`; `source/scenes/advisors/shuffle_leadership_pinned.scene.dry` jest niewidoczna. Od 0.75 (uwaga użytkownika z 8 X 2026) strona „Nowy skład CKW” pokazuje przy każdym kandydacie portret jego karty CKW, pogrubioną frakcję, biogram do 1922 r. ze źródłami, jego akcje w grze i stan wyboru | K |
| Źródła i testy | 10.4.2, 10.5, 17.2; testy „Nowe powołanie”, „Start i odwołanie”, „Nowy skład CKW 0.75” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Pierwsze powołanie dostępnej osoby | brak wolnego miejsca w końcowej obsadzie | Frakcja osoby: +5 surowej siły, potem normalizacja; −5 sprzeciwu, do 0 | — | Z / P |
| Odwołanie aktywnego doradcy | — | Frakcja osoby: +5 sprzeciwu, do 99 | — | Z / P |
| Ponowne powołanie tej samej osoby | — | Bez ponownej premii | — | P |

Początkowi doradcy Daszyński, Pużak i Perl są oznaczeni jako już powołani, bez premii wstecz. Pozorne odwołanie i ponowne dodanie tej samej osoby w jednym menu niczego nie daje.

**Otwarte pytania:** brak.

**Z — 0.78 (uwaga użytkownika z 8 X 2026):** „Zatwierdź skład CKW” przyjmuje też obecny skład: bez kosztu, bez zmian frakcji; karta schodzi z ręki i odpoczywa 3 M (referencja 10.4.2).

**Z — 1.98 (konspekt rozdziałów III–IV, §3.5):** gdy istnieją związkowcy, karta ma opcję „Kandydat związkowców” z pięcioma kandydatami: Zygmunt Żuławski, Jan Kwapiński, Adam Kuryłowicz, Jan Stańczyk i Antoni Szczerkowski. Wybór działa jak u innych frakcji.

### 6.6. Akcje doradców — `advisor.*`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Menu doradców, poza ręką | Z |
| Dostęp | Aktywny doradca w jednym z trzech miejsc i warunki jego akcji | Z / P |
| Koszt | 0 T; R według akcji: 0 albo 1 | P |
| Limit wyboru | Jedna akcja | P |
| Odnowienie | Wspólne cd 6 M dla wszystkich doradców (`S.cooldowns.advisor_action`) | P |
| Wyjątek | Przekierowanie do karty rządowej wykonuje jeden krok za 0 T i zużywa wspólne odnowienie (10.4.4) | P |
| Zapisuje | Według akcji; czasowe modyfikatory w `S.advisors.effects` | P |
| Odczytują | — | — |
| Co zostaje po karcie | Efekty na 6 M wygasają; zamknięcie podglądu nic nie pobiera; odmowa z braku środków nie zużywa doradcy | P |
| Obecny kod | Pliki osób w `source/scenes/advisors/` (etap 5, 0.46): akcje z 10.4.3 przez `PolishParty.advisorAction` w `source/rules/polish_party.js`, 0 T, własne R, wspólne odnowienie 6 M. Arciszewski, Moraczewski i Czapiński otwierają karty rządowe z jednym krokiem za 0 T (Czapiński: Skarb, a od etapu 6, 0.47, także Przemysł dla własności publicznej i reprezentacji, gdy dana opcja jest wykonalna); karta otwarta przez doradcę ma zamknięcie w trybie doradcy. Próchnik, Drobner i Dubois mają tylko powrót (kontynuacja). Żadna scena doradcy nie zapisuje `pro_republic`. Od etapu 8 (0.49, decyzja 5A) warunkowe tolerowanie Ziemięckiego jest dostępne przy poparciu z zewnątrz, na podstawie umowy, mniejszościowego gabinetu Śliwińskiego albo Piłsudskiego; wcześniej żaden gabinet nie miał tego profilu | K |
| Źródła i testy | 10.4.2, 10.4.3, 10.4.4, 10.4.5; testy „Pużak”, „Jedno przekierowanie”, „Brak resortu”, „Piłsudczycy”, „Miasta i klasy”, „Efekty czasowe”, „KPP i Lewica”, „Późni doradcy”, „Doradca” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| A1 Daszyński: Parliamentary Compromise (`advisor.daszynski.parliamentary_compromise`) | — | 0 R; relacje: Piast +5, NPR +5, PSChD +4 | Tolerowanie nadal wymaga kandydata, programu i poparcia | Z / P |
| A1 Daszyński: Broker a Coalition (`advisor.daszynski.broker_coalition`) | brak koalicji i negocjacji szerokiego gabinetu | 0 R; jeden tryb: napięcie każdej aktywnej umowy gabinetowej −10 albo +5 do oceny jednej oferty szerokiego gabinetu | Bonus wygasa po rozstrzygnięciu oferty albo po 6 M; bez obejścia bramki kryzysu | Z / P |
| A2 Pużak: Party Discipline (`advisor.puzak.party_discipline`) | — | 0 R; każda frakcja −12 sprzeciwu, do 0 | Nie usuwa przyczyn przyszłych przyrostów | Z / P |
| A2 Pużak: Mobilize the Organization (`advisor.puzak.mobilize_organization`) | brak 1 R | −1 R; `base_reach_pps` komórek robotniczych +10, do 100 | Kampanie pracownicze ×1,20 przez 6 M | Z / P |
| A3 Perl: Define the Party Line (`advisor.perl.define_party_line`) | po III 1927 | 0 R; Centrum +8 surowej siły, Piłsudczycy −4, sprzeciw Centrum −8; transfer KPP → PPS bazowo 1 pp w komórkach robotniczych (10.4.4) | — | Z / P |
| A3 Perl: Direct the Party Press (`advisor.perl.direct_party_press`) | brak działającej prasy; po III 1927 | −1 R; `press.credibility` +5, do 100 | Kampanie prasowe ×1,25 przez 6 M | Z / P |
| A4 Niedziałkowski: Build Centrolew (`advisor.niedzialkowski.build_centrolew`) | — | 0 R; Piast, Wyzwolenie, NPR i PSChD po +3 relacji | Może odblokować listę i rozmowy (6.5, 8.6), bez sojuszu i większości | Z / P |
| A4 Niedziałkowski: Defend Constitutional Democracy (`advisor.niedzialkowski.defend_democracy`) | — | 0 R; demokracja +5; nastawienie organizacji PPS do obrony legalnych instytucji +5 | Przez 6 M poparcie jawnie autorytarnego projektu: Centrum +5 sprzeciwu raz na projekt | Z / P |
| A5 Arciszewski: Labour Programme (`advisor.arciszewski.labour_programme`) | PPS poza rządem albo bez Pracy | Przekierowanie do `government.labor_rights` albo `government.social_welfare`, jeden etap za 0 T | Zwykłe koszty R, B i prawo | Z / P |
| A5 Arciszewski: Organize the Workers (`advisor.arciszewski.organize_workers`) | brak 1 R | −1 R; wybrana branża: zasięg +8; PPS bazowo +3 pp w jej komórkach robotniczych | — | Z / P |
| A6 Zaremba: Worker-Peasant Front (`advisor.zaremba.worker_peasant_front`) | — | 0 R; Wyzwolenie +8 relacji | Bez listy tworzonej samą nazwą frontu | Z / P |
| A6 Zaremba: Class Campaign (`advisor.zaremba.class_campaign`) | brak 1 R | −1 R; bazowo +4 pp u robotników zatrudnionych, +3 pp u bezrobotnych, −2 pp u drobnomieszczaństwa; Lewica +4 surowej siły, sprzeciw −5 | — | Z / P |
| A7 Czapiński: Socialist Economic Programme (`advisor.czapinski.socialist_economic_programme`) | PPS poza gabinetem; brak resortu albo umowy wykonania | Jedna z trzech polityk: przejęcie publiczne, finansowanie progresywne lub majątkowe, reprezentacja pracownicza; dostęp albo jeden etap za 0 T | Prawo, pieniądze i wykonawca nadal potrzebne | Z / P |
| A7 Czapiński: Socialist Education (`advisor.czapinski.socialist_education`) | brak działającego TUR; brak 1 R | −1 R; Lewica +6 surowej siły, sprzeciw −5 | Przez 6 M odpływ PPS → KPP w komórkach robotniczych ×0,50 | Z / P |
| A8 Jaworowski: Back Piłsudski (`advisor.jaworowski.back_pilsudski`) | — | 0 R; relacja z Piłsudskim +8; Piłsudczycy +5 surowej siły; Centrum i Lewica po +3 sprzeciwu | Przy sprzeczności z przyjętą linią raz wyższa kara zamiast dwóch | Z / P |
| A9 Moraczewski: Public Works Programme (`advisor.moraczewski.public_works_programme`) | PPS poza rządem; brak Pracy albo umowy wykonania | Przekierowanie do `government.public_works`, jeden etap za 0 T | — | Z / P |
| A10 Ziemięcki: Conditional Toleration (`advisor.ziemiecki.conditional_toleration`) | brak `external_support` wobec gabinetu `pilsudski_aligned` z faktyczną umową | 0 R; Centrum −10, Lewica −8 sprzeciwu | Nie zmienia rodzaju poparcia | Z / P |
| A10 Ziemięcki: Municipal Socialism (`advisor.ziemiecki.municipal_socialism`) | brak 1 R | −1 R; `base_reach_pps` +8 i PPS bazowo +2 pp w zakresie dużych miast | Bez ratusza, budżetu miejskiego i mieszkań | Z / P |
| A11 Malinowski: Organize the Piłsudczyks (`advisor.malinowski.organize_pilsudczyks`) | — | 0 R; Piłsudczycy +8 surowej siły, sprzeciw −10 | Bez zmiany relacji z Piłsudskim i armii | Z / P |
| A12 Próchnik i A13 Drobner (`advisor.prochnik.republican_left`, `advisor.drobner.negotiate_kpp`, `advisor.drobner.joint_workers_action`) | zawsze w rozdziale 1 | — | Obsada kontynuacji (M17); akcje zapisane dla rozdziału 2 | Z |

Transfery poparcia używają wzoru z 10.4.4 i jednej migawki sprzed akcji. Dubois zachowuje miejsce w puli kontynuacji od 1930.

**Otwarte pytania:** brak.

**Z — 0.79 (decyzja 5A użytkownika z 14 X 2026):** Ziemięcki ma „Nadzwyczajną zbiórkę” (+2 R, wspólne odnowienie CKW) zamiast „Warunkowego tolerowania”; akcja edukacji socjalistycznej najpierw podaje wymóg TUR (referencja 10.4.3).

### 6.7. Współpraca z KPP: agenda — `kpp.trial`, `kpp.rules`, `kpp.agreement`

**Z — 1.91 (uwaga użytkownika 2 z 13 XII 2026):** karta „Kontakt z KPP” nazywa się „Kontakt z Komunistyczną Partią Polski”; jej treść się nie zmienia.

**Z — 1.89 (decyzja 4A z 13 XII 2026):** „Utrzymajmy kontakt tylko w sprawie strajków i Sejmu” nie mówi już, że decyzja miesiąca zostaje wolna, a karta wraca po dwóch latach, nie po sześciu miesiącach.

**Z — 1.71 (decyzja użytkownika 4A z 10 XII 2026):** karta „Kontakt z KPP” przychodzi najwyżej dwa razy w rozdziale: po drugiej odmowie w rozdziale („W tym rozdziale karta już nie wróci.”) albo po zerwaniu kontaktu wraca dopiero w następnym rozdziale; po nawiązaniu kontaktu nie wraca. Nowa karta „Współpraca z KPP” (`polish_party_kpp_cooperation`) przychodzi pół roku po nawiązaniu kontaktu i potem co pół roku, dopóki kontakt trwa: „Zorganizujmy wspólny wiec przeciw drożyźnie i bezrobociu” (1 R i decyzja miesiąca; impuls 1 wśród robotników, stosunki z KPP +5, mobilizacja prawicy +3, sprzeciw Centrum +4, a +7 przy komunistach jako głównym przeciwniku, sprzeciw Lewicy −3, radykalizm +1), „Utrzymajmy kontakt tylko w sprawie strajków” (0, nic się nie zmienia, decyzja miesiąca wolna) i „Zerwijmy kontakt z KPP” (0, decyzja miesiąca wolna; kontakt się zamyka, stosunki z KPP −5, sprzeciw Centrum −3, sprzeciw Lewicy +3, komuniści nie współpracują już w pełni przy strajkach). Liczby to projekt gry (P); propozycje KPP i zakazy kierownictwa PPS: PL-CARDS-1.71.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Stała pozycja agendy „Współpraca z KPP” w agendzie partii (od 0.57 zwykła karta talii Partia); pojawia się po otwarciu kontaktu (6.1 katalogu) | Z |
| Dostęp | Otwarty kanał z KPP; pozycja pokazuje następny krok, którego warunki są spełnione | Z / P |
| Koszt | 1 T za krok; szerszy układ 1 T i 1 R; odpowiedź w wydarzeniu 0 T, nigdy oba koszty za tę samą umowę | P |
| Limit wyboru | Jeden krok | P |
| Odnowienie | — | — |
| Wyjątek | Próbę można też uzgodnić odpowiedzią w wydarzeniu strajkowym (9.7 katalogu), za 0 T | P |
| Zapisuje | `S.actors.communist_cooperation`: `contact_open`, `trial_records`, `rules`, `pps_internal_acceptance`, `active_agreement` | P |
| Odczytują | Dyscyplina KPP (9.6); oferty `united_left` i `workers_front` (8.6) | P |
| Co zostaje po karcie | Rekordy prób i przyjęte zasady | P |
| Obecny kod | Pozycje stałej karty `source/scenes/polish_party_agenda.scene.dry` (etap 5, 0.46) przy otwartym kanale z KPP: próba (relacja 30 i wspólne żądanie z etapu 6), reguły i szerszy układ. Reguły w `source/rules/polish_party.js`. Od etapu 8 (0.49) agenda nie pokazuje próby, bo nigdy nie była osiągalna: w tym rozdziale próbę uzgadnia się w strajku, w kroku współpracy z komunistami (9.7 katalogu); scena próby zostaje w pliku. Szerszy układ (reguły i porozumienie) otwiera oferty gabinetów z KPP | K |
| Źródła i testy | 9.5, 9.6, 8.6, 17.2; testy „Droga do KPP”, „Komuniści”, „Kompromis w PPS”, „Kontakt i agenda KPP” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Uzgodnić próbę (`kpp.trial`) | relacja <30; brak istniejącego żądania | 1 T; zapis uzgodnionej próby | Wykonana próba: relacja +5 za pełną, +2 za lekką współpracę; naruszenie zasad −5 | Z / P |
| Uzgodnić zasady (`kpp.rules`) | mniej niż dwie różne udane akcje, w tym jedna pełna; relacja <50 | 1 T; stanowisko wobec legalności, przemocy i samodzielności PPS | — | Z / P |
| Zawrzeć szerszy układ (`kpp.agreement`) | zasady nieprzyjęte przez obie strony; `pps_internal_acceptance` <60; brak 1 R | 1 T, −1 R; umowa o wskazanym celu | Trwały front wymaga też relacji ≥65; pierwszy trwały front: Centrum +8 sprzeciwu bez uprzedniej akceptacji | Z / P |

Miejsce kroków i ich ID ustalono w 0.35.

**Otwarte pytania:** brak.

### 6.8. Ocena sił bezpieczeństwa — `security.assess`

**Z — 2.04 (decyzja użytkownika 13A z 20 XII 2026 i jego uwaga, że możemy pomóc także poza rządem; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.04”):** obok oceny sił bezpieczeństwa talia Partia ma w rozdziale III kartę „Związek zawodowy policjantów” (`polish_party_police_union`), dopóki związek nie powstanie. Mówi, że w grudniu 1918 roku milicjanci miejscy w Warszawie próbowali założyć związek zawodowy, ale władze szybko go rozwiązały. Opcje: „Pozwalamy policjantom założyć związek” (tylko z naszymi Sprawami Wewnętrznymi; zaufanie policji +10, wzburzenie prawicy +3), „Pomagamy policjantom założyć związek” przez nasze związki (bez naszych Spraw Wewnętrznych, także poza rządem; 1 jednostka środków, +4, wzburzenie +1) i „Nie ruszamy tej sprawy” (niezadowolenie Centrum PPS −2, karta wraca za rok). Stanowisko PPS wobec takiego związku: TBD — historical research required (`PolishSecurity.policeUnionChoose`, PL-CARDS-2.04).

**Z — 2.05 (decyzja użytkownika 15A z 20 XII 2026):** talia Partia ma w rozdziale III kartę „Szkolenie naszych bojowców w ZSRR” (`party_affairs/polish_party_militia_training`) po przyjęciu pieniędzy z Moskwy, gdy mamy Milicję: „Wysyłamy ludzi na szkolenie” (decyzja miesiąca, Koszt: 0, Centrum +4, militaryzm +2, punkt ryzyka prasy, Milicja walczy o połowę skuteczniej w każdym starciu: `S.militia.trained`, siła ×1,5 w `militiaForce`) albo „Nie wysyłamy” (karta wraca po roku). Raz w rozdziale; źródło: PL-CARDS-2.05.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Stałe działanie agendy partii, zawsze dostępne w niej (od 0.35); od 0.57 agenda partii jest zwykłą kartą talii Partia | Z |
| Dostęp | Od stycznia 1922 | P |
| Koszt | 1 T, 1 R | P |
| Limit wyboru | Jedno działanie | P |
| Odnowienie | cd 3 M | P |
| Wyjątek | — | — |
| Zapisuje | `S.security.known`: nowa datowana ocena; promień błędu −10 pp, nie mniej niż 5 pp (początek ±30 pp) | P |
| Odczytują | Prognozy przed F4 i F5 (16.8.1–16.8.2) | P |
| Co zostaje po karcie | Nowa ocena do czasu kolejnej | P |
| Obecny kod | `source/scenes/polish_party_agenda.scene.dry` i `source/rules/polish_security.js` (etap 7, 0.48): stałe działanie agendy partii za 1 T i 1 R, cd 3 M; promień 30 → 20 → 10 → 5 pp; środek przedziału przesuwa zapisany rzut, a Status pokazuje tylko przedział | K |
| Źródła i testy | 17.2, 16.8.1, 16.8.2 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Ocenić siły (`security.assess`) | cd 3 M; brak 1 R | −1 R; węższy przedział znanych lojalności | Lepsza prognoza stron zgrupowań | P |

Trzy oceny zawężają przedział z ±30 do ±5 pp. Wcześniejsza ocena może się zestarzeć, bo lojalności zmieniają się z demokracją (16.1).

**Otwarte pytania:** brak.

## 7. Partia 4 — karty parlamentarne

Dziesięć rodzin z manifestu 17.10. Są to rodziny wyborów, nie dziesięć kart losowanych w każdej sytuacji. Zwykła inicjatywa kosztuje 1 T, obowiązkowa odpowiedź na rzeczywiste wydarzenie 0 T. Podmenu tej samej oferty nie dolicza czasu. Karty 8–10 pojawiają się po wyzwalaczu, więc mają nagłówek wydarzenia.

**Status partii:** przejrzana przez użytkownika 26 IX 2026; wszystkie pytania rozstrzygnięte w 0.36 (referencja 23.9).

### 7.1. Tworzenie gabinetu i udział PPS — `parliament.cabinet_formation`

**Z — 2.02 (decyzje użytkownika z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.02”):** w rozdziale III, gdy PPS ma największy klub rządu, premier jest z PPS także przy jednym partnerze. Od 1931 roku, gdy Daszyński jest chory, kandydatem PPS jest Mieczysław Niedziałkowski (`niedzialkowski`, w grze z Centrum partii), a w rządzie z komunistami (`united_left`, `workers_front`) kandydat Lewicy bez progu siły frakcji. Skrzyński może stanąć na czele rządu w późniejszym rozdziale najpóźniej w VIII 1931 roku; rząd, którym kieruje we wrześniu 1931 roku, upada po jego śmierci (`PolishSecurity.skrzynskiDeath`, PL-CARDS-2.02).

**Z — 2.03 (decyzja użytkownika 9 z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.03”):** po prawomocnym wyroku w procesie brzeskim (X 1933, pod rządami obozu, gdy aresztowania z 1930 roku dotknęły PPS, więźniów nie uwolniono i nie było amnestii) Wincenty Witos wyjeżdża za granicę i nie może kandydować na premiera; wraca, gdy rządzi już rząd, który nie jest rządem obozu (`PolishSecurity.witosSettle`, `witosAbroad`, PL-CARDS-2.03).

**Z — 1.93 (uwaga użytkownika 1 i decyzja 1A z 13 XII 2026):** strona wariantów pokazuje tylko gabinety, które można teraz utworzyć (`view-if` z `variantStatus`); „Pozostajemy w opozycji” jest zawsze. Szeroka koalicja pod Skrzyńskim (XI 1925 – V 1926) jest proponowana tylko wtedy, gdy endecja, chadecja i PSL „Piast” nie mają razem większości albo kraj jest w kryzysie, i jej opis zaczyna się od powodu: „Endecja, chadecja i PSL „Piast” nie mają razem większości, więc proponują nam szeroką koalicję pod Skrzyńskim.” albo „…mają większość bez nas, ale w kryzysie nie chcą same za niego odpowiadać…”. Inaczej prezydent powołuje ich rząd, a strona ma jedną odpowiedź z 1.89 z powodem „Endecja, chadecja i PSL „Piast” mają razem większość, a kraj nie jest w kryzysie, więc nie potrzebują nas w rządzie.” (`skrzynskiReason` w `polish_government.js`).

**Z — 2.09 (decyzja użytkownika L1A z 26 XII 2026):** po zjednoczeniu ludowców Stronnictwo Ludowe wchodzi do rządu tylko w całości: warianty z jedną z dwóch partii ludowych są niedostępne („Stronnictwo Ludowe wchodzi do rządu tylko w całości.”), a wariant „Wchodzimy do rządu ze Stronnictwem Ludowym” (`sl_left`: PPS i obie partie, program: ziemia 1, finanse 1, instytucje 1, stosunki ze Stronnictwem co najmniej 50, wsparcie mniejszości) pojawia się dopiero po zjednoczeniu. Chjeno-Piast nie może już powstać. Gdy „Wyzwolenie” jest częścią PPS, warianty z nim są niedostępne („PSL „Wyzwolenie” jest teraz częścią PPS.”) (PL-CARDS-2.09).

**Z — 1.89 (uwagi użytkownika i decyzje 10A i 18A z 13 XII 2026):** gdy PPS może tylko zostać w opozycji, tworzenie gabinetu to jedna strona z jedną odpowiedzią „Zostajemy w opozycji” (Koszt: 0), a po niej wynik. Gdy rząd obaliła koalicja PSL „Piast”, chadecji i endecji bez naszych głosów, strona mówi, że koalicja się zawiązała, a nasze głosy niczego by nie zmieniły, i ma jedną odpowiedź „O cześć wam, panowie sarmaci…!”. Strona podsumowania oferty pokazuje się tylko wtedy, gdy jest na niej coś do ustawienia (posłowie mniejszości, nasze żądania w sprawie waluty) albo gdy oferty nie da się złożyć; wtedy ostatni krok resortów nazywa się „Dalej: podsumowanie”, a w innych przypadkach „Złóż ofertę”, a wynik podaje partnerów i głosy w Sejmie.

**Z — 1.73 (decyzja użytkownika 4B z 10 XII 2026):** nasze żądania wobec Grabskiego (dawniej „warunki stabilizacji”) otwierają się tylko wtedy, gdy Grabski bez głosów PPS nie ma większości; inaczej PPS decyduje tylko, czy go popiera, a Grabski naprawia walutę po swojemu. Przycisk nazywa się „Nasze żądania w sprawie naprawy waluty”, strona „Naprawa waluty” mówi, że Grabski chce naprawić walutę, czyli zatrzymać inflację, a opcje to „Nie stawiamy żądań”, „Rozłóżmy naprawę w czasie i sfinansujmy ją pożyczką zamiast cięć” i „Żądamy zasiłków dla bezrobotnych opłaconych podatkiem majątkowym”; podsumowanie oferty mówi „Nasze żądania: …”. Rząd ze starego zapisu zachowuje swoje warunki.

**Z — 1.71 (decyzja użytkownika 5A i uwagi 6 i 7 z 10 XII 2026):** gdy gabinet upadł, wstęp mówi „Rząd Juliana Nowaka upadł. Do czasu powołania nowego rządu pełni obowiązki jako rząd tymczasowy.” (premier w dopełniaczu); zdanie „Prezydent (Naczelnik) nie ma w tym okresie kandydata na premiera rządu fachowców.” zniknęło, a zdanie o kandydacie zostaje, gdy kandydat jest. W opozycji strona podsumowania nazywa się „Podsumowanie”, a przycisk „Zostajemy w opozycji” zamiast „Złóż ofertę”.

**Z — 1.70 (decyzje użytkownika 1, 2B i 3A z 10 XII 2026):** podsumowanie oferty nie ma etykiety „Nasza oferta:” ani zdania „W programie…”; każda informacja stoi w osobnej linijce: rodzaj rządu, rola PPS („PPS w rządzie” albo „PPS popiera z zewnątrz”), „Premier: <imię i nazwisko>”, a w razie potrzeby „Resorty PPS”, „Poparcie mniejszości”, „Wbrew kandydatowi Naczelnika” i „Warunki”. „Wynik:” na podsumowaniu pojawia się tylko, gdy oferta nie przejdzie, albo w opozycji, wtedy bez powtórzonego „PPS zostaje w opozycji”. Strona „Wynik” po złożeniu oferty nie powtarza oferty, prognozy głosowania ani odpowiedzi klubów; mówi słowami użytkownika „Sejm wyraża poparcie rządowi <premiera w dopełniaczu>, nowa rada ministrów zostaje powołana.”, a przed tym stoi jedno zdanie tylko wtedy, gdy nasza oferta nie zdobyła poparcia Sejmu (z powodem) albo gdy PPS zostaje w opozycji. Gdy żaden rząd nie powstał: „Nie udało się powołać nowego rządu, więc dalej rządzi gabinet tymczasowy.”, przy impasie ze zdaniem o trzech nieudanych próbach. Zdanie o rządzie mniejszościowym zostaje (3A).

**Z — 1.69 (decyzje użytkownika 6, 7A i 9A z 9 XII 2026):** ostatnie zdanie wstępu to słowa użytkownika: „Na ostatniej stronie zobaczymy, czy nasza oferta zdobyła poparcie innych klubów; jeśli tak, wtedy będzie wiążąca.”. Każdy wariant jest opisany linijkami „Status” (urzędujący albo nowy rząd, z dopiskiem „nasz obecny wybór”), „Linia”, „Premier” (albo „wybieramy na następnej stronie”), „Popierają go” z liczbą głosów i większością, „Przeciw”, „W Sejmie”, a w koalicji także „Odmawia”, „Pierwszy budżet”, „Mniejszości” i „Program”; wariant niedostępny ma linijkę, partie rządu z liczbą posłów i powód. Ogólna zasada rozdziału I („W rozdziale I PPS wchodzi do rządu tylko…”) nie jest już pokazywana jako powód, choć nadal obowiązuje.

**Z — 1.67 (decyzja użytkownika 1A z 5 XII 2026):** wstęp po wyborach mówi prostymi zdaniami: „Po wyborach Sejm ma nowy skład, więc potrzebny jest nowy rząd. Dopóki nie powstanie, urzęduje dotychczasowy gabinet Juliana Nowaka.”, „Rząd powołuje Naczelnik Państwa Józef Piłsudski. Jeśli powstanie rząd fachowców, Naczelnik chce, by stanął na jego czele Julian Nowak.” oraz zdanie o krokach kreatora i o tym, że oferta wiąże dopiero po złożeniu. Zasady bez zmian.

**Z — 1.66 (decyzja użytkownika z 5 XII 2026):** wariant „Gabinet fachowców” nazywa Juliana Nowaka „bezpartyjnym konserwatystą” („Premier: bezpartyjny konserwatysta Julian Nowak; ministrowie spoza partii.”), tak samo górny pasek i zakładka Państwo; to uproszczenie gry opisane w HISTORICAL_SOURCES.md (PL-CARDS-1.66). Pozostali premierzy bez partii są nadal „bezpartyjni”. Zasady gabinetu bez zmian.

**Z — 0.93 (decyzja 5A z 24 X 2026):** PPS nie bierze Spraw Zagranicznych. Referencja 8.3.

**Z — 0.88 (decyzje użytkownika z 24 X 2026):** krok „Premier” pokazuje kandydatów przez ich funkcję (np. „Kandydat PSL Piast”, „Bezpartyjny kandydat lewicy”), a nazwisko otwiera opis; NPR i PSL „Wyzwolenie” biorą drugi swój resort, gdy PPS weźmie Pracę albo Sprawy Wewnętrzne; podsumowanie ma dwa przełączniki — poparcie reprezentacji żydowskiej i pozostałych mniejszości narodowych — każdy z najtańszym ustępstwem i jego ceną u PSL „Piast” i prawicy, oraz wynik pierwszego budżetu gabinetu, bez którego oferta nie przechodzi; szeroki gabinet Skrzyńskiego tylko w XI 1925 – V 1926 (referencja 8.3, 8.7, 8.8).

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Parlament; agenda formowania | Z |
| Dostęp | Wynik wyborów 1922, rzeczywisty upadek gabinetu albo przyjęta propozycja przebudowy rządu. Dobrowolna inicjatywa wymaga dostępnego kandydata i co najmniej jednego zainteresowanego partnera | Z |
| Koszt | Obowiązkowe formowanie 0 T; własna inicjatywa 1 T łącznie, bez dodatkowego czasu za ministrów, kandydata i mniejszości | P |
| Limit wyboru | Jedna oferta: układ i kandydat, tryb PPS, program, poparcie mniejszości i resorty; jedno zatwierdzenie (C1). Od 0.71 kreator: plansza wstępna, wariant z rolą PPS (w rządzie, gabinet fachowców z zewnątrz, opozycja), premier i resorty tylko przy wyborze, podsumowanie; „Wstecz” na każdym kroku; zamknięcie bezpłatne z każdego kroku własnej inicjatywy (referencja 8.8) | Z |
| Odnowienie | Brak odnowienia, ale odmowa nie otwiera darmowej kopii tej samej oferty; kolejna próba wymaga zmienionej oferty albo sytuacji (8.3) | Z |
| Wyjątek | Gabinety kryzysowe (`broad_centre`, `skrzynski_broad`, `national_unity`, nadzwyczajna oferta ekspercka) tylko przy `crisisOfferAllowed`; w otwarciu po 1922 są wyszarzone | Z |
| Zapisuje | `Negotiation` (`kind=cabinet`, `context`, `configuration_id`, `candidate_id`, `programme_profile`, `pps_mode_proposed`, `seek_minority_support`, `minority_terms`, `availability_snapshot`, `phase`); `Agreement`; `Cabinet` (`status`, `pps_mode`, resorty) | P |
| Odczytują | Ocena ofert (8.3), wykonanie resortów (8.5), odpowiedzialność za rząd (5.6), kruchość rządu (14.4) | P |
| Co zostaje po karcie | Umowy z obowiązkami (9.1) i miesięcznym napięciem (9.2). Po odmowie PPS pozostali tworzą wykonalny gabinet (8.7) albo zostaje gabinet pełniący obowiązki i otwarty kryzys. Po trzech nieudanych propozycjach: impas (8.7) | Z |
| Obecny kod | `source/scenes/polish_cabinet_formation.scene.dry` (etap 3, 0.44): jedna oferta C1, obowiązkowa po wyborach 1922 i po upadku rządu, własna inicjatywa w talii „Parliament”. Reguły w `source/rules/polish_government.js`; otwarcie z Ponikowskim w `source/scenes/polish_opening_state.scene.dry`. Od etapu 6 (0.47) warunki osłon Grabskiego otwierają aparat 2, zasięg 40 i relacja 40; Grabski odpowiada w tym samym zatwierdzeniu, a tolerowanie go jest umową na 6 M z przeglądem po 3 M. Od etapu 7 (0.48) kandydatami są też Artur Śliwiński (okno VI–VII 1922) i Piłsudski po uzgodnionym premierostwie z 8.15 katalogu; formowanie po kryzysie 1922 (9.1 katalogu) jest obowiązkowe i bezpłatne. Odziedziczona `source/scenes/government_affairs/coalition_affairs.scene.dry` jest zablokowana. Od etapu 8 (0.49): karta podaje przyczynę kryzysu otwartego datowanym wejściem (dymisja Grabskiego, A1); partie Chjeno-Piasta porównują ofertę PPS także z własnym kompromisem; od XII 1923 dziesięciu posłów Piasta głosuje przeciw gabinetowi z prawicą; w szerokim gabinecie Skrzyńskiego NPR przyjmuje Przemysł i Handel zamiast Pracy (8.9 referencji); oferty z KPP wymagają szerszego porozumienia z KPP, a KPP nie żąda w nich resortu. Od 0.61: cztery kroki (gabinet z listy z mandatami i ocenami, rola PPS, premier z jednym skutkiem, resorty za punkty wpływu z wyszarzonym resortem koniecznym partnerowi), jawna ocena każdego partnera w czterech częściach bez „potrzeby”, przyjęta oferta PPS powołana od razu, lider partii partnerskiej jako premier +5 relacji (8.3, 8.7, 8.8 referencji) | K |
| Źródła i testy | 8.3, 8.4, 8.6, 8.7, 8.8, 9.7, 17.10, 17.14; testy „Wspólna karta gabinetowa”, „Gabinet po wyborach”, „Poparcie mniejszości”, „Narastanie kryzysu”, „Wykonalność jedności narodowej”, „Premier ekspercki”, „C1”, „C2/C3” w 21.1; po planie także „Ocena partnera 0.61”, „Konieczny resort 0.61”, „Punkty wpływu 0.61”, „Powołanie od razu 0.61”, „Premier 0.71”, „Lista gabinetów 0.61”, „Głosy mniejszości 0.67”, „Próg po wyborach 1922 0.67”, „Kreator formowania 0.71”, „Premier z frakcji 0.71”, „Kandydaci okresu 0.71”, „Stosunek do fachowca 0.71”, „Rząd awaryjny 0.71”, „Ciąg gabinetów 0.71” | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Konfiguracja i kandydat (np. `left_minority`, `centre_left`, `skrzynski_broad`) | brak dostępnego kandydata, dopuszczalnych warunków albo realnego poparcia; bramka kryzysu | Ocena partnerów 8.3: przyjęcie przy wyniku ≥60 i spełnionych twardych warunkach | Umowa z terminami; powołanie dopiero po legalnej procedurze | Z / P |
| Udział PPS: członek gabinetu (`member`) | brak uzgodnionego resortu | Resorty PPS według oferty; odpowiedzialność PPS za rząd 1 | Kompetencje resortów (8.5) | Z / P |
| Udział PPS: zewnętrzne poparcie (`external_support`) | — | Tolerowanie według umowy; odpowiedzialność 0,5 | Warunki programowe zamiast resortów | Z / P |
| Udział PPS: opozycja (`opposition`) | — | Bez zgody partnerów; odpowiedzialność 0 | Pozostali mogą utworzyć gabinet bez PPS | Z |
| Zabiegać o poparcie mniejszości (przełącznik) | — | Przeliczenie wykonalności; warunki w tej samej umowie; dwa segmenty zgadzają się osobno | Odmowa jednego segmentu wymaga ponownego sprawdzenia oferty przed powołaniem | Z / P |
| Grabski i profil stabilizacji (`candidate_id=grabski`, `programme_profile=stabilisation`) | poza oknem profilu (test: od XII 1923) | Warianty z 9.7: tolerować za osłony i podatek majątkowy; tolerować za pożyczkę i ograniczenie cięć; opozycja | Tolerowanie na 6 M z przeglądem po 3 M. Rozmowa o osłonach wymaga aparatu ≥2, zasięgu branży ≥40 i relacji z adresatem ≥40 | Z / P |

Czerwonych linii, brakujących mandatów i bramki kryzysu nie można ominąć wydaniem R. Niepewna zgoda jest oznaczona „wymaga uzgodnienia”, a nie liczona jako głos.

**Impas (Z — 0.36).** Po trzech nieudanych propozycjach powołania gra wchodzi w impas. To stan, nie karta:
- panel pokazuje „Impas: rządzi gabinet pełniący obowiązki”; taki gabinet wykonuje tylko bieżące zadania, a w rokowaniach strajkowych jest najsłabszy (kruchość 100);
- formowanie wraca jako obowiązkowe, gdy pojawi się nowy kandydat albo istotna zmiana poparcia: nowa umowa, rozłam albo transfer posłów; PPS może też spróbować sama za 1 T ze zmienioną ofertą;
- przy uchwalonym arbitrażu prezydenta (7.4 katalogu) prezydent może rozwiązać Sejm; bez tej reformy nic nie dzieje się automatycznie.

**Otwarte pytania:** brak.

**Z — 0.79 (uwaga 3 użytkownika z 14 X 2026):** kandydat na premiera jest opisany linijkami: kim jest, kto za nim stoi i kto przeciw (z posłami), program, zysk i koszt wyboru, także wyszarzony; bez uwag historycznych (referencja 8.7).

**Z — 0.80 (tekst użytkownika z 20 X 2026, decyzja 3):** warianty prostymi zdaniami — czym jest rząd, ilu ma posłów i co to znaczy, kto się zgadza, głosy i program — wariant niemożliwy mówi dlaczego; wynik „Poparli: … Nie poparli: …” bez ocen (referencja 8.7).

### 7.2. Zabezpieczenie bezrobotnych, D1 i D2 — `parliament.legislative_program`

**Z — 2.03 (decyzja użytkownika 8A z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.03”):** od rozdziału III Senat liczymy z premią dla największej listy (mandaty w Sejmie do potęgi 1,3, razem 111 miejsc). Najwyżej dwa razy w rozdziale Senat zwraca ustawę z naszej inicjatywy, gdy Sejm przyjął ją mniej niż 11/20 głosujących, a prawica (obóz, endecja i chadecja), która jej nie poparła, ma ponad połowę Senatu: z poprawkami do słabszej wersji, gdy uchwalono pełną, albo odrzuconą. Ustawa czeka miesiąc na stronę „Senat zwraca ustawę” (`polish_event_senate_return`): „Odrzucamy poprawki Senatu” albo „Uchwalamy ustawę ponownie w Sejmie” (potrzeba 11/20 głosujących, art. 35; karta podaje szansę) oraz „Przyjmujemy poprawki Senatu” albo „Rezygnujemy z ustawy”. Karta ustawy i strona głosowania ostrzegają o tym z góry. Rozwiązany Senat nie jest już wybierany (`PolishProjects.senateReturn`, `senateChoose`, PL-CARDS-2.03).

**Z — 1.95 (decyzje użytkownika 2A i 4A oraz uwaga „0?” z 14 XII 2026):** strona głosowania „Podatku progresywnego” ma dwie opcje: „Głosujemy projekt bez zmian” i „Zawieramy kompromis: jednorazowa danina zamiast stałego podatku”; zniknęły „Przeznaczamy podatek na tańszy cukier, sól i zapałki” i „Wycofujemy projekt” (inne ustawy bez zmian). Karta następstwa „Danina wpływa tylko w części” ma dwie odpowiedzi, „Żądamy ściągnięcia daniny” i „Odpuszczamy”. Monopol zapałczany ma własną pilną kartę „Monopol zapałczany” w talii parlamentu: przychodzi raz, od czerwca do września 1925 roku, gdy rządzi gabinet bez premiera z PPS, i leży dwa miesiące. Rząd proponuje wydzierżawić monopol szwedzkiemu koncernowi za pożyczkę 6 mln dolarów (ustawa z 15 VII 1925 roku). „Głosujemy za dzierżawą”: budżet +2, ceny rosną przez 3 miesiące, zaufanie robotników i chłopów −1, niezadowolenie Lewicy PPS +5, stosunki z partią premiera +3. „Głosujemy przeciw dzierżawie”: gdy rząd nie ma większości bez nas, dzierżawa upada (budżet −1, stosunki z partią premiera −5, niezadowolenie Lewicy −3), a gdy ma, przechodzi bez nas (budżet +2, ceny jak wyżej, niezadowolenie Lewicy −3, stosunki z partią premiera −2). Bez odpowiedzi Sejm uchwala dzierżawę (budżet +2 i ceny). Jak głosowała PPS: TBD — historical research required. Pod wynikiem debaty nie ma już samotnego „0”: silnik gry pokazywał tak pusty tekst, więc 19 takich wstawek w scenach ma teraz warunek.

**Z — 1.92 (uwagi użytkownika 5, 7, 8 i 9, decyzje 7B, 8A i 9A z 13 XII 2026):** wiersz „Wnosimy projekt do Sejmu” wszystkich dwunastu kart ustaw mówi pełnymi zdaniami, co ustawa zmienia, ile kosztuje i co z tego wyniknie (np. wojsko: „Najwyższy dowódca będzie podlegał ministrowi spraw wojskowych, który odpowiada przed Sejmem. Kosztuje to 1 jednostkę budżetu, a część wojska stanie się bardziej lojalna wobec legalnej władzy.”). Debata „Debata nad naszym projektem” jest następną stroną tej samej karty, zaraz po wniesieniu projektu, a Sejm głosuje w tym samym miesiącu; pilna karta debaty zostaje tylko dla projektu, nad którym nie było debaty. Po przyjętej ustawie karta kończy się na wyniku; strona „Poza Sejmem” zostaje po odrzuconym albo wycofanym projekcie. Drogi poza Sejmem mówią, co może się udać (np. „Rząd raczej ustąpi i na dwa miesiące podniesie płace.”).

**Z — 1.93 (uwaga użytkownika 10 z 13 XII 2026):** gdy PPS jest w rządzie, strona „Poza Sejmem” karty ustawy o podatku progresywnym nie proponuje jednodniowego strajku powszechnego przeciw drożyźnie: związki nie strajkują przeciw rządowi, w którym siedzi nasza partia (`against_government` w `polish_projects.js`).

**Z — 1.91 (uwaga użytkownika 4 i decyzja 4A z 13 XII 2026):** na stronie „Poza Sejmem” karty ustawy o podatku progresywnym nie ma już memoriału związków do premiera; zostaje jednodniowy strajk powszechny.

**Z — 1.89 (uwagi użytkownika i decyzje 8A i 14A z 13 XII 2026):** wniesienie projektu, zaproponowanie go partnerom i kompromis w debacie nie kosztują środków; decyzja miesiąca jest nadal zużywana. Na karcie „Linia wobec Kościoła” nie ma „Nie zmieniamy linii”: „Państwo świeckie na naszych sztandarach” jest oznaczone jako nasza obecna linia, nic nie kosztuje, niczego nie zmienia i zamyka kartę. Opcje porozumienia i rozejmu mają jedno albo dwa zdania, a pełna lista tego, co je zrywa, jest na stronie wyniku.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Parlament; od 0.57 zwykła karta talii, gdy D1 albo D2 czeka (wcześniej gwarantowana agenda — karta przypięta) | Z |
| Dostęp | Po wyborach 1922 i tylko gdy `pps_mode != member`; jedna inicjatywa w rozdziale | Z |
| Koszt | D1 1 T; D2 0 T | P |
| Limit wyboru | Jeden wybór w każdej z dwóch kart | Z |
| Odnowienie | Jednorazowa w rozdziale. Odrzucenie, wycofanie, doradca ani objęcie resortu nie odnawiają D | Z |
| Wyjątek | Gdy PPS wejdzie do rządu przed D2, D2 jest zawieszona do wyjścia, bez nowej opłaty | P |
| Zapisuje | `chapter.unemployment_bill`: status, wybrany i uchwalony wariant, `project_id`, `ballot_ids`, `submitted_at`, `senate_notice_due`, `senate_return_due`, `effective_at`, zakres kompromisu. Projekt osłony z `sponsor=pps`, `executor=labor_administration` | P |
| Odczytują | Budżet i wykonanie (11.3, 12.3), zasługa autora (5.4), odpowiedzialność | P |
| Co zostaje po karcie | Datowana procedura bez decyzji gracza: Senat +30 dni, zwrot +60, promulgacja; po wejściu w życie obciążenie 2 B albo 1 B | P |
| Obecny kod | `polish_unemployment_bill` (scena usunięta w 2.41) (etap 4, 0.45; od 0.57 karta talii Parlament, „Odłóż na rękę” zamiast „Nie teraz”): karta od wyniku wyborów 1922, gdy PPS nie jest członkiem gabinetu; D1 za 1 T, D2 za 0 T po rozliczeniu miesiąca. Procedura ustawy, kompromis i osłona w `source/rules/polish_projects.js`; rekord `S.chapter.unemployment_bill` | K |
| Źródła i testy | 17.15 (D), 7.2, 11.3, 12.3, 5.4; kryteria D–G w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| D1: Rozpocząć inicjatywę ustawodawczą PPS | PPS w rządzie; przed wyborami 1922; inicjatywa już użyta | 1 T; gotowy pełny projekt z kosztem, finansowaniem i wykonawcą | D2 w następnym oknie parlamentarnym, po rozliczeniu miesiąca D1 | Z / P |
| D1: Nie podejmować inicjatywy | — | 0 T; oferta zamknięta na rozdział, bez premii | — | Z |
| D2: Podtrzymać pełny projekt | — | 0 T; głosowanie Sejmu od razu | Pełny wariant: 2 B, ulga początkowa −6 i bieżąca 2. Projekt może upaść | Z / P |
| D2: Przyjąć ograniczony wariant | brak konkretnego klubu gotowego poprzeć ograniczony wariant | 0 T; głosowanie ograniczonego wariantu | 1 B; ulgi −3 i 1 | Z / P |
| D2: Wycofać projekt | dostępne tylko wtedy, gdy nie ma oferty kompromisu | 0 T; status `withdrawn` | Koniec inicjatywy | Z |

**Otwarte pytania:** brak.

**Z — 0.81 (decyzje użytkownika z 20 X 2026):** karty D1 i D2 zastąpiła karta `polish_legislative_initiative` „Inicjatywa ustawodawcza” z dwunastoma ustawami (najwyżej pięć naraz) i pilna karta głosowania `polish_initiative_vote`; ochrona bezrobotnych jest pierwszą z nich; bez etapu Senatu (referencja 17.15, 7.2).

**Z — 1.09 (decyzje 6aA, 6b, 6c z 8 XI 2026):** ustawy są na dwóch kartach — `polish_legislative_initiative` „Inicjatywa: praca i gospodarka” (siedem ustaw) i `polish_legislative_initiative_state` „Inicjatywa: państwo i społeczeństwo” (pięć ustaw) — po najwyżej cztery naraz; wniesienie kosztuje 1 jednostkę środków; partie gabinetu bez PPS głosują przeciw projektowi PPS w opozycji, chyba że jest bardzo bliski ich programowi; PSL „Piast” głosuje przeciw reformie rolnej PPS poza wspólnym gabinetem (referencja 23.82).

**Z — 1.80 (decyzje D1–D4 i uwagi użytkownika z 12 XII 2026; od 2.45 karty następstw są wydarzeniami, które czekają na odpowiedź):** dziewięć pilnych kart następstw (`polish_followup_*`) przychodzi kilka miesięcy po drodze z karty ustawy albo po ustawie, którą przyjęto. Każda leży dwa miesiące („Nie teraz”), nie zabiera decyzji miesiąca, a bez odpowiedzi bierze najsłabszą odpowiedź. Karty: „Robotnicy rolni a zasiłek” (rok po zasiłku bez robotników rolnych; poparcie wniosku sprawia, że karta „Ochrona bezrobotnych” wraca z pełną ustawą dopiero, gdy związek robotników rolnych urośnie o 10 — D3), „Danina wpływa tylko w części” (rok po daninie; monopol zapałczany za pożyczkę), „Kartel cementu i cegły” (pół roku po robotach z zamówieniami dla przemysłu; własne cegielnie miast za 1 jednostkę), „Sejm wybiera generalnego inspektora” (trzy miesiące po ustawie; wybór Piłsudskiego działa jak porozumienie z nim i wstrzymuje przygotowania zamachu — D1), „Wiec za uniwersytetem we Lwowie” (miesiąc po żądaniu uniwersytetu; Milicja za pół jednostki), „Komuniści: PPS milczy” (przy trzeciej sprawie niepodjętej w rozdziale; tylko „Przyjmujemy do wiadomości”), „Katastrofa w fabryce” (osiem miesięcy po interpelacjach; objęcie resortu pracy tylko wtedy, gdy rząd nie ma większości bez nas — D2, inaczej jedna opcja), „Związki chcą drugiej próby” (pół roku po odrzuceniu naszej ustawy pracowniczej, gdy związki urosły; groźba strajku powszechnego albo powstrzymanie związków, które zadowala przemysłowców i rząd) i „Wybory mężów zaufania” (co dwa lata, gdy związki mają mężów zaufania albo własne kasy; wykluczenie komunistów z list związkowych albo podział mandatów). Kampania przeciw władzy kleru nad szkołą sprowadza w następnym miesiącu list pasterski z 1.79 bez względu na stosunki z Kościołem. Wybory po uchwalonej ustawie (komisje ziemskie, krótszy tydzień pracy) skreślono na prośbę użytkownika. Źródła i uproszczenia: `HISTORICAL_SOURCES.md`, PL-CARDS-1.80.

**Z — 1.86 (uwagi użytkownika i decyzja 5A z 13 XII 2026):** karta „Mieszkania robotnicze” ma jedną opcję spółdzielni, „Zakładamy spółdzielnię mieszkaniową” (3 jednostki środków, 2 przy uzwiązkowieniu, po uchwaleniu ustawy o jedną mniej; zaufanie robotników +3 i inteligencji +3). Karta „Debata nad naszym projektem” przy ustawie z własną większością od razu pokazuje wynik głosowania; prognozy mówią „Gdyby Sejm głosował dziś, ustawa …” (PL-CARDS-1.86).

**Z — 1.84 (decyzje 1A i 2A z 12 XII 2026, po uwadze użytkownika, że rozejm nie może tak podnosić stosunków):** na karcie „Linia wobec Kościoła” rozejm „Walczymy z klerykalizmem, nie z religią” nie zmienia już stosunków z Kościołem i chadecją, sprzeciw Lewicy PPS rośnie o +4, a zerwanie kosztuje Kościół −10 i chadecję −5. Nowa, pierwsza opcja „Wiara i sprawiedliwość społeczna idą razem” (decyzja miesiąca, 0 środków): PPS zabiega o poparcie Kościoła i dlatego łagodzi niektóre swoje postulaty; Kościół +15, chadecja +8, sprzeciw Lewicy PPS +10, zaufanie chłopów +2, inteligencji −2. Porozumienie ucisza ambonę i listy pasterskie jak rozejm, zrywają je te same kroki, a zerwanie kosztuje Kościół −20 i chadecję −10; karty ministerstw, karty ustaw i debata konstytucyjna mówią o tym przed wyborem (`pl_church_truce` 1 dla rozejmu, 2 dla porozumienia). Pomysł gry i historia alternatywna (PL-CARDS-1.84).

**Z — 1.83 (decyzje 1B, 2A i 3B oraz karta wybrana przez użytkownika 12 XII 2026):** z karty „Rozmowy z innymi partiami” zniknęły rozmowy z biskupami (1B); koszt dobrych stosunków z Kościołem zostaje bez zmian (2A); kompromis wybrany na karcie „Debata nad naszym projektem” przechodzi najwyżej z szansą 80%, a projekt z własną większością i kompromis uzgodniony z partnerami w rządzie przy złożeniu projektu liczą się jak dotąd (3B). Nowa karta „Linia wobec Kościoła” (`polish_party_church_line`, talia „Sprawy partii”) leży raz w rozdziale I od stycznia 1923: „Walczymy z klerykalizmem, nie z religią” (decyzja miesiąca, 0 środków; Kościół +15, chadecja +8, sprzeciw Lewicy PPS +8; dopóki trwa rozejm, ambona nie wzywa przed wyborami przeciw PPS, a biskupi nie wydają listów pasterskich), „Państwo świeckie na naszych sztandarach” (decyzja miesiąca, 0 środków; Kościół −10, chadecja −5, sprzeciw Lewicy −5, zaufanie robotników i inteligencji +2) albo „Nie zmieniamy linii” (bez decyzji miesiąca; karta nie wraca). Rozejm zrywa złożenie projektu świeckiej szkoły albo przerywania ciąży, kampania przeciw władzy kleru nad szkołą (droga `o1` karty szkoły świeckiej), poparcie rozdziału Kościoła od państwa w debacie konstytucyjnej i świecka ustawa naszych ministerstw (szkoła świecka, śluby cywilne, równe prawa kobiet): Kościół −15, chadecja −8; karty mówią o tym przed wyborem, a strona miesiąca po zerwaniu. Karta jest pomysłem gry (PL-CARDS-1.83).

**Z — 1.81 (decyzje D1–D5 z 12 XII 2026):** osiem kolejnych pilnych kart następstw przychodzi po latach od drogi z karty ustawy albo od ustawy: w kryzysie, gdy bezrobocie wynosi co najmniej 7,5% (D1), albo pod rządami obozu. Działają jak karty 1.80, a dwie z nich bez odpowiedzi przepadają bez skutków. „Kasa zasiłków w kryzysie” (dwa lata po ustawie o bezrobotnych, w kryzysie, potem co dwa lata; skarb pokrywa deficyt, zaostrzenie zasad albo wyższe składki), „Komisarze w kasach chorych” (rok rządów obozu, gdy nasi ludzie weszli do zarządów kas; protest bez głosowania — D4 albo nasi ludzie jako doradcy), „Rada miejska rozwiązana” (dwa lata po robotach miejskich, w kryzysie pod rządami obozu; protest za 1 jednostkę), „Spółdzielnia w kryzysie” (dwa lata po założeniu spółdzielni; pożyczki czynszowe za 1 jednostkę albo eksmisje), „Eksmisje zimą” (w październiku albo listopadzie kryzysu, dwa lata po związku lokatorów, także przed 1931 — D2; krótki projekt idzie pod prawdziwe głosowanie Sejmu, a karta mówi wcześniej, co przewiduje rachuba klubów, albo biuro rozjemcze za 1 jednostkę; bez odpowiedzi przepada), „Broń Milicji” (pół roku rządów obozu, gdy Milicja jest uzbrojona; oddanie broni albo ukrycie z szansą jedną trzecią, że policja ją znajdzie i rząd zakaże Milicji), „Piekło kobiet” (od I 1930, gdy zabraliśmy głos w sprawie przerwania ciąży) i „Nasz plan robót wraca” (w kryzysie, gdy nowy premier spoza obozu nie ma większości bez nas, a resort pracy nie jest nasz; wejście do rządu z resortem pracy — D5 — albo poparcie z zewnątrz, a w obu razach rząd i jego kluby uchwalają z nami mniejszą wersję robót; bez odpowiedzi przepada). Na kartach pacyfikacji w obu ścieżkach porozumienie z legalnymi partiami ukraińskimi zwiększa zysk z potępienia (albo z zakazu odpowiedzialności zbiorowej przez naszego ministra) o 3 i stratę z milczenia (albo z przyzwolenia naszego ministra) o 5, a milczenie i przyzwolenie zrywają porozumienie. Uzbrojona Milicja liczy się w walkach zamachu od 400 członków (D3). Zabójstwo Hołówki (1931) czeka, aż gra dojdzie do 1931 roku. Źródła i uproszczenia: `HISTORICAL_SOURCES.md`, PL-CARDS-1.81.

**Z — 1.78 (prośba użytkownika, uwagi do trzech makiet i decyzje z 12 XII 2026):** każda z dwunastu kart ustaw (`polish_bill_*`) jest sprawą PPS, a nie samą ustawą. Karta mówi w dwóch zdaniach, w czym rzecz, i daje trzy drogi: „Wnosimy projekt do Sejmu” (1 jednostka środków i decyzja miesiąca; w rządzie bez naszego resortu „Proponujemy ustawę partnerom”, a także oba kompromisy jako propozycje dla partnerów), do trzech dróg poza Sejmem (wiece, strajki, spółdzielnie, związek lokatorów, kasy chorych, własne szkoły, poradnia, porozumienie z legalnymi partiami ukraińskimi, Milicja; każda z kosztem i decyzją miesiąca) oraz „Nie podejmujemy tej sprawy” (koszt 0, bez decyzji miesiąca, z wypisanymi korzyściami). Okrojonych wersji nie ma. W następnym miesiącu pilna karta `polish_initiative_vote` „Debata nad naszym projektem”: projekt z większością idzie pod głosowanie; bez większości PPS głosuje go bez zmian, zawiera jeden z dwóch kompromisów (1 jednostka środków; kompromis nazywa kluby, które głosują za albo przeciw) albo go wycofuje; karta wojska ma własne „Głosujemy projekt mimo gróźb” i „Ustępujemy piłsudczykom i wycofujemy projekt”. Po każdym głosowaniu, także po wycofaniu, strona „Poza Sejmem” daje drogi karty jeszcze raz albo „Nie robimy nic więcej” (1A). Kluby rządu bez PPS głosują według własnego zdania, gdy nasze stosunki z partią premiera wynoszą co najmniej 65 (2A). Parlamentaryzm dodaje 6 do oceny naszych projektów przez każdy klub; reformizm o połowę zmniejsza sprzeciw Lewicy przy kompromisie; radykalizm dodaje zaufania i mobilizuje prawicę na ulicy; wyszkolona Milicja albo militaryzm chronią wiece przed policją; uzwiązkowienie obniża koszt naszych instytucji o 1; etatyzm i partia miast dodają zaufania przy drogach miejskich; federalizm poprawia porozumienie z mniejszościami. Każdy wybór zapisuje się w historii karty (`lawCardRecord(S, id).history`) dla przyszłych następstw. Źródła i uproszczenia: `PL-CARDS-1.78`.

### 7.3. Budżet i koszty kryzysu — `parliament.finance_amendment`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Parlament; pula albo agenda faktycznego pakietu. Od 0.74 karta pilna talii Parlament do miesiąca głosowania pakietu (referencja 4.4) | Z |
| Dostęp | `canUseBudgetCard`: aktywny gabinet, oczekujący budżet albo pakiet fiskalny, PPS w gabinecie albo z obowiązującym wsparciem tego gabinetu | Z / P |
| Koszt | 1 T za zwykłą inicjatywę; odpowiedź na obowiązkową ofertę 0 T | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | Brak; każda próba kosztuje 1 T, a odrzuconej oferty nie ponawia się bez zmiany oferty albo sytuacji (8.3) | Z / P |
| Wyjątek | Opozycja głosuje nad budżetem w obowiązkowej procedurze, ale nie ma tej karty; zakończenie wsparcia ją wyłącza | Z |
| Zapisuje | Oferta w `Negotiation`; instrumenty `Policy` (11.9) po przyjęciu | P |
| Odczytują | Budżet (11.2), instrumenty (11.9), reakcja kapitału (11.7) | P |
| Co zostaje po karcie | Przyjęta poprawka nadal wymaga legalnego finansowania i głosowania | Z |
| Obecny kod | `source/scenes/polish_budget_package.scene.dry` (etap 4, 0.45): stała karta, gdy pakiet gabinetu, którego PPS jest członkiem albo który wspiera, czeka na głosowanie Sejmu; odpowiedź 0 T raz na pakiet. Pakiety i przegląd gabinetu w `source/rules/polish_projects.js`. Odziedziczona `source/scenes/government_affairs/fiscal_policy.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.10, 11.9, 9.7; test „Budżet” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Poprzeć pakiet | — | Poparcie pakietu w zaproponowanym kształcie | Odpowiedzialność za popartą politykę (5.4) | Z |
| Chronić wydatki robotnicze | — | Warunek usunięcia cięcia wskazanych świadczeń; budżet traci tę oszczędność | Ocena partnerów 8.3 | Z / P |
| Przenieść ciężar na majątek | — | Oferta z podatkiem progresywnym albo nadzwyczajnym podatkiem majątkowym (11.9) | Presja kapitału +4 albo +8 | Z / P |
| Zaproponować pożyczkę zamiast cięć | kredyt <40; brak zgody finansujących | Oferta z krajową pożyczką (11.9): +3 B przez 6 M, potem −1 B przez 12 M | Następna pożyczka dopiero po zakończeniu obsługi | Z / P |
| Odmówić | — | Brak poparcia pakietu | — | Z |

Opcje korzystają z gotowych narzędzi 11.9, a warunki PPS partnerzy oceniają według 8.3 (Z — 0.36). Jeśli głosy PPS były potrzebne, odmowa oznacza upadek pakietu.

**Otwarte pytania:** brak.

**Z — 1.77 (uwaga użytkownika i decyzja 2A z 11 XII 2026):** gdy PPS zasiada w rządzie, na którego czele stoi inna partia, opcje „Głosuj przeciw” i „Wstrzymaj się” mówią, że premier zagrozi odwołaniem naszych ministrów, i prowadzą na stronę „Premier grozi”. Są na niej trzy opcje, jak na karcie „Piłsudski żąda posłuszeństwa”: „Ustępujemy” (PPS jednak głosuje za pakietem), „Odchodzimy z rządu” (rząd bez większości bez nas upada, rząd z większością rządzi dalej) i „Opieramy się na naszych organizacjach” (gdy rząd nie ma większości bez nas, premier ustępuje; inaczej ustępuje tylko z szansą zależną od siły związków i Milicji, a w przeciwnym razie odwołuje naszych ministrów). PPS, która popiera rząd z zewnątrz, nie słyszy tej groźby.

**Z — 1.92 (uwagi użytkownika 12 i 13, decyzja 13A z 13 XII 2026):** wstęp mówi prostymi zdaniami, dlaczego państwu brakuje pieniędzy (np. „bo wydatki przewyższają dochody”) i czego chce rząd („Rząd chce podnieść podatki pośrednie ukryte w cenach codziennych towarów: budżet zyska, ale …”); karta ma trzy odpowiedzi, bez „Nie teraz”.

**Z — 1.11 (decyzje 6A i 1A z 8 XI 2026):** karta nazywa się „Budżet w kryzysie”. Mówi prostymi słowami, czego państwu brakuje, co rząd proponuje i co to da, i ma cztery odpowiedzi bez kosztu akcji: Poprzyj, Głosuj przeciw, Wstrzymaj się (nowa), Nie teraz; warunki PPS (chroń wydatki, przenieś obciążenie, pożyczka zamiast cięć) zniknęły z karty. Gdy Skarb ma PPS, a budżet jest poniżej zera, pilna karta talii rządowej `polish_gov_budget_plan` „Budżet w kryzysie: nasz plan” przedstawia Sejmowi ustawę budżetową z jednym z czterech instrumentów; Sejm głosuje przy rozliczeniu następnego miesiąca, a przyjęta ustawa daje o 1 B więcej niż ta sama decyzja na karcie Skarbu (referencja 23.84).

### 7.4. Reforma konstytucyjna — `parliament.constitution_project`

**Z — 2.02 (decyzja użytkownika 8 z 20 XII 2026):** w rozdziale III, gdy premier jest z PPS, w talii „Parlament” przychodzi osobna karta „Nasza poprawka konstytucji” (`polish_our_amendment`) z dwiema zmianami: „Sejm odzyskuje pełnię władzy” (uchylenie rozwiązania Sejmu na wniosek rządu i dekretów z noweli 1926 roku) i „Izba Pracy w miejsce Senatu”. Każda zmiana raz w rozdziale, za decyzję miesiąca, wymaga dwóch trzecich głosów w Sejmie i w Senacie przy obecności co najmniej połowy członków (art. 125); karta podaje z góry liczbę głosów za i przeciw. Obóz głosuje przeciw, a przeciw końcowi Senatu także kluby, które go stworzyły w 1920 roku (`PolishSecurity.ourAmendmentChoose`, PL-CARDS-2.02).

**Z — 2.03 (decyzja użytkownika 3 z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.03”):** pod rządami prawicy w rozdziale III, od I 1933, przychodzi wydarzenie „Poprawka narodowa” (`polish_event_national_amendment`): rząd chce skreślić artykuły 109 i 110 o prawach mniejszości. Kluby rządu głosują za, lewica, kluby mniejszości, klub obozu i rozłamowcy z PPS przeciw, a pozostałe według programu; nie ma wyjścia z sali. Opcje: „Głosujemy przeciw” albo protest za 2 jednostki środków, po którym przeciw głosują też kluby, z którymi mamy stosunki co najmniej 50. Przyjęta poprawka obniża demokrację o 3 i jest precedensem prawicy (`PolishSecurity.nationalCounts`, `nationalChoose`, PL-CARDS-2.03).

**Z — 1.90 (decyzja 4A z 13 XII 2026):** wniosek o arbitrażu prezydenckim jest otwarty przy każdej linii i przyjmuje linię „Silniejsza prezydentura” (4.4).

**Z — 0.82 (decyzje użytkownika z 21 X 2026):** karta wyszła z talii. Zmiany konstytucji to siedem wniosków wydarzenia debaty konstytucyjnej (`politics.constitution_debate`, XII 1924, raz, 0 T): PPS zaznacza popierane wnioski w kolejności ważności — gwarancje demokratyczne, rozdział Kościoła od państwa, konstruktywne wotum nieufności, referendum ludowe, arbitraż prezydencki (linia silniejszej prezydentury), Izba Pracy w miejsce Senatu albo jedna izba (linia parlamentaryzmu albo rad robotniczych; wykluczają się). Co miesiąc Komisja Konstytucyjna może skierować jeden wniosek pod obrady (17/10/7/3,5% według miejsca); wtedy pilna karta `polish_constitution_vote` „Głosowanie nad zmianą konstytucji” (talia „Parlament”, 0 T) podaje wynik obu izb tego samego dnia (2/3 głosów za i przeciw, bez podpisów); przyjęta zmiana obowiązuje od razu za 1 B przez 1 M, odrzucony wniosek nie wraca. Poniższa tabela opisuje kartę do 0.81 (referencja 7.6).

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Parlament; pula przygotowania, potem agenda. Od 0.74 wniosek składa się w tej karcie, która przy przygotowanym tekście jest kartą pilną (referencja 4.4) | Z |
| Dostęp | Od debaty konstytucyjnej (wydarzenie z grudnia 1924, od 0.56; wcześniej od stycznia 1922); wniosek wymaga co najmniej 111 posłów (7.1) | H / P |
| Koszt | Przygotowanie 2 główne akcje; wykonanie obciąża 1 B przez 1 M, bez utrzymania | P |
| Limit wyboru | Jeden projekt na transakcję; trzy odrębne projekty | Z |
| Odnowienie | Brak; odrzuconej oferty nie ponawia się bez zmiany (Z — 0.36) | Z / P |
| Wyjątek | Doradca zastępuje krok tylko wtedy, gdy jego akcja obejmuje ten projekt; „Defend Constitutional Democracy” go nie przygotowuje | P |
| Zapisuje | `Q.polish_presidency.constitution.reforms`: trzy pola, domyślnie false; własny `law_id` każdego projektu | P |
| Odczytują | Zmiana konstytucji (7.1), odwołanie gabinetu (C7), wcześniejsze wybory (7.4) | P |
| Co zostaje po karcie | Projekt w agendzie od przygotowania; skutek po promulgacji i 1 M wdrożenia | P |
| Obecny kod | Z — 0.56: karta czeka na wydarzenie `source/scenes/polish_event_constitution_debate.scene.dry` (grudzień 1924). `polish_constitution_project` (scena usunięta w 2.41) (etap 4, 0.45) w talii „Parliament”: pierwsza akcja przygotowuje tekst, druga składa wniosek w stałej karcie `polish_agenda` (usuniętej w 0.93). Rekord `Q.polish_presidency.constitution.reforms`; `constructive_vonc` jest jego adapterem. Własne przygotowanie arbitrażu prezydenta zablokowane do etapu 5. Odziedziczona `source/scenes/government_affairs/constitutional_reform.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 7.1, 7.6, 12.4, 17.10; testy „Trzy reformy”, „Szczególna większość”, „C5–C7”, „Debata o konstytucji” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Gwarancje demokratyczne (`democratic_guarantees`) | brak 2/3 w obu izbach przy co najmniej połowie składu | Po wykonaniu: demokracja +3 raz; Wyzwolenie i oba segmenty mniejszości +4 relacji; ZLN przeciw ofercie | Skarga na konkretną represję z terminem t+1; uchylenie tylko tego zakazu | Z / P |
| Konstruktywne wotum nieufności (`constructive_vonc`) | jak wyżej | Obalenie gabinetu wymaga jednocześnie 223 głosów dla uzgodnionego następcy | Chroni też gabinet, którego PPS nie chce | Z / P |
| Arbitraż prezydenta (`presidential_arbitration`) | jak wyżej; własne przygotowanie PPS bez linii `strong_presidency` (10.8) | Po 2 nieudanych próbach powołania gabinetu w 3 M prezydent może rozwiązać Sejm z kontrasygnatą premiera pełniącego obowiązki | Lewica +8 sprzeciwu; sprzeczna umowa demokratyczna wymaga renegocjacji; wybory według kalendarza | Z / P |

**Otwarte pytania:** brak.

### 7.5. Parlamentarna kontrola wojska — `parliament.army_oversight`

**Z — 1.95 (uwaga użytkownika „Usuńmy te opcje z tamtąd” z 14 XII 2026):** opcja „Zbroimy własną Milicję” zniknęła ze strony poza Sejmem, więc karta „Cywilny nadzór nad wojskiem” nie ma już drogi poza Sejmem ani zdania „Poza Sejmem możemy jeszcze działać”. Karta następstwa „Broń Milicji” zostaje dla gier, w których Milicja jest już uzbrojona.

**Z — 1.89 (uwaga użytkownika i decyzja 17A „ostrożnie” z 13 XII 2026):** za ustawą PPS o pełnym nadzorze cywilnym nad wojskiem głosują endecja, chadecja i PSL „Piast”, wzorem projektu Szeptyckiego z 27 VI 1923 r. z rządu Witosa; przyjaciele Piłsudskiego są przeciw. Ustawa wniesiona w IX 1923 r. przechodzi w X 1923 r., lojalność wojska wobec legalnej władzy rośnie z 0,37 do 0,42, a zamach i tak przychodzi w V 1926 r. z tym samym wynikiem (kampania `constitutional_defense`).

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Parlament; od 0.57 pula przy konkretnej sprawie wojskowej, zanim powstanie projekt, albo po odrzuceniu ustawy projektu; przygotowany projekt czeka w agendzie | Z |
| Dostęp | Konkretna sprawa wojskowa bez projektu albo przygotowany projekt po odrzuconej ustawie (od 0.57; wcześniej każdy przygotowany projekt i otwarta sprawa) | Z |
| Koszt | 1 T za zwykłą inicjatywę; projekt kontroli cywilnej według 12.4 (duży, 1 B przez 3 M) | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | Brak; odrzuconej oferty nie ponawia się bez zmiany (Z — 0.36) | Z / P |
| Wyjątek | Przejście między kartą parlamentu a resortem nie tworzy drugiego +0,05 lojalności za ten sam zakres (16.3) | P |
| Zapisuje | Projekt kontroli cywilnej (12.1) z `force_ids` | P |
| Odczytują | Lojalności zgrupowań (16.1–16.3), zdolność zamachowa (16.2) | P |
| Co zostaje po karcie | Projekt w agendzie; skutki dopiero po akcie i wykonaniu | P |
| Obecny kod | `polish_parliament_army_oversight` (scena usunięta w 2.41) i `source/rules/polish_projects.js` (etap 7, 0.48): dwie opcje, jeden projekt `army_control` przygotowany przez Sejm, ustawa w agendzie; odrzucona ustawa nie wraca bez zmiany prognozy. Odziedziczona `source/scenes/government_affairs/military_policy.scene.dry` ma warunek `not polish_security_rules` | K |
| Źródła i testy | 17.10, 12.4, 16.3, 17.12.4; test „Nominacja” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Pełniejszy nadzór cywilny | brak procedury albo głosów | Projekt kontroli cywilnej: w ofercie `army=+2`; 1 B przez 3 M | Po wykonaniu wskazana grupa +0,05 lojalności legalnej, odjęte proporcjonalnie od pozostałych | Z / P |
| Ograniczona reforma | jak wyżej | Kompromisowa wersja tego samego projektu: w ofercie `army=0`; 1 B przez 2 M | Po wykonaniu wskazana grupa +0,025 lojalności legalnej | Z / P |

Nie ma płatnych „wyjaśnień ministra” ani „odłożenia”; zamknięcie karty jest bezpłatne (Z — 0.36). Ograniczona reforma łatwiej zdobywa zgodę Piasta, NPR i chadecji, bo ich ideał w sprawach wojska to kompromis (0 w 8.6).

**Otwarte pytania:** brak.

**Z — 0.81 (uwagi użytkownika z 20 X 2026):** karta wyszła z talii; cywilny nadzór nad wojskiem jest ustawą karty „Inicjatywa ustawodawcza”: wniesienie pełnego nadzoru kosztuje sprzeciw piłsudczyków (+8) i relację z Piłsudskim (−10), a kluby życzliwe Piłsudskiemu głosują przeciw; kompromis przechodzi łatwiej (referencja 17.15).

### 7.6. Stosunek do rządu — `parliament.government_support`

**Z — 1.99 (decyzja użytkownika 5A z 18 XII 2026; konspekt rozdziałów III–IV, §6):** w rozdziale III, gdy słaby obóz Piłsudskiego nie ma większości bez PPS, a PPS jest w jego rządzie albo go popiera, w talii „Parlament” przychodzi osobna karta „Warunki poparcia” (`polish_parl_support_terms`). Ma dwie opcje, każda raz, obie z kosztem 0 jednostek środków: „Roboty publiczne od razu” (przez dwa lata 8 jednostek robót publicznych, bezrobocie niższe o około 2 punkty) i „Amnestia” (więźniowie z 1930 roku wolni, sprawa brzeska zamknięta). Zakazu Obozu Wielkiej Polski karta nie proponuje (uwaga użytkownika).

**Z — 1.91 (uwaga użytkownika 5 i decyzje 5A, 5a, 5b, a i b z 13 XII 2026):** karta „Poparcie dla rządu”, gdy tolerujemy rząd z zewnątrz, przychodzi tylko wtedy, gdy rząd wystąpił przeciw nam, i mówi w dwóch zdaniach, co zrobił i ile znaczą nasze głosy. Powody (`PolishGovernment.supportCardCause`, `supportProvocation`) i ich zdania: pakiet z podatkami pośrednimi, cłami fiskalnymi, cięciami wydatków administracji albo cięciem zasiłku dla bezrobotnych („Rząd zgłosił pakiet, który przewiduje …, a to uderza w naszych wyborców”); niedotrzymana obietnica z naszej umowy, nazwana; policja przeciw strajkowi naszych związków; militaryzacja kolei przeciw strajkowi kolejarzy (5a); odrzucenie naszej ustawy, gdy przeciw niej głosowali posłowie partii rządu, wymienieni z nazwy (5b). Każdy powód działa przez dwa miesiące i tylko wobec obecnego gabinetu. Drugie zdanie mówi, czy rząd ma większość bez nas. Spór o naczelne władze wojskowe przynosi kartę „Spór o wojsko” na dwa miesiące co pół roku, póki jest otwarty (decyzja a), bo tylko tak tolerująca PPS może prosić o kompromis z Piłsudskim. Bez powodu nie można wycofać poparcia (decyzja b). Opcje: „Zapewniamy premiera, że może na nas liczyć” (koszt 0, +2 stosunków z partiami rządu), jeden warunek na opcję — zasiłki z zapewnionym finansowaniem, reforma albo kompromis wojskowy — stawiany pod groźbą, gdy rząd potrzebuje naszych głosów i nie zlekceważył ich po naszym wycofaniu, a inaczej jako prośba za 2 jednostki środków z szansą równą stosunkom z partią premiera, oraz wycofanie poparcia. Nagłówek karty to „Rząd działa przeciw nam”, „Spór o wojsko” albo „Wotum nieufności”. Etykiety „Premier”, „Stanowisko PPS” i „Deklarowane poparcie” zniknęły. Utrzymane tolerowanie trwa bez terminu, „dopóki rząd nie wystąpi przeciw nam”.

**Z — 1.90 (uwaga użytkownika i decyzja 2A z 13 XII 2026):** przeglądu tolerowania po trzech miesiącach już nie ma. Po sześciu miesiącach tolerowania raz przychodzi karta końca terminu: utrzymać poparcie, przekonać rząd za 2 jednostki środków (z groźbą, gdy rząd potrzebuje naszych głosów) albo je wycofać. Utrzymane, tolerowanie trwa bez terminu, a karta „Poparcie dla rządu” jest odtąd stale w talii Parlament: mówi, co rząd robi w budżecie, i ma opcje wycofania, przekonania i groźby. Inne poparcie z zewnątrz zachowuje dawny rytm pół roku.

**Z — 1.92 (uwaga użytkownika 6 i decyzja 6A z 13 XII 2026):** strona tworzenia gabinetu z jedną odpowiedzią „O cześć wam, panowie sarmaci…!” przychodzi za każdym razem, gdy ta koalicja obali rząd: także gdy PPS w rządzie albo tolerując go głosowała przeciw („Głosowaliśmy przeciw, ale to nie wystarczyło.”), gdy głosowała z nimi i gdy rząd podał się do dymisji, bo koalicja z niego wyszła.

**Z — 1.89 (uwagi użytkownika i decyzja 10A z 13 XII 2026):** wniosek PSL „Piast”, chadecji i endecji mówi, że „zawiązują koalicję w sprawie gabinetu” (bez ziemi). Gdy nasze głosy nie mogą zmienić wyniku głosowania nad odwołaniem, karty z wnioskiem nie ma, a Sejm głosuje nad nim przy następnym rozliczeniu.

**Z — 1.75 (uwaga użytkownika z 10 XII 2026):** po naszym wycofaniu poparcia albo wyjściu z rządu nie ma już strony z wnioskiem o odwołanie gabinetu. Rząd, który bez naszych głosów nie ma większości, od razu podaje się do dymisji i zaczyna się tworzenie nowego rządu; rząd z większością rządzi dalej. Opis opcji mówi to z góry: „Bez naszych głosów rząd nie ma większości, więc upadnie.” albo „Rząd ma większość także bez naszych głosów, więc będzie rządził dalej.”, a po wyborze jedna krótka strona podaje wynik. Wyjątki: po reformie konstruktywnego wotum nieufności rząd bez większości rządzi dalej, dopóki Sejm nie wybierze następcy, a na ścieżce sanacyjnej rozdziału II prezydent utrzymuje rząd obozu. Tak samo przy zerwaniu koalicji, wyjściu z rządu po cięciach budżetu i przy oszczędnościach 1926. Wniosek opozycji, gdy PPS jest poza rządem, i wniosek po odejściu innego partnera zostają bez zmian.

**Z — 1.74 (decyzja użytkownika 3B z 10 XII 2026, wzorem prostego wyboru oryginału):** przegląd po trzech miesiącach tolerowania i koniec sześciu miesięcy to jedna prosta karta: wstęp mówi, na co rząd stawia w budżecie („W budżecie stawia on na cięcia wydatków państwa i podatki, które płacą wszyscy. Nie zgadzamy się z tym, ale rząd ma większość także bez naszych głosów.”), a opcje to „Utrzymujemy poparcie bez zmian” (0), „Przekonujemy rząd do zmian” (2 jednostki środków; prośba o zasiłki dla bezrobotnych z zapewnionym finansowaniem, szansa równa naszym stosunkom z premierem, od 10 do 90%; poparcie trwa dalej), groźba „Żądamy zasiłków…, inaczej wycofamy poparcie” tylko wtedy, gdy rząd potrzebuje naszych głosów, i „Wycofujemy poparcie” (0). Bez prośby o trzy dodatkowe miesiące, prośby bez groźby i „Nie teraz”. Strony odpowiedzi mówią prostymi zdaniami, kto się zgadza, a kto odmawia i dlaczego, partie z tym samym powodem razem („Zgadzają się tylko PSL „Wyzwolenie” i Władysław Grabski; NPR, PSL „Piast”, chadecja i endecja odmawiają, bo ten program jest zbyt odległy od ich poglądów.”), a werdykt stoi na początku („Rząd odrzuca naszą prośbę.”).

**Z — 1.68 (decyzje użytkownika 1A i 9A z 5 XII 2026):** gdy gabinet ma większość także bez PPS (partnerzy i zaplecze bez PPS mają co najmniej większość, `PolishGovernment.majorityWithoutPPS`), groźba „Wynegocjować ustępstwa” jest wyszarzona z powodem („Rząd ma większość także bez naszych głosów, więc groźba nic nie znaczy.”, w koalicji „Koalicja ma większość także bez nas, więc groźba wyjścia z rządu nic nie znaczy.”), a karta przeglądu poparcia mówi, że możemy utrzymać poparcie, poprosić o nowe ustępstwo bez groźby albo wycofać poparcie; prośba bez groźby zostaje. Karta poparcia mówi, kiedy zdecydowaliśmy: „W {miesiącu} poparliśmy ten rząd z zewnątrz” albo „W {miesiącu} ostatni raz zdecydowaliśmy o poparciu tego rządu”. Rząd powołany bez głosowania (np. rząd kryzysowy po zamachu) pokazuje w zakładce Państwo liczbę posłów partii, które go popierają, zamiast „null posłów”.

**Z — 0.98 (decyzje użytkownika z 7 XI 2026):** gdy PPS jest w rządzie, kartą jest „Spory w koalicji” (`government.coalition_affairs`): ustąp koalicjantom (−20 u wszystkich; niezadowolenie Lewicy albo Centrum PPS +5 zależnie od koalicji), przekonaj ich w rozmowach (2 jednostki środków, −10), zerwij koalicję (frakcja niechętna ustępstwom −10) i — przy sporze o wojsko — propozycja kompromisu z Piłsudskim; bez żądań z groźbą. Nowa pilna karta „Kryzys koalicyjny” (`government.coalition_crisis`) przy napięciu 60. Przyjęte żądania wchodzą do planu rządu. Referencja 9.8.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Parlament („Poparcie dla rządu”); od 0.64 przy PPS w gabinecie talia „Sprawy rządu” („Sprawy koalicji”, `government.coalition_affairs`); pula i gwarantowana odpowiedź na kryzys umowy; od 0.74 odpowiedź jest kartą pilną talii rządu (PPS w gabinecie) albo Parlamentu (referencja 4.4) | Z |
| Dostęp | Rzeczywista relacja PPS z gabinetem: od 0.64 tolerowanie — karta poparcia, członkostwo — karta koalicji; w opozycji przy konkretnej inicjatywie odwołania | Z |
| Koszt | Zwykłe użycie 1 T, 0 R; przy ostrzeżeniu albo ultimatum odpowiedź 0 T raz na sprawę, także w odnowieniu | P |
| Limit wyboru | 1 opcja | Z |
| Odnowienie | cd 6 M na gabinet (od 0.56; wcześniej 3 M) i pół roku od powołania gabinetu; od razu na 2 M po działaniu gabinetu wbrew PPS | P |
| Wyjątek | Po odmowie `bargain` natychmiastowy wybór za 0 T: spełnić groźbę albo się cofnąć (M11) | Z |
| Zapisuje | `Negotiation` z jedną ofertą i odpowiedzią tak/nie; `Agreement` (zakres, termin); `S.cabinet.pps_threat_discounted`; wiarygodność PPS; relacje | P |
| Odczytują | Ocena ofert (8.3), umowy i napięcie (9.1–9.4), odwołanie (7.1), odpowiedzialność (5.6) | P |
| Co zostaje po karcie | Umowy i napięcie według 9.1–9.4; przyjęty postulat wykonuje zwykły wykonawca | P |
| Obecny kod | Z — 0.56: rytm i powód karty z `PolishGovernment.supportProvocation` (pakiet z podatkami pośrednimi, cłami, cięciami administracji albo zasiłku; złamane zobowiązanie). `source/scenes/polish_government_support.scene.dry` (1 T w talii „Parliament”) i stała karta odpowiedzi `source/scenes/polish_government_response.scene.dry` (0 T), etap 3, 0.44. Żądaniem w grze jest osłona pracownicza z 9.1; od etapu 4 przyjęta staje się obietnicą osłony w pełnym wariancie z terminem. Wzór menu: odziedziczona `source/scenes/government_affairs/dealing_with_toleration.scene.dry`. Niemieckiego automatycznego zarządzenia wyborów nie przenosimy (9.8). Od etapu 8 (0.49) przy otwartej sprawie wojskowej żądaniem może być też kompromis z Piłsudskim pod kontrolą cywilną (`military_compromise`), z groźbą albo bez niej; gabinet wykonuje go sam przy najbliższym przeglądzie, a umowa obowiązuje, dopóki ten gabinet rządzi (A3). Od 0.64 (decyzje 1A–3A użytkownika z 7 X 2026): `polish_government_support` tylko przy tolerowaniu; przy PPS w gabinecie `source/scenes/polish_coalition_affairs.scene.dry` w talii „Sprawy rządu” z tymi samymi opcjami w języku koalicji i z ustępstwem wobec koalicjantów (`PolishGovernment.coalitionCardAvailable`, `concessionStatus`, `coalitionConcession`) | K |
| Źródła i testy | 9.8, 9.1, 9.2, 9.3, 9.4, 8.3, 17.4, 17.10, 17.14; testy „Odpowiedź partnerowi 0.77”, „Groźba przyjęta”, „Groźba odrzucona”, „Groźba po cofnięciu”, „Perswazja”, „Rząd bez potrzeby PPS”, „Poparcie gabinetu”, „Utrata partnera”, „C5–C7”, „Sprawy koalicji 0.64” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Zakończyć poparcie (`withdraw`) | PPS w opozycji | Wycofanie tolerowania albo ministrów; w tej samej sekwencji decyzja o poparciu odwołania | Odwołanie zależy od głosów i prawa; frakcje reagują na faktyczne zerwanie | Z / P |
| Wynegocjować ustępstwa (`bargain`) | — | Ocena 8.3 ze składnikiem potrzeby; przyjęta oferta zapisuje zakres i termin; każda partia, która ją przyjęła, −3 relacji z PPS | Odmowa: od razu spełnić groźbę albo cofnąć się (wiarygodność −5, `pps_threat_discounted=true`) | Z / P |
| Przekonać rząd (`persuade`) | — | Ocena 8.3 z `need=0`; sukces przy wyniku ≥60 i braku czerwonych linii; relacje bez zmian | Po odmowie zostaje dotychczasowe poparcie | Z / P |
| Ustąpić koalicjantom (`concession`; tylko „Sprawy koalicji”, od 0.64) | PPS poza gabinetem; brak napięcia w umowach koalicyjnych | Napięcie każdej umowy koalicyjnej PPS −20; sprzeciw Lewicy PPS +5; 1 T i odnowienie 6 M | Mniej ostrzeżeń i ultimatów | Z / P |
| Utrzymać poparcie (`maintain`) | poza ostrzeżeniem albo ultimatum partnera | Odpowiedź 0 T: bez nowego warunku; nie usuwa niewykonania | Własne zaplecze ocenia tolerowaną politykę | Z |
| W opozycji: poprzeć odwołanie gabinetu (`parliament.no_confidence`) | brak konkretnej inicjatywy; po reformie konstruktywnego wotum brak następcy | Głosowanie według 7.1 | Rząd może przetrwać mimo głosów PPS | Z / P |
| W opozycji: odmówić udziału w obalaniu | — | Głos przeciw albo wstrzymanie | — | Z |

Poza kryzysem nie ma opcji „Utrzymać poparcie”, a zamknięcie karty jest bezpłatne (Z — 0.36).

**Otwarte pytania:** brak.

### 7.7. Porozumienie wyborcze — `parliament.list_agreement`

**Z — 1.87 (uwaga użytkownika i decyzja 5B z 13 XII 2026, ze zmianą użytkownika):** przy każdych wyborach jest „Wspólna lista lewicy demokratycznej: PPS, PSL „Wyzwolenie” i NPR” (`dem_left`, progi 75 z obiema partiami). Po rozwiązaniu Sejmu z porozumieniem w obronie Republiki listy rozdziału I ustępują listom porozumienia: „Wspólna lista Centrolewu” wymienia swoje partie i mówi, które odeszły z porozumienia po kongresie, a dopóki są w nim PSL „Piast” albo chadecja, jest też lista samej lewicy porozumienia (`centrolew_left`), która pogarsza z nimi stosunki o 5. Przy porozumieniu samej lewicy tej listy nie ma.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Od 0.57 wydarzenie `polish_list_agreement` (kategoria 4) w pierwszym miesiącu okna list, nie karta talii; wcześniej Parlament, okno przygotowania list | Z |
| Dostęp | Otwarte okno list przed wyborami | P |
| Koszt | Od 0.57 propozycja 0 T jako odpowiedź na wydarzenie (wcześniej potwierdzenie 1 T raz, także przy odmowie partnerów) | P |
| Limit wyboru | Jeden wybór; w kampanii najwyżej jedno własne porozumienie | Z |
| Odnowienie | Ta sama decyzja na niezmienionym stanie nie daje nowej oceny ani premii; od 0.57 po odmowie pytanie wraca raz w drugim miesiącu okna, jeśli inna lista jest możliwa | P |
| Wyjątek | — | — |
| Zapisuje | `ElectoralAlliance` (`members`, `accepted_by`, `nomination_terms`, `valid_until`, `withdrawal_rules`); `Negotiation.kind=electoral_list` | P |
| Odczytują | Metoda wyborcza (6.1); ocena ofert (8.3), gdzie `portfolioFit` oznacza podział kandydatur | P |
| Co zostaje po karcie | Po zamknięciu list skład nie zmienia się zwykłą kartą relacji. Po wyborach członkowie mają osobne kluby | Z |
| Obecny kod | `source/scenes/polish_list_agreement.scene.dry` (etap 3, 0.44): okno IX–X 1922 i XII 1927–I 1928, stałe profile list `list_profiles_v1` (P), przyjęta lista w `S.parliament.alliances` i w liczeniu mandatów | K |
| Źródła i testy | 6.2, 6.5, 8.3, 17.10, 17.14; testy „Skład porozumienia”, „Mandaty”, „C2/C3” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Samodzielna lista PPS („Idziemy do wyborów sami”, od 0.57 opcja wydarzenia) | — | Pełny program i własne nominacje; bez premii za odmowę sojuszu; zamyka pytanie na te wybory | — | Z |
| PPS–Wyzwolenie (`left_peasant`) | relacja z Wyzwoleniem <75 (od 0.58; w 0.57 <60, wcześniej <50); ocena <60; sprzeczna aktywna umowa | Wspólna lista; podział miejsc proporcjonalny do głosów | Reforma ziemska z równym dostępem i ochrona pracy jako zobowiązanie | Z / P |
| PPS–NPR (`labour`) | relacja z NPR <75 (od 0.58; w 0.57 <70, wcześniej <60); konfrontacyjny antyklerykalizm w programie | Wspólna lista | Ośmiogodzinny dzień pracy, osłona bezrobotnych, wolność religijna | Z / P |
| Wcześniejszy Centrolew (`centrolew_early`) | relacje z Wyzwoleniem, Piastem i NPR <75 (od 0.58; w 0.57 <70, wcześniej <60); mniej niż 2 wykonane wspólne zobowiązania z udziałem PPS | Wspólna lista czterech partii | Legalna zmiana rządów, minimum społeczne, kompromis ziemski i religijny. Pierwsze przyjęcie: Lewica +3 sprzeciwu | Z / P |
| Zabiegać o porozumienie z blokiem ludowym (`peasant`) | od 0.57 nieoferowane: to nie jest decyzja PPS (zostaje alternatywą stronnictw ludowych w ich ocenie listy) | PPS wspiera zbliżenie, ale nie tworzy cudzej listy | Silniejszy partner na wsi | Z / P |

Niepowodzenie zachowuje dotychczasową listę, domyślnie samodzielną. Pierwsze przyjęcie listy, której program rezygnuje z punktów programu robotniczego, daje Lewicy +3 sprzeciwu (Z — 0.36), bez powtórki, jeśli karę naliczyła już zmiana programu. W praktyce dotyczy to wcześniejszego Centrolewu; listy z Wyzwoleniem i z NPR zachowują ochronę pracy. Listy konkurentów (`christian_agrarian`, `chzjn`) powstają bez PPS.

**Otwarte pytania:** brak.

**Z — 2.00 (decyzje użytkownika N2A, N4A, D2 i D3A z 18 XII 2026; konspekt rozdziałów III–IV, §5, „Wdrożone w 2.00”):** od rozdziału III karta ma opcję „Wspólna lista z Bundem i robotniczo-chłopskimi partiami mniejszości” (`minority_left`), widoczną przy działającej „Wielonarodowości”. Wymaga otwartej drogi z mniejszościami i stosunków co najmniej 70 z klubem pozostałych mniejszości. Lista przejmuje piątą część wyborców mniejszości wśród robotników żydowskich oraz robotników i chłopów innych mniejszości, nigdy całego Koła Żydowskiego; jej posłowie siedzą w klubie PPS, PPS traci 4% polskich wyborców na rzecz prawicy, a niezadowolenie Centrum wzrasta (+3). W rozdziale III nie ma wyborów do Sejmu, więc opcja zadziała od rozdziału IV (PL-CARDS-2.00).

**Z — 2.09 (decyzja użytkownika L1A z 26 XII 2026):** po zjednoczeniu ludowców karta ma opcję „Wspólna lista PPS i Stronnictwa Ludowego” (`sl_left`, próg stosunków 75), a listy z jedną z dwóch partii ludowych są niedostępne („Stronnictwo Ludowe idzie do wyborów w całości, na jednej liście.”). Gdy Stronnictwo nie idzie z nami, ma w wyborach jedną listę „Stronnictwo Ludowe” (`PolishSecurity.peasantsAlliances`), pokazywaną bez podziału na dwie partie. Gdy „Wyzwolenie” jest częścią PPS, listy z nim są niedostępne (PL-CARDS-2.09).

### 7.8. Wybór marszałka — `parliament.speaker_election`

**Z — 1.67 (decyzje użytkownika 2 i 2b A z 5 XII 2026):** opcje nazywają partię kandydata: „Popieramy kandydata PSL „Wyzwolenie””, „Popieramy kandydata PSL „Piast”” i „Zgłaszamy własnego kandydata”, a imię i nazwisko jest w opisie („Koszt: 0 jednostek środków. Kandydatem jest …”). W rozdziale II na ścieżce S: własny kandydat, kandydat obozu i kandydat „Piasta”; na ścieżce L: własny i „Piasta”. Opis poparcia Rataja mówi, że liczy się ono jako dotrzymane porozumienie z „Piastem”, potrzebne do wspólnej listy lewicy i ludowców; bez zdań o komisjach sejmowych i regulaminie, które w grze nic nie robiły. Skutki bez zmian (Piast +4 i dwa dotrzymane zobowiązania).

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Obowiązkowa sekwencja; instancje `parliament.speaker_1922` i wakancje urzędu | Z |
| Wyzwalacz | Wybrany parlament bez marszałka albo wakat urzędu | Z |
| Okno | Po wyborach 1922, przed grudniową prezydenturą; wakat w dowolnym czasie | P |
| Kolejka | Kategoria 3 z 4.5: wybory i prawnie ustalone głosowania | P |
| Powtarzalność | Nowa instancja przy wakacie; bezpiecznik: nowe głosowanie w następnym miesiącu (M06) | Z |
| Koszt odpowiedzi | Stanowisko PPS 0 T; wcześniejsze dobrowolne negocjacje kosztują zwykłą akcję | P |
| Bez odpowiedzi | Sekwencja obowiązkowa; wybór jest wymagany | Z |
| Zapisuje | `EventRun.payload`: głosy, ewentualne `tie_break`, zwycięzca; aktualny marszałek | P |
| Odczytują | Sukcesja prezydenta (7.3, C9), mediator ugody w zamachu (16.8.5) | P |
| Co zostaje po karcie | Urząd i ewentualna umowa, np. o komisji z Piastem | P |
| Obecny kod | `source/scenes/polish_speaker_election.scene.dry` i `source/rules/polish_institutions.js`: wybór marszałka z głosów klubów, zapis w `S.parliament.speaker_elections` (etap 2) | K |
| Źródła i testy | 7.5, 7.3, 17.10, 17.14; testy „Marszałek i prezydent”, „Remis finalistów urzędu”, „Finał bez większości bezwzględnej”, „Kworum i kandydatury”, „Bezpiecznik wyboru urzędu”, „Zapis losowania urzędu”, „C5–C7” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Poprzeć Eugeniusza Śmiarowskiego | brak zgody kandydata | Wyzwolenie +4 relacji; Centrum −3 sprzeciwu, jeśli zgodne z jego linią | Urząd tylko po wygraniu głosowania; przegrana nie cofa efektu dotrzymanej obietnicy | H / Z / P |
| Uzgodnić poparcie Macieja Rataja | relacja z Piastem <45; brak przyjętego pakietu | Piast +4 relacji; Lewica +3 sprzeciwu, jeśli PPS obiecała wcześniej własnego kandydata | Umowa o konkretnej komisji albo procedurze | H / Z / P |
| Zgłosić Ignacego Daszyńskiego | brak zgody; relacja z Wyzwoleniem <60; żaden inny klub nie podpisuje nominacji | Bez premii za nominację; złamanie wcześniejszej umowy to zwykłe naruszenie | Zwycięstwo: reputacja PPS +5 | Z / P |

Do jednego głosowania trafiają wszystkie podtrzymane kandydatury. Kworum ≥148; zwycięzca ma ponad połowę ważnych głosów; bez tego dogrywka dwóch pierwszych, którą wygrywa większa liczba głosów; przy remisie losowanie 50/50 (M06). H: Rataj i Śmiarowski rywalizowali o urząd w 1922; kandydatura Daszyńskiego to alternatywa P.

**Otwarte pytania:** brak.

**Z — 0.80 (uwagi użytkownika z 20 X 2026):** opcje mówią, co daje poparcie kandydata (relacja z jego partią, umowa Rataja o komisjach i regulaminie, wiarygodność przy wygranej Daszyńskiego); bez zdań o premii za zgłoszenie i o zapisie wyniku (referencja 7.5).

### 7.9. Wybór prezydenta — `presidency.election`

**Z — 1.99 (decyzja użytkownika 3A z 18 XII 2026; konspekt rozdziałów III–IV, §3.6 i §6):** w rozdziale III, gdy rządzi obóz, wybór prezydenta po siedmiu latach Mościckiego (V 1933) to wydarzenie „Wybór prezydenta” z czterema opcjami: kandydat najsilniejszej frakcji PPS (Centrum — Arciszewski, Lewica — Barlicki, związkowcy — Żuławski, piłsudczycy — Moraczewski), „Wspólny kandydat z ludowcami: Maciej Rataj”, „Głosujemy na Ignacego Mościckiego” albo „Nie bierzemy udziału w głosowaniu”. Przy silnym obozie Mościcki zawsze wygrywa. Wynik podaje głosy obu kandydatów.

**Z — 2.03 (decyzja użytkownika 7 z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.03”):** gdy siedmioletnia kadencja prezydenta kończy się w rozdziale III, a obóz nie rządzi, przychodzi „Wybór prezydenta” (`polish_event_president_open`) z mechanizmem z 1929 roku: wystawiamy kandydata najsilniejszej frakcji, od początku popieramy kandydata centrum (Maciej Rataj albo urzędujący prezydent z centrum) albo, gdy klub obozu ma co najmniej dziesiątą część Zgromadzenia, Ignacego Mościckiego; strona ostatniego głosowania przychodzi tylko wtedy, gdy nasz kandydat odpadł. Kandydatem prawicy jest Adolf Bniński, a gdy narodowcy mają co najmniej trzecią część Zgromadzenia, Roman Dmowski. Kluby rządu dają drugie głosy kandydatowi partii premiera (`PolishSecurity.openPresidentChoose`, PL-CARDS-2.03).

**Z — 1.85 (uwaga użytkownika z 13 XII 2026: „za każdym razem” zgłosić kandydata albo poprzeć kogoś na start, tylko prawdopodobnego):** każdy wybór prezydenta ma dwa kroki. Pierwsza strona: własny kandydat PPS albo „Poprzyj od początku …” — tylko dla kandydatów do przyjęcia dla PPS, którzy mają realne szanse: 9 XII 1922 Narutowicz i Wojciechowski, 20 XII 1922 Wojciechowski, 31 V 1926 Piłsudski, 1 VI 1926 Mościcki, na ścieżce L kandydat centrum. Poparcie od początku daje raz stosunki z partią kandydata +2. Strona „Ostatnie głosowanie” przychodzi tylko wtedy, gdy nasz kandydat (własny albo poparty) odpadł; inaczej PPS głosuje na niego bez tej strony. W 1926 roku puste kartki w ostatnim głosowaniu dają kandydatowi Piłsudskiego szansę 0,80 (PL-CARDS-1.85).

**Z — 1.75 (uwaga użytkownika z 10 XII 2026):** wybór prezydenta po zamachu (ścieżka S rozdziału II) to dwie osobne elekcje, jak 31 V i 1 VI 1926: pierwsza (zgłaszamy Piłsudskiego albo Zygmunta Marka) kończy się własną stroną „Wynik wyborów” („Zgromadzenie wybrało Piłsudskiego, także głosami PPS, ale Piłsudski nie przyjął urzędu. Następnego dnia Zgromadzenie zbierze się do nowych wyborów.”), a druga, „Nowy wybór prezydenta”, ma własną decyzję: głos na Ignacego Mościckiego albo na Adolfa Bnińskiego.

**Z — 1.70 (decyzje użytkownika 4A i 5 z 10 XII 2026):** zasada wyboru brzmi: „Pierwszego prezydenta Rzeczypospolitej wybiera Zgromadzenie Narodowe, czyli 444 posłów razem ze 111 senatorami. Głosuje się w turach: po każdej odpada kandydat z najmniejszą liczbą głosów, aż ktoś zdobędzie ponad połowę głosów.” Strona „Zabójstwo Gabriela Narutowicza” w sekwencji prezydenckiej nie ma już zdania o marszałku Sejmu zastępującym prezydenta; zostaje ono na karcie „Po zabójstwie” (9.5).

**Z — 1.67 (decyzje użytkownika 3 i 4 z 5 XII 2026):** w każdych wyborach prezydenta (9 i 20 XII 1922, ścieżka L rozdziału II; ścieżka S ma takie głosowanie od 1.53) pierwsza strona zostaje, a gdy zostaje dwóch kandydatów, strona „Ostatnie głosowanie” podaje ich nazwiska i partie bez liczby głosów. Opcje: „Głosujemy na …” (każdy finalista) i „Oddajemy głosy puste”, każda z linią „Koszt: 0 jednostek środków.”. Głos na kandydata: stosunki z jego partią +2; głos na kandydata prawicy dodatkowo sprzeciw Centrum i Lewicy PPS +6 każda; głosy puste nic nie zmieniają. Gdy większość rozstrzyga wcześniej, strony nie ma. Zabójstwo następuje, jak dotąd, tylko po wyborze Narutowicza. Strona „Początek prezydentury” nie ma drugiego akapitu o konstytucji marcowej. Boty głosują jak dawniej, na pierwszego finalistę z listy PPS.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Obowiązkowa sekwencja; instancja `presidency.election_1922` i wakancje | Z |
| Wyzwalacz | Legalnie utworzone Zgromadzenie Narodowe albo wakat urzędu | Z |
| Okno | XII 1922; wakat w dowolnym czasie | H / P |
| Kolejka | Kategoria 2 (sukcesja) albo 3 (wybory) z 4.5 | P |
| Powtarzalność | Jedna instancja na wybór; bezpiecznik jak w 7.3 referencji | Z |
| Koszt odpowiedzi | 0 T | P |
| Bez odpowiedzi | Klub PPS głosuje według umowy, a bez niej według zapisanej kolejności akceptowanych kandydatów | P |
| Zapisuje | `PresidentialElectionRun`: `assembly_snapshot`, `pps_nomination`, `preference_snapshot`, `final_ballot`, `winner`, `status`, `tie_break`, `effects_applied` | P |
| Odczytują | Sukcesja i powołanie premiera (8.7); zagrożenie prezydenta (9.4 katalogu) | P |
| Co zostaje po karcie | Przy wyborze marszałka na prezydenta najpierw wybór nowego marszałka, potem zwykła tura | P |
| Obecny kod | `source/scenes/polish_presidential_sequence.scene.dry` i `source/rules/polish_institutions.js`: nominacja PPS, wynik liczony z głosów klubów, zastępstwo marszałka (etap 2); od etapu 7 (0.48) zagrożenie B3 bez menu i odpowiedź B4 z kolejki przed drugim głosowaniem (9.4–9.5 katalogu); od 0.57 ekran nazywa wynik „Głosowanie rozstrzygające (tura N)” i wyjaśnia zwycięstwo bezwzględną większością przy więcej niż dwóch kandydatach | K |
| Źródła i testy | 7.3, 7.1, 17.10, 17.14; testy „Prezydentura bez interaktywnych tur”, „Remis finalistów urzędu”, „Finał bez większości bezwzględnej”, „Kworum i kandydatury”, „Bezpiecznik wyboru urzędu”, „C5–C7” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Zgłosić kandydata PPS | brak dostępnej osoby (test: Daszyński) | Zapis nominacji; od razu końcowy wynik | Zgłoszenie sprzeczne z wiążącą obietnicą to zwykłe naruszenie umowy | Z / P |
| Nie zgłaszać | — | Klub głosuje według umowy albo kolejności akceptowanych kandydatów | — | Z |

Finał dwóch kandydatów wygrywa większa liczba głosów; remis rozstrzyga losowanie 50/50; przy `no_election` urząd sprawuje marszałek, a nowe głosowanie odbywa się w następnym miesiącu (M06). Wybór prezydenta nie kończy rozdziału.

**Otwarte pytania:** brak.

**Z — 0.80 (uwagi użytkownika z 20 X 2026):** krótszy wstęp Zgromadzenia Narodowego i wynik bez uwag warsztatowych (referencja 7.3).

### 7.10. Ugoda i reakcja na represje — `parliament.strike_response`

**Z — 1.04 (decyzja 2A audytu kart wydarzeń):** scena wyłączona od 0.87 (`view-if: false`); zostaje w plikach. Referencja 17.5.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Odpowiedź w fazie istniejącej sprawy (B11+B12); dostępna także w opozycji | Z |
| Wyzwalacz | `society.krakow_1923` albo inny aktywny protest z represją albo rzeczywistą ofertą ugody | Z |
| Okno | Test X–XI 1923 dla Krakowa; inne protesty w swoim czasie | P |
| Kolejka | Kategoria 5 z 4.5: warunkowe kryzysy | P |
| Powtarzalność | Jedna odpowiedź na fazę sprawy; nowa istotna oferta może wznowić sprawę bez ponownej nagrody; od 0.57 oferta powtarzająca odrzuconą nie otwiera nowej fazy | P |
| Koszt odpowiedzi | 0 T, 0 R za stanowisko; wykonanie ugody ze zwykłymi kosztami i zgodami | P |
| Bez odpowiedzi | Odpowiedź obowiązkowa w tej fazie | Z |
| Zapisuje | `parliament_response=null\|demands\|settlement\|order`, wybrana oferta i wynik | P |
| Odczytują | Ugoda i jej wykonanie (14.4–14.5), zgoda związku (17.4) | P |
| Co zostaje po karcie | Umowa ugody z klauzulami (płace, kolej, represje), każda z wykonawcą i terminem t+1 | P |
| Obecny kod | `polish_event_strike_response` (scena usunięta w 2.41) (etap 6, 0.47): wydarzenie kolejki raz na fazę sprawy — oferta rządu albo represja; trzy odpowiedzi 0 T: żądania, ugoda i przywrócenie porządku. Reguły w `source/rules/polish_unions.js` | K |
| Źródła i testy | 17.5, 17.5.1, 14.4, 14.5, 17.10; testy „Strajk i Sejm”, „B8+B10 i B11+B12”, „Kraków” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Żądać cofnięcia represji i ustępstw (`demands`) | od 0.57: oferta spełnia już wszystkie postulaty | Uzupełnienie oferty o jedno niespełnione żądanie albo przedstawienie żądań, gdy oferty nie ma | Progi 14.4 i zgoda wykonawcy nadal obowiązują | Z / P |
| Szukać ugody i zakończyć strajk (`settlement`) | — | Przyjęcie wykonalnej ugody albo przedstawienie jednego ograniczonego pakietu; wezwanie do uzgodnionego końca | Posłuch według 14.5 | Z / P |
| Poprzeć przywrócenie porządku (`order`) | — | Wycofanie poparcia PPS dla kontynuacji bez nowych ustępstw | Niewykonane obietnice: raz sprzeciw związku +10 i zaufanie −8. Apel nie kończy protestu i nie jest rozkazem dla policji | Z / P |

**Otwarte pytania:** brak.

## 8. Partia 5 — karty rządowe

Szesnaście rodzin z manifestu 17.11. Zasady wspólne dla wszystkich (17.11):
- zwykłe inicjatywy trafiają do puli tylko przy właściwym dostępie PPS do resortu; konkretna umowa wykonania z partnerem otwiera tylko jej zakres;
- zwykła akcja kosztuje 1 T; wariant i odbiorcy mieszczą się w decyzji wdrożeniowej małego programu albo w przygotowaniu dużego (12.2);
- kryzysowe skierowanie do istniejącej polityki kosztuje 0 T za odpowiedź, z rzeczywistym kosztem wykonania;
- utrzymanie, odłożenie, pozostawienie właścicielom i odmowa nie dają premii;
- ponowne użycie tego samego wariantu wskazuje istniejący projekt albo nowy, rozłączny zakres, nigdy drugą premię;
- od 0.37 nie ma płatnych opcji utrzymania, odłożenia ani pozostawienia sprawy właścicielom: zamknięcie karty nic nie kosztuje.

Wszystkie obecne sceny rządowe w `source/scenes/government_affairs/` są odziedziczonymi kartami niemieckimi (warunki `spd_in_government` i minister SPD).

**Status partii:** przejrzana przez użytkownika 26 IX 2026; wszystkie pytania rozstrzygnięte w 0.37 (referencja 23.10).

**Z — 1.98 (konspekt rozdziałów III–IV, §4):** w rozdziale III, gdy PPS ma przyjęty plan na kryzys i właściwe ministerstwo, karta ministerstwa ma nową opcję z kolejnym krokiem planu (co 4 miesiące, trzy kroki): „Podatki i pożyczki”, „Zasiłki i ubezpieczenia”, „Roboty publiczne”, „Demokracja gospodarcza”, „Kapitał na inwestycje”, „Reforma rolna”, „Modernizacja rolnictwa” i „Polityka przemysłowa”. Krok płaci z budżetu od razu i działa także przy deficycie; tabela kroków jest w konspekcie (§4).

**Z — 2.02 (decyzje użytkownika 1A, 2B i 3B z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.02”):** gdy partner w rządzie jest przeciw krokowi planu, zamiast wykonania kroku przychodzi strona „Koalicjant mówi nie” (`polish_c3_partner_veto`) z czterema odpowiedziami: dar dla wyborców partnera (krok i 1 jednostka budżetu więcej), groźba wyjścia z rządu, wyjście z rządu (z naszym premierem i noweli z 1926 roku w mocy rozwiązanie Sejmu) albo rezygnacja z kroku (przez rok wyborcy odchodzą od nas półtora raza szybciej). Opcja kroku ostrzega z góry, kto jest przeciw (`PolishSecurity.vetoFor`, `vetoChoose`, PL-CARDS-2.02).

### 8.1. Prawa pracownicze — `government.labor_rights`

**Z — 0.94 (decyzje użytkownika z 24 X 2026):** opcje: „Wprowadź inspekcję pracy” (ustawa, 1 jednostka miesięcznie, nacisk przedsiębiorców +4), „Doprowadź do układu zbiorowego” (najsilniejsza branża, nacisk +3, bez podmenu) i „Zgódź się na odstępstwa od ośmiogodzinnego dnia pracy” (bez ustawy o inspekcji; nacisk −4, niezadowolenie robotników zakładu +3, sprzeciw Lewicy +3). Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Pracy | Z |
| Dostęp | PPS ma Pracę albo umowę wykonania tego zakresu | Z / P |
| Koszt | 1 T; inspekcja jako mała reforma (12.4): 1 B budowy i 1 B działania; układ zbiorowy i odstępstwo 0 B | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Brak odnowienia karty; ten sam wariant wskazuje istniejący projekt | P |
| Wyjątek | Doradca Arciszewski wykonuje jeden etap za 0 T (6.6 katalogu) | P |
| Zapisuje | Projekt inspekcji (12.1); `Agreement` układu zbiorowego; `restriction_id` odstępstwa | P |
| Odczytują | Płace (11.4), niezadowolenie odbiorców (15.1), umowy (9.1) | P |
| Co zostaje po karcie | Działający projekt albo umowa z terminem | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_labor_rights.scene.dry` (etap 4, 0.45; etap 6, 0.47): inspekcja czasu pracy z ustawą; układ zbiorowy w podmenu trzech branż (1 T, 0 B, płace przez 11.4, termin 12 M) i odstępstwo dla najstarszego zakładu w trudności (6 M; podstawą jest ustawa o czasie pracy). Zakłady i układy zapisuje `source/rules/polish_unions.js`. Dostęp przez resort Pracy PPS. Odziedziczona `source/scenes/government_affairs/labor_rights.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.11, 17.12, 12.4, 11.4; testy „Katalog rządowy”, „Resorty docelowe”, „Jedno przekierowanie” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Inspekcja i egzekwowanie czasu pracy | brak właściwego prawa | Projekt: 1 B budowy przez 2 M, potem 1 B działania | Ochrona +1 poziom; niezadowolenie odbiorców −3 raz przy pierwszym działaniu × wykonanie | Z / P |
| Układy zbiorowe | brak pracodawcy i związku gotowych do umowy | 0 B, bo płaci podpisujący pracodawca. `Agreement`: pracodawca, związek, objęci pracownicy, warunki i termin | Efekt płacowy raz przez 11.4; bez oporu przedsiębiorców | Z / P |
| Ograniczone odstępstwa w zagrożonych zakładach | brak podstawy prawnej | 0 B; presja kapitału −4; niezadowolenie objętych pracowników +3. Rekord: zakres zakładów i data wygaśnięcia | Wygasa w terminie; nie jest ogólnym usunięciem ochrony czasu pracy | Z / P |

**Otwarte pytania:** brak.

### 8.2. Świadczenia i pomoc bezrobotnym — `government.social_welfare`

**Z — 2.02 (decyzja użytkownika 7 z 20 XII 2026):** w rozdziale III, gdy PPS ma ministrów w rządzie, który nie jest rządem obozu, opcja „Jedna państwowa instytucja ubezpieczeń społecznych” (`state_insurance`) nie wymaga pary etatyzm i reformizm, a jej podtytuł to mówi (`PolishProjects.stateInsuranceOurs`, PL-CARDS-2.02).

**Z — 0.94 (decyzje użytkownika z 24 X 2026):** karta „Zasiłki i ubezpieczenia”: zasiłki dla bezrobotnych (2 jednostki za poziom), ubezpieczenie robotników na starość (ustawa, 1 jednostka, nacisk +6) i ograniczenie zasiłków; bez wariantu skupionego. Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Pracy | Z |
| Dostęp | PPS ma Pracę albo umowę wykonania; finansowanie | Z / P |
| Koszt | 1 T; projekt osłony jako mała reforma: 0 B budowy, 2 B działania | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Brak odnowienia karty | P |
| Wyjątek | Doradca Arciszewski wykonuje jeden etap za 0 T | P |
| Zapisuje | Jeden projekt osłony dla tych odbiorców, wspólny z D (17.15) | P |
| Odczytują | Budżet i wykonanie (11.3), ulga odbiorców (12.4), odpowiedzialność (5.4), umowy (9.2) | P |
| Co zostaje po karcie | Bieżące świadczenie i jego obciążenie | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_social_welfare.scene.dry` (etap 4, 0.45): rozszerzyć, skupić i ograniczyć jedną osłonę dla bezrobotnych; ograniczenie przez ustawę. Dostęp przez resort Pracy PPS. Odziedziczona `source/scenes/government_affairs/social_welfare.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.11, 17.12, 12.4, 11.9, 17.15; test „Katalog rządowy” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Rozszerzyć ochronę | brak finansowania; zasięg już 3 | Zasięg (`scope`) +1: każdy poziom +2 B miesięcznie | Nowo objęci dostają tę samą ulgę: −6 na start, potem 2 × wykonanie | Z / P |
| Skupić pomoc na najbardziej potrzebujących | — | Połowa odbiorców, najbardziej potrzebujących; 1 B zamiast 2 | Ci odbiorcy dostają pełną ulgę | Z / P |
| Ograniczyć świadczenia | brak legalnej zmiany świadczenia | Budżet zyskuje tylko różnicę rzeczywistego obciążenia, np. 2 → 1 B | Mniejsza osłona, naruszenie gwarancji, Lewica +8 sprzeciwu bez zgody | Z / P |

Zasiłek nie zmniejsza `market_unemployment` (17.12).

Wariant ograniczony ustawy D daje wszystkim mniej; „skupić” daje mniejszej grupie tyle samo. Nie ma płatnego „utrzymać zakres” (Z — 0.37).

**Otwarte pytania:** brak.

### 8.3. Polityka finansowa — `government.finance_package`

**Z — 1.94 (decyzja użytkownika 11A z 13 XII 2026):** podatki od majątku wyraźnie podnoszą niezadowolenie przemysłowców: podatek progresywny +15 (podniesienie stawek i ulgi tak samo), nadzwyczajny podatek majątkowy +20, danina +10. Dwa takie podatki wystarczą, żeby przemysłowcy ostrzegali (40), a trzy, żeby wstrzymali inwestycje. Gdy PPS odpowiada za podatek, podburza on też prawicę (podatek progresywny i majątkowy +10, inne +5) i psuje stosunki z endecją (−5 albo −3) i chadecją (−3 albo −2). Teksty opcji i ustawy o podatku progresywnym mówią to wprost. Gdy rząd ogłasza cięcie zasiłku albo podatki pośrednie, a PPS w nim zasiada, rośnie niezadowolenie związków (8.17).

**Z — 1.01 (decyzje użytkownika z 7 XI 2026):** budżet to pula; każda opcja karty od razu ją zasila: podatek progresywny i podatki pośrednie +2, pożyczka +3 (po roku −2), emisja +2 (inflacja przez trzy miesiące; po złotym bilon +1), oszczędności +1. Opcje innych kart resortów płacą z puli raz, w chwili wyboru (1, 2 albo 3), a ich skutki przychodzą pod koniec miesiąca; bez pieniędzy w puli opcja jest zablokowana. Referencja 11.2 i 12.4.

**Z — 0.93 (decyzja 3A z 24 X 2026):** jedna karta „Podatki i pożyczki” z pięcioma instrumentami: podatek progresywny, podatki pośrednie, pożyczka wewnętrzna, emisja i oszczędności w administracji. Druga karta Skarbu zniknęła. Referencja 11.9.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Skarbu | Z |
| Dostęp | Skarb jako wykonawca i właściwa zgoda prawna albo gabinetowa. Bez resortu PPS składa ofertę kartą budżetową (7.3 katalogu) | Z / P |
| Koszt | Własna inicjatywa 1 T, 0 R; wymagane głosowania rozliczają się w tej decyzji; odpowiedź na cudzą obowiązkową ofertę 0 T | P |
| Limit wyboru | 1 wariant; jeden aktywny instrument danego rodzaju | Z / P |
| Odnowienie | Brak odnowienia karty; aktualizacja instrumentu nie tworzy kopii | P |
| Wyjątek | Opozycja nie ma własnej ustawy podatkowej poza D | Z |
| Zapisuje | `E.tax_level`, `E.tax_incidence`, `E.policies` (`Policy`: `kind`, `variant`, `starts_at`, `ends_at`, `budget_modifier`) | P |
| Odczytują | Budżet (11.2), reakcja kapitału (11.7), niezadowolenie (15.1), frakcje | P |
| Co zostaje po karcie | Instrumenty z terminem; po wygaśnięciu dochód znika | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_finance.scene.dry` (etap 4, 0.45): dziesięć opcji: pięć podatków i ceł, pożyczka, oszczędności administracyjne, cięcie świadczeń, emisja albo bilon i usprawnienie poboru; wszystkie instrumenty poza oszczędnościami przechodzą przez ustawę. Dostęp przez Skarb PPS. Odziedziczona `source/scenes/government_affairs/fiscal_policy.scene.dry` jest zablokowana warunkiem `not polish_economy_system`. Od 0.66 (decyzja 1A użytkownika z 7 X 2026) dwie karty na tych samych zasadach: „Podatki” (`polish_gov_finance`, pięć podatków i ceł) i „Pożyczka, oszczędności i emisja” (`polish_gov_finance_funding`, pozostałe pięć instrumentów; od 0.93 jedna karta „Podatki i pożyczki”); każda karta ministerstwa ma znaczek resortu (`PolishProjects.ministryBadge`) | K |
| Źródła i testy | 17.11, 17.12, 11.9, 11.2; testy „Czasowy dochód”, „Pożyczka inwestycyjna”, „Stabilizacja i finanse”, „Kapitał”, „Karty resortów 0.66” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Obciążyć wysokie dochody i majątek | poziom podatku 3 | Podatek progresywny: `tax_level` +1, czyli +1 B; presja kapitału +4; Lewica −3 sprzeciwu za uzgodnioną zmianę. Albo nadzwyczajny podatek majątkowy: +2 B przez 6 M, presja +8 | Po 6 M podatek majątkowy wygasa; przedłużenie wymaga decyzji | Z / P |
| Obciążyć szerokie grupy: podatki pośrednie | poziom podatku 3 | `tax_level` +1 z rozkładem `indirect`: +1 B; niezadowolenie ubogich odbiorców +3; Lewica +3 bez zgody | — | Z / P |
| Obciążyć szerokie grupy: szersza podstawa podatku | poziom podatku 3 | `tax_level` +1 z rozkładem `broad`: +1 B; presja kapitału +4; niezadowolenie objętej klasy średniej +3 | — | Z / P |
| Obciążyć szerokie grupy: cła fiskalne | trwa poprzedni instrument | +1 B przez 6 M | Szok cenowy +1 pp przez 2 M i kredytowy +3 przez 6 M, raz | Z / P |
| Pożyczka krajowa | kredyt <40; brak zgody finansujących; trwa obsługa poprzedniej | +3 B przez 6 M | Potem −1 B przez 12 M; anulowanie inwestycji nie kasuje kosztu | Z / P |
| Oszczędności ze wskazaniem wydatków | brak profilu wskazanej pozycji | Ograniczenie wydatków administracyjnych: +1 B przez 6 M, niezadowolenie wskazanych pracowników publicznych +4. Cięcie świadczeń: tylko różnica obciążenia i zmiana prawa | Przy cięciu świadczeń bez zgody Lewica +8 | Z / P |
| Finansowanie z emisji | brak upoważnienia | Przed stabilizacją: druk pieniądza w upoważnionym limicie 1–3 punktów. Po stabilizacji: przejściowy bilon, 1 punkt przez 3 M | Wykorzystana emisja podnosi cel inflacji (11.4); bilon ponowić można dopiero po wygaśnięciu | Z / P |
| Usprawnić pobór podatków (`government.collection`) | już wykonane w rozdziale | 1 T; 1 B przez 2 M | Potem trwale +1 B; bez nowego podatku | Z / P |

Podakcje tej rodziny: `government.tax` (zmiana `tax_level` o 1 w granicach −3..3, reakcja raz) i `government.collection` (Z — 0.37). Warianty „obciążyć szerokie grupy” i „finansowanie z emisji” przyjęto w 0.37.

**Otwarte pytania:** brak.

### 8.4. Stabilizacja waluty — `government.currency_stabilisation`

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Skarbu; najpierw kryzys, potem agenda | Z |
| Dostęp | Kryzys finansowy: budżet <−2 przez 2 M albo inflacja ≥20% przez 2 M, albo już przyjęty projekt | P |
| Koszt | Duży projekt: przygotowanie 1 T i wdrożenie 1 T; B według wariantu | P |
| Limit wyboru | 1 wariant jednego projektu | Z |
| Odnowienie | Nie jest zwykłym przełączaniem walut; jeden projekt | Z |
| Wyjątek | Wydarzenie stabilizacji (9.11 katalogu) kieruje tutaj przy właściwym dostępie | P |
| Zapisuje | Projekt z wariantem; `E.currency_regime`: `stabilizing`, po ukończeniu `zloty` | P |
| Odczytują | Inflacja i finansowanie emisyjne (11.4), szoki scenariusza (17.16.2) | P |
| Co zostaje po karcie | Po ukończeniu koszt 0; złoty kończy impulsy marki i zwykłą emisję Skarbu | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_currency.scene.dry` (etap 4, 0.45): trzy warianty jednej reformy walutowej; karta tylko przy kryzysie finansowym, wdrożenie w agendzie. Dostęp przez Skarb PPS; bez PPS reformę prowadzi przegląd gabinetu w `source/rules/polish_projects.js` | K |
| Źródła i testy | 17.11, 17.12, 11.4, 11.9; testy „Stabilizacja i finanse”, „Tolerowanie B14” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Szybka stabilizacja z oszczędnościami (`rapid_cuts`) | brak przyjętych cięć co najmniej 1 B wskazanych wydatków | Projekt: 2 B budowy przez 3 M | Od uruchomienia szok celu kredytu +10 przez 3 M | Z / P |
| Stabilizacja z osłonami i obciążeniem majątku (`protected`) | brak pełnej albo jawnie uzgodnionej ograniczonej osłony z pokryciem | 2 B przez 3 M | Ten sam szok kredytu +10 przez 3 M; osłony rozliczane osobno | Z / P |
| Stopniowe ograniczanie emisji (`gradual`) | — | 1 B przez 5 M | Szok kredytu +5 przez 5 M; limit emisji wygasa najpóźniej przy przejściu do złotego; presja marki trwa dłużej | Z / P |

**Otwarte pytania:** brak.

### 8.5. Kapitał na inwestycje — `government.investment_fund`

**Z — 1.94 (prośba użytkownika „kredyt też wzmocnij” z 14 XII 2026):** tańszy kredyt daje +12 zamiast +5 do celu kredytu we wszystkich trzech drogach, czyli około 1,5% produkcji więcej w roku programu i mniej bezrobocia. Wstęp karty mówi: „Państwo może przez rok dawać przedsiębiorstwom tańszy kredyt, żeby więcej inwestowały: produkcja rośnie, a bezrobocie spada. Drogi różnią się tym, kto płaci i komu kredyt pomaga.”

**Z — 1.93 (uwaga użytkownika 7 z 13 XII 2026: „raz decydujemy i to działa przez kolejny rok”):** karta zaczyna się zdaniami „Państwo może przez rok dawać przedsiębiorstwom tańszy kredyt, żeby więcej inwestowały, a produkcja trochę wzrosła. Drogi różnią się tym, kto płaci i komu kredyt pomaga.” Wybrany program daje tańszy kredyt (+5 do kredytu) przez 12 miesięcy od pierwszego skutku i się kończy; dopóki działa, karty nie ma w talii, potem wraca (`CREDIT_MONTHS`, `currentCredit` w `polish_projects.js`).

**Z — 0.94 (decyzje użytkownika z 24 X 2026):** fundusz publiczny (1 jednostka), porozumienie z bankami (pół jednostki, nacisk −8, sprzeciw Lewicy +4, kredyt co najmniej 40), kredyt przez spółdzielnie (1 jednostka). Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; Skarb albo Przemysł i Handel | Z |
| Dostęp | Właściwy wykonawca i wskazany projekt robót albo kredytu | P |
| Koszt | 1 T; instrument kredytowy jako duży projekt (12.4): 2 B budowy, 1 B działania | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Brak odnowienia karty | P |
| Wyjątek | — | — |
| Zapisuje | Instrument finansowania powiązany z projektem; `creditSupport` | P |
| Odczytują | Kredyt (11.5), przypisanie zasługi (5.4) | P |
| Co zostaje po karcie | Jedno finansowanie, jeden koszt, jeden efekt | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_investment.scene.dry` (etap 4, 0.45): fundusz publiczny i porozumienie z bankami (od kredytu 40); wariant spółdzielczy zablokowany do etapu 5. Dostęp przez Skarb albo Przemysł i Handel PPS. Od etapu 8 (0.49) instrument kredytowy przygotowany przez gabinet uruchamia sam gabinet przy przeglądzie; karta mówi to graczowi zamiast odsyłać do agendy PPS | K |
| Źródła i testy | 17.11, 17.12, 11.9, 12.4; test „Kapitał” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Fundusz publiczny | brak wskazanego projektu | Pełny koszt państwa: 2 B budowy, 1 B działania | Aktywny instrument kredytowy daje raz +5 `creditSupport`; zasługa dla rządu | Z / P |
| Porozumienie z bankami i przemysłem | brak zgody banków; kredyt <40 | Państwo płaci połowę budowy: 1 B budowy, 1 B działania; presja kapitału −8 raz | Ten sam skutek kredytowy; zasługa dzielona z przedsiębiorcami | Z / P |
| Finansowanie spółdzielcze | brak wykonawcy spółdzielczego | Pełny koszt: 2 B budowy, 1 B działania | Kredyt trafia do gospodarstw i małych zakładów przez spółdzielnie | Z / P |

Warianty różnią się tym, kto płaci i kto musi się zgodzić (Z — 0.37).

**Otwarte pytania:** brak.

### 8.6. Polityka wobec przemysłu — `government.industrial_policy`

**Z — 0.94 (decyzje użytkownika z 24 X 2026):** opcje: zamówienia publiczne, ratunek zakładu kredytem (nacisk −4) i kontrola publiczna (nacisk +15). Nowa karta „Demokracja gospodarcza” (`government.economic_democracy`): ustawa o radach zakładowych, kredyt państwa dla spółdzielni, uspołecznienie górnictwa węglowego (raz). Nowa karta pilna „Wojna celna z Niemcami” (`government.customs_war`, VI 1925 – VI 1926): cła odwetowe, nowe rynki zbytu, ustępstwa. Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; Przemysł i Handel; wskazana branża albo zakład | Z |
| Dostęp | Właściwy resort albo umowa wykonania; konkretny problem i odbiorcy | P |
| Koszt | 1 T; B według wariantu | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Zamówienia: najwyżej jeden aktywny pakiet w kraju | P |
| Wyjątek | Doradca Czapiński daje dostęp albo jeden etap za 0 T (6.6 katalogu) | P |
| Zapisuje | Projekt z wariantem, problemem i odbiorcami; `Project.policy_choices.worker_representation` | P |
| Odczytują | Kredyt i produkcja (11.5), reakcja kapitału (11.7), niezadowolenie (15.1) | P |
| Co zostaje po karcie | Kontrakt albo projekt z terminem; brak interwencji nie wywołuje arbitralnego bankructwa | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_industry.scene.dry` (etap 4, 0.45; etap 6, 0.47): warunkowy kredyt i zamówienia; ratunek zakładu (duży projekt w agendzie), przejęcie ustawą i reprezentacja w podmenu (konsultacje albo współdecydowanie z ustawą) na zakładach przemysłu i warsztatach kolejowych z `source/rules/polish_unions.js`. Dostęp przez Przemysł i Handel PPS. Odziedziczona `source/scenes/government_affairs/economic_democracy.scene.dry` jest zablokowana warunkiem `not polish_economy_system`. Od etapu 8 (0.49) instrument kredytowy przygotowany przez gabinet uruchamia sam gabinet przy przeglądzie; karta mówi to graczowi zamiast odsyłać do agendy PPS | K |
| Źródła i testy | 17.11, 17.12, 17.12.1, 17.12.5, 12.4, 11.7; testy „Zamówienia”, „Reprezentacja”, „Konflikt kapitału” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Warunkowy kredyt (`credit`) | brak instytucji i finansowania | Instrument kredytowy (12.4): 2 B przez 2 M, potem 1 B; ogólny albo na ratunek wskazanego zakładu | Ogólny: +5 do celu kredytu × wykonanie, łączny `creditSupport` najwyżej 20. Ratunek: przywrócenie utraconej zdolności zakładu według profilu | Z / P |
| Zamówienia publiczne (`orders`) | brak dostawy, dostawców, zamawiającego albo finansowania; aktywny inny pakiet | Kontrakt na trzy rozliczenia: start 0 B, działanie 1 B/M | +0,30 pp/M do wkładu produkcji × wykonanie; po wygaśnięciu wkład ustaje | Z / P |
| Przejęcie pod kontrolę publiczną (`public_control`) | brak aktu prawnego, zakresu własności, zarządu i środków | Przygotowane przejęcie: presja kapitału +15; konfrontacyjne przy wymaganym upoważnieniu +25 | — | Z / P |
| Reprezentacja pracownicza (`worker_representation`) | przedsiębiorstwo nie jest publiczne ani objęte umową właściciela | `consultative`: 1 T, 0 B. `decision_rights`: dwa etapy po 1 T, 1 B przez 2 M, i podstawa prawna | Grievance objętych pracowników −2 albo −4 raz; ulepszenie daje tylko brakującą różnicę | Z / P |

Zabezpieczenie przedsiębiorstwa z 12.4 to wariant ratunkowy warunkowego kredytu. Nie ma płatnego „pozostawić dostosowanie właścicielom” (Z — 0.37).

**Otwarte pytania:** brak.

### 8.7. Roboty publiczne — `government.public_works`

**Z — 0.94 (decyzje użytkownika z 24 X 2026):** opcje jako czynności: szybkie roboty dla bezrobotnych, drogi, koleje i mosty, mieszkania robotnicze; każda 1 jednostka budżetu miesięcznie. Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Pracy | Z |
| Dostęp | PPS ma Pracę albo umowę wykonania; przyjęte finansowanie. Sam Skarb nie daje kompetencji | Z / P |
| Koszt | Duży program: przygotowanie 1 T i wdrożenie 1 T | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Brak odnowienia karty | P |
| Wyjątek | Doradca Moraczewski wykonuje jeden etap za 0 T; kurs TUR może zastąpić przygotowanie (5.8 katalogu) | P |
| Zapisuje | Projekt robót z wariantem, zakresem i jednostkami | P |
| Odczytują | Produkcja i bezrobocie (11.5), budżet (11.2) | P |
| Co zostaje po karcie | Działające jednostki; najwyżej 8 łącznie. Zakończenie usuwa publiczne zatrudnienie, a zapis infrastruktury zostaje | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_public_works.scene.dry` (etap 4, 0.45): trzy programy robót, przygotowanie w karcie i wdrożenie w agendzie, najwyżej 8 jednostek zatrudnienia. Dostęp przez resort Pracy PPS; doradca A9 otwiera kartę za 0 T. Odziedziczona `source/scenes/government_affairs/economic_policy.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.11, 17.12, 11.5, 11.8, 12.4; testy „Roboty pod Pracą”, „Wariant robót”, „Wykonanie i limit robót”, „Zatrudnienie”, „Budżet bez kumulacji” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Szybkie zatrudnienie bezrobotnych (`employment`) | brak Pracy albo finansowania | 2 B budowy przez 3 M | Potem 1 B działania i 2 jednostki: 0,15 pp produkcji/M na jednostkę; publiczne miejsca odejmowane od bezrobocia prywatnego | Z / P |
| Transport i infrastruktura (`infrastructure`) | jak wyżej | 2 B przez 4 M | Potem 1 B i 2 jednostki: 0,25 pp produkcji/M na jednostkę | Z / P |
| Mieszkalnictwo robotnicze (`housing`) | jak wyżej | 2 B przez 4 M | Potem 1 B; ulga 2 dla odbiorców, bez jednostek zatrudnienia | Z / P |

Przykład z 11.8: przygotowanie w listopadzie i wdrożenie w grudniu dają efekt od marca.

**Otwarte pytania:** brak.

### 8.8. Wykonanie reformy rolnej — `government.land_program`

**Z — 1.94 (decyzje użytkownika 4B i 6A z ostrzeżeniem z 13 XII 2026):** ziemia z parcelacji tylko dla polskich osadników psuje stosunki z klubami mniejszości (Ukraińcy, Białorusini i Niemcy −10, kluby żydowskie −5); opcja mówi, że kluby mniejszości są nam bardziej wrogie i że łamiemy obietnicę równości, jeśli ją dały. Ustawa o ziemi bez wykupu, przyjęta przy naszych głosach, podburza prawicę o 15, a przejęcie zakładu pod zarząd publiczny o 10.

**Z — 0.97 (decyzje użytkownika z 7 XI 2026):** karta „Reforma rolna”: „Parceluj ziemię z odszkodowaniem” (ustawa, 2 jednostki budżetu przez 4 miesiące, nacisk +8), „Parceluj szybko i przymusowo” (ustawa, 3 jednostki przez 3 miesiące, nacisk +12) i „Daj pierwszeństwo polskim osadnikom” (jak parcelacja z odszkodowaniem; PSL „Piast” +5, zaufanie wykluczonych −6, naruszenie równości wobec klubów mniejszości); bez strony dostępu do ziemi i bez wywłaszczenia. Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Rolnictwa | Z |
| Dostęp | Rolnictwo, prawo i finansowanie; samo posiadanie resortu nie zmienia własności | Z / P |
| Koszt | Duży projekt: przygotowanie 1 T i wdrożenie 1 T; B według wariantu | P |
| Limit wyboru | Jeden sposób podziału i jedna zasada dostępu w tej samej ustawie | Z |
| Odnowienie | Brak; `scope=1..3` dzieli zasięg na trzy transze, bez ponownej nagrody dla tego samego obszaru | P |
| Wyjątek | — | — |
| Zapisuje | Projekt parcelacji z wariantem, zasadą dostępu i transzami | P |
| Odczytują | Presja agrarna (11.6), reakcja kapitału (11.7), niezadowolenie (15.1), umowy z Piastem i mniejszościami | P |
| Co zostaje po karcie | Reakcja polityczna przy przyjęciu prawa, efekt społeczny przy wykonaniu | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_land.scene.dry` (etap 4, 0.45): parcelacja z odszkodowaniem albo przyspieszona, potem zasada dostępu; wywłaszczenie zablokowane bez zmiany gwarancji własności. Dostęp przez Rolnictwo PPS; minister partnera może prowadzić parcelację w przeglądzie gabinetu, gdy należy do niej obietnica w jego resorcie. Odziedziczona `source/scenes/government_affairs/agricultural_policy.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.11, 12.6, 11.6, 11.7; test „Parcelacja i komasacja” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Parcelacja z odszkodowaniem | brak prawa albo finansowania | 2 B przez 4 M; jedna jednostka reformy | Presja kapitału +8; presja agrarna −3; niezadowolenie odbiorców −4 raz | Z / P |
| Przyspieszona parcelacja z odszkodowaniem | jak wyżej | 3 B przez 3 M | Presja kapitału +12 | Z / P |
| Wywłaszczenie bez odszkodowania | brak uprzedniej zmiany gwarancji własności (7.1, 7.6) | 1 B przez 4 M | Presja kapitału +25 raz | Z / P |
| Zasada dostępu: równe kryteria potrzeb i wielkości gospodarstwa | — | Punkt tej samej ustawy | — | Z / P |
| Zasada dostępu: preferencja polskiej większości | prawo albo gwarancje z 7.6 zabraniają | Punkt tej samej ustawy | Zaufanie wykluczonych komórek −6; wpis bezprawności tylko przy naruszeniu prawa; czerwone linie partnerów mniejszościowych | Z / P |

H: ustawy o scalaniu gruntów z 31 VII 1923 i wykonaniu reformy rolnej z 28 XII 1925 są podstawą historyczną; warianty i liczby są P.

**Otwarte pytania:** brak.

### 8.9. Modernizacja rolnictwa — `government.agriculture_development`

**Z — 0.97 (decyzje użytkownika z 7 XI 2026):** opcje: „Wyślij doradców i narzędzia na wieś”, „Przeprowadź komasację gruntów” (ustawa; niezadowolenie chłopów +2 przy wejściu ustawy) i „Wesprzyj spółdzielcze przetwórstwo i sprzedaż” (zaufanie drobnomieszczaństwa −3). Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Rolnictwa | Z |
| Dostęp | Rolnictwo i ograniczona transza obszaru | P |
| Koszt | Duży projekt: przygotowanie 1 T i wdrożenie 1 T; 1 B przez 4 M | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Brak; ten sam obszar nie dostaje drugi raz tej samej poprawy | P |
| Wyjątek | — | — |
| Zapisuje | Projekt z wariantem i transzą | P |
| Odczytują | Presja agrarna (11.6), warunki życia wsi (5.6) | P |
| Co zostaje po karcie | Projekt skończony, bez kosztu po wykonaniu | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_agriculture.scene.dry` (etap 4, 0.45): doradztwo i komasacja z ustawą; spółdzielcze przetwórstwo zablokowane do etapu 5. Dostęp przez Rolnictwo PPS. Odziedziczona `source/scenes/government_affairs/agricultural_policy.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.11, 17.12, 12.6; test „Parcelacja i komasacja” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Doradztwo, narzędzia i spółdzielcza modernizacja | — | 1 B przez 4 M | Presja agrarna −2; warunki objętych komórek wiejskich +3 | Z / P |
| Dobrowolna komasacja i uporządkowanie gruntów | brak lokalnej procedury i zgód wymaganych prawem | 1 B przez 4 M | Presja agrarna −2; warunki odbiorców +2; spór o granice wstrzymuje wykonanie | Z / P |
| Spółdzielcze przetwórstwo i sprzedaż (`cooperative_processing_sales`) | brak wykonawcy spółdzielczego | 1 B przez 4 M | Warunki objętych gospodarujących +2; bez przychodu R dla partii | Z / P |

**Otwarte pytania:** brak.

### 8.10. Polityka oświatowa — `government.education_program`

**Z — 1.99 (uwaga użytkownika z 18 XII 2026):** w rozdziale III od 1932 roku, gdy PPS ma Oświatę, karta ma raz opcję „Reforma szkół: siedem klas w każdej wsi” (`school_reform`): decyzja miesiąca i 2 jednostki budżetu. Chłopi (+3) i robotnicy (+2) bardziej nam ufają, a w rządzie obozu stosunki z Piłsudskim się poprawiają (+2), a piłsudczycy są zadowoleni. Szkoły wiejskie z siedmioma klasami to przebieg alternatywny; ustawa z 11 III 1932 jest faktem (PL-CARDS-1.99).

**Z — 0.97 (decyzje użytkownika z 7 XI 2026):** opcje: „Buduj szkoły na wsi”, „Otwórz kursy dla dorosłych w ośrodkach robotniczych” i „Wprowadź szkołę świecką” (ustawa; relacja z chadecją −8). Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; kompetencja Oświaty | Z |
| Dostęp | Oświata; zmiana zasad szkoły wymaga ustawy | Z / P |
| Koszt | Duży projekt: 1 B budowy i 1 B działania, 4 M; do trzech rozłącznych transz | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Brak; ten sam zakres szkoły nie jest finansowany dwa razy | P |
| Wyjątek | Kurs TUR może przygotować projekt (5.8 katalogu) | P |
| Zapisuje | Projekt oświatowy z wariantem i odbiorcami | P |
| Odczytują | Zaufanie odbiorców (5.4), umowy z NPR i PSChD | P |
| Co zostaje po karcie | Działające szkoły i ich utrzymanie | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_education.scene.dry` (etap 4, 0.45): szkoły na wsi, edukacja w ośrodkach robotniczych i szkoła świecka z ustawą. Dostęp przez Oświatę PPS. Odziedziczona `source/scenes/government_affairs/education_science.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.11, 17.12, 12.7; test „Szkoły” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Szkoły na wsi (`rural_access`) | brak finansowania | Projekt dostępu dla wskazanych komórek | Zaufanie odbiorców +4 po wykonaniu | Z / P |
| Edukacja ubogich i dorosłych w ośrodkach robotniczych (`urban_worker_adult_access`) | brak finansowania | Jak wyżej | Zaufanie odbiorców +4; nie zastępuje TUR | Z / P |
| Świecki model szkoły z wolnością religijną (`secular`) | brak ustawy | Zmiana zasad zarządzania i programu | PSChD ocenia treść przez `programFit`. Wariant konfrontacyjny sprzeczny z umową łamie umowę z partnerem; bez reakcji frakcji PPS (Z — 0.37) | Z / P |

**Otwarte pytania:** brak.

### 8.11. Prawa językowe i szkoły mniejszości — `government.minority_school_rights`

**Z — 1.94 (decyzja użytkownika 4B z 13 XII 2026):** prawicę podburza też wejście PPS do rządu (+15, raz) i decyzje uderzające we własność, za które PPS odpowiada: podatki od majątku (8.3), ziemia bez wykupu (+15) i przejęcie zakładu (+10). Gdy PPS jest w rządzie, groźba spada o 1 miesięcznie, poza rządem o 3 (wcześniej o 5). Pilna karta „Prawica na ulicach” przychodzi już przy groźbie „rosnącej” (od 25): mówi, że prawica zbiera siły, i wymienia, przeciw czemu protestuje. Ma nową opcję „Konfiskujemy nakłady prasy endeckiej” (koszt 0): groźba spada o 20, demokracja słabnie (−2), endecja (−8) i chadecja (−4) są nam bardziej wrogie, a niezadowolenie Centrum PPS wzrasta (+5), bo sami walczyliśmy z konfiskatami „Robotnika”. „Przeczekaj” przy groźbie rosnącej odkłada kartę do chwili, gdy prawica wyjdzie na ulice. W pomiarze rządu centrolewicy karta przyszła cztery miesiące po wejściu PPS do rządu, gdy rząd uchwalił podatki od majątku.

**Z — 1.94 (decyzja użytkownika 6A z ostrzeżeniem z 13 XII 2026):** szkoła z językiem polskim psuje stosunki z klubami mniejszości (kluby żydowskie −10, Ukraińcy, Białorusini i Niemcy −15; endecja +5). Gdy średnie stosunki z klubami mniejszości (ważone mandatami) spadną poniżej neutralnych (40), a rząd z PPS opiera się na ich głosach, przychodzi pilna karta talii rządowej „Blok Mniejszości Narodowych ostrzega” (`polish_gov_minority_warning`): Blok zarzuca rządowi łamanie równych praw obywateli i wymienia sprawę. „Rozmowy z Blokiem” (1 jednostka środków) poprawiają stosunki z oboma klubami o 12, a endecja zarzuca nam uleganie mniejszościom (−3). „Nie ustępujemy” nic nie zmienia. Jeśli na koniec miesiąca po ostrzeżeniu stosunki są nadal poniżej 40, kluby mniejszości cofają poparcie i z prawicą wnoszą wniosek o odwołanie rządu; rząd bez większości bez nich upada. W pomiarze rząd centrolewicy z poparciem mniejszości, który wprowadził szkołę z językiem polskim i odmówił Blokowi, upadł miesiąc po ostrzeżeniu; po rozmowach z Blokiem przetrwał do końca rozdziału.

**Z — 0.97 (decyzje użytkownika z 7 XI 2026):** „Wprowadź naukę w języku ojczystym” (relacja z endecją −5), „Wprowadź uzgodnioną dwujęzyczność” (zaufanie +2, bez protestu) i „Narzuć szkołę z językiem polskim” (relacja z endecją +5). Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; Oświata, we współpracy z MSW w jego kompetencjach | Z |
| Dostęp | Oświata; egzekwowanie praw wymaga właściwego resortu albo instytucji | Z / P |
| Koszt | Duży projekt: 1 B budowy i 1 B działania, 4 M; prawa organizacyjne bez szkół: 1 B przez 2 M | P |
| Limit wyboru | 1 zasada językowa | Z |
| Odnowienie | Brak; sprzeczne zasady zmieniają istniejący projekt | P |
| Wyjątek | — | — |
| Zapisuje | Projekt z zasadą językową i odbiorcami; umowy z klubami mniejszości | P |
| Odczytują | Zaufanie komórek mniejszości, relacje klubów, umowy (9.2) | P |
| Co zostaje po karcie | Wykonana umowa albo konflikt umów | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_minority_schools.scene.dry` (etap 4, 0.45): jedna zasada językowa: własny język, uzgodniona dwujęzyczność (z umową z reprezentacją mniejszości) albo dominacja polskiego (zablokowana przy gwarancjach demokratycznych). Dostęp przez Oświatę PPS. Od etapu 7 (0.48) obowiązująca delegacja autonomii (17.12.6) blokuje dominację polskiego w szkołach obszaru | K |
| Źródła i testy | 17.11, 17.12, 12.7; test „Szkoły” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Nauka we własnym języku (`own_language`) | — | Wykonanie przyjętych praw w szkołach | Zaufanie objętych komórek +4; relacja odpowiedniego klubu +4 za wykonaną umowę | Z / P |
| Uzgodniona dwujęzyczność (`agreed_bilingual`) | brak dobrowolnie przyjętej umowy | Jak wyżej | Rozlicza umowę jak wyżej | Z / P |
| Dominacja języka polskiego (`polish_dominance`) | obowiązujące prawa blokują wykonanie | Narzucona asymilacja | Zaufanie objętych mniejszości −6; konflikt ich umów | Z / P |

H: ustawa szkolna z 31 VII 1924 jest punktem odniesienia; granice kompetencji i zasięg wdrożenia pozostają B.

**Otwarte pytania:** brak.

**Z — 1.13 (decyzje 1A, 2B, 3A, 4A z 8 XI 2026):** języki w urzędach i samorząd nie kosztują budżetu (endecja −8, chadecja −4), karta pokazuje obietnicę dla mniejszości, a reformy podnoszą mobilizację prawicy; pilna karta talii rządowej `polish_gov_right_protests` „Prawica na ulicach”, gdy PPS rządzi, a mobilizacja prawicy wynosi 50 lub więcej: Idź na ustępstwa, Przeczekaj, Rozwiąż demonstracje siłą (referencja 23.86).

### 8.12. Policja i bezpieczeństwo wewnętrzne — `government.internal_security`

**Z — 0.99 (decyzje użytkownika z 7 XI 2026):** karta „Policja”: „Wyszkol policję” (1 jednostka przez 3 miesiące, dowodzenie i praworządność +5, powtarzalne), „Ścigaj sprawców przemocy politycznej” (1 jednostka przez 2 miesiące, przemoc −5, endecja i komuniści −3) i „Chroń wiece i strajki” (pół roku, nacisk przedsiębiorców +3). Samorząd wojewódzki przeszedł na nową kartę „Kresy i mniejszości” (`government.minorities_kresy`: języki mniejszości w urzędach, samorząd wojewódzki, ochrona granicy wschodniej); nowa karta „Wolności obywatelskie” (`government.civil_liberties`: ograniczenie konfiskat prasy, łatwiejsze wiece i pochody, rozwiązanie bojówek skrajnej prawicy i komunistów). Referencja 12.4.

**Z — 1.62 (decyzje użytkownika P1A, P2A i P3A z 5 XII 2026):** opcja „Wyszkol policję” zniknęła z karty, bo podnoszone przez nią dowodzenie i praworządność policji nic w grze nie zmieniały; szkolenie rozpoczęte w starym zapisie kończy się jak dawniej. Karta ma trzy decyzje („Ścigaj sprawców przemocy politycznej”, „Chroń wiece i strajki”, „Zmniejsz etaty policji”) i „Nic nie robimy”, a jej strona nie pokazuje już stanu policji: „Policja państwowa podlega ministrowi spraw wewnętrznych, ale wielu komendantów pamięta jeszcze dawne porządki. Minister decyduje, kogo policja ściga, a kogo chroni.” Cięcie etatów daje budżetowi 1 jednostkę i trochę przemocy, ale nie obniża już sprawności policji. Wartości policji (`capacity`, `command`, `lawful_compliance`) zostają w stanie gry dla starych zapisów, ale nie ma ich na pasku, na karcie ani w linii stanu. Tabele poniżej opisują stan z etapu 7.

**Z — 2.04 (decyzja użytkownika 13A z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.04”):** od rozdziału III na karcie wraca opcja „Szkol i awansuj policjantów” (1 jednostka budżetu, zaufanie policji +5, najwyżej trzy razy w rozdziale co pół roku), a cięcie etatów obniża zaufanie policji o 5 i mówi o tym podtytuł. Zaufanie policji to ukryta praworządność policji (`lawful_compliance`, od 50): niskie poniżej 45, średnie od 45, wysokie od 60; decyduje o aresztowaniu spiskowców i o ochronie naszych wieców. Nie ma go na pasku ani w linii stanu (decyzja 8A). W rozdziałach I i II karta się nie zmienia (`PolishProjects.securityChoose`, `PolishSecurity.changePoliceTrust`, PL-CARDS-2.04).

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; Sprawy Wewnętrzne | Z |
| Dostęp | MSW, właściwy akt i zakres policyjny | Z / P |
| Koszt | 1 T; B według wariantu | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Profesjonalizacja raz w rozdziale | Z |
| Wyjątek | — | — |
| Zapisuje | Policja: `capacity`, `command`, `lawful_compliance`, `public_trust`; rekord śledztwa z `case_id`; rekord ochrony | P |
| Odczytują | Ochrona zgromadzeń (16.3), strajki (17.5) | P |
| Co zostaje po karcie | Zmiana rządu nie cofa szkolenia i nie czyni policji organizacją PPS | Z |
| Obecny kod | `source/scenes/government_affairs/polish_gov_interior.scene.dry` i `source/rules/polish_projects.js` (etap 7, 0.48): profesjonalizacja, dwa śledztwa, ochrona zgromadzenia i ograniczona autonomia (17.12.6); skutki dla policji i spraw w `source/rules/polish_security.js`. Odziedziczona `source/scenes/government_affairs/police.scene.dry` ma warunek `not polish_security_rules` | K |
| Źródła i testy | 17.11, 17.12, 17.12.2, 16.3, 17.2; testy „Policja”, „Państwo a PPS w strajku” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Profesjonalizacja i podporządkowanie legalnym władzom | projekt już wykonany w rozdziale | Projekt: 1 B przez 3 M | Po ukończeniu `command` +10 i `lawful_compliance` +10, raz | Z / P |
| Badanie wskazanej przemocy skrajnej prawicy | brak `case_id` i przesłanek | 1 B przez 1 M; śledztwo w sprawie; etykieta wskazuje sprawę, nie dowód winy | Potwierdzone śledztwo przypisuje sprawę partii; ta partia staje się adresatem linii „przemoc przeciw konstytucji” (4.2 katalogu) | Z / P |
| Badanie wskazanej przemocy komunistów | jak wyżej | 1 B przez 1 M; jak wyżej | Jak wyżej | Z / P |
| Ochrona zgromadzeń i instytucji (`government.police_protection`) | brak nazwanej sprawy i legalnego zadania | Mała decyzja: 1 B przez 1 M | Zdolność ochrony tej sprawy +10 × wykonanie, do 100, na ten miesiąc | Z / P |

Przy początkowych 50/50/50 zdolność ochrony wynosi 12,5, po profesjonalizacji 18 (17.12.2). `government.administration` nie jest osobnym zakupem kadry ani premią dla gospodarki; konkretna reforma policji albo administracji wymaga własnego profilu (17.2).

**Otwarte pytania:** brak.

### 8.13. Wymiar sprawiedliwości — `government.justice_policy`

**Z — 1.00 (decyzje użytkownika z 7 XI 2026):** karta „Sądy i więźniowie”: „Ogłoś amnestię dla więźniów politycznych” (raz; robotnicy +3, przemoc +3), „Wprowadź sądy przysięgłych w sprawach politycznych i prasowych” (1 jednostka miesięcznie, demokracja +2), „Otwórz bezpłatne porady prawne dla robotników” (1 jednostka miesięcznie, związki +5); bez gwarancji demokratycznych i bez rewizji nadużycia. Nowa karta „Prawo i rodzina” (`government.family_law`): śluby cywilne i rozwody, równe prawa kobiet w prawie cywilnym. Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; Sprawiedliwość | Z |
| Dostęp | Sprawiedliwość; właściwość organów | Z |
| Koszt | Według wariantu | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Ponowne rozpatrzenie tego samego materiału nie daje nagrody | P |
| Wyjątek | Minister nie uchyla cudzego wyroku wyborem nazwy polityki | Z |
| Zapisuje | Projekt przeglądu z `case_id` i `restriction_id`; albo projekt `democratic_guarantees` | P |
| Odczytują | Restrykcje prasy i organizacji (13.2), demokracja (15.2) | P |
| Co zostaje po karcie | Przegląd albo wspólny projekt gwarancji | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_justice.scene.dry` (etap 4, 0.45): szerokie gwarancje prowadzą do tego samego projektu co karta 7.4 katalogu; od etapu 7 (0.48) przegląd wskazanej restrykcji (1 B przez 1 M) uchyla tylko bezprawną. Dostęp przez Sprawiedliwość PPS. Odziedziczona `source/scenes/government_affairs/judiciary.scene.dry` jest zablokowana warunkiem `not polish_economy_system` | K |
| Źródła i testy | 17.11, 17.12, 17.12.3, 7.6; test „Sprawiedliwość” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Wspólny projekt gwarancji demokratycznych (`broad_safeguards`) | — | Przekierowanie do jednego `democratic_guarantees` (7.4 katalogu), bez dodatkowego etapu | Koszty i skutki tamtego projektu | Z / P |
| Przegląd wskazanego nadużycia (`limited_redress`) | brak `case_id`, konkretnej restrykcji, organu albo profilu prawnego | 1 T; 1 B przez 1 M | Potwierdzona bezprawność: uchylenie wskazanej restrykcji; brak podstaw: koniec bez ulgi | Z / P |

**Otwarte pytania:** brak.

### 8.14. Polityka wojskowa — `government.military_policy`

**Z — 1.02 (decyzje użytkownika z 7 XI 2026):** karta „Sprawy wojskowe” ma trzy stałe opcje: „Zwiększ wydatki na wojsko” (2 jednostki budżetu; presja na zamach −5; Lewica +5), „Obetnij wydatki na wojsko” (budżet +2; presja +5) i „Awansuj oficerów wiernych rządowi” (1 jednostka; zgrupowanie najbardziej oddane Piłsudskiemu −10 pkt proc. lojalności wobec niego; stosunki z Piłsudskim −10; piłsudczycy w PPS +8). Bez ustaw i głosowań. Referencja 17.12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; Sprawy Wojskowe | Z |
| Dostęp | Właściwa kompetencja, wskazane stanowisko i legalna podstawa | Z / P |
| Koszt | Projekt kontroli: przygotowanie 1 T, wdrożenie 1 T, 1 B przez 3 M | P |
| Limit wyboru | 1 wariant | Z |
| Odnowienie | Efekty raz na zakres reformy | P |
| Wyjątek | Kompromis nadający Piłsudskiemu osobiste uprawnienia używa umowy z 8.15 katalogu | Z |
| Zapisuje | Projekt z `force_ids`; profil nominacji (`position_id`, `candidate_id`, organ, podstawa); podakcja `government.army_control` | P |
| Odczytują | Lojalności zgrupowań (16.1–16.3), zdolność zamachowa (16.2), presja (15.3) | P |
| Co zostaje po karcie | Zmienione lojalności wskazanych grup; czasowy spadek gotowości | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_military.scene.dry` i `source/rules/polish_projects.js` (etap 7, 0.48): nadzór cywilny, zmiany kadrowe i kompromis organizacyjny jako jeden projekt `army_control` nad syntetycznym stanowiskiem przy `near_reserve`; skutki w `source/rules/polish_security.js`. Odziedziczona `source/scenes/government_affairs/military_policy.scene.dry` ma warunek `not polish_security_rules` | K |
| Źródła i testy | 17.11, 17.12, 17.12.4, 16.3, 12.4; test „Nominacja” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Wdrożyć nadzór cywilny (`civilian_oversight`) | brak procedury albo upoważnienia | Projekt kontroli | Po wykonaniu wskazana grupa +0,05 lojalności legalnej | Z / P |
| Legalne zmiany kadrowe (`personnel_changes`) | brak zgody osoby, upoważnienia albo ważnego profilu | Nominacja w projekcie kontroli | +0,05 lojalności legalnej grupy; jej gotowość −0,05 przez 2 M; +8 presji tylko przy rzeczywistym konflikcie nominacyjnym | Z / P |
| Kompromis organizacyjny ograniczający reformę (`organizational_compromise`) | — | Wykonanie tylko uzgodnionego zakresu | — | Z / P |

Historyczne obsady i zakresy stanowisk 1922–1926 zapisuje od etapu 8 (0.49) `PL-ARMY-POSTS-1922-1926` (badania 8f). Gabinety gry różnią się od historycznych, więc gra nadal używa oznaczonej syntetycznej funkcji nadzoru nad `near_reserve` (P).

**Otwarte pytania:** brak.

### 8.15. Porozumienie z Piłsudskim — `government.pils_agreement`

**Z — 1.02 (decyzje użytkownika z 7 XI 2026):** karta „Piłsudski i wojsko” ma pięć opcji: „Podporządkuj wojsko ministrowi i Sejmowi”, „Uczcij czyn legionowy”, „Daj Piłsudskiemu funkcję wojskową pod kontrolą cywilną”, „Oddaj Piłsudskiemu niezależny inspektorat armii” (od razu, bez ustawy) i „Zachowaj obecny układ w wojsku”; premierostwo i odmowa zniknęły. Referencja 16.7.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; karta przed próbą zamachu | Z |
| Dostęp | Aktywny gabinet, PPS w rządzie z właściwą kompetencją albo zaakceptowany wykonawca; zgoda Piłsudskiego i legalna procedura. Samo tolerowanie nie wystarcza | Z / P |
| Koszt | Własna inicjatywa 1 T; odpowiedź w aktywnym kryzysie 0 T; bez R i B | P |
| Limit wyboru | 1 ustępstwo albo odmowa | Z |
| Odnowienie | Jedna aktualna umowa; ulga presji raz na kryzys, bez sumowania trzech wariantów | P |
| Wyjątek | W trakcie zamachu te same ustępstwa występują tylko jako oferty ugody F9 (9.15 katalogu) | Z |
| Zapisuje | `S.actors.pilsudski.agreement_id`; klauzule z wariantem i `force_ids`; `credibleStandDownAgreement` | P |
| Odczytują | Presja (15.3), bramki próby (16.2, 16.8.1), lojalności (16.1) | P |
| Co zostaje po karcie | Umowa z przeglądem po 6 M; zawiniony rozpad daje raz +8 presji | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_pils_agreement.scene.dry` i `source/rules/polish_security.js` (etap 7, 0.48): trzy ustępstwa i odmowa, jedna umowa `S.actors.pilsudski.agreement_id`, ulga raz na umowę i kryzys, przegląd po 6 M; premierostwo przez formowanie gabinetu (7.1 katalogu) | K |
| Źródła i testy | 16.7, 16.8.1, 17.11, 17.12; testy „Ustępstwo Piłsudskiemu”, „Pula ustępstw wojskowych”, „Przegląd ugody chroniącej”, „Kryzys i przerwa” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Funkcja wojskowa pod cywilną kontrolą | relacja <40; brak stanowiska i zakresu nominacji; brak zgody władz | Po rozpoczęciu wykonania: presja −12; relacja +4; Piłsudczycy −5 sprzeciwu | Nominacje: do +0,05 udziału lojalności wobec Piłsudskiego w podległych grupach | Z / P |
| Samodzielny inspektorat i większa swoboda nominacji | relacja <60; brak zmiany prawa; linia `oppose_military_interference`; przy linii `conditional` brak zapisu o odpowiedzialności przed Sejmem | Presja −25; relacja +4; Piłsudczycy −8; Centrum +8 sprzeciwu, jeśli nie przyjęło tej linii | Do +0,10 udziału lojalności w grupach objętych nominacjami | Z / P |
| Premier Piłsudski na programie legalnego gabinetu | relacja <65; brak przyjętego gabinetu, zgody prezydenta i kandydata | Po powołaniu: presja −20; relacja +4; Piłsudczycy −5 | Przekierowanie do formowania gabinetu (7.1 katalogu), bez drugiego T | Z / P |
| Odmowa ustępstw i oferta cywilnego gabinetu | — | Bez ulgi presji; dalsze formowanie według 8 | Pierwsze wykonanie nowego istotnego obowiązku cywilnego może raz obniżyć presję (15.3) | Z / P |

H: spór o organizację naczelnych władz wojskowych jest historycznym tłem. Wczesny inspektorat i premierostwo na tych warunkach są alternatywami gry.

**Otwarte pytania:** brak.

### 8.16. Wawel albo Zamek Królewski — `government.heritage_restoration`

**Z — 0.97 (decyzje użytkownika z 7 XI 2026):** karta „Kultura i nauka” zastępuje „Wawel albo Zamek Królewski”: „Odnów Wawel i otwórz go dla zwiedzających” (potem ta sama opcja odnawia Zamek Królewski; 2 jednostki przez 4 miesiące, zaufanie inteligencji +3, wiarygodność +2), „Wesprzyj naukę i uniwersytety” (1 jednostka miesięcznie, dopóki trwa; zaufanie inteligencji +3) i „Zbuduj publiczne radio” (2 jednostki przez 3 miesiące, raz; demokracja +2). Referencja 12.4.

| Pole | Treść | Status |
|---|---|---|
| Talia i pula | Rząd; Oświata; ograniczona sprawa | Z |
| Dostęp | Oświata i przyjęty budżet; bez nowej ustawy, jeśli mieści się w kompetencjach | Z / P |
| Koszt | Najpierw wybór obiektu, potem zakres: mała konserwacja 1 T, szerszy remont 2 T (12.2) | P |
| Limit wyboru | 1 obiekt i 1 zakres | Z |
| Odnowienie | Po jednym projekcie na obiekt; zmiana zakresu aktualizuje obciążenie bez nowej nagrody | P |
| Wyjątek | — | — |
| Zapisuje | Projekt z obiektem i zakresem | P |
| Odczytują | Wiarygodność PPS, zaufanie komórki inteligencji | P |
| Co zostaje po karcie | Zachowany obiekt w raporcie projektu | P |
| Obecny kod | `source/scenes/government_affairs/polish_gov_heritage.scene.dry` (etap 4, 0.45): konserwacja albo większy remont Wawelu lub Zamku Królewskiego. Dostęp przez Oświatę PPS | K |
| Źródła i testy | 12.8, 17.11, 17.12; test „Remont Oświaty” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Ograniczona konserwacja | projekt dla tego obiektu już ukończony | 1 B przez 2 M | Po ukończeniu wiarygodność PPS +1, gdy była jawnym sponsorem | Z / P |
| Szerszy remont i dostęp publiczny | jak wyżej | 2 B przez 4 M | Wiarygodność +2; zaufanie objętej komórki inteligencji +3 | Z / P |

Obiekty to Wawel albo Zamek Królewski w Warszawie; chodzi o prace w istniejących budynkach. H: oba obiekty były remontowane w okresie międzywojennym; wawelskie zbiórki cegiełkowe trwały w latach 1921–1926 (`PL-CONTENT-1922-1926-2026-09`).

**Otwarte pytania:** brak.

## 9. Partia 6 — wydarzenia i sekwencje

**Z — 2.02 (decyzje użytkownika 4A, 5A, 6 i 10A z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.02”):** w rozdziale III wydarzenia „Sądy doraźne” (IX 1931) i „Zakaz Obozu Wielkiej Polski” (III 1933) mają wersję naszych rządów, a nowe wydarzenia „Obóz Narodowo-Radykalny” (`polish_event_onr_ban`, VII 1934) i „Zamach na ministra” (`polish_event_minister_shot`, VI 1934) przychodzą tylko wtedy, gdy PPS ma ministrów w rządzie, który nie jest rządem obozu. Obie wersje „Sądów doraźnych” mówią, czym były sądy doraźne. Nasze precedensy (sądy doraźne, zakaz rozporządzeniem, obóz odosobnienia) obniżają demokrację o 1 i są zapisane w `S.chapter_three.precedents` na etap 5 (PL-CARDS-2.02).

**Z — 2.03 (decyzje użytkownika 1A, 2A, 4A, 5 i 6A z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.03”):** gdy w rozdziale III rządzą narodowcy, a PPS nie ma ministrów: strona otwarcia rozdziału i wiadomości miesiąca mówią jednym zdaniem o Dmowskim w cieniu; „Wzrost antysemityzmu” (`polish_event_young_nationalists`, raz w I 1932 – III 1934; karta mówi, że stoją za nim młodzi działacze Obozu Wielkiej Polski i nacjonalistyczni studenci) z odpowiedziami „Bronimy żydowskich sklepów razem z Bundem”, protest i milczenie, a po odcięciu młodych przez rząd w IV 1934 powstaje Obóz Narodowo-Radykalny; „Sądy doraźne” i „Bereza” mają wersję prawicy z odpowiedziami „Bronimy wszystkich”, „Bronimy prawa, ale nie KPP” i „Milczymy” (precedensy prawicy), a zakaz Obozu Wielkiej Polski nie przychodzi; „Prawica szykuje wybory” (`polish_event_right_election`, trzy miesiące przed wyborami) z obserwatorami w komisjach albo bez nich; każdy nasz precedens z etapu 4 wraca raz jako „Nasz precedens w rękach prawicy” (`polish_event_right_precedent`) z protestem, strajkiem albo podporządkowaniem się (`PolishSecurity.rightSettle`, `precedentChoose`, PL-CARDS-2.03).

**Z — 2.04 (decyzje użytkownika 1A, 3A, 4A, 5A, 6A, 10A, 11B i 12A z 20 XII 2026; konspekt rozdziałów III–IV, §6, „Wdrożone w 2.04”):** w rozdziale III pod każdym rządem oprócz rządu prawicy i silnego obozu przychodzą: wiadomość miesiąca o wiecach i bojówkach narodowców (od wzburzenia prawicy 10), „Prawicowa przemoc rośnie” (`polish_event_right_violence`, od 15: Milicja chroni dzielnice żydowskie, policja ściga sprawców tylko z PPS w rządzie, albo potępienie) i „Bojówki napadają na nasze wiece” (`polish_event_right_rallies`, od 22: Milicja, policja tylko z PPS w rządzie i przy co najmniej średnim zaufaniu, albo odwołanie wieców), każda najwyżej dwa razy w rozdziale i co pół roku; od 30, nie wcześniej niż w I 1932, spisek narodowców, a gdy PPS jest w rządzie i policja ufa nam co najmniej średnio, miesiąc wcześniej „Spisek narodowców” (`polish_event_national_plot`: „Aresztujemy przywódców spisku”, skuteczne tylko przy wysokim zaufaniu, albo „Nie ryzykujemy aresztowań”); potem „Zamach narodowców” (`polish_event_national_coup`, najwyżej raz w rozdziale) z mechanizmem z maja 1926 roku: z PPS w rządzie wszystkie nasze organizacje same stają po stronie rządu, w innym razie „Bronimy rządu” albo „Stoimy z boku” i wybór organizacji. Zwycięstwo narodowców: demokracja −15, Milicja rozbita i zdelegalizowana, rząd narodowców z chadecją do końca rozdziału, prezydent z prawicy zostaje, a inny ustępuje i Zgromadzenie Narodowe wybiera kandydata prawicy; porażka: ich organizacje rozwiązane, wzburzenie −30, a za obronę rządu wiarygodność i stosunki z partiami rządu (`PolishSecurity.nationalSettle`, `natCoupStance`, `natCoupCommit`, PL-CARDS-2.04).

**Z — 2.05 (decyzje użytkownika 2A, 3B, 5, 6a A i 14A z 20 XII 2026 oraz jego projekt karty prasowej; konspekt rozdziałów III–IV, §5, „Wdrożone w 2.05”):** w rozdziale III od I 1932, przy otwartym kontakcie z KPP, stosunkach z KPP co najmniej 40 i bez potępienia modelu sowieckiego, przychodzi „Pieniądze z Moskwy” (`polish_event_moscow_money`, kategoria 5): trzy oferty co najmniej pół roku po sobie (2 jednostki za wspólne wiece, 3 za to, że „Robotnik” przestaje krytykować ZSRR, 5 za wspólne oddziały Milicji i KPP), każda z KPP +5 i protestem Centrum; odmowa daje Centrum −2 i KPP −3, a oferta wraca po roku. Każda wpłata ma ryzyko, że prasa się dowie (małe, średnie albo duże, 1 na 10, 1 na 3 albo 2 na 3), a wtedy po 2–4 miesiącach przychodzi „Prasa pisze o pieniądzach z niejasnych źródeł” (`polish_event_moscow_press`, kategoria 5): w rządzie „Zacieramy ślady przy pomocy policji” (zawsze się udaje) albo „Zarzucamy kłamstwa reakcyjnej prasie” (wiarygodność −3); poza rządem tylko ta druga. Liczby to wartości gry (P); źródło: PL-CARDS-2.05.

**Z — 2.06 (decyzje użytkownika 1A, 2A, 3A, 4A, 5B, 6B, 7A, 8B, 10, 13B, W1, W2A, W4A, W5A, F1A, F2A, R A i M B z 20 XII 2026; konspekt rozdziałów III–IV, §8, „Wdrożone w 2.06”):** w rozdziale III od I 1934, raz w rozdziale, w miesiącu po rozbiciu naszego strajku przez policję rządu obozu albo prawicy przychodzi wydarzenie „Komuniści chcą zamienić strajk w rewolucję” (`polish_event_revolution`, kategoria 2), gdy PPS nie jest w rządzie, stosunki z KPP wynoszą co najmniej 70, Milicja jest silna, silny jest związek kolejarzy albo przemysłu, radykalizm działa, a PPS nie potępia modelu sowieckiego: „Idziemy z komunistami” (Centrum od razu odchodzi z partii; w 1 przypadku na 3, z pomocą Moskwy w 1 na 6, rewolucja zostaje stłumiona w pierwszych dniach) albo „Strajk zostaje strajkiem” (KPP −10, Lewica +5). Potem trwa wojna domowa Tymczasowego Rządu Ludowego PPS i KPP: co miesiąc wydarzenie „Wojna domowa” (`polish_event_civil_war`, kategoria 2) ze stanem frontu i opcjami „Kontynuujemy walkę” i „Proponujemy pertraktacje pokojowe”, sześć wydarzeń wojny raz każde (`polish_event_war_vision`, `_factories`, `_terror`, `_moscow`, `_amnesty`, `_hunger`, kategoria 4) i na koniec strona wyniku (`polish_event_civil_war_end`): zwycięstwo kończy rozdział, rozejm daje amnestię i przedterminowe wybory, klęska rozbija partię, a przywódcy siedzą do końca rozdziału. W czasie wojny talie Rząd i Parlament są zamknięte, talia Partia ma tylko „Składki partyjne”, „Jedność i kierownictwo”, „Związki zawodowe: organizowanie” i „Szkolenie naszych bojowców w ZSRR” (`PolishRules.registerCardBlock`), inne wydarzenia czekają (`PolishRules.registerEventFilter`), a rozdział nie kończy się przed wynikiem (`PolishSecurity.revolutionSettle`, `civilWarChoose`, `warCardChoose`; PL-CARDS-2.06).

**Z — 2.07 (decyzje użytkownika M1B, M2, M3 z jego uwagami i M4A z 21–26 XII 2026; konspekt rozdziałów III–IV, §5, „Międzynarodówka”, „Wdrożone w 2.07”):** w rozdziale III w pierwszym miesiącu od VII do IX 1931, gdy rządzi obóz, przychodzi wydarzenie „Kongres Międzynarodówki w Wiedniu” (`polish_event_lsi_vienna`, kategoria 6) z odpowiedziami „Nazywamy rządy obozu dyktaturą”, „Nazywamy je faszyzmem” i „Nie nazywamy ich wcale”; zmieniają one ukryte stosunki z Międzynarodówką (`S.actors.lsi`). Karta „Wyrok w procesie brzeskim” ma zmienny opis emigracji: po kontakcie „Uzgadniamy z socjalistami czechosłowackimi wzajemną pomoc w wypadku prześladowań politycznych” emigracja nie kosztuje wiarygodności (`PolishSecurity.brestTrialView`). W pierwszym miesiącu od XI 1934 do I 1935 przychodzi wydarzenie „Międzynarodówka debatuje o jednolitym froncie” (`polish_event_lsi_front`, kategoria 6) z odpowiedziami „Jesteśmy za”, „Sprzeciwiamy się” i „Wstrzymujemy się od głosu” (uwaga użytkownika z 26 XII 2026). Przed XI 1934 karta „Prasa pisze o pieniądzach z niejasnych źródeł” obniża stosunki z Międzynarodówką o 5, a wybór rewolucji z komunistami o 20; od XI 1934 współpraca z komunistami ich nie zmienia (`PolishSecurity.lsiCommunist`, PL-CARDS-2.07).

**Z — 2.08 (decyzje użytkownika z 21–26 XII 2026: R1A, R2A, R3, N1B z jego uwagą, N2B, N3A, D1A, D2A, D3A, W1B, W2A, W3A, M5, P2, P3A, P4A, P5A, P6A, P7A, P8A, U4A, U5A, U6A, O1A, O2A i S A; konspekt rozdziałów III–IV, §8, „Wdrożone w 2.08”):** wydarzenie „Komuniści chcą zamienić strajk w rewolucję” zastępuje karta „Robotnicy chcą chwycić za broń” (`polish_event_revolution`, kategoria 2). Przychodzi od I 1934 w miesiącu po każdym naszym strajku, który trwa albo został rozbity przez policję, raz na strajk, gdy PPS nie jest w rządzie, Milicja jest silna, silny jest związek kolejarzy albo przemysłu i działa radykalizm albo militaryzm. Opcje: „Wzniecamy czyn rewolucyjny razem z komunistami” (szara z powodem, gdy stosunki z KPP są niższe niż 70 albo PPS potępia model sowiecki; dalej jak w 2.06), „Wzniecamy czyn rewolucyjny” (bez komunistów; ludowcy z PSL „Wyzwolenie” przyłączają się sami przy stosunkach co najmniej 60) i „Strajk zostaje strajkiem” (Lewica +5, a KPP −10, gdy komuniści wzywali do walki; karta wraca przy następnym strajku). Podtytuł obu opcji walki zaczyna się od słów „Teraz albo nigdy, niech żyje Polska Ludowa!”. Na każdej ścieżce Centrum od razu odchodzi z partii; czyn przeciw rządowi, który nie jest rządem sanacji ani prawicy, obniża demokrację o 5 i stosunki z Międzynarodówką o 10. Bez komunistów wojna ma własne wydarzenia (kategoria 4): „Jaka Polska po zwycięstwie” z trzema odpowiedziami („Na wzór Związku Sowieckiego”, „Republika ludowa z konstytuantą”, „Przywracamy zasady demokracji parlamentarnej oraz instytucje państwa demokratycznego”), „Komuniści chcą się włączyć do walki” (`polish_event_war_kpp_join`), „Prosimy Moskwę o pomoc” (`polish_event_war_ask_moscow`; warunkiem Moskwy są oddziały KPP) i, na obu ścieżkach w drugim miesiącu, „Socjaliści z Europy chcą walczyć z nami” (`polish_event_war_volunteers`; mała, duża albo bardzo duża grupa według ukrytych stosunków z Międzynarodówką). Zwycięstwo z republiką ludową albo z demokracją parlamentarną nie kończy rozdziału: rządzi Tymczasowy Rząd Ludowy bez prezydenta albo rząd PPS, którego premier pełni obowiązki prezydenta, wybory odbywają się w ciągu 90 dni, Piłsudski odchodzi do Sulejówka, a po zwycięstwie nad sanacją przychodzi wydarzenie „Co z ludźmi sanacji?” (`polish_event_sanacja_people`, kategoria 2: „Sądzimy ich za …” albo „Ogłaszamy amnestię”). Klęska z ludowcami rozbija też PSL „Wyzwolenie” (`PolishSecurity.revolutionChoose`, `warCardChoose`, `afterWin`, `sanacjaPeopleChoose`; PL-CARDS-2.08).

**Z — 2.10 (decyzje użytkownika z 27 XII 2026: 1A, 2A, 3 z jego uwagą, 4A, 5A z jego uwagą, 6A i 7A; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.10”):** szkielet rozdziału IV, VI 1935 – VIII 1939, bez nowych kart. Nowa scena `polish_chapter_four` ma stronę otwarcia („Rozdział IV”, miesiąc otwarcia, kto rządzi, wyborcy, zmiana nazwy partii sanacji i osłabienie piłsudczyków, jedna opcja „Dalej.”), stronę „Epilog” po bilansie (wrzesień 1939 w przygotowaniu, opcja „Bilans czwartego rozdziału.”) i stronę „Polska radziecka” po zwycięskiej rewolucji. Bilans rozdziału (`polish_chapter_report`) ma nagłówek „Koniec czwartego rozdziału”, punkt zwrotny „Skończył się sierpień 1939 roku. Tu kończy się czwarty rozdział.”, porównanie „Od końca trzeciego rozdziału.” i opcję „Epilog”. Wybór marszałka Sejmu (`polish_speaker_election`) ma w rozdziale IV dwie nowe strony: `choice_c4` (kandydat sanacji Car albo Makowski przeciw własnemu kandydatowi PPS, opcje „Zgłaszamy własnego kandydata” i „Popieramy kandydata [nazwa sanacji]”) i `choice_l4` (bez klubu sanacji: własny kandydat przeciw Ratajowi albo poparcie Rataja), z tymi samymi skutkami co w rozdziale III. Karty rozdziału III, które działają dalej, mówią w rozdziale IV o sanacji zamiast o Piłsudskim: „Zmiany konstytucji” naszego rządu, wybory prezydenta, zamach narodowców i linia wobec sanacji.

**Z — 2.11 (odpowiedzi użytkownika z 27 XII 2026 na plan 2.11: F1A, F2A, W1A–W3A, W4A z jego uwagą i wyborem „Ordynacja prawicy”, S1A z wyborem „Lwów w karcie czynu”, M1B, M2A, karta pogrzebu z jednym wyborem i D1A; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.11”):** sześć wydarzeń rozdziału IV. „Komuniści proponują zjednoczony front” (`polish_event_c4_front`, kategoria 5) raz w VIII–X 1935, gdy PPS nie ma ministrów: „Zawieramy z komunistami jednolity front ludowy” (Koszt: 1 jednostka środków; porozumienie z KPP od razu, dopóki trwa, ludowcy nie zawierają z nami listy ani rządu), „Zawieramy pakt o nieagresji, ale nie wchodzimy w bliższą współpracę” i „Odmawiamy” (Koszt: 0). „Wybory bez prawdziwego wyboru” (`polish_event_c4_law`, kategoria 4) w miesiącu zarządzenia wyborów pod rządami sanacji: „Wzywamy do bojkotu” albo „Nasi ludzie kandydują tam, gdzie zgromadzenia ich dopuszczą” (Koszt: 0); Sejm 208 posłów, wybór obowiązuje też w 1938 roku (od 2.12 zmienia go karta „Wybory 1938”), PPS bez posłów nie ma talii „Parlament”, a wybór marszałka ma stronę „PPS nie ma posłów w nowym Sejmie”. „Rząd zmienia ordynację” (`polish_event_c4_right_law`, kategoria 4) trzy miesiące przed wyborami pod rządem prawicy z własną większością: „Wzywamy do bojkotu” (Koszt: 0), „Ogłaszamy strajk polityczny przeciw ordynacji” (Koszt: 2) i „Nic nie robimy” (Koszt: 0). „Strajki wiosny 1936” (`polish_event_c4_strikes`, kategoria 5) raz w III–IV 1936, gdy PPS nie ma ministrów: „Prowadzimy strajki i rozszerzamy je na inne branże” i „Wspieramy tylko żądania płacowe” prowadzą na stronę strajku, „Hamujemy strajki” (Koszt: 0); w IV 1936 strona miesiąca mówi o Lwowie, a karta czynu zaczyna się od niego. „Proces w Moskwie” (`polish_event_c4_trial`, kategoria 5) raz w VIII–X 1936: „Potępiamy proces w „Robotniku””, „To nie nasza sprawa” i „Bronimy wyroku” (tylko przy froncie; Koszt: 0). „Pogrzeb Daszyńskiego” (`polish_event_c4_funeral`, kategoria 4) raz w XI 1936 – I 1937 z jednym wyborem „Pokój jego duszy”, bez kosztu, z woli użytkownika.

**Z — 2.12 (odpowiedzi użytkownika z 27 XII 2026 na plan 2.12: V1A, P1C, P2A bez Milicji, P3A, G1A, G2A, B1B, B2A z nazwą „Wielkie inwestycje” i słowem „rząd”, C1A, K1A, K2A, W1A z jego uwagą, W2A i R1A; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.12”):** osiem wydarzeń rozdziału IV pod rządami sanacji i prawicy. „Pogromy w miasteczkach” (`polish_event_c4_pogroms`, kategoria 5) raz w V 1936 – XII 1937, gdy PPS nie prowadzi rządu: „Popieramy strajk Bundu” (Koszt: 1; nie przy linii „Bez współpracy” z organizacjami żydowskimi) i „To nie nasza sprawa” (Koszt: 0); przy naszym ministrze spraw wewnętrznych opis mówi, że policja strzeże miasteczek. „Getto ławkowe” (`polish_event_c4_benches`, kategoria 5) pod rządami sanacji raz w X–XII 1937, pod rządami prawicy w pierwszej jesieni jej rządów od X 1935: „Młodzież TUR staje w salach razem ze studentami żydowskimi” (Koszt: 1, tylko z TUR) i „To nie nasza sprawa” (Koszt: 0); przy naszym ministrze oświaty zamiast karty zdanie strony miesiąca. „Wielkie budowy” (`polish_event_c4_builds`, kategoria 5) pod rządami sanacji i „Wielkie inwestycje” (`polish_event_c4_investments`, kategoria 5) pod rządami prawicy raz w II–IX 1937: związki nie wchodzą rządowi w drogę (Koszt: 0) albo „Związki buntują robotników przeciw budowom” (Koszt: 1; budowy dają o połowę mniej pracy). „Wielki strajk chłopski” (`polish_event_c4_peasants`, kategoria 5) raz w VIII–IX 1937, gdy PPS nie ma ministrów: „Ogłaszamy strajk solidarnościowy w miastach” (Koszt: 2 albo 1 przy dobrych stosunkach z ludowcami; strajk zrywa pakt z Lewiatanem i może przynieść kartę czynu) i „Zostajemy z boku” (Koszt: 0); gdy PPS jest w rządzie, zdanie strony miesiąca. „KPP rozwiązana” (`polish_event_c4_kpp`, kategoria 5) raz w VIII–X 1938: „Przyjmujemy ich do PPS” i „Zamykamy drzwi” (Koszt: 0); potem KPP znika z gry. „Wybory 1938” (`polish_event_c4_election38`, kategoria 4) w miesiącu zarządzenia wyborów 1938 według ordynacji sanacji: bojkot albo start, z „znów” i „tym razem” według wyboru z 1935 (Koszt: 0); frekwencja przy bojkocie zależy od związków i poparcia PPS. „Rząd Obrony Narodowej” (`polish_event_c4_rod`, kategoria 4) raz w III–IV 1939, gdy PPS nie ma ministrów, także pod rządami prawicy i gdy PPS popiera rząd z zewnątrz; rząd przyjmuje PPS przy dobrych stosunkach, a przy niewrogich pod rządami prawicy zawsze, a pod rządami sanacji po frekwencji poniżej 60% w 1938: „Dołączamy się do apelu i żądamy Rządu Obrony Narodowej” (Koszt: 0; przy zaproszeniu strona „Resorty PPS” z pięcioma resortami obok ministerstwa pracy) i „Nie będziemy współpracować z rządem” (Koszt: 0).

**Z — 2.13 (odpowiedzi użytkownika z 27 XII 2026 na plan 2.13: opcje pogromów jego słowami, P1A, P2B, tytuł „Środowiska narodowe” i jego opcje getta ławkowego, opis COP jego słowami i opcje o finansowaniu, C2B z jego uwagą, C3A, uwaga o KPP w rządzie, R2A z jego uwagą o składzie i R3A; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.13”):** pięć wydarzeń rozdziału IV pod naszymi rządami, czyli gdy rząd nie jest rządem sanacji, a PPS w nim zasiada albo popiera go z zewnątrz (także rząd tymczasowy). „Pogromy w miasteczkach” (`polish_event_c4_pogroms_ours`, kategoria 5) raz w V 1936 – XII 1937: „To sprawa lokalnych władz i sądów” (Koszt: 0) i „Wysyłamy policję oraz wojsko” (Koszt: 1; słabiej, gdy policja nie ufa rządowi). „Środowiska narodowe żądają getta ławkowego” (`polish_event_c4_benches_ours`, kategoria 5) raz w X–XII 1937: „Zostawiamy decyzję rektorom” i „Zakazujemy gett ławkowych: uczelnie, na których dochodzi do wystąpień antyżydowskich, zostają zamknięte” (Koszt: 0). „Centralny Okręg Przemysłowy” (`polish_event_c4_cop`, kategoria 5) raz w VI 1936 – XII 1937, gdy PPS ma ministrów: „Budujemy okręg ze środków publicznych: zakłady należą do państwa” (Koszt: 3 jednostki budżetu) i „Budujemy okręg z prywatnym kapitałem: państwo stawia drogi i elektrownie, a fabryki budują spółki prywatne z gwarancją zamówień państwa” (Koszt: 1 jednostka budżetu); roboty i zamówienia trwają do końca rozdziału, a po okręgu nie przychodzą „Wielkie budowy” ani „Wielkie inwestycje”. „Wielki strajk chłopski” przeciw naszemu rządowi (`polish_event_c4_peasants_ours`, kategoria 5) raz w VIII–IX 1937, gdy PPS ma ministrów, ludowców nie ma w rządzie, nie było kroku „Oddłużenie wsi” i nie ma stosunków z ludowcami co najmniej 80 razem z „Sojuszem robotniczo-włościańskim”: „Przyjmujemy żądania: oddłużamy wieś” (Koszt: 2 jednostki budżetu), „Policja rozbija blokady dróg” i „Czekamy, aż strajk wygaśnie” (Koszt: 0). „Rząd Obrony Narodowej” pod naszym rządem (`polish_event_c4_rod_ours`, kategoria 4) raz w III–IV 1939, gdy PPS ma ministrów, a w opozycji jest choć jedno stronnictwo: „Tworzymy Rząd Obrony Narodowej ze wszystkimi stronnictwami”, opcja „Poszerzamy rząd o …, bez …” z nazwami według składu opozycji (tylko gdy różni się od pierwszej) i „Rząd zostaje, jaki jest” (Koszt: 0); nowi ministrowie biorą resorty fachowców oprócz spraw wojskowych. „KPP rozwiązana” nie przychodzi, dopóki KPP jest w rządzie.

**Z — 2.14 (odpowiedzi użytkownika z 27 XII 2026 na plan etapu 8, część 1: opis „Następców Marszałka” jego słowami z poprawionym nazwiskiem Sławka i jedna opcja, karta kontaktu i W1A z jego uwagą o froncie i poparciu, opis i opcje oferty jego słowami, W2A z jego słowami o amnestii i ograniczeniu prześladowań, OZN zakładany przez wojskowych z jedną opcją, O1A, O2A z nazwą klubu „Zjednoczenie Pracy i Demokracji”, ostrzeżenie o zamachu z jedną opcją, Z1A, Z2A, P1A, a po raporcie 2.14 zamach przeciw każdemu rządowi z ministrami PPS z szansą zależną od ukrytych stosunków z wojskiem, 34% wojska przy zamachowcach i automatyczna obrona rządu przez nasze organizacje; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.14”):** siedem wydarzeń rozdziału IV o sporze w sanacji po śmierci Piłsudskiego, z nową miarą przewagi wojskowych (0–100, start 50; okólnik z VII 1936 i buława z XI 1936 dodają po 10, gdy rządzi sanacja). „Następcy Marszałka” (`polish_event_c4_successors`, kategoria 6) raz w X–XII 1935, gdy rządzi sanacja: jedna opcja „Czekamy na rozwój wypadków” (Koszt: 0). „Obóz prezydencki szuka kontaktu z PPS” (`polish_event_c4_contact`, kategoria 5) raz w VII–XII 1936, gdy rządzi sanacja, PPS nie ma w niej ministrów, przewaga wojskowych wynosi co najmniej 60, stosunki z sanacją co najmniej 20, nie ma frontu z komunistami, a PPS ma co najmniej 12%: „Podejmujemy rozmowy” i „Nie mieszamy się w spór w sanacji” (Koszt: 0). „Prezydent proponuje współpracę” (`polish_event_c4_offer`, kategoria 5) w miesiąc po rozmowach: „Wchodzimy do rządu” (Praca i jeden resort do wyboru na drugiej stronie „Resorty PPS”), „Popieramy prezydenta z zewnątrz w zamian za amnestię dla naszych więźniów politycznych i ograniczenie prześladowań” (amnestia i policja, która nie rozbija naszych strajków) i „Nie mieszamy się” (Koszt: 0). „Obóz Zjednoczenia Narodowego” (`polish_event_c4_ozn`, kategoria 5) raz w II–IV 1937, gdy rządzi sanacja: jedna opcja „Przyjmujemy to do wiadomości” i strona wyniku; z PPS w rządzie prezydenta rozłam (klub „Zjednoczenie Pracy i Demokracji” z posłami sanacji, wspólna lista z PPS i prawdziwe głosy w wyborach 1938) albo porozumienie prezydenta z marszałkiem i wyjście PPS z rządu. „Wojskowi szykują zamach” (`polish_event_c4_army_warning`, kategoria 5) trzy miesiące po rozłamie albo od V 1937 do VI 1939 przeciw każdemu rządowi z ministrami PPS, z szansą w każdym miesiącu zależną od ukrytych stosunków wojska z PPS (przy 50 i więcej zamachu nie ma): jedna opcja „Przygotowujemy się na najgorsze”. „Zamach wojskowych” (`polish_event_c4_army_coup`, kategoria 2) miesiąc później: PPS w rządzie od razu wzywa kolejarzy i, gdy ma wolnych ludzi, Milicję (jedna strona z „Dalej.”), a spoza rządu najpierw „Bronimy prezydenta” albo „Stoimy z boku”, a potem wybiera organizacje („Nie angażujemy naszych organizacji”, „Wzywamy kolejarzy do strajku”, „Wzywamy Milicję”, „Wzywamy kolejarzy i Milicję”); zwycięstwo wojskowych daje „Rząd wojskowy” do końca rozdziału. „Piłsudczycy po śmierci Marszałka” (`polish_event_c4_heirs`, kategoria 5) raz w VI–VIII 1935, gdy frakcja jest w PPS: pod sanacją „Pozwalamy im odejść” i „Zatrzymujemy ich”, a gdy Piłsudski zmarł poza władzą przy naszych stosunkach z nim co najmniej 60, „Przyjmujemy jego ludzi i hasła” i „Żegnamy Marszałka i idziemy swoją drogą” (Koszt: 0). Zakładka „Stan” pokazuje stosunki ze „Zjednoczeniem Pracy i Demokracji” po rozłamie.

**Z — 2.15 (decyzje użytkownika z 27 XII 2026 do planu etapu 8, część 2: O1A z jego poprawką opisu i jego słowami o „centrowym opozycyjnym stronnictwie Frontu Morges”, S1A, K1A z opisem jego słowami i nazwą bloku, R1A, Z1A oraz odpowiedzi na pięć pytań; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.15”):** trzy wydarzenia rozdziału IV o sojuszach opozycji i komunikaty miesiąca. „Opozycja wobec OZN” (`polish_event_c4_protest`, kategoria 5) raz, miesiąc albo dwa po karcie „Obóz Zjednoczenia Narodowego”, gdy rządzi sanacja, a PPS nie ma ministrów: „Zgadzamy się” (Koszt: 1; ludowcy, NPR i chadecja bliżej, sanacja dalej, a blok dostępny bez warunku stosunków z centrum) i „Nie przystępujemy do manifestacji” (Koszt: 0); przy Radykalizmie manifestację proponują tylko ludowcy, a przy poparciu rządu z zewnątrz opcja mówi, że je kończymy. „Z kim idziemy?” (`polish_event_c4_allies`, kategoria 5) raz w IV–VI 1937, gdy rządzi sanacja (także rząd wojskowy), a PPS nie ma ministrów: „Zawieramy sojusz z ludowcami” (stosunki z ludowcami co najmniej 40), „Tworzymy szeroki blok demokratyczny z ludowcami i Frontem Morges” (do tego co najmniej 30 z NPR albo z chadecją albo „Zgadzamy się”, bez Radykalizmu) i „Idziemy własną drogą” (Koszt: 0); front z KPP wyszarza oba sojusze, pakt o nieagresji tylko blok. „Wspólna obrona konstytucji” (`polish_event_c4_defence`, kategoria 5) w tych samych miesiącach, gdy prawica rządzi autorytarnie: te same opcje z blokiem „Tworzymy blok obrony konstytucji z ludowcami i centrum” i łagodniejszymi warunkami (30 i 20). W X 1937 NPR i chadecja łączą się w Stronnictwo Pracy (jedne stosunki, jeden klub, jedna lista, także w zakładce „Stan”), gdy żadna nie jest w rządzie ani go nie popiera; pod sanacją powstaje pierwszy Klub Demokratyczny, a w IV 1939 Stronnictwo Demokratyczne (komunikaty miesiąca). Sojusz zmienia „Wielki strajk chłopski” (tańszy strajk, a „Zostajemy z boku” zrywa sojusz z ludowcami −10), „Wybory 1938” (wspólny bojkot obniża frekwencję o 2 albo 4 punkty), listy przy innych ordynacjach (wspólna lista „PPS i Stronnictwo Ludowe” albo „Blok demokratyczny”) i „Rząd Obrony Narodowej” (z blokiem zaproszenie przy stosunkach z sanacją co najmniej 20, a ludowcy i centrum wchodzą z nami do rządu); front z komunistami albo czyn rewolucyjny zrywa blok.

**Z — 2.16 (decyzja użytkownika z 27 XII 2026 „Obniż próg” do raportu 2.15 i jego uwagi „za duzo” do progu 5 oraz „wciaz za duzo” do progu 10; konspekt rozdziałów III–IV, §7, „Poprawka 2.16”):** „Rząd Obrony Narodowej” (`polish_event_c4_rod`) z blokiem demokratycznym pod sanacją: zaproszenie już przy stosunkach z sanacją co najmniej 12 zamiast 20, a stronnictwo centrum dostaje pierwszy wolny z resortów proponowanych PPS (Skarb, Przemysł i Handel, Sprawiedliwość, Oświata), nigdy MSW, spraw wojskowych ani zagranicznych. Teksty kart bez zmian.

**Z — 2.17 (decyzje użytkownika z 28 XII 2026 do planu etapu 9: 1A z uwagami „bez „Rząd zmienia ordynację” ze strajkiem politycznym” i „„Wielki strajk chłopski” tylko jak go popieramy”, 1C, 2A, 3A z uwagą „klęska po wyrokach śmierci sądów rewolucyjnych do konca rozdzialu”, 4A i odpowiedź „Jak w rozdziale III” na pytanie o sojuszników; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.17”):** zryw lewicy i chłopów to czyn rewolucyjny z rozdziału III. „Robotnicy chcą chwycić za broń” (`polish_event_revolution`) przychodzi w rozdziale IV tylko po „Strajkach wiosny 1936” (`polish_event_c4_strikes`), gdy wybraliśmy „Prowadzimy strajki i rozszerzamy je na inne branże”, i po „Wielkim strajku chłopskim” (`polish_event_c4_peasants`), gdy policja rozbiła nasz strajk solidarnościowy; jak w rozdziale III PPS może wzniecić czyn sama, z opcjami bez zmian. Przy sojuszu z ludowcami z 2.15 opcja mówi „Ludowcy z PSL „Wyzwolenie” dotrzymują sojuszu i stają po naszej stronie, więc mamy większe szanse.” (albo „ze Stronnictwa Ludowego”). Wynik klęski podaje czas więzienia: „Sądy skazują przywódców czynu na pół roku więzienia, chyba że wcześniej obejmie ich amnestia.”, „Przywódcy rewolucji trafiają do więzień na dwa lata, chyba że wcześniej obejmie ich amnestia, a sądy skazują wielu naszych żołnierzy na śmierć.” albo, po wyrokach sądów rewolucyjnych, „…do końca rozdziału” (po czynie z rozdziału III „…do końca rozdziału IV”); opcja „Sądy rewolucyjne skazują na śmierć” karty wojny (`polish_event_war_terror`) mówi to samo. Na stronie miesiąca: „Nasi przywódcy wychodzą z więzienia po odbyciu kary. PPS może znów wejść do rządu, a Milicję można odbudować.” albo „Nowy rząd ogłasza amnestię i nasi przywódcy wychodzą z więzienia. …”. Opcje „Wchodzimy do rządu” i „Popieramy prezydenta z zewnątrz w zamian za amnestię…” karty „Prezydent proponuje współpracę” (`polish_event_c4_offer`) oraz zaproszenie do „Rządu Obrony Narodowej” (`polish_event_c4_rod`) uwalniają przywódców amnestią i mówią o tym, gdy siedzą. Po zwycięstwie ludowcy obejmują rolnictwo, a komuniści przemysł i handel. Blok demokratyczny, który rozpada się po naszym czynie, mówi na stronie miesiąca tylko o stronnictwach centrum, gdy ludowcy walczyli z nami.

**Z — 2.19 (odpowiedź użytkownika z 28 XII 2026 „Popraw teraz” do raportu 2.18; konspekt rozdziałów III–IV, „Poprawione w 2.19”):** na karcie „Wybór prezydenta” (`polish_event_president_open`) w rozdziale IV opcja z Mościckim brzmi „Popieramy Ignacego Mościckiego, kandydata sanacji”, a jej opis na przykład „Koszt: 0 jednostek środków. Stosunki z sanacją się poprawiają (+3), ale wzrasta niezadowolenie Lewicy PPS (+3) i Centrum PPS (+1).”, z piłsudczykami („a piłsudczycy są zadowoleni (−4)”), gdy są w partii. W rozdziale III opcja ma dawny tytuł i opis.

**Z — 2.18 (odpowiedzi użytkownika z 28 XII 2026 do planu 2.18, czyli punktu R1A z planu etapu 8: 1 z kartą jego słowami i jedną opcją, 2A, 3A, 4A i 5A; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.18”):** „Zmiany w środowisku ND” (`polish_event_c4_nd`, podtytuł „Młodzi przejmują stronnictwo.”) przychodzi raz w latach 1937–1938, gdy rządzi prawica, z opisem słowami użytkownika i jedyną opcją „Przyjmujemy do wiadomości” („Koszt: 0 jednostek środków. Demokracja słabnie (−2).”). Na stronie wyniku wyboru prezydenta (`polish_event_president_open`) sfałszowany wybór mówi: „Policja nie wpuszcza na salę części posłów lewicy i mniejszości, a marszałek Zgromadzenia ogłasza, że prezydentem został X, kandydat prawicy. W uczciwym głosowaniu wygrałby Y. Demokracja słabnie (−3).”, a po śmierci prezydenta wstęp tej karty zaczyna się od „Po śmierci prezydenta X urząd sprawuje marszałek Sejmu…”. „Sfałszowany wybór prezydenta” (`polish_event_c4_fraud`, podtytuł „Prawica osadziła na urzędzie swojego kandydata.”) ma opcje „Protestujemy w Sejmie i w prasie”, „Ogłaszamy strajk powszechny przeciw fałszerstwu” i „Nic nie robimy”, każdą z kosztem. Po rozbitym strajku karta „Robotnicy chcą chwycić za broń” (`polish_event_revolution`) zaczyna się od „Policja rozbiła nasz strajk przeciw sfałszowanemu wyborowi prezydenta, a robotnicy są wzburzeni.”. Na stronie miesiąca 2 I 1939: „2 stycznia 1939 roku zmarł prezydent Roman Dmowski. Urząd sprawuje marszałek Sejmu…, a Zgromadzenie Narodowe wybierze nowego prezydenta.” albo, pod rządami prawicy, „2 stycznia 1939 roku zmarł Roman Dmowski, jeden z twórców endecji.”.

**Z — 2.20 (odpowiedzi użytkownika z 28 XII 2026 do planu etapu 10: 1A, 2A, 3A, 4A, 5A, 6A z uwagą „Jedna partia nazywa sie PZPR :)”, 7A, 8A, 9A i 10A; konspekt rozdziałów III–IV, §8, „Wdrożone w 2.20”):** Polska radziecka po zwycięskim czynie. Siedem kart żądań Moskwy (kategoria 5, każda z kluczem `politics`, więc po grze na zwłokę wraca raz): „Republika Rad” (`polish_event_moscow_councils`), „Doradcy z Moskwy” (`polish_event_moscow_advisers`), „Wrogowie ludu” (`polish_event_moscow_enemies`), „Jedna partia” (`polish_event_moscow_one_party`, opcja „Łączymy się z KPP w PZPR”), „Ziemia do kołchozów” (`polish_event_moscow_kolkhozes`), „Sąd nad dawnym Centrum” (`polish_event_moscow_centre`) i „Ukraina i Białoruś” (`polish_event_moscow_east`); każda ma opcję ustępstwa, „Prosimy o czas do namysłu” (wyszarzona z powodem „Raz już prosiliśmy o czas w tej sprawie.”) i odmowę ze zdaniem „Moskwa zniesie tę odmowę i jeszcze jedną.”, „…, ale następna sprowadzi czystkę.” albo „Moskwa straciła cierpliwość: po tej odmowie przyjdzie czystka.”, wszystkie z „Koszt: 0 jednostek środków.”, oraz stronę wyniku. „Wielki strajk chłopski” (`polish_event_soviet_peasants`) po kołchozach: „Oddajemy ziemię chłopom” (liczy się jako odmowa), „Wojsko rozbija strajk” i „Czekamy, aż strajk wygaśnie”. „Wielka czystka” (`polish_event_soviet_purge`): „Wydajemy ludzi, których żąda Moskwa” i „Bronimy naszych ludzi” (wyszarzona po odmowie ponad granicę z powodem „Po naszych odmowach Moskwa nie zostawia nam wyboru.”), z opisem siły partii i skutkami zależnymi od niej; koniec gry prowadzi do strony „Koniec partii” (`polish_chapter_four.purge`). Talia „Parlament” jest w Polsce radzieckiej zamknięta z powodem „W Polsce radzieckiej Sejm tylko zatwierdza decyzje rządu, więc talia „Parlament” jest zamknięta.”, a karty prawicy, wyborów prezydenta i marszałka, rozdziału IV i Moskwy z 2.05 nie przychodzą.

**Z — 2.21 (uwagi użytkownika z 28 XII 2026 do konspektów kart Polski radzieckiej i odpowiedzi do planu 2.21: D1A, D2, D4A, D5A; konspekt rozdziałów III–IV, §8, „Wdrożone w 2.21”):** siedem kart żądań ma dwie opcje, bez „Prosimy o czas do namysłu”, a odmowa ma tylko „Koszt: 0 jednostek środków. Stosunki z KPP się pogarszają (−10).” albo, po połączeniu w PZPR, „… Niezadowolenie Lewicy PPS wzrasta (+5).”; wynik odmowy to „Nasza odmowa zostaje przyjęta chłodno.” albo „Nasza odmowa spotyka się z milczeniem.”. Opcje: „Pracujemy nad nową konstytucją na wzór sowiecki”, „Przyjmujemy gości z Moskwy”, „Przystajemy na aresztowania” / „Nie godzimy się na aresztowania”, „Łączymy się z KPP w Polską Zjednoczoną Partię Robotniczą”, a karta `polish_event_moscow_kolkhozes` nazywa się „Kolektywizacja wsi”, z opcjami „Ziemia zostaje uspołeczniona” / „Ziemia zostaje w rękach chłopów”. Podtytuły: „Komuniści naciskają na uchwalenie konstytucji na wzór sowiecki.”, „Związek Sowiecki oferuje nam doradców wojskowych.”, „Żądanie aresztowań w dawnych partiach.”, „Komuniści nalegają na zjednoczenie z PPS.”, „Co z ziemią po rewolucji?”, „Komuniści żądają sądu nad naszymi dawnymi towarzyszami.”, „Spór o województwa wschodnie.”, „Wieś broni się przed kolektywizacją.” i „NKWD sięga po naszych ludzi.”. „Wielka czystka” przychodzi od I 1938; „Wydajemy ludzi, których żąda Moskwa” zawsze kończy grę, „Bronimy naszych ludzi” nigdy nie jest wyszarzone, a strona końcowa `polish_chapter_four.purge` nazywa się „Koniec gry”; bilans ma wtedy przycisk „Koniec gry” (`polish_chapter_report.purge_end`, podtytuł „PPS po czystce.”). „Kolektywizacja wsi” i „Wrogowie ludu” przychodzą też w republice ludowej, w miesiącu zwycięstwa, a bez komunistów „Wrogowie ludu” zaczynają się od „Radykałowie w naszych szeregach żądają…”.

**Z — 2.22 (odpowiedzi użytkownika z 28 XII 2026 do planu 2.22: K1 zależnie od stosunków, od 1935 roku nawet przy złych, K2C, K3A, K4A, K6A, K7A, K8A, „znieś w rozdziale IV” i „Wszystkie siedem”; konspekt rozdziałów III–IV, §7, „Wdrożone w 2.22”):** rządy z komunistami wybranymi w uczciwych wyborach. Na podsumowaniu tworzenia rządu (`polish_cabinet_formation.summary`) w wariantach lewicy jest przełącznik „Poparcie komunistów z zewnątrz” („+64 posłów za rządem, bez ministrów z KPP. Nie podoba się to wojsku.”), a we froncie robotniczym „Komuniści bez ministrów, z poparciem rządu z zewnątrz”. Karta list (`polish_list_agreement`) ma opcję „Wspólna lista Frontu Ludowego: PPS i KPP” („Koszt: 0 jednostek środków. PPS i KPP idą do wyborów na jednej liście, a mandaty dzieli się według głosów.”), tylko gdy trwa nasz front z komunistami. Siedem wydarzeń (kategoria 5, najwyżej jedno w miesiącu), gdy w rozdziale IV rządzi PPS z KPP w rządzie albo z jej poparciem z zewnątrz: „Teki dla komunistów” (`polish_event_c4_kpp_posts`, tylko z ministrami KPP; „Praca i Opieka Społeczna”, „Przemysł i Handel”, „Sprawy Wewnętrzne”), „Bolszewicy w rządzie” (`polish_event_c4_kpp_alarm`; „Zakazujemy demonstracji”, „Odpowiadamy w „Robotniku”” za 1 jednostkę środków, „Nie odpowiadamy”), „Amnestia i legalizacja” (`polish_event_c4_kpp_amnesty`; „Pełna amnestia i legalizacja KPP”, „Amnestia bez skazanych za szpiegostwo i przemoc”, „Odmawiamy”), „Pakt ze Związkiem Sowieckim” (`polish_event_c4_kpp_pact`; „Podpisujemy pakt o wzajemnej pomocy”, „Zostajemy przy pakcie o nieagresji”), „Upaństwowienie przemysłu” (`polish_event_c4_kpp_industry`; „Upaństwawiamy wielki przemysł i banki” za 2 jednostki budżetu, „Rady zakładowe zamiast upaństwowienia”, „Odmawiamy”), „Ochotnicy do Hiszpanii” (`polish_event_c4_kpp_spain`, VIII 1936 – IX 1938; „Pomagamy Republice otwarcie” za 1 jednostkę budżetu, „Przymykamy oko na wyjazdy”, „Zakazujemy wyjazdów”) i „Procesy moskiewskie i nasi sojusznicy” (`polish_event_c4_kpp_purge`, VIII 1937 – VII 1938; „Zatrzymujemy ich w kraju”, „Nie wtrącamy się”). Opcje odmowy mówią na końcu „Po dwóch odmowach z rzędu komuniści odwołują swoich ministrów.” (albo „przestają popierać rząd”), a przy drugiej z rzędu „To byłaby nasza druga odmowa z rzędu, więc komuniści odwołają swoich ministrów.”. Komunikat miesiąca po odejściu: „Komuniści odwołują swoich ministrów po dwóch naszych odmowach z rzędu.” albo „…, bo nasze stosunki się załamały.” i „Rząd ma dość głosów także bez nich i rządzi dalej.” albo „Bez ich głosów więcej posłów jest przeciw rządowi niż za nim, więc rząd upada.”.

**Z — 2.23 (odpowiedzi użytkownika z 28 XII 2026 do planu etapu 11: E1A, E2A, E3, E4A, E5A, E6 bez „Jednej partii”, E7A; konspekt rozdziałów III–IV, §9, „Wdrożone w 2.23”):** to nie karta, tylko strony końca gry w `polish_chapter_four.scene.dry`. Po bilansie rozdziału IV strona „Epilog” (`@epilog`, `PolishSecurity.septemberView`) z nagłówkiem „Wrzesień 1939” i czterema akapitami bez liczb: atak Niemiec 1 września 1939 roku o świcie, ich szybki marsz mimo oporu polskiego wojska, los rządu (osobne zdanie dla sanacji, rządu wojskowego, narodowców po zamachu, prawicy, naszego rządu, rządu z naszymi ministrami, rządu popieranego przez nas z zewnątrz i każdego innego) i obrona Warszawy; w Polsce radzieckiej „Sierpień 1939” bez ataku. Potem strona „Koniec gry” (`@end`) z bilansem, „Osiągnięciami tej gry” (`@achievements`, powrót przez `@back`) i „Nową grą” (`@new_game`); te same dwa przyciski mają strony końca po czystce i po zwycięskiej rewolucji. Trzy nowe osiągnięcia w grupie „Wrzesień 1939”: „Do września”, „Rząd z wyborów” i „Premier z PPS we wrześniu”. Źródła: PL-EPILOGUE-1939.

**Z — 2.24 (odpowiedzi użytkownika z 28 XII 2026 do planu etapu 11: M1A, M2A, M3A, M4B; konspekt rozdziałów III–IV, §9, „Wdrożone w 2.24”):** poprawki tekstów po zwycięskiej rewolucji, bez zmiany skutków kart. `polish_event_sanacja_people` w Polsce radzieckiej nie mówi o liście sanacji w wyborach. `polish_event_onr_ban` nie ma tam opcji `@law`, bo Sejm nie uchwala ustaw; zostają rozporządzenie i brak zakazu. `sejm_election` mówi, kto po rewolucji ogłosił wybory, a po wyborach z jedną listą pokazuje stronę `@soviet` „Rząd zostaje”.

**Z — 2.25 (odpowiedzi użytkownika z 29 XII 2026: D1A, D2A, D3A, D4A, D5A i uwaga o zamachu narodowców; konspekt rozdziałów III–IV, §9, „Wdrożone w 2.25”):** nowa karta wydarzenia `polish_event_constituent` „Konstytuanta” (kategoria 5, `PolishSecurity.constituentChoose`), miesiąc po wyborach w republice ludowej. `@march` „Przywracamy konstytucję marcową”: koszt 0; PSL „Piast”, NPR i chadecja +3, demokracja +3, niezadowolenie Lewicy +3. `@labour` „Proponujemy Izbę Pracy w miejsce Senatu”: koszt 0; przy zwykłej większości Senat znika, zaufanie związków +5, niezadowolenie Lewicy i związkowców −3, przemysłowcy oburzeni; bez większości wraca konstytucja marcowa, niezadowolenie Lewicy i związkowców −1; w obu przypadkach endecja i chadecja −3, demokracja +3. Miesiąc później `polish_event_president_open`. Karta `polish_gov_right_protests` „Prawica na ulicach” od rozdziału III ostrzega przed zamachem, a spisek narodowców ma szansę miesięczną zamiast progu.

**Z — 2.26 (uwaga użytkownika z 29 XII 2026):** karta `polish_gov_right_protests` „Prawica na ulicach” ma jedną odpowiedź siłą zamiast dwóch (1.13 i 1.94). `@force` „Rozpędź zgromadzenia i skonfiskuj endecką prasę”: koszt 0; groźba spada o 35, przemoc +5, demokracja −3, endecja i chadecja −10, Kościół −6, niezadowolenie Centrum PPS +5. Opcja `@confiscate` znika, a `@wait` „Przeczekaj” wspomina o partnerach z prawicy tylko wtedy, gdy są w rządzie.

**Z — 2.27 (decyzje użytkownika z 29 XII 2026: P1–P9, zatwierdzenie kart etapu 1 oraz M1 A i M3 A, które zastąpiły S1 i S2; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 15; PL-CARDS-2.27):** polityka zagraniczna w rozdziale I. O polityce zagranicznej decyduje premier, a PPS nie bierze Spraw Zagranicznych; strona resortów w `polish_cabinet_formation` mówi: „Spraw Zagranicznych wziąć nie można: o polityce zagranicznej decyduje premier.” Gdy premier jest z PPS, wydarzenie przychodzi jako pełna karta. Gdy mamy ministrów u cudzego premiera, wydarzenia z 1923 i 1925 roku mówią, co on zamierza, i dają trzy opcje: `@leave` „Zostaw decyzję premierowi” (Koszt: 0 jednostek środków), `@persuade` „Przekonaj premiera…” (Koszt: 2 jednostki środków; szansa to nasze stosunki z jego partią, 10–90%, a 50% u premiera bezpartyjnego) i `@threat` „Zagroź wyjściem z rządu…” (Koszt: 0 jednostek środków; tylko gdy rząd nie ma bez nas większości i nie wycofaliśmy się wcześniej z groźby; premier ustępuje, stosunki z jego partią −3). Cztery wydarzenia kategorii 6, każde raz i bez decyzji miesiąca (`PolishForeign`):

- `polish_event_border_1923` „Mocarstwa uznają granicę wschodnią”, III–V 1923. Poza rządem strona informacyjna z jednym przyciskiem. Z naszym premierem: `@act` „Wykonaj ustawę o samorządzie” (Koszt: 0 jednostek budżetu; to reforma `minorities_kresy.self_government` z jej skutkami i sprzeciwem koalicjantów, zamknięta z endecją albo chadecją w rządzie) albo `@promise` „Poprzestań na obietnicy” (Koszt: 0 jednostek budżetu; mniejszości mniej ufają PPS, −3). U cudzego premiera: zostawiona mu decyzja kończy się obietnicą bez utraty zaufania mniejszości, a „Przekonaj premiera, żeby wykonał ustawę o samorządzie” albo „Zagroź wyjściem z rządu, jeśli premier nie wykona ustawy o samorządzie” daje wykonanie ustawy ze wszystkimi jej skutkami.
- `polish_event_stolpce` „Napad na Stołpce”, VIII 1924, tylko z ministrami PPS i bez wzmocnionej granicy. `@corps` „Powołaj Korpus Ochrony Pogranicza” (koszt reformy `minorities_kresy.border`, 2 jednostki budżetu; przemoc −3, zaufanie mniejszości −3) albo `@police` „Zostaw granicę policji” (Koszt: 0 jednostek budżetu; przemoc +3, endecja −5, groźba zamachu +3). W pozostałych grach rząd sam powołuje Korpus, o czym mówi wiersz „Zagranica:” na stronie miesiąca. Odkąd Korpus stoi, opcja „Wzmocnij ochronę granicy wschodniej” karty „Kresy i mniejszości” jest zamknięta.
- `polish_event_benes` „Minister z Pragi w Warszawie”, IV 1925, w każdym rządzie z PPS. Z naszym premierem: `@sign` „Podpisz umowy” (Koszt: 0 jednostek środków; produkcja +0,1 przez pół roku), `@alliance` „Podpisz umowy i zaproponuj sojusz wojskowy” (Koszt: 1 jednostka środków; 10% szans na współpracę sztabów, odmowa ułatwia późniejsze rozmowy) albo `@demand` „Zażądaj najpierw ustępstw dla Polaków na Zaolziu” (Koszt: 0 jednostek środków; poparcie PPS +0,3 punktu, rozmowy z Pragą zamknięte do IV 1927). U cudzego premiera: zostawiona mu decyzja to podpis umów, a „Przekonaj premiera, żeby zaproponował Pradze sojusz wojskowy” albo „Zagroź wyjściem z rządu, jeśli premier nie zaproponuje Pradze sojuszu wojskowego” daje propozycję sojuszu. Poza rządem rząd podpisuje umowy sam, z wierszem „Zagranica:”.
- `polish_event_locarno` „Locarno”, X–XII 1925. Gdy premier nie jest z PPS: `@support` „Poprzyj układy w Sejmie” (niezadowolenie Lewicy PPS −3, piłsudczyków w PPS +4, Piłsudski −4, premier z innej partii +3) albo `@reject` „Odrzuć układy w Sejmie” (Lewica +4, piłsudczycy −4, Piłsudski +4, premier −4, a gdy siedzimy w jego rządzie −8). Gdy premier jest z PPS: `@sign` „Podpisz układy” (Lewica −3, endecja −5, Piłsudski −4) albo `@refuse` „Odmów podpisu” (endecja +5, Piłsudski +5, poparcie PPS +0,5 punktu, na pół roku droższy kredyt). Wszystkie cztery opcje: Koszt: 0 jednostek środków.

Nowa karta naszego premiera `polish_gov_foreign` „Sprawy zagraniczne” (talia „Sprawy rządu”, gdy premier jest z PPS; etykieta „Premier” zamiast resortu; `PolishForeign.cardView`, `chooseOption`). Decyzja zużywa decyzję miesiąca i karta odpoczywa potem 12 miesięcy, także po „Nic nie robimy”. `@france` „Odnów rozmowy sztabów z Francją” (Koszt: 1 jednostka budżetu; endecja +2). `@prague` „Negocjuj z Pragą” (Koszt: 1 jednostka środków; od IV 1925 po jednym kroku na rozmowę: umowy pewne, współpraca sztabów 50%, sojusz obronny 10%; szanse rosną o 15 punktów po naszej wcześniejszej propozycji oraz o 15, 15 i 20 punktów od I 1933, III 1936 i III 1938). `@moscow` „Negocjuj z Moskwą pakt o nieagresji” (Koszt: 1 jednostka środków; od I 1926, dwie rozmowy; każda: endecja −4, KPP +3, w rozdziale I groźba zamachu +2, w rozdziałach II–III Piłsudski −3; po podpisaniu przemoc −2). `@trade` „Zawrzyj traktat handlowy” (Koszt: 1 jednostka środków; produkcja +0,1 przez pół roku, w czasie wojny celnej +0,2). `@nothing` „Nic nie robimy” (Koszt: 0 jednostek środków). Dwie skale, zaufanie Zachodu i gotowość wojska, oraz stopnie rozmów z Pragą, Moskwą i Berlinem są ukryte (`S.foreign`) i w tej wersji nic ich jeszcze nie czyta.

**Z — 2.28 (decyzje użytkownika z 29 XII 2026 do drugiej wersji kart etapu 2: M2 B, Z1 A, karta 1 bez objaśnienia sztabu; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 16; PL-CARDS-2.28):** polityka zagraniczna w rozdziale II, dwa wydarzenia z 1927 roku (kategoria 6, bez decyzji miesiąca). O zamachu na sowieckiego posła nie ma ani karty, ani wiadomości.

- `polish_event_prague_staffs` „Oficerowie z Pragi”, IV 1927, w każdym rządzie z PPS, gdy umowy z 1925 roku są podpisane, a sztaby jeszcze nie współpracują. Z naszym premierem: `@refuse` „Odmów współpracy” (Koszt: 0 jednostek budżetu; nic się nie zmienia), `@intelligence` „Zgódź się na współpracę wywiadów” (Koszt: 1 jednostka budżetu; Praga o stopień wyżej, gotowość wojska +2), `@plan` „Zgódź się także na wspólny plan obrony” (Koszt: 1 jednostka budżetu; Praga o stopień wyżej, gotowość wojska +4, zaufanie Zachodu +2, szansa na sojusz obronny z Pragą na karcie „Sprawy zagraniczne” wyższa o 15 punktów; Piłsudski −3, gdy żyje, gra liczy z nim stosunki i rząd nie jest jego). U cudzego premiera, także w rządzie sanacji: `@leave` „Zostaw decyzję premierowi” (Koszt: 0 jednostek środków; współpraca wywiadów), `@persuade` „Przekonaj premiera do wspólnego planu obrony” (Koszt: 2 jednostki środków; w rządzie sanacji szansa zależy od stosunków z Piłsudskim) i `@threat` „Zagroź wyjściem z rządu, jeśli premier odrzuci wspólny plan obrony” (Koszt: 0 jednostek środków; u premiera z partii reguły z 2.27; rząd sanacji ustępuje na pewno, gdy potrzebuje naszych głosów, a inaczej z szansą 10–50% według siły naszych związków i Milicji; po nieudanej groźbie zostajemy w rządzie, a następne groźby wobec niego są zamknięte). Poza rządem rząd sam zgadza się na współpracę wywiadów, a strona miesiąca z maja 1927 ma wiersz „Zagranica: Wywiady wojsk Polski i Czechosłowacji będą sobie przekazywać, co wiedzą o armii niemieckiej.”
- `polish_event_lithuania` „Spór z Litwą”, XII 1927, tylko gdy premier jest z PPS. `@offer` „Zaproponuj Litwie otwarcie granicy” (Koszt: 1 jednostka środków; Litwa zgadza się raz na cztery razy, wtedy granica zostaje otwarta i przez pół roku produkcja jest wyższa o 0,1) albo `@nothing` „Nic nie proponuj” (Koszt: 0 jednostek środków). W pozostałych grach strona miesiąca ze stycznia 1928 ma wiersz „Zagranica: Liga Narodów ogłosiła, że wojny między Polską a Litwą nie ma. Granica pozostaje zamknięta.”

**Z — 2.29 (decyzje użytkownika z 29 XII 2026 do planu kart etapu 3: N1 A, N2 A, N3 A, N4 A, nowy tytuł karty Pragi; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 18; PL-CARDS-2.29):** polityka zagraniczna w rozdziale III, pięć wydarzeń z lat 1932–1934 (kategoria 6, bez decyzji miesiąca, każde raz). Z naszym premierem przychodzą jako pełne karty. U cudzego premiera, także w rządzie sanacji, karta mówi, co premier zamierza, i ma trzy odpowiedzi: `@leave` „Zostaw decyzję premierowi” (Koszt: 0 jednostek środków), `@persuade` „Przekonaj premiera…” (Koszt: 2 jednostki środków; szansa równa stosunkom z jego partią albo z sanacją, 10–90%) i `@threat` „Zagroź wyjściem z rządu…” (Koszt: 0 jednostek środków; reguły z 2.27 i 2.28). W wojnie domowej i po zwycięskim czynie rewolucyjnym żadne z nich nie przychodzi i nic się nie zmienia.

- `polish_event_moscow_pact` „Pakt o nieagresji z Moskwą”, VIII 1932, jeśli paktu nie podpisaliśmy wcześniej na karcie „Sprawy zagraniczne”. Z naszym premierem: `@sign` „Podpisz pakt” (Koszt: 0 jednostek środków; Moskwa o stopień wyżej, zaufanie Zachodu −2, przemoc −2, komuniści +3, bez kar u endecji i Piłsudskiego) albo `@wait` „Zaczekaj na Rumunię” (Koszt: 0 jednostek środków; zaufanie Zachodu +2, do paktu można wrócić na karcie „Sprawy zagraniczne”). W każdej innej grze strona informuje, że pakt podpisano, i ma jeden przycisk `@seen` „Dalej” (Moskwa o stopień wyżej, zaufanie Zachodu −2).
- `polish_event_prague_friendship` „Pakt przyjaźni z Czechosłowacją”, II 1933, w każdym rządzie z PPS, dopóki nie ma sojuszu z Pragą. Z naszym premierem: `@sign` „Podpisz pakt przyjaźni” (Koszt: 0 jednostek środków; zaufanie Zachodu +2, szansa na sojusz obronny z Pragą na karcie „Sprawy zagraniczne” wyższa o 15 punktów; endecja −3 i Piłsudski −3, gdy żyje, gra liczy z nim stosunki i rząd nie jest jego) albo `@evade` „Odpowiedz wymijająco” (Koszt: 0 jednostek środków; nic się nie zmienia). Cudzy premier chce odpowiedzieć wymijająco; przekonany albo zmuszony groźbą podpisuje pakt, bez kar u endecji i Piłsudskiego. Poza rządem karty nie ma, a strona miesiąca z marca 1933 ma wiersz „Zagranica: Czechosłowacja zaproponowała Polsce pakt przyjaźni. Rząd odpowiedział wymijająco.”
- `polish_event_berlin_declaration` „Umowa z Hitlerem”, II 1934, w każdej grze. Z naszym premierem: `@sign` „Podpisz deklarację” (Koszt: 0 jednostek środków; zaufanie Zachodu −5, przez 12 miesięcy produkcja wyższa o 0,1, Międzynarodówka −5, niezadowolenie Lewicy PPS +4) albo `@refuse` „Odrzuć propozycję” (Koszt: 0 jednostek środków; zaufanie Zachodu +5). Cudzy premier chce podpisać: po `@leave` rząd podpisuje (zaufanie Zachodu −5, ta sama produkcja, Praga spada na pierwszy stopień), a niezadowolenie Lewicy PPS wzrasta o 3; przekonany albo zmuszony groźbą odrzuca propozycję (zaufanie Zachodu +5). Poza rządem rząd podpisuje, a PPS odpowiada w Sejmie: `@criticise` „Skrytykuj umowę w Sejmie” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS −3, Międzynarodówka +3, stosunki z rządzącym obozem −3) albo `@silent` „Nie zabieraj głosu” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS +3). Gdy PPS nie ma jak zabrać głosu w Sejmie (rząd narzucony zamachem, Sejm rozwiązany przed wyborami, brak naszych posłów), strona tylko informuje i ma przycisk `@seen` „Dalej”.
- `polish_event_minorities_treaty` „Liga Narodów i mniejszości”, IX 1934, w każdym rządzie z PPS. Z naszym premierem: `@keep` „Zostaw traktat w mocy” (Koszt: 0 jednostek środków; nic się nie zmienia) albo `@refuse` „Odmów Lidze kontroli” (Koszt: 0 jednostek środków; zaufanie Zachodu −3, wzburzenie prawicy −2, kluby mniejszości −4, zaufanie mniejszości do PPS −3). Cudzy premier chce odmówić: po `@leave` rząd odmawia (zaufanie Zachodu −3), a kluby mniejszości mają to za złe także nam (−2); przekonany albo zmuszony groźbą zostawia traktat w mocy. Poza rządem karty nie ma, a strona miesiąca z października 1934 ma wiersz o oświadczeniu w Genewie i protestach Anglii, Francji i Włoch.
- `polish_event_eastern_pact` „Pakt wschodni”, X 1934, w każdym rządzie z PPS. Z naszym premierem: `@join` „Przystąp do paktu” (Koszt: 0 jednostek środków; zaufanie Zachodu +5, komuniści +3, endecja −5, Piłsudski −4 na tych samych warunkach co wyżej, wzburzenie prawicy +2) albo `@refuse` „Odmów” (Koszt: 0 jednostek środków; zaufanie Zachodu −5). Cudzy premier chce odmówić; przekonany albo zmuszony groźbą przystępuje do paktu (zaufanie Zachodu +5, wzburzenie prawicy +2). Poza rządem karty nie ma, a strona miesiąca z listopada 1934 ma wiersz „Zagranica: Polska odmówiła udziału w pakcie wschodnim, który proponowały Francja i Związek Sowiecki.”

Rząd bez ministrów PPS idzie drogą historyczną: podpisuje pakt z Moskwą i deklarację z Niemcami, Pradze odpowiada wymijająco, odmawia Lidze kontroli i odmawia udziału w pakcie wschodnim.

**Z — 2.30 (decyzje użytkownika z 30 XII 2026 do planu kart etapu 4: R1 A, K1 A, K2 A, P1 A, 3 A i poprawki zdań; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 19; PL-CARDS-2.30):** polityka zagraniczna w rozdziale IV, osiem wydarzeń z lat 1936–1939 i cztery strony z wiadomościami ze świata (kategoria 6, bez decyzji miesiąca, każde raz). Z naszym premierem przychodzą jako pełne karty. U cudzego premiera, także w rządzie sanacji, opcje mówią o rządzie, a karty „Na Kowno!” i „Zaolzie” mają cztery odpowiedzi: `@leave` „Zostaw decyzję rządowi” (Koszt: 0 jednostek środków), `@persuade` „Przekonaj rząd, żeby…” ku łagodniejszemu wyjściu (Koszt: 2 jednostki środków; szansa jak w 2.27–2.29), `@urge` „Przekonaj rząd, żeby…” ku temu, co rząd i tak zamierza (Koszt: 0 jednostek środków; na pewno) i `@threat` „Zagroź wyjściem z rządu…” (reguły z 2.27–2.29). W wojnie domowej, pod rządem zwycięskiej rewolucji i w czasie tworzenia rządu karty nie przychodzą.

- `polish_event_hitler_chancellor` „Hitler kanclerzem Niemiec” (II 1933, rozdział III), `polish_event_rhineland` „Niemcy wracają nad Ren” (III 1936), `polish_event_anschluss` „Austria przyłączona do Niemiec” (III 1938) i `polish_event_sudetes` „Hitler zajmuje Sudety” (X 1938): strony dla każdego gracza w każdej sytuacji, także w wojnie domowej, z jednym przyciskiem `@seen` „Dalej”; niczego nie zmieniają. W miesiącu z kartą strona pokazuje się przed nią. Gdy inne wydarzenie zabierze cały miesiąc, strona przychodzi miesiąc później.
- `polish_event_french_loan` „Pożyczka z Francji”, IX 1936, tylko gdy premier jest z PPS. `@factories` „Weź gotówkę na fabryki w kraju” (Koszt: 0 jednostek budżetu; zaufanie Zachodu +5, jedna jednostka robót publicznych do końca rozdziału, gotowość wojska +5 od września 1938) albo `@arms` „Zamów broń we Francji” (Koszt: 0 jednostek budżetu; zaufanie Zachodu +8, gotowość +3 od razu i +5 w styczniu 1939, o ile Polska nie postawiła wcześniej Pradze ultimatum). Każda pożyczka naszego premiera zbliża wojsko do PPS o 3 punkty. W pozostałych grach rząd bierze pożyczkę sam (zaufanie Zachodu +5, gotowość +4), a strona miesiąca z października 1936 ma wiersz „Zagranica: Francja pożycza Polsce dwa miliardy franków na zbrojenia.”
- `polish_event_spain_aid` „Pomoc dla Hiszpanii”, X 1936, karta partii, gdy premier nie jest z PPS. `@collect` „Rozpisz zbiórkę w związkach zawodowych” (Koszt: 1 jednostka środków; niezadowolenie Lewicy PPS −3, Międzynarodówka +3, Kościół −3 i chadecja −2) albo `@aside` „Nie mieszaj partii do tej wojny” (Koszt: 0 jednostek środków; niezadowolenie Centrum PPS −2, niezadowolenie Lewicy PPS +4, 3% robotników głosujących na PPS przechodzi do komunistów).
- `polish_event_spain_arms` „Broń dla Hiszpanii”, X 1936, karta rządu, gdy premier jest z PPS, a komuniści nie są w rządzie ani go nie popierają (wtedy zostaje karta „Ochotnicy do Hiszpanii” z 2.22). `@quiet` „Sprzedaj Republice po cichu stary sprzęt” (Koszt: 0 jednostek budżetu; budżet +1, gotowość +2; raz na trzy razy sprawa wychodzi na jaw wiosną 1937: zaufanie Zachodu −3, wzburzenie prawicy +3 i wiersz „Zagranica:”), `@open` „Wypowiedz umowę i sprzedaj Republice samoloty” (Koszt: 1 jednostka budżetu; niezadowolenie Lewicy PPS −4, Międzynarodówka +8, Kościół −5 i chadecja −3, wzburzenie prawicy +3, zaufanie Zachodu −5) albo `@keep` „Dotrzymaj umowy” (Koszt: 0 jednostek budżetu; niezadowolenie Lewicy PPS +4, Międzynarodówka −5). Rząd bez naszego premiera sprzedaje po cichu obu stronom (gotowość +2), bez wiersza.
- `polish_event_kowno` „„Na Kowno!””, III 1938, w każdym rządzie z PPS, o ile w 1927 roku nie otworzyliśmy granicy z Litwą. Z naszym premierem: `@ultimatum` „Postaw Litwie ultimatum” (Koszt: 0 jednostek środków; zaufanie Zachodu −5, wzburzenie prawicy −3, niezadowolenie Lewicy PPS +4; Litwa ustępuje od razu) albo `@talks` „Przyjmij komisję i zaproponuj rozmowy” (Koszt: 1 jednostka środków; zaufanie Zachodu +3, niezadowolenie Lewicy PPS −2, wzburzenie prawicy +3; odpowiedź w czerwcu 1938: raz na dwa razy Litwa się zgadza, wzburzenie prawicy −2, albo zrywa rozmowy, +2). U cudzego premiera: `@leave` (rząd stawia ultimatum, niezadowolenie Lewicy PPS +3), `@persuade` „Przekonaj rząd, żeby przyjął komisję”, `@urge` „Przekonaj rząd, żeby postawił ultimatum” (stosunki z partią premiera albo z sanacją +3, niezadowolenie Lewicy PPS +5) i `@threat`. Poza rządem karty nie ma, a strona miesiąca z kwietnia 1938 ma wiersz o ultimatum.
- `polish_event_zaolzie` „Zaolzie”, X 1938, w każdej grze. Z naszym premierem: `@ultimatum` „Postaw ultimatum i zajmij Zaolzie” (Koszt: 0 jednostek środków; zaufanie Zachodu −10, poparcie PPS +0,5, wzburzenie prawicy −4, niezadowolenie Lewicy PPS +4; po zamówieniu broni we Francji dalsze dostawy ustają) albo `@talks` „Rozmawiaj z Pragą o nowej granicy” (Koszt: 1 jednostka środków; zaufanie Zachodu +3, wzburzenie prawicy +3; odpowiedź w styczniu 1939 z szansą 40% i po 15 punktów za każdy szczebel drabinki Pragi i za pakt przyjaźni: Praga oddaje gminy z polską większością, poparcie PPS +0,5 i wzburzenie prawicy −3, albo rozmowy kończą się niczym, wzburzenie prawicy +2, i w marcu 1939 Zaolzie zajmują Niemcy). U cudzego premiera: `@leave` (rząd zajmuje Zaolzie, niezadowolenie Lewicy PPS +3), `@urge` „Przekonaj rząd, żeby zajął Zaolzie” (poparcie PPS +0,3, stosunki z partią premiera albo z sanacją +3, niezadowolenie Lewicy PPS +5, Międzynarodówka −3), `@persuade` „Przekonaj rząd, żeby zamiast ultimatum rozmawiał z Pragą” i `@threat`. Poza rządem karta przychodzi po tym, jak rząd zajął Zaolzie: `@march` „Poprowadź związki w pochodach na cześć wojska” (Koszt: 0 jednostek środków; poparcie PPS +0,3, stosunki z rządzącymi +5, niezadowolenie Lewicy PPS +4, Międzynarodówka −3) albo `@condemn` „Potęp udział w rozbiorze Czechosłowacji” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS −4, Międzynarodówka +5, poparcie PPS −0,5, stosunki z rządzącymi −6, a w maju 1939 wiarygodność +3). Cenzura zdejmuje uchwałę tylko pod rządem sanacji albo prawicy rządzącej autorytarnie.
- `polish_event_hitler_demands` „Żądania Hitlera”, I 1939, w każdym rządzie z PPS. Z naszym premierem: `@tell` „Powiadom Francję i Anglię” (Koszt: 0 jednostek środków; zaufanie Zachodu +5, przez pół roku produkcja niższa o 0,1) albo `@secret` „Zachowaj żądania w tajemnicy” (Koszt: 0 jednostek środków; w maju 1939 zaufanie Zachodu −5 i wzburzenie prawicy +3). U cudzego premiera: `@keep` „Dochowaj tajemnicy”, `@persuade` „Przekonaj rząd, żeby powiadomił Francję i Anglię” albo `@reveal` „Ujawnij żądania w „Robotniku”” (Koszt: 0 jednostek środków; zaufanie Zachodu +5, ta sama produkcja, wiarygodność +5, stosunki z partią premiera albo z sanacją −10, a premier usuwa naszych ministrów, chyba że bez PPS nie może rządzić). Poza rządem karty nie ma: rząd trzyma żądania w tajemnicy (w maju 1939 zaufanie Zachodu −5).
- Wiosna 1939 nie ma karty: strona miesiąca z kwietnia 1939 mówi, że Niemcy zajęli Pragę (a z nią Zaolzie, gdy nasze rozmowy skończyły się niczym), że Anglia i Francja obiecały Polsce pomoc (zaufanie Zachodu +20) i że rząd rozpisał Pożyczkę Obrony Przeciwlotniczej (gotowość +5).
- `polish_event_hitler_breaks` „Hitler zrywa umowę”, V 1939, strona dla każdego gracza z przyciskiem `@seen` „Dalej”. Pod spodem zdania o tym, co wraca: ukryte żądania, krytyka umowy z 1934 roku w Sejmie (wiarygodność +3), podpis naszego premiera pod tą umową (wiarygodność −3) i potępienie zajęcia Zaolzia (wiarygodność +3). Gdy umowy z 1934 roku nie podpisano, strona ma tytuł „Hitler żąda Gdańska”.
- `polish_event_last_days` „Ostatnie dni pokoju”, VIII 1939. Z naszym premierem: `@mobilise` „Ogłoś mobilizację od razu” (Koszt: 0 jednostek budżetu; gotowość +4, zaufanie Zachodu −4) albo `@wait` „Zaczekaj, jak proszą sojusznicy” (Koszt: 0 jednostek budżetu; nic się nie zmienia). W każdej innej grze strona z przyciskiem `@seen` „Dalej”; gdy PPS nie ma ministrów, dochodzi zdanie o naczelnym wodzu, który nie odpowiada na propozycję współpracy.

Epilog „Wrzesień 1939” zależy od obu ukrytych skal: przy gotowości od 40 akapit o obronie mówi o twardym oporze i dwóch tygodniach, a nowy akapit przed akapitem o Warszawie mówi o Francji i Anglii według zaufania Zachodu (poniżej 30, od 30, od 60) i o Armii Czerwonej. Epilog Polski radzieckiej się nie zmienia. Karta „Sprawy zagraniczne” po ultimatum w sprawie Zaolzia i od marca 1939 nie daje rozmów z Pragą.

Rząd bez ministrów PPS idzie drogą historyczną: bierze pożyczkę, sprzedaje broń do Hiszpanii, stawia Litwie ultimatum, zajmuje Zaolzie, ukrywa żądania Hitlera i odkłada mobilizację o dzień; zaufanie Zachodu kończy na 35, a gotowość wojska na 36.

**Z — 2.31 (decyzje użytkownika z 30 XII 2026 do planu kart etapu 6: U1 A, U2 A, U3 B, U4 A i cztery rundy poprawek; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 20; PL-CARDS-2.31):** ustępstwa wobec Hitlera, przebieg alternatywny w trzech krokach (kategoria 6, bez decyzji miesiąca, każde wydarzenie raz). Ustąpić może nasz premier albo rząd, którego premier nie jest z PPS ani z sanacji; szansa takiego rządu wychodzi od 20% i mieści się między 3% a 50%: obniżają ją silne związki i Milicja, dobre stosunki PPS z partią premiera, niepokój na ulicach i zaufanie Zachodu. Sanacja nie ustępuje nigdy. Gdy rząd, który ustąpił, upadnie, jego następcy odrzucają dalsze żądania; decyzję zachowuje tylko nasz premier. Dopóki taki rząd rządzi, nie ma gwarancji Anglii, Pożyczki Obrony Przeciwlotniczej, strony „Hitler zrywa umowę”, karty „Ostatnie dni pokoju” ani karty „Rząd Obrony Narodowej”.

- `polish_event_hitler_demands` „Żądania Hitlera”, I 1939. Nasz premier: `@tell` „Odmów i powiadom Francję i Anglię” i `@secret` „Odmów i zachowaj żądania w tajemnicy” (skutki jak w 2.30) oraz nowe `@accept` „Przyjmij żądania” (Koszt: 0 jednostek środków; Gdańsk i droga przez Pomorze przechodzą do Niemiec, zaufanie Zachodu wyraźnie spada, PPS traci 2 punkty wyborców, niezadowolenie każdej frakcji +6, wiarygodność −5, wzburzenie prawicy +6, stosunki wojska z PPS −25, produkcja przez pół roku trochę wyższa, stosunki z każdym koalicjantem −5; każdy koalicjant może opuścić rząd; z komunistami w rządzie albo za nim opcja jest szara). Nasi ministrowie w rządzie, który zamierza przyjąć żądania: `@demand` „Zażądaj odmowy pod groźbą wyjścia z rządu” (rząd bez większości bez nas ustępuje z szansą od równej do prawie pewnej; gdy nie ustąpi, podpisuje umowę, wychodzimy i rząd upada) albo, gdy rząd ma większość także bez nas, `@leave` „Wyjdź z rządu”, oraz `@stay` „Pozostań w rządzie” (PPS traci 1 punkt wyborców, niezadowolenie każdej frakcji +6, wiarygodność −5, stosunki wojska −25). U premiera, który odmawia, karta zostaje taka jak w 2.30.
- `polish_event_gdansk_ceded` „Rząd oddaje Gdańsk”, II 1939, dla PPS bez ministrów po ustępstwie rządu. `@strike` „Ogłoś strajk powszechny w obronie Gdańska” (Koszt: 2 jednostki środków; szansa karty „Sfałszowany wybór prezydenta” i 15 punktów więcej; udany: rząd podaje się do dymisji, jego następcy odmawiają, związki bardziej nam ufają, osiągnięcie „Ani kroku dalej”; gdy w tym rządzie zasiadają ludowcy, opcja mówi o poparciu opozycji, nie ludowców; rozbity: związki tracą zasięg i zaufanie, a miesiąc później może przyjść karta „Robotnicy chcą chwycić za broń”, do której wystarczą silna Milicja i silne związki). `@protest` „Protestuj na wiecach i w prasie” (Koszt: 0 jednostek środków; wiarygodność +3, stosunki z partią premiera −5). `@accept` „Przyjmij do wiadomości: pokój za wszelką cenę” (Koszt: 0 jednostek środków; stosunki z partią premiera +5, niezadowolenie każdej frakcji +4, wiarygodność −3). `@withdraw` „Wycofaj poparcie dla rządu” tylko wtedy, gdy popieramy ten rząd z zewnątrz.
- `polish_event_pomerania_demand` „Hitler żąda Pomorza”, VI 1939, po oddaniu Gdańska. Nasz premier, także następca rządu, który oddał Gdańsk: `@refuse` „Odmów” (Koszt: 0 jednostek środków; koniec ustępstw, słabsza gwarancja Anglii i Francji, niezadowolenie każdej frakcji −3, wzburzenie prawicy −3, stosunki wojska +15, osiągnięcie „Ani kroku dalej”) albo `@cede` „Oddaj Pomorze” (Koszt: 0 jednostek środków; zaufanie Zachodu wyraźnie spada, produkcja niższa do końca gry, PPS traci 3 punkty wyborców, niezadowolenie każdej frakcji +8, wzburzenie prawicy +6, stosunki wojska −25, w lipcu na pewno karta „Wojskowi szykują zamach”; koalicjanci najpewniej opuszczą rząd). Nasi ministrowie w cudzym rządzie, który zamierza oddać Pomorze: `@demand` albo `@leave` oraz `@stay`, jak w styczniu. Cudzy rząd bez naszych ministrów w połowie gier odmawia sam.
- `polish_event_pomerania_ceded` „Rząd oddaje Pomorze”, VII 1939, dla PPS bez ministrów: te same odpowiedzi co na karcie „Rząd oddaje Gdańsk”, ze strajkiem „w obronie Pomorza” i szansą o dalsze 10 punktów wyższą.
- Epilog „Wrzesień 1939”: gdy pod koniec sierpnia 1939 wciąż rządzi rząd, który oddał Pomorze, zamiast wojny przychodzi rząd uzgodniony z Berlinem, a PPS wraca do konspiracji. Zwykły epilog po zatrzymanych ustępstwach dostaje jedno zdanie o Gdańsku albo o Pomorzu. W czasie wojny domowej zostaje zwykły epilog wojny. W epilogu ustępstw gra nie przyznaje osiągnięć z września 1939.
- Osiągnięcie „Ani kroku dalej” („Po oddaniu Gdańska zatrzymujemy dalsze ustępstwa wobec Hitlera.”): nasz premier odmawia oddania Pomorza albo nasz strajk w obronie Gdańska lub Pomorza się utrzymuje.

**Z — 2.32 (decyzje użytkownika z 30 XII 2026 do planu kart sojuszu z Hitlerem: H1 A, H2 A, H3 A, H4 A i jego uwagi do pierwszej wersji; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 21; PL-CARDS-2.32, PL-ANTICOMINTERN-1936-38):** sojusz z Hitlerem prawicy rządzącej autorytarnie, przebieg alternatywny (wydarzenia zagraniczne kategorii 6, bez decyzji miesiąca, każde raz), i karta „Ustawy przeciw Żydom” rozdziału IV. W styczniu 1939 rząd prawicy, która rządzi autorytarnie, także rząd narodowców po zamachu narodowców, może zawrzeć sojusz: szansa wychodzi od 50% i mieści się między 15% a 80%; podnoszą ją „młodzi” u steru stronnictwa albo rząd po zamachu i małe zaufanie Zachodu, a obniżają silne związki, gotowość wojska i niepokój na ulicach. Polska przystępuje do paktu antykominternowskiego, Gdańsk i droga przez Pomorze przechodzą do Niemiec, zaufanie Zachodu wyraźnie spada, a demokracja słabnie. Dopóki ten rząd rządzi, nie ma gwarancji Anglii, Pożyczki Obrony Przeciwlotniczej, strony „Hitler zrywa umowę”, karty „Ostatnie dni pokoju” ani karty „Rząd Obrony Narodowej”; nie ma też kart ustępstw z 2.31 ani żądania Pomorza. Gdy rząd upadnie, pakt zostaje wypowiedziany, a Anglia i Francja dają słabszą gwarancję.

- `polish_event_pact` „Pakt z Hitlerem”, II 1939, dla PPS poza rządem. `@all` „Podpisz odezwę całej opozycji, także z narodowcami, którzy wystąpili ze stronnictwa” (Koszt: 1 jednostka środków; wiarygodność +3, niezadowolenie Lewicy PPS +4, stosunki z rządzącymi −5, strajk przeciw paktowi i przewrót wojskowych mają potem większe szanse). `@partners` „Podpisz odezwę tylko z ludowcami i ze Stronnictwem Pracy” (Koszt: 1 jednostka środków; wiarygodność +2, stosunki z tymi stronnictwami +5, z rządzącymi −5; stronnictwa karta nazywa według stanu gry, a bez żadnego z nich poza rządem opcji nie ma). `@club` „Poprzestań na oświadczeniu klubu poselskiego” (Koszt: 0 jednostek środków; niezadowolenie każdej frakcji +4, wiarygodność −3).
- `polish_event_pact_strike` „Gdańsk w rękach Niemiec”, III 1939, miesiąc po poprzedniej karcie. `@strike` „Ogłoś strajk powszechny przeciw paktowi z Hitlerem” (Koszt: 2 jednostki środków; szansa karty „Sfałszowany wybór prezydenta” i 5 punktów więcej, po odezwie całej opozycji 15 punktów więcej, o czym opcja wtedy mówi; strajk polityczny, więc łamie porozumienie z Lewiatanem; udany: rząd podaje się do dymisji, pakt zostaje wypowiedziany, związki bardziej nam ufają, osiągnięcie „Ani kroku dalej”; rozbity: związki tracą zasięg i zaufanie, a miesiąc później może przyjść karta „Robotnicy chcą chwycić za broń”, do której wystarczą silna Milicja i silne związki). `@refuse` „Odmów ogłoszenia strajku” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS i związkowców +4).
- `polish_event_c4_jewish_laws` „Ustawy przeciw Żydom” (kategoria 5), raz w grze, gdy premierem jest narodowiec: bez sojuszu w V 1938, a jeśli endecja wtedy nie kierowała rządem, w IV 1939, z szansą 50%; z sojuszem w IV 1939 na pewno, a gdy ustawy obowiązują od 1938 roku, zamiast karty jest wiadomość miesiąca o ich zaostrzeniu na wzór niemiecki. Same ustawy osłabiają demokrację. `@refuse` „Związki klasowe odmawiają wykluczenia żydowskich robotników” (Koszt: 1 jednostka środków; Bund +10, posłowie żydowscy +3, niezadowolenie Lewicy PPS −3, wiarygodność +3, zasięg związków −3, wzburzenie prawicy +3). `@comply` „Złóż protest i wykonaj ustawę” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS +5, Bund −10, posłowie żydowscy −5, zasięg związków −2, część żydowskich robotników przestaje głosować na PPS).
- `polish_event_pact_officers` „Wojskowi przeciw paktowi”, VI 1939. `@promise` „Obiecaj strajk kolejarzy w dniu przewrotu” (Koszt: 2 jednostki środków; przewrót ma wyraźnie większe szanse; po udanym stosunki wojska z PPS +15, po nieudanym związki tracą zasięg i zaufanie). `@refuse` „Odmów: PPS nie pomoże zastąpić jednej dyktatury drugą” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS −3; po udanym przewrocie stosunki wojska z PPS −10).
- `polish_event_pact_coup` „Przewrót wojskowych”, miesiąc później: strona z wynikiem i jedną odpowiedzią „Dalej.” Szansa przewrotu bez nas 30%, z naszym strajkiem o 10–25 punktów więcej, zależnie od siły związku kolejarzy, po odezwie całej opozycji o dalsze 10. Udany przewrót daje „Rząd wojskowy”, który wypowiada pakt.
- Epilog „Wrzesień 1939” sojuszu: gdy pod koniec sierpnia 1939 wciąż rządzi rząd, który zawarł pakt, wojna jeszcze nie wybucha, przez Polskę jadą niemieckie transporty, a PPS wraca do konspiracji. Po wypowiedzianym pakcie zostaje zwykły epilog ze zdaniem o Gdańsku.

**Z — 2.33 (decyzje użytkownika z 30 XII 2026 do planu kart etapu 7: C1 B z warunkiem, C2 A, C3 A, C4 B, C5 A, C6 A, C7 A, jego zasada, że Praga sama proponuje sojusz, i jego uwagi do tekstów; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 22; PL-CARDS-2.33, PL-PRAGUE-1933-38):** sojusz z Czechosłowacją i wojna jesienią 1938 roku, przebieg alternatywny (wydarzenia zagraniczne kategorii 6, bez decyzji miesiąca, każde raz, tylko w rozdziale IV).

- `polish_event_olza` „Polacy za Olzą”, miesiąc po tym, jak sztaby zaczęły współpracować (VII 1935 – VII 1938), dla naszego premiera. `@sign` „Podpisz umowę o prawach Polaków za Olzą” (Koszt: 0 jednostek budżetu; wzburzenie prawicy +3; Praga chętniej zgodzi się na sojusz i na rozmowy o granicy). `@reject` „Odrzuć umowę i zażądaj rozmów o granicy” (Koszt: 0 jednostek budżetu; wzburzenie prawicy −2). Rząd ludowców, w którym nie ma nikogo na prawo od chadecji, pół roku po objęciu władzy sam odnawia współpracę sztabów i sam podpisuje umowę (wiadomość miesiąca).
- Karta „Sprawy zagraniczne”, opcja „Negocjuj z Pragą” w rozdziale IV: po umowie o Polakach za Olzą Praga zgadza się na sojusz chętniej; sojusz podnosi wzburzenie prawicy (+4) i pogarsza stosunki z sanacją (−4), o czym opcja mówi zawczasu; od IX 1938 i po odrzuconej propozycji Pragi rozmowy o sojuszu są zamknięte.
- `polish_event_prague_alliance` „Sojusz z Czechosłowacją”, IV 1938: Praga sama proponuje sojusz, gdy umowa o Polakach za Olzą jest podpisana, a sztaby współpracują co najmniej od roku. Nasz premier: `@accept` „Przyjmij propozycję i zawrzyj sojusz” (Koszt: 0 jednostek budżetu; zaufanie Zachodu i gotowość wojska rosną, wzburzenie prawicy +4, stosunki z sanacją −4) albo `@refuse` „Odrzuć propozycję i poprzestań na współpracy sztabów” (Koszt: 0 jednostek budżetu; niezadowolenie Lewicy PPS +3, Praga nie ponawia propozycji). Nasi ministrowie w rządzie ludowców bez prawicy: karta mówi, co rząd zamierza, a odpowiedzi to `@leave` „Zostaw decyzję rządowi”, `@persuade` (Koszt: 2 jednostki środków) i `@threat`; przekonywanie i groźba za sojuszem mówią, że po sojuszu wzburzenie prawicy wzrasta (+4). PPS bez ministrów pod takim rządem dostaje wiadomość miesiąca. Karta bez odpowiedzi przepada w maju i Praga nie ponawia propozycji.
- `polish_event_prague_call` „Praga wzywa sojusznika”, IX 1938, gdy sojusz istnieje. Nasz premier: `@mobilise` „Ogłoś mobilizację i stań przy Czechosłowacji” (Koszt: 0 jednostek budżetu; wojna z Niemcami jeszcze tej jesieni i koniec gry) albo `@refuse` „Odmów pomocy i nakłoń Pragę do ustępstw” (Koszt: 0 jednostek budżetu; wiarygodność −5, niezadowolenie Lewicy PPS +6, Zachód i Międzynarodówka ufają nam mniej, wojsko odnosi się do naszego rządu lepiej). Nasi ministrowie u innego premiera: `@leave`, `@persuade`, `@threat` wobec zamiaru rządu; kto powstrzyma mobilizację przekonywaniem albo groźbą, traci wiarygodność (−3) i ma większe niezadowolenie Lewicy PPS (+6). PPS bez ministrów pod rządem ludowców bez prawicy: `@support` „Ogłoś, że PPS poprze mobilizację” (Koszt: 0 jednostek środków; wiarygodność +3, rząd chętniej dotrzyma sojuszu) albo `@wait` „Zażądaj, żeby Polska nie przystępowała do wojny bez Francji” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS +4, Międzynarodówka ufa nam mniej, rząd chętniej odmówi). Każdy inny rząd bez naszych ministrów odmawia sam (wiadomość miesiąca). Karta naszego premiera i ministrów bez odpowiedzi kończy się odmową rządu, a karta klubów bez odpowiedzi decyzją rządu bez naszego głosu.
- Epilog „Październik 1938”: po mobilizacji gra kończy się z rozliczeniem września 1938. Zwykle Francja i Anglia zostają z boku, Polska i Czechosłowacja przegrywają po kilku tygodniach, a Berlin dyktuje rozejm; rzadziej, zależnie od zaufania Zachodu, Francja wypowiada Niemcom wojnę i wynik zostaje otwarty. Osiągnięcie „Dotrzymane słowo” („We wrześniu 1938 roku Polska staje przy Czechosłowacji, a PPS popiera tę decyzję.”); trzech osiągnięć z września 1939 gra wtedy nie przyznaje. Ostatnie zdanie epilogu zależy od roli PPS: premier, ministrowie, którzy poparli mobilizację, ministrowie, którzy przed nią przestrzegali, poparcie z Sejmu, żądanie czekania na Francję i brak odpowiedzi.
- Karta „Zaolzie” (X 1938): po umowie o Polakach za Olzą rozmowy o granicy mają większą szansę, a ultimatum naszego premiera kosztuje dodatkowo zaufanie Zachodu i Międzynarodówki; po wrześniowej odmowie ultimatum kosztuje dodatkowo wiarygodność (−2), a rozmowy o granicy mają mniejszą szansę.
- Karta „Sprawy zagraniczne”: opis mówi po umowie „Z Czechosłowacją podpisaliśmy umowę o Polakach za Olzą”, a po sojuszu „Z Czechosłowacją łączy nas sojusz obronny”. Karta „Umowa z Hitlerem” (II 1934): gdy rząd bez naszego premiera podpisuje ją przy istniejącym sojuszu z Pragą, wynik dodaje zdanie „Praga uznaje sojusz z Polską za zerwany.”

**Z — 2.34 (decyzje użytkownika z 30 XII 2026 do planu kart etapu 5 „Wojsko”: W1–W6 A i jego uwagi do dwóch wersji; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 23; PL-CARDS-2.34, PL-ARMY-1936-39):** cztery wydarzenia rozdziału IV o przygotowaniu wojska do wojny (wydarzenia zagraniczne kategorii 6, bez decyzji miesiąca, każde raz, z oknem dwóch miesięcy), nowe źródła ukrytej gotowości wojska i epilog z czterema poziomami. Karty rządowe przychodzą naszemu premierowi albo naszemu ministrowi spraw wojskowych w rządzie, który nie jest rządem sanacji; nasi ministrowie bez tej teki pod cudzym premierem dostają karty „Kto dowodzi” i „Plan wojny” według wzoru z etapu 4, a partia poza rządem tylko partyjną wersję karty „Uzbrojenie ludu”. Rząd bez nas idzie drogą historyczną i gotowość kończy się na 36.

- `polish_event_army_money` „Dodatkowe pieniądze dla wojska”, XI 1936, XI 1937 i XI 1938. `@air` „Zamów działa przeciwlotnicze i myśliwce do obrony miast” (Koszt: 2 jednostki budżetu; gotowość wojska rośnie najbardziej; niezadowolenie Lewicy PPS +3). `@tanks` „Zamów czołgi i ciężarówki w krajowych fabrykach” (Koszt: 3 jednostki budżetu; gotowość rośnie, produkcja jest przez rok trochę wyższa, niezadowolenie Lewicy PPS +5; ciężarówki pomagają potem planowi pośredniemu). `@none` „Nie przyznawaj wojsku dodatkowych pieniędzy” (Koszt: 0 jednostek budżetu; niezadowolenie Lewicy PPS −3). W 1938 roku żadna opcja nie zmienia nastrojów Lewicy. Każde zamówienie można powtórzyć w następnym roku. Gdy karta nie przychodzi, strona miesiąca z grudnia 1936 ma wiersz „Wojsko:” o sześcioletnim planie rozbudowy armii.
- `polish_event_army_command` „Kto dowodzi”, I 1938. Wersja rządowa: `@fronts` „Utwórz dowództwa frontów” (Koszt: 2 jednostki budżetu; gotowość wyraźnie rośnie, stosunki wojska z PPS się pogarszają), `@staffs` „Przygotuj dowódców armii do samodzielnego działania” (Koszt: 1 jednostka budżetu; gotowość nieco rośnie), `@leave` „Pozostaw dowodzenie generalnemu inspektorowi” (Koszt: 0 jednostek budżetu; stosunki wojska z PPS się poprawiają). Wersja naszych ministrów pod cudzym premierem: `@leave` „Zostaw decyzję rządowi”, `@persuade` „Przekonaj rząd, żeby przygotował dowódców armii do samodzielnego działania” (Koszt: 2 jednostki środków), `@threat` „Zagroź wyjściem z rządu, jeśli rząd pozostawi dowodzenie bez zmian”; wygrana zmiana nie kosztuje budżetu.
- `polish_event_army_people` „Uzbrojenie ludu”, VI 1938. Wersja rządowa: `@battalions` „Utwórz bataliony robotnicze” (Koszt: 1 jednostka budżetu; gotowość rośnie, epilog ma zdanie o batalionach), `@arm` „Uzbrój Milicję i powierz jej szkolenie” (Koszt: 1 jednostka budżetu; Milicja +100 ludzi i uzbrojona, gotowość rośnie, niezadowolenie Lewicy PPS −5, wzburzenie prawicy +5, stosunki wojska z PPS się pogarszają), `@none` „Nie twórz oddziałów robotniczych” (Koszt: 0 jednostek budżetu; stosunki wojska z PPS się poprawiają, niezadowolenie Lewicy PPS +3). Wersja partyjna: `@propose` „Zaproponuj wojsku szkolenie robotników” (Koszt: 1 jednostka środków; stosunki wojska z PPS się poprawiają, niezadowolenie Lewicy PPS +3, zaufanie związków −3; rząd sanacji, prawicy rządzącej autorytarnie, rząd narodowców i rząd wojskowy pozostawiają propozycję bez odpowiedzi, inny rząd może się zgodzić z szansą równą stosunkom z partią premiera i wtedy powstają bataliony), `@train` „Powierz szkolenie robotników Milicji” (Koszt: 2 jednostki środków; Milicja +100 ludzi, gotowość nieco rośnie, stosunki wojska z PPS się pogarszają), `@aside` „Nie angażuj partii w sprawy wojska” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS −3).
- `polish_event_army_plan` „Plan wojny”, III 1939, nie dla rządu, który przyjął żądania Hitlera, ani pod paktem z Hitlerem. Wersja rządowa: `@border` „Broń całej granicy” (Koszt: 0 jednostek budżetu; bez skutków), `@line` „Stocz bitwę przy granicy i przygotuj linię Wisły” (Koszt: 1 jednostka budżetu; gotowość rośnie, wyraźniej po zamówieniu czołgów i ciężarówek), `@rivers` „Ustaw główne siły za Narwią, Wisłą i Sanem” (Koszt: 1 jednostka budżetu; gotowość wyraźnie rośnie, zaufanie Zachodu spada, tracimy część wyborców, wzburzenie prawicy +8, epilog ma własny akapit). Wersja naszych ministrów pod cudzym premierem: `@leave` „Zostaw decyzję rządowi”, `@persuade` „Przekonaj rząd, żeby przygotował linię Wisły” (Koszt: 2 jednostki środków), `@threat` „Zagroź wyjściem z rządu, jeśli rząd nie przygotuje linii Wisły”; wygrana zmiana nie kosztuje budżetu.
- Karta „Sprawy wojskowe”: „Zwiększ wydatki na wojsko” i „Obetnij wydatki na wojsko” zmieniają także gotowość wojska, raz w roku kalendarzowym, a „Buduj państwowe zakłady zbrojeniowe” podnosi ją raz; od rozdziału III opcje nazywają te skutki zamiast groźby zamachu, a drugie zwiększenie i drugie cięcie w tym samym roku są niedostępne; w rozdziale IV karta mówi, jak oficerowie odnoszą się do partii, a rok z dodatkowymi pieniędzmi poprawia stosunki wojska z PPS (najwyżej trzy lata), rok z cięciami je pogarsza. Od listopada 1938 zwiększenie wydatków nie budzi sprzeciwu Lewicy PPS.
- Karta „Centralny Okręg Przemysłowy” naszego rządu i wejście PPS do Rządu Obrony Narodowej podnoszą gotowość wojska, o czym mówią ich opisy; wybuch wojny domowej ją obniża.
- Epilog „Wrzesień 1939”: drugi akapit ma cztery poziomy według gotowości wojska (poniżej 30, od 30, od 40, od 55) i osobną wersję dla planu „główne siły za rzekami”, a zdanie o Warszawie zmieniają bataliony robotnicze.

**Z — 2.35 (decyzje użytkownika z 30 XII 2026 do planu kart etapu 8: S1 i S3 w jego brzmieniu, S2 A, S4 A, S5 C, S6 A, i jego uwagi do tekstów w trzech rundach; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 24; PL-CARDS-2.35, PL-MOSCOW-1935-41):** sojusz ze Związkiem Sowieckim, przebieg alternatywny (wydarzenia zagraniczne kategorii 6, bez decyzji miesiąca, każde raz, tylko w rozdziale IV i tylko dla rządu z premierem z PPS, dopóki obowiązuje pakt o wzajemnej pomocy, a rząd nie ustąpił Hitlerowi).

- Karta „Sprawy zagraniczne”, nowa opcja rozdziału IV w miejscu podpisanego już paktu o nieagresji: `@mutual` „Zaproponuj Moskwie pakt o wzajemnej pomocy” (Koszt: 1 jednostka środków; rząd sowiecki zgadza się na pewno i występuje potem z dalszymi propozycjami; wzburzenie prawicy +3, stosunki z endecją −5, chadecją −3 i sanacją −5, wojsko mniej ufa rządowi, niezadowolenie Centrum PPS +4, Lewicy −3). Zamknięta po podpisaniu i po wypowiedzeniu paktu, dla rządu, który ustąpił Hitlerowi, od IV 1939, gdy PPS potępia model sowiecki i gdy stosunki z komunistami są wrogie. Opis karty mówi po pakcie „Ze Związkiem Sowieckim łączy nas pakt o wzajemnej pomocy.”
- Karta komunistów „Pakt ze Związkiem Sowieckim” (2.22): podpis ustawia ten sam szczebel drabinki; pod naszym premierem opcja podpisu kończy się zdaniem „Rząd sowiecki będzie odtąd występował z dalszymi propozycjami.”, a po pakcie zawartym na karcie „Sprawy zagraniczne” komuniści nie wysuwają już tego żądania.
- Wypowiedzenie: rząd, którym nie kieruje PPS i w którym nie ma komunistów, wypowiada pakt (wiadomość miesiąca „Nowy rząd wypowiada pakt o wzajemnej pomocy ze Związkiem Sowieckim.”, z sowieckimi pułkami w kraju „…, a sowieckie pułki lotnicze opuszczają Polskę.”); nigdy po przyjęciu garnizonów.
- `polish_event_comintern`, XI 1938 – I 1939, dwa warianty. „Miejsce w Kominternie” (KPP rozwiązana): `@join` „Przystąp do Kominternu” (Koszt: 0 jednostek środków; PPS występuje z Międzynarodówki Socjalistycznej, +4 jednostki środków, niezadowolenie Centrum PPS +15, Lewicy −6, ludowcy wychodzą z rządu, Zachód ufa nam mniej) albo `@refuse` „Odmów i zostań w Międzynarodówce Socjalistycznej” (Koszt: 0 jednostek środków; Centrum −4, Lewica +5). „Zjednoczenie z komunistami” (KPP istnieje): `@join` „Połącz PPS z KPP w jedną partię” (Koszt: 0 jednostek środków; posłowie i wyborcy KPP przechodzą do nas, +4 jednostki środków, Centrum +15, Lewica rośnie w siłę, ludowcy wychodzą z rządu, Zachód ufa nam mniej; powstaje PZPR) albo `@refuse` „Odmów: PPS zostaje osobną partią” (Koszt: 0 jednostek środków; Centrum −4, Lewica +5, stosunki z komunistami −8, odmowa liczy się jako jedna z dwóch, po których komuniści odchodzą z rządu). Gdy bez ludowców rząd nie ma większości, opcja uprzedza, że upadnie; ludowcy, którzy tylko popierali rząd, „przestają popierać rząd”. Partia w Kominternie nie utworzy rządu z ludowcami („Ludowcy nie wejdą do rządu z partią, która należy do Kominternu.”) i nie ma już karty Międzynarodówki Socjalistycznej.
- `polish_event_soviet_air` „Lotniska dla Armii Czerwonej”, II – IV 1939: `@accept` „Przyjmij sowieckie pułki lotnicze i doradców” (Koszt: 0 jednostek budżetu; wojsko lepiej przygotowane do wojny, ale ufa rządowi mniej, podobnie jak Zachód; wzburzenie prawicy +5), `@planes` „Kup sowieckie samoloty, ale bez sowieckich załóg” (Koszt: 2 jednostki budżetu; wojsko nieco lepiej przygotowane; rząd sowiecki uznaje to za odmowę), `@refuse` „Odrzuć propozycję: obce lotnictwo nie stanie w Polsce” (Koszt: 0 jednostek budżetu; wojsko odnosi się do rządu lepiej, wzburzenie prawicy −2, pakt zostaje na papierze). Gdy partia należy do Kominternu, obie odmowy uprzedzają o próbie obalenia rządu i dwa miesiące później przychodzi „Przewrót”.
- `polish_event_soviet_garrisons` „Garnizony Armii Czerwonej”, V – VII 1939, tylko po przyjęciu lotnictwa: `@accept` „Przyjmij garnizony Armii Czerwonej” (Koszt: 0 jednostek budżetu; Zachód przestaje liczyć na Polskę, wzburzenie prawicy +8, niezadowolenie Centrum PPS +8, wojsko ufa rządowi znacznie mniej; wojny we wrześniu 1939 nie ma, paktu nie da się już wypowiedzieć, wojskowi nie obalają naszego rządu, nie przychodzi strona „Ostatnie dni pokoju”) albo `@refuse` „Odmów: sowieckie dywizje nie wejdą do Polski” (Koszt: 0 jednostek budżetu; Centrum −4, wojsko odnosi się do rządu lepiej; dwa miesiące później „Przewrót”).
- `polish_event_soviet_coup` „Przewrót”, IV – VIII 1939, dwa miesiące po odmowie, która przyszła po wcześniejszej zgodzie: `@defend` „Wezwij wojsko, policję i robotników do obrony rządu” (Koszt: 0 jednostek budżetu; zdanie o szansach w trzech stopniach; odparty przewrót kończy pakt, sowieckie pułki odlatują, partia zrywa z Kominternem, a komuniści z rządu odchodzą; udany kończy grę) albo `@yield` „Ustąp, żeby nie doszło do walk ani do wkroczenia Armii Czerwonej” (Koszt: 0 jednostek budżetu; koniec gry). Szansa spiskowców: 40%, +15 w Kominternie, +15 z komunistą w MSW, ∓1 za punkt stosunku wojska do PPS wokół 40, −10 przy silnym związku kolejarzy albo przemysłu, od 15% do 85%.
- Epilogi: „Lato 1941” po przyjęciu garnizonów (cztery wersje drugiego akapitu: partia poza Kominternem albo w nim, nasz rząd albo inny na końcu); epilog przewrotu z datą jego miesiąca (dwie wersje drugiego akapitu); zwykły „Wrzesień 1939” z paktem w mocy dodaje „Pakt o wzajemnej pomocy, który łączył Polskę ze Związkiem Sowieckim, okazał się nic niewart.”; strona „Ostatnie dni pokoju” zaczyna się wtedy od słów „Hitler i Stalin podpisali pakt o nieagresji, choć Związek Sowiecki łączy z Polską pakt o wzajemnej pomocy.”; epilog wojny 1938 roku z Francją ma własne zdanie o Związku Sowieckim, gdy Polskę też łączy z nim pakt.
- Polska radziecka (zmiana epilogu z 2.23): pod zwierzchnictwem Związku Sowieckiego epilog nosi datę „Lato 1941”, a ta, która poszła własną drogą, ma epilog „Wrzesień 1939” z atakiem z zachodu i ze wschodu.
- Karta „Rząd Obrony Narodowej” naszego rządu (2.13) nie przychodzi partii należącej do Kominternu ani rządowi, w którego kraju stoją sowieckie pułki lotnicze.

**Z — 2.36 (decyzje użytkownika z 30 XII 2026 do planu kart etapu 9 „Mocny Zachód”: Z1–Z5 A, Z6 B i jego uwagi do dwóch wersji; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 25; PL-CARDS-2.36, PL-WEST-1939):** dwa wydarzenia rozdziału IV z 1939 roku (wydarzenia zagraniczne kategorii 6, bez decyzji miesiąca, każde raz), nowe zdania strony „Ostatnie dni pokoju”, epilog „Październik 1939” i osiągnięcie „Front na Wiśle”. Kart nie ma w czasie wojny domowej, w Polsce radzieckiej, pod rządem, który ustąpił Hitlerowi, ani pod paktem z Hitlerem; rząd bez naszych ministrów przyjmuje obietnicę Francji bez warunków i odmawia przemarszu.

- `polish_event_paris_talks` „Rozmowy sztabów w Paryżu”, V 1939 (rząd, który w maju dopiero się tworzy: VI 1939), tylko nasz premier, po stronie „Hitler zrywa umowę”. `@accept` „Przyjmij obietnicę bez warunków” (Koszt: 0 jednostek budżetu; bez skutków). `@condition` „Postaw warunek: umowa, która określa liczbę dywizji” (Koszt: 0 jednostek budżetu; Francja zgadza się z szansą zależną od zaufania Zachodu, o czym mówi ostatnie zdanie opcji: po zgodzie sojusz staje się znacznie pewniejszy i epilog ma zdanie o dniu zapisanym w umowie, po odmowie sojusz słabnie). Pozostali czytają w maju zdanie w wierszu „Zagranica:”.
- `polish_event_passage` „Przemarsz Armii Czerwonej”, VIII 1939, przed stroną „Ostatnie dni pokoju”. Wersja naszego premiera: `@refuse` „Odmów: obce wojsko nie wejdzie do Polski” (Koszt: 0 jednostek budżetu; wzburzenie prawicy −2), `@agree` „Zgódź się pod warunkami: dopiero po napaści Niemiec i tylko wyznaczonymi drogami” (Koszt: 0 jednostek budżetu; wzburzenie prawicy +8, niezadowolenie Centrum PPS +6, Lewicy PPS −3, stosunki wojska z PPS wyraźnie się pogarszają; rząd sowiecki podpisuje układ z Francją i Anglią z szansą zależną od zaufania Zachodu, o czym mówi opcja; wojsko może odpowiedzieć przewrotem, który zaczyna się w tym samym miesiącu, a zwycięski Rząd wojskowy cofa zgodę). Wersja naszych ministrów pod cudzym premierem: `@leave` „Zostaw decyzję rządowi” (Koszt: 0 jednostek środków; rząd odmawia), `@persuade` „Przekonaj rząd, żeby zgodził się pod warunkami” (Koszt: 2 jednostki środków; szansa według stosunków z partią premiera; bez skutków dla stosunków wojska z PPS i bez przewrotu; wyszarzone pod rządem sanacji i pod premierem z endecji z powodem „Ten rząd nie zgodzi się na to pod żadnym warunkiem.”). Partia poza rządem karty nie dostaje.
- Strona „Ostatnie dni pokoju”: po układzie trzech mocarstw pierwsze zdanie mówi, że układ nie powstrzymał Hitlera; gdy karta przemarszu w tej grze nie przyszła, strona zaczyna się od zdania o przerwanych rozmowach w Moskwie.
- Epilog „Październik 1939” zamiast zwykłego: bez wojny domowej, PPS w rządzie, zaufanie Zachodu co najmniej 85, gotowość wojska co najmniej 70 i układ trzech mocarstw albo zaufanie Zachodu od 95. Sześć akapitów; odmiany dla planu „główne siły za rzekami”, umowy z Paryża, układu trzech mocarstw, naszego premiera albo naszych ministrów i batalionów robotniczych. Osiągnięcie „Front na Wiśle”.
- Zwykły epilog „Wrzesień 1939”: dwie nowe odmiany akapitu o sojusznikach (układ trzech mocarstw przy za słabym sojuszu albo wojsku; mocny sojusz i gotowe wojsko bez układu) oraz poprawione zdanie akapitu dla gotowości od 55 („Armie wycofują się nad Wisłę i San, nie dając się rozbić”).
- Obok sojuszu ze Związkiem Sowieckim z wersji 2.35 (wybór z przeniesienia wydania, potwierdzony przez autora 30 XII 2026): pakt o wzajemnej pomocy na papierze niczego w obu kartach nie zmienia; „Przemarsz Armii Czerwonej” nie przychodzi, gdy w kraju stoją sowieckie pułki lotnicze albo garnizony ani gdy rząd sowiecki zerwał z naszym rządem (przewrót przygotowany, odparty albo odwołany); „Rozmowy sztabów w Paryżu” nie przychodzą po przyjęciu garnizonów; epilog „Lato 1941” i epilog przewrotu mają pierwszeństwo przed „Październikiem 1939”; zdanie o pakcie, który „okazał się nic niewart”, nie pojawia się po układzie trzech mocarstw.

**Z — 2.37 (uwagi użytkownika z 30 XII 2026 do raportu z wersji 2.35 i jego decyzje K1 A i O1 C; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 24.12; PL-CARDS-2.37):** trzy poprawki drogi sojuszu ze Związkiem Sowieckim i jedna po pomiarach.

- Karta Kominternu (`polish_event_comintern`, oba warianty): PSL „Wyzwolenie” jako osobna partia zostaje w rządzie albo popiera go dalej; wychodzą PSL „Piast” jako osobna partia i zjednoczone Stronnictwo Ludowe (`peopleLeaving`). Gdy wychodzi sam „Piast”, opcja mówi „PSL „Piast” wychodzi z rządu” albo „PSL „Piast” przestaje popierać rząd”, a gdy rząd straci większość: „Bez PSL „Piast” rząd nie ma większości w Sejmie i upadnie.”; wynik: „PSL „Piast” opuszcza rząd na znak protestu.” albo „PSL „Piast” cofa rządowi poparcie na znak protestu.” Zdania o „ludowcach” zostają dla zjednoczonego Stronnictwa Ludowego. Partia w Kominternie może utworzyć rząd z „Wyzwoleniem”; z „Piastem” nie („PSL „Piast” nie wejdzie do rządu z partią, która należy do Kominternu.”), a ze zjednoczonym Stronnictwem Ludowym jak w 2.35.
- Stosunek wojska do PPS (ukryta skala z 2.14): komuniści w rządzie −10 zamiast −20, komuniści popierający rząd z zewnątrz −5 zamiast −10 (`ARMY4.kpp_cabinet`, `ARMY4.kpp_support`). Żaden tekst karty się nie zmienia.
- Osiągnięcia: po przyjęciu garnizonów Armii Czerwonej gra nie daje osiągnięć „Do września”, „Rząd z wyborów”, „Premier z PPS we wrześniu” ani „Front na Wiśle”; nowe osiągnięcie `summer_1941` „Lato 1941” („W Polsce stoją garnizony Armii Czerwonej, a wojna z Niemcami przychodzi dopiero w 1941 roku.”) w grupie „Wrzesień 1939” (razem 27 osiągnięć).
- Tworzenie rządu po odpartym przewrocie zwolenników Związku Sowieckiego: konfiguracje z PPS i KPP są niedostępne („Po nieudanym przewrocie PPS nie utworzy rządu z komunistami.”), a przełącznik poparcia komunistów z zewnątrz znika (`coupDefeated` w `polish_government.js`).

**Z — 2.38 (decyzje użytkownika z 30 XII 2026 do dwóch zaległości etapu 5; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 23.10; PL-CARDS-2.38):** jedna poprawka karty „Sprawy wojskowe” i jedna decyzja bez zmiany.

- Karta `polish_gov_military` „Sprawy wojskowe”, opcja `@promote_officers` „Awansuj oficerów wiernych rządowi”: od rozdziału IV, po śmierci Piłsudskiego, „Koszt: 1 jednostka budżetu. Wyższe stanowiska w wojsku obejmują oficerowie wierni legalnym władzom, a oficerowie związani z sanacją tracą wpływy.”; nie zmienia stosunków z Piłsudskim; wyszarzona, gdy „Wojsko nie sprzyja już sanacji.”. Skutek w wojsku jak od wersji 1.02. Zdanie o piłsudczykach w PPS (+8) pojawia się w każdym rozdziale tylko wtedy, gdy ta frakcja jest w partii.
- Karta `polish_event_army_people` „Uzbrojenie ludu”: opcje `@train` i `@arm` zachowują teksty z 2.34; wzrostu gotowości wojska nie nazywają, bo autor uznał go za oczywisty.

**Z — 2.39 (etap 10 polityki zagranicznej: pomiary całości i decyzje autora z 30 XII 2026 — D1 A, D2 A, D3 A, D4 B, D5 A, D6 A, P3 A; [konspekt polityki zagranicznej](POLISH_FOREIGN_POLICY_OUTLINE.md), rozdział 26; PL-CARDS-2.39):** pięć poprawek po pomiarach, bez nowych kart.

- Karta „Rozmowy sztabów w Paryżu” (`polish_event_paris_talks`): Francja trudniej przyjmuje warunek — szansa (zaufanie Zachodu − 40) / 80 zamiast / 40 (`WEST39.paris.span`). Teksty karty bez zmian.
- Karta „Garnizony Armii Czerwonej” (`polish_event_soviet_garrisons`): gdy rządzi gabinet z ministrami PPS poza sanacją i w grze nie było jeszcze przewrotu wojskowych, opcja zgody kończy się zdaniem „…a wojsko ufa rządowi znacznie mniej i może odpowiedzieć przewrotem.”; szansa: 65 minus stosunek wojska do PPS, od 5% do 50% (`GARRISONS.accept.coup_base`, `coup_min`, `coup_max`; po zgodzie na przemarsz 75 minus stosunek). Wynik z przewrotem: „Rząd podpisuje umowę o garnizonach. Na wiadomość o niej wojskowi skupieni wokół generalnego inspektora sił zbrojnych postanawiają obalić rząd, zanim sowieckie dywizje przekroczą granicę.” Strona przewrotu zaczyna się od zdania „Wojskowi skupieni wokół generalnego inspektora sił zbrojnych uważają zgodę na sowieckie garnizony za zdradę i chcą obalić rząd, który jej udzielił.” Po obronie rządu: „Sowieckie dywizje przekraczają granicę i zajmują wyznaczone im garnizony.”; po zwycięstwie wojskowych: „Rząd wojskowy cofa zgodę na sowieckie garnizony i sowieckie dywizje nie wchodzą do Polski.” (`F.garrisons = 'withdrawn'`), a miesiąc później rząd wojskowy wypowiada pakt o wzajemnej pomocy.
- Karta strajku przeciw paktowi z Hitlerem (`polish_event_pact_strike`): szansa strajku niższa o 20 punktów i najwyżej 55% (`LAND_STRIKE.c4_pact`: `bonus` −0,15, `front` +0,10, `max` 0,55). Teksty bez zmian.
- Epilog: gdy pakt z Hitlerem obowiązuje, a wojna domowa trwa do końca sierpnia 1939 roku, gra pokazuje nowy epilog (`SEPTEMBER.pact_war`, rodzaj `pact_war`): „Wojna domowa jeszcze trwa, gdy we wrześniu 1939 roku rząd prosi o pomoc niemieckiego sojusznika. Niemieckie dywizje wkraczają do Polski i razem z wojskiem rządowym uderzają na miasta, których bronią robotnicy.” / „Oddziały robotnicze nie mają czym walczyć z czołgami i lotnictwem. Po kilku tygodniach walki wygasają, a ci, którzy ocaleli, ukrywają się albo przechodzą przez granicę.” / „Niemieckie wojsko zostaje w kraju. Rząd utrzymuje się u władzy, ale o najważniejszych sprawach rozstrzyga odtąd niemieckie dowództwo.” / „Partia wraca do konspiracji, którą jej starsi działacze pamiętają z czasów caratu. Tym razem ma przeciw sobie własny rząd i jego niemieckiego sojusznika.” Bez osiągnięć września 1939.
- Kolejka wydarzeń w rozdziale IV: karta, która może jeszcze przyjść w następnym miesiącu, czeka miesiąc, gdy razem z nią miesiąc miałby więcej niż trzy karty wydarzeń (`registerEventWait` w `polish_rules.js`). Czekać mogą: `polish_event_pils_criticism`, karty wojska (`army_money`, `army_command`, `army_people`, `army_plan`) i `polish_event_soviet_garrisons`, która liczy się za dwie karty, dopóki zgodę może spotkać przewrót wojskowych.

**Z — 2.40 (jedna gra jednym skryptem: błędy znalezione w 350 całych grach od 1922 do 1939 roku i decyzje użytkownika z 31 XII 2026 — W1 A, W2 A, W3 A, W4 B „trochę rzadziej”, W5 A, W6 A oraz jego uwaga „powinniśmy unikać sformułowania »rząd narodowy«”; PL-CARDS-2.40):** bez nowych kart.

- Gabinet po zamachu narodowców nazywa się po polsku „rząd narodowców” (przedtem „Rząd Narodowy”): na pasku „Rząd narodowców”, w zdaniach „Kryzys obciąża rząd narodowców”, „Dobra koniunktura pomaga rządowi narodowców”. Rząd po przewrocie wojskowych to w zdaniach „rząd wojskowy”. W polskich zdaniach nie ma już angielskich nazw tych gabinetów (`PolishGovernment.cabinetPl`).
- Karta „Rząd Obrony Narodowej” (`polish_event_c4_rod`, III–IV 1939) nie przychodzi pod rządem wojskowym (W1 A, `rodCabinet`).
- Karta „Stosunek do rządów Piłsudskiego” (`polish_party_sanacja_stance`) nie przychodzi pod rządem wojskowym (W2 A, `sanacjaStanceAvailable`); pod tym rządem piłsudczycy nie żądają też „poparcia rządu sanacji” (`reverseLive`).
- Po śmierci Piłsudskiego ta sama karta nazywa się „Stosunek do rządów sanacji”, także w ręce (`PolishRules.cardTitle`), jej opcje mówią „relacja z sanacją rośnie” albo „spada” i zmieniają relację z sanacją, a nie z Piłsudskim (W3 A, `stanceLate`, `relation_actor`).
- Spisek narodowców (`polish_event_national_plot`): szansa 0,0015 za każdy punkt wzburzenia prawicy powyżej 10, najwyżej 0,06 na miesiąc, zamiast 0,002 i 0,08 (W4 B, `NAT.per_point`, `NAT.chance_max`).
- Strona miesiąca: w miesiącu, w którym rząd się zmienił, zdanie o gospodarce mówi o poprzednim rządzie („Kryzys obciążył poprzedni rząd. Wyborców straciły partie, które w nim zasiadały: …”); rząd bez zapisanego dopełniacza nazwiska premiera ma poprawną formę („rząd Kazimierza Bartla”, tak samo Świtalski, Kościałkowski i Składkowski).
- Wyniki wyborów (`sejm_election`): nazwy wspólnych list po polsku („PPS i ludowcy”, „Stronnictwo Ludowe”), a Stronnictwo Ludowe, jedna partia, nie jest wymieniane jako wspólna lista.
- Otwarcie rozdziału II na drodze bez zamachu: „Na mocy porozumienia Piłsudski pełni funkcję wojskową pod kontrolą cywilną.” (`CONCESSION_HELD_PL`).
- Bilans rozdziału pod rządem narodowców albo rządem wojskowym: „Narodowcy przejęli władzę w zamachu stanu i rządzą bez kontroli Sejmu” albo „Wojskowi obalili rząd w zamachu stanu i rządzą bez kontroli Sejmu” zamiast zdania o zachowanych rządach parlamentarnych (`chapterTwoRepublicVerdict`).

**Z — 2.41 (naprawy po krytycznym przeglądzie całej gry: błędy, język, ukryte skutki, martwe karty i skrypty pomiaru; decyzje użytkownika z 31 XII 2026 do raportu i do planu napraw — „1 A”, „2 A”, „3 A”; PL-CARDS-2.41, PL-FACTS-2.41):** bez nowych kart; jedna nowa opcja.

- **Poparcie albo potępienie (D8 A).** Gdy PPS popiera rząd sanacji z zewnątrz, ostre potępienie kończy poparcie: tytuł opcji ma „…i wycofaj poparcie”, a z skutków karty i przejścia do opozycji liczy się tylko silniejszy (`condemnation`, `withdrawalEffects`). Dotyczy: noweli z 1926 roku, ponownego powołania rządu, rozporządzenia o prasie, Trybunału Stanu, szabel w Sejmie, rządu pułkowników, pacyfikacji, sądów doraźnych i konstytucji. Łagodny sprzeciw (ziemiaństwo, „dyktatura” na kongresach Międzynarodówki, deklaracja z Berlinem) zostawia poparcie i kosztuje 2 punkty wiarygodności. Nowa opcja popierających: „Wstrzymaj się od głosu” przy noweli. PPS nie może nazwać faszyzmem rządu, który popiera albo w którym zasiada.
- **Wybory po 1930 roku:** gdy rządzi sanacja, nadużycia przesuwają (65 − demokracja) / 3,5 punktu, najwyżej 16 (`LATE_ABUSE`); strona wyniku mówi: „Władze unieważniały listy i głosy opozycji, więc BBWR ma w wyniku o około 9 punktów więcej, niż dali mu wyborcy.”
- **Głosowania nad naszymi ustawami:** gdy los odwraca przewidywanie, różnica wynosi 3–20 głosów, a najpierw zmieniają zdanie ci, którzy mieli się wstrzymać (`turnedVote`). Droga „Poza Sejmem” po głosowaniu nie wymaga decyzji miesiąca.
- **Po śmierci Piłsudskiego** nie ma jego przemówień ani karty krytyki parlamentaryzmu, a rozmowy z sanacją i wszystkie skutki zmieniają stosunki z sanacją.
- **Bilans rozdziału:** zdanie „Republika” rozdziałów III i IV mówi o obecnym rządzie (`lateRepublicVerdict`), po zamachu bilans rozdziału I podaje, kto stracił urząd (`coupOffices`), a miesiące PPS u władzy liczą się od początku rozdziału. Marszałek wybrany prezydentem opuszcza urząd i Sejm wybiera następnego.
- **Koszty:** „Najpierw ziemia dla osadników” pokazuje prawdziwy koszt i skutki; „Wysyłamy policję i wojsko” przeciw pogromom kosztuje 1 jednostkę budżetu państwa; opcje kart talii, które zajmują decyzję miesiąca, piszą o tym przy koszcie.
- **Karty związane z datą:** „Spór o dowodzenie wojskiem” (`polish_party_pils_influence`) nie przychodzi pod rządem sanacji, od rozdziału III ani po śmierci Piłsudskiego; ustawy o wojsku i o przerywaniu ciąży mają teksty dla stanu prawa po 1926, 1932 i 1936 roku; fala strajków z wiosny 1936 roku czeka, gdy przemysł już strajkuje. Poza rządem PPS popiera albo żąda („Popieramy wyższe składki”), a nie decyduje.
- **Ukryte skutki:** opcje mówią teraz o skutkach, które dotąd widać było dopiero po wyborze, m.in. początek rozdziału II, bitwa w zamachu, premier z Centrum, reformy ministerstw drażniące kluby, zmiana linii partii, rewolucja i wojna domowa.
- **Nowe wiadomości na kartach:** ustawy prawicy, o których odrzucenie możemy zabiegać, podają, jak dobrych stosunków wymagają NPR i PSL „Piast” i jakie są dziś; cięcie zasiłków i wniosek o Trybunał Stanu pokazują, jak dziś zagłosowałby Sejm; karty zamachów mówią, kiedy Milicja albo kolejarze są za słabi, żeby coś zmienić, i co czeka PPS po zwycięstwie zamachowców; karta o rewolucji wymienia cenę przegranej, a wybór prezydenta w 1933 roku zysk z wygranej naszego kandydata albo Rataja. Skutki się nie zmieniły, tylko są nazwane.
- **Skaner tekstów** (`tests/helpers/player.js`, `tools/play/whole.cjs --scan`) czyta teraz także opcje kart z ręki i zgłasza samotne „0”, które gra pokazuje zamiast pustej wstawki.
- **Zdania historyczne:** 23 zdania poprawione po sprawdzeniu w źródłach (PL-FACTS-2.41), m.in. czynsze według lat, emerytury po ustawie z 1933 roku, Polskie Radio (budowa, przejęcie, głośniki na wsi), „jednolity front” zamiast „zjednoczonego frontu” i „frontu ludowego” (wspólna lista „Front Ludowy” zostaje), aresztowanie posłów Hromady bez zgody Sejmu.
- **Usunięte karty, których nic już nie pokazywało (16):** `polish_constitution_project`, `polish_parliament_army_oversight`, `polish_unemployment_bill`, `polish_event_strike_1923`, `polish_event_strike_response`, `polish_event_strike_rejection`, `polish_strike_steps`, `polish_legislative_initiative`, `polish_legislative_initiative_state`, `polish_gov_budget_plan`, `polish_party_economic_program`, `polish_party_constitution_defence`, `polish_party_congress`, `polish_event_coup_warning`, `polish_discard`, `polish_advisor_commit`. Opisy tych kart w starszych częściach katalogu są już tylko historią. Zostają `polish_event_cabinet_1922` i `polish_constitution_vote`, bo może je pokazać stary zapis gry. Zapis z usuniętą kartą wczytuje się i wraca do strony miesiąca (`dropUnknownScenes`).

**Z — 2.42 (historia: wiosna 1926, wybory 1930, druga próba uchwalenia konstytucji, ustawy pod rządami sanacji; teksty i liczby zatwierdzone przez użytkownika 1 I 2027 z poprawkami; PL-CARDS-2.42):** jedna nowa karta i jedna nowa strona z informacją.

- **Wiosna 1926 (1A).** Od marca 1926, gdy endecja, chadecja i PSL „Piast” mają razem większość, prawica może zerwać szeroką koalicję Skrzyńskiego: 35% miesięcznie, a 10%, gdy PPS głosowała za cięciami; wyjście PPS zawsze obala rząd (`BROAD_BREAK`, `settleBroadCoalition`, `broadBreaks`). Koalicja potem nie wraca: „Prawica i PSL „Piast” nie chcą już rządzić razem z PPS.” Karta „Tworzenie gabinetu” zaczyna się wtedy od „Endecja, chadecja i PSL „Piast” zerwały koalicję z PPS. Rząd Aleksandra Skrzyńskiego podał się do dymisji.”
- **„Cięcia budżetowe”** (`polish_gov_budget_cuts`): wiosną 1926 wstęp mówi, że prawica może rządzić bez nas, a opcje mówią, czy to ryzyko maleje.
- **Zamach w rozdziale I** nie przychodzi przed majem 1926; przeciw rządowi Chjeno-Piasta wybucha w maju albo w pierwszym miesiącu tego rządu (`COUP_EARLIEST`, `coupMonth`). Przeciw takiemu rządowi za Piłsudskim idzie o 5% oficerów więcej (`COUP_RALLY`), więc wygrywa dalej około 55 zamachów na 100.
- **Wybory 1930.** Nadużycia po aresztowaniach do 16 punktów (wcześniej 8), a silna sanacja zabiera opozycyjnej PPS 20% wyborców (wcześniej 3%), co mówi strona miesiąca: „Administracja wspiera kampanię BBWR i zastrasza wyborców opozycji, więc część z nich odwraca się od PPS.” Udany strajk albo zbrojny opór na karcie „Aresztowania” (`polish_event_brest`) zmniejsza nadużycia o połowę i przywraca połowę tych wyborców (`waveReturns`).
- **„Sanacja szuka głosów”** (`source/scenes/polish_event_constitution_votes.scene.dry`, nowa; XII 1934 – II 1935, raz): gdy konstytucja upadła w styczniu 1934, a PPS jest w opozycji i nie głosowała za. Warunek: sanacja razem z naszymi posłami ma co najmniej połowę Sejmu. Stosunki od 40: ugoda („Przyjmujemy ugodę”, „Odrzucamy ugodę”); niższe: groźby („Ustępujemy”, „Nie ustępujemy”). Zgoda oznacza, że nasi posłowie zostają na sali i wstrzymują się od głosu.
- **„Drugie głosowanie nad konstytucją”** (`source/scenes/polish_event_constitution_second.scene.dry`, nowa; III 1935): strona z wynikiem, jego powodem i jedną opcją „Przyjmujemy to do wiadomości”. Siedem przypadków: zgoda PPS, głosy PPS razem z rządem, sanacja z połową Sejmu, nasze głosy przeciw nie wystarczyły, nasze głosy przeciw wystarczyły, marszałek z sanacji nie liczy obecnych (demokracja −8), inny marszałek liczy i głosowanie jest nieważne. Karta z I 1934 (`polish_event_constitution`) nie wraca już w III 1935.
- **Ustawy PPS w opozycji pod rządami sanacji:** BBWR głosuje przeciw jak każda inna partia rządząca, chyba że stosunki są od 65 (`governs`, `governingVote`); „Debata nad naszym projektem” mówi: „Sanacja z zasady odrzuca projekty opozycji.” Kompromis z rządem zyskuje także głosy BBWR.
- **„Rząd Obrony Narodowej”** (`polish_event_c4_rod`): sanacja zgadza się przy stosunkach od 60; od 40, gdy PPS ma 20% w sondażu albo związki średni zasięg 40; od 20, gdy sanacja ma mniej niż 80 posłów (`rodReason`). Opcja podaje powód zgody albo odmowy.
- **Rząd Bartla w 1926:** propozycja wejścia od 45 posłów zamiast 50 przy stosunkach z Piłsudskim od 80.

**Z — 2.44 (pieniądze, TUR, związki, prasa; teksty i liczby w drugiej wersji zatwierdzone przez użytkownika 1 I 2027; PL-CARDS-2.44):** trzy nowe karty, jedna usunięta.

- **Usunięta „Składki”** (`polish_party_dues`): partia ma roczne wpływy i stałe wydatki rozliczane co miesiąc w dwunastych częściach (`MONEY`, `yearlyIncome`, `yearlyCosts`, `settleMoney`): składki 6,5 przy 100 członkach, związki 0,05 za punkt średniego zasięgu powyżej 20 (najwyżej 2), spółdzielnia 0,5, posady 1; „Robotnik” 0,5 (gazeta popularna 0), Milicja 0,2 za 200 ludzi, Akcja Socjalistyczna +0,2, TUR 0,1 za poziom. Poniżej pół jednostki „Robotnik” traci czytelników (−1 miesięcznie, do 15), a z Milicji odchodzi 20 ludzi miesięcznie (do 200).
- **„Kampania”** (`polish_party_campaign`): każdy temat kosztuje 1 jednostkę środków i decyzję miesiąca; nowa opcja „Nic nie robimy” (karta wraca za dwa miesiące).
- **„Państwowe pieniądze”** (`polish_gov_state_money`, nowa, talia Rząd): raz w roku, gdy od dwóch miesięcy mamy ministerstwa w rządzie bez sanacji: ogłoszenia ministerstw w „Robotniku” (+2), fundusz dyspozycyjny (+4 za 1 jednostkę budżetu), posady dla ludzi partii (+1 rocznie, wiarygodność −3) albo nic. Ryzyko afery 1/5 i 1/3, o 1/6 więcej po każdym wcześniejszym razie.
- **„Komisja śledcza”** (`polish_event_state_money`, nowe wydarzenie, `party.state_money`): dwa do sześciu miesięcy później, także po odejściu z rządu; zwrot pieniędzy (wiarygodność −4), wina ministra (−6, niezadowolenie frakcji +3) albo zaprzeczenie (pół na pół: nic albo −12 i stosunki z partnerami −5).
- **„TUR”** (`polish_party_tur`, dawniej „Kursy TUR”): obok kursów następny poziom, raz w roku: kursy (2, na karcie „Organizacje PPS”), szkolenia dla działaczy związkowych (2), Organizacja Młodzieży TUR (3), czytelnie i kursy na wsi (3), własne wydawnictwo (4). Kursy podnoszą zaufanie do 55, a z własnym wydawnictwem do 75. Pod sanacją po zbyt wielu ostrych wystąpieniach władze mogą zamknąć ostatni poziom; odbudowa za połowę ceny.
- **„Organizacje PPS”**: spółdzielnia za 2 jednostki, pół jednostki rocznie z zysków, może upaść w styczniu przy bezrobociu ponad 20%.
- **„Związki zawodowe: organizowanie”**: ta sama branża raz na trzy miesiące, od zasięgu 50 połowa zysku; przegrany albo odwołany strajk odbiera branży 4 punkty zasięgu.
- **„Umowa zbiorowa”** (`polish_party_union_agreement`, nowa, talia Partia): raz w roku, gdy związek w branży ma zasięg co najmniej 40 i nie strajkuje: przemysł (niezadowolenie przemysłowców +4), kolej (stosunki z partią premiera −3; przy naszym premierze albo premierze bez partii płaci skarb), majątki ziemskie (niepokój prawicy +3) albo „Nie żądamy umowy”.
- **Represje sanacji** (strona miesiąca, październik od 1931 r., PPS w opozycji): czytelnicy −5, członkowie −4%, grzywny pół jednostki; o połowę więcej po ostrych wystąpieniach, o połowę mniej przy stosunkach od 50.
- **„Prasa”**: gazeta popularna sama na siebie zarabia; liczba czytelników idzie co miesiąc za liczbą członków i poparciem PPS.
- **Pakt z Lewiatanem:** 1 jednostka środków co pół roku zamiast 2.

**Z — 2.48 (nowy wygląd strony i nowa Biblioteka; decyzje użytkownika z 1 I 2027; PL-LIBRARY-2.48):** bez nowych kart i bez zmiany reguł.

- **Obrazy kart.** Karta bez własnego obrazu pokazuje jeden z ogólnych obrazów swojej talii, zawsze ten sam. Strona każdej karty ma obraz obok tekstu.
- **„Sojusz robotniczo-włościański” i „Radykalizm”** nie obiecują już w opisie wspólnej kampanii o ziemię ani wspólnych wieców z KPP, bo tych opcji nie ma w grze.
- **Poparcie rządu sanacji** na zakładce „Państwo” liczy też klub sanacji; wcześniej strona pisała „0 posłów popiera gabinet”.

**Z — 2.47 (poprawki po planie napraw; decyzje użytkownika z 1 I 2027, wariant A we wszystkich ośmiu; PL-CARDS-2.47):** dziesięć poprawek i osiem decyzji, bez nowych kart.

- **„Kryzys finansowy”** (`polish_event_finance_crisis`): pod rządem innym niż rząd sanacji zmieniają się stosunki z partią premiera, a przy premierze bezpartyjnym żadne; piłsudczycy reagują tylko pod rządem sanacji.
- **Szkoły mniejszości, „Polska szkoła”**: bez wiarygodności i bez głosów mniejszości (`isReform`).
- **Wybór marszałka Sejmu** (od rozdziału II): gdy rządem kieruje endecja, staje też jej kandydat; głosują na niego endecja i chadecja, a lewica i mniejszości wolą od niego Macieja Rataja.
- **Zbrojny opór** pod rządem innym niż sanacja jest łatwiejszy, gdy rządowi jest wierna mniej niż połowa wojska (do 2.46 działało to odwrotnie).
- **„Amnestia”** uprzedza o spadku wiarygodności (−2); sprawa przerywania ciąży po 1932 r. mówi to samo co ustawa; **„Złóż ofertę”** przy tworzeniu rządu podaje koszt.
- **Kasy chorych** nie przychodzą, dopóki resort Pracy ma PPS; **„Katastrofa w fabryce”** i **„Oferta robót”** nie przychodzą, gdy w rządzie zasiada endecja.
- **Pakt z Lewiatanem** (decyzja 1) zrywa tylko wywłaszczenie ziemi bez odszkodowania, a nie ostrzejsza ustawa z odszkodowaniem.
- **Szersze zasiłki** (decyzja 2): ta sama cena na karcie opieki społecznej i w odpowiedzi na kryzys kredytowy.
- **Linie** (decyzje 3 i 4): „Polonizacja” — stosunki z posłami pozostałych mniejszości −8, z endecją +3, Lewica +3; „Silniejsza prezydentura” — stosunki z Piłsudskim +4, Lewica +3, także po ogłoszeniu postulatu „Arbitraż prezydencki”.
- **Sejmowa komisja śledcza** (decyzja 5): głosuje Sejm; gdy rząd ma większość, wniosek upada i pogarszają się tylko stosunki.
- **Nasi ministrowie w rządzie sanacji** (decyzja 6): na kartach „Nowela konstytucji”, „Ten sam rząd jeszcze raz”, „Rozporządzenie o prasie” i „Rząd pułkowników” ostre potępienie oznacza wyjście z rządu (skutki jak przy cofnięciu poparcia). Na karcie „Piłsudski u ziemian” krytyka w „Robotniku” kosztuje wiarygodność (−2). Przy noweli nasi ministrowie mogą się też wstrzymać od głosu (wiarygodność −2).
- **Rozmowy zagraniczne rządu z premierem z PPS** (decyzja 7): Praga, Moskwa, Litwa, Zaolzie i traktat handlowy kosztują 1 jednostkę budżetu zamiast 1 jednostki środków partii.
- **Karta stanowiska wobec rządów sanacji** (decyzja 8) wraca raz na rok, także po odejściu z rządu albo cofnięciu poparcia na innej karcie.

**Z — 2.46 (powrót do władzy i strojenie końcowe; teksty i liczby zatwierdzone przez użytkownika 1 I 2027; PL-CARDS-2.46):** cztery nowe wydarzenia, jedna nowa strona tworzenia rządu, jedna nowa opcja.

- **„Sanacja szuka koalicjanta”** (`polish_event_sanacja_coalition`, rozdział III, zima 1930/31; historia alternatywna): gdy strajk albo opór uwolnił więźniów brzeskich, a BBWR nie ma większości. Odpowiedzi: „Przekonaj stronnictwa centrum, żeby odmówiły” (2 R; działa tym lepiej, im lepsze mamy stosunki), „Zaproponuj sanacji wspólny rząd” (Praca i drugi resort z pięciu; Lewica +12, wiarygodność −6), „Nie mieszaj się do tych rozmów” (Centrum −2). Koalicjantem może zostać chadecja (Sprawiedliwość) albo NPR (Praca), nigdy PSL „Piast”, którego przywódca był więziony w Brześciu. Partner głosuje z sanacją do następnych wyborów.
- **„Piłsudski ustępuje”** (`polish_event_sanacja_yields`): miesiąc później, gdy nikt nie wszedł do rządu, sanacja jest słaba i ma mniej niż jedną trzecią posłów. Odpowiedzi: „Utwórz rząd Centrolewu” (szeroki rząd nie wymaga kryzysu, przez rok BBWR wstrzymuje się w sprawie budżetu i dymisji, rezerwa 3 jednostek budżetu), „Odmów” (Lewica −4, wiarygodność +3). Gdy ten rząd upadnie przed majem 1935 albo nie powstanie w dwa miesiące, władzę znów bierze sanacja.
- **„Piłsudski zamyka Sejm”** (`polish_event_sejm_closed`, wariant dodany na życzenie użytkownika): w pozostałych przypadkach. Prezydent odracza obrady na trzy miesiące, policja nie wpuszcza posłów opozycji i nie można zgłaszać ustaw. Siła sanacji spada o 10, demokracja o 3, a do końca kadencji łatwiej udają się spisek narodowców i czyn rewolucyjny. Odpowiedzi: „Zwołaj posłów opozycji poza Sejmem” (1 R, Lewica −3; zebranie się odbywa i osłabia sanację o kolejne 5 albo kończy się aresztowaniami i zawieszeniem „Robotnika” na trzy miesiące), „Wezwij do strajku w obronie Sejmu” (2 R, Lewica −5, Centrum +3; wygrany otwiera Sejm), „Nie reaguj” (Centrum −2, Lewica +4).
- **„Memoriał dla prezydenta”** (`polish_event_c4_memorial`, rozdział IV): miesiąc po wygranym strajku solidarnościowym z chłopami z sierpnia 1937, gdy rządzi sanacja bez PPS, a PPS ma co najmniej 8% w sondażu. Odpowiedzi: „Zażądaj rządu przejściowego i wolnych wyborów” (Praca i Sprawy Wewnętrzne dla PPS pod premierem Kwiatkowskim; Lewica +4, tylko gdy prezydent ustąpi), „Zażądaj wolnych wyborów, ale nie wchodź do rządu” (Lewica −3; wybory prowadzi minister z sanacji, więc zostaje połowa nadużyć), „Zażądaj ustąpienia prezydenta” (zawsze odmowa; Lewica −6, stosunki z sanacją −5). Po zgodzie wybory odbywają się w trzy miesiące, bez ordynacji z 1935 r., a wojskowi próbują zamachu w 60% takich gier (karta „Wojskowi szykują zamach”).
- **„Partner nie chce premiera z PPS”** (strona `@hesitation` sceny `polish_cabinet_formation`, od rozdziału II, najwyżej raz na kadencję Sejmu): gdy proponujemy własnego premiera, największy z partnerów z centrum i wsi może się zawahać — tym rzadziej, im lepsze mamy z nim stosunki i im więcej mamy od niego posłów. Odpowiedzi: „Oddaj partnerowi Sprawy Wewnętrzne i Rolnictwo” (te z nich, których partner nie ma; Lewica +3), „Oddaj partnerowi urząd premiera” (my bierzemy dwa resorty; stosunki +5, Lewica +5), „Nie ustępuj” (Lewica −4, ryzyko zerwania rozmów). Partner, który zerwał rozmowy albo dostał urząd premiera, nie zgodzi się na premiera z PPS do następnych wyborów.
- **„Rząd Obrony Narodowej”** (`polish_event_c4_rod`): nowa opcja „Zażądaj urzędu premiera”, widoczna tylko przy co najmniej 20% w sondażu i stosunkach co najmniej 60 z sanacją, ludowcami, chadecją i NPR (Lewica +3). Gdy sanacja się zgodzi, premierem zostaje Mieczysław Niedziałkowski, a wojsko i sprawy zagraniczne zostają przy sanacji; gdy odmówi, wybieramy z pozostałych opcji.
- **Karty wojska 1936–1939**: pieniądze dla wojska uchwala cały rząd, więc karty o nich przychodzą także wtedy, gdy nasi ministrowie siedzą w rządzie innego premiera spoza sanacji.
- **Tworzenie rządu**: gdy działa parlamentaryzm, PSL „Piast”, NPR i chadecja wchodzą do rządu PPS przy stosunkach o 10 punktów niższych.

**Z — 2.45 (państwo i charakterystyki; teksty i liczby zatwierdzone przez użytkownika 1 I 2027: „1 A, 2 A, 3 A”; PL-CARDS-2.45):** jedno nowe wydarzenie, nowa strona karty Skarbu, 17 kart dalszych ciągów ustaw staje się wydarzeniami, jedna karta znika.

- **„Podatki i pożyczki”** (`polish_gov_finance`): jedna opcja „Podnieś podatki” otwiera stronę „Kto zapłaci?” z czterema podatkami: od wysokich dochodów i majątków (`progressive`), obrotowy (`broad`), gruntowy (`land_tax`, nowy) i od soli, cukru i zapałek (`indirect`). Każdy daje 2 jednostki od razu i jeszcze 1 w styczniu, a potem wygasa; na stałe zostaje tylko podatek od bogatych, którego nie wprowadza się drugi raz. Każdy kosztuje decyzję miesiąca i wyborców, którzy go płacą. Karta mówi, ile podatki dadzą w styczniu.
- **„Budżet w kryzysie”** (`polish_budget_package`): rząd podnosi podatek obrotowy; gdy PPS głosuje za, traci 0,15 punktu wśród drobnomieszczaństwa.
- **Karty resortów** nie przychodzą, gdy żadnej reformy karty nie można wybrać (`reformOpen`). Oszczędności liczą się tylko przy pustym budżecie, a odstępstwo od ośmiu godzin tylko przy niezadowoleniu przemysłowców.
- **„Fabryki stają”** (`polish_event_factories_halt`, nowe wydarzenie, kategoria 6): gdy przemysłowcy wstrzymują inwestycje, a PPS rządzi albo popiera rząd; wraca co rok, dopóki fabryki stoją. Odpowiedzi: „Zawrzyj ugodę z przemysłowcami” (rok bez nowych podatków od bogatych i bez przejmowania fabryk; Lewica +8, zaufanie robotników −2; złamana ugoda od razu zatrzymuje fabryki, a przez rok nowej nie będzie; łamie ją tylko decyzja PPS, bo rząd z nami sam nie sięga w tym czasie po podatki od bogatych, a karty ostrzegają przed taką decyzją), „Uruchom fabryki na koszt państwa” (tylko z naszymi ministrami: 2 jednostki budżetu, 2 jednostki robót przez rok, przemysłowcy +5, prawica +10), „Nie ustępuj” (Lewica −3).
- **Dalsze ciągi ustaw** (`polish_followup_*`, 17 scen): strony wydarzeń, najwyżej jedna w miesiącu, czekają na odpowiedź i przechodzą do następnego rozdziału. Najpierw przychodzą sprawy związane z porą roku albo głosowaniem, potem te, które czekają najdłużej. Sprawa, która straciła podstawę (ustawa już weszła, rząd upadł), zamyka się bez skutków. Do 2.44 były to pilne karty, które po dwóch miesiącach same brały najsłabszą odpowiedź.
- **Usunięta karta „Komuniści: PPS milczy”** (`polish_followup_passivity`, jedna odpowiedź): trzy pominięte sprawy to teraz zdanie na stronie miesiąca. Katastrofa w fabryce jest takim zdaniem, gdy rząd ma większość bez nas (zaufanie robotników −2); gdy potrzebuje naszych głosów, zostaje strona z wyborem.
- **„Monopol zapałczany”** (`polish_followup_match_monopoly`): trzecia odpowiedź „Zażądaj, by zapałki produkowało państwo”, tylko gdy rząd nie ma większości bez nas: budżet −1, a potem +1 w każdym styczniu, Lewica −3, przemysłowcy +5 (historia alternatywna).
- **„Kult zamachowca”**: trzy odpowiedzi; msza w obronie demokracji wypadła z gry.
- **Wspólne listy** (`polish_list_agreement`): lista jest na stronie, gdy stosunki z każdym partnerem wynoszą co najmniej 60 (zgoda od 75); strona nie przychodzi, gdy zostałaby na niej tylko „Własna lista PPS”.
- **Tworzenie rządu**: przy premierze z PPS karta od razu zaznacza Pracę i Sprawy Wewnętrzne; oba można oddać.
- **Strona miesiąca** mówi, ile dały podatki za rok, kiedy rząd bez PPS wydał nadwyżkę, kiedy przemysłowcy wznowili inwestycje i kiedy złamaliśmy ugodę.

**Z — 2.43 (poparcie, które może spadać; teksty i liczby zatwierdzone przez użytkownika 1 I 2027, bez trzeciej groźby frakcji; PL-CARDS-2.43):** bez nowych kart.

- **„Kampania”** (`polish_party_campaign`): zysk mniejszy o jedną czwartą i malejący do zera przy 60% poparcia w grupie (`CAMPAIGN_GAIN`, `CAMPAIGN_CEILING`, wspólne z kampanią prasową karty „Prasa”); druga kampania w ciągu pół roku daje 60%, trzecia 35%, każda następna 20%, niezależnie od tematu (`campaignTiredness`), co mówi dopisek we wstępie: „W ostatnim półroczu prowadziliśmy już kampanię, więc następna przekona mniej ludzi.” Strata wśród zrażonych zawsze pełna. Nowi zrażeni: drobnomieszczaństwo („Praca i płace”, „Praca i zasiłek dla bezrobotnych”), polscy chłopi i polskie drobnomieszczaństwo („Równe prawa narodowości”). Prawica +3 („Ziemia dla chłopów”, „Równe prawa narodowości”), niezadowolenie piłsudczyków +2 i stosunki z sanacją −2 („W obronie Republiki”), stosunki z partią cudzego premiera −3, gdy siedzimy w jego rządzie (`issueReactions`). Przez rok po konstytucji uchwalonej wbrew prawu „W obronie Republiki” jest silniejsza (`unlawfulConstitution`).
- **Stały ubytek wyborców** (`PRESSURE`, `settlePressure`): miesięcznie 0,3% naszych wyborców w demokracji, 0,8% pod sanacją w rozdziale II i przy rządzie prawicy z nami, 1,2% pod sanacją od rozdziału III; robotnicy o 30% wolniej, o połowę więcej po trzech miesiącach bez kampanii, naszej ustawy lub reformy i wygranego strajku, związki i TUR zatrzymują najwyżej połowę. Strona miesiąca podaje przyczynę, gdy się zmienia, i w każdym styczniu.
- **Zmęczenie radykalizmem** (`rules.sharpAct`): 2 punkty za strajk polityczny, walkę uliczną i zbrojny opór, 1 za groźbę, wspólny pochód z komunistami, ostre hasło, Milicję przeciw wiecom prawicy i linię „rady robotnicze”. Powyżej 3 punktów w roku (5 przy bezrobociu ponad 20%) każdy następny zraża część inteligencji, chłopów i drobnomieszczaństwa. Opcje, które przekroczą granicę, mają zdanie: „W ostatnim roku sięgaliśmy już po ostre środki, więc zrazimy część inteligencji, chłopów i drobnomieszczaństwa.” Karty: „Aresztowania” (`polish_event_brest`, `polish_event_legal_arrests`), `polish_event_c4_fraud`, `polish_event_c4_right_law`, `polish_event_right_precedent`, `polish_event_sejm_sabres`, trzy ustawy prawicy ze ścieżki L, `polish_event_right_rallies`, `polish_event_mayday`, `polish_event_kpp_letter`, `polish_event_centrolew_congress`, `polish_event_lsi_congress`, `polish_event_lsi_vienna`, `polish_event_c4_strikes`, `polish_event_sanacja_demand`, strona strajku, „Jakiej władzy chcemy” i „Współpraca z KPP”.
- **„Część frakcji grozi odejściem”** (`polish_event_faction_split`): spełnione żądanie obniża niezadowolenie frakcji do 30 i podnosi niezadowolenie przeciwnej o 8 (`DEMAND`, `DEMAND_RIVAL`); najwyżej dwie groźby jednej frakcji w rozdziale.
- **Zmiana kursu** (`COURSE`, `courseChange`): druga zmiana stosunku do rządu w ciągu dwóch lat kosztuje 3 punkty wiarygodności, każda następna 6; dopisek na karcie „Stosunek do rządów Piłsudskiego” i na stronie żądania frakcji.
- **Karty ustaw:** opcja niepodejmowania sprawy ma jedną stratę obok zysku (`skipSentence`): zaufanie −2 tych, których sprawa dotyczy, a przy nadzorze nad wojskiem wiarygodność −2.
- **Biblioteka:** nowy akapit „Stały ubytek wyborców” i zdanie o zmianie stosunku do rządu przy wiarygodności.

**Z — 2.09 (decyzje użytkownika z 26 XII 2026: L1A, L2A, L3A z jego uwagą, L4, F1A–F6A, P1A z jego uwagą, P2, P3B, P4A, S1A, S2, S3B i S4A; konspekt rozdziałów III–IV, §5, „Wdrożone w 2.09”):** trzy wydarzenia rozdziału III. „Ludowcy się jednoczą” (`polish_event_peasant_unity`, kategoria 5) przychodzi od III 1931, gdy żadna z partii ludowych nie rządzi ani nie popiera rządu, PPS ma mniej niż 50 posłów, jest w opozycji, szła do ostatnich wyborów z „Wyzwoleniem” i ma z nim stosunki co najmniej 75: „Nie przeszkadzamy ludowcom w zjednoczeniu” (Koszt: 0 jednostek środków; powstaje Stronnictwo Ludowe, niezadowolenie Lewicy PPS spada o 2) albo „Proponujemy „Wyzwoleniu” wejście do PPS” (Koszt: 0 jednostek środków; jego posłowie przechodzą do naszego klubu i tworzą frakcję „Chłopi”, PPS przejmuje dwie trzecie jego wyborców, a „Piast” resztę, 15% naszych wyborców wśród robotników odchodzi do KPP, a „Piast” działa dalej sam). W innym razie Stronnictwo Ludowe powstaje samo, z wiadomością na stronie miesiąca; ma jeden klub, jedną listę i jedne stosunki z PPS (na starcie średnia ważona mandatami), a do czynu rewolucyjnego przyłącza się przy stosunkach co najmniej 70; po wejściu „Wyzwolenia” do PPS wieś zawsze idzie z nami. „Lewiatan proponuje pakt” (`polish_event_industrial_pact`, kategoria 6; decyzje P5A i P6A z uwagami użytkownika z 27 XII 2026) przychodzi w każdym miesiącu rozdziału III do PPS w opozycji z działającym reformizmem, bez naszego strajku od 12 miesięcy, gdy naszym głównym przeciwnikiem nie są obrońcy kapitału i wielkiej własności ziemskiej, nasz plan na kryzys to nie „Gospodarka planowa”, a w ostatnich 5 latach PPS nie wniosła w Sejmie ani w rządzie antykapitalistycznej inicjatywy (podatek od bogatych, za którym stoimy, nasz projekt ustawy o podatku progresywnym, wywłaszczeniu ziemi bez odszkodowania albo kontroli publicznej zakładu, nasze rady zakładowe albo uspołecznienie górnictwa); po odmowie wraca jeszcze raz, najwcześniej po roku: „Zawieramy pakt z Lewiatanem” (Koszt: 0 jednostek środków; co pół roku 2 jednostki środków, stosunki z narodowcami i „Piastem” +5, niezadowolenie Lewicy PPS i chłopów z PPS wzrasta o 5, co miesiąc 0,5% naszych wyborców wśród robotników odchodzi do KPP; pakt zrywa się z wiadomością po naszym strajku politycznym, solidarnościowym, powszechnym albo strajku wielu branż, po wyborze planu „Gospodarka planowa” albo jego kroku „Rady robotnicze w przejętych zakładach”, po przejęciu upadających zakładów w kryzysie finansowym, po naszej nowej antykapitalistycznej inicjatywie i po czynie rewolucyjnym, decyzja użytkownika z 27 XII 2026; póki pakt trwa, karta ustawy o podatku progresywnym, opcje wywłaszczenia ziemi bez odszkodowania na karcie reformy rolnej oraz karty Skarbu, Przemysłu i Demokracji gospodarczej mówią, że Lewiatan zerwie pakt) albo „Odrzucamy pakt” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS spada o 3, 5% wyborców KPP wśród robotników wraca do nas). „Śluby cywilne i rozwody” (`polish_event_marriage_law`, kategoria 6) przychodzi raz od X do XII 1931 pod każdym rządem, chyba że PPS ma ministerstwo Sprawiedliwości: „Popieramy całą reformę” (Koszt: 0 jednostek środków; stosunki z Kościołem −5, z chadecją −5, niezadowolenie Lewicy PPS spada o 3), „Popieramy tylko śluby cywilne, bez rozwodów” (Koszt: 0 jednostek środków; Kościół −2, chadecja −1, niezadowolenie Centrum PPS spada o 2) albo „Nie zabieramy głosu” (Koszt: 0 jednostek środków; niezadowolenie Lewicy PPS wzrasta o 3), jednakowo przy każdej linii wobec Kościoła (PL-CARDS-2.09).

Wydarzenia z 17.3, sceny B i C po rewizjach (17.13–17.14), reakcje E i sekwencja F (17.15, 16.8) oraz sceny informacyjne G. Mają nagłówek wydarzenia. Kategorię kolejki podajemy według 4.5. Siedem kategorii, które katalog najpierw sam wywnioskował z opisu 4.5, użytkownik zatwierdził w 0.39; referencja zapisuje je w 4.5.

**Status partii:** przejrzana przez użytkownika 26 IX 2026; wszystkie pytania rozstrzygnięte w 0.38 (referencja 23.11).

### 9.1. Kryzys gabinetowy 1922 — `opening.cabinet_1922`

**Z — 1.89 (uwagi użytkownika z 13 XII 2026):** pierwsza strona mówi tylko „PPS jest w opozycji.” i „Od 1921 roku obowiązuje w Polsce konstytucja marcowa, która daje dużą władzę Sejmowi…”.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Wydarzenie otwierające obowiązkowe formowanie gabinetu (B1) | Z |
| Wyzwalacz | Rzeczywista dymisja albo utrata zdolności gabinetu. W scenariuszu: spór Naczelnika z Ponikowskim, gdy nie ma kompromisu utrzymującego gabinet (17.16.3) | P |
| Okno | Przed XI 1922; w scenariuszu VI–VII 1922 | H / P |
| Kolejka | Kategoria 2 z 4.5: sukcesja instytucji (Z — 0.39) | Z |
| Powtarzalność | Jedna sprawa na upadek gabinetu | P |
| Koszt odpowiedzi | 0 T, jak obowiązkowe formowanie | P |
| Bez odpowiedzi | Jedna odpowiedź „Przejdź do formowania gabinetu” (od 0.72); wybór PPS, w tym opozycja, zapada w karcie 7.1 (8.7, 8.8) | Z |
| Zapisuje | `Negotiation` z `context.reason=cabinet_fall`; `S.cabinet_crisis` | P |
| Odczytują | Formowanie gabinetu (7.1 katalogu) | P |
| Co zostaje po karcie | Jedna sekwencja formowania, bez czwartej odpowiedzi o ustępstwie | Z |
| Obecny kod | `source/scenes/polish_event_cabinet_1922.scene.dry` i `source/rules/polish_politics.js` (etap 7, 0.48): spór VI 1922, dymisja urzędującego gabinetu Ponikowskiego; od 0.72 jedna odpowiedź prowadząca do obowiązkowego formowania w `source/scenes/polish_cabinet_formation.scene.dry`, które zaczyna od domyślnej oferty (Śliwiński z poparciem PPS z zewnątrz) | K |
| Źródła i testy | 17.3, 17.13, 17.16.3, 8.7, 8.8; test „B1/B2” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Przejdź do formowania gabinetu (`formation`; od 0.72) | — | Wejście do sekwencji 8.8 z domyślną ofertą; tam PPS wybiera kandydata Piłsudskiego (Śliwiński), kandydata kompromisu (Nowak), inny gabinet albo opozycję | Porażka otwiera ocenę następnej wykonalnej oferty; przy opozycji inni tworzą wykonalny gabinet (8.7) | Z / P |

H: oś gabinetów Ponikowski — próba Śliwińskiego — Nowak według `PL-1922-1926-CABINETS` (8.7).

**Otwarte pytania:** brak.

### 9.2. Krytyka parlamentu przez Piłsudskiego — `politics.pils_parliament_criticism`

**Z — 1.86 (uwaga użytkownika i decyzja 2A z 13 XII 2026):** „Parlament trzeba zreformować” i „Nie reaguj” to jedna opcja, „Nie wchodź w spór: parlament trzeba usprawnić”, ze skutkami dawnej reformy (Centrum −2 sprzeciwu, stosunki z Piłsudskim bez zmian). W rozdziale II na ścieżce S, gdy rządzi obóz Piłsudskiego, karta pyta, czy PPS staje po stronie Sejmu, czy rządu: „Broń praw Sejmu wobec rządu” (skutki dawnej obrony) i „Stań po stronie rządu w sporze z Sejmem” (skutki dawnego poparcia i Lewica PPS +3 sprzeciwu). Odpowiedź „silent” zostaje w regułach dla starych zapisów (PL-CARDS-1.86).

**Z — 1.69 (decyzja użytkownika 4A z 9 XII 2026):** w grze od lipca 1922 wystąpienie z 1922 roku przychodzi we wrześniu 1922 (w tym miesiącu najpierw karta wspólnej listy) i można na nie odpowiedzieć do listopada 1922; gra od stycznia 1922 zachowuje miesiąc sporu. Uproszczenie gry (PL-CARDS-1.69).

**Z — 1.66 (decyzja użytkownika 2 z 5 XII 2026):** to znów wydarzenie na ekranie (kolejka wydarzeń, kategoria 6), jak w 0.38–0.55, a nie karta talii „Parlament” z terminem. Przychodzi raz na każde zapisane wystąpienie, także w miesiącu otwarcia (VII 1922), bo pierwsza strona gry przechodzi przez rozliczenie, które przed pierwszą akcją nie zamyka miesiąca. Ma trzy dotychczasowe odpowiedzi i nową „Nie reaguj” (Koszt: 0; od razu zapisuje milczenie i nic więcej nie zmienia). Żadna odpowiedź nie zużywa decyzji miesiąca. Boty milczą, jak dotąd. Lista kart z terminem jest pusta.

**Z — 1.05 (decyzja 1A audytu kart wydarzeń):** w VII 1923 karty krytyki nie ma; jest wydarzenie „Piłsudski odchodzi” (`politics.pils_departure`) z dwiema odpowiedziami. Nowe karty pilne „Konkordat” (Sejm albo rząd, II–III 1925) opisuje referencja 17.13. Referencja 10.7.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Od 0.56 karta czasowa talii „Parlament” (wcześniej wydarzenie); jedna odpowiedź na ID wystąpienia (B2) | Z |
| Wyzwalacz | Zapisane wystąpienie Piłsudskiego i aktualny spór; od 0.56 także otwarty kryzys gabinetowy od 1923, najwyżej raz na 6 M | P |
| Okno | Od 1922; od 0.56 każda karta 3 M od wystąpienia | P |
| Kolejka | Kategoria 6 z 4.5: tło (Z — 0.39) do 0.55; od 0.56 poza kolejką — karta talii „Parlament” | Z |
| Powtarzalność | Nowe ID wystąpienia to nowa sprawa; wczytanie nie dodaje drugiego wpisu | Z |
| Koszt odpowiedzi | Od 0.56 akcja miesiąca, czyli 1 T (wcześniej 0 T) | P |
| Bez odpowiedzi | Od 0.56 po 3 M milczenie: wpis `stance_silence` w dzienniku 15.2 z wagą 0, bez innych skutków (wcześniej odpowiedź obowiązkowa, Z — 0.38) | Z |
| Zapisuje | `response` w wydarzeniu; wpis dziennika instytucjonalnego 15.2 (`stance_criticism` albo `stance_defense`) | Z |
| Odczytują | Autorytet Sejmu (15.2), frakcje (10.1), relacja z Piłsudskim | P |
| Co zostaje po karcie | Wpis dziennika na 12 M; nie nadpisuje `pils_influence` ani `form_of_power` | Z |
| Obecny kod | `source/scenes/polish_event_pils_criticism.scene.dry` i `source/rules/polish_politics.js` (etap 7, 0.48): jedna obowiązkowa odpowiedź na zapisane wystąpienie (spór 1922, sprawa wojskowa 1925), wpis dziennika 15.2. Od etapu 8 (0.49) sprawa wojskowa otwiera się w VII 1923 (badania 8f), a wystąpienie z 1922 r. dotyczy prawa powoływania rządu. Od 0.56 karta talii „Parlament” z prawdziwym cytatem bez daty, coraz ostrzejszym (`PolishPolitics.QUOTES`) | K |
| Źródła i testy | 10.7, 15.2, 17.3, 17.13; testy „Dwie decyzje Piłsudskiego”, „Autorytet z dziennika”, „Bez bezpośredniego zapisu”, „B1/B2”, „Karta B2”, „Milczenie i kolejne wystąpienia B2”, „Sprzeczność odpowiedzi B2” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Poprzeć krytykę parlamentaryzmu | — | Relacja z Piłsudskim +4; Piłsudczycy −3, Centrum +5 sprzeciwu. Przy linii `form_of_power=parliamentarism` ostrzeżenie przed zatwierdzeniem i Centrum dodatkowo +3 | Wpis `stance_criticism`: autorytet −2 przez 12 M | Z / P |
| Bronić parlamentu i legalnej zmiany rządu | — | Relacja −4; Piłsudczycy +5, Centrum −3 sprzeciwu | Wpis `stance_defense`: autorytet +1 przez 12 M; możliwa kampania obrony instytucji | Z / P |
| Parlament należy reformować, aby działał skuteczniej | — | Bez zmiany relacji; Centrum −2 sprzeciwu | Wspiera linię reform; nie tworzy projektu, ścieżki ani postępu ustawy | Z / P |

Trwałej linii przeczy tylko poparcie krytyki przy linii parlamentaryzmu (Z — 0.38). Inne połączenia nie są sprzeczne, np. poparcie wpływu Piłsudskiego z obroną parlamentu albo linia rad robotniczych z poparciem krytyki. Obrona i reforma nigdy nie dają sporu o wiarygodność. Treść przypisana historycznej osobie wymaga źródła; scena syntetyczna ma P.

**Otwarte pytania:** brak.

### 9.3. Wybory do Sejmu 1922 — `election.sejm_1922`

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Sekwencja bez decyzji gracza; wynik G6 | Z |
| Wyzwalacz | Termin pierwszych wyborów | H |
| Okno | XI 1922 | H |
| Kolejka | Kategoria 3 z 4.5: wybory i prawnie ustalone głosowania | Z |
| Powtarzalność | Jednorazowe; ponowne wejście z tym samym ID nic nie dopisuje | P |
| Koszt odpowiedzi | Brak decyzji | — |
| Bez odpowiedzi | — | — |
| Zapisuje | Jeden rekord w `Q.sejm_results` ze `status=certified`; kluby; Senat metodą `sejm_proxy_v1` | K / P |
| Odczytują | Wybór marszałka (7.8 katalogu), prezydenta (7.9 katalogu), formowanie gabinetu (7.1 katalogu), D1 (7.2 katalogu) | P |
| Co zostaje po karcie | Niezmienny zapis parlamentu; zmiany tylko przez transfery klubów | P |
| Obecny kod | `source/scenes/sejm_election.scene.dry`, `source/scenes/sejm_election_result.scene.dry` i `source/rules/polish_institutions.js`: 444 mandaty, oddzielone sondaże, `status=certified`, kluby i Senat `sejm_proxy_v1` (etap 2) | K |
| Źródła i testy | 6.1, 6.3, 6.4, 17.3, 17.15; testy „Mandaty”, „Zamrożony wynik”, „Senat” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Sekwencja bez wyboru | — | Zamknięcie list → preferencje i frekwencja → mandaty → niezmienny wynik | Wybory urzędów i formowanie gabinetu | Z |

**Otwarte pytania:** brak.

### 9.4. Zagrożenie prezydenta — `presidency.security_crisis`

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Rozliczenie automatyczne, bez menu (B3) | Z |
| Wyzwalacz | Konkretna rozpoznana groźba w profilu treści, po wyborze prezydenta | P |
| Okno | Po wyborze prezydenta | P |
| Kolejka | Kategoria 2 z 4.5: sukcesja (Z — 0.39) | Z |
| Powtarzalność | Jedna sprawa na zagrożenie | P |
| Koszt odpowiedzi | Brak decyzji | — |
| Bez odpowiedzi | — | — |
| Zapisuje | Wynik zagrożenia; przy zabójstwie wakat i sukcesja | P |
| Odczytują | Mobilizacja po zabójstwie (9.5 katalogu); sukcesja (7.3) | P |
| Co zostaje po karcie | Wakat obsługuje marszałek bez osobnej sceny (C9) | Z |
| Obecny kod | `source/scenes/polish_presidential_sequence.scene.dry` i `source/rules/polish_politics.js` (etap 7, 0.48): rozliczenie bez menu w sekwencji prezydenckiej; decyzja 2B etapu 7 — wybór Narutowicza kończy się zabójstwem, bez modelu ochrony; sprawa instytucjonalna, przemoc +10, wakat marszałka | K |
| Źródła i testy | 17.3, 17.13, 7.3; testy „B3/B4”, „Mobilizacja i kult” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Sekwencja bez wyboru | — | Automatyczne rozliczenie zagrożenia i wcześniej wykonanej ochrony | Sam wybór kandydata lewicy nie wywołuje zabójstwa | Z |

H: zamach na Narutowicza to historyczna gałąź; inne ofiary wymagają osobno opracowanego, oznaczonego przebiegu.

**Otwarte pytania:** brak.

### 9.5. Mobilizacja po zabójstwie prezydenta — `presidency.assassination_response`

**Z — 1.72 (decyzja użytkownika z 10 XII 2026):** za kampanię w obronie demokracji z ostatnich 12 miesięcy liczy się też kampania tematyczna „W obronie Republiki”; notatka o złamanym słowie Lewicy nazywa ostatnią z tych kampanii („Ponieważ niedawno prowadziliśmy kampanię „W obronie Republiki”, …”). Skutek bez zmian (sprzeciw Lewicy +3).

**Z — 1.70 (decyzje użytkownika 6A, 7A i 8A z 10 XII 2026):** dolne zdanie karty brzmi „Teraz musimy zdecydować, jak PPS odpowie na zabójstwo prezydenta.”, a górne, o marszałku Sejmu, zostaje. Opis „Powściągliwości” kończy się na „…nie wzywając ludzi na ulice.”; zdanie „Ponieważ niedawno prowadziliśmy kampanię w obronie demokracji, Lewica PPS uzna to za złamane słowo (+3).” karta dodaje sama tylko wtedy, gdy w ostatnich 12 miesiącach była kampania o temacie obrony demokracji. Wynik mówi „PPS potępia zabójstwo i wzywa do spokoju, ale nie wyprowadza ludzi na ulice. Następcę prezydenta wybierze Zgromadzenie Narodowe.”, a po takiej kampanii także „Lewica partii liczyła na wielką manifestację, więc jest niezadowolona.”; sprzeciw Lewicy +3 bez zmian.

**Z — 1.67 (decyzja użytkownika 5 z 5 XII 2026):** wynik odwetu mówi: „Pozwalamy Milicji odpowiedzieć siłą (0,5 jednostki środków). Centrum PPS uważa to za awanturnictwo: jego sprzeciw rośnie (+8).”, a przy starciu: „Milicja starła się z bojówkami prawicy. Przemoc uliczna rośnie, a prokuratura wszczyna śledztwo przeciw Milicji.” oraz „Rząd zakazuje działalności Milicji.”, gdy represyjny rząd wydał zakaz. Starcie na zgromadzeniu w obronie demokracji: „Na zgromadzeniu dochodzi do starcia. Przemoc uliczna rośnie, prokuratura wszczyna śledztwo w sprawie starcia, a demokracja nic nie zyskuje.” Skutki bez zmian.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Jedna decyzja PPS (B4) | Z |
| Wyzwalacz | Potwierdzona śmierć w wyniku zamachu w zakończonym `presidency.security_crisis`, po obsłużeniu wakatu | Z |
| Okno | Po zabójstwie | P |
| Kolejka | Kategoria 5 z 4.5: warunkowy kryzys, po sukcesji (Z — 0.39) | Z |
| Powtarzalność | Jednorazowe | P |
| Koszt odpowiedzi | 0 T; koszty wybranego narzędzia w R | P |
| Bez odpowiedzi | Odpowiedź obowiązkowa (17.9) | Z |
| Zapisuje | Wybór i wskazane organizacje w `EventRun.payload` | P |
| Odczytują | Kampania (5.3), demokracja (15.2), test starcia (17.5) | P |
| Co zostaje po karcie | Kampania, ewentualny epizod przemocy i sprawa odpowiedzialności | P |
| Obecny kod | `source/scenes/polish_event_assassination_response.scene.dry` i `source/rules/polish_politics.js` (etap 7, 0.48): trzy odpowiedzi po obsłużeniu wakatu, przed drugim głosowaniem Zgromadzenia Narodowego; test starcia zgromadzenia i przemoc organizacji PPS tylko po wykonanym starciu | K |
| Źródła i testy | 17.6, 17.5, 17.13, 13.4; testy „B3/B4”, „Zdarzenia demokracji”, „Mobilizacja i kult” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Masowa obrona republiki | brak uzgodnionej linii związku i działającej prasy | −1 R kampanii; ochrona opcjonalnie −0,5 R | Kampania o demokracji w objętych komórkach; pokojowe zgromadzenie: demokracja +2 raz | Z / P |
| Powściągliwość i skupienie na legalnej sukcesji | — | 0 R | Lewica +3 sprzeciwu, jeśli PPS obiecała publiczną mobilizację | Z / P |
| Zezwolić Milicji na odwetową konfrontację | brak zdolnych, przydzielonych członków | −0,5 R; `pps_authorizes_confrontation` | Centrum +8 sprzeciwu bez wewnętrznej zgody; ryzyko i epizod z 17.5 | Z / P |

Ta sama Milicja nie chroni kilku miejsc przed etapem AS; AS chroni do trzech (13.4).

**Otwarte pytania:** brak.

**Z — 0.79 (uwaga 6 użytkownika z 14 X 2026):** tytuł „Po zabójstwie prezydenta”, a wynik mówi prostymi zdaniami, co PPS zrobiła, co się stało i ile to kosztowało (referencja 17.6).

### 9.6. Kult Niewiadomskiego — `society.niewiadomski_cult`

**Z — 1.95 (decyzja użytkownika 1A z 14 XII 2026):** opcja rozbicia nabożeństwa mówi pełnymi zdaniami: „Centrum PPS protestuje przeciw rozbijaniu nabożeństw, więc jego niezadowolenie wzrasta (+8)”, „Część katolickich chłopów i drobnomieszczan odwraca się od PPS” i „Milicja przerywa nabożeństwo bez poważnej przemocy: nikt nie zostaje ranny, a prokuratura nie wszczyna śledztwa, ale skandal zostaje”. W całej grze zamiast „sprzeciw +N” i „sprzeciw X rośnie” jest „niezadowolenie X wzrasta (+N)”, także na pasku bocznym („Niezadowolenie w partii”) i w Bibliotece.

**Z — 1.89 (uwaga użytkownika z 13 XII 2026):** opcja nazywa się „Potęp kult”: „Potępiamy kult zamachowca, ale nie wchodzimy w konflikt z Kościołem”, ze stosunkami z Kościołem (+2) i chadecją (+1).

**Z — 1.72 (decyzja użytkownika z 10 XII 2026):** za kampanię w obronie demokracji z ostatnich 12 miesięcy liczy się też kampania tematyczna „W obronie Republiki”; notatka o złamanym słowie Lewicy nazywa ostatnią z tych kampanii („Ponieważ niedawno prowadziliśmy kampanię „W obronie Republiki”, …”). Skutek bez zmian (sprzeciw Lewicy +3).

**Z — 1.70 (decyzja użytkownika 8A z 10 XII 2026):** opis „Nie angażuj naszych organizacji” kończy się na „PPS nie zabiera głosu w sprawie nabożeństw.”; zdanie „Ponieważ niedawno prowadziliśmy kampanię w obronie demokracji, Lewica PPS uzna milczenie za złamane słowo (+3).” karta dodaje sama tylko po takiej kampanii w ostatnich 12 miesiącach. Skutek bez zmian.

**Z — 1.67 (decyzje użytkownika 6A, 7 i 8 z 5 XII 2026):** opis „Potęp kult” nie ma zdania o chadecji (premia +2 w wyniku zostaje); „Rozbij nabożeństwa”: „Koszt: pół jednostki środków. Milicja przerywa nabożeństwa ku czci zamachowca, co oburzy Centrum PPS (+8), chadecję i katolickich wyborców.”; „Nie angażuj”: „Koszt: 0 jednostek środków. PPS nie zabiera głosu w sprawie nabożeństw. Jeśli w ostatnim roku prowadziliśmy kampanię w obronie demokracji, Lewica PPS uzna milczenie za złamane słowo (+3).” Wynik starcia przy rozbijaniu mówi o przemocy ulicznej, śledztwie przeciw Milicji i ewentualnym zakazie. Skutki bez zmian.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Jedno nazwane wydarzenie (B5) | Z |
| Wyzwalacz | Historyczna gałąź zabójstwa Narutowicza przez Niewiadomskiego i konkretne publiczne wydarzenie upamiętniające sprawcę; zwykłe nabożeństwo nie wystarcza. Od etapu 8 (0.49) jest nim pogrzeb na Powązkach 6 II 1923 (`PL-NIEWIADOMSKI-CULT-1923`) | H |
| Okno | Od II 1923, po egzekucji 31 I 1923 (etap 8, badania 8f) | H |
| Kolejka | Kategoria 6 z 4.5: tło (Z — 0.39) | Z |
| Powtarzalność | Jednorazowe, bez corocznego powtarzania | Z |
| Koszt odpowiedzi | 0 T | P |
| Bez odpowiedzi | — | — |
| Zapisuje | Stanowisko w `EventRun.payload` | P |
| Odczytują | Kampania (5.3), demokracja (15.2), `uncontrolledPressure` (17.4) | P |
| Co zostaje po karcie | Ewentualna kampania albo spór o posłuch | P |
| Obecny kod | `source/scenes/polish_event_niewiadomski_cult.scene.dry` i `source/rules/polish_politics.js` (etap 7, 0.48; etap 8, 0.49): jedna uroczystość od II 1923 w gałęzi zabójstwa Narutowicza: pogrzeb na Powązkach 6 II 1923 (badania 8f); msza tylko przy zgodzie gospodarza | K |
| Źródła i testy | 17.7, 17.13, 17.4; testy „Msza B5”, „Rozbicie nabożeństwa B5”, „Mobilizacja i kult” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Potępić kult i nakazać niezakłócanie nabożeństwa | — | 0 R; instrukcja dla Milicji | Centrum −3 sprzeciwu przy uzgodnionej linii; PSChD +2 relacji tylko przy wspólnym potępieniu przemocy; niski posłuch może zostawić niekontrolowaną konfrontację | Z / P |
| Zorganizować mszę w intencji obrony demokracji (`democracy_mass`; do 2.44, usunięta w 2.45) | brak zgody duchownego albo gospodarza, miejsca albo zaplecza PPS | −1 R organizacji | Kampania demokratyczna w objętych komórkach; po wykonaniu demokracja +2 raz. Odmowa gospodarza: bez premii i kosztu | Z / P |
| Rozbić nabożeństwa siłami Milicji (`disrupt`, od 0.59) | Milicja objęta zakazem, pusta albo zajęta; brak 0,5 R | −0,5 R; Centrum +8 sprzeciwu; chadecja −5; PPS −1 pp wśród chłopów i drobnomieszczaństwa | Zatwierdzona konfrontacja jak odwet z B4: starcie to poważna przemoc i sprawa przeciw organizacjom PPS, za rządu represyjnego zakaz Milicji | Z / P |
| Nie angażować organizacji | — | 0 R | Lewica +3 tylko przy złamanej obietnicy publicznej odpowiedzi | Z / P |

H: istnienie kultu; konkretna miejscowość, nabożeństwo i uczestnicy wymagają profilu źródłowego (B). Msza to alternatywa gry zaproponowana przez użytkownika, nie teza historyczna. Rozbicie nabożeństw (0.59) też jest alternatywą gry; źródła notują kilkutysięczny marsz PPS z wybitymi szybami i starciem w Krakowie wieczorem 10 II 1923, po nabożeństwie (`PL-NIEWIADOMSKI-CULT-1923`), a rozbijanie samych nabożeństw przez Milicję jest TBD — historical research required.

**Otwarte pytania:** brak.

### 9.7. Współpraca z komunistami podczas strajku — `society.strike_communist_cooperation`

**Z — 1.69 (decyzja użytkownika 3O z 10 XII 2026):** osobne wydarzenie „Komitety bezrobotnych” (`party.unemployed_committees`, scena `polish_event_unemployed_committees`, kategoria 5) przychodzi raz w rozdziale I, w pierwszym zimowym miesiącu (XII–III) od XII 1925, albo od XII 1924, gdy bezrobocie w grze sięga 8%. Komuniści zakładają komitety bezrobotnych, żądają zasiłków dla wszystkich, wstrzymania eksmisji i wypłat pod kontrolą bezrobotnych i wzywają nasze związki do wyjścia z urzędowego komitetu pomocy. Odpowiedzi nie zużywają decyzji miesiąca: „Wejdź do komitetów bezrobotnych” (KPP +5, zaufanie związków przemysłu +4, Lewica −3, Centrum +4, przemoc uliczna jak lokalny incydent, prawica +3, radykalizm +1), „Zostań w komitecie pomocy i wnieś żądania bezrobotnych do Sejmu” (1 jednostka środków; związki przemysłu +2, mały zysk wśród robotników), „Odetnij się od komitetów komunistów” (KPP −4, Centrum −2, Lewica +3) i „Nie rób nic” (związki przemysłu −2, Lewica +2). Liczby to wartości gry (P); źródło: PL-CARDS-1.69 (Wachowska 1981).

**Z — 2.05 (decyzja użytkownika 1A z 20 XII 2026):** wydarzenie wraca raz w rozdziale III, w pierwszym miesiącu od XII 1931 do III 1932, z tymi samymi odpowiedziami i skutkami; zapis `S.actors.communist_cooperation.unemployed_committees_c3` jest osobny od zapisu rozdziału I, a kolejka liczy je po roku rozdziału (`keyed_by: chapter_year`). Źródło: PL-CARDS-2.05.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Krok odpowiedzi w sprawie strajku (B9) | Z |
| Wyzwalacz | Trwa albo jest przygotowany konkretny strajk, komuniści w nim działają, a PPS może odpowiedzieć | Z |
| Okno | Każdy rzeczywisty strajk, także 1923 i Kraków | Z |
| Kolejka | W sekwencji strajku: po wyborze celu protestu, przed obliczeniem uczestnictwa (17.5) | Z |
| Powtarzalność | Raz na `strike_id`; ponowne otwarcie tego samego strajku nie tworzy kolejnych sukcesów | Z / P |
| Koszt odpowiedzi | 0 T; fundusz i ochrona rozliczane raz w sprawie strajku | P |
| Bez odpowiedzi | — | — |
| Zapisuje | `Strike.communist_cooperation`; `TrialRecord` (`mode`, `terms`, `partner_response`, `ended_as_agreed`, `result`) | P |
| Odczytują | Dyscyplina KPP, nacisk `crediblePressure`, niekontrolowany udział | P |
| Co zostaje po karcie | Rekord próby: pełna +5, lekka +2, naruszenie −5; brak współpracy nie jest nieudaną próbą | P |
| Obecny kod | Krok współpracy w `polish_strike_steps` (scena usunięta w 2.41) (etap 6, 0.47): pełna współpraca, ograniczona koordynacja albo brak; jeden zapisany rzut dyscypliny i jeden `TrialRecord`, wynik próby przy końcu strajku. Reguły w `source/rules/polish_unions.js` i `source/rules/polish_party.js`. Od etapu 8 (0.49) cel KPP to `structural`, więc pełna współpraca wymaga żądań szerokich albo politycznych | K |
| Źródła i testy | 9.6, 9.5, 17.5; testy „Dyscyplina KPP”, „Akceptacja a KPP”, „Granice dyscypliny”, „Komuniści”, „Współpraca i eskalacja” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Pełna współpraca (`full`) | kontakt nieotwarty; relacja <30; brak wspólnych żądań i reguł zakończenia | Wspólny komitet; porozumienie wiąże cały wkład partnera | Centrum +5, gdy `pps_internal_acceptance` <60; dyscyplina KPP `clip((relacja + zgodność celu)/200, 0,10, 0,90)` | Z / P |
| Lekka koordynacja (`limited`) | relacja <20; brak wspólnego ograniczonego żądania | Porozumienie wiąże połowę wkładu partnera | Centrum +2, gdy akceptacja <60; Lewica +3 tylko przy wcześniejszej obietnicy pełnej współpracy | Z / P |
| Brak współpracy (`none`) | — | PPS zachowuje własne żądania i kierownictwo protestu | Złamana wcześniejsza obietnica współdziałania: zwykły konflikt | Z / P |

Cel partnera zapisuje profil wydarzenia. Od etapu 8 (0.49) jest nim `structural` (profil `kpp_goal_1922_1926`; badania 8f, `PL-KPRP-GOALS-1923`), wcześniej wartość testowa `broad`.

**Otwarte pytania:** brak.

### 9.8. Strajki 1923 i Kraków — `society.strike_1923`

**Z — 1.04 (decyzja 2A audytu kart wydarzeń):** scena wyłączona od 0.87 (`view-if: false`); zostaje w plikach. Referencja 17.5.

**Z — 0.87 (decyzja 3A):** wydarzenie zniknęło z gry; sprawę płacową otwiera karta sporu (5.10), a reakcja władz i Kraków działają jak niżej. Scena zostaje w plikach z view-if false.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Jedna karta odpowiedzi PPS; reakcja państwa w tym samym rekordzie (B8+B10). Nazwane `society.krakow_1923` jest kontekstem tej samej sprawy | Z |
| Wyzwalacz | Niezadowolenie objętych robotników albo branży ≥60 i brak wykonanej ugody; albo sprawa żądań płacowych po trzech miesiącach płac realnych <80 (17.16.5) | P |
| Okno | Główne okno jesienią 1923; poza nim ogólny kontekst sporu. Kraków: test X–XI 1923 | H / P |
| Kolejka | Kategoria 5 z 4.5: warunkowe kryzysy | P |
| Powtarzalność | Od 0.57 jedna sprawa na przyczynę: następna dopiero po powrocie płac do 80 (i rozgoryczenia poniżej 60) i nowym spadku, najwcześniej 3 M po zamknięciu poprzedniej; zamknięte żądanie nie otwiera tej samej akcji | P |
| Koszt odpowiedzi | Pierwsza odpowiedź 0 T; strajk zużywa fundusz (14.2); ochrona Milicji wymaga przydziału ludzi i 0,5 R. Własny protest przed wydarzeniem kosztuje 1 T (5.10 katalogu) | P |
| Bez odpowiedzi | — | — |
| Zapisuje | `EventRun.payload.strike_strategy`; `government_response`; rekord `Strike` | P |
| Odczytują | Potencjał i ugoda (14.2–14.5), zgoda związku (17.4), przemoc (15.2), współpraca z KPP (9.7 katalogu) | P |
| Co zostaje po karcie | Ugoda z klauzulami: płace (+2 do `effectiveWageAgreementPP` na 2 M dla objętego zakresu), cofnięcie militaryzacji kolei, wycofanie trybu represji; każda z wykonawcą, terminem t+1 i wagą 1 | P |
| Obecny kod | `polish_event_strike_1923` (scena usunięta w 2.41) (etap 6, 0.47): wydarzenie kolejki, gdy droga płacowa otwiera sprawę; rozmowy, strajk ograniczony albo żądanie dymisji, 0 T; reakcja władz według profilu gabinetu i resortów PPS; Kraków w X–XI 1923. Reguły w `source/rules/polish_unions.js`. Odziedziczona `source/scenes/government_affairs/labor_affairs.scene.dry` wymaga SPD, a `source/scenes/events/labor_unrest.scene.dry` ma warunek `not polish_union_rules` | K |
| Źródła i testy | 17.5, 17.16.5, 14.2, 14.4, 17.13; testy „B8+B10 i B11+B12”, „Kraków”, „Państwo a PPS w strajku” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Podjąć rokowania przed rozszerzeniem protestu (`negotiate`) | — | Ograniczona oferta płacowa albo cofnięcia konkretnej represji; próg 40 z 14.4 | Umowę tworzy dopiero przyjęta oferta; brak strajku chroni fundusz, ale zmniejsza nacisk | Z / P |
| Ograniczony strajk o płace i warunki pracy (`economic_strike`) | niezadowolenie odbiorców <50 i brak odrzuconego żądania | Wybrane branże, uzgodnione żądania i warunki końca | Próg 40 dla pojedynczego żądania, 60 dla szerszego pakietu | Z / P |
| Strajk z żądaniem ustąpienia gabinetu (`cabinet_resignation`) | jak wyżej | Cel polityczny, próg 80; rozszerzenie tylko przy zgodzie i funduszach organizacji | Lewica −3 sprzeciwu przy zgodnej linii, Centrum +8 bez uzgodnienia; dymisja wymaga rzeczywistego odejścia albo głosowania | Z / P |

Starcia mają warunki: `clashRisk` z 17.5, jeden rzut na fazę spotkania, epizod przemocy +10 (15.2), straty Milicji 2% przydzielonych ludzi. Odpowiedź parlamentarna na represje: 7.10 katalogu. H: kryzys krakowski listopada 1923 jest udokumentowany (`PL-CONTENT-1922-1926-2026-09`); alternatywne zachowanie stron podlega regułom gry.

**Otwarte pytania:** brak.

### 9.9. Uczestnicy odrzucają ugodę (E6) — `society.strike_settlement_rejection`

**Z — 1.04 (decyzja 2A audytu kart wydarzeń):** scena wyłączona od 0.87 (`view-if: false`); zostaje w plikach. Referencja 17.5.

**Z — 0.87 (decyzja 6B):** karta zniknęła z gry; przyjęta oferta zawsze kończy strajk, a branży bez zgody zakończenie zostaje narzucone (referencja 14.5). Scena zostaje w plikach z view-if false.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Obowiązkowa odpowiedź 0 T | Z |
| Wyzwalacz | PPS przyjęła konkretną ugodę, a wskazana grupa uczestników nie chce zakończyć akcji | Z |
| Okno | W trakcie sprawy strajku | Z |
| Kolejka | Kategoria 1 z 4.5: część rozpoczętej sekwencji (Z — 0.39) | Z |
| Powtarzalność | Jedna E6 na `strike_id + settlement_id`; ta para jest `instance_key` (Z — 0.38) | Z |
| Koszt odpowiedzi | 0 T | Z |
| Bez odpowiedzi | — | — |
| Zapisuje | Reakcja w rekordzie ugody | P |
| Odczytują | Posłuch (14.5), naruszenie ugody (9.2) | P |
| Co zostaje po karcie | Zapis reakcji nie rozlicza ponownie podpisania ugody | Z |
| Obecny kod | `polish_event_strike_rejection` (scena usunięta w 2.41) (etap 6, 0.47): kategoria 1, klucz strajku i ugody, od 10 punktów odmawiającego udziału; utrzymanie ugody albo poparcie dalszego strajku, 0 T. Reguły w `source/rules/polish_unions.js` | K |
| Źródła i testy | 14.5, 17.15; test „Ugoda kończy strajk 0.87” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Podtrzymać ugodę i wezwać do zakończenia strajku | — | Zobowiązanie zostaje; rozliczenie posłuchu | Część uczestników może strajkować dalej bez poparcia PPS | Z |
| Poprzeć dalszy strajk | — | Mobilizacja trwa, z kosztami | Możliwe naruszenie przyjętej ugody; nie wymusza lepszej oferty | Z |

**Otwarte pytania:** brak.

### 9.10. Część frakcji grozi odejściem (E3) — `party.faction_split`

**Z — 1.95 (uwaga użytkownika „To się znowu wydarzyło 3 razy” z 14 XII 2026):** po drugim rozłamie (także przez zamach) niezadowolenie frakcji już nie rośnie, a jej otwarta sprawa wygasa, więc karta „Część frakcji grozi odejściem” nie wraca. Gdyby karta jednak leżała z dawnego zapisu gry, „Utrzymujemy linię” kończy się zdaniem „Nikt więcej nie odchodzi: to, co zostało z frakcji w PPS, jest zbyt słabe.” zamiast błędu i starego tekstu.

**Z — 1.90 (uwaga użytkownika 9 z 13 XII 2026):** frakcja może się rozłamać najwyżej dwa razy. Pierwszy rozłam (40% frakcji, niezadowolenie −20 jak dotąd) zakłada partię, a karta i wynik podają jej nazwę: Lewica — PPS-Lewica, Centrum — Socjaldemokratyczna Partia Pracy, piłsudczycy — PPS – dawna Frakcja Rewolucyjna. Drugi rozłam (70% tego, co zostało) „przechodzi do tej partii” i do jej klubu; frakcja jest potem bardzo słaba, jej niezadowolenie spada do 0, nie liczy się w spójności partii i nie otwiera już sprawy. Rozłam w zamachu idzie tą samą drogą. Stosunki z partią rozłamowców zaczynają od 25 i co miesiąc rosną o 1,5, gdy przyczyny rozłamu już nie ma, a maleją o 1, gdy trwa. Po trzech latach od pierwszego rozłamu, przy stosunkach co najmniej 60, przychodzi karta „Zjednoczenie” (`party.reunion`, talia partii, bez decyzji miesiąca): zjednoczenie przywraca posłów do naszego klubu i połowę utraconej siły frakcji, ale budzi niezadowolenie jej rywali (+5); pozostanie osobno uspokaja rywali (−3), a propozycja może wrócić po roku. Nazwy partii przed ich datami historycznymi to rozwiązanie gry (PL-CARDS-1.90).

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Obowiązkowa odpowiedź 0 T | Z |
| Wyzwalacz | Sprzeciw frakcji ≥60 i konkretne, wykonalne żądanie polityczne; wcześniej informacja przy ≥30 i ostrzeżenie przy ≥45 | P |
| Okno | Dowolne | P |
| Kolejka | Kategoria 5 z 4.5: kryzysy partyjne | P |
| Powtarzalność | Jedna definicja dla wszystkich frakcji; `instance_key` to `case_id` (Z — 0.38). Zakończony `case_id` nie uruchamia E3 ponownie; nowa E3 wymaga nowego konfliktu i żądania | Z |
| Koszt odpowiedzi | 0 T | Z |
| Bez odpowiedzi | — | — |
| Zapisuje | `S.faction_cases`; `departure_manifest` | P |
| Odczytują | Spójność (10.1), `faction_seats`, członkostwo i preferencje PPS | P |
| Co zostaje po karcie | Przy rozłamie technicznie nazwany klub rozłamowy z posłami | Z |
| Obecny kod | `source/scenes/polish_event_faction_split.scene.dry` (etap 5, 0.46): kolejka 4.5, kategoria 5, jedna instancja na sprawę frakcji; żądanie cofa zapisaną przyczynę sprzeciwu (decyzja 3A etapu 5); przyjąć albo utrzymać linię z rozłamem M16. Sprawy i odejścia w `source/rules/polish_party.js`. Dawne sceny `source/scenes/events/pps_lewica_split.scene.dry`, `source/scenes/events/pps_pilsudczycy_split.scene.dry` i `source/scenes/events/pps_centrum_crisis.scene.dry` mają znacznik `event` i nie trafiają do kolejki | K |
| Źródła i testy | 10.2, 10.9, 17.15; testy „Rozłam E3”, „Zamrożeni posłowie”, „Rozłam i czystka”, „Jedna karta E3” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Przyjąć żądanie i zachować jedność | — | Gra wykonuje wskazaną zmianę linii; sprzeciw frakcji −5 | Reakcje partnerów i innych frakcji wynikają ze zmienionej polityki | Z / P |
| Utrzymać linię PPS i zaakceptować rozłam | — | Manifest: 40% zaplecza frakcji; siła ×0,6 i normalizacja; członkostwo i poparcie PPS ×(1 − udział); głosy do odbiorcy z manifestu; 40% posłów frakcji do klubu rozłamowego; sprzeciw reszty −20 | Doradcy zostają, chyba że manifest wskazuje osobę z nazwiska | Z / P |

Przykład z 10.2: Lewica o sile 15 i 5 posłach traci 6% zaplecza PPS i 2 posłów. Sprawa odroczona w karcie Jedność nie wywołuje E3 przez 3 M (6.3 katalogu).

**Otwarte pytania:** brak.

**Z — 1.98 (decyzja 3 użytkownika z 17 XII 2026):** rozłam związkowców tworzy „Polską Partię Pracy” (nazwa wymyślona dla gry). Odchodzący zabierają część związku w branży, w której PPS była najsilniejsza: zasięg PPS spada tam o połowę, a strona rozłamu mówi o tym jednym zdaniem.

### 9.11. Stabilizacja — `economy.stabilization`

**Z — 1.04 (decyzja 4A audytu kart wydarzeń):** ze Skarbem trzy warianty reformy albo „Odłóż reformę”; bez Skarbu kampania „Przeciw drożyźnie” (1 R) albo „Zostaw reformę rządowi”; bez oferty Grabskiego w wydarzeniu; karta 8.4 dopiero po wydarzeniu. Referencja 17.13.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Przekierowanie do właściwej karty (B14) | Z |
| Wyzwalacz | Kryzys finansowy albo przyjęty projekt stabilizacji (11.9) | P |
| Okno | Historyczny temat końca 1923–1924; wcześniej przy spełnieniu 11.9 | H / P |
| Kolejka | Kategoria 5 z 4.5 | P |
| Powtarzalność | Jeden projekt stabilizacji | Z |
| Koszt odpowiedzi | 0 T; koszty projektu normalne | P |
| Bez odpowiedzi | Gabinet bez PPS może sam przygotować reformę (17.16.4) | P |
| Zapisuje | — | — |
| Odczytują | Stabilizacja waluty (8.4 katalogu), oferta tolerowania eksperta (7.1 katalogu) | P |
| Co zostaje po karcie | Projekt stabilizacji albo stanowisko w ofercie | P |
| Obecny kod | `source/scenes/polish_event_stabilization.scene.dry` (etap 4, 0.45): kolejka 4.5, kategoria 5, przy kryzysie finansowym albo walutowym bez reformy; warianty przy Skarbie PPS; bez Skarbu odpowiedź o osłonach otwiera kartę formowania z Grabskim tolerowanym przez PPS (etap 6, 0.47), a bez niej decyzja zostaje przy gabinecie. Reguły w `source/rules/polish_projects.js` | K |
| Źródła i testy | 17.3, 17.13, 9.7, 11.9, 17.12; testy „Tolerowanie B14”, „Stabilizacja i finanse” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Przejść do wariantów stabilizacji (8.4 katalogu) | brak dostępu wykonawczego (Skarb albo umowa wykonania) | Wybór wariantu projektu | Jeden wspólny budżet i jedna reforma | Z |
| Odpowiedź parlamentarna w ofercie tolerowania eksperta | PPS ma dostęp wykonawczy | Trzy odpowiedzi z 9.7: osłony i podatek majątkowy; pożyczka i ograniczenie cięć; opozycja | Wymagane organizacja, kontakt, zgoda i finansowanie | Z / P |

**Otwarte pytania:** brak.

### 9.12. Kryzys kredytowy — `economy.credit_crisis`

**Z — 1.04 (decyzja 5A audytu kart wydarzeń):** wydarzenie dla każdego gracza; odpowiedzi resortów tylko z ich resortem, bez Skarbu, Przemysłu i Pracy kampania „Praca i zasiłek dla bezrobotnych” albo pomoc związków (po 1 R, zaufanie związków w przemyśle i na kolei +5). Referencja 17.13.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Wydarzenie z czterema odpowiedziami, pokazywane tylko przy dostępie wykonawczym PPS (B16) | Z |
| Wyzwalacz | Kredyt <35 przez 2 M albo datowany impuls profilu (`credit_1925`: VI–XII 1925) | P |
| Okno | Temat 1925 | P |
| Kolejka | Kategoria 5 z 4.5 | P |
| Powtarzalność | Raz na `crisis_id`; ponowne otwarcie nie powiela szoku | P |
| Koszt odpowiedzi | Pierwsza odpowiedź 0 T; koszty i odnowienia interwencji normalne | P |
| Bez odpowiedzi | PPS bez dostępu dostaje informację i może użyć karty stosunku do rządu | Z |
| Zapisuje | Interwencja w projekcie wskazanej karty | P |
| Odczytują | Kredyt i produkcja (11.5); warunek pozostania Grabskiego (17.16.4) | P |
| Co zostaje po karcie | Zobowiązania i następstwa kryzysu | P |
| Obecny kod | `source/scenes/polish_event_credit_crisis.scene.dry` (etap 4, 0.45): kolejka 4.5, kategoria 5, przy kryzysie kredytowym i resorcie PPS (Skarb, Przemysł i Handel albo Praca), raz w rozdziale; kredyt, zamówienia albo roboty, osłona albo brak interwencji. Reguły w `source/rules/polish_projects.js` | K |
| Źródła i testy | 17.13, 17.3, 17.16.2, 17.16.4; test „Kredyt B16” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Uruchomić warunkowy kredyt dla zagrożonej działalności | brak instrumentu Skarbu albo Przemysłu, albo kontraktu wykonania | Podakcja kart 8.5–8.6 katalogu | Limit kredytu i ryzyko z programu | Z / P |
| Podtrzymać zatrudnienie przez zamówienia albo przygotowane roboty | brak zamawiającego albo gotowego projektu Pracy | Zamówienie (8.6 katalogu) albo projekt robót (8.7 katalogu) | Wskazanie projektu nie kończy jego przygotowania | Z / P |
| Skupić środki na osłonach dla tracących pracę | brak Pracy albo wykonawcy | Karta świadczeń (8.2 katalogu) | Brak automatycznego spadku bezrobocia | Z / P |
| Nie podejmować nowej interwencji | — | Bez wydatku i premii | — | Z |

**Otwarte pytania:** brak.

### 9.13. Oszczędności i przegląd osłon — `cabinet.austerity_1926`

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Sprawa otwierająca odpowiedź w karcie Stosunek do rządu (B19, 7.6 katalogu) | Z |
| Wyzwalacz | Budżet <−2 przez 2 M albo projekt cięć naruszający umowę. W gabinecie Skrzyńskiego przegląd w 6. miesiącu (`formed_at+5`) przy pełnej osłonie 2 B | P |
| Okno | I–IV 1926 | P |
| Kolejka | Kategoria 4 z 4.5: termin przeglądu (Z — 0.39) | Z |
| Powtarzalność | Raz; nie ponawiamy oferty co miesiąc ani po wczytaniu | P |
| Koszt odpowiedzi | 0 T | P |
| Bez odpowiedzi | — | — |
| Zapisuje | `EventRun.payload`: `cabinet_id`, `original_offer_id`, `revised_offer_id`, `status`, `next_review_at` | P |
| Odczytują | Stosunek do rządu (9.8), ocena ofert (8.3), budżet (11.9) | P |
| Co zostaje po karcie | Przyjęte cięcie daje tylko +1 B z redukcji 2 → 1 B, a osłona maleje proporcjonalnie. Odejście PPS nie ustawia automatycznie Chjeno-Piasta | P |
| Obecny kod | `source/scenes/polish_event_austerity_1926.scene.dry` (etap 4, 0.45): kolejka 4.5, kategoria 4, I–IV 1926 przy pełnej osłonie 2 B, w szóstym miesiącu gabinetu Skrzyńskiego albo przy kryzysie budżetowym, raz; groźba, perswazja, utrzymanie poparcia albo wyjście z gabinetu. Reguły w `source/rules/polish_projects.js` | K |
| Źródła i testy | 17.3, 17.13, 17.16.4, 9.8; testy „B18/B19/B21”, „Oszczędności 1926 przez 9.8” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Negocjować warunek (`bargain`) | — | Jedna oferta kompromisowa: pozostawienie 2 B przy istniejącym albo legalnie poprawionym finansowaniu | Przyjęcie: −3 relacji z każdą partią, która przyjęła; odmowa: spełnić groźbę albo się cofnąć | Z / P |
| Przekonywać bez ultimatum (`persuade`) | — | Ta sama oferta z `need=0` | Relacje bez zmian | Z / P |
| Utrzymać poparcie mimo sporu (`maintain`) | — | Cięcie przechodzi, jeśli ma poparcie | — | Z |
| Wycofać poparcie (`withdraw`) | — | Wyjście PPS | Skrzyński może pozostać, jeśli reszta zaplecza przyjmie program | Z |

Od 0.38 wiersz 17.3 też podaje cztery odpowiedzi karty 9.8. Dawne odpowiedzi się w nich mieszczą: nowe finansowanie to treść oferty kompromisowej, mniejszy zakres i naruszenie to utrzymanie poparcia przy cięciu 2 → 1 B, a wyjście PPS to wycofanie poparcia.

**Otwarte pytania:** brak.

### 9.14. Powrót Chjeno-Piasta — `cabinet.chjeno_return_1926`

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Zapis stanu bez menu (B21) | Z |
| Wyzwalacz | Rzeczywisty powrót wcześniej rządzącego Chjeno-Piasta bezpośrednio po gabinecie stabilizacyjnym albo szerokim, przy nierozwiązanej sprawie wojskowej | Z |
| Okno | Po spełnieniu warunków, bez bramki daty | Z |
| Kolejka | — | — |
| Powtarzalność | Raz w rozdziale, bez zaległej dopłaty | Z |
| Koszt odpowiedzi | Brak decyzji | — |
| Bez odpowiedzi | — | — |
| Zapisuje | Zapis kryzysu; presja na zamach +20 raz | Z / P |
| Odczytują | Presja (15.3), bramki próby (16.2) | P |
| Co zostaje po karcie | Próba nadal wymaga wszystkich bramek 16.2 | Z |
| Obecny kod | Brak sceny z tym ID w `source/` (bez karty, B21); impuls +20 liczy raz `source/rules/polish_politics.js` (etap 7, 0.48) | K |
| Źródła i testy | 17.3, 17.13, 17.16.6, 17.16.11; test „B18/B19/B21” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Sekwencja bez wyboru | — | Presja +20 raz | Ocena bramek próby w najbliższym sprawdzianie | Z / P |

**Otwarte pytania:** brak.

### 9.15. Zamach: sekwencja F — `coup.attempt`

**Z — 1.75 (decyzje użytkownika 4 i 5A z 10 XII 2026):** karta „Niepokój w wojsku” nie ma już zdania „Gdyby doszło do zamachu, w walkach liczyłyby się tylko silny związek kolejarzy i liczna Akcja Socjalistyczna.” (ani jego odpowiednika w rozdziale II). Wynik zamachu opowiadają trzy zdania słowami użytkownika: „Demonstracja zwolenników Piłsudskiego zakończyła się kilkudniowymi walkami w Warszawie i okolicach oraz setkami ofiar, zarówno wojskowych, jak i cywilnych. Oddziały wierne Marszałkowi okazały się zwycięskie, a rząd wraz z prezydentem podał się do dymisji. Nasze organizacje okazały się zbyt słabe, żeby skutecznie wesprzeć którąkolwiek ze stron.” — w innych przypadkach tym samym stylem: zwycięstwo rządu, ugoda „w końcu”, kilkutygodniowe walki, organizacje, które przechyliły szalę albo wsparły stronę bez rozstrzygnięcia, poparcie tylko słowami, neutralność. Bez „po dwóch dniach walk”. Strona „Bilans przewrotu” na początku rozdziału II mówi tylko, co się zmieniło: wynik i jego skutki dla władzy, ofiary razem ze stratami Milicji i jedno zdanie o udziale PPS — bez marszu na Warszawę, rozmowy na moście Poniatowskiego, nazwisk premiera i prezydenta i zdania o charakterystykach.

**Z — 1.68 (decyzje użytkownika 2, 2A, 3 i 5A z 5 XII 2026):** karta „Groźba zamachu” (ostrzeżenie z 1.40) już nie przychodzi; jej scena zostaje dla starych zapisów. Karta „Niepokój w wojsku” podaje cytat z Sulejówka bez nazwiska generała i mówi: „Głównym zapalnikiem sporu jest odsunięcie Piłsudskiego od przewodzenia wojsku.” oraz „Słabe, niestabilne rządy zwiększają pewność siebie zwolenników Piłsudskiego.” Opcja rządu nazywa się „Zaoferuj Piłsudskiemu wysokie stanowisko w wojsku”, a nowa opcja „Stoimy z Marszałkiem” (Koszt: 0) poprawia stosunki z Piłsudskim o 6, zmniejsza sprzeciw piłsudczyków o 5 i zwiększa sprzeciw Centrum o 3 i Lewicy o 5, bez zmiany presji na zamach (wartości P). W rozdziale II rząd powołany po nieudanym zamachu to „rząd kryzysowy”, bez nazwiska prezydenta i obalonego premiera.

**Z — 1.03 (decyzje użytkownika z 7 XI 2026):** trzy strony — ogłoszenie, stanowisko PPS (trzy opcje), organizacje (cztery opcje) — i od razu wynik opowiedziany słowami; bez stron F6+F7 i F9. Referencja 16.6.

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Krótka sekwencja: F3 (informacja), F4, F5, F6+F7 (bez decyzji), ewentualnie F9, F10+F11 (wynik) | Z |
| Wyzwalacz | Wszystkie bramki 16.2: presja ≥65, zdolność ≥30, okno operacyjne, brak wykonywanej ugody chroniącej, brak aktywnej próby, upłynięte odnowienie | Z / P |
| Okno | Normalny: od 1 III 1926 i przy sile gotowej w fazie 0 | P |
| Kolejka | Kategoria 2 z 4.5: rozpoczęta konfrontacja | Z |
| Powtarzalność | Po politycznym odwołaniu przygotowań 3 M odnowienia; rozliczona próba kończy rozdział | Z / P |
| Koszt odpowiedzi | F4–F9 nie zużywają miesięcy; najwyżej cztery wewnętrzne rundy | Z |
| Bez odpowiedzi | F6+F7 i F10+F11 nie mają decyzji | Z |
| Zapisuje | `S.coup`: `attempt_id`, `phase`, `f9`, `pps_contribution`, `concessions_to_pps`; zapisane rzuty; raport | P |
| Odczytują | Raport końca rozdziału (19.1–19.2) | P |
| Co zostaje po karcie | Koniec rozdziału, raport i `continuation_requirements` | Z |
| Obecny kod | `source/scenes/polish_event_coup.scene.dry` i `source/rules/polish_security.js` (etap 7, 0.48): F3–F11 bez zużycia miesiąca, silnik M08, koniec rozdziału po rozstrzygnięciu. Odziedziczone `source/scenes/events/prussian_coup.scene.dry` (warunek `not polish_security_rules`) i `source/scenes/events/civil_war.scene.dry` są poza polską kolejką. Od etapu 8 (0.49) teksty mediacji marszałka i zmiany gabinetu nie mają dopisku TBD (mediacja Rataja 12 V 1926; rząd Bartla z 15 V 1926), a raport po zamachu podaje marszałka obradującego Sejmu | K |
| Źródła i testy | 16.8, 16.2, 16.4, 16.6, 17.15, 19.1; testy „Zamach”, „Zero sił”, „Losowanie po F5”, „Wczytanie zamachu”, „Szybkie zwycięstwo”, „Nadchodząca rezerwa”, „Pomiar strajku”, „Istotny udział”, „Ugoda w rundzie 1”, „Przewaga nie negocjuje”, „Odrzucone F9”, „Brak zwycięzcy”, „Wkład kontrfaktyczny”, „Kryzys i przerwa”, „AS w zamachu” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| F4: Poprzeć Piłsudskiego (`support_pils`) | — | Centrum +8 sprzeciwu (+3, jeśli wcześniej `support` albo `conditional`; +12 przy złamaniu obietnicy obrony legalności), Lewica +8, Piłsudczycy −5 | Relacja z Piłsudskim +4, przy wykonanym udziale kolejne +4 | Z / P |
| F4: Bronić legalnego rządu (`defend_legal`) | — | Piłsudczycy +8 (+12 przy złamaniu obietnicy poparcia), Centrum −3 | Relacja z Piłsudskim −4 i −4; z partiami gabinetu odwrotnie | Z / P |
| F4: Zachować neutralność (`mediate`) | — | Piłsudczycy +3 | Relacje bez zmian | Z / P |
| F5: Związki i kolej (`rail`) | neutralność | Wezwanie kolejarzy; koszt rundy z funduszu branży | Opóźnienie transportów kolejowych strony przeciwnej: faza 1 przy udziale ≥40 i gotowości ≥50, faza 2 przy ≥65 i ≥70 | Z / P |
| F5: Milicja (`militia`) | — | Wezwanie Milicji albo AS, jedno zadanie | Konfrontacja po popieranej stronie albo ochrona własnych ludzi przy neutralności | Z / P |
| F5: Oba narzędzia (`both`) | neutralność | Kolej i Milicja | — | Z / P |
| F5: Nie angażować organizacji (`none`) | — | Brak udziału | — | Z |
| F9: Poprzeć przedstawiony kompromis | brak istotnego udziału PPS albo oferty ocenianej na ≥60 przez pozostałe strony | Ugoda w tej rundzie; wynik `constitutional_compromise` | Klauzula końca mobilizacji PPS | Z / P |
| F9: Odrzucić i utrzymać zaangażowanie | jak wyżej | Do końca próby nie ma już ugody | Rundy biegną dalej; odrzucenie nie narusza umowy | Z / P |

Frakcja, której sprzeciw po F4 osiąga ≥60, traci w F10+F11 domyślny manifest E3 bez decyzji. W raporcie instytucje: przemoc +10, demokracja −2 za próbę i kolejne −2 przy `pils_victory` albo `prolonged_conflict`, +1, gdy legalny gabinet przetrwał. Siły, transporty, blokadę kolejową i mediacje maja 1926 opisuje od etapu 8 (0.49) `PL-MAY-COUP-1926-COURSE` (badania 8f); profil `synthetic_test_v2` zostaje, bo jego cztery grupy odpowiadają układowi z 1926 r. Lojalność korpusu oficerskiego historycy oceniają różnie: `TBD — historical research required`.

**Otwarte pytania:** brak.

### 9.16. Następne wybory — `election.successor`

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Sekwencja bez decyzji, kończąca rozdział (G7) | Z |
| Wyzwalacz | Legalnie zarządzone następne wybory; domyślnie koniec kadencji, test 19 II 1928 (t=74) | Z / P |
| Okno | Data rekordu prawnego | P |
| Kolejka | Kategoria 3 z 4.5 | Z |
| Powtarzalność | Jednorazowe; zapisanego wyniku nie cofa później otwarty kryzys | Z |
| Koszt odpowiedzi | Brak decyzji | — |
| Bez odpowiedzi | — | — |
| Zapisuje | Wynik i mandaty; uproszczony nowy Senat | P |
| Odczytują | Raport (19.2), przed formowaniem kolejnego rządu | Z |
| Co zostaje po karcie | Raport bez nowego gabinetu | Z |
| Obecny kod | `source/rules/polish_institutions.js` (kalendarz 19 II 1928, koniec rozdziału) i `source/scenes/polish_chapter_report.scene.dry` (raport); odziedziczona `source/scenes/events/election_1928.scene.dry` nie uruchamia już wyborów, a jej polskie opcje służą tylko formowaniu rządu po 1922 (etap 2) | K |
| Źródła i testy | 7.4, 17.3, 17.15, 19.1; testy „Granica”, „Data”, „Legalny kalendarz bez C8”, „Raport” w 21.1 | — |

**Z — 1.95 (zrzut użytkownika z wyborów 1930 roku, 14 XII 2026):** wynik wyborów podaje polską nazwę wspólnej listy („Lewica w obronie Republiki”, „PPS i obóz Piłsudskiego”, „PPS i ZNR”), także w wynikach zapisanych przed 1.95, a w wersji angielskiej małe listy to „Others (separate small lists)”.

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| Sekwencja bez wyboru | — | Wynik i mandaty | Koniec rozdziału i raport | Z |

19 lutego 1928 jest propozycją dopuszczalnego kalendarza w grze, nie datą historycznych wyborów.

**Otwarte pytania:** brak.

### 9.17. Sceny informacyjne G — bez ID

| Pole | Treść | Status |
|---|---|---|
| Rodzaj | Informacja, bez decyzji i premii | Z |
| Wyzwalacz | Start kampanii, zbliżające się wybory, wyniki wyborów, koniec rozdziału, wczytanie | Z |
| Okno | Według sceny | Z |
| Kolejka | — | — |
| Powtarzalność | Wczytanie nie powtarza głosowania, kosztu, strat ani losowania | Z |
| Koszt odpowiedzi | Brak decyzji | — |
| Bez odpowiedzi | — | — |
| Zapisuje | — | — |
| Odczytują | — | — |
| Co zostaje po karcie | — | — |
| Obecny kod | G1: `source/scenes/root.scene.dry` (ekran tytułowy i styczeń 1922; od etapu 8, 0.49, bez niemieckiej muzyki); G4: przypomnienie w `source/scenes/main.scene.dry` w trzech miesiącach przed głosowaniem (etap 8); G8: `source/scenes/polish_chapter_report.scene.dry` (od etapu 8 sekcja „Beyond this chapter” i marszałek obradującego Sejmu po zamachu). Ekrany stanu z etapu 8: polska zakładka Defense w `source/scenes/status.scene.dry` oraz oś czasu 1919–1922 i wykresy od I 1922 w `source/scenes/library.scene.dry`. Zakończenie: `source/scenes/game_over.scene.dry` (odziedziczone) | K |
| Źródła i testy | 17.15, 19.2, 19.3; testy „Raport”, „Jedna trudność” w 21.1 | — |

| Opcja (ID) | Zablokowana, gdy | Skutek od razu | Skutek później | Status |
|---|---|---|---|---|
| G1. Początek kampanii | — | Styczeń 1922, krótka sytuacja PPS, „Rozpocznij” bez premii | — | Z |
| G4. Zbliżają się wybory | — | Przypomnienie terminu i stanu sojuszu | Przygotowania przez istniejące karty | Z |
| G6. Wynik wyborów 1922 | — | Głosy i mandaty (9.3 katalogu) | Wybory urzędów i formowanie gabinetu | Z |
| G7. Wynik następnych wyborów | — | Zob. 9.16 katalogu | Koniec rozdziału | Z |
| G8. Raport końca rozdziału | — | Jeden raport z 19.2; F10+F11 albo G7 jest jego początkiem | — | Z |
| G9. Wczytanie kampanii | — | Przywrócenie stanu bez nowej sceny i decyzji (19.3) | — | Z |

G2, G3 i G5 nie są osobnymi ekranami.

**Otwarte pytania:** brak.

## 10. Powtarzające się pytania

Pytania przy kartach układały się w kilka rodzajów; jedno pytanie mogło należeć do dwóch. Wszystkie rozstrzygnięto w 0.33–0.38.

1. **Płatne opcje bez skutku.** Rozstrzygnięte: od 0.32–0.37 takie opcje zastępuje bezpłatne zamknięcie karty w kartach stanowisk, Organizacje, Składki, Program gospodarczy, Jedność, Stosunek do rządu, Kontrola wojska i w kartach rządowych. W 0.51 użytkownik przywrócił płatne potwierdzenie obecnej linii w kartach stanowisk, Składkach i Programie gospodarczym (1 T i zwykłe odnowienie, bez innych skutków; referencja 23.24); odłożenie karty na rękę dalej nic nie kosztuje. Brak otwartych pytań tego rodzaju.
2. **Reakcje frakcji bez profilu.** Referencja każe frakcji reagować, ale nie mówi której. Rozstrzygnięte w 0.33–0.38. Brak otwartych pytań tego rodzaju.
3. **Brak ID albo karty.** Działanie ma koszt, ale nie ma identyfikatora albo miejsca w talii. Rozstrzygnięte w 0.33–0.38; ostatnie ID dostały karty E3 i E6. Brak otwartych pytań tego rodzaju.
4. **Brakujące liczby albo skutki.** Opcja jest zatwierdzona, ale bez kosztu B albo skutku. Rozstrzygnięte w 0.33–0.37. Brak otwartych pytań tego rodzaju.
5. **Sprzeczne albo nieaktualne zapisy w referencji.** Rozstrzygnięte w 0.33–0.38. Brak otwartych pytań tego rodzaju.
6. **Warunki i zakres do doprecyzowania.** Rozstrzygnięte w 0.33–0.38; ostatnie było pytanie o brak odpowiedzi na krytykę parlamentu. Brak otwartych pytań tego rodzaju.

Przy rozbieżności nadal obowiązuje tekst referencji. Nowe rozstrzygnięcia zapisujemy w referencji i w katalogu w tym samym kroku.
