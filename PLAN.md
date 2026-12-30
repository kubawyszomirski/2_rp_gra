# Polish Adaptation Decision Worksheet

## Current state — reference 2.31, 30 December 2026

This section is the only current summary in this file. This worksheet records product scope and approved decisions. Everything under "Archive of entries" below is kept unchanged for traceability. It is history, not an implementation instruction; where it differs from the technical reference, the technical reference wins.

- **Canonical specification:** `docs/POLISH_TECHNICAL_REFERENCE.md`, chapters 1–22 (reference 2.31); its chapter 23 holds the decision history.
- **Player-facing description:** `docs/POLISH_DESCRIPTIVE_GUIDE.md`.
- **Audit:** every item of `docs/POLISH_MECHANICS_AUDIT.md` (M01–M19) is closed in documentation; stage 8 measured balance and behaviour in full automated campaigns (`analysis/stage8-campaigns/REPORT.md`).
- **Card catalogue for coding:** `docs/POLISH_CARD_CATALOGUE.md` (reference 0.32) has one table for each of its 69 entries (card families, agenda actions and events): access, options, time and resource cost, effects, end state and cooldown. It creates no rules; where it differs from the technical reference, the reference wins.
- **Chapter II outline, 29 November 2026 (Z, outline — nothing implemented):** `docs/POLISH_CHAPTER2_OUTLINE.md` is the approved working outline of chapter II (1926–1930): three paths (S — Sanacja after Piłsudski's victory, L — the legal government wins, C — Piłsudski in the shadow after a compromise or without a coup), three stages ended by events rather than dates, few new mechanics (a hidden strength of Sanacja and leverage of PPS, BBWR as a party, Centrolew in two steps, hidden precedents lowering democracy and the authority of the Sejm, the price of sitting in a Sanacja cabinet, ultimata and a second coup on the existing coup engine), the decisions K1–K10, the release order 1.49–1.56, verified historical facts with sources and open research questions. Chapter I will end at the latest on 31 December 1926 (planned for 1.49). Each release gets its own plan with decisions; facts go to `HISTORICAL_SOURCES.md` when a card uses them.
- **Outline of chapters III and IV, 17 December 2026 (Z, outline — nothing implemented):** `docs/POLISH_CHAPTER3_4_OUTLINE.md` is the approved working outline of chapter III (January 1931 – May 1935, the great crisis), chapter IV (June 1935 – August 1939, the succession after Piłsudski) and the epilogue of 1939: four starting situations (a strong or a weak camp of Piłsudski, the right, PPS with the democratic left and the peasant parties), one event with a different culprit depending on who governs, the armed clashes (a nationalist coup, a rising of the left and the peasants, a revolution with the communists, a coup of Rydz-Śmigły) on the three pages of the May coup, four plans against the crisis chosen once, the trade unionists as a faction when the unions are strong, a presidential candidate of the strongest faction, money from Moscow with a scandal that depends on how the party was built, a visible turnout and a playable Soviet Poland with the Parliament deck switched off; the decisions K1–K9, D1–D6 and E1–E2, the order of work, historical facts with sources and open research questions. Each release gets its own plan with decisions; facts go to `HISTORICAL_SOURCES.md` when a card uses them.
- **Concessions to Hitler: the three steps of 1939, the strike in defence of Danzig and Pomerania and the epilogue of the concessions, 30 December 2026 (Z, K, 2.31):** The path of concessions to Hitler, alternate history throughout, in three steps counted by the ladder S.foreign.berlin: Danzig with the German motorway and railway across Pomerania (January 1939), all of Pomerania (June 1939) and a cabinet agreed with Berlin (September 1939, the epilogue). A premier of PPS concedes by the choice of the player; besides him any cabinet whose premier is neither of PPS nor of the sanacja, the Military Government included (mayConcede); the sanacja never concedes, the authoritarian right and the cabinet of the nationalist coup wait for the plan of the alliance with Hitler, and a cabinet with the communists in it or behind it does not concede. concedeChance starts from 0.20 and stays between 0.03 and 0.50: it falls with precedentStrikeChance above 0.30, with a living and strong Milicja, with the relation of PPS with the premier's party above 50 (for the Military Government armyRelation), with politics.violence above 15 and with west above 35; the roll foreign:concede:1939 is made once for the cabinet that governs in January 1939 and stored in S.foreign.concede. polish_event_hitler_demands (January 1939): our premier gets `accept` (CEDE1: west −15, 2 points of voters, the discontent of every faction +6, credibility −5, the right +6, army_shift −25, output +0.1 for six months, every partner −5, and each partner leaves with partnerLeaveChance between 0.2 and 0.8); our ministers in a cabinet that intends to concede get `demand` when the cabinet has no majority without PPS (demandChance between 0.5 and 0.95 by the relation with the premier's party; lost: the cabinet signs, PPS leaves and the cabinet falls at once) or `leave` when it has one, and `stay` (1 point of voters, the discontent of every faction +6, credibility −5, army_shift −25). polish_event_gdansk_ceded (February 1939) and polish_event_pomerania_ceded (July 1939) for a PPS without ministers: `strike` (2 resources, landStrikeChance = precedentStrikeChance + 0.15 or + 0.25; won: cabinetResigns and endConcession; lost: the unions lose reach and trust and rev_pending opens the card of the czyn under revolutionReady with the relaxed rule of LAND_CZYN), `protest` (credibility +3, the premier's party −5), `accept` (the premier's party +5, the discontent of every faction +4, credibility −3) and `withdraw` under external support. polish_event_pomerania_demand (June 1939): our premier, also as the successor of a cabinet that gave up Danzig, chooses `refuse` (REFUSE2: the weaker guarantee of SPRING.west_ceded +10 and army +5, the discontent of every faction −3, the right −3, army_shift +15) or `cede` (CEDE2: west −15, output −0.3 to the end of the game, 3 points of voters, the discontent of every faction +8, the right +6, army_shift −25, plot_due July 1939 so that armyCoupCase is certain, the partners leave with a chance between 0.6 and 0.95); our ministers under another premier get the answers of January, and a cabinet of others without our ministers rolls foreign:concede:1939:2 and refuses by itself in half of the games. A cabinet that lost its majority through the partners or our ministers falls at once (cabinetFalls). While S.foreign.concession.active and the cabinet named in it governs (PolishSecurity.conceding): no British guarantee and no Air Defence Loan, no polish_event_hitler_breaks, no polish_event_last_days, no card of the government of national defence (rod4Due, rodOursDue); its successors refuse, and the guarantee comes later with west +10 (S.foreign.guarantee). When the cabinet that gave up Pomerania still governs at the end of August 1939 and no civil war is under way (concessionsEnd), septemberView returns 'concessions' with four paragraphs of SEPTEMBER.concessions: a cabinet agreed with Berlin, no war, and PPS goes underground; the three achievements of September 1939 are then not earned. After concessions that were stopped the first paragraph of the usual epilogue gets one sentence of SEPTEMBER.ceded. New achievement not_a_step_further. New fields of S.foreign: concession {by, pps, t1, t2, active, ended}, concede, concede2, army_shift, plot_due, guarantee. In the scripted campaigns the bots refuse, threaten to leave or leave the cabinet, and protest outside it.
- **Foreign policy in chapter IV: the cards of 1936–1939, four pages of news from the world and the epilogue, 30 December 2026 (Z, K, 2.30):** Eight events of chapter IV and four pages of news from the world, each once and without the action of the month. With a premier of PPS they are full cards; under another premier, the sanacja included, the options speak of the cabinet, and on the cards of Lithuania and Zaolzie PPS leaves the decision to the cabinet, persuades it to the milder course for 2 resources, persuades it to what it intends anyway (`urge`, free and certain) or threatens to leave the cabinet. The pages polish_event_hitler_chancellor (February 1933, chapter III), polish_event_rhineland (March 1936), polish_event_anschluss (March 1938) and polish_event_sudetes (October 1938) come in every situation, also under quietAbroad, change nothing and have a second month for a game in which another event took the first. The loan from France (polish_event_french_loan, September 1936, our premier): `factories` (west +5, works_units +1 and works_output_pp +0.3 to the end of the chapter through oursInputs, army +5 from September 1938) or `arms` (west +8, army +3 at once and +5 in January 1939 unless loan_stopped); ARMY4.loan brings the army 3 points closer to PPS. Help for Spain (polish_event_spain_aid, October 1936, without our premier): `collect` (1 resource, the Left −3, the International +3, the Church −3) or `aside` (the Centre −2, the Left +4, kppGovVoters 0.03). Arms for Spain (polish_event_spain_arms, October 1936, our premier without the communists): `quiet` (budget +1, army +2, exposed in March 1937 with a chance of one in three: west −3, the right +3), `open` (1 budget unit, the Left −4, the International +8, the Church −5, the right +3, west −5) or `keep` (the Left +4, the International −5). Lithuania (polish_event_kowno, March 1938, with ministers of PPS, not after lithuania_open): `ultimatum` (west −5, the right −3, the Left +4, lithuania_relations) or `talks` (1 resource, west +3, the right +3, the answer in May 1938 with a chance of one in two). Zaolzie (polish_event_zaolzie, October 1938, every game): `ultimatum` (west −10, the support of PPS +0.5, the right −4, the Left +4, zaolzie 'taken', loan_stopped) or `talks` (1 resource, west +3, the right +3, the answer in December 1938 by zaolzieChance: 40% plus 15 points for each step of prague and for prague_friendship); outside the cabinet `march` (support +0.3, the governing camp +5, the Left +4, the International −3) or `condemn` (the Left −4, the International +5, support −0.5, the governing camp −6, zaolzie_condemned). The demands of Hitler (polish_event_hitler_demands, January 1939, with ministers of PPS): `tell` (west +5, an output shock of −0.1 for six months) or `secret`; under another premier `keep`, `persuade` or `reveal` (the same as tell, credibility +5, the premier's side −10, leaveCabinet or setPpsMode unless the premier needs PPS). The spring of 1939 is settled without a page (west +20, army +5, news). The page of May 1939 (polish_event_hitler_breaks) applies what returns: the hidden demands (west −5, the right +3 for our own secret), the stance on the declaration of 1934 (credibility ±3) and the condemnation of Zaolzie (credibility +3). The last days of peace (polish_event_last_days, August 1939, our premier): `mobilise` (army +4, west −4) or `wait`. The epilogue (septemberView) reads S.foreign: advance_ready from army 40, the paragraph pl_epi_allies by west (below 30, from 30, from 60). The card of foreign affairs refuses the talks with Prague after zaolzie 'taken' and from March 1939. Measurement: the 26 scripted campaigns of chapter I are identical to 2.29; of the ten walks of chapters III–IV one is identical and nine have 1 to 9 more pages and cards with the same cabinets, seats and democracy at the end; a cabinet without PPS ends at west 35 and army 36, our premier between west 26 and 69 and between army 35 and 44.
- **Foreign policy in chapter III: five cards of 1932–1934, 29 December 2026 (Z, K, 2.29):** Five events of chapter III, each once and without the action of the month. With a premier of PPS they are full cards; under another premier, the sanacja included, the card says what he intends and PPS leaves the decision to him, persuades him for 2 resources or threatens to leave the cabinet by the rules of 2.27 and 2.28. The pact with Moscow (polish_event_moscow_pact, August 1932, only while moscow is 0): our premier signs (moscow 1, west −2, violence −2, the KPP +3, without the penalties of the same pact on the card of foreign affairs) or waits for Romania (west +2, moscow_talks 1); in every other game a page informs that the pact was signed. The pact of friendship with Czechoslovakia (polish_event_prague_friendship, February 1933, with ministers of PPS and prague below 3): the signature gives west +2 and prague_friendship, 15 points more to the chance of the defensive alliance, and costs the National Democrats −3 and Piłsudski −3; another premier evades. The declaration with Germany (polish_event_berlin_declaration, February 1934, every game): our premier signs (west −5, production +0.1 for twelve months, the Socialist International −5, the discontent of the Left +4) or rejects it (west +5); another premier signs, and leaving it to him costs the discontent of the Left +3; outside the cabinet the cabinet signs and PPS criticises it in the Sejm (the Left −3, the International +3, the governing camp −3) or stays silent (the Left +3); a signature without our premier lowers prague to 1. The minorities treaty (polish_event_minorities_treaty, September 1934, with ministers of PPS): our premier leaves it in force or refuses the control of the League (west −3, the agitation of the right −2, the clubs of the minorities −4, the trust of the minorities −3); leaving it to another premier costs the clubs −2. The Eastern Pact (polish_event_eastern_pact, October 1934, with ministers of PPS): our premier joins (west +5, the KPP +3, the National Democrats −5, Piłsudski −4, the agitation of the right +2) or refuses (west −5). A cabinet without PPS follows the historical course, reported in the line Abroad of the month page; during a civil war and after a won revolution nothing happens. S.foreign has a new field, prague_friendship, and the historical course for older saves covers 1932–1934. Two departures from the approved plan: the declaration raises production by 0.1 and not by 0.2, and the sentence on the National Democrats and Piłsudski on the card of Prague states that the relations worsen, because the numbers of the options are hidden by default. Measurement: the 26 scripted campaigns of chapter I are identical to 2.28; of the ten walks of chapters III–IV four are identical and six keep their cabinets, seats and democracy, with the final poll of PPS −0.2 to +0.3 points apart.
- **Foreign policy in chapter II: the officers from Prague and the dispute with Lithuania, 29 December 2026 (Z, K, 2.28):** Two events of chapter II, each once and without the action of the month. The officers from Prague (polish_event_prague_staffs) come in April 1927 in every cabinet with PPS when the agreements of 1925 are signed and the staffs do not cooperate yet: a premier of PPS refuses, agrees to the cooperation of the intelligence services (1 budget unit; prague 2, army +2) or also to a joint plan of defence (1 budget unit; prague 2, army +4, west +2, prague_plan, which adds 15 points to the chance of the defensive alliance; Piłsudski −3 when he lives, has a recorded relation and the cabinet is not his); under another premier, the sanacja included, PPS leaves the decision to him, persuades him for 2 resources or threatens to leave the cabinet: a party premier follows the rules of 2.27, while a cabinet of the sanacja gives way for certain only when it needs our votes and otherwise by the strength of our unions and the Milicja, 10–50% (PolishSecurity.resistChance, the rule of the card on the price of a place in the cabinet), and after a lost threat PPS stays in the cabinet, which no longer takes its threats seriously; otherwise the cabinet agrees to the cooperation of the intelligence services itself, with a line Abroad on the month page. The dispute with Lithuania (polish_event_lithuania) comes in December 1927 only for a premier of PPS: the offer to open the border costs 1 resource and is accepted with a chance of 25% (lithuania_open, production +0.1 for six months), and otherwise the month page reports that the League of Nations has declared that there is no war. S.foreign has two new fields, prague_plan and lithuania_open, and the historical course for older saves covers April 1927. There is no card and no news on the killing of the Soviet envoy (decision Z1 A). Measurement: the 26 scripted campaigns of chapter I and the ten walks of chapters III–IV are identical to 2.27.
- **Foreign policy in chapter I: the premier decides, four events and the card Foreign Affairs, 29 December 2026 (Z, K, 2.27):** A new module PolishForeign keeps the hidden state S.foreign: the trust of the West (west, 50 at the start) and the readiness of the army (army, 20), both 0–100, the ladders prague, moscow and berlin of 0–3 steps, the talks with Moscow (moscow_talks), our earlier offer to Prague (prague_offer, prague_blocked_until), the corps on the border (kop), the month of the last decision of the card (card_used_at), the events already settled (done), a log and the news of the month (notes, notes_t); nothing reads the scales yet, and a game saved earlier gets the historical course of its month. The premier decides on foreign policy, and PPS does not take Foreign Affairs. With a premier of PPS an event comes as a full card. With ministers under another premier the card says what he intends and offers three options: leave the decision to him, persuade him (2 resources; the chance is our relation with his party, 10% to 90%, and 50% with a non-party premier) or threaten to leave the cabinet (only when the cabinet has no majority without us; the premier gives way, and the relation with his party falls by 3). Four events, each once and without the action of the month: The Powers Recognise the Eastern Border (March–May 1923; information outside the cabinet; our premier carries out the act on self-government of the Kresy card or stops at a promise; under another premier we press for the act), The Raid on Stołpce (August 1924, in every cabinet with PPS; the Border Protection Corps through the border reform of the Kresy card, or the police; otherwise the cabinet creates the corps itself with a line of news, and the option of the Kresy card is closed from then on), The Minister from Prague in Warsaw (April 1925, in the cabinet; our premier signs, signs and offers an alliance, or demands concessions in Zaolzie first; under another premier we press for the offer of an alliance; otherwise the cabinet signs itself) and Locarno (October–December 1925; the club supports or rejects the treaties in the Sejm, or our premier signs or refuses). The card Foreign Affairs of our premier gives one matter a year: staff talks with France, the talks with Prague step by step, two talks with Moscow on a pact of non-aggression from 1926, a trade treaty, or nothing. 25 of the 26 scripted campaigns of chapter I are identical to 2.26 and in one PPS ends with 11% instead of 12% in the polls; the ten walks of chapters III–IV keep their cabinets, coups, cards and endings.
- **One answer by force on the card The Right on the Streets, 29 December 2026 (Z, K, 2.26):** The card The Right on the Streets has three answers: concessions, force and waiting. Dispersing the gatherings and confiscating the National Democratic press joins the former force with the confiscation: it calms the right as much as the concessions (−35) and costs violence +5, democracy −3, the National and the Christian Democrats −10, the Church −6 and the dissent of the Centre +5. Waiting speaks of the partners on the right only when the cabinet has them. In 40 games with the concessions and with the force the coup of the national democrats comes in 5 and overthrows the cabinet in 3.
- **The constituent assembly and the coup of the national democrats, 29 December 2026 (Z, K, 2.25):** In a people's republic the card The Constituent Assembly comes the month after the election: PPS restores the Constitution of 1921 or proposes a Chamber of Labour in place of the Senate, on which the majority of the assembly decides, and a month later a President is elected. A premier who acts as President after a win in chapter III gives way in chapter IV to an elected President. From chapter III support for democracy grows by 0.5 a month up to 45 while PPS has ministers in a cabinet of a freely elected Sejm. The plot of the national democrats is no longer certain at a strength of the right of 30 but has a monthly chance that depends on this strength, at most 8%: in 40 games 24 coups without an answer to the card The Right on the Streets and from 5 to 9 with one. The right gathers its forces faster only with a chosen secular line. The start page names the fourth chapter.
- **The measurements of chapters III–IV and the texts after a revolution, 29 December 2026 (Z, K, 2.24):** Ten baseline walks of chapters III–IV to compare at each version. The military coup over 40 games of each case: without the communists 11 coups and 6 cabinets overthrown, with a strong Milicja and strong unions 17 and 2, with ministers of the KPP and its demands accepted 36 and 26, with strong organisations 36 and 18. The coup of the national democrats comes in every game in which the player does not answer the card of the right on the streets, and in none in which the player does. Two of 522 months have more than three cards. Corrected texts after a victorious revolution: the page of the election says who called it, not that the President dissolved the Sejm; after an election with a single list there is a page that the government stays, and the name of the list is in Polish; in Soviet Poland the card on the people of the sanacja does not speak of a list of the sanacja, the ban of the National Radical Camp has no law of the Sejm, and the top bar announces no constituent assembly; an election after a dissolution shows no broken end of the term.
- **The epilogue of September 1939, 28 December 2026 (Z, K, 2.23):** After the balance of chapter IV comes the page of the epilogue, headed September 1939, with four short paragraphs without numbers: on 1 September 1939 at dawn German troops cross the borders of Poland from the west, the north and the south without a declaration of war; the Polish army fights back, but the German armoured divisions advance fast and after a week their tanks stand before Warsaw; the cabinet leaves the capital in the first week of the war and moves to the south-east, towards the border with Romania, with a sentence of its own for the sanacja, the Military Government, the national democrats, the right, a cabinet with our ministers, one we back and any other, while our own cabinet stays in Warsaw until the last moment; soldiers and the people stay in the capital, and workers of PPS form volunteer battalions. When a civil war is still going on, the first sentence says so. In Soviet Poland the epilogue is August 1939 without the attack: nobody knows whether Germany will strike and whether the Soviet Union will stand at its side. The epilogue does not speak of foreign policy. Then the page of the end with the balance, the achievements of this game and a new game, also after the purge and after a victorious revolution, and three new achievements: To September, A government from the election and A premier of PPS in September.
- **A cabinet with the communists elected in a fair election, 28 December 2026 (Z, K, 2.22):** Until VII 1935 the KPP enters a cabinet of PPS at a relation of 70 (65 in the broad left) and backs it from outside at 65, and from VIII 1935 whatever the relations. On the summary of the formation a switch gives the votes of the 64 MPs of the KPP without a portfolio; a minister of the KPP takes Industry and Trade or the next free portfolio. While our front with the communists lasts, PPS and the KPP may stand on the joint list of the Popular Front, and the ludowcy refuse a cabinet with ministers of the KPP and enter a cabinet of PPS without them at a relation of 65. Ministers of the KPP cost the army −20 and its support from outside −10; the KPP is not dissolved while it sits in the cabinet or backs it, and it leaves when the relations fall below 40, or 10 below their level when it came in, and after two refusals of ours in a row; a cabinet without a majority without its votes falls. The rule of 185 MPs of our own clubs after an election does not apply in chapter IV. Seven cards of such a cabinet, at most one a month: the portfolios for the communists (Labour, Industry and Trade or the Interior, where the police in the hands of the KPP cost the army −10), the alarm of the right and the bishops, the amnesty and a legal KPP, the pact with the Soviet Union, the nationalisation of industry, the volunteers for Spain and the Moscow trials, in which the leaders of the KPP kept in the country bring a third of its MPs and voters to the Left of PPS.
- **The cards of Soviet Poland in the player's words, 28 December 2026 (Z, K, 2.21):** The seven cards of the demands have two options, giving way and refusing: the option to ask for time and the sentences on how many refusals Moscow will bear are gone, and the limit of refusals works on without being shown. A refusal worsens the relations with the KPP (−10), and after the merger into the PZPR raises the discontent of the Left of PPS (+5). The descriptions and options are the user's words, the card of the kolkhozes is now the Collectivisation of the Countryside, and the subtitles no longer say that someone wants something. The Great Purge comes from I 1938: handing over our people always ends the game with PPS alive only in name, defending them is never greyed and ends the game of a party that cannot resist, a strong party loses many leaders and a very strong one goes its own way, for now; the end page is the End of the Game, also in chapter III. In the people's republic the Collectivisation of the Countryside and the Enemies of the People come in the month of the win, while the Tymczasowy Rząd Ludowy still governs, without a limit of refusals and without a purge, and without the communists the radicals in our ranks demand them.
- **Soviet Poland and the purge, 28 December 2026 (Z, K, 2.20):** A win with the communists in the lead, with the vision of a republic of councils or of the Soviet model, or without a vision on the path with the communists no longer ends the chapter: play goes on month by month in Soviet Poland, in chapter III to V 1935 and in chapter IV to VIII 1939, also after a czyn won in chapter IV; a win without a vision on the path without the communists gives the people's republic. The Tymczasowy Rząd Ludowy governs without a President and without a law-making Sejm: with the communists in the lead a communist is premier and the KPP holds the Interior, Military Affairs and Industry and Trade, with PPS in the lead Czapiński is premier and the KPP holds Industry and Trade; the Parliament deck is closed and the Sejm elects no Marshal. The election 90 days after the win has one list: 15% of the seats go to the ludowcy in the government and 60% of the rest to the leading party, and the turnout shows how many people still believe in us. Seven cards of the demands of Moscow come every three months with the options to give way, to play for time once a card and to refuse (the KPP −10); Moscow bears one to three refusals by the unions, the Milicja in our hands and unemployment, one fewer when the communists lead, and a refusal beyond that brings the purge. After One Party the KPP merges with us into the Polska Zjednoczona Partia Robotnicza (PZPR), while the other texts keep the name PPS. After the kolkhozes the Great Peasant Strike comes in VIII 1937, and giving the land back counts as a refusal. The Great Purge comes in VIII 1937 or after a refusal beyond the limit: a weak party survives in name or, when it defends its people, perishes and the game ends; a strong one loses part of its leaders; a very strong one that defends its people goes its own way and Moscow backs off. The cards of the right, of chapter IV, of the elections of the President and the Marshal and of the money of Moscow are off.
- **The option with Mościcki in chapter IV without the dead Piłsudski, 28 December 2026 (Z, K, 2.19):** In chapter IV the option on the card of the election of the President is „Popieramy Ignacego Mościckiego, kandydata sanacji” and improves the relation with the sanacja (+3); the relation with Piłsudski no longer changes. The effects on the factions are as before, and the option names only the factions that are in the party. In chapter III, while Piłsudski lives, the option is unchanged.
- **The right in chapter IV: the young of the national democrats, the rigged election of the President and the death of Dmowski, 28 December 2026 (Z, K, 2.18):** The card „Zmiany w środowisku ND” comes once in 1937–1938 while the right governs, with the description in the user's words and the single option „Przyjmujemy do wiadomości”: democracy −2, and from then on the cabinet of the right governs in an authoritarian way. In chapter IV a right that governs in an authoritarian way rigs an election of the President that its candidate would lose in a fair vote: the police keep part of the MPs of the left and the minorities out of the hall, the Marshal announces the candidate of the right, democracy falls by 3 and the fraud is a precedent of the right. In the next month the card „Sfałszowany wybór prezydenta” offers a protest (credibility +2, the national democrats −5), a general strike for 2 resources (if it holds, the Assembly votes again without the police and the fair winner becomes President; if the police break it up, the unions lose members and trust and the card of the czyn may come) or nothing (the discontent of the Left +5). On 2 I 1939 Dmowski dies: as President he is followed by the Marshal of the Sejm and an election at once with Bniński as the candidate of the right, and under the right otherwise the news of the month tells it. After the death of a President in chapter IV the election comes as soon as no cabinet is being formed, also under a caretaker cabinet.
- **The rising of the left and the peasants: the czyn rewolucyjny in chapter IV, 28 December 2026 (Z, K, 2.17):** The rising of the left and the peasants is the czyn rewolucyjny of chapter III with the same card „Robotnicy chcą chwycić za broń” and the same cards of the war. In chapter IV the card comes only after the strikes of the spring of 1936 when we lead them and extend them to other branches, and after the solidarity strike with the peasants of 1937 when the police break it up; PPS may rise alone, as in chapter III, and the ludowcy join with the alliance of 2.15 or a relation of 60, with the Stronnictwo Ludowe 70. With the alliance with the ludowcy they join by themselves, the czyn is crushed in its first days in 25% of the draws instead of 28% and wins about one time in six instead of one in eight. After a win the ludowcy take Agriculture and the communists, as the smaller partner, Industry and Trade. After a defeat the leaders stay in prison for half a year after a czyn crushed in its first days, two years after a lost war, and after the death sentences of the revolutionary courts to the end of the chapter, unless an amnesty of a new cabinet neither of the sanacja nor of the right or of the President, or entering a cabinet of the sanacja, frees them sooner; then the Milicja can be built again, and after a czyn of chapter III that did not win one new czyn may come in chapter IV. All the numbers are game values.
- **The Government of National Defence with the democratic bloc: a lower threshold of the invitation and the portfolios of the allies, 27 December 2026 (Z, K, 2.16):** With the democratic bloc the sanacja invites PPS into the Government of National Defence with a relation of 12 or more instead of 20, without the condition of the low turnout of 1938; under the right the bloc still needs 20, and the alliance with the ludowcy alone keeps the conditions of 2.12. The party of the centre that enters with us takes the first free portfolio of those offered to PPS (the Treasury, Industry and Trade, Justice, Education), not the Interior, which it could take in 2.15. The texts of the cards are unchanged. All the numbers are game values.
- **The alliances of the opposition: the demonstration against OZN, the Stronnictwo Pracy, the alliance with the ludowcy, the democratic bloc and the joint defence of the constitution, 27 December 2026 (Z, K, 2.15):** Chapter IV has three new events on the alliances of the opposition. „Opozycja wobec OZN” once, one or two months after the OZN card, while the sanacja governs and PPS has no ministers: a joint demonstration with the ludowcy and the politicians of NPR and the Christian Democrats close to the Front Morges (1 resource; the ludowcy, NPR and the Christian Democrats closer, the sanacja further, the bloc open without the condition of the relation with the centre) or staying out (the sanacja closer, the Left discontented); with Radicalism only the ludowcy propose the demonstration. In X 1937 NPR and the Christian Democrats unite into the Stronnictwo Pracy when neither is in the cabinet or backs it (one relation, one club, one list), and under the sanacja the first Democratic Club is founded, and the clubs form the Stronnictwo Demokratyczne in IV 1939. „Z kim idziemy?” once in IV–VI 1937 under the sanacja: an alliance with the ludowcy (a relation of 40 or more), a broad democratic bloc with the ludowcy and the Front Morges (also 30 with the centre or the demonstration, without Radicalism) or our own way; a front with the KPP greys both alliances, a pact of non-aggression only the bloc, and an alliance ends our support for the cabinet from outside. „Wspólna obrona konstytucji” in the same months when the right governs in an authoritarian way, with the conditions 30 and 20. An alliance makes the solidarity strike with the peasants cheaper and staying aside ends it; a joint boycott of 1938 lowers the turnout by 2 or 4 points; under other electoral laws a joint list forms by itself; with the bloc the sanacja invites us into the Government of National Defence with a relation of 20 or more, and the ludowcy and the centre enter it with us. A front with the communists or a czyn rewolucyjny breaks the bloc. All the numbers are game values.
- **The struggle for the legacy of the Marshal: the successors, the President's camp and PPS, the Camp of National Unity, the coup of the military and the Piłsudczycy, 27 December 2026 (Z, K, 2.14):** Chapter IV has seven new events on the dispute in the sanacja after the death of Piłsudski, and a new measure, the edge of the military (starting at 50), grows by 10 after the circular of the premier of VII 1936 and by 10 after the baton of XI 1936. „Następcy Marszałka” once in X–XII 1935 under the sanacja, with one option. „Obóz prezydencki szuka kontaktu z PPS” once in VII–XII 1936 while PPS has no ministers in a cabinet of the sanacja, the military have an edge of 60 or more, the relation with the sanacja is 20 or more, there is no front with the communists and PPS has 12% or more: talks or staying out. „Prezydent proponuje współpracę” the month after the talks: the cabinet with Labour and one portfolio of choice, support from outside for an amnesty and peace for our strikes, or nothing. „Obóz Zjednoczenia Narodowego” once in II–IV 1937 renames the sanacja OZN; with PPS in the cabinet of the President his people break with the military and found the club „Zjednoczenie Pracy i Demokracji”, which governs with us and goes to the election of 1938 with PPS with real votes, or the President comes to terms with the Marshal and PPS leaves the cabinet. „Wojskowi szykują zamach” three months after the split, or from V 1937 against any cabinet with PPS ministers with a chance of the month set by a hidden relation of the army with PPS (none at 50 or more; armaments raise it, and the communists, the Milicja, the revolution, political strikes and the control of the army lower it), and the coup the month after on the engine of the nationalist coup, the rebels having 34% of the army and more with a worse relation, while PPS in the cabinet defends it with its railway workers and Milicja at once: a victory of the military gives „Rząd wojskowy” to the end of the chapter, a defeat gives us Military Affairs or the Interior. „Piłsudczycy po śmierci Marszałka” once in VI–VIII 1935: under the sanacja they leave or stay, and when Piłsudski died out of power with good relations with us, his people come to PPS or we go our own way. All numbers are gameplay simplifications..
- **The variants of the common cards of chapter IV under our rule: the pogroms, the ghetto benches, the Central Industrial District, the peasant strike against our cabinet, the KPP in the cabinet and the Government of National Defence, 27 December 2026 (Z, K, 2.13):** Chapter IV has five new events under our rule, that is a cabinet not of the sanacja in which PPS sits or which PPS backs from outside. „Pogromy w miasteczkach” once in V 1936 – XII 1937: the cabinet leaves the matter to the local authorities and the courts or sends the police and the army for 1 resource, which works worse when the police do not trust the cabinet. „Środowiska narodowe żądają getta ławkowego” once in X–XII 1937: the rectors decide, or a ban with the closing of the universities where anti-Jewish incidents occur. „Centralny Okręg Przemysłowy” once in VI 1936 – XII 1937 while PPS has ministers: the district with public money for 3 budget units, with twice the works and the industrialists displeased, or with private capital for 1 unit; the works and orders last to the end of the chapter. „Wielki strajk chłopski” against our cabinet once in VIII–IX 1937 while the ludowcy are not in the cabinet, there was no „Oddłużenie wsi” and there are no very good relations with the ludowcy together with „Sojusz robotniczo-włościański”: debt relief for 2 budget units, the police on the roads, or waiting with dearer food. „KPP rozwiązana” does not come while the KPP sits in the cabinet. „Rząd Obrony Narodowej” under our cabinet once in III–IV 1939: all the parties, the opposition without the national democrats and the sanacja (named by the composition of the opposition), or no change; the new ministers take the portfolios of the experts except Military Affairs. All the numbers are gameplay simplifications..
- **Seven common cards of chapter IV, 1936–1939: pogroms in the small towns, the ghetto benches, the great building works or investments, the great peasant strike, the KPP dissolved, the election of 1938 and the Government of National Defence, 27 December 2026 (Z, K, 2.12):** Chapter IV has eight new events under the sanacja and the right; their variants under our rule come in 2.13. „Pogromy w miasteczkach” once in V 1936 – XII 1937: PPS supports the strike of the Bund for 1 resource, gaining the trust of the Bund and the Jewish workers but losing part of the Catholics, or holds it is not our business; with our minister of the Interior the police guard the towns. „Getto ławkowe” under the sanacja in X 1937 and under the right in the first autumn of its rule from X 1935: the young people of TUR stand in the halls with the Jewish students or PPS keeps aside; our minister of Education does not allow the benches. „Wielkie budowy” of the sanacja and „Wielkie inwestycje” of a cabinet of the right that gives the work only to Christian Poles, in II–IX 1937: the unions keep out of the way or rouse the workers, and the works then give half as much work; the investments of the right begin in the month of the card. „Wielki strajk chłopski” in VIII 1937 while PPS has no ministers: a solidarity strike in the towns, cheaper and stronger with good relations with the ludowcy, breaks the pact with the Lewiatan and may bring the card of the czyn, or PPS stays aside. „KPP rozwiązana” in VIII 1938: PPS takes the communists in, with half of the voters of the KPP, its MPs and a stronger Left, or closes the door; then the KPP is gone from the game. „Wybory 1938” in IX 1938 under the law of the sanacja: a boycott or a start, again or this time; the turnout of a boycott falls from about 66% to 58% with the strength of our unions and the support of PPS. „Rząd Obrony Narodowej” in III–IV 1939 while PPS has no ministers, also under the right and when PPS backs the cabinet from outside: the cabinet takes PPS in with Labour and one more portfolio when the relations are good, with relations that are not hostile under the right always and under the sanacja when the turnout of 1938 was below 60%; otherwise joining the appeal brings credibility, and refusing cooperation worsens the relations with the cabinet.
- **Five common cards of chapter IV, 1935–1936, and the electoral laws: the communists propose a united front, an election without a real choice, the government changes the electoral law, the strikes of the spring of 1936 with Lwów, the trial in Moscow and the funeral of Daszyński, 27 December 2026 (Z, K, 2.11):** Chapter IV has six new events. „Komuniści proponują zjednoczony front” comes once in VIII–X 1935 while PPS has no ministers: the united popular front for 1 resource makes the agreement with the KPP at once, and while it lasts the ludowcy refuse a joint list and a cabinet with PPS; the pact of non-aggression only improves the relations with the KPP, and the refusal worsens them. An election set while the sanacja governs is held under the law of 1935: the card „Wybory bez prawdziwego wyboru” offers a boycott or our people standing where the district assemblies admit them; the Sejm has 208 MPs, about 85% of the sanacja, 25 of the minorities and 6 others, PPS 5 when it stands and none when it boycotts, and the choice holds in 1938. A PPS without MPs has no Parliament deck and takes no part in the election of the Marshal, and the quorum of a smaller Sejm is in proportion. When the right governs with a majority of its own, „Rząd zmienia ordynację” comes three months before an election: the minorities lose half of their seats to the national democrats and the fraud takes about 5 points from the left; PPS boycotts, calls a political strike that overturns the law when it holds, or does nothing. „Strajki wiosny 1936” in III–IV 1936 leads to the page of a strike or restrains the strikes; while PPS governs the workers strike anyway, and in IV 1936 the month page tells of Lwów, with which the card of the czyn begins. „Proces w Moskwie” in VIII–X 1936: the condemnation ends the agreement or the pact with the KPP, „To nie nasza sprawa” costs credibility and the defence of the verdict comes only with the front. „Pogrzeb Daszyńskiego” in XI 1936 has one choice, and when Daszyński is President or Marshal his death opens the election of a successor. The introduction of an election of chapters III and IV says under which law it is held.
- **The skeleton of chapter IV, June 1935 – August 1939: the entry after the death of Piłsudski, the premiers appointed by the President, „Sanacja”, OZN and ZNR, the elections of 1935 and 1938, the Marshal of the Sejm, the recovery with the investments of the sanacja and the balance after August 1939, 27 December 2026 (Z, K, 2.10):** The balance of chapter III leads into chapter IV, which lasts from June 1935 to August 1939. May 1935 passes without a decision of the month, and the opening page says who governs, that the chapter lasts until August 1939 and, while the sanacja governs, that Rydz-Śmigły commands the army; the game cannot be started from chapter IV. After the death of Piłsudski the agreements with him alone expire, and the piłsudczycy stay in PPS but lose half of their strength and of their club seats to the Centre. While the sanacja governs, the President entrusts the office of prime minister to Kościałkowski in October 1935 and to Składkowski in May 1936, the party of the sanacja is called „Sanacja” from November 1935 and OZN from February 1937, and in opposition BBWR becomes ZNR. With the constitution passed in chapter III the Sejm is elected on 8 September 1935 and 6 November 1938, for now with the ordinary lists, and without it the term of five years counts. The sanacja puts forward Stanisław Car, and from the middle of 1938 Wacław Makowski, for Marshal of the Sejm against a candidate of PPS without a name; without the club of the sanacja the candidate of PPS stands against Rataj. The recovery goes on for every government, faster until the middle of 1936, and under the sanacja the investment plan from July 1936 and the Central Industrial District from February 1937 add public orders and works. The cards of chapter III not tied to the years of the crisis go on and speak of the sanacja instead of Piłsudski. After August 1939 the balance of chapter IV is compared with the end of chapter III, and the epilogue of September 1939 is in preparation; after a victorious revolution the game in Soviet Poland is in preparation.
- **The ludowcy, the pact with the Lewiatan and civil marriage in chapter III: the Stronnictwo Ludowe as one party, PSL „Wyzwolenie” joining PPS with the faction „Chłopi”, the card „Lewiatan proponuje pakt” and the card „Śluby cywilne i rozwody”, 27 December 2026 (Z, K, 2.09):** From March 1931, in the first month in which neither PSL „Piast” nor PSL „Wyzwolenie” governs or backs the cabinet, the Stronnictwo Ludowe forms: both parties stay in the code, but they have one club on the top bar, in the hemicycle and on the State tab, one list at an election and one relation with PPS, and they enter a cabinet only as a whole. A cabinet variant and a joint list „PPS i Stronnictwo Ludowe” become available, the Chjeno-Piast can no longer form, and the Stronnictwo joins a czyn rewolucyjny from relations of 70. When PPS has fewer than 50 MPs, is in opposition, went to the election with „Wyzwolenie” and has relations of at least 75 with it, the card „Ludowcy się jednoczą” lets PPS instead invite „Wyzwolenie” into PPS: its MPs join our club, PPS takes two thirds of its voters, some workers leave for the KPP, „Piast” goes on alone, and the party gets the faction „Chłopi”, whose strength is the share of its MPs in the club, at most 40; the land reform, land campaigns and a party of workers and peasants please it, the agreement with the KPP, the councils, the Soviet model and the pact with the industrialists anger it, and its split recreates PSL „Wyzwolenie”. At any time in the chapter, and once more at least a year after a refusal, the Lewiatan, the union of the great industrialists, offers a moderate PPS in opposition, without a strike for a year and without anti-capital initiatives in the Sejm or a cabinet for five years, a pact: 2 resources every half year and better relations with the right and „Piast”, for the discontent of the Left and workers leaving for the KPP; a big strike, a takeover of factories, a new anti-capital initiative of PPS or a czyn rewolucyjny breaks it, and the cards of such initiatives say so. Once in October–December 1931 the card „Śluby cywilne i rozwody” asks whether PPS backs the whole reform of the marriage law, civil marriage only, or says nothing. A bug is also fixed: the reaction of any faction left the peasants out when it recomputed the strengths.
- **The czyn rewolucyjny in chapter III: „sanacja” instead of „obóz”, the card „Robotnicy chcą chwycić za broń” after any strike of ours, the czyn without the communists, the volunteers from Europe and a win after which the chapter goes on, 26 December 2026 (Z, K, 2.08):** In the whole game the camp of Piłsudski is called the sanacja, the fighters are the people of the Milicja, the soldiers of the Gwardia Ludowa and the members of the squads of the KPP, and during the czyn the Milicja is called the Gwardia Ludowa. From January 1934, in the month after any strike of ours that goes on or was broken up by the police, the card „Robotnicy chcą chwycić za broń” comes when PPS is not in the cabinet, the Milicja and one of the unions are strong and radicalism or militarism works. PPS can start the czyn rewolucyjny together with the communists (as in 2.06, with relations of at least 70 with the KPP and without condemning the Soviet model), start it without them, alone or with the ludowcy of PSL „Wyzwolenie”, who join from relations of 60, or let the strike stay a strike; after a refusal the card comes again with the next strike. A czyn against a cabinet that is neither of the sanacja nor of the right lowers democracy and the relations with the International. Without the communists the war has its own cards: „Jaka Polska po zwycięstwie” with three answers, „Komuniści chcą się włączyć do walki” and „Prosimy Moskwę o pomoc”, and on both paths volunteers from Europe come, more of them the better the relations with the International. A win with a people's republic or with parliamentary democracy does not end the chapter: the Tymczasowy Rząd Ludowy governs without a President, or a cabinet of PPS whose premier acts as President, an election comes within 90 days, Piłsudski retires to Sulejówek, and the card „Co z ludźmi sanacji?” lets PPS try them or announce an amnesty. A defeat with the ludowcy breaks PSL „Wyzwolenie” too.
- **The International in chapter III: the hidden relations with the Labour and Socialist International, the congress of Vienna, the debate on the united front and the card „Międzynarodówka” with the contacts with the socialists of other countries, 26 December 2026 (Z, K, 2.07):** The relations of PPS with the Labour and Socialist International are a hidden value from 0 to 100: 50 at the start of chapter III, 55 after calling the rule of Piłsudski fascism in 1928 and 40 after defending his cabinet. In the first month from July to September 1931 while the camp governs the event „Kongres Międzynarodówki w Wiedniu” comes with the answers „Nazywamy rządy obozu dyktaturą”, „Nazywamy je faszyzmem” and „Nie nazywamy ich wcale”. Once a year the Party deck has the card „Międzynarodówka”: the dues and delegates for 1 resource, one contact with the socialists of another country, different each time, for 1 resource and with an effect of its own (the lesson of the Austrian socialists or, from 1934 and only with PPS in the cabinet, Austrian refugees in the Milicja; the Scandinavian social democrats' lesson in agreements with the peasant parties; the advice of the Belgian socialists on a plan against the crisis; the experience of the British trade unionists; mutual help with the Czechoslovak socialists in case of persecution, which gives our leaders shelter after the Brest verdict; help for the German socialists in exile, who teach work underground), or nothing. In November 1934 the International debates the united front with the communists and the delegates of PPS vote for, against or abstain; from this debate on the dealings with the communists no longer change the relations with the International. Before it the press card on the money from Moscow and the revolution with the communists lower the relations, and the condemnation of the Soviet model improves them.
- **The revolution with the communists in chapter III: the card of the revolution, the civil war of the Tymczasowy Rząd Ludowy and its outcomes, 20 December 2026 (Z, K, 2.06):** In chapter III the police of a cabinet of the camp or of the right break up our strikes, and from January 1934 the workers present new wage demands once a year. From January 1934, once in the chapter, after the police broke up our strike, the card „Komuniści chcą zamienić strajk w rewolucję” comes when PPS is not in the cabinet, our relations with the KPP are at least 70, the Milicja and the union of the railway workers or of industry are strong, radicalism works and PPS does not condemn the Soviet model. If PPS chooses the revolution, the Centre leaves the party; in one case in three, in one in six with the help of Moscow, the revolution is crushed in its first days, otherwise the Tymczasowy Rząd Ludowy of PPS and the KPP fights a civil war of three to nine months. Every month the card „Wojna domowa” shows the front and offers only „Kontynuujemy walkę” or „Proponujemy pertraktacje pokojowe”, and six cards of the war decide the future of Poland, the factories, the terror, the help of Moscow, the amnesty and the hunger. During the war the Milicja is called Armia Ludowa, the Government and Parliament decks are closed, the Party deck keeps four cards, and the chapter waits for the outcome: a victory ends the chapter, a truce brings an amnesty and an early election, and a defeat breaks the party and keeps its leaders in prison to the end of the chapter.
- **The money from Moscow in chapter III: the committees of the unemployed, three offers of the KPP, the press card and the training of fighters in the USSR, 20 December 2026 (Z, K, 2.05):** The card „Komitety bezrobotnych” comes once more in chapter III, from December 1931 to March 1932. From January 1932, while the contact with the KPP is open, our relations with the KPP are at least 40 and PPS does not condemn the Soviet model, the card „Pieniądze z Moskwy” comes with three offers at least half a year apart: 2 resources for joint rallies against unemployment, 3 for „Robotnik” no longer criticising the Soviet Union and 5 for joint squads of the Milicja and the fighters of the KPP; each accepted offer improves our relations with the KPP and makes the Centre protest, and a refused one comes back after a year. Each payment has a small, medium or large risk that the press finds out, from the number of payments, a recent expansion of the Milicja, the rule of the right or a strong camp and the training in the USSR; then the card „Prasa pisze o pieniądzach z niejasnych źródeł” comes two to four months later, where in the cabinet the police always cover the traces and accusing the reactionary press of lies always costs 3 of credibility. After the money the Party deck has the card „Szkolenie naszych bojowców w ZSRR”, after which the Milicja fights half as well again in every clash.
- **The nationalist coup in chapter III: the crisis stirs the right, the violence of the squads, the plot, the coup and the trust of the police, 20 December 2026 (Z, K, 2.04):** In chapter III the crisis stirs the right under every cabinet but one of the right and a camp with more than half of the Sejm: with unemployment above 20% the mobilisation grows by 2 a month and falls by 1. From 10 the news of the month speaks of the rallies and squads of the national democrats, from 15 the card „Prawicowa przemoc rośnie” comes (the Milicja guards the Jewish quarters, the police pursue the attackers only with PPS in the cabinet, or a condemnation), and from 22 „Bojówki napadają na nasze wiece” (the Milicja, the police or calling the rallies off), each at most twice in the chapter and half a year apart. From 30, not before January 1932, the national democrats and some officers prepare a coup for the month after next; only a PPS in the cabinet that the police trust at least moderately gets the card „Spisek narodowców”, and the arrest of the leaders works only with a high trust. The coup follows the engine of May 1926 with a hidden turnout: without our organisations the nationalists win about one in three, with a strong strike of the railway workers or a strong Milicja one in ten; with PPS in the cabinet our organisations defend it on their own, otherwise we defend it or stand aside. When the nationalists win, democracy falls by 15, the Milicja is broken and banned, a President of the right stays while any other steps down and the National Assembly elects the candidate of the right, and the cabinet of the national democrats with the Christian democrats governs until the end of the chapter; when they lose, their organisations are dissolved and our credibility grows if we defended the government. The trust of the police is their hidden lawful compliance: from chapter III it grows with the training and promotions in the police and with the card „Związek zawodowy policjantów”, where with our Interior we allow the union and without it we help to found it through our unions, and it falls with the cuts of the establishment and with a strike that goes on against the police.
- **The rule of the right in chapter III: Dmowski in the shadow, the national amendment, our precedents in the hands of the right, the Senate and the election of the President, 20 December 2026 (Z, K, 2.03):** While the national democrats govern in chapter III and PPS has no ministers, the opening page and the news of the month say that Dmowski holds no office but the ministers follow his advice. The cards „Wzrost antysemityzmu” come, where the young activists of the Camp of Great Poland and the nationalist students stand behind the boycott of the Jewish shops and the National Radical Camp is founded when the cabinet cuts them off, „Poprawka narodowa”, where the cabinet wants to strike out articles 109 and 110 of the constitution on the rights of the minorities and the clubs vote by coalition, and „Prawica szykuje wybory”, where observers in the commissions save part of the votes of the left. „Sądy doraźne” and „Bereza” have a version of the right with the answers „Bronimy wszystkich”, „Bronimy prawa, ale nie KPP” and „Milczymy”, and each precedent of our own rule comes back once as the card „Nasz precedens w rękach prawicy”: the Milicja or TUR dissolved, the summary courts for the leaders of strikes, or our activists in the camp, with a protest, a strike or submission. When the term of the President ends outside the rule of the camp the election goes as in 1929, with candidates that follow the situation: Bniński or, with a very strong right, Dmowski, Rataj of the centre, and Mościcki only with a strong club of the camp. From chapter III the Senate gives a bonus to the largest list and at most twice in a chapter returns a law of our initiative when the Sejm passed it with less than 11/20 of those voting and the right, that is the camp, the national democrats and the Christian democrats, holds a majority of the Senate; the Sejm can reject its changes only by 11/20 of those voting. After the Brest verdict becomes final Witos goes abroad and comes back when the camp no longer governs.
- **Our rule in chapter III: the partner that says no, our premier, our versions of the events and our amendment of the constitution, 20 December 2026 (Z, K, 2.02):** While PPS sits in a cabinet that is not of the camp, the strongest partner may reject a step of the crisis plan: instead of the step comes the page „Koalicjant mówi nie”, where we give its voters something for 1 more unit of the budget, threaten to leave, leave the cabinet or give up the step, and at 25% unemployment or more PSL Piast and the Christian Democrats give way more easily. When the premier is ours and the amendment of 1926 is in force, leaving the cabinet dissolves the Sejm. The premier is from PPS when PPS has the largest club of the cabinet, also with one partner; the candidate is Mieczysław Niedziałkowski, and in a cabinet with the communists the candidate of the Left. Skrzyński can head a cabinet only until August 1931, and a cabinet he heads in September falls with his death. Above 20% unemployment the mobilisation of the right grows each month, depending on our line towards the Church and the minorities. The summary courts, the ban of the Camp of Great Poland, a new ban of the National Radical Camp and a minister shot have versions for our rule, and our precedents lower democracy and are kept for later. One state institution of social insurance needs no pair of characteristics under our rule, and the card „Nasza poprawka konstytucji” proposes the full power of the Sejm restored and a Chamber of Labour in place of the Senate.
- **The arrests of 1930 under a cabinet of the right, Piłsudski in the shadow after the election of 1928 and Piłsudski at the head of the cabinet of the camp, 19 December 2026 (Z, K, 2.01):** On the path L the event of the arrests comes once from September to December 1930, while a cabinet with the National Democrats and without PPS governs, PPS is in opposition and the tension has grown: the police arrest several leaders and some dozens of activists of PPS, the communists and the Ukrainian parties, and PPS answers with a protest, a general strike or armed resistance. On the path C, when the election of 1928 decides nothing, Piłsudski stays in the shadow: the coup pressure starts again from half and grows with every fall of a cabinet, the ultimatum and a second coup may come until the autumn of 1930, a crisis of two months ends with a non-party cabinet of the President, and the National Democrats, the communists and the parties of the minorities win voters. On the path S, when the Sejm overthrows a cabinet of a strong camp, Piłsudski himself takes over and the next vote of no confidence may come only after eight months; at the dissolution of 1930 he takes over the cabinet too, and under him the light arrests are heavier..
- **The path with the minorities: the condition of the path, the trust of the Bund, the squads at the universities with the joint self-defence and the joint list with the Bund, 18 December 2026 (Z, K, 2.00):** The path with the minorities has no card of its own: it is open while multinationality works, PPS keeps a line of cooperation with the Jewish organisations, does not polonise the Slavic minorities and does not govern with the national democrats, has made at least two decisions for the minorities in the whole game and the Bund trusts it at 60 or more, and it closes by itself when a condition fails; the trust of the Bund grows by 5 with a joint strike in industry ended as agreed, with the joint actions in the towns, once with the line of broad cooperation and with the self-defence or the rally of 1931; in XI 1931 the event Squads at the Universities (the riots of Wilno) comes once, with the joint self-defence with the Bund (with a trust of the Bund of 55 or a relation of 60 with the Jewish deputies), a joint rally with the Jewish organisations or silence; and the card A Joint List? offers from chapter III the joint list with the Bund and the worker and peasant parties of the minorities while the path is open and the relation with the club of the other minorities is at least 70, which takes a fifth of the minority voters among the Jewish workers and the workers and peasants of the other minorities, never the whole Jewish club, costs PPS 4% of its Polish voters and works from the first election of chapter IV.
- **The rule of the camp of Piłsudski: the prime ministers, the name day, the repression, the election of the President, the constitution, the terms of our support, the financial crisis and the reform of the schools, 18 December 2026 (Z, K, 1.99):** When the camp governs in chapter III the prime ministers change as in history, Sławek, Prystor from V 1931, Jędrzejewicz from V 1933, Kozłowski from V 1934 and Sławek again from III 1935, each change one sentence of the month page; the events come once each: the name day of the Marshal in III 1932 (a delegation or none with good relations, a bouquet or nothing with bad ones), the summary courts in IX 1931, the ban of the Camp of Great Poland and the insurance in one office in III 1933, the election of the President in V 1933 (the candidate of the strongest faction, Rataj with the peasants, Mościcki or no part in the vote, Mościcki always winning under a strong camp), the final verdict of the Brest trial in X 1933 only when the arrests of 1930 hit PPS, the new constitution in I 1934 (a walkout or a vote against with the clubs whose relation with PPS is at least 55, by art. 125, a fallen constitution coming back in III 1935 and the Constitution of 1921 staying after a second defeat) and the minister shot and the camp without a verdict in VI 1934 after the pacification, with one reaction while PPS has no ministers; with our ministers in the cabinet of the camp the summary courts, Bereza and the constitution offer to agree or to leave the cabinet; a weak camp without a majority without PPS brings the card „Warunki poparcia” of the Parliament deck, with public works for two years or an amnesty; the event „Kryzys finansowy” comes in VII 1931 and at most once more, with options for a PPS in the cabinet, behind it or in opposition; and the card „Polityka oświatowa” offers from 1932 the reform of the schools with seven classes in every village.
- **The plan on the crisis, the cards on the members and the unions, the trade unionists and chapter III without a start from the menu, 17 December 2026 (Z, K, 1.98):** Chapter III can no longer be started from the menu: the game starts in 1922 or in 1926, and the state of January 1931 serves the tests only; in April 1931 the party card „Odpowiedź na kryzys” offers four plans, saving and waiting out the crisis, work for the unemployed, the worker-peasant agreement and the planned economy, and the plan can be neither changed nor put off; in opposition the campaign of the plan works more strongly, and in a cabinet with PPS three steps of the plan come four months apart as new options on the cards of our ministries, the agreement working at half strength without a peasant party in the cabinet; the crisis lowers the membership and the reach of the unions, the card „Tracimy członków” offering a sharper course or nothing and the card „Związki słabną” nothing or sharing the work; when the unions reach 60 in two of the three branches a fourth faction forms, the trade unionists, with the leaders of the unions as candidates for the Central Executive Committee, who when calm help to organise the unions and win strikes, dislike an agreement with the KPP, the workers' councils and the cuts, and in a split found „Polska Partia Pracy” and take half of the reach of PPS in one branch; above 20% of unemployment the Left of PPS grows, twice as fast under the agreement.
- **The skeleton of chapter III: the entry from the balance of chapter II and from the menu, the crisis by the policy of the government, the voters who leave the governing parties, the turnout, May Day every year and the death of Piłsudski, 17 December 2026 (Z, K, 1.97):** After the balance of chapter II the game goes on into chapter III: November and December 1930 pass without a decision of PPS and the new Sejm elects its Marshal (Świtalski of BBWR or our Daszyński), and the opening page of January 1931 speaks of the crisis and of who governs; chapter III can also be started from the menu, in January 1931, with the clubs of the Sejm of 1930 (BBWR 249 of 444, the MPs of the Peasant Party in the club of PSL Wyzwolenie) and the turnout of 74.8%; the crisis has the same pressure for every government and its depth depends on the policy: the camp and the right cut the orders of the state, the camp starts public works in 1933, and the public works and the orders of the projects act more strongly than in the 1920s; from chapter III a share of the voters of the governing parties leaves every year while unemployment rises or stands above 20% and comes back when it falls, to the extreme, to the democratic left in opposition and to the rest of the opposition, and in the crisis the workers also leave the other parties for the KPP and a PPS in opposition; the turnout is shown with every election result and on the State tab, and in chapter III a turnout below 55% costs the governing parties voters and one above 75% brings them voters; May Day comes every year; Daszyński is ill from January 1931 and leaves the Central Executive Committee; and in May 1935 the chapter ends with the death of Piłsudski in one of three versions and the balance since the end of chapter II, with chapter IV in preparation.
- **Discontent instead of dissent, the vote on the progressive tax, the match monopoly, the settlement of the coup in whole sentences, the sabres in the Sejm and no third split, 14 December 2026 (Z, K, 1.95):** The cards, the sidebar and the Library speak of the discontent of a faction instead of its dissent, and the option of breaking up a service on the card of the cult of the assassin says in whole sentences what happens; the vote page of the progressive tax offers the bill unchanged or the one-off levy; the army card no longer arms the Milicja; the levy card keeps two answers, and the match monopoly is a card of its own in the summer of 1925, where a vote for the lease brings the loan but raises prices and the discontent of the Left of PPS, and a vote against makes it fall only when the cabinet needs our votes; no lone „0” under the debate; no tick with the KPP on the campaign card; after a settlement the pages of the coup say which side dictated its terms, and the balance tells it in whole sentences; the ultimatum says in a sentence of its own what follows a refusal; the coup in the Sejm had no street fighting; the sabres card asks the present Marshal; a faction that has split twice cannot split again; and the results give the Polish name of the joint list..
- **The right against PPS in the cabinet and against the taxes on wealth, the confiscation of the National Democratic press, relations drifting back towards 1922, the warning of the Bloc of National Minorities, the discontent of the unions, the taxes on wealth and the stronger credit, 14 December 2026 (Z, K, 1.94):** PPS entering the cabinet stirs the right once (+15), and so do the taxes on wealth, the land without compensation and a plant taken under public control when PPS answers for them, while the threat falls by 1 a month with PPS in the cabinet and by 3 otherwise; the card „Prawica na ulicach” comes already at a growing threat, names the causes of the protests and offers the confiscation of the National Democratic press, which lowers the threat but weakens democracy, turns the National and the Christian Democrats against us and raises the discontent of the Centre of PPS (4B); every two months a relation with a party more than 10 points from 1922 moves 1 point back, and in the month before an election the relations with the parties outside our list fall by 5 and with our partners on it rise by 3 (5A); the Polish school and the land only for Polish settlers worsen the relations with the minority clubs, and when they fall below neutral while the cabinet with PPS relies on their votes, the Bloc of National Minorities warns us on an urgent card and a month later, without an improvement, withdraws its support and moves with the right to dismiss the cabinet (6A with a warning); while PPS governs a hidden discontent of the unions grows, and from 50 the card „Związki są niezadowolone” offers talks, wage rises in the state enterprises or no reaction (9); the progressive tax raises the displeasure of the industrialists by 15 and the wealth tax by 20 (11A); and the cheaper credit adds 12 to the credit target instead of 5.
- **The broad cabinet of Skrzyński only when the right needs PPS, only the cabinets that can be formed, a general of Piłsudski after the settlement, Piłsudski in the army ends the card, the cheaper credit for a year, no joint campaign on land and no strike against our own cabinet, 14 December 2026 (Z, K, 1.93):** the broad coalition under Skrzyński of XI 1925 to V 1926 is offered only when the National Democrats, the Christian Democrats and PSL Piast have no majority of their own or the country is in a crisis, and the card says which reason applies, while otherwise the President appoints their cabinet and the formation page shows only the cabinets that can be formed (1A); the settlement of a coup by a change of the cabinet is a compromise cabinet in which one of the generals of Piłsudski takes Military Affairs under the oversight of the Sejm, the Marshal holds no office and the President keeps his office, and in a draw our organisations made sure that neither side won (2B); the card Piłsudski and the Army is gone for good once the camp of Piłsudski holds a post in the army and is not dealt while Piłsudski is under house arrest, the inspectorate needs no relation and Piłsudski may refuse the function under the minister and the Sejm with a chance equal to our relation (3B); the cheaper credit of the card Capital for Investment works for a year and the card comes back afterwards (7); the tick with the peasant parties left the card Campaign (8); and the page outside the Sejm of the progressive tax offers no general strike against high prices while PPS sits in the cabinet (10).
- **The press and the Milicja in plain sentences, protection without a limit, the coalition card of Chjeno-Piast every time, the bill cards with the debate at once, the strike at once after a refused threat, greyed options in place and no Not now, 13 December 2026 (Z, K, 1.92):** the options of the popular Robotnik, the reportage, the expansion of the Milicja and the Socialist Action say in whole sentences what they bring, with the user's sentences on the Centre of PPS (1–4), and the Milicja and the Socialist Action protect any number of strikes and rallies at once (4A); the roads outside the Sejm name what may succeed (5); the formation card with the one answer O cześć wam, panowie sarmaci comes whenever PSL Piast, the Christian Democrats and the National Democrats bring the cabinet down, and says how PPS voted (6A); the line We file the bill in the Sejm of all twelve bill cards says in whole sentences what the law changes and costs (7B), the debate is the next page of the card and the Sejm votes in the same month (8A), and a passed bill ends the card on its result (9A); after a refused threat the card of the dispute asks at once whether to start the strike (10A); unavailable options stand greyed in their places (11A); the card Budget in Crisis has a plain introduction (12); and Not now left the 24 cards that had it (13A).
- **The press without its distribution and investigation, the contact with the Communist Party of Poland, the progressive tax without the memorandum and the support card only when the cabinet acts against us, 13 December 2026 (Z, K, 1.91):** the distribution of the press left the card of the organisations of PPS, so the reach of the press changes only with the format of Robotnik and with confiscations, and the popular paper sells from reach 40 (1C); the card Contact with the KPP is called Contact with the Communist Party of Poland (2); the press investigation left the Press card (3A); the bill of the progressive tax keeps outside the Sejm only the one-day general strike, without the memorandum of the unions (4A); and the card Support for the Government of a toleration comes only when the cabinet acts against us and says what it did: a package with cuts, a broken promise, the police against our strike or the militarised railways (5a), or our bill rejected with the votes of its parties (5b), while the dispute over the army brings it every half year (a) and without a cause PPS cannot end its support (b), the card offering to assure the premier of our support, to set one condition, as a threat or a request, or to end the support (5A).
- **The descriptions of greyed options, the toleration without a term, the Milicja on the organisations card, five campaigns, the clubs of the Sejm, the splits and the reunion, the armed resistance and the left in defence of the Republic, 13 December 2026 (Z, K, 1.90):** a greyed option keeps its description and gives its reason on a line of its own (1A); after six months of toleration one card offers to keep the support, to win the cabinet over or to end it, a kept toleration has no term and the support card stays in the Parliament deck, and the review after three months is gone (2A); the options of the Milicja are on the card of the organisations of PPS, which comes twice as often (3A); the presidential arbitration is always open and adopts a stronger presidency (4A); two lines are renamed to no coalition with the bourgeois parties and together with the trade unions, each saying what PPS declares (5A); the campaign card has at most five campaigns and two ticks, with the KPP and with the peasant parties, without the land without compensation and the worker and peasant together (6A); the State tab lists the clubs of the Sejm and the polls table has its own style (7B); the pastoral letter comes at most once in two years (8A); a faction splits at most twice, the first split founding a named party and the second joining it, after which the faction is weak and its discontent no longer counts, and three years after the first split good relations bring a card offering the reunion (9); the armed resistance is always open, its chance growing with the Milicja, the Socialist Action and the partners (10); and the agreement of the left is PPS, PSL Wyzwolenie and NPR under the name the left in defence of the Republic, the Centrolew is only the broad agreement, and BBWR is dark steel grey (11B).
- **The contact with the KPP in the Sejm, the talks in the Parliament deck, the bills without resources, the coalition over the cabinet, one expansion of the Milicja, TUR at once, the secular state as our line and the army bill, 13 December 2026 (Z, K, 1.89):** the first page says only that PPS is in opposition and that the March Constitution has been in force since 1921; the card of the contact with the KPP opens with the user's sentence, and while the contact is open the deputies of the KPP vote for the bills of PPS (3B); both cards of the KPP come back after two years (4A); the talks with other parties are a card of the Parliament deck, which is no longer closed half of the months; the warning on parliamentarism comes only after PPS chose that line itself or holds the characteristic (5B); bills, offers to the partners and compromises cost no resources (8A); when our votes cannot change a dismissal there is no card of the motion, and the formation has one answer, „O cześć wam, panowie sarmaci…!” after the coalition of PSL Piast, the Christian Democrats and the endecja, or staying in opposition (10A); the summary of the offer comes only when something is set on it, and the result names the partners and the votes (18A); one expansion of the Milicja replaces the recruitment and the training (12A); TUR is founded once with every course (13B); the secular state is the marked present line towards the Church, with shorter options of the agreement and the truce (14A); the endecja, the Christian Democrats and PSL Piast vote for the civilian oversight of the army (17A); and the cult of Niewiadomski and the wage dispute have new texts.
- **The arrests of the opposition while PPS sits in the cabinet of the camp or backs it, 13 December 2026 (Z, K, 1.88):** the arrests come after every dissolution of the Sejm, also while PPS sits in the cabinet of the camp or backs it from outside; then the police take the leaders of the rest of the opposition and PPS loses nothing, and the event of the arrests offers passing over them in silence, keeping the place and the relations with Piłsudski at the price of the Left, the Centre and both PSL, or protesting and leaving the cabinet or withdrawing the support, which takes PPS into opposition (1B); after leaving, the camp arrests none of the people of PPS (2A).
- **The harvest dispute once in a chapter, the angry government, the agreement in defence of the Republic as an event, the organisations card, the list of the democratic left and the certain arrests, 13 December 2026 (Z, K, 1.87):** the harvest dispute comes at most once in a chapter, at the first harvest with the farm union at a reach of 40 or more, a branch that won works councils is not offered them again, and with the worker-peasant alliance the card offers a settlement with the help of PSL Wyzwolenie (1A); a strike for the resignation of the cabinet lowers the relations with the party of the premier by 5, under BBWR with Piłsudski too (2); the agreement in defence of the Republic is an event from XI 1928 for a PPS in opposition or backing the cabinet from outside when one of the PSL is ready, using no decision of the month, a PPS backing the cabinet withdrawing its support (3B); the card of the organisations of PPS leaves the hand when none of its investments can be made (4A); the joint list of the democratic left, PPS, PSL Wyzwolenie and NPR, is offered at every election, and after the dissolution with the agreement the list of the Centrolew names its parties and those who left, while a list of its left alone worsens the relations with PSL Piast and the Christian Democrats (5B); and the arrests always come after the dissolution against a PPS in opposition, lighter when the camp is weak (6A).
- **The strike page with ticked options, the criticism of parliament under the rule of the camp, one housing cooperative, the debate with the result at once and the discontent of the groups, 13 December 2026 (Z, K, 1.86):** the strike page has no general strike, and the communists, the protection of the Milicja and the solidarity strike are three options ticked and unticked with a click, each with its cost line, the communists joining from cold relations (1A); on the card of Piłsudski's criticism of parliament reforming parliament and not reacting are one option, staying out of the dispute, and when the camp of Piłsudski governs in chapter II the card asks whether PPS stands by the Sejm or by the government (2A); the card of Piłsudski among the landowners no longer offers calling it a matter of the state (3); the card of workers' housing has one housing cooperative costing 3 (4); the debate card of a bill with a majority of its own shows the result of the vote at once, and the forecasts say if the Sejm voted today (5A); and the effects say that the discontent of a group rises or falls (6B).
- **The opening of chapter II, one scheme for every election of the President, „Robotnik”, the amendment with two options and the gains of not taking up a dispute, 13 December 2026 (Z, K, 1.85):** the first page of chapter II says in general how things were before the coup, how it came about, what it changed and where things stand now (1); every election of the President, in 1922, in 1926 and on the path L, begins with our own candidate or backing a likely candidate from the start, for the relations with his party +2, and the page of the last vote comes only when our candidate has dropped out, with blank ballots in 1926 giving the candidate of Piłsudski a chance of 0.80 (2); the month page names no achievements (3B); the Press card names „Robotnik” (4A), and the press campaign and the reportage are one option with the votes and credibility +2 (5A); the amendment of the constitution speaks only of the dissolution of the chambers and has two options (6); the harvest dispute needs no worker-peasant alliance (7A); not taking up a dispute improves the relations with the government by 3 and, in industry and on the railways, lowers the pressure of business by 3 (8A); and the cost line of a strike is shorter (9).
- **A truce with the Church without a change in the relations and the line „Wiara i sprawiedliwość społeczna idą razem”, 12 December 2026 (Z, K, 1.84):** on the card „Linia wobec Kościoła” the truce no longer changes the relations with the Church and the Christian Democrats, the Left of PPS +4 and breaking it −10 (1A); the new first option „Wiara i sprawiedliwość społeczna idą razem” seeks the support of the Church and softens some of our demands: the Church +15, the Christian Democrats +8, the Left of PPS +10, the peasants +2, the intelligentsia −2; it silences the pulpit and the pastoral letters as the truce does, and breaking it costs the Church −20 (2A); the quality pl_church_truce is 1 for the truce and 2 for the agreement.
- **No talks with the bishops, a compromise at most 80% sure and the card „Linia wobec Kościoła”, 12 December 2026 (Z, K, 1.83):** the talks with the bishops left the card „Rozmowy z innymi partiami” (1B) and the price of good relations with the Church stays (2A); a compromise chosen on the card „Debata nad naszym projektem” passes with a chance of at most 80%, while a bill with a majority of its own and a compromise agreed with our partners in a cabinet at filing keep the chance of the forecast (3B); the new one-time card „Linia wobec Kościoła” in the deck „Sprawy partii”, once in chapter I from January 1923, offers a truce with the Church (the Church +15, the Christian Democrats +8, the Left of PPS +8) under which the pulpit does not call to vote against PPS and the bishops issue no pastoral letter until PPS files the bill of the secular school or of the termination of pregnancy, campaigns against the power of the clergy over the school, backs the separation of the Church and the state or passes a secular law of its ministries (then the Church −15), the secular state on our banners (the Church −10, the Left −5, workers and the intelligentsia +2), or the present line; the state is S.actors.church_line and the quality pl_church_truce.
- **A motion to dismiss the cabinet left without our answer is voted before the cabinet's bills, 12 December 2026 (Z, K, 1.82):** a motion to dismiss the cabinet that PPS did not answer in the month after it was opened is voted at the start of the next monthly settlement, PPS abstaining, before the cabinet's review and its new bills, so a falling cabinet can no longer pass a law in its last settlement; an answered motion, and a motion against a cabinet that PPS joins or supports, are voted at once as before; where PPS is in opposition to the cabinet of experts of December 1922 that cabinet no longer passes the currency reform in June 1923, and the złoty comes in April 1924 instead of November 1923, as when PPS answers the card.
- **The follow-ups after years: cards that come in a crisis or under the camp long after a road of a bill card or a law it passed, 12 December 2026 (Z, K, 1.81):** eight new urgent cards come years after a road of a bill card or a law it passed, in a crisis (an unemployment of 7.5% or more, D1) or under the camp, and work as the cards of 1.80, two of them lapsing without effects when unanswered: The Benefit Fund in a Crisis two years after the unemployment law and then every two years; Commissioners in the Sickness Funds after a year of the camp, with a protest without a vote (D4) or our people as advisers; The Town Council Dissolved two years after the town works in a crisis under the camp; The Cooperative in a Crisis with rent loans or evictions; Evictions in Winter in October or November of a crisis, also before 1931 (D2), with a real vote of the Sejm on a short bill or an arbitration office; The Weapons of the Milicja after half a year of the camp, with handing them over or hiding them at the risk of a ban, an armed Milicja of 400 counting in the fighting of a coup (D3); „Piekło kobiet” from January 1930 when we spoke on the termination of pregnancy; and Our Plan of Works Returns in a crisis when a new premier outside the camp has no majority without us, with Labour (D5) or support from outside and the smaller works passed with his clubs; on the cards of the pacification an agreement with the legal Ukrainian parties raises the stakes and breaks on our silence.
- **The follow-ups of the matters: cards that come after a road of a bill card or a law it passed, 12 December 2026 (Z, K, 1.80):** nine new urgent cards come some months after a road of a bill card or a law it passed; each lies two months, costs no decision of the month and, unanswered, takes its weakest answer: The Farm Labourers and the Benefit a year after the benefit without the farm labourers, where supporting the motion brings back the card Protection of the Unemployed with the full bill once the farm labourers' union is clearly stronger (D3); The Levy Comes In Only in Part, with collecting it, the match monopoly for a loan, or letting it go; The Cement and Brick Cartel, with higher prices or the towns' own brickworks; The Sejm Elects the General Inspector, where electing Piłsudski works as the agreement with him and stops the preparations of a coup (D1); A Rally for the University in Lwów, protected by the Milicja, unprotected or called off; The Communists: PPS Is Silent at the third matter not taken up in a chapter, with only an acknowledgement; A Disaster in a Factory, with taking the ministry of labour only when the cabinet has no majority without us (D2); The Unions Want Another Try after our labour bill was rejected, with the threat of a general strike or restraining the unions, which pleases the industrialists and the government; and Elections of Shop Stewards every two years, with keeping the communists off the union lists or sharing the seats; our campaign against the power of the clergy over the school brings the pastoral letter the next month.
- **The relation with the Church: the pulpit, the pastoral letter, the benefits of good relations and the church land, 12 December 2026 (Z, K, 1.79):** the relation with the Catholic Church is a new scale of 0–100, 30 at the start, shown on the Party tab and in the Library, and every change of it moves the relation with the Christian Democrats by half; it is changed by both concordat cards, the funeral of Niewiadomski, The Right on the Streets, the ministry cards of education and of law and the family, the motion on the separation of the Church and the state, the bill cards of the secular school and of the termination of pregnancy and a new option, Talks with the bishops; below 25 the pulpit costs PPS votes among the Polish peasants and petty bourgeoisie before an election, and below 20 the urgent card The Pastoral Letter comes; from 60 the pulpit is silent (A), the Christian Democrats and their unions back our social bills and strikes more readily (B), our campaigns reach the Polish peasants and petty bourgeoisie more strongly (C2), the concordat can be backed for a quick parcellation of the church land (D), and the Left of PPS grumbles every three months (F).
- **The bills as matters of PPS: the Sejm, the roads outside it, or not taking the matter up, 12 December 2026 (Z, K, 1.78):** each of the twelve bill cards is a matter of PPS, on which we can file a bill in the Sejm, act outside it through rallies, strikes, unions, cooperatives and other organisations, or not take the matter up, which brings stated gains, and the limited bills are gone; the next month the urgent card The Debate on Our Bill puts a bill with a majority to the vote, while a bill without one is voted unchanged, carried by one of two compromises for 1 resource or withdrawn; after every vote the page Outside the Sejm offers the roads of the card again (1A); the clubs of a cabinet without PPS vote by their own view when our relation with the party of the premier is 65 or more (2A); the cards have alternate-history options (3A), and the characteristics change the bills and the roads outside the Sejm.
- **The cards after the thirteenth notes of the player: the campaigns on land, the threat of the premier on the budget and the agreement in defence of the Republic, 11 December 2026 (Z, K, 1.77):** the card Campaign has one joint campaign on land, Land for the peasants together with the peasant parties, which improves the relations with both PSL, instead of two, and a new campaign, Land without compensation, demanding the expropriation of the large estates without compensation, stronger among the peasants but much more disliked by the landowners, with the Centre of PPS protesting and the right growing restless (1A); when PPS sits in a cabinet led by another party and votes against its package or abstains, the premier threatens to dismiss our ministers, and PPS gives way, leaves the cabinet or leans on its unions and the Milicja, which makes him give way when the cabinet has no majority without us and otherwise only by chance (2A); and the agreement of the left in defence of the Republic is PPS and PSL Wyzwolenie, while NPR and the Christian Democrats join the broad one without a condition (3A).
- **The cards after the twelfth notes of the player: the amendment of 1926, the reappointed cabinet, our organisations, the unity of the party, the rule of Piłsudski with the portfolios and the Sejm on the top bar, 10 December 2026 (Z, K, 1.76):** the card The Amendment of the Constitution says what its three changes mean, the dissolution of the Sejm and the Senate on a motion of the cabinet, that is an early election within 90 days, the decrees with the force of law and the budget of the cabinet, and its options say what PPS votes for (1); the card The Same Cabinet Again says in the user's words that the Constitution makes a cabinet resign on the demand of the Sejm and that appointing the same ministers again is an open breach of it (2); the card Our Organisations and the Camp has a plainer description (3); the card Unity and Leadership speaks of one faction at a time, and Do not react raises only its discontent (4); the card Towards the Rule of Piłsudski has three options, joining the cabinet or staying in it, backing it from outside or leaving it for support from outside, and opposition, and joining a cabinet of the camp, also on the first card of chapter II, means choosing two of six portfolios on two pages, each bringing its ministry cards, while the camp keeps Military Affairs, the Interior and Foreign Affairs (5A); and the hemicycle of the Sejm on the top bar and in the Library shows the clubs as they sit, not the electoral lists, while the results of an election show each party of a joint list under it (6).
- **The cards after the eleventh notes of the player: the withdrawal of our support, the army, the letter of the KPP, the coup and the elections of the President, 10 December 2026 (Z, K, 1.75):** after PPS ends its support or leaves the cabinet there is no page with a motion to dismiss it: a cabinet without a majority without us resigns at once and a cabinet with one governs on, as the option says beforehand, also when breaking the coalition, leaving over the cuts and in the austerity of 1926 (1); the card Unrest in the Army no longer says who would count in the fighting of a coup (2); the open letter of the KPP comes once, in April 1923 (3A); the outcome of the coup is told in the user's words, the demonstration of the followers of Piłsudski ending in several days of fighting in and around Warsaw and hundreds of victims, the units loyal to the Marshal winning and the government with the President resigning, and our organisations too weak to help either side, with the other cases in the same style (4); the balance of the coup at the start of chapter II says only what changed, without the march, the bridge, the names and the characteristics (5A); and the election of the President after the coup is two separate elections, each with our own decision and result, as on 31 May and 1 June 1926 (6).
- **The cards after the tenth notes of the player: the characteristics on the month page, the unity of the party, the review of a toleration and the answers of the parties, 10 December 2026 (Z, K, 1.74):** the month page no longer says that a characteristic starts or stops working (1); on the card Unity and Leadership the option Stand firm is gone and Do not react has its effects (the discontented faction +5, the others −3) without using the decision of the month, a concession is offered only to a faction with a demand, with the user's sentence that we can satisfy the faction with a concession before the discontent turns into open revolt, and a faction without a demand can be persuaded for 1 resource (2A); the review of a toleration is one simple card, after the original's Dealing with Toleration, saying what the cabinet relies on in the budget and offering to keep the support, to try to win it over to financed benefits for the unemployed for 2 resources with a chance equal to our relation with the premier, a threat only when it needs our votes, or to end the support (3B); and the answers of the parties say in plain sentences who agrees and who refuses and why, the parties with the same reason together (4).
- **The cards after the ninth notes of the player: the description of a wage dispute, the strike, the government that gives way, our demands on Grabski and the crisis, 10 December 2026 (Z, K, 1.73):** the card of a wage dispute says what the situation is and what caused it (real wages, what a worker can buy with the pay, have fallen because prices rise faster than earnings), that the activists of PPS lead the class unions so the party decides, how strong the communists are among the workers, how readily the government gives way to a threat and what we can do (1A); the subtitle of the strike says that the communists and the Milicja are choices of the next page (2); a government that gives way to a threat accepts our demands in a whole sentence, and so does PPS when it accepts the offer of the government (3); our demands on Grabski, once the terms of the stabilisation, open only when he has no majority without PPS, on a page called The repair of the currency with options in plain words (4B); and the sentences on the crisis and on good times say plainly which parties lose or win voters and why we lose them too (5).
- **The campaign In defence of the Republic counts for the broken word of the Left, 10 December 2026 (Z, K, 1.72):** a public promise of PPS is now a press campaign in defence of democracy or the issue campaign In defence of the Republic in the last 12 months, so after either of them restraint after the assassination of the President and silence on the commemoration of the assassin anger the Left (+3) as before, and the note on these options names the campaign we held last.
- **The cards after the eighth notes of the player: Piłsudski and the army, the results of the cards of the line in one sentence, the contact and the cooperation with the KPP, the fall of a cabinet in plain words, the summary in opposition and the card of a wage dispute, 10 December 2026 (Z, K, 1.71):** the card Piłsudski's Influence is called Piłsudski and the Army and in chapter I comes only from July 1923, when Piłsudski holds no function in the army, says that there is a dispute over who should command the army and that this is only the position of our party, not a law, and its options are Give the army to Piłsudski, Piłsudski in the army but under a minister responsible to the Sejm, and The army answers to the government and the Sejm without a separate power for Piłsudski, with the same effects (1A); the cards of the line no longer speak of the next change of the line (2), and the result of every option begins with one sentence of what PPS declares or confirms (3A); the card Contact with the KPP comes at most twice in a chapter, and while the contact lasts a new card Cooperation with the KPP comes every six months with a joint meeting against high prices and unemployment, the contact on strikes only, or a break of the contact (4A); a fallen cabinet is described in two plain sentences, the cabinet named by its prime minister (5A), without the sentence that the head of state has no candidate for a cabinet of experts (6); in opposition the summary page is called Summary and its button We stay in opposition (7); and the card of a wage dispute is called A wage dispute in industry and on the railways (10B), no longer says that the workers look to PPS (8) and gives each branch on a line of its own, with the strength of the organisation, the readiness to fight and the trust in PPS (9A).
- **The cards after the seventh notes of the player: the summary of our offer in lines, the result of the formation in one sentence, the rule of the election of the President, the card after the assassination and the broken word of the Left only after a campaign, 10 December 2026 (Z, K, 1.70):** the summary of the offer of a cabinet has no label Our offer and no programme, each fact standing on a line of its own (the kind of cabinet, the role of PPS, the prime minister by name and, when they apply, the portfolios of PPS, the support of the minorities, the price of going against the Naczelnik and the terms) (1); the summary shows a verdict only when the offer fails or PPS stays in opposition, then without repeating that PPS stays in opposition (2B); the result page after the offer says in the user's words that the Sejm expresses its support for the cabinet and the new Council of Ministers is appointed, with one sentence before it only when our offer did not win the support of the Sejm or PPS stayed in opposition, and without the offer, the forecast of the vote and the answers of the clubs, while the note on a minority cabinet stays (3A); the rule of the election of the President says that the vote goes in rounds and after each round the candidate with the fewest votes drops out (4A); the page of the assassination in the presidential sequence no longer names the Marshal of the Sejm (5); the card After the Assassination ends with the sentence that we must now decide how PPS answers the assassination of the President (6A) and the result of restraint says that PPS condemns the assassination and calls for calm without bringing people into the streets (7A); on that card and on the commemoration of the assassin the sentence on the broken word of the Left appears only after a campaign in defence of democracy in the last year (8A).
- **The cards after the sixth notes of the player: TUR at once, the contact with the KPP, the committees of the unemployed, the speech in September, the strength of the unions, the variants of a cabinet in lines and the folded unavailable options, 10 December 2026 (Z, K, 1.69):** the Workers' University Society (TUR) is founded, and raised to each next level, at once instead of after two months, and its description says that it is the educational organisation of PPS and explains each course in a few words, without the reading rooms (1A); the card Contact with the KPP has the user's introduction and reason and the new option Do not take up the contact, which costs nothing, does not use the month's decision and lets the card come back in six months (2A); the new event Committees of the Unemployed comes once in chapter I, in the first winter month from December 1925, or from December 1924 when unemployment reaches 8%, with the demands of the communists for benefits for all the unemployed, a stop to evictions and payments under the control of the unemployed, and four answers: join the committees, stay in the relief committee and bring the demands to the Sejm for 1 resource, distance PPS from the committees, or do nothing (3O); in a game from July 1922 Piłsudski's speech of 1922 comes in September 1922 and may be answered until November (4A); the cards of the unions give the present strength of the organisation of a branch in words and the result says how it changed, and the Party tab speaks of the strength of the organisation instead of the reach (5A); the introduction of the cabinet formation ends with the user's sentence (6), each variant of a cabinet is described in lines (status, line, prime minister, who backs it with the votes, who is against, the Sejm, and in a coalition who refuses, the first budget, the minorities and the programme) (7A), and the general rule of chapter I is no longer shown as a reason (9A); unavailable options are folded on every page under one row Show unavailable options (N), through foldUnavailable in out/html/game.js and out/html/game.css (8A).
- **The cards after the fifth notes of the player: the threat without need, the army, the crisis cabinet, the grudge of a union, the Hromada, the dues, the bills of the right and Akcja Socjalistyczna, 5 December 2026 (Z, K, 1.68):** when the cabinet has a majority without PPS, the threat to withdraw support or to leave the cabinet is greyed with the reason, and the review card says so in a plain sentence, while a request without a threat stays (1A); the card Unrest in the Army quotes the words of Sulejówek without the name of the general and gives the user's sentences that the main trigger of the dispute is the removal of Piłsudski from the command of the army and that weak, unstable governments make his supporters more confident, the option of the cabinet is Offer Piłsudski a high post in the army, and the new option We stand with the Marshal improves relations with Piłsudski by 6 without changing the pressure towards a coup (2, 2A); the card Threat of a Coup no longer comes (3); after a failed coup the crisis cabinet governs, without the names of the President and of the fallen premier (5A); the card of the grudge of a union names the month of the cause, and the dispute expires after a year (6A); the Hromada has the user's three answers, and its introduction lost the sentence on the question of the Marshal (7); the card of the electoral base is called Kogo reprezentujemy (8A); a cabinet appointed without a vote shows the seats that back it instead of null, and the card of support names the month of our decision (9A); each level of dues changes the collection by half a step (10); on the three bills of the right Do nothing replaces the joint front (11A); after the reorganisation the Milicja is called Akcja Socjalistyczna everywhere (12B).
- **The cards after the fourth notes of the player: the introduction of the cabinet formation, the Marshal, the last vote for the President, the Milicja, unity and the rests of the cards, 5 December 2026 (Z, K, 1.67):** the introduction of the cabinet formation after an election says in plain sentences that the present cabinet of Julian Nowak stays in office until a new one is formed and that the Naczelnik wants Nowak to lead a cabinet of experts (1A); the options of the elections of the Marshal name the party of the candidate, with his name in the description, and backing Rataj counts as a kept agreement with PSL Piast needed for a joint list, without the committees and the standing orders (2, 2b A); every election of the President ends with the last vote, where PPS votes for one of the two finalists, named without their votes, or casts blank ballots, a vote for a candidate improving the relations with his party by 2 and a vote for the candidate of the right also raising the dissent of the Centre and the Left by 6 (3); the page The presidency begins lost its second paragraph (4); the results of the clashes of the Milicja and the options on the services in honour of Niewiadomski say in plain sentences what happens: street violence, an investigation of the prosecutor and, under a repressive cabinet, the ban of the Milicja (5–8); a used party card rests 4 months instead of 3 and Party work 2 months instead of none (9A); on the card Unity and Leadership a concession costs no resources, the postponement is gone, and Stand firm (the faction +5, the others −3) and Do not react, which does not use the month's decision, are new (10); the grudge of a union says that the workers of the branch are reluctant to follow the calls of the party (11A).
- **The cards after the third notes of the player: the opening page, the criticism of parliament as an event, plainer texts and no economic programme, 5 December 2026 (Z, K, 1.66):** the opening page Poland, July 1922 says that the prime minister is the non-party Kraków conservative Julian Nowak at the head of a cabinet of experts, a compromise of the Naczelnik and the Sejm, that PPS is in opposition, and that the March Constitution of 1921 gives the Sejm great power and will work in full after the election of 5 November 1922, when the new parliament elects a President in place of the Naczelnik, without the summer dispute, the Senate and the prices (1A); Piłsudski Criticises Parliament comes on the screen again like every event, at once in the opening month, with its three answers and the new Do not react, which records silence and changes nothing else, no answer uses the month's decision and the Parliament deck has no timed card any more (2); the introduction of the card Talks with Other Parties says without repetition that thanks to good relations partners accept our offers more readily, which helps to agree a joint list and to build a cabinet (3); the top of the card Trade Unions: Organising says what strong unions are for and that the card comes back in two months (4A), and the options of the branches carry the user's own sentences beside the reach, with peasant strikes at the user's request (5); the card Economic Programme left the game with its effects, so campaigns get no bonus among the groups it served, voters do not react to measures that match or contradict it and the agenda shows no priorities, while the card of the electoral base keeps its own bonus (6A); the top bar, the State tab and the creator of cabinets call Nowak a non-party conservative, which the source register records as a gameplay simplification against his ties to the Stronnictwo Prawicy Narodowej, and the other prime ministers without a party stay non-party.
- **The cards after the second notes of the player: the grudge of a trade union, the talks by groups, the contact with the KPP and the founding of BBWR, 5 December 2026 (Z, K, 1.65):** the option on the card of the presidential election is called Put forward a candidate of our own, with Zygmunt Marek named in its description (1B); the card A trade union holds a grudge against PPS says which branch holds the grudge and why, and what follows from it, the meeting with the activists answers every open grudge of the branch, and the new option Do not give way ends the dispute at the cost of the union's trust without lowering its dissent (2B); the page The same cabinet once more explains that after the coup the cabinet of the camp of Piłsudski rules without a majority, the Sejm voted no confidence in two ministers and the President appointed the same cabinet again, which circumvents the rule of the March Constitution that the cabinet resigns on the demand of the Sejm (3A); the card of the Hromada says that it is a mass movement of Belarusian peasants and workers that works closely with the communists (4A); PPS may start from the list of BBWR only with very friendly relations with Piłsudski, at least 75 (5A); the founding of BBWR, or of the ZNR on the path C, is announced on a page of its own with the single button We take note (6A); the card Talks with Other Parties has talks with the parliamentary left (PSL Wyzwolenie and NPR), with PSL Piast, with the right (the Christian Democrats and the National Democrats), with the clubs of the national minorities, with the communists and with BBWR or the ZNR once it exists, one talk improving the relation with every party of the group that has seats and the talk with the party of the camp only the relation with Piłsudski (7, 7a, 7c A); the contact with the KPP is a one-off card of its own (7b); after the election of 1928 on the path S the results and the hemicycle stay on the page when the cabinet of the camp stays (8); the top bar and the State tab call the public violence street violence (9A).
- **The cards after the notes of the player: the Committee, the talks, the army and lower dues, 5 December 2026 (Z, K, 1.64):** the card Defence of the Constitution, a former action of the Committee, left the game (1A); the card Talks with Other Parties has one talk with the clubs of the national minorities, which improves the relations with the Jewish representation and with the other minorities alike (2A); there is no Sejm committee of inquiry in chapter I, while in chapter II it works as before (3B); when Piłsudski leaves in VII 1923 PPS may send a delegation to Sulejówek for 1 resource, the Piłsudczycy content, Piłsudski closer and the Centre displeased, in place of the general farewell (4A); the dues bring a ninth of a collection every month instead of a sixth, 0.2 instead of 0.4 a month at the start (5C); the card of the Committee has three buttons, a candidate of the Centre, of the Left and of the Piłsudczycy, each with the count of its seats chosen and without names, under a summary Chosen: 1/3 with the current and the name of each person, and the Left has a third candidate, Adam Próchnik (6A); in chapter I the card Unrest in the Army comes no earlier than XI 1925 and recalls the words of General Orlicz-Dreszer on the sure sabres tempered in victories instead of a march on Warsaw, its option Criticise Piłsudski opposes the pressure of the military, and the joint declaration with the clubs of the minorities is gone (7a–7d); the card Unity and Leadership states the demand of a faction in a plain sentence (8A).
- **Chapter I starts in July 1922 with the cabinet of Nowak, 5 December 2026 (Z, K, 1.63):** new games start in July 1922 rather than January, with the compromise cabinet of Julian Nowak already in office (1A, a simplification of a few days, as Nowak was appointed on 31 July) and PPS outside it without any agreement (2A); January–June 1922 is past, so there is no cabinet of Ponikowski and no card of its support, but Piłsudski speaks on his dispute with the Sejm in July and PPS may answer on the card Piłsudski Criticises the Parliament until IX 1922 (3B); PPS starts with what a passive PPS has in July 1922 (the money of the party 3.9, the reach of the unions 26.6 in industry and on the railways and 16.6 among the farm labourers), the economy and the mood of the country take the values of the same moment (4A) and the relations with the parties stay (5A); the menu says Chapter I: from July 1922, the first page tells of the cabinet crisis of the summer of 1922 and the demonstrative strike of 18 July, and the Library has the page Poland in July 1922 and new dates in the timeline; the elections to the Sejm come in four months, on 5 November, and to the Senate a week later; the index of real wages still counts from January 1922 = 100; saves from January 1922 still load.
- **The card Police without the training and the police off the top bar, 5 December 2026 (Z, K, 1.62):** the training of the police left the card Police, as it cost a budget unit and the command and the lawfulness of the police it raised had no effect in the game, while a training under way in an old save still ends (P1A); the card keeps the three decisions that work and Do nothing, and its page says that the minister decides whom the police pursue and whom they protect instead of showing the state of the police; the cut of the establishment gives the budget one unit and a little violence but no longer lowers the capacity of the police, which had no effect either, and its text no longer speaks of weaker police (P2A); a separate small release, with the start in VII 1922 to be 1.63 (P3A); the top bar had no police panel since 1.61, and the game no longer computes the hidden police mirrors of the top bar and the status line. State: the police values `S.security.police` stay for old saves and the project type `police_training` stays; removed mirrors `pl_gc_police_command`, `pl_gc_police_lawful`, `pl_gc_police_words`, `pl_def_police`, `pl_def_police_capacity`, `pl_def_police_command`, `pl_def_police_lawful`, `pl_def_police_protection`, `pl_def_police_words`.
- **The top bar and the Party tab after the player's notes, four kinds of party work and the open letter of the KPP, 5 December 2026 (Z, K, 1.61):** the card Unity and Leadership comes only when the dissent of a faction is at least 30, without the option of the line towards the communists, with two sentences on top (2A); the line of Piłsudski left the Overview and his relation is a word among the relations of the Party tab (3C); the state of the country has longer names (Support for democracy, Public discontent, Public violence, Mood in the army with the last word rebellious, and the Threat of a right-wing revolt: low, growing or high, always shown), also on the State tab, the Polls, the Library, the chapter report, the card of the defence of the constitution and the glossary (4A); the Party tab lost the goals of the chapter, the government panel (now on the State tab), the biographies of the Committee and the party-line panel (5–8); each scale of the characteristics has one sentence on what its two ends give (9A); the police panel left the State tab and the Library, as its values had no effect (10A); the card Party Agenda has four kinds of work, with the factory rallies joined to the work in the unions, and the cooperation with the communists moved to the card Talks with Other Parties in place of the talks with the KPP, each use raising the acceptance of the cooperation by 5 in every faction (11A); the new rare card The Open Letter of the KPP in IV 1923 and IV 1926 of chapter I, once each, with three answers (joint action, action without communist slogans, refusal) working through the relation with the KPP, the factions, radicalism, the mobilisation of the right and the acceptance of cooperation. State: `S.actors.communist_cooperation.letters` (`letter_1923`, `letter_1926`: the answer and the month), `S.politics.due.polish_event_kpp_letter`; mirrors `pl_kl_intro`, `pl_kl_result`, `pl_pils_relation`, `pl_pils_relation_shown`, `pl_pa_kpp_capped`, `pl_pa_work_kpp_why`; removed `pl_top_pilsudski`, `pl_unity_kpp_line_show`, `pl_unity_kpp_line_why`.
- **The audit of chapter II: democracy under the camp, the trial of the coup and the good years of the budget, 5 December 2026 (Z, K, 1.60):** the audit of chapter II on five routes of a player to 1 I 1931 and a review of all its texts; in chapter II democracy grows only up to 55 under the camp of Piłsudski and up to 75 on the paths L and C, the defence of the constitution included, and under the camp it erodes by 0.01 a month for each point of the strength of the camp above 30, chapter I unchanged (D1A); on the card In Defence of the Republic an option whose partner has a relation below 55 is greyed with the reason, and the threshold left the text of the option (D2A); the new event of the path L The Trial of the Coup, from VI 1927 and at least six months after the start of the path while Piłsudski is under house arrest: PPS demands an open trial, backs the pardon of the President or keeps silent, with effects only through relations, the currents and the demand of the Piłsudczycy for an amnesty (D3A); the budget fell below zero in 1926–1928 because the pool entered chapter II at about zero and the bills of the cabinet spent it at once, and two months below zero are a fiscal crisis that cost the camp 10 points of strength instead of giving 10 in the good years, so in chapter II the pool now gains 1 in I and VII 1927, 1928 and 1929 (D4A); the TUR course for white-collar workers stays out of reach in opposition (D5A); fixes: the armoured-cruiser events of the German game no longer show in the Polish game, the early-election card works only against the Sejm of 1922, a dissolved Sejm moves no committee and has no clubs to join, the cabinet of the camp is no longer called a cabinet of experts, the answers of the partners are sentences without scores, the cabinets of 1923–1925 are of the centre and the left rather than the Centrolew, and the cards of the amnesty, the ultimatum, the President, the pacification and the dissolution on the path L keep two sentences on top. State: `S.chapter_two.events.coup_trial` (`choice`, `t`), the pool events `good_years_1927_1` to `good_years_1929_7` in `S.economy.pool_events_done`; mirrors `pl_c2_ct_intro`, `pl_c2_ct_result`, `pl_c2_cl_left_why`, `pl_c2_cl_broad_why`, `pl_c2_rc_partners`, `pl_c2_lpc_dissolved`, `pl_c2_cg_social_cost`, `pl_e3_faction_gen`, `pl_e3_among`, `pl_org_cash_words`, `pl_cuts_treasury`.
- **The pairs of the new poles of the scales and the second coup, 4 December 2026 (Z, K, 1.59):** twelve pairs of the new poles of the scales each open one option on a card that already exists, marked as available thanks to both characteristics (1A): nationalism and militarism give the Milicja one joint training with the Związek Strzelecki; the party of the towns and reformism a TUR course for white-collar workers; the party of the towns and unionism union men on the boards of the sick funds; the party of the towns and multinationality joint actions with the Bund in the towns; radicalism and multinationality a joint front with the Hromada and the communists, which stirs the right, angers Piłsudski, the Piłsudczycy and the Centre of PPS and may bring the police on our meetings; each of these once, for 1 resource and the month's action; on the ministry cards nationalism and etatism give the port of Gdynia and the railway to the coast, etatism and reformism one state institution of social insurance, etatism and the worker-peasant alliance a parcellation on the credit of the Państwowy Bank Rolny, radicalism and nationalism a parcellation that starts with the German estates (without our ministry of agriculture, the same parcellation as a third variant of the bill card Land Reform, filed by our club or proposed to the partners), and etatism and militarism state arms factories; two pairs work without a card: with nationalism and parliamentarism (the Polish majority) PSL Piast, NPR and the Christian Democrats view our bills more kindly and the clubs of the minorities less kindly, and with parliamentarism and the worker-peasant alliance both PSL view them more kindly, the land reform most of all; in the coup in the Sejm of chapter II the call of PPS brings the workers of Warsaw beside the defenders of the Sejm (×1.3 for the government), so with the defence of PPS Piłsudski wins about three times in five instead of nine in ten (2); the bill on the oversight of the army comes in chapter II on the paths L and C without an open military case, and not on the path S (3A); every decision now has a cost line, Koszt: 0 included, about 140 options on 34 cards (4A); fix: on the path L the pacification also comes in the campaign of an early election, from IX 1930.
- **The tuning of chapter II with the cards of chapter I, 4 December 2026 (Z, K, 1.58):** on the path L after the election of 1928 the National Democrats and the ZNR stay in opposition to the non-party premier, so the cabinet of Skrzyński is a minority cabinet that may fall (1A); cabinets fall only by the mechanics of chapter I (2A): in chapter II the opposition also moves to dismiss a cabinet without PPS, and a PPS in opposition answers on the card Support for the government with the two options of chapter I (to support the motion or to stay out of bringing the cabinet down); every six months, with a chance of one in five, PSL Piast and the right may present the competing offer of Chjeno-Piast against a cabinet without the ministers of PPS and Piast, and its clubs come first in the formation of the next cabinet; an early election in the autumn of 1930 follows the existing rule; in the election of the President in December 1929 the card still shows no votes, and PSL Piast and NPR give Daszyński their second votes only when PPS has good relations with both (70), so the President in office stays the favourite (3); in chapter II the bills of a date come about every six months instead of four, the bills of the economy only from 1929, the oversight of the army joins the bills of a date, and the new bill card Termination of Pregnancy comes only in chapter II, from 1930; every bill still once a chapter (4A); on the path C without a cabinet of the right the pressure of Piłsudski grows by a point a month, and an agreement with Piłsudski holds the ultimatum off only until its first review in chapter II, so the ultimatum comes in most games before the election of 1928 (5A, answer A to part 4); the pairs of the new poles wait for a separate release (6B); Piłsudski as Premier is a new card of the Government deck for a PPS in any cabinet, in chapter I and on the path C, while Piłsudski is neither Naczelnik, nor premier, nor an agreed candidate; the premier resigns at once and PPS may name Piłsudski on the card of the formation if the partners agree, and the threat of a coup falls (−20) only after his appointment (7, answer A to part 7); fixes: after a second coup the cabinet of Bartel is the camp's cabinet, so the events of Sanacja come after the election of 1928 on the path S; the top bar shows the surname of the premier without the party in brackets; the note Parties of the Library in chapter II no longer says that BBWR and the Centrolew belong to later chapters; about 85 options of the events of chapter II gained a cost line; the line Power of the balance of chapter II counts only the months of that chapter; the support of Piłsudski in the coup names its true change of the relation (+12 and +8).
- **The characteristics as five scales, 4 December 2026 (Z, K, 1.57):** The eight bars of the characteristics became five scales with two ends — radicalism and reformism, parliamentarism and militarism, nationalism and multinationality (the former federalism; the internal id `federalism` stays), the party of the towns and the worker-peasant alliance, etatism and unionism; strike action joined unionism (1A), the general strike opens with unionism working for two years and the pairs with strike action are pairs of militarism and unionism (7A); a decision for one end first moves the marker out of the opposite side, an end works from 10 on its side and stops below 7, and without matching decisions the marker drifts back to the middle; there is no limit of three, each scale works on its own (4A), the strength grows with time as before (5A) and every marker starts in the middle (6A); nationalism is built by polonisation, no cooperation with the Jewish organisations, the dominance of the Polish language in the schools, the protection of the eastern border, silence about the repressions of the minorities or a part in them and the softened bills of the right, and gives stronger Piłsudczycy, closer NPR and Christian Democrats, stronger campaigns among the Polish petty bourgeoisie and more distant clubs of the minorities; the party of the towns is built by the lines A workers' party and A broad democratic party and the organising of industry, and gives a slow monthly drift of the intelligentsia to PPS, stronger campaigns among the intelligentsia and the workers, weaker ones in the villages and more distant peasant parties (2A with the user's note); etatism is built by the decisions of the economic and social ministries that the state carries out and the budget plans of PPS, and makes the reforms of our ministries win more voters while the unions grow more slowly (3A); the decisions that leave the matter to the unions and the cooperatives build unionism; the Party tab shows the scales with the marks of the threshold and the marker, and the Library, the Overview, the month page and the balance name the working ends; an old save is converted; fixes: multinationality now brings the clubs of the minorities closer, which it had not done since 1.41, and the top bar names the characteristics in the nominative.
- **The path C, Piłsudski in the shadow, 3 December 2026 (Z, K, 1.56):** After a compromise in the coup, or without a coup, chapter II is played month by month on the path C until it is decided who governs, then it goes on on the path S or L with their content and dates counted from the switch: the rules of 1.40 (preparations under a cabinet of the right, at pressure 55 or at the latest in X 1927, the coup at the latest in I 1928; half the pressure after a compromise, +5 for each fall of a cabinet), the ultimatum of Piłsudski instead of the warning (give way, reject, or mediate for 1 resource), a second coup in the Sejm with only the stance and the Milicja, no settlement and no end of the chapter, and, without a coup, the list of the Związek Naprawy Rzeczypospolitej at the election of 1928 without abuses (a joint list only at relation 70; the Piłsudczycy demand it otherwise): its largest club gives a cabinet of Piłsudski on the path S with a weaker camp, otherwise the path L without arrest, an amnesty of the political prisoners only and Mościcki as his candidate in December 1929; the amendment and the Hromada come on the path C too; every option of the cards of the amnesty, the President and the lists names its cost.
- **The path of the legal government, stages 2–3 and the balance of chapter II, 3 December 2026 (Z, K, 1.55):** The path L is played to the end of chapter II: the amnesty of 1928 (yes or no; Piłsudski freed, then speaking against the Sejm, without a second coup), three bills of the right brought by the Polish majority (numerus clausus, the schools in the Kresy, settlers in the east) answered in the Sejm, in the streets or by an alliance, or blocked or softened in a cabinet with PSL Piast or the Christian Democrats, the affair of the contracts, the election of the President in December 1929 by the clubs of the National Assembly, the crisis of 1930 with the cuts card or the cut of the benefit, the pacification decided by our Minister of the Interior and absent under a left cabinet without it, and the end on 1 I 1931 or after an early election that follows a long crisis of the cabinets; in chapter II the premier is always the leader of the largest club of the coalition; the top bar no longer prints empty details as 0.
- **The path of the legal government, stage 1, 3 December 2026 (Z, K, 1.54):** After a victory of the legal government chapter II is played month by month until the election of 1928, the Marshal and the new cabinet, then a page in preparation: the crisis cabinet of Skrzyński or the cabinet PPS sat in, the card Piłsudski in Sulejówek, the reckoning of a PPS that backed Piłsudski, an amendment that needs two thirds of the votes, the Hromada with our Minister of the Interior, May Day, the election without BBWR and a cabinet of the centre; the party cards of chapter II are the month's action.
- **The path of Sanacja, stage 3 and the end of chapter II, 3 December 2026 (Z, K, 1.53):** On the path of Sanacja chapter II is played to its end: the sabres in the Sejm, the price of a place beside the cabinet, the votes of no confidence, the congress in Kraków and the list of the Centrolew, the dissolution of the Sejm with the second wave of BBWR, the arrests and the answers to them, the confiscations of Robotnik, the pacification, the first signs of the depression, the election of 1930 and the balance of chapter II.
- **The path of Sanacja, stage 2, 3 December 2026 (Z, K, 1.52):** On the path of Sanacja the game goes on after the election of 1928 to October 1929: the split of the Piłsudczycy from the mechanics into the club of PPS – dawna Frakcja Rewolucyjna behind the cabinet of the camp, May Day once in the chapter, the congress of the International, the overspent budget and the Tribunal of State, the cabinet of the colonels, and the card In Defence of the Republic, the first step of the Centrolew, only in opposition.
- **BBWR, the election of 1928 and the Marshal, 29 November 2026 (Z, K, 1.51):** On the path of Sanacja BBWR is founded as a tenth party two months before the vote (added to the roster at runtime), takes a share of the voters of the other parties scaled by the strength of the camp and gains up to four points by the abuses; the election of 1928 is held in chapter II, the cabinet of the camp stays, a lost election may be contested, the new Sejm elects its Marshal (Daszyński, Bartel or Rataj), and the game pauses; the joint list with the camp, the list of BBWR for a subordinated PPS and the push for an early election.
- **The path of Sanacja, stage 1, 29 November 2026 (Z, K, 1.50):** On the path of Sanacja chapter II is played month by month from the election of the President to the end of the term of the Sejm in November 1927 (`PolishSecurity.chapterTwoStart`, `S.chapter_one`): the cards of its first stage (the amendment, the reappointment of a dismissed cabinet, Nieśwież, the press decree, our man in the cabinet, the Hromada, the card of the stance towards the rule of Piłsudski, the organisations and the camp), hidden precedents, the mechanisms of chapter I closed, the bills of a date one at a time, a second route to the portfolio offer and a stronger relation for backing Piłsudski in the coup.
- **The entry of chapter II, 29 November 2026 (Z, K, 1.49):** Chapter I ends with the coup or at the latest with December 1926 (`PolishInstitutions.dateEndpoint`, reason `end_of_1926`; the coup window closes in December, the warning at the latest in September); the button Chapter II enters chapter II once on the path of the outline (`PolishSecurity.chapterTwoEnter`, `S.chapter_two`): S after a victory of Piłsudski (the Marshal acting as President, the cabinet of Bartel), L after a victory of the government (Piłsudski under house arrest), C after a compromise or without a coup; points for the characteristics for the part in the coup, a hidden strength of Sanacja and leverage of PPS, the page The balance of the coup in words, the opening of January 1927 without a coup, on the path S the card The cabinet of the camp of Piłsudski (join only when he needs the votes of PPS, back from outside, opposition), then the page in preparation.
- **The historical start of chapter II, 29 November 2026 (Z, K, 1.48):** A game started from chapter II loads the historical state at the end of May 1926, built by `npm run build` (`tools/scenarios/chapter2.cjs` → `out/html/chapter2_start.js`): the scripted course of chapter I to April 1926, the coup of May 1926 won by Piłsudski with PPS and the railway workers (`PolishSecurity.historicalCoup`), the balance of chapter I, Rataj acting as President and the cabinet of Bartel backed by PPS from outside (`historicalAfterCoup`, `PolishGovernment.historicalCabinet`); the start page shows the situation and the tabs of the top bar show the state.
- **The coup in chapter I and the choice of a chapter, 28 November 2026 (Z, K, 1.47):** The coup belongs to chapter I again: the chapter ends with its outcome, and the balance follows it (`coupEndpoint` resolved, `coupDue`); after the balance the button Chapter II leads to a page in preparation (`polish_chapter_two`); a game of 1.40–1.46 ended at the outbreak still plays the coup after its balance. The start menu offers Chapter I (the game), Chapter II (a page of the historical situation right after the coup of May 1926; the state follows in 1.48) and Chapter III (in preparation, not clickable).
- **PPS in a cabinet in chapter I, 28 November 2026 (Z, K, 1.46):** In chapter I PPS enters a cabinet only in the broad cabinet of Skrzyński or, rarely, in a centre-left cabinet with PSL Wyzwolenie, PSL Piast and NPR in a crisis of 1923–1925 with friendly relations (65) with all three (`PolishGovernment.chapterOneMemberStatus`; a later chapter or `S.chapter.cabinet_rule` 'open' lifts it). From April 1926 the urgent card Budget Cuts: stay and put our name to them, fight for 2 resources (the card back in a quarter) or leave the cabinet (`PolishProjects.cutsChoose`, `S.politics.cuts_1926`); the review of the protection of 1926 stays for a supporter.
- **Bills as cards of their own, 28 November 2026 (Z, K, 1.45):** The two cards of the initiative left the Parliament deck; each of eleven bills has a card of its own that comes at its moment (a date or a situation) and lies three months, once a chapter and at most twice in the game (`PolishProjects.BILL_CARDS`, `billWindows`, `lawCardRecord`); the termination of pregnancy not in chapter I. Outside the cabinet the club files it as before; in a cabinet without the ministry PPS proposes the full or the limited version to its partners, closed with the name of a partner who would refuse, and the cabinet files it (`billMode`, `billRefusals`, sponsor `cabinet`); with the ministry the card waits. A limited, rejected or withdrawn bill is done for the chapter; parliamentarism and reformism let a rejected one come back once.
- **The amendment of the constitution, 28 November 2026 (Z, K, 1.44):** The page of the constitutional debate comes in June 1925 and PPS announces its postulates without an order and without a forecast; the monthly Constitutional Committee and the vote card are gone. In June 1926 the event The Amendment of the Constitution: the government (the premier's party and partners, or the supporters of a cabinet of experts) takes a postulate all its parties agree with, a neutral one with PPS in the cabinet or warm relations with each party, never one a party is against (`PolishProjects.amendmentDecide`, `debate.amendment`); the amendment passes without a vote. A coup first leaves the postulates for chapter II.
- **The government and the economy, 28 November 2026 (Z, K, 1.43):** Hard times weigh on every cabinet and good times help it (`PolishEconomy.settleGovernmentClimate`, `S.economy.climate`): in a month of crisis each party of the cabinet loses a twelfth of 4% of its voters, a supporter from outside half; a decline counts half, in full at 8% unemployment; growth gives back half; the voters go to the other parties of the same cells. The wear of PPS of 1.32 is part of the rule. The Support line of the month page names the other parties of the cabinet once and PPS every month. The month page has no Committee column any more: the decks stand in the middle and the Party tab lists the members with their currents.
- **The Committee by currents, 28 November 2026 (Z, K, 1.42):** The composition card with its long list of candidates and the actions of the members of the Committee are gone. Once a year from 1923 the card The Central Executive Committee (the same scene and image) fills three seats: for each the player picks a current — the Centre, the Left (at most two seats) or the Piłsudczycy — and the current names the person in a fixed order (`S.actors.pps.ckw.seats`); confirming is the month's decision; a seat gained +2 strength −2 dissent, a seat lost +3 dissent, an unchanged Committee −1 dissent a seat; the portraits of the main page show the three members with one sentence of biography and no actions. The defence of the constitution of Niedziałkowski became a card of the party; no emergency collection.
- **Characteristics by themselves, 28 November 2026 (Z, K, 1.41):** The characteristics work by themselves: an indicator raised by decisions, working from 10 and stopping below 7, at most three at once (the strongest), reformism and radicalism exclusive; an indicator loses half in a year and a half without matching decisions; reformism–radicalism and parliamentarism–militarism are opposites (a gain lowers the other by half); a line announced by PPS feeds its characteristics every month (`profile.announced`; the opening line feeds nothing; the card Political direction feeds each of its two characteristics at half). No congress: the effects of the old resolution come at the activation. The Party tab shows bars with the mark of the threshold; the month page names the changes.
- **The coup in 1926–1927, 28 November 2026 (Z, K, 1.40):** The coup comes in 1926–1927, before the next election, about three months after the warning card: at once when a coalition of the right (Chjeno-Piast) governs from January 1926, otherwise at a pressure of 75, at the latest with a warning in October 1927 and the coup in January 1928; only an agreement with Piłsudski or a deterring democracy calls the preparations off (`S.coup.countdown`). At the beginning of 1926 the cabinet falls and Witos returns unless PPS sits in it or tolerates it. Chapter I ends with its balance at the outbreak; the coup opens chapter II from the balance and ends with the page What follows (the ending of 1.35 and the achievements of the coup).
- **Routes to reforms, 25 November 2026 (Z, K, 1.39):** The closed Government Affairs deck, which is where the player meets the missing ministry (a ministry card shows only with its ministry), says outside the cabinet after the election of 1922 that our reforms go as bills from the Parliament deck; both initiative cards say in two sentences that in a cabinet the ministers bring in the same reforms by a decision without a vote and the card closes; a new Library page Routes to reforms explains the three routes (a decision of a minister, a bill, a demand on a tolerated cabinet), their differences and the reforms with more than one route. The scripted campaigns are identical to 1.38.
- **Shorter texts, 25 November 2026 (Z, K, 1.38):** Pages longer than the rule of the cards were shortened without losing facts: the constitutional debate (two sentences on top, two per motion), the election pages, the cult of the assassin, the threat of a coup (one sentence each for the push, the stop and the fighting), the unrest in the army, the support for the government (the options explain the threat and the dismissal), the budget warning of the ministry cards, the wage dispute, the talks with the parties, the joint list, the presidential election, the campaign card (the press in words) and the land reform. The CKW biographies, the formation screen, the balance and the coup result stay. The scripted campaigns are identical to 1.37.
- **Cooperation with the communists, 25 November 2026 (Z, K, 1.37):** The work Cooperation with the communists no longer promises the cabinets with the KPP: with very friendly relations of all the partners neither had realistic support in the Sejm at six dates from 1922 to 1927 (the KPP has two MPs). In chapter I both stay on the formation screen with the true reason (`kppFrontPrepared` is true only from a later chapter); the threshold of 50 is gone, the gates 65 and 70 stay for later chapters. The work raises the relation up to 75 and no further (the card says so); friendly relations (65+) lower the dissent of the Left of PPS by one point a month. The scripted campaigns are identical to 1.36.
- **Polish achievements, 25 November 2026 (Z, K, 1.36):** Twenty achievements of chapter I in four groups (power, reforms, the Republic and the coup, the party and the labour movement), read from the state on every month page into `S.achievements.earned` (id → month); four count only at the end of the chapter. The month page names an achievement in the month it is earned, the Balance of the chapter lists them, the Library has a page of all twenty with those of this game marked, and the start menu has a page with those earned in any game in this browser (`localStorage` key `pps.achievements`); the German achievements left the start menu. Nothing changes in play: the scripted campaigns are identical to 1.35.
- **The coup recalibrated, 25 November 2026 (Z, K, 1.35):** Piłsudski is the main force of the coup: the army leans to him (0.37 legal, 0.51 Piłsudski), the hidden turnout spans 70–130% and a victory needs 1.15 times the other side; with a neutral PPS he wins 65% of the draws, a compromise 27%, the government 8%. Only strong organisations count: a railway union of large reach and readiness, whose strike holds back up to a fifth of the other side, and Akcja Socjalistyczna with at least 500 members. A coup is avoided by an agreement with Piłsudski or by a democracy of 80 with the government's control of the army (two of: the oversight law, subordination, promotions; the army more loyal to the government). No prolonged conflict: the stronger side wins after weeks of fighting with greater losses. A one-off warning card when the pressure first reaches 50; the Balance of the chapter has an Ending — the result, our side and what follows.
- **The options of the pairs of characteristics, 25 November 2026 (Z, K, 1.34):** a pair of adopted characteristics opens options of its own, marked with both names: a general strike (unionism and strike action), a state arbitrator while PPS tolerates the cabinet (unionism and reformism), the union men on our lists before an election (unionism and parliamentarism), the farm labourers organised with the peasant parties (unionism and the worker-peasant alliance), the union guard (unionism and militarism), bills that return after three months and a kinder centre (parliamentarism and reformism), the minorities voting for our bills and their declaration in defence of the Sejm (parliamentarism and federalism), the people's bloc (the alliance and federalism), the campaign Worker and peasant together and PSL Wyzwolenie behind our radical bills (the alliance and radicalism), the workers' guard in a coup and the readiness for a general strike (militarism and strike action), the joint self-defence with the communists and the guard in the workers' districts (militarism and radicalism); the answers on the card Unrest in the army once a chapter; bots identical with 1.33.
- **Characteristics that grow and open options, 25 November 2026 (Z, K, 1.33):** an adopted characteristic grows with time: +40% from the resolution (+25% until 1.32), +60% after two years, +80% after four (only in chapter II); leaving it starts afresh. Each characteristic opens an option of its own: cheaper strikes (unionism), a joint campaign on land with PSL Wyzwolenie or PSL Piast (the worker-peasant alliance), the campaign Equal rights for the nationalities (federalism), the Sejm committee of inquiry into the government in opposition, hitting the parties with ministers or, under a cabinet of experts, its supporting clubs at half (parliamentarism), a solidarity strike (strike action), former soldiers in the Milicja (militarism), a demanded reform while tolerating a cabinet, decided by the government itself, and a shadow cabinet (reformism), joint rallies with the KPP (radicalism); relations won by these campaigns stop at 75. The Party tab names the stage in words. Player scenarios: each characteristic clearly changes one area, none changes the outcome of the chapter.
- **Reforms in support and the risk of governing, 25 November 2026 (Z, K, 1.32):** a reform of PPS that comes into force wins the groups it serves over three settlements: about 0.4 points of the whole electorate for a decision of a minister, half for a bill of the initiative, half again for a limited variant or a wider scope of the benefits; credibility changes the gain from −15% to +15% and a matching adopted characteristic adds 25%; the groups come from the card option. A withdrawn reform takes back one and a half times its gain; an unpopular decision of a PPS minister costs 0.15 points at once in the group it hurts. The wear of governing: 0.02 points a month among the workers and the unemployed for a PPS in the cabinet (0.01 when it supports from outside) in a month of a currency or credit crisis or a decline of output, about 1.1 points over a chapter of governing. A budget deep below zero that halts the programmes takes back the gains of the PPS reforms paid from the budget, once per halt. A campaign on a matter with a PPS reform in force is 25% stronger. Results of decisions, the month page (Support:) and the Library say who appreciates or turns away. A PPS governing with three reforms ends the chapter at 13.4% (1.31: 13.0%), the opposition at 12.0–12.3%.
- **The goals of the chapter, credibility and the balance, 24 November 2026 (Z, K, 1.31):** the opening screen names the goals of the chapter and the Party tab opens with the block Goals of the chapter: power, reforms in words, the Republic and the character of the party; the credibility of PPS is shown in a word. A reform of PPS is an authorised, unstopped project of a PPS ministry or bill (administrative steps left out) or a PPS bill of the initiative without a project; a limited variant counts and is marked. Credibility +2 for a reform carried into force, −2 for a withdrawn one, −3 for each change of the party line; campaigns are 15% weaker to 15% stronger by credibility. A new Library page Goals and record; the opening toleration of Ponikowski does not count. The chapter report became the Balance of the chapter with verdicts and without the numbers of society, democracy, the forces of the state and unfinished matters. The test campaigns are identical with 1.30.
- **A small balance of chapter I, 24 November 2026 (Z, K, 1.30):** a union investment adds 6 reach before the multipliers instead of 15; the dues bring a sixth of a collection a month instead of a third (in eight measured campaigns the money of the party stayed between 2 and 8 units most often with it); the Committee meets again after 9 months instead of 6; the works of the agenda on minorities, town councils and the villages have tangible effects; a civic course and the education campaign of TUR win a little support at once; a bill of the initiative builds parliamentarism less (1 for filing, 2 for enactment); a change of the party line costs no month; the Government deck stays greyed with its reason; the sentence about the used month reads 'The decision for this month has been made'. The test campaigns: 22 of 26 identical with 1.29; in four runs of spending strategies democracy ends 2 points lower, once with one percent fewer votes and one characteristic fewer; cabinets and coup outcomes unchanged.
- **The texts of chapter I without workshop language, 24 November 2026 (Z, K, 1.29):** a review of all Polish texts and corrections without changing the rules: no unit abbreviations R, B, T and F; thresholds as sentences; no multipliers, percentage points or formulas in descriptions; nine government cards open with a verbal assessment; workshop notes, internal IDs, source IDs and TBD removed from the game and the Library; wrong card names, grammar errors and an anachronism fixed; one vocabulary (relations, unemployment benefits, disputes in the coalition, the start of the month, the Committee meets again, the cards Party Work and Whom We Count On); party names instead of abbreviations in titles; a cost line on about 60 more decisions; the option Numbers in the descriptions of decisions. The test campaigns are identical with 1.28.
- **The patience of the clubs, 22 November 2026 (Z, K, 1.28):** the measurement of 1.27 showed that alienation alone was too weak. Now each reform of ours that a club outside the cabinet rejects takes 1 point of its patience (2 when it rejects it strongly; 1 with reformism); at 4 the club goes into opposition to this cabinet and votes against it and for its dismissal whatever it thinks of its programme. Withdrawing a reform returns its points, courting returns 2, and a new cabinet starts afresh. In a simulation a cabinet of PPS and PSL Wyzwolenie meets a motion after 6 strongly left reforms; moderate ones do not anger Piast or NPR. Cabinets with a safe majority are safe. The test campaigns are identical with 1.27.
- **Alienation and no confidence, 22 November 2026 (Z, K, 1.27):** a reform of a PPS ministry that a club outside the cabinet rejects worsens our relations with it (−2, strongly −4; halved by reformism), never twice when the reform already cost that relation. When the opponents of a cabinet with PPS ministers outnumber its supporters, the opposition moves a motion of no confidence: an urgent card without the month's action offers to withdraw one of our disputed reforms (which also stops its spending), to court the club closest to changing its mind (1 resource), or to let them vote; the Sejm votes at the next settlement and the cabinet falls if the opponents still outnumber it. After a vote the opposition waits half a year. The sizes are a gameplay simplification. The bots let them vote; the test campaigns are identical with 1.26.
- **A stricter Sejm, 22 November 2026 (Z, K, 1.26):** a club votes against when its view of a programme is below 45 (until now 40): on a cabinet, its first budget, bills and a dismissal; PPS keeps 40 for its own vote. In a Sejm dominated by the right a cabinet of PPS, PSL Wyzwolenie and NPR cannot be formed, even with the minorities; in a Sejm with a strong left the cabinets of the left still can. While the budget is below zero, the clubs outside the cabinet vote against the bills that cost the budget unless they strongly support them; the card of the initiative says so. A threshold of 50 was rejected as too strict. The test campaigns: 25 of 26 identical.
- **The advisers build the characteristics, 22 November 2026 (Z, K, 1.25):** the actions of the Central Executive Committee build the characteristics of the party, 1.5 points each as the work of the agenda (more with a matching line), by the approved table; party discipline, the line of the party, the press and the emergency collection build none. The actions that open a ministry card build it when the card is opened. Every description ends with what it builds, the list of the Committee's actions says it too, and so does the result. The test campaigns are identical with 1.24.
- **Unrest in the army, 22 November 2026 (Z, K, 1.24):** the mood of the army is calm, restless, agitated (instead of seething) and ready for a coup. When the army first becomes agitated (or at once ready for a coup), the urgent card Unrest in the Army comes without this month's action: back a high post in the army for Piłsudski (only with PPS in the cabinet; refused below a relation of 55; pressure −10, relation +5, the Piłsudczycy content, the Centre and the Left +3, the army leans a little more towards him), call him to order (relation −10, pressure +3, the Piłsudczycy +5), or wave it off. The card Ready for a Coup is gone; a new card comes only after the army calms down. The post is alternate history and the sizes are a gameplay simplification. The bots wave it off; the test campaigns are identical with 1.23.
- **A simpler Treasury, army and police, 22 November 2026 (Z, K, 1.23):** the urgent card of the PPS budget law (a Sejm vote, one unit more) is gone: the Sejm does not vote on our budget, and the decisions are taken on the card Taxes and Loans, which keeps all five options; a partner's objection raises the tension in the coalition, which can bring the cabinet down. A budget law already before the Sejm in an older save is still voted. Keeping the present order in the army and the cult of the Legions left the card Piłsudski and the army. The police on the State tab is one line of words instead of four numbers. The gathering in defence of the Republic after the assassination of Narutowicz goes without the Milicja; the Milicja stays in the retaliation. The test campaigns are identical with 1.22.
- **A clearer cabinet formation, 22 November 2026 (Z, K, 1.22):** the cabinet formation screen: the options that can be chosen stand on top of the lists of variants, prime ministers and portfolios (on the screen only; each click keeps its choice). A variant is described in short lines: who forms it and their MPs, who agrees or refuses, the vote in the Sejm and what it means, the first budget, the minorities and the programme. The summary has a Partners line in words instead of the scores of the clubs and a clearer counter of votes. A minority club adds +N MPs for a concession, and the right dislikes it. The portfolios nobody claims go to the partners in turn, the larger club first, and Military Affairs stays with a non-party general. The influence points are a plain counter; the line listing every portfolio is gone. The partners' scores are unchanged; the test campaigns are identical with 1.21.
- **Clearer descriptions, 22 November 2026 (Z, K, 1.21):** Do nothing has no description (26 cards). The eight party line cards say in plain words what each line gives, who is displeased and which characteristics grow faster with it, without multipliers or scales. Founding or raising TUR says what the next level gives. The congress adopts and gives up a characteristic by name. Campaign results describe the change of support in words, without per cent. The Niewiadomski cult lost its sentence about religion and its stay-out option is clear. The business pressure is the displeasure of the industrialists, shown in words in the economy panel. Derogations from the eight-hour day are always available (a general derogation without a recorded plant, a gameplay simplification). The collective agreement is described more simply. Ministry results come in short lines, with the objecting partners in one line. A cost written from a value gets its own line. The test campaigns are identical with 1.20.
- **A new look of the characteristics, 22 November 2026 (Z, K, 1.20):** the Characteristics section of the Party tab has a new layout: each characteristic is a block of its own over a dotted hairline, its name in small capitals with its state in one word at the right (adopted in red, ready for a resolution, maturing from half the way, a seed, excluded; no numbers), then separate lines Gives and Built by; above the blocks Adopted: N of 2; the order is adopted, ready, the others from the most grown, excluded last; reformism and radicalism say that they exclude each other, and the excluded one is faded. The rules are unchanged; the test campaigns are identical with 1.19.
- **The party agenda builds the characteristics, 22 November 2026 (Z, K, 1.19):** the party agenda is six kinds of work, each for this month's action, without cost and each building a characteristic of the party: the work in the unions strengthens all three at once (each by half of the old gain) and builds unionism; the work in the villages reaches the peasants and farm workers (the worker-peasant alliance); the work among the minorities their voters (federalism); the work in the town councils the workers and the intelligentsia (reformism and parliamentarism); the factory rallies the workers and raise the readiness of industry (strike action); the cooperation with the communists improves the relation with the KPP by 5, angers the Centre (+3) and builds radicalism. The sizes of the gains are a gameplay simplification. The work among our voters, the extraordinary collection and the steps of the agreement with the KPP are gone; the cabinets of the left with the communists need good relations with the KPP (50 or more), and an older save with the old agreement keeps it. Instead of the collection the dues bring a third of a collection every month (to 0.1); the Party tab shows the monthly dues income. The test bots that work in the unions every month now adopt unionism; in the passive opening industry reaches 40 in I 1924, the bot asks Grabski for protections, he refuses and the president reappoints Witos.
- **The party apparatus left the game, 22 November 2026 (Z, K, 1.18):** the party apparatus left the game: the build-up option of the party agenda, the apparatus line of the Party tab and the formula on the dues card are gone; a collection is always dues × membership / 100 (with the bonus of strong unions), and an older save keeps its level without effect. The talks with Grabski about protections need only a union branch of medium reach (40) and a relation of 40. The test campaigns are unchanged.
- **The cost of nothing and a plainer cooperative, 22 November 2026 (Z, K, 1.17):** the workers’ consumer cooperative in one plain sentence (it supplies the strikers with food, so a strike costs half; the mechanism is unchanged). On every card where a choice costs money, every decision opens with its cost line, also a cost of nothing (“Cost: 0 resources.” or “Cost: 0 budget units.”) instead of “No money”, “No cost to the budget” or “Costs nothing”; a cost in brackets moves into that line; the start and the launch of a strike name the monthly cost for each branch; the emergency collection without its formula. Moving around and the sub-steps of the strike page have none. The test campaigns are unchanged.
- **The KPP in a strike without a chance in per cent, 8 November 2026 (Z, K, 1.16):** no chance in per cent at the KPP in a strike (the user’s request): the result of the cooperation with the communists says only whether the KPP keeps or breaks the agreed rules; the roll stays hidden, as in the coup and the laws. The test campaigns are unchanged.
- **The union reach on the Party tab in words, 8 November 2026 (Z, K, 1.15):** the reach of the unions on the Party tab in words (the user’s request), with the same words as on the cards. The test campaigns are unchanged.
- **The union cards in words, 8 November 2026 (Z, K, 1.14):** the union cards in words (the user’s request). The organising card: the cost first, the reach of a branch, the addition of the unions to collections and the money of the party in words, the harvest strike without its threshold. The strike page: the expected participation, the influence of the communists and our relations with the KPP in words; the protection of the Milicja costs “half a unit of resources”. The offer card and the strike line of the Party tab: participation in words. The test campaigns are unchanged.
- **The minorities and the resistance of the right, 8 November 2026 (Z, K, 1.13):** the minorities and the resistance of the right (decisions 1A, 2B, 3A, 4A and 8A). The Kresy and minority-school cards show the promise to the minorities. The languages in the offices and the self-government cost no budget; the National (−8) and the Christian Democrats (−4) protest. The reforms of PPS for the minorities and in the matters of the Church raise a hidden mobilisation of the right (0–100, −5 a month), shown in the column of the country in a word: calm, agitated (from 25), on the streets (from 50, in red). While PPS governs and the right is on the streets, the urgent card “The Right on the Streets” for no month: make concessions (−35 and half a year without such reforms; the minorities trust PPS less), wait it out (violence +3, tension with the partners on the right +10; each month on the streets violence +2, and after three the government falls), disperse by force (−30, violence +5, democracy −2, the National and the Christian Democrats −10). The test campaigns are unchanged.
- **A strike while PPS governs, 8 November 2026 (Z, K, 1.12):** a strike while PPS governs (decision 7A). With PPS in the cabinet the card of a wage dispute does not come (only the dispute of a branch with the party leadership stays); the unions strike on their own, and the government answers on the urgent card “Strike: the Government’s Answer” of the Government deck, for no month: meet the demands (1 B; wages rise for two months, union trust +5, the workers’ support +1, business +4), arbitration (no cost; half the rise, trust +2, business +2), an order to end the strike (an imposed end: trust −8 and dissent +10 in each branch, the Left of PPS +6), do nothing (the strike goes on, output falls that month, the card comes back; after three months without an answer the strike collapses, union trust −5). The test campaigns end as in 1.11; 1 point fewer votes in the coalition with PPS, as the government answers with arbitration instead of a won strike of the party.
- **The budget in government, 8 November 2026 (Z, K, 1.11):** the budget in government (decisions 5A, 6A, 1A and 2A). A ministry of PPS can spend into deficit down to −3 B (as the German original); the card warns that spending below zero is covered by printing money and below −2 B the programmes run at half. Five ministries without a source of money got a saving of +1 B with its political cost (police cuts, halted state orders, less help for agriculture, schools postponed, savings in the courts). The card of the cabinet’s package is “Budget in Crisis”: in plain words what is missing, what the cabinet proposes and what it does, with four answers — support, vote against, abstain (new), not now; the conditions of PPS are gone. With PPS at the Treasury and the budget below zero, the urgent card “Budget in Crisis: Our Plan” puts a budget law to the Sejm (a tax on high incomes and wealth, a loan, cuts or printing money); the Sejm votes at the next settlement, and a law that passes brings 1 B more than the same decision on the Treasury card. The test campaigns end as in 1.10; democracy 1.4 lower in the coalition with PPS.
- **The mood of the army and the play notes, 8 November 2026 (Z, K, 1.10):** the user’s notes after playing 1.09 and decisions 1A–4A. The army: the mood of the army in one word in the column of the country (calm, restless from pressure 25, seething from 40, ready for a coup from 55 and during a coup; in red from “seething”), a note on the main screen in the month of a change, and the event “The Mood of the Army” at the first rise to “seething” and to “ready for a coup” (again after calm), with the causes of the last month and what eases the tension; the page after a coup is titled “The coup d’état: how it ended”, with a sentence on its course and the effects in words. The top bar: the party columns first, then the state ones, under the labels “Party” and “State”. The congress: “Adopt X” and “Give up X”; giving up keeps the congress open, so another characteristic is adopted within the same action; the Party tab shows what builds and what gives each of the eight. The vote on our bill names the abstentions too, so the counts add up. No counts of the first budget of a candidate. No dates in brackets in the initiative laws; no initiative with PPS in the cabinet. Ministry cards: “Do nothing now”, no note of the end of the month and no empty project line. The dispute card names the branches in words. “Urgent” stands under the card. The test campaigns are unchanged.
- **Two cards of the legislative initiative, 8 November 2026 (Z, K, 1.09):** two cards of the legislative initiative instead of one: “Initiative: Labour and the Economy” (the unemployed, labour inspection, the progressive tax, public works, workers’ housing, tenants, old-age insurance) and “Initiative: the State and Society” (army oversight, the secular school, autonomy, land reform, termination of pregnancy), each with at most four laws at once; one bill waits for its vote at a time on both cards, and each card rests on its own. Filing a bill always costs 1 resource (the “Cost:” line first). Two new voting rules (P): the parties of a cabinet without PPS vote against a bill of PPS in opposition (PPS neither in the cabinet nor supporting it) unless it is very close to their programme (a stance of 75 instead of the usual 60); PSL Piast votes against a land reform of PPS in any version until it sits in one cabinet with PPS (for now only Piast has such a matter of its own). The rules apply to the bills of the initiative only; filing a land reform no longer improves the relations with Piast. The test campaigns end as in 1.08.
- **The cost in its own line and the play notes, 8 November 2026 (Z, K, 1.08):** the user’s notes after playing 1.07. The money a choice spends stands in its own highlighted line at the start of its description (“Cost: 1 resource.”), also under reformism (the lowered price); every mention of the month’s action is gone. The Milicja, PPS Organisations, Trade Unions (investments) and TUR cards have “Do nothing now”: the card is played and rests, and the month stays free. Organisational work names reach in a word instead of numbers; the programme of a candidate is told in plain words, and the cost of an offer against the Naczelnik is “1 resource for the talks”. The Overview shows the party’s resources with their change since the start of the month and the state of the economy in one word. The assessment of the forces left the agenda; the army is described from the real mood of the officers. The rules and the test campaigns are unchanged.
- **The characteristics of the party, 8 November 2026 (Z, K, 1.07):** the characteristics of the party. Eight profiles — unionism, the worker-peasant alliance, federalism, parliamentarism, strike action, militarism, reformism and radicalism — grow from the decisions that build them; a matching line of the party makes them grow half as fast again. When one is ready, the urgent card “The Congress of PPS” (at most once a year, the action of the month) adopts it by a resolution or leaves an adopted one; two at most in the first chapter, reformism and radicalism exclude each other. An adopted profile strengthens its patron faction (+5), angers others and changes other cards for good (unions, campaigns, initiatives, strikes, the Milicja in a coup, the prices of ministry programmes and the objections of partners, the socialisation). Campaigns of the matching direction get +25% (until 1.06 +10%), and three decisions against the line anger a faction (+3). The Party tab shows the eight profiles (the adopted ones in red, a tooltip with what builds and gives each), the Overview and the chapter report name the adopted ones, the Library describes all.
- **The forecast of the initiative in words, 7 November 2026 (Z, K, 1.06):** the card “Legislative Initiative” gives the forecast of each law in words only (“would almost surely pass”, “would probably pass”, “would have an uncertain fate”, “would probably fail”, “would almost surely fail”), without a chance in per cent, like the constitutional debate since 1.04 and the coup since 1.03. The card of the constitutional vote shows the result of the vote, not chances, so it does not change. The rules and draws are unchanged.
- **Piłsudski leaves and the concordat, 7 November 2026 (Z, K, 1.05):** two new events. “Piłsudski Leaves” (VII 1923, with the opening of the military case, once, in its first three months): Piłsudski resigned his last military function and took his leave of politics in the hotel Bristol; PPS takes leave of him with respect (dissent of the Piłsudczycy −5, of the Centre +3) or says nothing. The event replaces the card of criticism of parliament of July 1923 — the speech on the Sejm and the army’s command is no longer recorded. “The Concordat” (from II to the end of III 1925, an urgent card without the month’s action): with PPS outside the cabinet or supporting it from outside — a card of Parliament: vote against and demand the separation of the Church and the state (dissent of the Left −3, PPS loses among the peasants) or abstain (PSL “Piast” +3, dissent of the Left +5), and the Sejm ratifies the concordat at the end of March anyway; with PPS in the cabinet — a card of the Government: accept (tension with the Catholic partners −10, dissent of the Left +8) or reject (dissent of the Left −3, tension +20, and without a Catholic partner a loss among the peasants), without a vote. Without an answer the concordat is ratified at the end of March.
- **The audit of the event cards, 7 November 2026 (Z, K, 1.04):** the texts of the events speak plainly, without thresholds, chances or workshop words: two sentences on what happened and, for each option, its cost and main effect, with at most one number in a parenthesis (the criticism by Piłsudski, the assassination of the President, the cult of the assassin, the cabinet crisis of 1922, the review of the protection, the faction threatening to leave, the joint list, the constitutional debate without chances in per cent). The financial crisis: with the Treasury PPS chooses the currency reform in the event itself (three variants) or postpones it; without the Treasury it answers with the campaign “Against high prices” for 1 resource or leaves the reform to the cabinet. The toleration offer to Grabski is gone from the event (in IV 1923 it was never available) and stays on the formation screen; the card “Currency Stabilisation” comes only after the event and not while the reform is under way. Every player meets the credit crisis: with the Treasury, Industry or Labour PPS answers through them, without them with the campaign “Work and benefits for the unemployed” or the help of the unions for those losing work (1 resource each; the trust of the unions of industry and the railways +5). An answer to an event costs no action of the month. The three strike events of 1923, switched off since 0.87, stay in the files.
- **The coup in one comparison, 7 November 2026 (Z, K, 1.03):** the coup is simplified like the March on Berlin of the German original. The army is one body (43% loyal to the government, 45% leaning towards Piłsudski, 12% neutral), and the State tab describes it in words only. The coup has three pages: the announcement, the stance of PPS (support Piłsudski, defend the government, stay neutral) and its organisations (railway workers, Milicja, both, none). Then the outcome comes at once, told without numbers. One comparison of the forces decides; a hidden draw sets how many officers of each side really move (80–120%). The Milicja of the side PPS supports counts 1.5 times its former force, and the strike of the railway workers holds back part of the troops of the other side (the railway share / 200, at most a quarter). A side with 1.2 times the force wins; with a smaller difference the two sides reach a settlement while democracy is at least 45 (the government steps down when Piłsudski is stronger, otherwise he gets the inspectorate); without it the conflict drags on. The rounds, the arrivals of the reserves, the scoring of offers and the separate vote of PPS on a settlement are gone. The open military case adds +1.7 of pressure a month instead of +2, and the subordination of the army closes it. Promotions give −3 pp of the army’s loyalty to Piłsudski, the subordination −5, the military function +3, the inspectorate +5. A game in progress moves to the one army by itself.
- **The cards of Military Affairs, 7 November 2026 (Z, K, 1.02):** Military Affairs has two permanent cards without votes in the Sejm. Military Affairs, as the Military Policy of the German original: more money for the army (2 budget units, the pressure towards a coup −5, the Left of PPS +5), a cut (the budget +2, the pressure +5) and the promotion of officers loyal to the government (1 unit; in the group most loyal to Piłsudski the loyalty to him −10 pp, relations with him −10, the Piłsudczycy of PPS +8). Piłsudski and the Army runs from curbing his influence to giving way: the army subordinated to the minister and the Sejm (the near and the remote reserve −5 pp of loyalty to Piłsudski, relations −15, the Piłsudczycy +10, an agreement broken), the cult of the Legions (1 unit, relations +10), the military function under civilian control (unchanged), the independent inspectorate at once, without a law (the pressure −25, the Centrum +8, the near and the remote reserve +5 pp of loyalty to Piłsudski instead of +10 in one) and keeping the present order (the Centrum −3, relations −3); the premiership and the refusal left the card.
- **The budget pool, 7 November 2026 (Z, K, 1.01):** the state budget is one pool of units (B), as in the German original: 4 at the start; a decision of a ministry pays its price once, when it is taken, and only when the pool holds that much (1 for a small matter, 2 for a medium one, 3 for a large one), and its effects come at the settlement of the same month — no instalments, no monthly costs of programmes and no months of building; only the currency reform keeps its months until the złoty. Taxes bring +2 at once, the wealth tax +3, a loan +3 and −2 a year later, emission +2 and inflation for three months, duties and cuts +1. Dated events move the pool once: inflation in VII 1923 −1, hyperinflation in X 1923 −2 (both only under the marka), the złoty +2, the credit crisis and the customs war in VI 1925 −1, the recovery in VII 1926 +1; output thresholds of 105 and 110 bring +1, of 95 and 90 −1. A pool below zero prints money (up to 3 points of emission a month, so inflation), below −2 the programmes run at half, and two settlements below zero are a fiscal crisis after which the minister of the Treasury of another party proposes a package. The cabinets of other parties pay from the same pool. Old saves get a pool from their last reading of the budget, not below 0.
- **The cards of Justice, 7 November 2026 (Z, K, 1.00):** Justice has two permanent cards: Courts and Prisoners — an amnesty for political prisoners (no cost, once; the workers +3, violence +3), jury courts in political and press cases (a law, 1 budget unit a month, democracy +2) and free legal advice for workers (1 unit a month, the unions +5); the democratic guarantees stay only in the constitutional debate and the review of an abuse left the card; the new card Law and the Family — civil marriage and divorce (workers and intelligentsia +3, the Christian Democrats −8) and equal rights of women in civil law (the intelligentsia +2, democracy +1, the Christian Democrats −5). A rule for every ministry, as in the German original: what a ministry of PPS decides takes effect at once, without a vote in the Sejm or the Senate; its price is the budget, the money of the party, the reactions of groups and the anger of the coalition partners. Votes stay for the legislative initiative of the PPS club, the constitutional debate, the budget packages of the cabinet and the bill on the unemployed.
- **The cards of the Interior, 7 November 2026 (Z, K, 0.99):** the Interior has three permanent cards with three permanent options each, one gain and one cost per option: Police — training (1 budget unit for three months, then command and lawfulness +5, repeatable), the pursuit of political violence (1 unit for two months, violence −5, the National Democrats and the communists −3; it also settles the latest recorded case) and the protection of rallies and strikes (half a year: no repression of lawful strikes even after PPS loses the ministry, the risk of a clash at a rally −0.10; business +3); the new card „Kresy i mniejszości” — minority languages in the offices (a law, 1 unit a month, the minorities +3, endecja −5), the voivodeship self-government (also on PPS’s own initiative; endecja −5) and the eastern border (2 units for three months, once; violence −3, the minorities −3); the new card „Wolności obywatelskie” — limits on press confiscations (a law; no confiscation of PPS papers for a year, democracy +1), easier rallies (campaigns ×1.10, violence +3, once) and the squads of the far right and the communists dissolved (violence −10, endecja −5, communists −10; the PPS Militia stays).
- **The coalition, 7 November 2026 (Z, K, 0.98):** the coalition works as in the German original: the programme of a cabinet is its plan, not a promise — the ministers of the other parties carry it out by the same dates, but a late point raises no tension and costs PPS neither credibility nor voters (it still lowers the authority of the Sejm); the rules of the programme on taxes, the Church and land are gone; accepted demands of PPS and the terms of the toleration of Grabski enter the plan. Only the concession that wins a minority club stays a promise (equality, the schools as one promise, or self-government in the east), shown in the formation summary and on the coalition card; breaking it raises the tension by 40. Eighteen ministry options have a stance on the party scales: a partner in or supporting the cabinet two steps away gets +20 tension, three or more +40 (the middle angers nobody), and the card says so. At 60 the urgent card „Kryzys koalicyjny”: stop the disputed reform (−40; the Left or the Centre of PPS +10), persuade for 2 resources (−20, once), break the coalition (the faction that dislikes concessions −10) or let the partner go; without an answer it leaves after two months. „Spory w koalicji” replaced „Sprawy koalicji”: it comes with tension, after an act against PPS or with a dispute about the army, and has the concession (−20; +5 dissent of the Left of PPS in centre and broad coalitions, of the Centre in coalitions of the left), talks (2 resources, −10), breaking the coalition and the compromise with Piłsudski; no demands with a threat.
- **The cards of Agriculture and Education, 7 November 2026 (Z, K, 0.97):** every option has one gain and one cost: Land Reform has the parcellation with compensation (a law, 2 budget units for four months, business +8), the fast and compulsory parcellation (3 units for three months, business +12) and the priority for Polish settlers (like the parcellation with compensation; PSL Piast +5, the excluded −6, a breach of the equality promised to the minority clubs), without the page of access to land and without the expropriation; Modernisation of Agriculture has advisers and tools, the consolidation of land (a law; the peasants’ grievance +2 when it takes effect) and cooperative processing and sales (the trust of the petty bourgeoisie −3); Education Policy has village schools, courses for adults and the secular school (a law; relation with the Christian Democrats −8); minority schools: the mother tongue (relation with the national democrats −5), agreed bilingualism (trust +2, no protest) and an imposed Polish school (national democrats +5); the card Culture and Science replaces Wawel or the Royal Castle: one restoration option (Wawel, then the Royal Castle), the support of science and the universities (1 budget unit a month while it runs, the intelligentsia +3) and the public radio (2 units for three months, once; democracy +2).
- **The game column under the top bar, 7 November 2026 (Z, K, 0.96):** the user's decision A of 7 November 2026 (technical 20.1 and 23.69; chapter 65 of the plan). Since 0.95 the game page was as wide as the top bar (74rem), so the decks and the Committee took only the left part of it and a line of text had about 160 characters. The game page (`#content` and the footer) is now a column of at most 54rem, the width of the play field before 0.95, centred under the wider bar like a newspaper column under its masthead: the cards keep their size, a line has about 95 characters and the Committee stands beside the decks. Only `out/html/game.css` changes; no game rule changes.
- **The top bar, 7 November 2026 (Z, K, 0.95):** the user's decisions of 7 November 2026: variant A of three mockups, with the hemicycle of variant B and more spacing, and decision 2A (technical 20.1 and 23.68; chapter 64 of the plan). The side panel is gone. A wider bar above the game shows by default an Overview in seven columns: the cabinet with the head of state; the position of PPS as a stamp (in the cabinet, tolerates the cabinet, in opposition) with its ministries; a hemicycle of the Sejm with the PPS seats and the majority; the party line (direction, main opponent, Piłsudski); the budget, inflation and unemployment; democracy, grievance and violence as 0–100 bars; and the next election with the months left. The figures carry an arrow of the change since the previous month. The tabs Party (party, organisations, unions, cabinet, Milicja PPS, relations as a point on a hostile–friendly line, factions as one bar, the nine positions of the party line), State (the political indicators, the economy, the police and the army; the seats of the Sejm are only in the Overview) and Polls (bars in the party colours) open a drawer under the bar until clicked again. After scrolling, a short line stays at the top of the window. New file `source/rules/polish_topbar.js` (`overviewView`, `lineView`); the scene `status` has a new part `@overview`. No game rule changes.
- **The cards of Labour and of Industry and Trade, 24 October 2026 (Z, K, 0.94):** every option has one gain and one cost: the labour inspection (business +4 when its law takes effect), a collective agreement in the strongest branch (business +3), derogations without the inspection law (the Left of PPS +3), benefits, the old-age insurance of workers (a law, 1 budget unit, business +6) and the cut of benefits; Industrial Policy has orders and the rescue (business −4) or public control (+15) of a plant; the new card Economic Democracy has the law on works councils, state credit for the cooperatives and the socialisation of coal mining (once); the agreement with the banks costs half a unit and the Left protests (+4); the urgent card of the customs war with Germany (VI 1925 – VI 1926) takes one free answer; the pressure of business eases by 1 a month when nothing raised it, down to 10 (decision c); the Gdynia port waits for a later chapter; the campaigns are unchanged (technical reference 11.7, 11.9, 12.4, 23.67).
- **The budget, one-step reforms and the Treasury card, 24 October 2026 (Z, K, 0.93):** the sidebar shows the budget as one number, whether the programmes run in full and how much a new programme may cost; the parts of the budget are in the Library; every programme has one monthly cost from its launch (public works, the credit instrument and a plant rescue 1 budget unit a month instead of 2 while built and 1 after); choosing a reform on a ministry card launches it at once and files its law in the same decision, and the card “Prepared Reforms” is gone; an answer to the stabilisation or credit-crisis event starts the reform at once when the budget allows; the Treasury has one card, “Taxes and Loans”, with five instruments; PPS does not take Foreign Affairs; the campaigns are unchanged (technical reference 11.2, 11.9, 12.2, 23.66).
- **The workers' consumer cooperative, 24 October 2026 (Z, K, 0.92):** the party cooperatives are replaced by one workers' consumer cooperative, founded once and at once on the Organisations card for this month's action and 1 resource; it then pays half of the strike pay (the party pays a quarter of a unit instead of half for each branch and month); it gives no relief and no longer lowers grievance; the village cooperative, the preparation and the launch in the party agenda are gone; the cooperative variants of the government cards use the existing cooperative movement and need no PPS cooperative; `S.party_orgs.cooperatives` is `{founded_at}` and an older save keeps its operating workers' cooperative; the campaigns are unchanged (technical reference 13.2, 23.65).
- **TUR, 24 October 2026 (Z, K, 0.91):** TUR has no cadres and no recorded founding date any more: each level adds 5% to the work of the organisers (at most +25% with the character of the party); the TUR card has three courses — a civic course (level 1, the first group of the character of the party), a course for trade unionists (level 2, the branch that trusts the party least: trust +3, dissent −4) and a national education campaign (level 3: workers, peasants and the intelligentsia); the civic course and the national campaign raise the trust in PPS of their groups by 4 for good, up to 70 from the courses, so every later campaign works better there; the courses no longer lower radicalisation or give a one-off bonus to the campaign in defence of the Republic, and the preparation of a reform left the card; cost and rhythm unchanged; `S.party_orgs.tur` keeps `level`, `active_build`, `active_course` and `completed_courses`; the campaigns are unchanged (technical reference 13.2, 23.64).
- **The party press, 24 October 2026 (Z, K, 0.90):** the press makes every campaign of the Campaign card stronger among its readers by 25% × reach/100 × credibility/100 (about 5% at the opening); the party journal reaches at most 60 of 100, the popular paper 100 (the distribution stays on the Organisations card); the popular paper earns 0.1 R a month from reach 50; under a government of the right a press campaign or investigation may cost a confiscated issue (one in four; reach −10 for two months; unlawful, an investigation can reveal it, unrevealed −2 credibility at its end); the credibility moves with investigations (+4), reportage (+2), Perl (+5), the popular format (−5) and the violence of a PPS organisation (−5); the press card speaks in full sentences; the dead fields of the press are gone; the campaigns are unchanged (technical reference 13.2, 23.63).
- **The simplified Milicja PPS, 24 October 2026 (Z, K, 0.89):** members and a training of five levels; force = members ÷ 100 × training, ×1.2 as Akcja Socjalistyczna; the fatigue, the dissent, the repression, the alignment and the militarised mark of the Milicja left the state (older saves are converted); every free member answers a call and the discipline in the clash test is fixed (0.80, AS 0.95); a recruitment costs 1 R for 150 members up to 800, a training 1 R for one level, each waiting two months; AS needs 500 members and level 3; a full protection (4 F) takes 7 actions and 8 R instead of about 11 and 16; the card says in plain words what the self-defence is for, without forces or foretelling; no upkeep; the campaigns are unchanged (technical reference 13.3, 23.62).
- **PPS in the cabinet, 24 October 2026 (Z, K, 0.88):** after an analysis of 80 campaigns: a partner whose portfolio PPS takes accepts its second one (NPR Industry and Trade instead of Labour, PSL Wyzwolenie Education instead of the Interior); the broad cabinet of Skrzyński only in XI 1925 – V 1926; a non-party prime minister leads a party cabinet only when all its parties back him (never Grabski with PPS), and Artur Śliwiński is the non-party candidate of the left in 1923–1926; the candidates are shown by their function, the name second; a cabinet of PPS must carry its first budget; the support of the Jewish representation and of the other national minorities are two switches, each with the cheapest concession that secures it (legal equality, language rights and minority schools, or self-government in the east), paid with PSL Piast and the right at the appointment and owed as a promise within six months; the minority cabinet of the left no longer falls every three months; the cabinet chains of the campaigns are unchanged (technical reference 8.3, 8.7, 8.8, 23.61).
- **The card of a union dispute, 24 October 2026 (Z, K, 0.87):** a wage dispute of the towns or a harvest dispute of the agricultural labourers is an urgent card of the Party deck, "Trade Unions: a Dispute", that describes the case and offers a strike, a threat or not taking up the fight; the strike page sets the goal (wages and working conditions, threshold 40; with works councils, threshold 60; the resignation of the cabinet, threshold 80), the communists (yes or no) and the protection of the Milicja; the threat is the month's action with one round of talks at half the pressure; not fighting costs trust −3; the government's offer or repression comes on the urgent card "The Government's Offer" (accept, strike on, end without a settlement) for no month; an accepted offer always ends the strike (card E6 removed); a won strike raises PPS support by 1 among the covered workers when at least one branch agrees; the cabinet chains of the campaigns are unchanged (technical reference 14.3, 23.60).
- **The unions without funds, 24 October 2026 (Z, K, 0.86):** the union branches have no funds of their own; the card "Trade Unions: Organising" organises the industrial, railway or agricultural branch (1 R, reach +15) and names its purpose; the agricultural labourers start at reach 10, the towns at 20; the workers' cells read the industrial and railway branches, the rural cells take 30% of their reach from the agricultural union; strong unions add 1% to every collection for each point of the average reach above 20 instead of raising the membership target; each month of a strike costs the party 0.5 R per striking branch, and a month without the money halves the strikers; the agricultural labourers strike only at the harvest (July–August) from reach 40, with weight 70; the railway call in a coup costs nothing; the cabinet chains of the campaigns are unchanged (technical reference 14.1, 23.59).
- **Budget units to 0.1, 24 October 2026 (Z, 0.85):** the budget units (B) are shown to 0.1 in the economy sidebar, the ministry cards, the agenda, the budget package card, the costs of the programmes and the amounts in words; the state budget and its thresholds are computed exactly as before; the campaigns are unchanged (technical reference 23.58).
- **The header and money to 0.1, 24 October 2026 (Z, 0.84):** the header has no byline and the browser tab no author; the Credits page names the original game *Social Democracy: An Alternate History* by Autumn Chen and the MIT licence of its code (the licences of the images and the music are listed separately); the party's money is kept and shown to 0.1 R (the cash after every change and the collection), and the numbers of the texts of the party, the unions, the forces of the state and politics to 0.1; the campaigns are unchanged (technical reference 13.1, 23.57).
- **The opening page, 24 October 2026 (Z, 0.83):** the first page of the game tells the situation of January 1922 without workshop notes: Piłsudski as Naczelnik Państwa, the Sejm Ustawodawczy elected in January 1919, no Senate and no President yet; Ponikowski's cabinet without a majority, resting on the Naczelnik, the centre and above all the toleration of the left, which does not want a National Democratic government; no sentences on the Library, the approximation of 444 MPs, the "existing rules" or actions; the second page ("January 1922") says that ten months remain until the elections instead of repeating the offices and the rules; the rules are unchanged (technical reference 23.56).
- **The constitutional debate, 21 October 2026 (Z, K, 0.82):** the event of the constitutional debate (December 1924, once, no month) is the one page on which PPS marks the motions it supports, in its order: democratic guarantees, separation of the Church and the state, constructive vote of no confidence, popular referendum, presidential arbitration (only with a stronger presidency), a Chamber of Labour in place of the Senate or one chamber (only with parliamentarism or workers' councils; they exclude each other); the effects of the support come at once; each month the Constitutional Committee may bring one motion of PPS to the floor (17%, 10%, 7%, then 3.5% by its place); the urgent card `polish_constitution_vote` gives the vote of both chambers on the same day, two thirds of the votes for and against with the light chance of the legislative initiative; a change that passes is in force at once for 1 B for a month, a failed motion does not come back; no signatures; the old card left the deck; the campaigns of the scripted strategies are unchanged (technical reference 7.1, 7.6, 23.55).
- **The legislative initiative, 20 October 2026 (Z, K, 0.81):** one card of the Parliament deck, "Legislative Initiative" (`polish_legislative_initiative`), replaces the cards of the unemployment bill D and of the parliamentary control of the army: at most five of twelve laws in a fixed order, taking one up costs the month and moves relations at once (gains only at the first filing), the next month the urgent card `polish_initiative_vote` gives the vote (with a light chance: 5–95% by the margin, one recorded roll) — passed, only the limited variant would pass (limited or withdraw) or rejected; a law passed in full leaves the card, a limited, rejected or withdrawn one comes back after nine months (after a limited one only in full); a law the cabinet already carries out or prepares, or one of a ministry card of PPS, is not offered; "We file no bill" plays the card for three months; an ordinary law takes effect with the Sejm vote (no Senate stage); the clubs have views on the Church in the votes on laws; new programmes `tenant_protection` and `old_age_insurance`; the campaigns of the scripted strategies are unchanged (technical reference 17.15, 23.54).
- **Play notes of 20 October 2026 (Z, K, 0.80):** the variants of the cabinet formation are described in plain sentences — what the cabinet is, its MPs and what that means, who agrees, the votes and the programme in words — and an impossible variant says why (`coalitionLine`, `votesSentence`, `variantReasonText`, `plainParties`, `CABINET_OF`); the summary and the result use the same words (`offerRecap`, `cabinetWords`) and the result names who supported the offer and who did not, without scores; the Campaign card describes its campaigns in words with the change in parentheses (`changesWords`) and has no rallies before an election any more; shorter texts for the Marshal and the National Assembly; the full name "Towarzystwo Uniwersytetu Robotniczego" in the texts (TUR only in card titles); the scenes outside the Library have no notes of the workshop (test profiles, simplifications, section numbers, the German original, "recorded" plants) and unit abbreviations in descriptions became words; tests "Warianty 0.80" and "Immersja 0.80"; the campaigns of the scripted strategies are unchanged (technical reference 23.53).
- **Play notes of 14 October 2026 (Z, K, 0.79):** a card can be discarded at any time and then rests 3 months (`discardAvailable`, `DISCARD_REST_MONTHS`), so cards the party cannot pay for never stop the game; the campaigns of the Campaign card cost no money (`issueCampaign`, `electionRallies`); a prime-ministerial candidate is described in labelled lines — who he is, who stands behind and against him with their MPs, programme, gain and cost — also when greyed (`candidateNote`); Ziemięcki has an emergency collection of +2 R instead of the conditional toleration (`advisor.ziemiecki.emergency_fundraising`); the result after the assassination of Narutowicz is told in plain sentences (`responseChoose`); a closed government card names the missing ministry (`cardUnavailableReason`); the unity card explains the discontented faction, its demand and the threat and shows only fitting options (`unityView`, `unityRelevant`, `OPENING_LINE_NAMES`) (technical 4.4, 5.3, 8.7, 10.2, 10.4.3, 17.6, 17.11 and 23.52; chapter 48 of the plan). `npm test` 509 of 509.
- **Organisations, Committee, organising and TUR, 8 October 2026 (Z, K, 0.78):** the party's cash is kept to the grosz (`collectionGain` rounded to 0.01 R, `writeMirrors` rounds the cash), so a shown "1 R" pays for 1 R; the card of the organisations takes one investment on one page (press distribution, TUR, two cooperatives; Milicja only on its own card); the present Committee can be confirmed for free and the card rests (`advisersChoose`, `PolishRules.startCardRest`); organisational work is two options on the party agenda — the weakest union branch and the groups of the character of the party (`weakestBranch`, `characterClasses`, `organizeUnions`, `organizeVoters`); the TUR courses have their own card `polish_party_tur` with targets picked by the game (`courseTarget`, `turCardCourse`) (technical 4.4, 10.4.2, 13.1, 13.2, 13.5 and 23.51; chapter 47 of the plan). `npm test` 505 of 505.
- **Campaign, Press and Government cards, 8 October 2026 (Z, K, 0.77):** the Media card is split into a Campaign card (`polish_party_campaign`: five campaigns on a matter — the eight-hour day, high prices, land, the Republic, the unemployed — each over its own groups with weights, a preview per group and for the country, boosts from the party's direction and character and from the situation; rallies in the last three months before an election; `PolishParty.ISSUES`, `issueCampaign`, `electionRallies`) and a Press card (`polish_party_media`: a press campaign over the groups of its format that takes half of its gains from the voters of the main opponent, reportage +3 trust, an open debate −3 dissent per faction, the investigation and the format; no polemic); ministry cards open with a printed red label "Resort …" (`ministryLine`, `.pl-ministry-label`); ordinary Government cards rest 3 months (`GOVT_REST_MONTHS`); an urgent card takes a free place of its row (`drawCard`, `deckView`, `renderTableau`); a partner's warning or ultimatum says what happened, what is at stake and how to put it right, with the conditions of the extension (`responseBrief`, `responseRemedy`, `extensionConditions`) (technical 4.4, 5.3, 9.8, 10.6, 17.11 and 23.50; chapter 46 of the plan; source `PPS-CAMPAIGN-MATTERS-1922-1926`). `npm test` 502 of 502.
- **Play notes of 8 October 2026 (Z, K, 0.76):** a used party card rests before it can be drawn again (3 months; the nine cards of the party line together 6; the party agenda never; `PolishRules.cardRest`, `rest:` keys in `S.cooldowns`); the first sidebar tab is "Party" with no date heading; the Committee page marks the chosen members, lists their actions under "Actions:" and needs three of them (`ADVISER_ACTION_LINES`, `advisersStatus`); a cabinet of experts led by another man than the Naczelnik's candidate costs relation with Piłsudski −5 and 1 R (`AGAINST_NACZELNIK`, `againstNaczelnik`); Baudouin de Courtenay is a symbolic candidate who withdraws after the first presidential round (`symbolic` in the office profile), so Narutowicz wins as in 1922 (technical 4.4, 7.3, 8.7, 10.4.2, 20.1 and 23.49; chapter 45 of the plan; source `PRESIDENT-1922-ROUNDS`). `npm test` 498 of 498.
- **Portraits and short bios on the new Committee page (Z, K, 0.75):** the user's note and four decisions of 8 October 2026. On "The new Committee" each of the eleven candidates shows the portrait of their Committee card at the left, the name alone as the title, and a description that opens with the bold faction, gives a short sourced bio up to January 1922 (`HISTORICAL_SOURCES.md`, `PL-PPS-CKW-BIOS-2026-10-08`), says what the person enables in the game and ends with the state (`pl_adv_[id]_state`; `addChoicePortraits` in `out/html/game.js`). No game rule changes (technical 10.4, 20.1 and 23.48; chapter 44 of the plan). `npm test` 495 of 495.
- **Urgent cards instead of pinned ones (Z, K, 0.74):** the user's decisions 1A–3A of 8 October 2026. A card that must not wait for a lucky draw goes into the hand of its deck by itself, in an extra place marked "urgent", cannot be discarded, stays after "Not now" and leaves when its condition ends (`PolishRules.registerUrgentCard`, `PolishEngineHooks.syncUrgentCards`, hand entries with `urgent: true`, `ordinaryHandOfDeck`). The prepared reforms (`polish_agenda`, now "Prepared Reforms") belong to the Government deck; the answer to the cabinet's budget package to the Parliament deck until its vote; the answer to a partner to the Government deck while PPS sits in the cabinet, otherwise to Parliament; a prepared constitutional motion is filed in its own card (`file_<reform>`, `constitutionFile`), urgent in the Parliament deck. The column of the Central Executive Committee holds only the advisers (technical 4.4 and 23.47; chapter 43 of the plan). `npm test` 494 of 494.
- **A short election results card (Z, K, 0.73):** the user's decisions of 8 October 2026 (technical 20.1 and 23.46; chapter 42 of the plan). Like the German version, the results card has a short description, a hemicycle of the new Sejm (`d3.parliament`, the Library's rows and colours) and a table "List | Votes % | MPs | Change" with a total row (`table.pl-result`; the change of MPs from `Q.sejm_seat_changes`), followed by the explanation of joint lists; the long party lines with the 1919 comparison are gone, and the 1919 votes of comparable lists are noted in the Library's election history (`Q.sejm_votes_1919_display`); no list of possible coalitions, since the cabinet formation wizard shows them. No game rule changes. `npm test` 493 of 493.
- **One decision in the crisis of 1922 (Z, K, 0.72):** the user's decisions 1A and 2B of 8 October 2026. The event B1 (`opening.cabinet_1922`) only tells the dispute and has one answer, `formation` (`CABINET_1922`), with no preset; PPS chooses the variant, the prime minister or opposition once, in the formation. Only the non-party man the head of state proposes (`headCandidate`) is marked as his candidate; Nowak may stand beside Śliwiński in VI–VII 1922, described as a compromise of the Sejm who historically came only after Śliwiński fell (technical 8.7, 17.13 and 23.45; chapter 41 of the plan). `npm test` 493 of 493.
- **The cabinet formation as a wizard (Z, K, 0.71):** the user's decisions 0 and 1A–5A of 7 October 2026. The card `polish_cabinet_formation` has an introduction (why, who appoints, the Sejm), the variant with the role of PPS (a party cabinet with PPS in it, a cabinet of experts supported from outside, opposition), the prime minister and the portfolios only when there is a choice, and a summary that keeps the offer apart from its results, with Back on every step and one commit (`formationIntro`, `VARIANTS`, `chooseVariant`, `variantStatus`, `formationSteps`, `offerRecap`); each club is one expandable line (`partnerLine`, `details.pl-score`); the card closes freely from any step (`PolishRules.freeCardPages`). A non-party premier stands only in his period (`expertPeriodStatus`, `expertRequirement`, `config_only` for Skrzyński) and the clubs judge him by their historical stance (`EXPERT_STANCES`: 80/50/20, an opponent refuses and votes against); a party cabinet is led by the leader of its largest club (Thugutt also in the centre-left); the PPS candidates follow the factions (`FACTION_CANDIDATE_STRENGTH` 30, `premierPart` ±5, `PREMIER_FACTION` +5/−5/+3). The head of state ranks experts with the neutral relation and reaches beyond the period only when nobody else can govern (technical 8.3, 8.7, 8.8 and 23.44; chapter 40 of the plan; source `PL-1922-1926-PM-CANDIDATES`). The Piast split of XII 1923 takes 11 MPs instead of 10 (`PIAST_SPLIT_SEATS`, decision B), because with 10 Chjeno-Piast kept 223 MPs and did not fall in six test campaigns; the reference chain of cabinets holds (test „Ciąg gabinetów 0.71”). `npm test` 493 of 493.
- **Unused press-distribution functions removed (K, 0.70):** the user's request of 7 October 2026. `PolishParty.pressDistribution` and `pressDistributionStatus`, which no card has called since 0.68, are removed from `source/rules/polish_party.js`; the press distribution is carried out only by the card of the organisations (`organizationsChoose`). No game rule changes (technical 20.1 and 23.43; chapter 39 of the plan). `npm test` 488 of 488.
- **No seat percentages in the Library and on the results page (Z, K, 0.69):** the user's notes of 7 October 2026 (technical 20.1 and 23.42; chapter 38 of the plan). Like the sidebar since 0.65, the parliament legend of the Library shows only the number of MPs (`[party]_sejm_seats_display`); the election history tables lose the "Seats %" column; the sentences about rounded percentages are gone; a result line of the election page gives the vote share, the MPs and their change (`[party]_election_display`, e.g. "10.07% votes; 43 MPs (MP change +8); 1919: …"), without the share of seats or its change. No game rule changes. `npm test` 488 of 488.
- **Press distribution only on the card of the organisations (Z, K, 0.68):** the user's note of 7 October 2026. The card "Media and Campaigns" no longer offers "Extend the distribution of the press"; the same package (`party.press_distribution`: 1 R, press reach +10, up to 100) stays on the card "Organisations of PPS" (`polish_party_organizations`), so the rule is unchanged and only the way to it is shorter (technical 13.5 and 23.41; chapter 37 of the plan). `npm test` 488 of 488.
- **The formation after the election of 1922 (Z, K, 0.67):** after the election a cabinet with PPS needs 185 MPs of its own clubs without the minority representations (`POST_ELECTION_OWN_SEATS`; 178 historically for PPS, PSL Wyzwolenie, PSL Piast and NPR); a cabinet without PSL Piast that has more votes for than against only thanks to the minorities meets the votes of PSL Piast, NPR, PSChD and ZLN against it (`forecast`, `MINORITY_VOTE_OPPONENTS`, `minority_reaction`); relation gates unchanged (technical 8.8 and 23.40; chapter 36 of the plan; source `PL-1922-ELECTION-MINORITY-VOTES`). `npm test` 488 of 488.
- **Two Treasury cards and ministry badges (Z, K, 0.66):** the Treasury card is split into "Taxes" (`polish_gov_finance`: progressive or wealth tax, indirect taxes, a broader base, customs duties) and "Loan, Savings and Emission" (`polish_gov_finance_funding`: domestic loan, administrative savings, the benefit cut, emission, better collection), both on the rules of 11.9 (`government.finance_package`); every government card carries the name of its ministry as a badge in the hand and a first line on its page (`PolishProjects.CARD_SCENES`, `ministryBadge`, `ministryLine`; `.pl-ministry-badge`) (technical 17.11 and 23.39; chapter 35 of the plan). `npm test` 485 of 485.
- **Sidebar MPs, "Obronność" and the Committee column (Z, K, 0.65):** the user's three notes of 7 October 2026 (technical 20.1 and 23.38; chapter 34 of the plan). The Sejm lines of the Politics tab give only the number of MPs (`[party]_sejm_seats_display`, with the Polish plural), while the parliament legend of the Library keeps the share of seats; the Polish name of the Defense tab is "Obronność"; the cards of the Central Executive Committee stand in a column to the right of the decks, one under another, when the deck board is at least 690 px wide (`#pl-board`, a container query; a window of about 1190 px), and under the decks otherwise (`window.displayPinnedCards` in `out/html/game.js`). No game rule changes. `npm test` 484 of 484.
- **Two cards for the relation to the government (Z, K, 0.64):** "Support for the Government" (Parliament deck) only while PPS tolerates the cabinet from outside (`supportCardAvailable`); "Coalition Affairs" (`polish_coalition_affairs`, Government deck, action `government.coalition_affairs`) only while PPS sits in it (`coalitionCardAvailable`), with the same options worded for a coalition and a new concession to the partners: the tension of each PPS coalition agreement −20, the Left of PPS +5 dissent (`coalitionConcession`). Both share the rhythm of half a year or an act of the cabinet against PPS (technical 9.8 and 23.37; chapter 33 of the plan). `npm test` 484 of 484.
- **Page look (Z, K, 0.63):** on 7 October 2026 the user asked for a wider play field and sidebar, more readable statistics and better cards, with simple means and without the recognisable Claude style (technical 20.1 and 23.36; chapter 32 of the plan). From 900 px the sidebar (18 rem, 21 rem from 1100 px) and the play field (up to 54 rem) stand side by side in one centred grid under a masthead, and the sidebar stays in view while the page scrolls; each sidebar fact is a ledger line — label, dotted leader, value at the right, a long value under its label (`ledgerRows` in `out/html/game.js`); the polls by social group are one table, a row per party and a column per group (`status.scene.dry`); a card is a print on a board with a thin frame, an empty place says so, and the timed-card badge is a red stamp without the hourglass; the page looks like a print of the time (paper, black and red ink, rules, small capitals), with no new fonts. No game rule changes. `npm test` 483 of 483.
- **Routing that survives a display error (Z, K, 0.62):** on 7 October 2026 the user played a game without the Sejm election, the presidency, the assassination of Narutowicz, the cult of Niewiadomski and the cabinet crisis of 1922 (technical 20.1 and 23.35; chapter 31 of the plan). The routing scene `polish_opening_state` computed the route only after about 300 lines of displays, so an exception in any display function (for example a stale cached script next to newer scenes) left the route empty and the game went on without them; 0.60 and 0.61 themselves showed all of them in full automated campaigns. Decisions 1A, 2A, 3A: the routing flags come first and six display parts are guarded one by one (a failure is logged, never silent); the page shows one notice per load asking for a reload without the cache; `tools/play/stable.sh` builds the last commit in a separate copy and serves it on port 8001. Rules unchanged; `npm test` 483 of 483.
- **Cabinet formation in four steps (Z, K, 0.61):** the formation card shows four numbered steps — the cabinet from a list of all ten with clubs, seats, partners' scores and votes (impossible ones greyed with a reason), the role of PPS, the prime minister with one effect each, and the PPS portfolios bought with influence points (PPS share of the cabinet's seats + 10 when it is indispensable; Labour 10, Interior and Treasury 20, others 10); a partner's portfolio is greyed when the partner would refuse without it. A club deciding on a cabinet scores it visibly: 30% relation, 35% programme, 20% portfolio, 15% PPS credibility, minus broken promises, no hidden need, threshold 60 (`formationScoreParts`, `evaluateCabinetPartner`); other bargaining keeps `offerScore`. An accepted PPS offer is appointed at once; the +8 ranking only orders cabinets without PPS; a partner party's leader as prime minister gives +5 relation once. The draft's `portfolio_claim` is now a set bought with points (`portfolio_take`, `portfolio_drop`) (technical 8.3, 8.7, 8.8 and 23.34; chapter 30 of the plan). `npm test` 478 of 478.
- **Decks and hand (Z, K, 0.60):** the three decks are always shown in three rows, each with two places of the hand (`HAND_SIZE` 6, `HAND_PER_DECK` 2; a hand entry keeps `deck`); a closed deck (its `choose-if`) is greyed with a reason; a card is discarded by a button on it, once a month (`PolishRules.discardStatus`, `discardCard`), except the timed cards, the cards of the party's vision and the cards opened by a special event; the separate discard card is gone; a timed card shows a badge with its last month (`registerCardDeadline`); images of the three decks (technical 4.4 and 23.33; chapter 29 of the plan). `npm test` 472 of 472.
- **The Milicja in B5 and the unions card explained (Z, K, 0.59):** the event of the assassin's cult (B5) has a fourth answer, `disrupt`: the Milicja breaks up the services on the model of the retaliation of B4 (0.5 R, the Centrum +8, the Christian Democrats −5, PPS −1 among the peasants and the petty bourgeoisie, an authorised confrontation); the card "Trade Unions" says why it is in the deck, explains its numbers and gives each branch its next step (technical 17.7, 14.1 and 23.32; chapter 28 of the plan). `npm test` 472 of 472.
- **TUR from the start and the joint-list gate (Z, K, 0.58):** by the user's decision PPS can found TUR from January 1922; `S.party_orgs.tur.available_from` (13, January 1923, the founding of the historical TUR) is kept as a record and no longer gates the founding; every partner accepts a joint list only from a relation of 75 (`LIST_GATE`, technical 6.5) (technical 13.2 and 23.31; chapter 27 of the plan). `npm test` 470 of 470.
- **Thirteen items of 5 October 2026 (Z, K, 0.57):** the economic programme has effects (campaigns ×1.10 among the groups its priorities serve; +1/−1 pp for matching or contrary measures, `PolishProjects.PROGRAMME_LINKS`, `S.actors.pps.programme_log`) and opens on "Confirm the present programme" / "Change the programme"; the joint list is the event `polish_list_agreement` two months before the vote (gates 60/70/70, "we go alone", no peasant bloc, 0 T; queue category 4 keyed by election and month); the party agenda, the unions (during a dispute, `PolishUnions.disputeOpen`) and the protection of the unemployed are ordinary deck cards; the army oversight card only when there is something to choose; one wage case per cause (`S.strikes.wage_watch.latched`) and no "demands" at a full offer (`declined_clauses` hold a repeated offer); the decisive presidential ballot explained; the organisations card without a confirmation page; the party character without `allied_reach` (technical 20.1 and 23.30; chapter 26 of the plan). `npm test` 469 of 469.
- **Nine items of 5 October 2026 (Z, K, 0.56):** the money of the original game (collections from the Dues card and the agenda instead of monthly income, upkeep and arrears; the apparatus adds 25% to a collection per level); the union packages in a card of their own (`party.union_investments`); Piłsudski's criticism (B2) as a timed card of the Parliament deck with authentic quotations, silence recorded as `stance_silence` and further speeches at cabinet crises; the constitutional card after the debate event of December 1924 (`S.politics.constitution_debate`); the government card every six months or after an act of the cabinet against PPS (`S.cabinet.support_reviewed_at`); six economic priorities (`cooperatives_housing`); the 1919 votes next to the first election; the minority cabinet explained; fixed returns to the hand and polls from the start (technical 20.1 and 23.29; chapter 25 of the plan). `npm test` 463 of 463.
- **Sidebar readability (Z, K, 0.55):** on 5 October 2026 the user found the sidebar still unreadable after 0.54 and asked for bold text, headings and breaks (technical 20.1 and 23.28; chapter 24 of the plan). Every fact has a bold label; section headings have a rule and space above them; the Main tab opens with the date ("Status" before the game); composite lines are split (dues, membership index and apparatus level; dissent and cohesion); cohesion and membership are whole numbers and the five political indicators show their scale ("60 of 100"); the Defence tab has its own headings for Milicja PPS, the police and the army groups, one fact per line. Empty lines take no space, wrapped lines are indented under their label and no-break spaces keep numbers with their units. Display fields only: `pl_party_dues`, `pl_party_membership`, `pl_party_apparatus`, `pl_party_sales` and `pl_party_cohesion` (instead of `pl_party_base`) from `PolishParty.sidebarDisplay`; the scale in `pl_pol_*` from `PolishPolitics.statusView`; `pl_def_members`, `pl_def_efficiency`, `pl_def_condition`, `pl_def_attachment`, `pl_def_police_*` and `pl_def_force_<id>` with `pl_def_force_<id>_name` from `PolishSecurity.defenseView`. Every local page file carries `?v=0.55`. Rules unchanged; `npm test` 458 of 458.
- **Readable sidebar (Z, K, 0.54):** on 5 October 2026 the user found the Main tab of the sidebar unreadable (technical 20.1 and 23.27; chapter 23 of the plan). The sidebar shows only data, one fact per line under section headings: Main has the party, its organisations, the unions and the government; Politics has the political indicators, the Sejm, the relations and the factions; a new Economy tab has the economy, the projects and the laws in procedure; Defence and Polls are unchanged. The explanations that stood on the sidebar moved unchanged to a Library page, "Notes to the sidebar". The Main and Politics tabs compute their own new lines, so a save from 0.53 shows them at once. The stylesheet and every local script of the page carry one version (`?v=0.54`): a cached older script next to the always fresh `game_pl.json` stopped the game on the "LUTY 1922" page. Rules unchanged; `npm test` 455 of 455.
- **Choice descriptions (Z, K, 0.53):** on 4 October 2026 the user asked for a clear mark of the present line and for an Options choice whether the descriptions of choices show numbers (technical 20.1 and 23.26; chapter 22 of the plan). The present choice of the stance, Dues and Economic Programme cards opens its description with a bold label on its own line ("Present line" / "Obecna linia"). Every effect is named in words and its size stands in a parenthesis that opens with a sign or ×; the Options setting "Numbers in choices" (off by default, kept by the browser under `pps_effect_numbers`) shows or hides these parentheses. Costs are written in words (the month's action, resources, budget units) and stay visible with requirements and current values; the sidebar and the results keep the short forms R, B and T, explained by a legend in the Library. Rules unchanged; `npm test` 451 of 451.
- **Card images (Z, K, 4 October 2026; the technical reference is unchanged):** the user added 58 images for the Polish cards, events and Central Executive Committee cards. They are stored in `assets/img/polish/` as sRGB JPEG of at most 800 px (about 9 MB in all; the original PNG screenshots stay outside the repository). As in the original game, cards and pinned cards show them on the card (`card-image`) and events on their page (`face-image`); the heritage card shows the Wawel on the card and the Royal Castle on its page. Three cards (minority schools, social welfare, the Soviet model) replaced inherited German images. Their sources and licences are not yet recorded: `credits_images.txt` lists each file as to be completed. Test `tests/polish-images.test.js`; `npm test` 447 of 447.
- **Central Executive Committee (Z, K, 0.52):** on 4 October 2026 the user asked that the advisers be called "Centralny Komitet Wykonawczy" in Polish and "Central Executive Committee" in English (technical 10.4 and 23.25; chapter 21 of the plan). Only player-facing texts changed: the main-page header of the pinned cards, the card that changes the composition, the Library page, the opening texts and the action messages; one person is a member of the Committee ("członek CKW"). Rules, identifiers (`advisor`, `party.advisers`) and saves are unchanged, and the documentation keeps the technical term "adviser". The name is documented history (`PL-PPS-CKW-NAME-2026-10-04` in `HISTORICAL_SOURCES.md`); the three seats are a gameplay simplification. The wait before the next Committee action is written with full month forms in both languages. `npm test` 445 of 445.
- **Confirming the present line (Z, K, 0.51):** on 4 October 2026 the user asked that the stance cards also offer the present line and that "Close card" be called something like returning the card to the hand (technical 10.5, 13.1 and 23.24; chapter 20 of the plan). Choosing the present line now confirms it: it costs this month's action and the card waits its usual cooldown (6 months, the Soviet model 12), and nothing else changes — no record in `strategy_history`, no faction reaction, no relation change or one-time bonus. This replaces the 0.32 rule that the present line could not be chosen. The same applies to "Keep" on the Dues card and to the same set on the Economic Programme card; the other cards keep no paid no-effect options. The free exit from a card is now "Return to hand" ("Odłóż na rękę" in Polish); the exit from a card opened by an adviser stays "Close card". Schema 8 unchanged; `npm test` 444 of 444.
- **Polish language version (Z, K, 0.50):** on 4 October 2026 the user asked for a Polish version of the game with a language switch and approved decisions 1A–7A (technical 20.1 and 23.23; chapter 19 of the plan). The game has English (the default) and Polish; the player switches in Options or with the link in the page header, also during a game. The browser keeps the choice (`localStorage` key `pps_language`), not the save, so the same save loads in both languages. Scene texts are translated line by line in `source/i18n/pl/` and built into `out/html/game_pl.json`; rule texts have a Polish twin (`L(en, pl)`). Texts stored in `S` stay English and are translated when shown (`PolishRules.storedText`), so both languages play the same game: the test "Ta sama rozgrywka w obu językach" plays all 13 strategies to the end of the chapter in both languages and requires an identical state and no English line on Polish screens. Limitations: values computed before a mid-game switch keep the old language until the next page; the Credits translate only their headings; the game title in `info.dry` stays English because it keys saves and settings; unreachable German scenes stay untranslated. Dependencies and schema 8 unchanged; `npm test` 444 of 444.
- **Plan complete (Z, 0.49):** on 4 October 2026 the user decided that stage 8 is the last stage of the implementation plan. The first chapter is implemented in full, and the plan has no further stages. One feasibility check of 21.2 is not met: a lawful early election cannot be reached, because the dissolution under the arbitration reform (7.6) is not implemented. On 4 October 2026 the user decided not to implement it, so the limitation stays.
- **Stage 8 implemented (K, 0.49) — the last stage of the plan:** the Normal scenario, its content and calibration. Thirteen automated PPS strategies in `tests/helpers/strategies.js` (the four reference runs of 17.16.7 and the nine strategies of 21.2) play full campaigns in the real engine; `analysis/stage8-campaigns/REPORT.md` records them on 12 shared seeds. Decision 2A scales the opening class rows by one factor per party, so that a passive PPS gets the M02 baseline Sejm within ±5 seats per club. Part 8f researched the items marked TBD (eight new entries in `HISTORICAL_SOURCES.md`), and the user accepted all nine proposals: the military case opens in July 1923; the Niewiadomski ceremony is his funeral at the Powązki cemetery on 6 February 1923; the KPP goal in strikes is `structural`; the starting PPS line on autonomy is `regional_autonomy`; the actor profile `actor_profiles_v2` dates the autonomy topic; and the coup pressure starts at 0. New dated scenario inputs: the Chjeno-Piast offer (May–December 1923), the departure of ten Piast MPs (December 1923, a working value from M02), the public episode of army pressure (from November 1925) and the resignation of Grabski from November 1925 if he governs in a credit or currency crisis (A1). Rule 8.9 lets the NPR accept Industry and Trade instead of Labour in the broad Skrzyński cabinet (A2), and an agreement carried out by the cabinet stays valid while that cabinet governs (A3). Closing fixes: offers of governments with the KPP open after the broader 9.6 agreement; the agenda no longer lists the KPP trial that could never be taken; the text of a government-prepared credit; no German music; the report after a coup names the Marshal of the sitting Sejm. Screens show only Polish data: the Defense tab, Library charts from January 1922, a Polish timeline 1919–1922 and no German photos on 49 Polish scenes (the image files stay). Result: N-A and N-H attempt a coup in March 1926 in 12 of 12 seeds; N-B and N-C reach the 1928 election without an attempt; every strategy has the cabinets Ponikowski → Śliwiński → Nowak → Witos → Grabski → Skrzyński; 156 of 156 campaigns reach a report. The limitations of the finished chapter are in chapter 18 of `docs/POLISH_IMPLEMENTATION_PLAN.md`. Schema 8 is unchanged, so saves of stage 7 still load; `npm test` 438 of 438.
- **Stage 7 implemented (K, 0.48):** two new rules files own democracy and the forces of the state. `source/rules/polish_politics.js` keeps the institutional log and the authority of the Sejm, attachment to democracy, violence, cases and restrictions with a legal profile, the grievance and radicalisation of the electorate cells and the coup pressure with its impulses. `source/rules/polish_security.js` owns the synthetic army groupings (`synthetic_test_v2`) with their effective loyalty, the capacity for an attempt, the force assessment on the Party agenda (1 T and 1 R; the interval narrows 30 → 20 → 10 → 5 pp), the police, army control and nominations, the agreement with Piłsudski with its review, the gates of an attempt and the coup engine `coup_f_v1`, which reproduces the M08 profile exactly. Decision 1A: three dated scenario inputs of the test profile `normal_chapter1_v1` — the dispute of the Chief of State with Ponikowski in June 1922 (the cabinet resigns, card 9.1, and Piłsudski's criticism of parliament, card 9.2, needs one mandatory answer), the military case from January 1925 (a test input; the historical date is TBD — historical research required) and one ceremony from January 1923. Decision 2B: in the historical branch the election of Narutowicz always ends in his assassination, with no protection model; the response (card 9.5) follows only a confirmed death, before the second vote of the National Assembly. Decision 3A: restrictions come from existing actions — strike repression, press confiscation and the authorities' answer to executed unlawful violence of PPS organisations; a repressive cabinet bans the Milicja (a lawful restriction), and the Justice review lifts only an unlawful one. New cards: army oversight in the Sejm, the Interior, Military Affairs and the agreement with Piłsudski; Śliwiński (June–July 1922) and Piłsudski (only after an agreed premiership) are formation candidates. An attempt is possible from March 1926; its steps F3–F11 cost no month, and a resolved coup ends the first chapter with a fuller report (society, democracy, the forces of the state, unfinished matters and what the continuation owes). Twenty-six German scenes that write `coup_progress` or `pro_republic` are guarded by `not polish_security_rules`; their files stay. Two automatic campaign walks ended in a coup in autumn 1927 won by Piłsudski; calibration is stage 8. Saves of schema 7 need a new game. Schema version 8; `npm test` 417 of 417.
- **Stage 6 implemented (K, 0.47):** a new rules file, `source/rules/polish_unions.js`, owns unions and strikes. The pinned "Trade Unions" card has the steps of a dispute for each of the three branches (agree limited or broad demands, a joint meeting on the strike line or on the agreed end, mediation, start the protest; each 1 T). A strike draws once a month on its branch fund, adds fatigue and disrupts output; one recorded draw a month decides the government's offer, the union's consent follows 17.4, and PPS answers an offer in the Sejm response (card 7.10: demands, settlement or order, 0 T). The employers execute a settlement's wage clause the next month (+2 pp times the branch's wage scope for two months); a refusing group of at least 10 points of participation opens E6 (card 9.9). Decision 1A kept grievance in stage 7: the 1923 case (card 9.8) opens after three months of real wages below 80, after a refused demand or with an own strike, and effects on grievance, violence and repression exposure are recorded for stage 7. Decision 3A: the authorities answer from the cabinet profile `strike_state_profiles_v1` (P), and a PPS minister replaces it only within its competence; one clash is drawn per phase, and the Milicja protection costs 0.5 R and loses 2% of its people in a clash. The communist cooperation step (card 9.7) records one trial and one discipline draw; a strike in industry is a joint action with the Bund. Decision 2A: synthetic plants (profile `synthetic_plants_v1`, no names) are recorded by a credit crisis, an active business reaction or a strike ended by exhaustion. The Labour card now has collective agreements (1 T, 0 B, a wage effect through 11.4) and derogations (business pressure −4, grievance +3 for stage 7, six months); the Industry card has the rescue of a plant (2 B for 2 months, then 1 B), public control by law (business pressure +15) and workers' representation in a public plant; Czapiński's two variants open the Industry card. Grabski's protection terms open with apparatus 2, union reach 40 and relation 40; he answers in the same commit, and tolerating him is a six-month agreement with a review after three. The user also chose the M18 order of the party ledger: membership moves before dues income. The German events `labor_unrest` and `unions_declare_independence` are guarded by `not polish_union_rules`; their files stay. Saves of schema 6 need a new game. Schema version 7; `npm test` 360 of 360.
- **Stage 5 implemented (K, 0.46):** two new rules files own the electorate and the party. `source/rules/polish_electorate.js` replaces the seven overlapping class rows with 54 disjoint cells (class × identity 70/10/20 × employment × large city), each with its own preferences, turnout, PPS reach and trust. Decision 1A calibrated the opening so that the national result is exactly the previous one; the class rows are now mirrors, averages of their cells including the minorities of each class. The poll, the votes, the 5.6 flow and the 17.4 outflow run on the cells, and unemployment moves mass between employed and unemployed cells. `source/rules/polish_party.js` owns the monthly party ledger of 13.1 (dues, apparatus, press, TUR, cooperatives, Milicja upkeep, arrears without negative cash, membership moving towards the M18 target), the Organisations card with up to two packages, Milicja and AS on the costs and gates of 13.3, and three union branches (decision 2A: industry, rail and farm labour with reach and a monthly fund; readiness, disputes, strikes and the Grabski protections wait for stage 6). It also owns eight stance cards with the line in `S.actors.pps.strategy`, the economic programme, the Media card (press, union, polemic and turnout campaigns: topic, then audience, with saturation), the KPP agenda and the Bund's trust. The factions live in `S.actors.pps.factions`; a faction with dissent of 60 and a live cause opens a case, and the card E3 `party.faction_split` asks it (decision 3A: the demand takes back the recorded reversible cause with the largest share). Accepting changes the policy; refusing lets 40% of the faction's base leave with its voters and MPs, who go to a technical splinter club (M16). The unity card has a concession, the common KPP line, a postponement and the purge; the adviser change is a separate card, and all adviser actions of 10.4.3 work, with timed effects. The Party deck has the 16 cards of the 10.5 manifest. The inherited party cards are switched off by `not polish_party_rules`, and the three automatic faction crises left the event queue; their files stay. The German bridges for support rows and the five old factions are off, and Niedziałkowski and Próchnik no longer write `pro_republic` (leak 10). Faction reactions to a real break of support run through one hook with an empty test profile. Saves of schema 5 need a new game. Schema version 6; `npm test` 327 of 327.
- **Stage 4 implemented (K, 0.45):** two new rules files own the economy and the work of the state. `source/rules/polish_economy.js` settles the monthly economy of technical 11.1–11.9 (profile `economy_simple_v1`): budget points B, the marka and the złoty, monthly inflation, wages, output, credit, unemployment, agrarian pressure and business pressure, with the dated scenario pressures of 17.16.2; it also runs the living-conditions flow of 5.6 and the outflow of disappointed voters of 17.4 on the existing class rows. `source/rules/polish_projects.js` owns projects, laws (the Sejm vote, a simplified Senate review after 30 days and a return after 60), the fiscal instruments of 11.9, cabinet packages voted at the next settlement, one review a month by the cabinet without PPS (17.16.4), the unemployment bill D, the three constitutional reforms of 7.6, the government cards and three economic events. `S.economy` is the only owner: `Q.budget`, `Q.inflation` (now monthly) and `Q.economic_growth` are its mirrors, and the weight of the unemployed row `Q.unemployed` stays 3. The German monthly economy and support rules in `post_event`, the high-inflation event and nine replaced German government cards are switched off by `not polish_economy_system` (leaks 1 and 9); their files stay. Thirteen Polish government cards (`polish_gov_*`) enter the Government deck only through a PPS portfolio; options that need stages 5–7 are visible and blocked with their reason, and their effects wait in the project record (`pending_effects`). Pinned cards: the Agenda (it launches prepared large programmes and files constitutional motions), the unemployment bill D (after the 1922 election, while PPS is not in the cabinet) and the Budget card (while a cabinet package awaits its vote; 0 T). Programme promises from stage 3 now have projects, due dates and rules, and PPS answers only for promises in its own portfolios. Decision 4 moved nine tests of 21.1 to stages 5–7. Saves of schema 4 need a new game. Schema version 5; `npm test` 251 of 251.
- **Stage 3 implemented (K, 0.44):** a third rules file, `source/rules/polish_government.js`, owns relations, agreements and cabinets. Relations with PPS live in `S.actors` (the `Q.<party>_relation` fields are mirrors), and the minority bloc splits into a Jewish representation (1/3 of its seats) and other minorities (2/3). After the 1922 election the cabinet is formed by one offer on one screen (card 7.1): configuration, prime minister, the role of PPS, a request for minority support and the PPS portfolios; each partner answers yes or no with its reason, and the head of state appoints the best feasible offer, with or without PPS. There are nine portfolios, and public works belong to Labour. A fall opens a mandatory formation; three failed rounds bring an impasse with a caretaker cabinet. A new Parliament deck holds the cabinet initiative (1 T in a crisis), Support for the Government (card 7.6: end support and vote on dismissal, a threat or persuasion about financed worker protection) and, in the list window, the Electoral Agreement (card 7.7). Agreements settle monthly: tension, a warning at 40, an ultimatum at 60 with a 0 T answer, one extension and the partner's withdrawal. Promises that need stage-4 programmes wait without a due date, so no ultimatum occurs in play yet. The Rataj package becomes an agreement with PSL Piast, and a Daszyński victory as Marshal gives reputation +5. The German coalition counter has no effect (leak 2), and card 9.1 moved to stage 7. Schema version 4; `npm test` 185 of 185.
- **Stage 2 implemented (K, 0.43):** a second rules file, `source/rules/polish_institutions.js`, records each Sejm election in one transaction: the result (now `certified`, with its sequence, legal basis and ballot date), one club per party and a 111-seat Senate derived once (`sejm_proxy_v1`). The seat calculation moved there unchanged (20,000 random cases give identical results), and later elections apply no German thresholds or bans. In December 1922 the Sejm elects its Marshal (support Śmiarowski, agree on Rataj or nominate Daszyński) and the National Assembly elects the President (nominate Daszyński or not). Both offices are counted from the clubs' votes with the test profile `office_profiles_1922_v1` (P), with the M06 final, the tie lot and the safety net. Narutowicz's assassination follows only his election, and the elected Marshal then acts as President. The legal calendar puts the next election on 19 February 1928 (t=74); the 21 inherited files that write election dates can no longer move it. Its certified result ends the chapter before any government formation and shows a one-screen report; after that no month is settled. Decision 1 moved card 7.7 and the test "Kompromis listowy a Lewica" to stage 3 and the test "C4" to stage 4. Schema version 3; `npm test` 144 of 144.
- **Stage 1 implemented (K, 0.42):** one monthly clock and one settlement per month (`PolishRules.beginMonthSettlement`); Polish adviser actions commit through the rules module with a dated shared cooldown (t+6), and an adviser opening a card makes that whole step cost no month; closing an inherited card from its first page ("Close card" or "Back to main") undoes exactly what its opening wrote and returns it to the hand; one free discard a month on the "Discard a card" card; card draws pick uniformly among legal cards sorted by ID with a recorded roll; due Polish events come one at a time from the queue (category, then ID) through `polish_event_router`, and German events are no longer offered. Schema version 2; `npm test` 122 of 122.
- **Stage 0 implemented (K, 0.41):** the rules module `source/rules/polish_rules.js` is copied by `npm run build` and loaded by the page and the tests. A new game creates the state tree as `Q.S` (schema version 1). `out/html/game.js` checks every loaded save, and `main` and `post_event` stop an incompatible save at `polish_incompatible_save` before a month is settled. Engine tests now catch every engine error. Gameplay is unchanged: eight order-independent walks, 15,788 steps in total, match the previous build. One inherited error ("Return card to hand") stays until stage 1.
- **Implementation plan (Z, 0.40):** `docs/POLISH_IMPLEMENTATION_PLAN.md` expands technical 20.3 into stages 0–8. Each stage lists its files, state, legacy writers to disable and 21.1 tests, and the plan starts the takeover manifest. Decisions: the rules live in a separate plain-JavaScript module in `source/rules/`, copied by `npm run build` and loaded by the page and the tests; player-facing text is English only for now, keeping Polish proper names; a save without a matching schema version shows a message and requires a new game.
- **Queue categories and research (Z, 0.39):** the seven event-queue categories that the catalogue had inferred from 4.5 are approved unchanged and written in 4.5. Historical research for the five items marked `TBD — historical research required` is deferred by the user; until then the game uses the marked test values.
- **Batch-6 answers (Z, 0.38):** E3 has the ID `party.faction_split` (one definition for all factions, keyed by `case_id`); E6 has the ID `society.strike_settlement_rejection` (keyed by `strike_id + settlement_id`); the answer to Piłsudski's criticism of parliament is mandatory, with no "stay silent" option; the 17.3 row for `cabinet.austerity_1926` now uses the four 9.8 answers, as 17.13 and 17.16.4 already did; only supporting the criticism under the `parliamentarism` line contradicts a lasting line, and then the Centre reacts +3.
- **Batch-5 answers (Z, 0.37):** the government cards have no paid "keep", "postpone" or "leave it to the owners" options, and closing a card is free (the Piłsudski card keeps its refusal, which leads to cabinet formation); a collective agreement and a hardship exemption cost 1 T and 0 B (the exemption: capital pressure −4, grievance of the covered workers +3, and it expires); "expand benefits" raises the scope by 1, up to 3, at +2 B a month per level, while "focus" gives full relief to the neediest half of the recipients for 1 B instead of 2; the finance card gains "burden broad groups" (indirect taxes, a broader tax base or fiscal customs), "money issue" (1–3 points before stabilisation, a temporary coin issue of 1 point for 3 months after it) and `government.collection`; the three investment-fund variants differ in who pays and who must agree; the enterprise rescue is a variant of the conditional credit; police investigations cost 1 T and 1 B for 1 month, and a confirmed one makes that party the addressee of the "unconstitutional force" polemic; the secular school has no faction reaction. Parliamentary card 6 in 17.10 now repeats the 0.36 crisis-only rule for "keep support".
- **Batch-4 answers (Z, 0.36):** "keep support" is only a crisis response; the army-oversight card drops its paid "minister's explanations" and "postpone"; budget-card options use the 11.9 instruments; parliamentary cards 3–5 have no cooldown; the limited army reform is the compromise version (`army=0`, +0.025 legal loyalty, 1 B for 2 months); the Left reacts +3 only to a list that drops labour points, i.e. the early Centrolew; after three failed cabinet proposals the game enters an impasse with a caretaker cabinet.
- **Batch-3 answers (Z, 0.35):** the programme card cannot confirm an unchanged set and the unity card has no plain "hold the line"; "persuade to postpone" delays a faction case for 3 months without lowering dissent; the compromise has two variants (one faction: 1 T, 1 R, cd 3 M, dissent −8; the communist line: 1 T, cd 6 M, +15 acceptance in each faction); the unity card appears only with a faction dissent of at least 30 or an open KPP channel; the adviser change is a separate card; `kpp.contact` sits in the outreach card and `kpp.trial`, `kpp.rules`, `kpp.agreement` in the "Cooperation with the KPP" agenda; the security assessment is a permanent agenda action.
- **Batch-2 answers (Z, 0.34):** the Organisations and Dues cards have no paid no-effect options; the Centre reacts +3 to the first militarisation of the Milicja; the Media card has no card cooldown and includes the turnout campaign and press investigation; the joint political meeting is `union.align`; organisational work adds +2 reach to one union branch or to the cells of one chosen class, not the press or TUR; cooperatives have no separate cap.
- **Stance cards (Z, 0.32):** the current line cannot be chosen again, and closing the card is free. Test faction profile `faction_stance_profile_v1`: the Piłsudczycy reject opposing military interference, and the Centre rejects supporting Piłsudski's influence (technical 10.5). Batch-1 answers (Z, 0.33): the direction works through campaigns; polemic addressees are the ZLN for the national right, parties with fiscal and land ideals ≤ −1 for defenders of capital and land, and a party with an open violence case for unconstitutional force; the Piłsudski line limits concessions but does not gate them; presidential arbitration needs the strong-presidency line; test ideals on the autonomy axis are ZLN −2 and other minorities +1; the Bund is an organisation, not a party; condemning the Soviet model triggers no faction reaction.
- **Code:** the M08–M19 documentation work changed no gameplay code, dependency or scenario metadata (version 5).

| Area | Canonical section of the technical reference | Latest approval |
|---|---|---|
| Rule status, scope and markers | 1 | — |
| State ownership, units, indicators, domain register | 2 | stage 0: `Q.S` (2.4), stage 2 (2.4), stage 4 (2.4), stage 5 (2.4), stage 6 (2.4), stage 7 (2.4) |
| Time, cards, settlement order, event queue | 4 | M06 (4.5), organisational work (4.4), queue categories (4.5), stage 1 (4.1–4.6), stage 4 (4.2, 4.5), stage 5 (4.2, 4.4, 4.5), stage 6 (4.2, 4.5), stage 7 (4.2, 4.5) |
| Electorate, campaigns, support flows | 5 | M09 (5.6), Bund not a party (5.5), stage 4 (5.4, 5.6), stage 5 (5.1–5.6), stage 6 (5.5), stage 8 (5.2) |
| Elections, institutions, presidency and speaker | 6–7 | M06 (7.3, 7.5), arbitration and the PPS line (7.6), list compromise (6.5), stage 2 (6.1, 6.3–6.5, 7.1–7.5), stage 4 (7.2, 7.6), stage 5 (7.6), stage 8 (7.6) |
| Relations, conversations, offers, cabinets | 8 | M11 (8.3), M17 (8.1), autonomy axis (8.6), formation impasse (8.7), stage 4 (8.5, 8.6), stage 5 (8.6), stage 7 (8.7), stage 8 (8.6, 8.9) |
| Agreements, government support, communist cooperation | 9 | M11 (9.8), M13 (9.5–9.6), M17 (9.5), KPP agenda (9.5), keeping support only in a crisis (9.8), stage 4 (9.1, 9.7), stage 5 (9.5, 9.8), stage 6 (9.6–9.8), stage 8 (9.6) |
| Factions, compliance, advisors, strategic cards | 10 | M10 (10.7), M16 (10.2), M17 (10.4.3), card catalogue (10.2, 10.4.2, 10.5–10.10), stage 5 (10.1–10.10), stage 6 (10.4.3), stage 7 (10.7), stage 8 (10.5) |
| Economy, state finances, projects | 11–12 | M01 (0.11), M07 (17.12), budget card and investment-fund variants (11.9), card catalogue (12.7, 12.8), stage 4 (11.1, 11.3, 11.9, 12.2), stage 6 (11.4, 11.7, 12.4) |
| PPS organisations, party finances, Milicja and AS | 13 | M18 (13.1), M15 (13.3–13.4), card catalogue (13.1–13.5), stage 5 (13.1–13.5), stage 6 (13.1), stage 7 (13.4) |
| Unions, strikes, settlements | 14 | M12 (14.4–14.5), `union.align` (14.1), E6 ID (14.5), stage 5 (14.1), stage 6 (14.1–14.5) |
| Grievance, democracy, coup pressure | 15 | M10 (15.2–15.3), stage 7 (15.1–15.3), stage 8 (15.3) |
| Police, army, coup | 16 | M08 (16.8), M10 (16.1), M15 (16.8.3), force assessment (16.8.1), limited oversight reform (16.3), stage 6 (16.5), stage 7 (16.1–16.7, 16.8.8), stage 8 (16.1, 16.8, 16.8.1, 16.8.5) |
| Cards, events, Normal scenario | 17 | M02 (17.16), M05 (17.15), M07 (17.12), M12 (17.4), card catalogue (17.3, 17.10–17.12, 17.15), stage 4 (17.4, 17.10, 17.11, 17.15, 17.16.2, 17.16.4), stage 5 (17.4), stage 6 (17.4, 17.5, 17.5.1, 17.11, 17.12, 17.12.5, 17.16.5), stage 7 (17.5, 17.6, 17.7, 17.10, 17.11, 17.12, 17.12.2–17.12.4, 17.12.6, 17.13, 17.16.3), stage 8 (17.7, 17.10, 17.12.4, 17.16.3, 17.16.6, 17.16.11) |
| Chapter end, report, save | 19 | M08 (19.1), old saves (19.3), stage 2 (19.1–19.2), stage 7 (19.1, 19.2), stage 8 (19.2) |
| Dendry integration and legacy rules to disable | 20 | M09, M10 (20.2), rules module and language (20.1), implementation plan (20.3), stage 2 (20.1, 20.2), stage 4 (20.2), stage 5 (20.2), stage 6 (20.2), stage 7 (20.2) |
| Verification criteria and tests | 21 | all of the above (21.1), stage 8 (21.2) |
| Decision archive | 23 | M19, card catalogue, stages 0–8 (23.14–23.22) |

## Archive of entries — history, not implementation instructions

All sections below this heading are earlier dated entries and the original worksheet, kept as they were written. Read them through the current state above.

## M18 resolved in documentation — reference 0.30, 26 September 2026

Membership and the party apparatus, technical 13.1. The user chose a real,
growing membership scale and an apparatus income of 0.15 R per level, and
asked for the documentation.

- **Membership grows with the organised base:** the member index (0–150 in
  chapter 1) moves 5% of the gap each month toward
  `100 × average(PPS worker support ratio, average union reach ratio) ×
  (1 − 0.05 × (dues − 2))`, bounded 50–150. It works through existing
  actions: union expansion, campaigns, Pużak's mobilisation and Arciszewski's
  organising. There is no recruitment card. Splits and purges still cut the
  index at once.
- **Apparatus:** income `(0.25 × dues + 0.15 × (level − 1)) × members/100`;
  a level nets +0.05 R a month at full membership and pays back in about
  40 months (was 20).

[Diagnostics](analysis/m18-membership-apparatus/REPORT.md), cash after
52 months against no investment:

- three apparatus levels: +1.65 R (was +9.30 R);
- three expansions of one union branch: +3.26 R (was −3.00 R), with
  membership about 135;
- the 144 M02 runs keep outcomes and cabinets, cash never falls below zero,
  and active strategies end with 0–12 R more.

No gameplay code, dependency or scenario metadata changed (version 5).

## M17 resolved in documentation — reference 0.29, 26 September 2026

Late advisors and the KPP path, technical 9.5 and 10.4.3. The user chose to
treat Próchnik and Drobner as continuation advisors, and to open the KPP path
through ordinary actions. The user then asked for the documentation.

- **Continuation roster:** Próchnik (A12) and Drobner (A13) are not
  available in chapter 1. Their actions and dates are kept for chapter 2.
  Before, they arrived in January 1928, after most runs had ended.
- **Ordinary path to the KPP:** "Open contact" (9.5) is available from
  relation 10, the starting value, instead of 20. After the channel opens,
  ordinary 8.1 conversations (+4, one action, 3-month cooldown) include the
  KPP. Hostile choices can push the relation below 10 and close the channel.

[Diagnostics](analysis/m17-late-advisors/REPORT.md): the old threshold never
opened the channel without Drobner. Now limited strike coordination is
possible in month 4 (3 actions), full cooperation in month 10 (5 actions),
and the rules of a broader arrangement after about 25 months. M02 is
unaffected.

No gameplay code, dependency or scenario metadata changed (version 5).

## M06 resolved in documentation — reference 0.28, 26 September 2026

Office elections without deadlock, technical 7.3 and 7.5. The final tie
between two candidates already had the 50/50 lot from 0.18. The user now
chose "more votes wins" in the final and a safety net, and asked for the
documentation.

- **Final of two:** the candidate with more votes wins. Abstentions and
  invalid ballots count for presence, not for the majority. An exact tie keeps
  the saved 50/50 lot.
- **Quorum and candidacies:** all clubs attend mandatory office elections,
  because chapter 1 has no boycott option. Every election profile must have at
  least two valid candidacies; otherwise it fails validation before the vote.
- **Safety net:** if an election still does not resolve, the sequence ends as
  `no_election`. The acting holder named in the profile keeps the office, the
  player gets a normal turn, and a new vote follows automatically next month.

[Diagnostics](analysis/m06-office-elections/REPORT.md): A 200, B 180 and 60
abstentions now elects A instead of a deadlock. All 175 grid finals resolve,
ties included. M02 has no office-election algorithm, so the scenario is
unaffected.

No gameplay code, dependency or scenario metadata changed (version 5).

## M16 resolved in documentation — reference 0.27, 26 September 2026

The E3 split recalculation, technical 10.2. The user chose voters leaving in
the same proportion as members, −20 dissent for the remaining part, and
faction MP assignments frozen until a real transfer, and asked for the
documentation.

- **One recalculation, as for a purge, with 40% instead of 25%:**
  - faction strength ×0.6, then one normalisation to 100;
  - PPS membership and PPS support in every electorate cell fall by the
    departing share (`0.40 × faction strength / 100`); the lost voters go to
    the manifest's recipient, or to `other`;
  - 40% of the faction's MPs, rounded once, move to the split club;
  - organisations lose only the structures named in the manifest;
  - dissent of the remaining part −20 (a purge gives −15).
- **Frozen MPs:** after each election the PPS club is divided among factions
  by largest remainders from their strength on election day. Afterwards
  `faction_seats` changes only with a real transfer: split, purge or defection.
  Advisor actions that change faction strength no longer rewrite elected MPs.

[Diagnostics](analysis/m16-split-recalculation/REPORT.md):

- a Lewica split (strength 15, dissent 65, 5 MPs) removes 6% of PPS: support
  14.7% → 13.8%, 2 MPs, remaining dissent 45;
- a Piłsudczycy split removes 14% and 5 MPs;
- without the freeze, a Lewica strengthened to 24.1 would lose 3 MPs instead
  of 2 in the same split;
- archived M02 runs never reach a split.

No gameplay code, dependency or scenario metadata changed (version 5).

## M15 resolved in documentation — reference 0.26, 26 September 2026

The AS benefit, technical 13.3–13.4 and 16.8. The user chose option (a),
better call execution plus up to three concurrent actions before a coup, with
a +0.15 compliance bonus, and asked for the documentation.

- **Militia limit:** one action at a time. Before a coup it protects one
  matter; a second concurrent need stays unprotected. In a coup it has one
  task: combat when supporting or defending, own-people protection when
  neutral.
- **AS coordination:** member compliance +0.15, capped at 1. With the same
  people, AS has about 18–21% more force, in the coup and in events. It adds
  neither people nor militancy.
- **Three AS actions before a coup:** the engine fills each concurrent matter
  up to the full protection effect (40% at 4 F) and passes the rest to the
  next; a fourth matter is not served. In a coup AS keeps one task.

[Diagnostics](analysis/m15-as-benefit/REPORT.md), exact M08 enumeration at
democracy 60:

- defending the government with the same people as a 4 F militia, AS brings
  4.7 F; significant participation (F9) rises from 6.2% to 30.4% of attempts,
  and Piłsudski wins fall from 43.7% to 39.7%;
- supporting Piłsudski is practically unchanged;
- the archived M02 engine has no militia force, so the scenario is
  unaffected.

No gameplay code, dependency or scenario metadata changed (version 5).

## M13 resolved in documentation — reference 0.25, 25 September 2026

Communist discipline in a joint strike, technical 9.5–9.6. The user chose
relation plus goal fit for KPP discipline, and the existing unity-card
compromise for PPS internal consent, and asked for the documentation.

- **KPP discipline:** `(relation + goalFit) / 200`, within 10–90%, one saved
  roll. The event profile records the partner's goal (limited, broad or
  structural demands). Agreed demands at or above that goal give 100, one
  level below 50, two levels below 0. The test profile uses a broad goal;
  historical KPP goals are `TBD — historical research required`.
- **PPS internal acceptance acts only on PPS:** the "Compromise" option of the
  existing `party.unity` card on communist cooperation gives +15 in every
  faction. At 60 or more the line is agreed: the Centre dissent penalty
  (+5 full, +2 limited) disappears, and the durable-front gate stays as
  before. A breach of the agreed rules still costs −15.
- Own unions and militia keep their usual compliance from their alignment
  (10.3).

[Diagnostics](analysis/m13-communist-discipline/REPORT.md): at relation 30 and
a broad goal, the KPP keeps the rules with 65% for broad demands and 40% for
limited ones. Persuading the PPS Centre no longer changes this. The archived
M02 runs contain no communist cooperation, so the scenario is unaffected.

No gameplay code, dependency or scenario metadata changed (version 5).

## M12 resolved in documentation — reference 0.24, 25 September 2026

Strike settlements and government fragility, technical 14.4, 14.5 and 17.4.
The user chose a cost of continuing built from both money and fatigue, and a
fragility built from support and disputes, and asked for the documentation.

- **Union consent to a settlement:** `0.5 × fulfilment + 0.3 × trust + 0.2 ×
  cost of continuing ≥ 50`, keeping red lines.
  - The cost of continuing is the larger of the fund shortfall and the
    strikers' fatigue.
  - A full fund no longer makes the union settle, but it still raises
    pressure on the employer (14.2).
- **Government fragility in strike negotiations:** `50 − (supporting seats −
  222) + 0.5 × the highest tension in the cabinet's agreements`, within
  0–100; a caretaker cabinet has 100. Sejm authority no longer affects strikes.

[Diagnostics](analysis/m12-strike-settlement/REPORT.md) show:

- the audit example (half the demands, trust 50) now gives 40 with a full fund
  (refusal) and 60 with an empty fund (consent);
- in the 144 archived M02 runs, the consent rule changes nothing, because
  every offer meets all demands;
- fragility moves strike success chances by −8.2 to +3.4 pp. In 10 runs the
  settlement falls in another month, and one attempt comes a month earlier.
  Cabinet sequences are unchanged.

Remaining work: calibration of weights and thresholds, and partial offers,
in the prototype. No gameplay code, dependency or scenario metadata changed
(version 5).

## M11 resolved in documentation — reference 0.23, 25 September 2026

Threat versus persuasion in the government-support card, technical 9.8. The
user chose a real choice after a refused threat and a relation cost for a
forced concession, and asked for the documentation.

- **A threat must be real:** when the government refuses a `bargain`, PPS at
  once and at 0 T either carries out the threat (the usual `withdraw` effects)
  or backs down. Backing down costs −5 credibility, and until this cabinet
  ends further bargaining counts without the need bonus, like persuasion.
- **A forced concession costs:** every party that accepts an offer made under
  threat lowers its relation with PPS by 3.
- **Persuasion is safe:** it changes neither relation nor credibility, but has
  no need bonus.
- The 8.3 score is unchanged. When the premier has a majority without PPS,
  bargaining gains nothing and only costs.

[Diagnostics](analysis/m11-threat-persuasion/REPORT.md) show:

- the audit example gives 65 (success, relation −3) for bargaining and 55
  (refusal, no cost) for persuasion;
- in the Skrzyński welfare review, bargaining saves two ZLN contacts but costs
  −3 relation with four parties;
- in the 144 archived M02 runs, outcomes, cabinet sequences and attempt dates
  are unchanged, also together with M10. In the 12 runs with a refused review,
  PPS leaves one month earlier.

Remaining work: calibration of −5 and −3 in the prototype. No gameplay code,
dependency or scenario metadata changed (version 5).

## M10 resolved in documentation — reference 0.22, 25 September 2026

Sejm authority and democracy, technical 15.2, 15.3 and 16.1. The user decided
that democracy should affect army readiness and, a little, coup pressure; that
democracy may still grow on its own, but only slowly; and that the army effect
should be gentle. The user approved the numbers below and asked for the
documentation.

- **One owner for authority:** authority is only read from the dated
  institutional log of the last 12 months. The response to a Piłsudski speech
  (10.7) becomes a log entry: +1 for defending parliament, −2 for supporting
  the criticism. It replaces a direct write that the monthly recomputation
  erased.
- **Slow democracy drift:** the authority reference point in the democracy
  equation is 53 instead of 50. An ordinary Sejm adds 0.06 a month (about 0.7
  a year) instead of 0.15.
  - A new case of violence against institutions, including a confirmed
    assassination of the president, gives −2.
  - Lifting an unlawful restriction through a legal procedure gives +1.
- **Before a coup democracy acts twice:**
  - Army readiness: every 10 points above 60 move 2.5 pp of each group's
    Piłsudski loyalty to neutral, and every 10 points below move it back,
    capped at ±10 pp. It applies to the capacity gate, estimates and the
    allegiance roll after F5.
  - Coup pressure: a monthly term of `0.01 × (60 − democracy)`, capped at
    ±0.5. That is −0.1 at democracy 70 and +0.1 at 50.
- **What does not read democracy:** offers, elections and the 5.6 voter flow.

[Diagnostics](analysis/m10-authority-democracy/REPORT.md) show:

- all 96 archived M02 attempts remain, each 1–3 months later; for example, the
  base Sejm with historically similar decisions moves from April to June 1926.
  The user accepted this; M02 dates are not refitted;
- democracy at the attempt falls from 70–79 to 65–75, where a passive PPS
  gives Piłsudski 41–43% wins (44% at democracy 60, as in M08);
- capacity never falls below the gate of 30.

Remaining work:

- calibration of log weights, shift strength, the pressure term and
  unlawful-act profiles, in the prototype;
- the historical link between democratic sentiment, officers' conduct and coup
  pressure (`TBD — historical research required`);
- advisor scenes must stop writing the inherited `pro_republic` (technical
  20.2).

No gameplay code, dependency or scenario metadata changed (version 5).

## M09 resolved in documentation — reference 0.21, 25 September 2026

Approved monthly living-conditions support flow, technical 5.6. The economy
now moves voters directly, not only through broken promises.

- **Index:** each class has one derived living-conditions number: real wages
  minus 2 points per percentage point of unemployment above 3%. Workers feel
  it fully, intelligentsia at 1/2, petty bourgeoisie at 1/4 and peasants at
  1/5 on top of the full rural index (11.6). Bourgeoisie and landowners do not
  react.
- **Flow:** only a month-to-month change moves support. A worsening shifts
  0.1 pp per point, at most 0.5 pp a month in a class, from the parties
  responsible for the government to the others. An improvement rewards the
  responsible parties at half strength (0.05 pp per point, at most 0.25 pp).
- **Responsibility:** cabinet parties 1, parties tolerating the cabinet under
  a signed agreement 0.5, opposition 0. A non-party premier brings no voters
  of their own.
- **Recipients:** the other parties, in proportion to their current share in
  the cell. The broken-promise outflow keeps its own 0.5 pp cap and now uses
  the same share-based split.
- **No double counting:** inflation acts only through real wages and output
  only through unemployment. Benefits are outside the index, and job loss does
  not change preferences.

User decisions: gentle strength, improvement at half strength, no extra
inflation term for the middle classes, and peasants who react but less than
other classes (interpreted as 1/5 of the general economy).
[Diagnostics](analysis/m09-living-conditions/REPORT.md) replay the archived
M02 traces: the flow alone moves PPS by −0.1 to +0.6 pp over the chapter.
Remaining work:

- balance and rural-index sensitivity, in the prototype;
- disabling the legacy German support drifts at implementation (technical
  20.2).

No gameplay code, dependency or scenario metadata changed (version 5).

## M08 resolved in documentation — reference 0.20, 24 September 2026

Approved coup profile `coup_f_v1`, technical 16.8. The player still makes
F4 (stance), F5 (organizations) and, only when relevant, F9.

- **Rounds:** at most four. A side wins after two consecutive rounds above
  1.20, or immediately at 2:1. The opponent's next-round arrivals count, so
  rail delays keep their effect. Fights often end after one or two rounds.
- **Settlements:** three offers — military function, inspectorate law or
  cabinet change. Acceptance depends on the cost of continuing, offer fit and
  democracy; there is no named guarantor. A side with a clear advantage does
  not bargain, and one final assessment follows round four.
- **PPS voice:** F9 appears only when PPS is a significant fighting factor
  (an actual rail delay, or militia at least 1/10 of its side). Rejection
  closes settlement for the attempt.
- **Endings:** `prolonged_conflict` is an approved chapter ending and should
  be rarer than a victory.
- **Concessions:** the winner owes PPS concessions only after a decisive
  counterfactual contribution and previously recorded PPS conditions.
- **Test forces:** `synthetic_test_v2` reserve loyalties give roughly 44%
  Piłsudski wins with a passive PPS.

[Diagnostics](analysis/m08-coup-profile/REPORT.md) enumerate all 81 synthetic
allegiance outcomes. Remaining work:

- historical forces, routes, mediation and the cabinet-change candidate
  (`TBD — historical research required`);
- balance and the working F10+F11 effects, in the prototype;
- the AS three-task benefit, which remains M15.

No gameplay code, dependency or scenario metadata changed (version 5).

## M07 resolved in documentation — reference 0.19

Approved first-chapter execution: industrial orders, police professionalization,
case-specific redress, bounded military appointments, workplace representation
and administrative/cultural autonomy. Technical 17.12.1–7 specifies action cost,
budget/time, authority, delivery/failure, effects and their later readers.
Broad judicial safeguards reuse the existing democratization project. Federation,
full political autonomy and a council state remain programme goals for the
continuation, with current faction/campaign/agreement consequences.

M07 is ready for implementation; historical actor/case/territory profiles and
balance remain prototype work, operational forces remain M08. No new deck,
ministry, global meter or D initiative. Existing 16 government families remain;
workplace representation is a contextual industrial-policy choice, autonomy
uses the agenda of an agreed government programme. No gameplay or M02 replay
change; scenario metadata remains 5. Earlier entries retain revision context.

## Finalist ties — reference 0.18

Approved: elect either of two tied presidential/speaker finalists at 50/50,
once with a saved draw. No extra choice or month. Valid candidacies and quorum
remain required; M06 is resolved for ties, with other deadlock cases still open.
Documentation only; technical 7.3 / 7.5, scenario metadata unchanged.

## M05 resolved in documentation — reference 0.17, 22 September 2026

Approved: one D initiative and two cards. D2 resolves the Sejm vote; Senate
processing and promulgation run automatically on recorded dates. Payments
start only after legal entry into force, using actual funding and Labour
administration. PPS authorship receives a proposed 0.40 responsibility share
once on full delivery, without stacking role bonuses. General project actions
cannot reopen D. Technical 5.4 / 7.2 / 12.2–3 / 17.15.
M05 is ready for implementation; dates, save/resume, failures and attribution
remain prototype checks. M02 rules, its archived tests and scenario version 5
are unchanged. Earlier entries below retain their revision context.

## M02 ready for implementation — reference 0.16, 22 September 2026

The user approved two final corrections: +20 only for an actual Chjeno-Piast
return after a stabilization or broad cabinet during an unresolved military
case, without a May gate; welfare compromise uses the common score ≥60,
funding and hard conditions, without separate relationship minima. Keep +2/month,
threshold 65 and all other numbers. Technical 17.16.11 / scenario metadata 5.

[Final verification](analysis/m02-robustness/REPORT.md) uses the existing suite
once. M02's documentation stage is closed; prototype balance, full hand draws
and historical validation of provisional military-case dates remain. M06/M08/M09
are separate audit items. No new cards, meters or further date-fitting round.
Earlier dated entries below are the record of superseded stages, not current
M02 blockers. No Dendry gameplay changed.

## M02 step 4 checked — paired robustness, 22 September 2026

[Report](analysis/m02-robustness/REPORT.md): 144 main monthly replays (four
strategies, three 444-seat chambers, 12 shared random tapes), 216 matched
single-decision controls and 36 army-case-onset controls. Economy and political
acceptance are recomputed together. Technical 17.16.10 records results without
changing 0.15 rules or scenario metadata.

The frozen-history May result does not survive integration: baseline H yields
February 1927. Priorities now are the May-only return impulse, actual army-case
lifecycles, and the extra relationship gate on an otherwise acceptable welfare
compromise. Resolve these explicitly, then repeat the same suite. M02 remains
open; full deck draws, election outcomes (M09) and historical forces (M08) are
not silently claimed complete. Diagnostics and documentation only.

## M02 step 3 — pressure coverage and timing, reference 0.15, 22 September 2026

[Pressure report](analysis/m02-pressure-calibration/REPORT.md), technical 4.2,
15.3 and 17.16.9: reproduce 272 archived readings, compare 20 sensitivity runs
and three step-2 projections. Keep +2/month and threshold 65. Count the omitted
caretaker month and one qualifying public military confrontation; check gates
after committed event batches and monthly settlement, before advancing time.
No calendar top-up, extra deck or gameplay change. Scenario metadata version 4.

Controlled H reaches May 1926; a delivered compromise can prevent the attempt,
and changed events can delay it. This is not a full campaign replay. Next:
integrate actual military-case lifecycles, actor consent, economy and elections
in all four campaigns, including refusal branches. A continuously open 1923
case reaches March 1926 in sensitivity testing; do not silently reset it to
fit May. M02 remains partially open; operational force validation remains M08.

## M02 step 2 — political succession contract, reference 0.14

Technical 17.16.8 now connects the credit crisis, Grabski's first and revised
offers, resignation/caretaker, scored successor offers, welfare review, PPS
withdrawal, retention/replacement and coup gates. See
[16 checked political variants](analysis/m02-political-chain/REPORT.md).
Two actual political refusals proceed through a new cabinet, not just an
isolated resignation check. A successor inherits legal benefits and fiscal
expiry dates. No new card, negotiation round or global meter.

Scenario metadata is version 3; detailed actor/offer profiles remain P.
Next: calibrate timing, then rerun full campaigns with evolving economics,
reputation and multiple parliamentary configurations. An early credit response
currently advances resignation/review; do not repair it by forced calendar
appointments or an automatic May coup. M02 remains partially open.

## M02 step 1 checked — 21 September 2026

[Four negotiation checks](analysis/m02-negotiations/REPORT.md) calculate 59
partner/candidate scores and variants under reference 0.13. They expose the
PPS–NPR Labor conflict, contested financing of Grabski's welfare agreement,
the effect of a viable Witos alternative and the missing ten Piast deputies.
Technical 8.9 records explicit P candidate profiles and a conditional Economic
portfolio offer to NPR. No new cards, global variables or acceptance threshold.
These are isolated calculations; prior archived campaigns still contain fixed
consents. Next: connect actual alternative availability, funding votes and MP
declarations before recalibrating and rerunning campaigns. M02 stays open.

## Approved M02 corrections — reference 0.13, 21 September 2026

Current target supersedes the corresponding 0.12 rules below. User approval:
`PL-M02-REVISION-2026-09-21`. Documentation and diagnostic tools only.

- Crisis Skrzynski offers use programme acceptance, votes and red lines without
  separate relationship entry thresholds; relationships still affect acceptance.
- One six-month benefit review during the credit crisis: full benefits 2 B or
  the right's proposed 1 B; one feasible negotiated continuation, no new card.
- Grabski has a specified credit package, one tax-funded revision and resignation
  after failure; PPS withdrawal alone still cannot appoint a successor.
- Wages recover at most 3 index points/month under the stated conditions;
  limited protest uses 50 or an unresolved demand. A resignation demand needs
  no extra grievance gate; wider mobilization retains 60.
- First actual settlement delivery gives recipients -4 grievance once.
  Open military conflict adds 2 pressure/month; agreement rewards are one-shot.
- Military victory requires at least phase 2, so enemy rail reserves can matter.

Four controlled replays and focused checks are in
[revision report](analysis/m02-revision-13/REPORT.md). M02 remains partially open
for political consent profiles and calibration: the historical-intention fixture
now reaches the coalition dispute and an actual replacement vote, but its coup
still occurs in December 1926. M08 needs historical forces/offers; electoral
and factional consequences remain their existing audit tasks.

## Approved Normal scenario — reference 0.12, 20 September 2026

The user approved the reviewed scenario for documentation. Canonical contract:
[technical 17.16](docs/POLISH_TECHNICAL_REFERENCE.md#1716-scenariusz-normalny--normal_chapter1_v1),
with the player explanation in descriptive 12/15/17.

- One `normal_chapter1_v1`, not another difficulty/history selector.
- Dated marka pressures, a rural shock, the 1925 credit/output crisis, its
  1926 taper and recovery that also applies without a coup. Completed currency
  stabilization ends marka pressures, not the later credit shock.
- At most one new autonomous cabinet initiative per month outside PPS-controlled
  ministries; ordinary law, budget, consent and project steps still apply.
- Cabinet profiles and worker disputes generate conditional transitions; a date,
  strike or PPS departure alone does not dismiss a government.
- Military opportunity begins in spring 1926 (draft date 1 March); actual force
  availability, intent, capacity and stand-down agreements still gate a coup.
- Without a coup, financing expiry, policy delivery and electoral alliances lead
  to the next legal election; preserve the draft 19 February 1928 calendar.
- N-A passive PPS, N-B external support and N-C cabinet membership are defined
  comparison runs, not three rigid routes or completed simulations.

No cards are reintroduced. M02 is partially resolved: the scenario contract is
written, but full campaign calibration and related M06/M08/M09–M13 issues remain.
Source: `PL-NORMAL-SCENARIO-2026-09-20`. Documentation only; do not enable the
manifest alongside inherited German economic/event effects in current code.

## Approved simple economy — reference 0.11, 14 September 2026

The user accepted M01's recommended simplification. Both Polish guides now
specify one fiscal-space budget, seven economic readings, short reform steps
and one capital-reaction process. No treasury ledger or manual staff allocation.
Existing strategic choices (tax incidence, loans, stabilization costs, land,
public works, education) remain. The nine-ministry manifest is unchanged.

Documentation integration includes D's single benefit program, coalition
obligations, state execution after PPS leaves government, advisor steps, TUR,
project costs, end-of-chapter records and acceptance cases. Main actions still
cost a month; approved projects do not wait for a second random draw.

Implementation remains future work. Normal's pressure/NPC contract is now
defined in reference 0.12; M02 still requires campaign verification. Complete
the remaining electoral consequences (M09) and calibrate numbers in scenarios.
The audit closes M01/M03/M04/M14 at the documentation level; other findings
remain active or partially resolved. Source: `PL-ECONOMY-SIMPLIFICATION-2026-09-14`.

## Approved D–G simplification — reference 0.10, 11 September 2026

Implement documentation first; gameplay is unchanged. Canonical specification:
[technical reference 17.15](docs/POLISH_TECHNICAL_REFERENCE.md#1715-zatwierdzone-uproszczenie-dg).

- D: one unemployment-protection bill, two cards, after the 1922 election and
  outside formal government (external support is allowed). Initiate/decline,
  then full bill/available compromise, or withdrawal if no compromise exists.
  Votes and execution are automatic; no generic D preparation/funding/executor
  chain. Cabinet stabilization remains a constitutional-reform variant.
- E: retain only E3 and E6. E3 concerns a departing portion of a faction,
  normally without an advisor; any exceptional advisor departure is named
  before the choice. Accept the actual policy demand or accept the split.
  E6: uphold the accepted settlement or support continued striking.
- F: remove F1, F2 and F8. Keep stance and organization choices; merge F6/F7
  into a no-choice participation/transport report. F9 requires actual PPS
  involvement and a feasible offer. Merge F10/F11 into outcome/consequences.
- G: remove G2/G3 monthly screens and G5 list confirmation. G1/G4/G6 remain
  informational; G7 ends the chapter and starts the single G8 report.
  G9 restores directly without replaying effects.

This supersedes earlier D–G scene proposals, not unrelated party/ministry
cards. Parliament still has 10 families (D1/D2 share family 2), government
16 families, advisors 22 actions. Draft costs and thresholds remain P.

## C-scenes simplification — reference 0.9, 11 September 2026

User-approved scope: C1 is one scene and one submission; C3 selects only the
alliance, without a second terms negotiation. Remove C2 counteroffers, C4
legislative-procedure menus, C8 early-election initiative and C9 vacancy screen.
C5 speaker, C6 president and C7 dismissal votes remain. Current parliament
manifest has 10 families; government 16 and advisors 22 actions are unchanged.
Votes, accepted obligations, automatic succession and lawful election dates
remain real state; they do not create replacement menus. No wider economic or
constitutional redesign is inferred. Technical 17.14 is the canonical map.
Source: `PL-C-SCENES-REVIEW-2026-09-11`. Documentation only.


## Events revision B1–B21 — reference 0.8, 10 September 2026

The user's latest review supersedes earlier scene menus. Technical 17.13
maps every B number. Current manifests: 11 parliamentary families, 16 government
families. B8+B10 share three choices (negotiate, limited economic strike,
strike for cabinet resignation); B11+B12 share one settlement/parliament menu.
Keep B9's full/limited/no communist cooperation. Soviet-model policy B13 is
a regular party card. Remove separate B3/B6/B15/B17/B20/B21 menus; B7/B18
use normal cabinet formation. Existing economic/institutional consequences remain.

B5 replaces two discarded choices with a democracy Mass, requiring a willing
host and organization; this is a gameplay alternative, not a historical claim.
Expert toleration drops support without an agreement and requires organization,
real contact, accepted terms and funding. B16 requires actual executive authority.
Source: `PL-EVENTS-B-REVIEW-2026-09-10`. Documentation only; no runtime work completed.


## Advisor revision — 10 September 2026

The user requested a German-advisor audit and concrete, non-repetitive
actions, with one or two per adviser and faction effects on selection.
Technical reference **0.7, 10.4** and descriptive section 5 now specify
13 profiles / 22 actions. Numbers remain test proposals, not runtime changes.

First appointment proposes +5 raw faction strength and −5 faction dissent;
voluntary dismissal +5 dissent. Reappointment repeats neither benefit. The
three opening appointments are already reflected in the initial state. Three
slots and one shared six-month action cooldown remain; roster changes do not
reset it. Government redirects bypass the named card's draw/cooldown for one
stage, while preserving law, ministry, funds and the shared advisor cooldown.

Direct actions cover relations, dissent, faction strength, worker/class/city
support and temporary press/organization effects. Jaworowski has Back
Piłsudski, Moraczewski Public Works, Malinowski Organize the Piłsudczyks;
Ziemięcki combines toleration defense with Municipal Socialism. Repetitive
generic Sanacja cooperation/support actions are folded into existing relation
and cabinet systems. Próchnik retains Republican Left; Drobner owns negotiation
and concrete joint action, rather than duplicating both men's KPP contacts.

Sanacja and SL are conditional continuation labels, not new 1922 parties.
Conditional Toleration requires actual external support of an aligned minority
cabinet; full coalition membership does not qualify. Próchnik/Drobner retain
January 1928 availability, Dubois 1930 outside this chapter. Joint trials may
include real demonstrations/protection as well as strikes, but never count
one event or a mere meeting twice. The scope still ends at the coup result or
next legal parliamentary election. Source: `PL-ADVISORS-REVIEW-2026-09-10`.

## Approved government cards and nine ministries — 10 September 2026

The user approved 16 basic government card families and two crisis responses,
with one correction: remove the separate Public Works / Communications
ministry and assign its card to Labour. The current target therefore has
**nine portfolios**; Foreign Affairs remains without diplomatic cards.
This supersedes the earlier ten-portfolio target. Existing code and earlier
implementation audit entries still describe ten until a bounded migration.

The approved families are labour rights; welfare; fiscal policy; currency
stabilization; investment capital; industrial intervention; public works;
land reform; agricultural modernization; education; minority-language schools;
internal security; justice; military policy; Piłsudski concessions; and heritage
restoration. The two events are the state's response to a strike and an actual
business refusal to cooperate. Their choices are specified in descriptive
section 3 and technical **0.6**, sections 17.11–17.12.

Labour owns employment works, infrastructure and worker housing from the works
card. Treasury funding, legal authority and executors still matter; acquiring
Labour does not command police or railway unions. Parliamentary/party cards
remain distinct, with one shared action budget and no duplicate project effects.
Detailed new costs and institutional profiles are proposals for calibration,
not an approval of a larger economic model or an implemented runtime change.
Design source: `PL-GOVERNMENT-CARDS-REVIEW-2026-09-10`.

## Approved parliamentary-card review — 10 September 2026

The user approved the revised **12 parliamentary card families** now recorded
in descriptive section 3 and technical-reference **0.5**, section 17.10.
Cabinet formation, PPS participation, concrete portfolios and Grabski's
stabilization terms form one sequence, with no negotiation-priority card.
Unavailable coalitions are greyed out with reasons. Minority support is an
explicit optional negotiation, not automatic votes. Broad/stabilization
offers require an actual crisis; its severity improves willingness to agree
without overriding red lines. Normal first-election formation does not expose
them as selectable options. Ordinary expert/administrative cabinets are not
all classified as extraordinary stabilization offers.

Budget negotiations require coalition membership or actual external support
of the active cabinet, including an expert cabinet. A one-off favourable vote
does not qualify. Government relations use one simple menu: withdraw support,
bargain for concessions, persuade without an ultimatum, or continue support;
no-confidence proceedings are a step in that same matter. Opposition uses
the contextual support/refuse-dismissal choices. Early-election initiatives
are available only during an unresolved crisis after a real cabinet fall,
and retain all legal requirements. Actual Piłsudski concessions move to the
government pool; parliamentary scrutiny and required legislation remain.

The Żyrardów event has exactly two options (publicise/demand accountability or
limit publicity); parliamentary strike response has three (demand reversal
and worker concessions, seek agreement, or support order/call off the strike).
Existing party strike strategy, Milicja and communist choices remain separate.
Legislation, constitutional reform, army scrutiny, electoral agreements,
speaker and president complete the 12-family manifest. No new gameplay is
implemented. Detailed thresholds, field names and costs remain proposals.
Design source: `PL-PARLIAMENT-CARDS-REVIEW-2026-09-10`.

## Current design direction — updated 10 September 2026

The first-chapter masterplan is now documented in
[POLISH_DESCRIPTIVE_GUIDE.md](docs/POLISH_DESCRIPTIVE_GUIDE.md). This is a
documentation-only design update, not an implementation milestone. Existing
sections below retain the history of earlier approved and implemented slices;
where their design differs, the new direction below supersedes it for future
work, without claiming that the code has changed.

[POLISH_TECHNICAL_REFERENCE.md](docs/POLISH_TECHNICAL_REFERENCE.md) now supplies
the draft state contracts, costs, thresholds, formulas, action/event sequences,
integration boundaries and acceptance scenarios. The user requested concrete
draft values; `balance_v0_1` is proposed for testing, not approved implemented
balance. The first legal parliamentary election after 1922 ends the chapter,
including an early election before May 1926; this endpoint is now approved.

**Latest simplifications:** Keep only Jewish and other-minority categories
alongside the Polish majority; no further national subgroups. Normal is the
only difficulty. Presidential elections show one PPS nomination decision and
the final ballot result; any intermediate transfers happen automatically.
These directions are retained in technical-reference version 0.7.

**Approved party-card review — 10 September 2026:** The party deck now has
strategic choices of direction, principal opponent (excluding the current
cabinet), party relations, Piłsudski influence, economic priorities, form of
power, electoral base, two minority policies, organizations, Milicja, media,
dues and party unity. Directions have context-sensitive effects; early
democratic organization is groundwork for an actual institutional crisis.
Piłsudski's criticism of parliament has a separate response event. Economic
priorities have a maximum active set of three; one organization card can fund
two different organizations in one main action, at their combined cost.

The form-of-power card offers parliamentarism, a stronger presidency or
workers' councils; existing constitutional projects remain implementation
tools. The Slavic-autonomy card retains all four choices from Notion:
federation, regional autonomy, cultural/language/organizational freedoms
without autonomy, and polonisation. Jewish cooperation is broad, labour-only
or absent. This does not add national population subgroups. The standalone
religion card is omitted; existing Education and event decisions remain.

Milicja has recruitment and militarization, then conditional conversion to
AS; no independent command-upgrade action. Recruitment is retained, following
the user's final clarification in their review. A faction-expulsion choice
reduces that faction's influence and dissent while costing PPS support,
membership and potentially MPs/advisers; parliamentary mandates survive in
other clubs. Strike strategy is contextual, especially Kraków. Communist
cooperation is a separate full/limited/none strike decision; an USSR-position
event affects domestic party politics without foreign-policy gameplay.

Reference: sections 9.6, 10.5–10.10, 13.1–13.5 and 17. These choices are Z;
numeric costs, gates, modifiers, expulsion size and detailed USSR responses
are P. The former religious party card, separate militia command requirement
and three independent communist-trial cards are superseded. Full alternative
federal/council-state implementation needs a later bounded specification.
Source/design record: `PL-PARTY-CARDS-REVIEW-2026-09-10`.

**Approved content expansion — 9 September 2026:** Both Polish guides now
include concrete electoral alliances (PPS–Wyzwolenie, PPS–NPR, the peasant bloc,
early Centrolew), cabinet configurations from PPS–PSL–NPR to broader coalitions,
national unity and united left, the cabinet sequence and alternative premiers,
and the Śmiarowski/Rataj/Daszyński speaker choice. Land, fiscal, education,
minority-rights and constitutional projects now have distinct political
variants, alongside Grabski toleration and specific concessions to Piłsudski.
TUR has selectable educational tasks. Kraków 1923, post-assassination
mobilization, Niewiadomski commemorations and the Żyrardów affair have explicit
player choices and follow-up consequences. Wawel/Royal Castle restoration is
a bounded Education decision. Details: technical sections 6.5, 7.5–7.6,
8.6–8.7, 9.6–9.7, 11.9, 12.6–12.8, 13.2, 16.7 and 17.5–17.9.

The approved subjects use existing agreement/project/event systems. Draft
costs, ideological profiles and alternate constitutional rules remain P;
adding the catalog does not approve implementation. The later economy
simplification was approved on 14 September and is defined in reference 0.11. Minorities retain external parliamentary
support without portfolio ownership in these first-chapter configurations.
The historical source boundary is `PL-CONTENT-1922-1926-2026-09`.

**User-approved direction:** January 1922 to resolution of the May-coup crisis,
or the next legal parliamentary election after 1922 if no coup takes place;
domestic affairs; plausible alternatives with the historical trajectory as the
default tendency; variable presidential elections in 1922; one main action per
month, three hand slots, guaranteed access to critical eligible actions and
started projects, and advisers with a cooldown. Use nine portfolio
categories after moving Public Works to Labour; foreign-policy play remains
outside this chapter.

The player can govern, support a cabinet externally, or act from opposition.
Negotiating strength is temporary and contextual, not a second accumulated
currency. The economy will distinguish inflation, real wages, public finance,
production, credit, unemployment and agrarian pressure. Approximately 12–15
main status readings are visible, with contextual detail elsewhere. Communist
cooperation is possible but requires costly repeated preparation. Relations
with Piłsudski, political pressure for a coup and operational coup capacity are
separate. The two minority categories are now explicit; their population and
mandate weights still need calibration.

**Explicit militia clarification:** The user meant Milicja PPS, not state
police. Militarization precedes sufficient strength/readiness and a subsequent
AS reorganization. Early AS is deliberately allowed as alternate history; do
not impose a 1934 gate. This replaces the immediate-reorganization design for
future implementation, not the current working mechanic.

**Design synthesis, not yet calibrated code:** Add the speaker's acting-head-of-
state role and a minimal persistent Senate; use partner-specific government
commitments; distinguish withdrawal of support, cabinet resignation and
parliamentary dissolution; stage economic implementation and militia growth;
resolve coup outcomes after player commitments; end with a transferable state
report. The guide proposes replacing overlapping electoral weights with a
cross-class identity/employment model, subject to separate calibration.

**Remaining decisions/research:** Selection of the default no-coup election
schedule, alternative presidential protection/assassination scenarios,
historical cabinet/club profiles, army actors, economic data, and calibration
of the proposed thresholds, costs and probabilities. The technical reference
offers 19 February 1928 as a legally constrained counterfactual schedule under
specified assumptions; this is not a historical election date or a new fixed
date imposed on the game.
The guide treats the 1926 Chjeno-Piast return as a mandatory confrontation
whose passage into fighting still respects changed political and military
conditions. It does not guarantee the same coup regardless of previous play.

**Economy decision, 14 September:** The user approved seven readings with
simpler supporting rules. Technical sections 11–12 now replace the detailed
Polish fiscal ledger, staff allocation and three-sector business model.
Small reforms take one action, large reforms normally preparation plus launch;
legal/political gates remain. Numerical settings are test proposals.

The renewed Notion review adds bounded proposals for party-program choices,
minority cooperation, secularism, popular versus party-journal press and
responses to confiscation. These reuse agreements, campaigns and event
records. Later major investments and new historical event claims are not
automatically brought into the first chapter.

No gameplay, dependency, asset, compiled output or save-format changes are
included. Related source records: `PPS-CHAPTER1-DESIGN-2026-09`,
`PPS-CHAPTER1-NOTION-NOTES`, `PL-1924-FISCAL-CURRENCY`,
`PL-1925-LAND-REFORM`, `PPS-MAY-1926-ROLE`, `PL-1922-1926-CABINETS`.

## Purpose

This is a neutral worksheet for decisions that the user will research and
approve. It does not propose Polish historical equivalents, mechanics, dates,
or scope. The existing German game remains the working baseline until a
specific replacement has evidence and approval.

For each section, distinguish `undecided`, `researching`, `approved` and an
approved slice that is `implemented`. Add evidence to `HISTORICAL_SOURCES.md`, then link its Source IDs
here. Use `MECHANICS_MAP.md` and `STATE_VARIABLES.md` to trace the original
mechanic and implementation surface.

## Contents

1. [Game premise](#1-game-premise)
2. [Start and end dates](#2-start-and-end-dates)
3. [Player role and political scope](#3-player-role-and-political-scope)
4. [Historical constraints](#4-historical-constraints)
5. [Alternate-history boundaries](#5-alternate-history-boundaries)
6. [Victory and defeat conditions](#6-victory-and-defeat-conditions)
7. [Campaign length](#7-campaign-length)
8. [Core mechanics to retain](#8-core-mechanics-to-retain)
9. [Mechanics to adapt](#9-mechanics-to-adapt)
10. [Mechanics to remove](#10-mechanics-to-remove)
11. [New mechanics to add](#11-new-mechanics-to-add)
12. [Political parties and institutions](#12-political-parties-and-institutions)
13. [Factions and advisers](#13-factions-and-advisers)
14. [Election and coalition design](#14-election-and-coalition-design)
15. [Economic design](#15-economic-design)
16. [Political violence and institutional loyalty](#16-political-violence-and-institutional-loyalty)
17. [Content scope](#17-content-scope)
18. [Language and localization](#18-language-and-localization)
19. [Visual and audio direction](#19-visual-and-audio-direction)
20. [Accessibility](#20-accessibility)
21. [Testing](#21-testing)
22. [Deployment](#22-deployment)
23. [Milestones](#23-milestones)
24. [Minimum playable prototype](#24-minimum-playable-prototype)
25. [Out-of-scope features](#25-out-of-scope-features)

## 1. Game premise

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 2. Start and end dates

- **Status: undecided / researching / approved:** researching
- **User decision:** The campaign starts in **January 1922**. This date is now
  implemented.
  **Superseded in 1.63 (5 December 2026):** new games start in **July 1922**
  with Julian Nowak's compromise cabinet in office and PPS outside it without an
  agreement (user decisions 1A, 2A, 3B, 4A, 5A); January–June 1922 is past and
  saves from January 1922 still load.
  The campaign end date remains TBD — user decision required. The implemented
  opening chronology now includes the December 1922 presidential succession.
- **Historical evidence:** Opening institutions and cabinet are recorded under
  `OPENING-CONSTITUTION-1922` and `PONIKOWSKI-FIRST-CABINET`. The approved
  parliament and PPS position are distinguished from historical evidence under
  `OPENING-1922-DESIGN` below.
- **Design rationale:** The January 1922 start date is approved. A fuller
  rationale remains TBD — user decision required.
- **Original mechanic affected:** The German baseline initialized January 1928
  and schedules elections, events, advisers, policies, and endings from that
  calendar. Initialization now begins in January 1922; the retained German
  dated content has not been shifted.
- **Variables/files likely affected:** `year`, `month`, `time`,
  `next_election_year`, `next_election_month`, and all dated conditions under
  `source/scenes/events/`; initialization in
  `source/scenes/root.scene.dry`; reconciliation in
  `source/scenes/post_event.scene.dry`.
- **Acceptance criteria:** New games initialize and display January 1922; the
  first Sejm election is November 1922 (relative month 11), followed temporarily
  by May 1928 (relative month 77);
  German date gates retain their existing calendar years; the opening clearly
  identifies the remaining German material as an interim baseline until Polish
  replacements are researched and approved.
- **Chronology decision:** November 1922 is implemented as a Sejm election,
  followed by the approved fixed presidential sequence in December. May 1928
  and subsequent inherited parliamentary scheduling remain a labelled
  continuation placeholder; all Sejm elections share exact-seat recording. No
  cutoff is introduced.
- **Open questions:** Later cabinets, later presidential elections, later Polish
  scheduled events and the campaign end date require their own approved slices.

### Polish Opening State — approved and implemented, 2 September 2026

- **Opening:** Józef Piłsudski as Naczelnik Państwa; Antoni Ponikowski as prime
  minister of a predominantly expert cabinet; Sejm Ustawodawczy; March
  Constitution with transitional arrangements, not an operating Senate or
  presidential-election system at the start.
- **Parliament:** Use 444 MPs from January as an explicit simplification. The
  supplied August percentages total 100.1%; normalize them and allocate whole
  MPs by largest remainder, with party order as a deterministic tie-break.

  | Party/group | Supplied % | Opening MPs |
  | --- | ---: | ---: |
  | KPP | 0.5 | 2 |
  | PPS | 7.9 | 35 |
  | NPR | 4.9 | 22 |
  | PSL Wyzwolenie | 5.6 | 25 |
  | PSL Piast | 22.2 | 99 |
  | PSChD | 6.0 | 27 |
  | ZLN | 18.8 | 83 |
  | Minority deputies | 3.9 | 17 |
  | Inne | 30.3 | 134 |
  | **Total** | **100.1** | **444** |

  These are not exact January historical counts or opinion polls. `other` is
  an aggregate; minority deputies are not presented as a January BMN club.
  Party IDs, support rows and the existing KPP label are otherwise unchanged.
- **PPS position:** External toleration, outside cabinet, no ministries. Use
  `pps_external_toleration`, not inherited `spd_toleration`. Campaigning,
  organizing, advisers and militia development keep their existing rules.
- **Ten portfolios:** Labour; Interior; Treasury; Industry & Trade; Justice;
  Foreign Affairs; Agriculture; Military Affairs; Education; Public Works /
  Communications. The Library shows Polish labels and cabinet ownership, not
  named ministers or appointment actions. The last two are state/display only;
  Public Works / Communications combines historical departments.
- **Authority:** Under the approved election safeguards, inherited Prussian
  government/police-command options, executive education and German toleration
  management are unavailable. Existing ministry checks block taxation and
  appointments. Government Affairs stays hidden even at month six to avoid an
  empty deck. Police/army figures, `spd_prussia` force compatibility, militia
  calculations and unrelated events are retained.
- **Lifecycle:** Ordinary actions and monthly polling do not change opening
  seats or cabinet. Existing government replacement retires opening labels,
  toleration and unassigned portfolio placeholders without overwriting new
  assignments. Only the authoritative election writer replaces the opening
  parliament; polling and stray legacy percentage writes cannot do so.
  Cabinet replacement no longer clears the head-of-state identity.
- **Boundary:** The January cabinet snapshot can persist beyond its historical
  period; from March the UI warns that later cabinet chronology is missing.
  November triggers the approved election below. December creates a proportional
  111-seat Senate snapshot only for the National Assembly and resolves the
  approved presidential succession. Later cabinets remain unresearched.
- **Acceptance:** Real-engine tests cover initialization, allowed/blocked
  choices, campaign→month progression, date gates, government/election cleanup
  and same-version saves. Browser checks cover start, cabinet, all 444 dots and
  a fundraising turn into February. Build/tests and D3/image checks are required.
- **Evidence/files:** `OPENING-1922-DESIGN`, `SU-1922-AUGUST-COMPOSITION`,
  `OPENING-CONSTITUTION-1922`, `PONIKOWSKI-FIRST-CABINET`;
  `source/scenes/root.scene.dry`, `source/scenes/polish_opening_state.scene.dry`,
  `source/scenes/status.scene.dry`, `source/scenes/library.scene.dry`,
  `source/scenes/main.scene.dry`, `source/scenes/post_event.scene.dry`,
  `source/scenes/events/election_1928.scene.dry`, the targeted authority guards,
  and `tests/polish-opening-state.test.js`.

## 3. Player role and political scope

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 4. Historical constraints

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 5. Alternate-history boundaries

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 6. Victory and defeat conditions

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 7. Campaign length

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 8. Core mechanics to retain

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 9. Mechanics to adapt

- **Status: undecided / researching / approved:** implemented (population and opening-party slice)
- **User decision:** Implement Robotnicy, Drobnomieszczaństwo, Inteligencja,
  Chłopi, Burżuazja i Ziemiaństwo, Bezrobotni, and Mniejszości Narodowe for new
  games. The five main classes total 100%; Bezrobotni and Mniejszości Narodowe
  overlap them. Polacy are the implied complement and are not separately
  weighted. The subsequent approved opening-party slice now supplies dedicated
  support rows for all seven groups.
- **Historical evidence required:** Class shares, minority composition, and
  historical validation remains **TBD — historical research required**. The
  approved figures are implemented as gameplay design values, not documented
  historical facts.
- **Design rationale:** Chłopi decline linearly from 53% in January 1922 to 50%
  in December 1939 while Robotnicy rise from 27% to 30%. Opening Bezrobotni are
  3%; Mniejszości Narodowe are 30%.
- **Original mechanic affected:** Demographic support weighting, campaigning,
  election simulation, SAPD formation, and player-facing demographic details.
- **Variables/files likely affected:** `classes`, demographic weights, dynamic
  class-party families, `source/scenes/root.scene.dry`, `post_event.scene.dry`,
  `election_algorithm.scene.dry`, `election_simulation.scene.dry`,
  `library.scene.dry`, `party_affairs/campaigning.scene.dry`, and tests.
- **Acceptance criteria:** Opening main classes total exactly 100%; approved
  linear endpoints are exact; unemployment starts at 3%; minorities are
  weighted at 30%; no active Catholic support group is displayed; all seven
  approved party-support rows work; all affected election paths remain
  finite and build/tests pass.
- **Open questions:** Historically supported class figures, a possible future
  intersection model for minority weighting, campaign chronology through
  1939, and old-save migration remain outside this approved slice.

## 10. Mechanics to remove

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 11. New mechanics to add

- **Status: undecided / researching / approved:** approved design; not implemented
- **User decision:** A later slice will model ZSZ as an affiliated trade-union
  power center rather than a PPS faction; the PPS social world (TUR, OM TUR,
  Czerwone Harcerstwo TUR, RTPD, worker sport, cooperatives, and housing);
  press centered on *Robotnik* with no independent radio apparatus; and
  censorship/resilience after the May Coup. Existing party action cards stay
  unchanged in PPS-1.
- **Historical evidence required:** All organizational roles, dates, scale,
  relationships, and censorship behavior are **TBD — historical research
  required**.
- **Design rationale:** Separate affiliated organizations from formal faction
  strength while preserving their ability to affect support, mobilization,
  recruitment, dissent, and resilience.
- **Original mechanic affected:** Labor faction/ADGB, party organizations,
  media/propaganda, workers' welfare, youth, culture, cooperatives, and timers.
- **Variables/files likely affected:** Party-organization, media, labor,
  adviser, strike, and faction scenes plus new organization state. The faction
  slice only separates the inherited Labor measure from the active PPS
  factions; it does not implement a researched ZSZ organization.
- **Acceptance criteria:** A future bounded slice must define ownership,
  strength/discontent, faction alignment, timers, thresholds, and tests before
  replacing an inherited mechanic.
- **Open questions:** Exact chronology, names, scale, leadership, interactions,
  and source evidence remain pending.

## 12. Political parties and institutions

- **Status: undecided / researching / approved:** implemented (opening-party and first-election slice)
- **User decision:** Active elections use semantic IDs for KPP, PPS, NPR, PSL
  Wyzwolenie, PSL Piast, PSChD, ZLN, Blok Mniejszości Narodowych, and `other`.
  Other receives exactly 8% of each opening support row and 12% among Chłopi;
  the eight supplied party values are proportionally scaled to the remaining
  92% or 88%. The 30% minority identity dimension remains overlapping for now.
- **Historical evidence required:** Party descriptions and opening public-support
  values are approved gameplay inputs, not established historical facts.
  Validation is **TBD — historical research required**. Opening parliamentary
  seats now use the separate August-share approximation in section 2, not polling.
- **Design rationale:** Clear Polish IDs prevent German names from remaining in
  elections, records and charts. A narrow compatibility map transfers inherited
  `spd`→`pps`, `kpd`→`kpp`, `dvp`→`pschd`, and `dnvp`→`zln` support effects
  without reactivating German parties.
- **Original mechanic affected:** Party roster, opening support matrix,
  campaigning, relationships, election simulation/results, coalition shell,
  records, status, Library and D3 colors.
- **Variables/files likely affected:** `parties`, `party_names`, `party_colors`,
  `legacy_party_map`, all semantic class-party families, relationship fields,
  parliamentary `_r` fields and the core party/election scenes.
- **Acceptance criteria:** Nine semantic IDs are active; every row totals 100;
  legacy direct mappings transfer once without duplication; elections and
  records contain all nine parties; UI/charts use Polish labels; build and the
  complete automated path tests pass.
- **Open questions:** Historical validation, ZLN→SN, SL, BBWR, OZN, PPS split
  parties, the post-first-election event calendar and save migration remain
  separate future slices.

## 13. Factions and advisers

- **Status: undecided / researching / approved:** approved faction and adviser
  playable slice implemented; historical validation and dependent Polish
  systems remain.
- **User decision:** The active PPS faction model has **Centrum PPS 50**,
  **Lewica PPS 15**, and **Piłsudczycy 35**, with opening dissents 0, 20 and 5.
  The complete visible adviser pool contains fourteen Polish politicians, of
  whom at most three are active. Daszyński, Pużak and Perl are active in
  January 1922. Every action uses the shared six-month cooldown.
- **Implemented adviser roster:** Centrum — Ignacy Daszyński, Kazimierz Pużak,
  Feliks Perl, Mieczysław Niedziałkowski and Tomasz Arciszewski; Lewica —
  Zygmunt Zaremba, Kazimierz Czapiński, Adam Próchnik, Stanisław Dubois and
  Bolesław Drobner; Piłsudczycy — Rajmund Jaworowski, Jędrzej Moraczewski,
  Bronisław Ziemięcki and Marian Malinowski.
- **Implemented availability:** Próchnik and Drobner enter in 1928 and Dubois
  in 1930. Perl leaves in April 1927. Daszyński leaves at the beginning of
  1931 as the conservative interpretation of the approved year-only date.
  Split departures affect only advisers whose entry date has arrived.
- **Implemented leadership rule:** First appointment gives the associated
  faction +5 strength; dismissal gives it +5 dissent; reappointment cannot
  repeat the strength bonus. Starting advisers are already marked as appointed.
- **Implemented split departures:** Centrum crisis removes Daszyński, Perl and
  Niedziałkowski; Lewica split removes Czapiński and, if already entered,
  Próchnik, Dubois and Drobner; Piłsudczyk split removes Jaworowski,
  Moraczewski and Malinowski. Pużak, Arciszewski, Zaremba and Ziemięcki remain.
- **Implemented boundary:** Adviser actions use semantic PPS faction and Polish
  relationship variables directly. Actions depending on Centrolew, Sanacja,
  PPS-dFR, municipal government, a Polish economic programme or formal joint
  action with KPP remain explicitly planned. Dubois opens the PPS self-defence
  card but grants no free manpower or militancy.
- **Historical evidence required:** The supplied roster, faction placement,
  availability/departure schedule and political roles are approved gameplay
  inputs but remain **TBD — historical research required** as historical claims.
- **Acceptance criteria:** Three active slots; all fourteen Polish adviser cards
  exist; the approved starting six actions work; availability and named split
  departures are deterministic; later entrants survive earlier splits; no
  German adviser is selectable; build and complete automated path tests pass.
- **Open questions:** Successor-party creation, precise 1931 departure month,
  adviser portraits, repression/imprisonment, and the gated dependent actions
  remain separate future slices.

## 14. Election and coalition design

- **Status: undecided / researching / approved:** November 1922 slice implemented; later chronology planned
- **User decision:** The implemented first-election menu may form a PPS
  majority, Koalicja Lewicy (PPS + PSL Wyzwolenie + Minorities Bloc), a
  centre-left coalition (PPS + both PSL parties + NPR), a PPS–PSL Wyzwolenie
  minority government externally tolerated by the Minorities Bloc, or an
  autonomous Chjeno-Piast government (ZLN + PSChD + PSL Piast). Minority
  support is toleration, not cabinet membership.
- **Historical evidence required:** Coalition names, dates, members,
  parliamentary viability, leadership and cabinet allocation are **TBD —
  historical research required**.
- **Design rationale:** Replace German coalition arithmetic on the active first
  election without inventing later democratic classifications, crisis
  conditions or named ministers.
- **Original mechanic affected:** Election result recording, largest-party
  selection, coalition totals, government flags and active election routing.
- **Variables/files likely affected:** `source/scenes/events/election_1928.scene.dry`,
  semantic `_r` fields, `*_relation`, `in_polish_left_coalition`,
  `in_polish_center_left_coalition`, `in_chjeno_piast`,
  `minorities_toleration`, and tests.
- **Acceptance criteria:** All parties receive results and history records;
  coalition sums are deterministic; relationship gates work; toleration keeps
  the Minorities Bloc outside government; inherited German coalition branches
  are unreachable from Polish elections.
- **Open questions:** Democratic classification, Depression realignment,
  broad-coalition crisis rules, Centrolew, Sanacja, United Left, broad
  democratic front, exact ministries and later autonomous governments are
  planned but not implemented.

### November 1922 election — approved playable slice

- **Player path:** October action → monthly processing → mandatory November
  election → recorded result → an existing Polish government choice → ordinary
  November play. Results and government selection charge no monthly action.
  Dendry automatic routes are mutually exclusive so the election cannot be
  randomly bypassed. Other eligible events resume afterwards.
- **Distinct state:** live voting intentions, immutable recorded votes/seats,
  and sitting parliamentary seats. Opening MPs retain the approved August-share
  approximation. Election records do not invent a prior vote from that snapshot.
- **Allocation:** 444 integer MPs; majority is 223. Unrounded national votes use
  multipliers 0.25 below 2%, 0.55 at 2%, 0.85 at 5%, 1.025 at 10%, 1.10 at 15%,
  and 1.25 at 25%. Normalize weights, floor seat quotas, then award largest
  remainders; exact ties use lexical list IDs. The user confirms calibration;
  recalibration and geographic concentration are not outstanding work here.
  Band-edge jumps and normalization are intentional properties of this rule.
- **Inne:** preserve total support, split into anonymous 2% lists plus a smaller
  remainder. Allocate each separately and aggregate only for display. No single
  Other-list bonus, joint coalition or fictitious named parties.
- **ChZJN:** first election only, ZLN + PSChD. Combine votes before applying
  the multiplier. Attribute its integer seats by those parties' support at the
  election, using largest remainders. Results, status and seat charts show one
  bloc; the parties stay separate for relationships and cabinet membership.
- **Government:** retain the six choices and existing relationship gates;
  count exact MPs. External minority-bloc support does not make it a cabinet
  member. An already-majority PPS–Wyzwolenie cabinet is not labelled minority.
  Opposition remains a voluntary choice. Reset stale government/portfolio flags;
  no new named ministers or ministry allocation. The December presidential
  succession preserves whichever government was selected.
- **Safeguards:** retain force/support/faction adapters. Keep Prussian executive
  and police options blocked after the opening; exclude German War Guilt,
  confidence/toleration and old cabinet-allocation entry routes. Generic welfare
  remains explicitly temporary. No general German-content shutdown or cutoff.
- **Continuation:** after November set May 1928, then retain subsequent legacy
  date requests/four-year cadence through the same result writer. ChZJN is not
  automatically recreated in later elections. No new first-election threshold
  or ban; subsequent constitutional-reform exclusions remain compatibility.
- **Saves:** persist the election ID/phase and one result. New-game/same-version
  saves are supported; no older-save migration is promised.
- **Evidence/verification:** `SEJM-1922-ELECTION-DESIGN` in the research register;
  `source/scenes/sejm_election.scene.dry`, `sejm_election_result.scene.dry`,
  `polish_opening_state.scene.dry`, updated UI and legacy entry guards;
  `tests/sejm-election.test.js` and optional `tests/sejm-browser-smoke.cjs`.

### December 1922 presidential succession — approved playable slice

- **Timing:** After the completed November Sejm result and government choice,
  the next ordinary action advances to December. The presidential sequence then
  pre-empts ordinary events, resolves completely without another action or
  month advance, and returns to the deferred December event/action flow.
- **Constitution:** Use a separate semantic March-Constitution profile. The
  President is elected for seven years by the Sejm and Senate as the National
  Assembly; government acts require countersignature; ministers other than the
  prime minister are appointed on the prime minister's proposal. Do not reuse
  the inherited German `presidential_powers` model.
- **Assembly:** Freeze the current 444 Sejm MPs and derive exactly 111 Senate
  seats proportionally by largest remainder, with lexical party-ID tie breaks.
  This 555-member snapshot exists only for the presidential record and does not
  implement a general Senate, Senate election or second-chamber gameplay.
- **First election:** Present all five historical candidates. Force Ignacy
  Daszyński's PPS candidacy unless he has already left PPS through the Centrum
  crisis; active adviser-slot status is irrelevant and unchanged. Collapse the
  display to the final Narutowicz–Zamoyski ballot. Narutowicz wins 289–227, with
  29 blank ballots; display the historically supported party groupings.
- **Transfer and assassination:** Record Narutowicz's oath on 11 December and
  Piłsudski's formal transfer of authority on 14 December. Record the 16 December
  assassination. By explicit gameplay decision, omit Maciej Rataj's brief acting
  presidency from the playable state while documenting that omission as a
  simplification, not a historical claim.
- **PPS response:** Peaceful defence of the constitutional order and lawful
  accountability is the available historical path. Armed reprisals remain
  visible but unavailable. Record the choice without numerical support,
  relationship, faction, resource or militia effects.
- **Second election:** PPS does not run Daszyński; the alternative is visible
  but unavailable. Display the final Wojciechowski–Morawski ballot and party
  supporters. Wojciechowski wins 298–221 and becomes the authoritative current
  president.
- **State boundary:** `polish_presidency` stores constitution, current holder,
  Assembly, immutable elections, transitions and PPS decisions. The legacy
  `president` and `presidential_powers` remain untouched. German 1932 direct
  election and Hindenburg succession routes are guarded only while the Polish
  presidential system is active.
- **Deferred scope:** Variable presidential outcomes, later presidents,
  president-dependent cabinet changes, a permanent Senate and successor-cabinet
  chronology remain planned. The current cabinet and ten portfolios are preserved.
- **Evidence/verification:** `PRESIDENCY-1922-SEQUENCE` in the research register;
  `source/scenes/polish_presidential_sequence.scene.dry`, the routing and display
  helpers, `tests/polish-presidential-sequence.test.js`, and the extended browser
  smoke path.

## 15. Economic design

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 16. Political violence and institutional loyalty

- **Status: undecided / researching / approved:** approved playable slice implemented
- **User decision:** Milicja PPS exists in January 1922 with 200 active
  organized members and 0.10 militancy. The player can reorganize it into
  Akcja Socjalistyczna, preserving membership and adding a provisional 0.10
  militancy. They are two stages of one organization, separate from any later
  Polish equivalent of the Iron Front.
- **Historical evidence required:** Formation, chronology, membership, role,
  relationship to PPS, and use of force are **TBD — historical research
  required**.
- **Design rationale:** Preserve the approved progression from defensive party
  militia to more organized socialist self-defence without incorrectly mapping
  it onto the German cross-party Iron Front.
- **Original mechanic affected:** Reichsbanner strength/militancy, Iron Front
  formation, rally defence, street fighting, bans, repression, and faction
  reactions.
- **Implemented boundary:** Semantic stage, strength, militancy, legal status,
  union cooperation, investment, rally defence, street conflict and inherited
  crisis calculations are active. The German Iron Front and cross-party exodus
  are gated out of the Polish path. Legacy `rb_*` fields are a synchronized
  compatibility shadow only.
- **Acceptance criteria:** Opening state is exactly 200/0.10, stage one is
  legal and unrepressed, reorganization is one-time and produces stage two at
  unchanged strength/0.20 militancy, unions add no strength, all self-defence
  power calculations use semantic state, and tests/build/UI pass.
- **Open questions:** Exact historical dates, leadership, recruitment scale,
  state repression and semantic Polish opponent variables remain pending.

## 17. Content scope

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 18. Language and localization

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 19. Visual and audio direction

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 20. Accessibility

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 21. Testing

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 22. Deployment

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 23. Milestones

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 24. Minimum playable prototype

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## 25. Out-of-scope features

- **Status: undecided / researching / approved:** undecided
- **User decision:** TBD — user decision required.
- **Historical evidence required:** TBD — user historical research required.
- **Design rationale:** TBD — user decision required.
- **Original mechanic affected:** TBD — user decision required.
- **Variables/files likely affected:** TBD — user decision required.
- **Acceptance criteria:** TBD — user decision required.
- **Open questions:** TBD — user decision required.

## Approval log

Use this table only after a section above reaches `approved`.

| Decision section | Approval date | Approved wording/version | Related Source IDs | Implementation task/commit |
| --- | --- | --- | --- | --- |
| 2, 12, 14 — Polish Opening State | 2026-09-02 | 444-MP opening; Ponikowski external toleration; ten read-only portfolios; narrow authority guards; unchanged election scheduler and no cutoff | OPENING-1922-DESIGN; SU-1922-AUGUST-COMPOSITION; OPENING-CONSTITUTION-1922; PONIKOWSKI-FIRST-CABINET | Implemented working-tree slice; not committed |
| 2, 14 — November Sejm election | 2026-09-02 | Approved bands; Other at 2%; ChZJN support-based attribution/grouped display; 444 MPs/223 majority; no monthly charge; safeguards and temporary continuation | SEJM-1922-ELECTION-DESIGN | Implemented working-tree slice; not committed or pushed |
| First-chapter direction | 2026-09-08 | Explicit decisions and remaining design synthesis distinguished in Current design direction and the Polish descriptive guide | PPS-CHAPTER1-DESIGN-2026-09 | Documentation only; implementation pending |
| Technical reference and electoral endpoint | 2026-09-09 (recorded) | Include concrete draft values as test proposals; the first legal parliamentary election after 1922 ends the chapter even if held early | PL-TECHNICAL-DRAFT-2026-09; PL-1922-LEGAL-PROCEDURES | Documentation only; no blanket approval of proposed balancing values or implementation |
| Simplification of minorities and presidential interface | 2026-09-09 (recorded) | Only Jewish/other-minority categories; Normal difficulty only; nominate a PPS presidential candidate or not, then show the final result | PL-DESIGN-SIMPLIFICATION-2026-09 | Documentation only; later economic choice resolved by 14 September approval |
| Strategic PPS party-card review | 2026-09-10 | Contextual directions; two Piłsudski cards; max 3 economic priorities / 2 organizational investments; three forms of power; separate Slavic/Jewish cards; evolutionary Milicja; faction expulsions; communist strike and USSR events | PL-PARTY-CARDS-REVIEW-2026-09-10 | Documentation only; numeric contracts remain proposals |
| Parliamentary-card review | 2026-09-10 | 12 families; combined formation; contextual coalition/budget/election access; government Piłsudski concessions; simplified government relations, Żyrardów and parliamentary strike response | PL-PARLIAMENT-CARDS-REVIEW-2026-09-10 | Documentation only; numeric contracts remain proposals |
| Government-card review and ministry consolidation | 2026-09-10 | 16 basic families + 2 crisis responses; remove Public Works / Communications ministry and move its card to Labour; nine ministries | PL-GOVERNMENT-CARDS-REVIEW-2026-09-10 | Documentation only; balance/profile completion and versioned migration remain future work |
| Advisor review and German comparison | 2026-09-10 | Concrete 1–2 actions per adviser; faction appointment effects; differentiated Piłsudczyks; 13 profiles/22 actions in the synthesized catalog | PL-ADVISORS-REVIEW-2026-09-10 | Documentation only; numeric parameters and historical profiles remain proposals/research |

| Normal first-chapter scenario | 2026-09-20 | Approved reviewed pressure calendar, autonomous cabinet profiles, conditional crises and three reference runs; technical 0.12 section 17.16 | PL-NORMAL-SCENARIO-2026-09-20 | Documentation only; numerical calibration and full simulations pending, M02 partially resolved |
