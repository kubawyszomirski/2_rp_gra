# Polish Adaptation: Transition Matrix and Content Boundary

## Current state — reference 1.65, 5 December 2026

This section is the only current summary in this file. This matrix lists approved transitions and the content boundary of implemented slices. Everything under "Archive of entries" below is kept unchanged for traceability. It is history, not an implementation instruction; where it differs from the technical reference, the technical reference wins.

- **Canonical specification:** `docs/POLISH_TECHNICAL_REFERENCE.md`, chapters 1–22 (reference 1.65); its chapter 23 holds the decision history.
- **Player-facing description:** `docs/POLISH_DESCRIPTIVE_GUIDE.md`.
- **Audit:** every item of `docs/POLISH_MECHANICS_AUDIT.md` (M01–M19) is closed in documentation; stage 8 measured balance and behaviour in full automated campaigns (`analysis/stage8-campaigns/REPORT.md`).
- **Card catalogue for coding:** `docs/POLISH_CARD_CATALOGUE.md` (reference 0.32) has one table for each of its 69 entries (card families, agenda actions and events): access, options, time and resource cost, effects, end state and cooldown. It creates no rules; where it differs from the technical reference, the reference wins.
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
- **The chapter as one Polish game (K, 0.49):** the first chapter runs as one coherent Polish game from January 1922 to its report. The transitions in order: the opening with Ponikowski's cabinet; monthly turns; the dispute of the Naczelnik in June 1922 and the 1922 cabinets; the Sejm election of November 1922; the Marshal and the President in December 1922, with the assassination of Narutowicz and the second vote; the cabinets of 1923–1925 with the dated inputs of 17.16; the strike of 1923; the military case from July 1923; the resignation of Grabski and the formation of a new cabinet; then either an attempted coup from March 1926, resolved in its phases, or the lawful election of 19 February 1928; and the chapter report. Each step is owned by a Polish rules module or a Polish scene. German scenes stay in the files, but guards keep them out of the Polish game (stages 1–7, appendix C of the plan: ten leaks closed). Evidence: 156 of 156 automated campaigns reach a report without getting stuck (`tests/polish-campaign.test.js`); the test "Izolacja Polski" confirms that no old German field changes the outcome of the economy or the coup; and a browser check of a new game showed no console errors. Content boundary: what follows the chapter is not part of the game, and lawful early elections cannot be reached (chapter 18 of the plan).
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

## M18 approved membership transitions — reference 0.30

| Transition | Effect / guard |
|---|---|
| Monthly settlement (step 6) | Member index moves 5% of the gap toward its target |
| Union expansion or a gain in worker support | Target rises; membership follows slowly |
| Dues raised | Immediate ×0.95/0.98; target −5% per level above 2 |
| Split or purge | Index × (1 − departing share) at once |
| Apparatus level bought | Income +0.15 × members/100, cost +0.10 R a month |

Technical 13.1.

## M17 approved late-advisor and KPP contact transitions — reference 0.29

| Transition | Effect / guard |
|---|---|
| Chapter 1, any date | A12 and A13 not offered |
| Open contact with the KPP | Relation ≥10; channel open; relation +4 |
| Conversation with the KPP | Channel open; +4, 3-month cooldown |
| Relation below 10 before contact | Contact unavailable |

Technical 9.5, 8.1 and 10.4.3.

## M06 approved office-election transitions — reference 0.28

| Transition | Effect / guard |
|---|---|
| Final of two, unequal votes | More votes wins; abstentions and invalid ballots do not block it |
| Final of two, exact tie | Saved 50/50 lot |
| Profile with fewer than two valid candidacies | Validation error before the vote |
| Election still unresolved | `no_election`; acting holder keeps the office; normal turn; new vote next month |

Technical 7.3, 7.5 and 4.5.

## M16 approved faction split transitions — reference 0.27

| Transition | Effect / guard |
|---|---|
| E3 accepted split | One manifest: 40% of the faction base leaves; members and voters by the same share; `round(0.40 × faction_seats)` MPs to the split club; remaining dissent −20 |
| Advisor action changes faction strength | `faction_seats` unchanged |
| Election | `faction_seats` reallocated by largest remainders from current strength |
| Later purge of the same faction | Applied to the post-split state; nobody leaves twice |

Technical 10.2.

## M15 approved Milicja and AS transitions — reference 0.26

| Transition | Effect / guard |
|---|---|
| `militia.as` executed | Stage 2: compliance +0.15 in every call; up to three concurrent actions before a coup |
| Two concurrent protection needs | Stage 1: only the first; AS: each up to 4 F, the rest to the next |
| Coup call (F5) | One task for militia and AS; AS force includes the bonus |

Technical 13.3–13.4.

## M13 approved communist cooperation transitions — reference 0.25

| Transition | Effect / guard |
|---|---|
| `party.unity` compromise on the cooperation line | +15 support in every faction; 1 T, 6-month renewal |
| Acceptance reaches 60 | Line agreed: no Centre dissent penalty for full or limited cooperation |
| Joint strike agreement | One saved roll against `(relation + goalFit)/200`, within 10–90% |
| Agreed rules broken | Acceptance −15; trial failed; relation −5 |

Technical 9.5–9.6.

## M12 approved strike settlement transitions — reference 0.24

| Transition | Effect / guard |
|---|---|
| Offer presented to a striking branch with autonomy ≥50 | Consent if `0.5×fulfilment + 0.3×trust + 0.2×strikeContinuationCost ≥ 50` and no red line is breached |
| Fund falls or fatigue rises during the strike | Consent becomes easier; pressure on the employer falls with the fund |
| Cabinet loses support or a partner dispute escalates | Fragility rises; strike success chance rises by 0.2 pp per fragility point |
| Cabinet becomes caretaker | Fragility 100 |

Technical 14.4 and 17.4.

## M11 approved threat and persuasion transitions — reference 0.23

| Transition | Effect / guard |
|---|---|
| `bargain` accepted | Concession recorded; each accepting party −3 relation, once per offer |
| `bargain` refused → carry out | Immediate `withdraw` effects at 0 T |
| `bargain` refused → back down | Credibility −5 once per negotiation ID; `pps_threat_discounted=true` |
| Later `bargain`, same cabinet, after a back-down | Scored with `need=0` |
| New cabinet | `pps_threat_discounted=false` |
| `persuade` accepted or refused | No relation or credibility change; support stays |

Technical 9.8.

## M10 approved authority and democracy transitions — reference 0.22

| Transition | Effect / guard |
|---|---|
| Response to a Piłsudski speech | One log entry per speech ID: `stance_defense` +1 or `stance_criticism` −2 for 12 months; the reform answer adds none |
| Monthly settlement (step 6) | Authority recomputed from the log; pressure adds the democracy term; democracy updated with reference point 53 |
| New case of violence against institutions | Democracy −2 once per case ID, in the month it opens; the coup attempt keeps its own F10+F11 effects |
| Unlawful restriction lifted by a legal procedure | Democracy +1 once per `restriction_id`; B4/B5 keep their own +2 |
| Gate check and F5 roll | Loyalties shifted by current democracy (cap ±10 pp); roll saved once |
| Direct write to authority | Validation error |

Technical 15.2, 15.3 and 16.1. In the archived M02 runs the pressure term moves
each attempt 1–3 months later; the user accepted this effect.

## M09 approved economy–voter transitions — reference 0.21

| Transition | Effect / guard |
|---|---|
| Class index falls between two monthly settlements | Responsible parties lose `min(0.5, 0.1×fall)` pp in every cell of the class, to the other parties by share |
| Class index rises | Responsible parties gain `min(0.25, 0.05×rise)` pp, taken from the other parties by share |
| Index unchanged, or no responsible or no other party in the cell | No flow |
| Cabinet or toleration changes | The next settlement reads the new responsibility (1 / 0.5 / 0); no retroactive flow |
| Overdue obligation in the same month | 17.4 outflow applied after the 5.6 flow, with its own cap and the share-based split |
| Save/load | No repeated flow; `living_conditions_last` restored |

Technical 5.6. Legacy German vote drifts are disabled in the same bounded
change (technical 20.2).

## M08 approved coup transitions — reference 0.20

| Transition | Effect / guard |
|---|---|
| Pressure reaches 55 | `dormant → political_crisis`, visible warning; no attempt without all 16.2 gates |
| Stand-down agreement starts executing, or pressure falls below 40 | Preparations called off → `dormant`, next attempt no earlier than t+3 |
| All 16.2 gates met | `attempt_declared` in the same check; F3 → F4 → F5; allegiance rolls after F5 |
| Rail strike in the round before a scheduled arrival | Opposing rail-dependent group delayed 1 (≥40/≥50) or 2 (≥65/≥70) phases, within `rail_delay_cap`; exhausted fund releases it |
| Round comparison | Win after two consecutive rounds above 1.20 or immediately at 2:1, counting opponent's next-round arrivals; at most four rounds |
| Stalemate with an offer scoring ≥60 for both sides | Automatic constitutional compromise, or F9 when PPS is significant; accepted F9 settles, rejected F9 closes settlement for the attempt |
| Four rounds and final assessment without victory or settlement | `prolonged_conflict`: approved chapter ending with hand-off report |
| Resolution | Counterfactual replay without PPS; concessions only for a decisive contribution with recorded PPS conditions; F10+F11 effects once |

Technical 16.8. Earlier rows below (0.13 phase-2 floor, open M08 force-profile
notes) describe superseded or research states. Historical forces, routes and
mediation remain `TBD — historical research required`.

## M07 approved transitions — reference 0.19

| Transition | Effect / stopping condition |
|---|---|
| Orders authorized → three contract settlements → expiry | 1 B/month, actual deliveries give +0.30 pp × coverage through production; expiry removes ongoing contribution, no retroactive refund or duplicate package |
| Police prepared → fully implemented | +10 command/lawful compliance once; poor funding delays, cabinet change does not reset chapter limit |
| Case review → decision | Proven unlawful restriction can end; absent grounds gives no relief; no minister-selected verdict |
| Broad justice choice → democratic_guarantees | Same project, votes, costs and one outcome |
| Authorized nomination → execution → transition ends | Named group +0.05 legal loyalty once, temporary −0.05 readiness; no +8 without a real pressure event |
| Consultation → decision rights | One representation record; −2 grievance then only remaining −2; later covered decision needs worker consent only with decision_rights |
| Cabinet autonomy commitment → law and implementation | Delegate explicit local competencies; −3 grievance once for covered people; refused law/authority means no transfer; schools separately funded |
| Council/federal programme choice → campaign/negotiation/report | Existing programme effects and continuation goal, no automatic regime change or pending unfinishable project |

Technical 17.12.1–7. Implementation options keep existing ministry/agenda and
advisor entry, one-time effect IDs and shared financing. M07 documentation is
closed; operational forces/history, balance and full gameplay tests remain.

## Office-election tie transition — reference 0.18

A valid presidential/speaker final with quorum and equal votes for its two
finalists resolves by one saved 50/50 draw. Continue ordinary office appointment
and effects once; do not enter `no_election` merely because of this tie.
The visible result preserves tied totals and records selection by lot. Other
failures, earlier ranking ties and legislative votes retain their own rules.

## Current D transitions — reference 0.17, M05

| Trigger | Transition and effect |
|---|---|
| D1 accepted outside government | `available → pending`; 1 T; one prepared bill, named finance/executor |
| D2 commits variant | Immediate Sejm vote; fail → `rejected`, pass → `in_procedure`; withdrawal → `withdrawn`; 0 T |
| Senate notice at +30 days | No objections → legal finalization; amendments → recorded return at +60 |
| Returned text at +60 | Automatic Sejm acceptance of amendments or 11/20 rejection; otherwise bill fails; no new PPS menu |
| Successful legal finalization | Same-day promulgation/entry (P), `enacted`; first due settlement applies cost and actual coverage |
| Full delivery of accepted benefit | PPS authorship share 0.40 credited once; no duplicate reward through Labour card or cabinet entry |
| Government entry | Before D2: suspend pending card; after D2: procedure continues |
| Dissolution / chapter boundary | Pending procedure expires at dissolution (P); end report preserves reached state without future execution |

General project/advisor actions cannot reset the one-initiative limit. Cost,
partial/no delivery and execution authority stay governed by the shared
programme. Earlier rows below describe previous revisions; technical 17.15
is the current D contract. No source/runtime change.

## Final M02 transitions — reference 0.16, 22 September 2026

| Trigger | Effect | Guard |
|---|---|---|
| Actual Chjeno-Piast return | +20 once in chapter | Earlier Chjeno-Piast in history; direct predecessor has stabilization/broad profile; unresolved army case at appointment; no date gate |
| Initial formation, failed proposal, different predecessor or settled army case | No return impulse | No deferred award when the month or army case changes |
| Welfare compromise | Retain agreed protection | Each required consent scores ≥60 by the common rule, funding feasible, hard conditions met; no extra ZLN25/PSChD45 minima |

+2/month, pressure threshold 65 and the separate attempt gates remain.
[Final verification](analysis/m02-robustness/REPORT.md); technical 17.16.11.
M02 is ready for implementation. Military-case dating remains provisional;
older entries below describe earlier transition contracts and results.

## M02 paired transition checks — 22 September 2026

[144 main runs and matched controls](analysis/m02-robustness/REPORT.md) verify
that 218 right/Piast votes cannot force the May 1923 replacement, while 232
remaining votes after ten departures can retain that cabinet in the harder
chamber. Both Grabski funding refusals can produce an August 1925 resignation;
a scored successor changes the date of its sixth-month review. Withdrawal
alone does not appoint Witos; the favorable H retains Skrzynski without PPS.

This exposes the date gate on the +20 impulse: a March 1926 return does not
qualify under current 0.15, leading to a later attempt. No threshold top-up or
rule edit was applied. Full card draws, historical force profiles and election
results remain outside the checked transitions. Technical 17.16.10.

## M02 pressure timing — reference 0.15, 22 September 2026

| Trigger | Transition | Guard |
|---|---|---|
| Recorded public military intervention during actual cabinet formation/reconstruction | Existing personal-conflict channel +8 once | Open army case, public demand, officer backing, no operating settlement of that case; no date-only trigger |
| Fulfilled military agreement | One existing relief; resolve covered case | Actual consent, executive authority and delivery; no reward for renewal |
| Agreement expires without a new breach | Remove expired stand-down protection | No automatic +8 or reopening of resolved case |
| Actual breach | +8 once; reopen breached issue | Concrete violated clause, no fictional prior agreement |
| Completed event batch or monthly settlement | Evaluate all 16.2 gates in the current month | Apply effects once; do not delay to next month or queue duplicate F |

Keep +2/month and threshold 65. [Twenty pressure variants and three projections](analysis/m02-pressure-calibration/REPORT.md)
show May, later attempts and prevention under controlled inputs. Full evolving
campaigns and the historical lifecycle of army cases remain open M02 work.

## M02 political chain — reference 0.14, 21 September 2026

Canonical cause/actors/PPS/survival matrix: technical 17.16.8.
[Verified traces](analysis/m02-political-chain/REPORT.md) include:

| Trigger | Transition | What prevents it |
|---|---|---|
| Credit crisis, no delivered response | Prepare if needed → first funding offer → one revised offer at next review | Existing completed response or resolved cause; no duplicate project |
| Both essential offers fail | Grabski resigns → caretaker → scored successor batch | Accepted executable offer keeps him; tax cannot repair a missing executor |
| No accepted viable successor | Caretaker pays lawful obligations | No free monthly retry; require material candidate/programme/support change |
| Sixth-month broad review during credit crisis | Actual cut proposal → PPS support/bargain/persuasion/withdrawal | No automatic benefit cut or forced review after cause disappears |
| PPS leaves | Independently accepted retention OR lawful dismissal/resignation and successor | Departure alone supplies neither a vacancy nor missing MPs |
| Witos appointed | Inherited benefits continue → separately enacted cut | Appointment is not a financial law; no second cabinet initiative that month |
| Political pressure accumulates | Existing force/window/stand-down/cooldown gates → F | No coup from a date or cabinet label alone |

An early Chjeno-Piast appointment does not receive a delayed May +20 impulse.
Detailed timing and the complete evolving campaign remain open M02 work.

M02 step 1 (21 IX): [calculated offers](analysis/m02-negotiations/REPORT.md)
qualify the archived fixed-consent runs. Grabski agreement → separate approval
of its financing; broad offer → unique portfolios and every required score;
benefit review → new acceptance without reusing the formation adviser bonus;
Witos offer → partner consent and current MP declarations. A refusal stops
dependent transitions; do not retain later outcomes of a cabinet that failed
to form. Alternative-offer scheduling remains the next step, not a date trigger.

## M02 correction — reference 0.13, 21 September 2026

Current target overrides corresponding older rows. Documentation/diagnostics only.

| Transition | Required acceptance evidence |
|---|---|
| Crisis coalition | Credit crisis can open the offer; weak ZLN relations no longer separately block entry, but programme score, red lines, votes and consent remain |
| Broad review | First six-month review + active credit crisis + existing full benefit → right proposes 2→1 B once; no direct cut on scene arrival |
| Compromise | One accepted, funded full-benefit continuation; ZLN >=25 and PSChD >=45 are draft compromise gates, not membership gates |
| PPS departure | Remove own ministers and recalculate declarations; replacement requires its own accepted offer and vote/resignation |
| Grabski refusal | Existing credit package → one viable wealth-tax amendment → accept or resign; no duplicate tax or cure for an unwilling executor |
| Delivered settlement | Recipients receive -4 grievance once on actual delivery; no repeated rewards or whole-population bonus |
| Political protest | Open wage dispute allows a resignation demand; 80 is the difficulty of the demand, 60 still gates general mobilization |
| Rail and outcome | Arrival/transport precedes victory check; no military resolution before phase 2 in the synthetic profile; an earlier legal bargain can still end the crisis |

[272 revised monthly settlements and focused checks](analysis/m02-revision-13/REPORT.md).
The four runs still use explicit political consent fixtures. M02 calibration,
M08 historical force profiles and the other audit items remain open as stated.
Approval: `PL-M02-REVISION-2026-09-21`.

## Normal scenario — reference 0.12, 20 September 2026

Approved documentation target: [technical 17.16](docs/POLISH_TECHNICAL_REFERENCE.md#1716-scenariusz-normalny--normal_chapter1_v1).

| Transition | Required acceptance evidence |
|---|---|
| Month boundary | Exactly one active marka period; no sum of old/new plateau values, no second NPC review on reload |
| Successful stabilization | Ends marka pressure and ordinary Treasury emission from its first effect date; does not erase rural or 1925 credit/output shocks |
| Passive PPS | Cabinet can finance and execute policies without PPS ministries; no fabricated votes or party funds |
| External support | Accepted obligations and named state executor; withdrawing PPS support does not necessarily dismiss the government |
| Cabinet membership | Autonomous actors cannot perform an additional decision for a PPS-controlled ministry; shared finance still needs consent |
| Wage dispute | Three completed months below 80 → addressed demand; unresolved/rejected demand +8 once, actual railway militarization +10 to railway workers once |
| Settlement | Can stop escalation before combat; rejected settlement uses existing E6, not a new menu |
| Cabinet fall | Actual vote/resignation/support failure; no date-only succession and no strike-to-premier shortcut |
| Coup window | False before spring 1926; date floor afterwards is insufficient without operational forces and all 16.2 gates |
| No-coup branch | Recovery applies without Piłsudski victory; financing/agreements persist and legal elections end chapter |
| N-A/N-B/N-C | Same opening/pressures/seeds; record fiscal delivery, political causation, action costs and endpoint, not only final support |

Documentation connections have been reviewed, not the full simulated campaign.
M02 remains partially open; M06 office impasse, M08 force profiles and M09–M13
cross-system issues are not implicitly solved. No source/generated changes.

## Economic successor — reference 0.11, 14 September 2026

Current target, superseding earlier Polish cash-flow/staff-allocation plans:

| Transition / boundary | Acceptance evidence |
|---|---|
| Economic replacement | New economy_simple_v1 owns seven readings; German monthly feedback cannot run alongside it |
| Budget refresh | Base 2, construction charge 2 for 3 M yields 0/0/0, then upkeep 1 yields +1, with fixed other inputs |
| Finance lifetime | Loan +3/6 M then −1/12 M; no duplicate grant, overlap or cancellation of service when investment ends |
| Execution | Budget ≥−2: full; below −2 down to −5: half; below −5: stopped; nominal obligation remains until legally changed |
| Player vs state | PPS access requires its political gate; existing legal Labour benefits execute without PPS and during lawful caretaker duties |
| Large project | One preparation, one implementation; law/funding decisions within that step; guaranteed agenda, then automatic progress |
| D | Same benefit ID as Labour policy; first possible payment after legal enactment; no extra project stages |
| Advisor/TUR | One allowed advisor step; TUR prepares once and saves one execution month, minimum one; no free finances |
| Business | Warning before active response; two calm months end active response; no sector multiplier |
| Save/report | Preserve projects, financing phases, unmet promises and economic state; old B amounts need explicit migration or new campaign |

The concrete coefficients are proposed balance, not implemented behavior.
Scenario 0.12 now specifies the Normal manifest; full campaign verification
and the remaining D procedural calendar remain audit items.

## D–G revision — reference 0.10, 11 September 2026

| Transition | Acceptance evidence for future implementation |
|---|---|
| D1 → D2 → result | One unemployment bill after 1922, outside government; full/real compromise or withdrawal. Current 0.17: D2 reports Sejm, then automatic dated Senate/finalization; no third card or repeated initiative |
| D execution | Enactment creates one funded-as-available Labour program; no magic budget, duplicate benefit or extra project-stage cards. Government entry suspends pending D2, not enacted law |
| Constitutional stabilization | Remains in the constitutional card, not D; existing legal vote requirements apply |
| E3 | Two choices, actual policy change or one faction-portion departure; default advisor list empty, any exception previewed |
| E6 | Actual settlement refusal, uphold/continue only; no repeat for the same strike/settlement or separate E7 |
| F3/F4/F5 | Informational opening, stance and commitment; neutral commitment cannot support one side through rail sabotage |
| F6+F7 | Single no-choice mobilization/transport report; no new tactical assignments during automatic rounds |
| F9 | Positive actual participation and feasible offer; at most once. None/zero participation or political endorsement alone cannot trigger it |
| F10+F11 / G8 | One final outcome/consequences report after all consequential choices, no post-ending decision |
| G1/G4/G6/G7/G9 | Start/reminder/1922 result retained; next legal election ends chapter before government formation; restore without replay |
| Removed screens | No E1/E2/E4/E5/E7/E8/E9, F1/F2/F8, G2/G3/G5 or additional D procedure/funding/executor scenes |

Documentation-only approval. Implement and test the above in bounded later
changes; preserve German behavior until the Polish successor is implemented.

## C-scene revision — reference 0.9, 11 September 2026

| Future change | Acceptance evidence |
|---|---|
| C1/C2 | One cabinet scene/commit/result, no second participation scene, counteroffer or free round loop |
| C3 | Five contextual alliance choices; fixed profile; refusal preserves current list; no terms negotiation |
| C4 | No procedural choice scene or Senate submenu; actual legal vote outcome still required |
| C5–C7 | Speaker choices, two presidential choices and support/refuse dismissal preserved; constructive successor gate retained |
| C8/C9 | No election-initiative/vacancy screens; lawful existing dates and automatic succession remain correct |
| Manifest | 10 parliamentary families, government/advisor counts unchanged |

Technical 17.14 supersedes earlier scene requirements. Source:
`PL-C-SCENES-REVIEW-2026-09-11`. No runtime transition completed.


## Event revision — reference 0.8, 10 September 2026

Documentation target only; no runtime transition is marked complete.

| Future change | Acceptance evidence |
|---|---|
| Simplified B1/B2/B4/B5 | Correct three choices; no reform unlock from B2; no unaccepted or duplicate Mass reward |
| B8+B10 and B11+B12 | Three choices in each merged phase, one strike, one government response per scope, one settlement; B9 still separate |
| B13 | Present in ordinary party pool with normal action time/cooldown; absent from event-only list |
| B14/B16 | Organization/contact/acceptance for toleration; authority/law/funds for the selected economic instrument |
| B7/B18/B19 | Reuse cabinet formation and government-support menus without duplicated time or effects |
| Removed B3/B6/B15/B17/B20/B21 | No retired choice screen/reward; existing rights, restrictions, economic reactions, succession and actual coup retain their normal rules |
| Catalog counts | 11 parliamentary families / 16 government families; unchanged 13 advisor profiles / 22 actions and nine ministries |

Source: `PL-EVENTS-B-REVIEW-2026-09-10`. Technical 17.13 is the current mapping;
older transition targets below are superseded where these menus conflict.


## Advisor revision — reference 0.7, 10 September 2026

Approved concrete advisor subjects are synthesized into 13 profiles and 22
actions (technical 10.4). No runtime transition is completed by this revision.

| Bounded future change | Required acceptance evidence |
|---|---|
| Roster political effect | First +5 strength/−5 dissent, dismissal +5; one normalization; no repeated appointment reward or startup reapplication |
| Shared timer / action redirects | One action blocks all advisors for 6 M; one policy step bypasses named card timer, retains funds/legal gates and normal post-use cooldown |
| Direct political effects | Pużak reduces all dissents; faction actions change actual influence; relation actions do not create automatic coalitions |
| Distinct campaigns | Correct worker/unemployed/petty-bourgeois/city audiences, conserved total vote shares, no additional municipal population |
| Temporary effects | Exact expiry, nonstacking same-kind bonuses, strongest KPP-flow protection; persistent gains clamped |
| Institutional preparation | pro_democracy uses existing field; legally stronger presidency is not automatically authoritarian |
| Government programs | Rights/welfare vs socialist ownership/tax/worker representation vs Labour works have distinct access; no instant complete reform |
| Piłsudski and later actors | Four distinct roles, actual toleration gate; no premature Sanacja/SL or post-endpoint action |
| Communist action | Negotiation never counts as a successful trial; real strike/demonstration/protection counts once, no double cooperation dissent |

Historical roster dates and departures remain the established project inputs;
Próchnik/Drobner do not move into 1922. Pending historical/cost profiles are
explicitly blocking for their specific execution, not free default powers.
Source: `PL-ADVISORS-REVIEW-2026-09-10`.

## Government-card revision — reference 0.6, 10 September 2026

Approved documentation target: 16 basic families and 2 crisis events,
**nine portfolios**, with public works moved to Labour. No transition is
marked implemented by this edit. Technical 17.11–17.12 contains all choices.

| Bounded change | Required transition | Acceptance evidence |
|---|---|---|
| Ministry consolidation | Nine-key new manifest → unique allocation and capability checks | No separate Public Works ministry, second Labour holder or silent loss of old agreements; old saves require explicit migration |
| Government choices | Eligible family → chosen variant/target → existing project or agreement → execution | Shared time, correct law/funding/executor, no repeat reward or compulsory exclusive economic route |
| Labour public works | Labour + financing → employment/infrastructure/housing | Retained program with different timing/beneficiaries; no old Works portfolio dependency or police/union control |
| Fiscal and industrial instruments | Policy choice → one financed instrument and real obligation | No duplicate loan, universal rescue or automatic inflation reset |
| Schools and agriculture | Specific project scope → bounded completed result | New cooperative processing/sales; separate school access and language; no double beneficiaries or party funds from state spending |
| Institutional policy | Actual reform/case/appointment → authorized execution | Specific rights and units; no invented evidence, dictated verdict or instant loyal army |
| State strike response | Party preparation → authorized government choice → actual force execution → parliamentary response | One state response instead of duplicate NPC action; shared strikes, losses and costs |
| Business refusal | Actual investment/funding/contract refusal → one response → agreement or funded replacement | Mere tax increase does not trigger event; no free replacement capital or repeat reward |

Previously retained Piłsudski and heritage mechanics remain within this
manifest. MSZ has no diplomacy cards. Incomplete profiles and new numerical
differences require calibration before runtime implementation. Earlier rows
describing ten implemented portfolios remain historical inspection snapshots.
Source/design: `PL-GOVERNMENT-CARDS-REVIEW-2026-09-10`.

## Parliamentary-card revision — reference 0.5, 10 September 2026

These are approved future behavior and acceptance requirements, not completed
runtime transitions. They supersede earlier card splits; technical 17.10 is
the canonical 12-family manifest.

| Bounded system | Required transition | Acceptance evidence |
|---|---|---|
| Combined formation | Context → available configuration/candidate → PPS mode and terms → portfolios → acceptance/appointment | One transaction; no extra priority menu, Grabski card or time charge |
| Coalition gates | Current votes, political limits and crisis → greyed-out reasons / negotiable option | Normal post-1922 opening blocks broad crisis cabinets; impossible left majorities stay blocked; stronger real crisis improves willingness without overriding limits |
| Minority support | Optional request → conditional offer → accepted external commitments | Preview does not grant votes; refusal recomputes feasibility; no extra population or portfolios |
| Budget access | Active supported cabinet + fiscal package → five-option negotiation | Opposition and one-off supporters cannot use it; normal budget votes and own bills remain |
| Government relations | Withdraw/bargain/persuade/maintain → agreement or actual dismissal procedure | Refusal does not automatically end support; departure does not automatically topple government or call elections |
| Early-election agenda | Actual fall → open successor crisis → legal dissolution or active successor | Only fall opens card; caretaker leaves it open; new active cabinet closes unused card, not already lawful elections |
| Executive concessions | Proper government authority → Piłsudski offer → legal execution | No unrestricted parliamentary concession card; required laws and cabinet formation still processed |
| Żyrardów | Evidence → publicise/accountability or restrain → one result | Exactly two choices, conditional promise/partner effects; no leak minigame |
| Parliamentary strike response | Active strike dispute → demands/settlement/order → existing actor response | Exactly three choices; reads prior strike/communist/Milicja decisions; no duplicate expenses or betrayal penalty |

Retained legislation, constitutional reform, military scrutiny, electoral
agreements and office choices must remain reachable through their manifest
families. Source/design record: `PL-PARLIAMENT-CARDS-REVIEW-2026-09-10`.

## Design update — updated 10 September 2026

The new [Polish descriptive guide](docs/POLISH_DESCRIPTIVE_GUIDE.md) is the
first-chapter masterplan. It records the user's approved direction and labels
remaining synthesis, historical research and calibration separately. This
entry updates the design boundary only: the implementation inspection dated
below remains a snapshot, not a fresh code audit.

The target is now January 1922 through coup resolution, or the next legal
parliamentary election after 1922 when no coup occurs, with domestic gameplay
and a state report suitable for continuation. Planned work includes a
parliamentary deck/project agenda, partner-specific cabinet agreements, all
nine portfolios with public works under Labour, dynamic 1922 presidential results and speaker succession,
a Polish economic model, staged militia development into an optionally early
AS, separate coup pressure/capacity and outcomes resolved after commitments.

The guide proposes a minimal persistent Senate and a recalibrated cross-class
electorate. The first legal parliamentary election after 1922 is now approved
as the endpoint even when held early. Exact default scheduling, assassination
alternatives and final numerical balance remain open. The new
[technical reference](docs/POLISH_TECHNICAL_REFERENCE.md) supplies concrete
draft values and contracts for testing, without implementing them. The user
clarified that military organization concerns Milicja PPS, not state police.
An early AS is approved alternate history; delaying its name until 1934 is not
the chosen direction.

The next design revision narrows minorities to Jewish and other-minority
categories beside the majority, retains Normal only, and shows presidential
elections as one nomination decision followed by the final tally. Program and
press proposals from Notion remain within the domestic chapter. The economic
complexity comparison recommends simplifying the first draft, but the choice
of replacement is pending; no transition row is marked implemented by these
documentation changes.

**Party-card review, reference 0.4:** The user's approved strategic card
catalog supersedes the generic program menu and the previous militia
command/trial-card proposals. This adds future implementation dependencies;
no transition is marked implemented.

| Approved change | Bounded transition | Required evidence |
|---|---|---|
| Strategic direction, opponent and electoral base | Party choice → persistent strategy → actual campaign/organization action | Context-specific effects and vote conservation; no current-cabinet opponent |
| Separate Piłsudski influence and parliamentary criticism | Persistent line + independent event record | Response does not silently replace strategy or command troops |
| Max three economic priorities / two investments | Draft selection → atomic commit → distinct downstream processes | One main action, full combined costs, shared cooldowns, no fourth/third item |
| Three forms of power and two minority cards | Declaration → negotiated project, with existing legal authority | Exactly three power options; four autonomy / three Jewish-cooperation choices; two population aggregates |
| Milicja recruitment and militarization, then AS | Strength and military preparation → optional reorganization | No command-upgrade action or hidden command gate; no duplicated people |
| Dues and faction expulsions | New income basis / single departure manifest | Lower dissent paid for in support and membership; elected MPs retain seats |
| Kraków strategy and communist cooperation | Specific strike → strategy → cooperation mode → outcome | Full/limited/none separately from escalation; one result per strike |
| USSR position | Domestic debate → party response | Relations/dissent, no invented external funding or diplomacy |

Standalone party religion and generic strike-strategy cards are excluded.
Education, historical event choices and concrete project agendas remain.
Numerical parameters and detailed USSR responses are proposals, not new
historical claims or approved runtime changes. Design source:
`PL-PARTY-CARDS-REVIEW-2026-09-10`.

**Content expansion, reference 0.3 (retained):** Approved subjects now have draft choices
and consequences in both Polish guides. The following dependencies define
bounded future work; none are marked implemented by this edit.

| Content group | Required transition | Completion evidence for a later implementation |
|---|---|---|
| Named lists, coalitions, premiers and speaker | Existing election/ballot state → accepted participant/program offer | Correct membership, actual votes, no automatic extra MPs or offices |
| Constitutional variants and Piłsudski concessions | Accepted offer → proper legal authorization → execution | Separate current law, coup intent and affected force allegiance |
| Grabski, taxes and investment funding | Toleration terms → financed policy → scheduled review | Finite revenue/loan effects and actual beneficiaries of cuts |
| Land, modernization, consolidation and education | Chosen variant → authorized project → completed/operating scope | Different political costs, limited tranches, no double payment/effect |
| Heritage under Education | Wawel/Warsaw and scope → funded finite restoration | Real cost, bounded completion reward, no industry/coup multiplier |
| TUR and communist trials | Preparation → funded course or accepted joint action → completion | No instant training or cooperation success at menu entry |
| Kraków, assassination response, cult and Żyrardów | Evidence/trigger → PPS choice → independent actor response → follow-up | Persistent event state, one recorded result, crisis outcome after choices |

The user-approved catalog reconciles earlier repository plans with the current
chapter boundary and simplified minorities. Numerical reactions and alternative
constitutional arrangements remain test proposals. Source evidence and limits:
`PL-CONTENT-1922-1926-2026-09` in `HISTORICAL_SOURCES.md`.

T01–T20 and their existing evidence below are not marked implemented by this
change. In particular, earlier notes saying that no endpoint has been approved
are historical to the inspection; no endpoint has yet been implemented.

Last inspected: **3 September 2026**

Source baseline: **`6568804` — changed stuff 2**, plus the pre-existing untracked
opening/election helpers and tests, this matrix, and the **uncommitted approved
December 1922 presidential slice** inspected below.

> This matrix records implemented slices and proposed next steps; it does not
> authorize further changes. The approved opening, November election and narrow
> post-election safeguards are implemented. A complete first chapter, wider German-content
> exclusions still require bounded implementation approval. The chapter
> endpoint is now approved as described above, but no cutoff exists in code.

## 1. What this document is for

The **transition matrix** is a checklist of what is implemented, what remains
inherited, and what needs to happen next. The **content boundary** is a proposed
rule for keeping unfinished German material out of a completed Polish chapter.

Use this file to answer:

- What has actually been converted?
- What is only a temporary substitute?
- What depends on another unfinished system?
- Which decisions are still needed?
- How will we know that a playable chapter is complete?

This is an overview, not a replacement for the existing living documents:

- [PLAN.md](PLAN.md): approved decisions, scope, milestones, and open questions.
- [MECHANICS_MAP.md](MECHANICS_MAP.md): mechanics and their source dependencies.
- [STATE_VARIABLES.md](STATE_VARIABLES.md): state names, meaning, and contracts.
- [HISTORICAL_SOURCES.md](HISTORICAL_SOURCES.md): evidence and research gaps.
- [Executive game overview](docs/EXECUTIVE_GAME_OVERVIEW.md): player-facing explanation.

An implemented design value is not automatically a historical fact. Population
figures, party support, adviser schedules, faction assignments, and organization
strengths must retain their existing distinction between approved gameplay
design and independently sourced history. Missing historical evidence remains
**TBD — historical research required**.

## 2. How to read the status labels

| Current status | Meaning |
| --- | --- |
| Polish slice | A bounded Polish replacement exists. This does not mean all related systems or historical research are complete. |
| Mixed | Polish behavior and inherited German behavior still share this system. |
| Legacy | The inherited mechanic or content remains; a full Polish replacement is not implemented. |
| Shared infrastructure | Reusable technical behavior, rather than a historical Polish or German institution. |

The **Next step / dependency** column is a recommendation unless it explicitly
refers to an already approved design. It does not approve new game rules.
Evidence codes refer to the repository paths in section 7.

## 3. Transition matrix

### A. Player party and society

| ID / system | Current status | What exists now | What remains unfinished | Next step / dependency |
| --- | --- | --- | --- | --- |
| T01 — Population | Polish slice | Seven approved groups; five main classes total 100%; unemployment and minority identity overlap them; 3% opening unemployment; demographic trend through December 1939. | Crisis-driven unemployment and support effects are inherited. A trend ending in 1939 does not create a playable campaign to that date. Historical validation remains open. | Retain the approved model. Review background effects with T12, not by changing class names again. Evidence: E1, E2. |
| T02 — Parties, support, campaigning | Polish slice | Nine semantic party IDs, support rows, campaigning, polls and a menu-only simulator. First-election ChZJN and anonymous Other lists are a separate allocation layer, not extra parties. | Legacy support effects still use selected mappings. Later party formations, mergers and alliances remain incomplete. | Define party lifecycles only as needed; preserve the votes/seats distinction. Evidence: E2, E3, E18. |
| T03 — PPS factions and splits | Polish slice | Centrum PPS, Lewica PPS, Piłsudczycy; opening strengths 50/15/35; dissents 0/20/5; Polish split/crisis scenes and named adviser departures. | Inherited cards can still affect factions through compatibility state. A split does not yet implement the full later electoral life of its successor organization. | Adapt card effects with T07/T08; design successor parties with T02/T15. Do not recreate the old Labor faction under a Polish name. Evidence: E3, E4. |
| T04 — Advisers | Polish slice | Fourteen Polish advisers; three active slots; Daszyński, Pużak, and Perl at the start; shared cooldown; date-based availability and named split departures. | Some dependent actions remain explicitly planned; historical validation and portraits remain open. Dates after the first prototype endpoint would remain future content. | Unlock dependent actions only when their organization, government, or political-camp system exists. Preserve the rule that a split cannot remove an adviser before their pool-entry date. Evidence: E5. |
| T05 — Milicja PPS / Akcja Socjalistyczna | Mixed | One organization, initially 200 active members and 0.10 militancy; legal and unrepressed; one-time AS reorganization; union cooperation without automatic manpower merger. | Opponent numbers, police/army behavior, and major confrontation outcomes still use inherited systems. Polish repression behavior is not complete. | Retain the approved militia slice; replace opponents and institutional response together with T13. AS must not become an automatic substitute for the Iron Front. Evidence: E6, E9. |
| T06 — Affiliated trade unions | Mixed | An inherited union measure is separated from the three PPS factions; some cooperation and adviser effects exist. | The approved ZSZ direction is not a complete strength/discontent/leadership system. A full strike, negotiation, and political-independence model remains unfinished. | Define the smallest ZSZ loop, including policy demands and dissent, before changing all labor cards. Connect to T03, T05, and T12. Evidence: E3, E4, E7. |
| T07 — Socialist social organizations | Mixed | The Party Organizations card still funds welfare, culture, youth, and newspapers; its militia/youth branches include Polish effects. | Much of the card still describes the SPD social world. TUR, OM TUR, Czerwone Harcerstwo TUR, RTPD, sport, cooperatives, and housing are approved directions, not a fully implemented network. | Select a small opening-era set after research; define costs, benefits, faction effects, and timers. Do not merely relabel every inherited branch. Evidence: E7. |
| T08 — Press and propaganda | Legacy | The Media card still describes SPD newspapers and offers newspaper and radio actions. | A Robotnik-centered press system and later censorship are planned. **The approved no-independent-PPS-radio direction is not yet enforced in this inherited card.** | Implement the press replacement, including its incoming links from organizations/advisers. Remove radio from the active Polish route as part of that approved replacement, not through this document. Evidence: E7. |

### B. Government, economy, and campaign

| ID / system | Current status | What exists now | What remains unfinished | Next step / dependency |
| --- | --- | --- | --- | --- |
| T09 — Elections and parliamentary results | Polish slice | November 1922 mandatory Sejm election; frozen votes, exact 444 seats, calibrated bands, Other at 2% plus remainder, first ChZJN with proportional internal attribution, consistent grouped chart/history. Majority is 223. December freezes these MPs and derives 111 Senate proxies only for the presidential Assembly. | May 1928 and subsequent scheduling/exclusions remain temporary legacy continuation. No general Senate election or later presidential elections. Geography is excluded by decision; calibration and internal ChZJN attribution are resolved design choices. | Research later Polish parliamentary/presidential chronology and alliances, not another rewrite of the completed first allocators. Evidence: E1, E2, E8, E17–E19. |
| T10 — Government, presidency and coalitions | Mixed | Opening toleration remains separate. Six minimal post-election outcomes use exact seats and existing relations. A semantic March-Constitution object, fixed December final ballots, Piłsudski–Narutowicz transfer, assassination response and Wojciechowski presidency are implemented without changing the cabinet. | No researched successor cabinet, permanent Senate, portfolio allocator, new ministry policy, later presidents or variable presidential outcomes. The brief Rataj acting presidency is intentionally omitted from playable state. | Research successor government and later constitutional transitions as separate bounded slices. Evidence: E8, E9, E17–E19. |
| T11 — Calendar and event routing | Mixed | January start, action-driven months and adviser dates. November Sejm routing is exclusive. The next ordinary action advances to December, whose mandatory presidential sequence runs before other events and without another action/month; deferred events resume afterwards. | Next parliamentary election May 1928, later scheduling and unrelated German events/monthly effects remain explicitly temporary. No campaign cutoff. | Research later chronology and separately approve any chapter boundary. Evidence: E1, E5, E10, E18, E19. |
| T12 — Economy, budget, and policy | Legacy | Indicators, budget feedback, growth, unemployment and crisis effects retained. Generic welfare is explicitly marked temporary; unallocated ministries continue to restrict executive policies. | Most of the economy and German-year support drift are not a researched Polish model. | Define the next bounded economy/policy slice; do not change it through election weights. Evidence: E1, E11, E18. |
| T13 — Police, army, opponents, and political violence | Mixed | Approved executive/Prussian police guards persist after elections; militia-only choices and force statistics remain. | Force numbers, loyalty, `spd_prussia` compatibility, coups and civil wars are still inherited. Narrow safeguards are not a full Polish police model. | Approve institutional response and forces together. Depends on T05/T10. Evidence: E6, E9, E10, E17, E18. |
| T14 — Foreign relations | Legacy | Foreign policy, reparations and international events retained, except the approved German war-guilt government route is guarded. | Polish objectives and constraints remain unimplemented as a campaign system. | Research only the next approved foreign-policy slice. Evidence: E12, E18. |
| T15 — Historical story and later party evolution | Legacy | German dated events remain alongside new PPS faction events. | A continuous Polish chronology, later political camps, successor parties, and researched alternate-history branches remain unfinished. | Build consecutive chapters after their required systems exist. Specify causes and consequences, not just replacement text. Depends on T02 and T09–T14. Evidence: E4, E10. |
| T16 — Endings and achievements | Legacy | Inherited terminal routes and achievement checks remain; some read adapted PPS/militia state. | Polish success/failure conditions and a neutral prototype endpoint are not implemented. German endings do not establish the Polish campaign's final date. | Define a non-defeat prototype endpoint first; design final campaign outcomes after the relevant Polish systems are approved. Depends on T11/T15. Evidence: E10, E13. |

### C. Technical foundations and presentation

| ID / system | Current status | What exists now | What remains unfinished | Next step / dependency |
| --- | --- | --- | --- | --- |
| T17 — Turn loop and fixed Normal baseline | Shared infrastructure | Existing card/month/adviser loop retained. November results/formation spend no extra month. Free Library; government deck hidden if no eligible cards remain. | Most party cards remain mixed; no new Polish executive policy loop. | Preserve loop and fixed Normal values. Evidence: E1, E14, E17, E18. |
| T18 — Legacy compatibility | Mixed | Support/faction/militia adapters retained; `_r` and flat election history are derived from canonical integer results. Old result writers and the menu simulator cannot overwrite a live parliament. Polish toleration and narrow government guards remain. `polish_presidency` is authoritative and never writes German `president`/`presidential_powers`; only the replaced 1932 election and 1934 Hindenburg succession routes are guarded. | Other German government/relationship/force/head-of-state readers and writers remain; no global isolation claimed. | Retire adapters only with their dependent replacement; new Polish events must read semantic presidency state. Evidence: E1, E3, E6, E18, E19. |
| T19 — Interface, Library, and media | Mixed | Exact 444 dots; ChZJN grouped in result/sidebar/chart; history separates votes, MPs, seat shares; Status/Library show the authoritative president, constitutional contract, 555-member Assembly and both fixed final ballots/supporters. | German cards/backgrounds/media remain; unchanged font-setting initialization error and missing music request reproduced. | Separate runtime/media follow-up; preserve credits/assets. Evidence: E15, E17–E19. |
| T20 — Build, saves, and verification | Shared infrastructure | Canonical build and 83 tests pass. D3/images are present. Real-browser January→November→December presidential play, 444 chart dots, history, save/reload, disabled choices, 555-member Assembly and Wojciechowski office state pass. | Known font/audio/favicon warnings remain; no full campaign certification or old-save migration. | Preserve complete-path regressions in later slices. Evidence: E16–E19. |

## 4. Implemented-content boundary

### What exists today

- New games start in **January 1922**.
- Approved opening government, 444-MP approximation, ten read-only portfolios
  and narrowly guarded executive/police-command actions are implemented.
- **November 1922's Sejm election is implemented**, with 444 MPs and a 223-MP
  majority. Results and government selection resolve in the same month.
- **December 1922 presidential succession is implemented.** A proportional
  111-seat Senate snapshot combines with the 444 Sejm MPs only for the National
  Assembly. Fixed final ballots produce Narutowicz and then Wojciechowski; the
  brief Rataj acting presidency is an explicit gameplay omission.
- **May 1928 is the temporary next parliamentary date**; later legacy scheduling
  uses the same exact-result writer without recreating ChZJN. Later presidential
  chronology and a general Senate remain unimplemented.
- Cabinet/result replacement clears stale opening metadata, not later event
  effects. Unreplaced January cabinet data is warned about from March onwards.
- The demographic trend reaches **December 1939**, but the campaign has not
  been extended to make that a coherent playable ending.
- Some German branches are already gated out: for example, the three original
  faction-break events are disabled for the Polish faction system, and the
  selectable adviser roster is Polish.
- There is **no complete campaign-wide Polish content boundary**. The opening
  institutional slice is implemented, while its wider simulation remains mixed.

**Last fully coherent Polish month: not yet established or certified.**
This does not mean the game cannot run. It means no start-to-end interval has
been verified as an internally consistent Polish chapter.

### Proposed behavior — not implemented

For the first complete chapter, explicitly classify every reachable card,
event, monthly effect, and terminal route into one of these categories:

| Category | Proposed treatment |
| --- | --- |
| Approved Polish content | Active when its date and state conditions are met. |
| Explicitly accepted temporary mechanic | Active only for a documented purpose, with its inherited assumptions recorded. |
| Unreplaced German-specific content | Not reachable from the completed Polish chapter; keep the source available for reference. |
| Future Polish content | Unavailable until the campaign reaches a chapter that implements its dependencies. |

The boundary would apply to more than text or an event tag. It must cover:

1. Opening officeholders, parliament, factions, organizations, and economy.
2. Deck eligibility, pinned actions, and cards already held in the hand.
3. Direct scene links, return routes, and calls from otherwise permitted cards.
4. Monthly support drift, economic changes, timers, and compatibility transfers.
5. Scheduled events, threshold events, event ordering, and follow-up scenes.
6. Elections, cabinet changes, coups, defeats, and achievements.
7. Status displays, Library entries, charts, and save/resume behavior.

Simply hiding `#event` entries would not be sufficient: an allowed card could
still call a German scene, or monthly processing could still apply its effects.
Conversely, blocking every legacy field would break accepted Polish behavior
that still uses an adapter. Each dependency needs an explicit disposition.

### Proposed first chapter

**January 1922 → first researched and approved Polish parliamentary election
→ initial government/coalition outcome → December presidential succession
→ end-of-prototype summary.**

This complete chapter remains a recommendation, not approved scope. Opening
institutions, November election rules, minimum government outcomes and the
December presidential succession are now implemented. The chapter endpoint and
wider content exclusions are **not** approved.
The endpoint should be defined by a completed outcome, not only a date, so it
does not interrupt an election midway through its choices.

At that endpoint, a future build would say something such as:

> You have reached the end of the currently implemented Polish campaign.

This would be a development limit, not an automatic historical defeat. It
should not silently continue into German content or award German ending
achievements. Whether to offer a summary, save, or restart must be decided
before implementation. Earlier approved failure outcomes would still need
their own explicit rules.

### Decisions required before enforcing the boundary

- [ ] Approve the first chapter's scope and exact endpoint condition.
- [x] Approve and implement the bounded opening officeholders, institutional
      description and simplified parliament (not all surrounding mechanics).
- [x] Approve and implement the first election date, allocation rules, and minimum coalition outcomes.
- [x] Approve and implement the first two presidential elections and the narrow
      German-presidency exclusion they replace.
- [ ] Choose the recurring party actions available during that chapter.
- [ ] Identify temporary economy/organization/institution effects allowed to remain.
- [ ] Define any legitimate failure outcomes within the chapter.
- [ ] Decide what the prototype-end screen permits and how same-version saves resume there.

Unresolved historical elements above remain **TBD — historical research
required**; opening evidence is recorded in `HISTORICAL_SOURCES.md`. This file
grants no authority for further removals while those decisions remain open.

## 5. Recommended implementation order

These are proposed milestones, not newly approved gameplay decisions. A system
only needs enough implementation to support the current chapter; later
features should not delay a smaller coherent prototype.

| Milestone | Deliverable | Completion check |
| --- | --- | --- |
| M0 — Transition inventory | Maintain this matrix; record chapter decisions in PLAN.md; identify active legacy dependencies. | No item is called fully Polish merely because its label changed. |
| M1 — Opening and election contract | Approve starting institutions, first election, minimal government lifecycle, and prototype endpoint. | All initial state and required outcomes have an explicit design and evidence status. |
| M2 — Opening chapter | Implement the minimum PPS actions, economic behavior, elections, and government outcomes needed by M1; enforce its content boundary. | A new game reaches the approved endpoint without unsupported German routes or hidden effects. |
| M3 — Deeper PPS organization | Implement ZSZ, social organizations, and the press in separate bounded tasks. | Each has useful choices, costs, consequences, and faction/support connections; approved no-radio behavior is enforced. |
| M4 — Later chapters | Extend chronology with the economy, institutions, opponents, party evolution, and foreign relations needed by each chapter. | The previous endpoint advances only after the added period passes its complete-path tests. |
| M5 — Full campaign and retirement review | Approve Polish final outcomes; review remaining compatibility state, German content, presentation, and media. | Every remaining legacy dependency is intentional; any removal is separately reviewed and authorized. |

Some organization/economy work from M3/M4 may be required in minimal form for
M2. The goal is dependency-driven order, not a requirement to finish the entire
economy or all organizations before testing the opening chapter.

For each bounded implementation: trace dependencies → research and approval →
implement → test the full affected path → update the living documents → review
the diff. Commit or push only when explicitly requested.

## 6. Acceptance criteria for a completed Polish chapter

**Presidential-slice verification (3 September 2026):** The canonical build and
all 83 tests pass. Twelve presidential tests cover initialization, December
priority routing, 444+111 conservation, fixed ballots/supporters, cabinet and
legacy-field preservation, no numerical PPS effects, Daszyński's prior-departure
case, disabled alternatives, save/re-entry idempotence, Status/Library agreement,
narrow German-route guards and deferred faction events. The extended browser
smoke passes January–November, government selection, the complete December
sequence, 444 rendered MPs, the 555-member Assembly and final Wojciechowski
state. It reproduces the pre-existing `game.js:325` font-setting `toFixed`
error, unsupported/missing opening music, and missing favicon; no new unexpected
browser error or missing asset appears. D3 and source images are present under
`out/html/`. This verifies the bounded path, not a full Polish campaign.

**November-slice verification (3 September 2026):** 71 automated tests cover
the 45 prior checks plus 26 election checks: real campaign/monthly routing,
band boundaries, 2% fragmentation, ChZJN attribution, 444-seat conservation,
222/223 majority gates, relationships, all six outcomes, saved pending/results/
completed states, duplicate entry, old-writer/simulator isolation, later
continuation, simultaneous faction events and guarded German routes. Browser smoke covers January–October
campaign choices, November result/formation, save/reload, 444 visible chart dots,
history and a December action with frozen results. No full campaign is certified.
The existing font-setting `toFixed` error in `out/html/game.js:325` and a 404 for
`music/1928_1930/FruhlingsliedMendelssohn.mp3` remain outside this slice. Build
warnings remain `padLevels` and generated core/jquery overwrites. Test source:
E18. Multiplier calibration is user-confirmed design, not new independent
historical verification; geography is explicitly excluded.

**Previous opening-slice verification (2 September 2026):** Exact opening seat counts;
consistent offices/toleration/ten portfolios; campaign consequences and monthly
progression; blocked executive/police and German toleration choices; month-six,
November/December and legacy election date cases; government/result cleanup;
preserved eligible legacy-event effects; adviser diplomacy and militia development;
same-version save/resume. All 14 new
real-engine tests pass alongside 31 prior tests. Browser checks confirm 444 dots
with matching party colors/counts and a normal January→February fundraising turn.
The build still warns about `padLevels` and generated-file overwrites; the
browser reports existing font-setting and absent-audio problems (plus a missing
favicon request). These do not
certify a whole campaign or a complete UI/audio regression pass.

The following are future verification requirements, **not claims that the
current build already passes them**.

- [ ] A fresh game starts in the approved state with internally consistent
      officeholders, parliament, party support, factions, advisers, and organizations.
- [ ] Every eligible card, adviser action, event, and direct destination has a
      documented Polish or explicitly temporary classification.
- [ ] Monthly processing cannot apply unapproved legacy political or economic
      effects within the chapter.
- [ ] Support totals, party IDs, faction normalization, manpower units, and
      government flags remain consistent after actions and elections.
- [ ] Tests cover date boundaries, faction thresholds, adviser arrivals and
      departures, cooldowns, election resolution, and coalition/toleration outcomes.
- [ ] Multiple eligible events cannot skip, duplicate, or prematurely terminate
      the chapter. Held cards and follow-up routes cannot bypass the boundary.
- [ ] The endpoint resolves exactly once, after required chapter outcomes;
      continuing or reloading cannot resume the inherited German storyline.
- [ ] A representative browser playthrough reaches the endpoint; same-version
      saving/loading preserves it. Old-save migration is not silently promised.
- [ ] `npm run build` succeeds; required D3 and source images appear in `out/html/`;
      `npm test` passes; all warnings and known limitations are reported.
- [ ] PLAN.md, MECHANICS_MAP.md, STATE_VARIABLES.md, HISTORICAL_SOURCES.md, this
      matrix, and the executive overview agree on implemented versus planned behavior.

A German-word scan can flag suspicious content, but it cannot prove isolation:
legitimate historical references may mention Germany, while hidden legacy
effects may contain no German words. Eligibility and state-change tests matter
more than achieving a zero search-result count.

## 7. Repository evidence index

This matrix is based on source inspection and the existing design records, not
a new exhaustive reachability audit or full campaign playthrough. Directory
references identify dependency areas, not proof that every file is reachable.

- **E1 — Start, calendar, and monthly processing:**
  [root.scene.dry](source/scenes/root.scene.dry),
  [post_event.scene.dry](source/scenes/post_event.scene.dry),
  [main.scene.dry](source/scenes/main.scene.dry).
- **E2 — Population, support, and elections:**
  [election_algorithm.scene.dry](source/scenes/election_algorithm.scene.dry),
  [election_simulation.scene.dry](source/scenes/election_simulation.scene.dry),
  [campaigning.scene.dry](source/scenes/party_affairs/campaigning.scene.dry),
  plus E1 and [library.scene.dry](source/scenes/library.scene.dry).
- **E3 — Semantic state and adapters:** E1;
  [inter_party_relationships.scene.dry](source/scenes/party_affairs/inter_party_relationships.scene.dry);
  [STATE_VARIABLES.md](STATE_VARIABLES.md).
- **E4 — Factions and crisis routes:**
  [party_disunity.scene.dry](source/scenes/party_affairs/party_disunity.scene.dry),
  [pps_centrum_crisis.scene.dry](source/scenes/events/pps_centrum_crisis.scene.dry),
  [pps_lewica_split.scene.dry](source/scenes/events/pps_lewica_split.scene.dry),
  [pps_pilsudczycy_split.scene.dry](source/scenes/events/pps_pilsudczycy_split.scene.dry),
  [unions_declare_independence.scene.dry](source/scenes/events/unions_declare_independence.scene.dry).
- **E5 — Adviser roster and availability:**
  [shuffle_leadership.scene.dry](source/scenes/party_affairs/shuffle_leadership.scene.dry),
  [adviser scenes](source/scenes/advisors/), plus E1 and E16.
- **E6 — PPS self-defence and compatibility:**
  [reichsbanner.scene.dry](source/scenes/party_affairs/reichsbanner.scene.dry)
  (the filename is inherited; the card is PPS Self-Defence),
  [streetfighting.scene.dry](source/scenes/party_affairs/streetfighting.scene.dry),
  [rally.scene.dry](source/scenes/party_affairs/rally.scene.dry),
  [iron_front.scene.dry](source/scenes/party_affairs/iron_front.scene.dry), plus E1.
- **E7 — Organizations, press, and labor:**
  [party_organizations.scene.dry](source/scenes/party_affairs/party_organizations.scene.dry),
  [media.scene.dry](source/scenes/party_affairs/media.scene.dry),
  [labor_affairs.scene.dry](source/scenes/government_affairs/labor_affairs.scene.dry),
  and approved directions in [PLAN.md](PLAN.md).
- **E8 — Election and coalition entry/outcomes:**
  [election_1928.scene.dry](source/scenes/events/election_1928.scene.dry),
  [coalition_affairs.scene.dry](source/scenes/government_affairs/coalition_affairs.scene.dry),
  [cabinet.scene.dry](source/scenes/advisors/cabinet.scene.dry).
- **E9 — Institutions:**
  [constitutional_reform.scene.dry](source/scenes/government_affairs/constitutional_reform.scene.dry),
  [prussian_affairs.scene.dry](source/scenes/government_affairs/prussian_affairs.scene.dry),
  [police.scene.dry](source/scenes/government_affairs/police.scene.dry),
  [military_policy.scene.dry](source/scenes/government_affairs/military_policy.scene.dry).
- **E10 — Chronology and crises:**
  [event scenes](source/scenes/events/), especially
  [1934.scene.dry](source/scenes/events/1934.scene.dry),
  [prussian_coup.scene.dry](source/scenes/events/prussian_coup.scene.dry),
  [civil_war.scene.dry](source/scenes/events/civil_war.scene.dry), plus E1.
- **E11 — Economic policy:**
  [crisis_program.scene.dry](source/scenes/party_affairs/crisis_program.scene.dry),
  [economic_policy.scene.dry](source/scenes/government_affairs/economic_policy.scene.dry),
  [fiscal_policy.scene.dry](source/scenes/government_affairs/fiscal_policy.scene.dry),
  [black_thursday.scene.dry](source/scenes/events/black_thursday.scene.dry), plus E1.
- **E12 — Foreign policy:**
  [international_relations.scene.dry](source/scenes/party_affairs/international_relations.scene.dry),
  [foreign_policy.scene.dry](source/scenes/government_affairs/foreign_policy.scene.dry),
  [war_guilt.scene.dry](source/scenes/government_affairs/war_guilt.scene.dry).
- **E13 — Terminal behavior:**
  [game_over.scene.dry](source/scenes/game_over.scene.dry),
  [game_over_1934.scene.dry](source/scenes/events/game_over_1934.scene.dry).
- **E14 — Core interaction:** [main.scene.dry](source/scenes/main.scene.dry),
  [cancel_advisor_action.scene.dry](source/scenes/cancel_advisor_action.scene.dry),
  plus E1.
- **E15 — Presentation and media:**
  [status.scene.dry](source/scenes/status.scene.dry),
  [library.scene.dry](source/scenes/library.scene.dry),
  [customized runtime files](out/html/), [source images](assets/img/),
  [credits_images.txt](credits_images.txt), [credits_music.txt](credits_music.txt).
- **E16 — Environment and verification:** [package.json](package.json),
  [.nvmrc](.nvmrc), [build workflow](.github/workflows/build.yaml),
  [Polish-system tests](tests/polish-party-system.test.js),
  [README.md](README.md), [AGENTS.md](AGENTS.md).
- **E17 — Approved opening state:**
  [opening lifecycle helper](source/scenes/polish_opening_state.scene.dry),
  [real-engine opening tests](tests/polish-opening-state.test.js), E1/E8/E9/E15,
  and the opening decisions/evidence in `PLAN.md` and `HISTORICAL_SOURCES.md`.
- **E18 — November election slice:**
  [election sequence](source/scenes/sejm_election.scene.dry),
  [atomic result writer](source/scenes/sejm_election_result.scene.dry), E1/E8/E17,
  [real-engine election tests](tests/sejm-election.test.js),
  [optional browser smoke check](tests/sejm-browser-smoke.cjs), and
  `SEJM-1922-ELECTION-DESIGN` in `HISTORICAL_SOURCES.md`.
- **E19 — December presidential slice:**
  [presidential sequence](source/scenes/polish_presidential_sequence.scene.dry),
  E1/E17/E18, the head-of-state displays in E15,
  [real-engine presidential tests](tests/polish-presidential-sequence.test.js),
  the extended [browser smoke check](tests/sejm-browser-smoke.cjs), and
  `PRESIDENCY-1922-SEQUENCE` in `HISTORICAL_SOURCES.md`.

## 8. Maintaining this file

After an approved slice changes the implementation:

1. Update the affected row and its remaining dependency, not just its status.
2. Record the approval in PLAN.md and historical evidence in HISTORICAL_SOURCES.md.
3. Update mechanical/state details in MECHANICS_MAP.md and STATE_VARIABLES.md.
4. Update the executive overview if the player experience changes.
5. Record the inspected revision and verification limits here. Advance the
   certified chapter endpoint only after its complete-path checks pass.

Do not treat a planned feature as implemented, a historical research gap as
settled, or an unused-looking legacy file as authorized for deletion.
