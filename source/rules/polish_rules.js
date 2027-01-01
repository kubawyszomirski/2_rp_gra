// Polish chapter rules module (technical reference 20.1, Z — 0.40).
//
// Plain JavaScript without dependencies or a build step. `npm run build` copies this file to
// out/html/, the page loads it before core.js as `window.PolishRules`, and Node tests load it with
// require(). Functions calculate, validate and apply one transaction at a time; they never draw
// their own random numbers and never touch the page. Scenes store the result in the Dendry
// qualities as `Q.S`, the state tree `S` of the technical reference (2.4).
//
// docs/POLISH_IMPLEMENTATION_PLAN.md: stage 0 created the state foundation and save
// compatibility; stage 1 adds the monthly clock, action transactions, cooldowns as dates, the
// hand rules, the event queue and recorded randomness (technical reference 4.1–4.6, 17.1).
// Stage 2 adds the parliament, Senate and ballot domains (schema 3); their rules are in
// polish_institutions.js. Stage 3 adds actors, agreements, the cabinet, negotiations and cabinet
// crises (schema 4), with rules in polish_government.js. Stage 4 adds the economy and society domains
// and the list of laws (schema 5), with rules in polish_economy.js and polish_projects.js. Stage 5 adds the
// party organisations, Milicja, the union branches and the faction cases, and the cells of the electorate
// in S.society (schema 6), with rules in polish_electorate.js and polish_party.js. Stage 6 adds the records of
// strikes and of plants (schema 7), with rules in polish_unions.js. Domains that need an opening profile are added
// by the stage that takes them over, with a new schema version.
(function (root, factory) {
  'use strict';
  const rules = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = rules;
  } else {
    root.PolishRules = rules;
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SCHEMA_VERSION = 8;
  const BALANCE_ID = 'balance_v0_1+economy_simple_v1';
  const SCENARIO_ID = 'normal_chapter1_v1';
  const FOUNDATION_DOMAINS = ['meta', 'turn', 'advisors', 'cooldowns', 'events', 'projects', 'rng',
    'history', 'chapter', 'scenario'];
  // Stage 2 (schema 3): parliament and Senate records, and the list of ballots (2.4).
  const INSTITUTION_DOMAINS = ['parliament', 'senate'];
  // Stage 3 (schema 4): actors and agreements; the cabinet, the open negotiation and a cabinet
  // crisis may be null (2.4).
  const GOVERNMENT_DOMAINS = ['actors', 'agreements'];
  const NULLABLE_GOVERNMENT_DOMAINS = ['cabinet', 'negotiation', 'cabinet_crisis'];
  // Stage 4 (schema 5): the economy and society (2.4, 11.1, 5.6).
  const ECONOMY_DOMAINS = ['economy', 'society'];
  // Stage 5 (schema 6): party organisations and finances, Milicja, the union branches and the faction
  // cases (2.4, 13.1–13.4, 14.1, 10.2); the cells of the electorate are in S.society.
  const PARTY_DOMAINS = ['party_orgs', 'militia', 'unions', 'faction_cases'];
  // Stage 6 (schema 7): the records of strikes with their settlements, and the records of plants (14.3, 17.12).
  const UNION_DOMAINS = ['strikes', 'enterprises'];
  // Stage 7 (schema 8): politics and society (15.1–15.3), the forces of the state (16.1–16.3) and the coup (16.8).
  const POLITICS_DOMAINS = ['politics', 'security', 'coup'];
  const COUP_PHASES = ['dormant', 'political_crisis', 'attempt_declared', 'pps_stance', 'organization_commitment', 'execution_and_transport', 'resolved'];
  // 15.2 (Z — 0.22, M10): the one owner of the authority of the Sejm is its journal; each entry counts for twelve months.
  // Z — 0.56: the silence of PPS after a speech of Piłsudski is recorded in the journal with no weight.
  // Z — 1.50 (decision K4A): a precedent of going round the Sejm (−4) and a defence of the Sejm by PPS against the camp of Piłsudski (+3).
  const AUTHORITY_WEIGHTS = Object.freeze({law: 4, resolution: 4, failure: -6, gap: -3, breach: -5, stance_defense: 1, stance_criticism: -2,
    stance_silence: 0, precedent: -4, sejm_defense: 3});
  const AUTHORITY_BASE = 55;
  // 4.4; Z — 0.60 (the user's notes of 7 X 2026): two places for each of the three decks, six in all (until 0.59 three in all).
  const HAND_SIZE = 6;
  const HAND_PER_DECK = 2;
  const DECK_TAGS = Object.freeze({party_affairs: 'main.party', govt_affairs: 'main.govt', parliament_affairs: 'main.parliament'});
  // Cards that cannot be discarded (Z — 0.60): the timed cards, the cards of the party's vision and the cards a special
  // event opens. A timed card registers the last month it can be played (registerCardDeadline).
  // Z — 1.66 (decision 2 of 5 XII 2026): the criticism of parliament (B2), the only timed card, is an event again, so no card is timed now.
  const TIMED_CARDS = Object.freeze([]);
  const VISION_CARDS = Object.freeze(['polish_party_direction', 'polish_party_main_opponent', 'polish_party_pils_influence',
    'polish_party_form_of_power', 'polish_party_electoral_base', 'polish_party_slavic_autonomy', 'polish_party_jewish_cooperation',
    'polish_party_ussr_position']);
  // Z — 2.41 (A15): the two cards a special event opened left the game with their scenes; the rule stays for a card of that kind.
  const EVENT_CARDS = Object.freeze([]);
  const cardDeadlines = {};
  // Z — 0.76 (decision 1A of 8 X 2026): a card of the party deck rests after it is used, so it is not drawn again too soon: at
  // least 3 months; the cards of the party's line share one rest of 6 months; the party agenda (organisational work, the move
  // that is always open) has none. Longer waits of single cards stay.
  // Z — 1.67 (decision 9A of 5 XII 2026): 4 months instead of 3, so that party cards do not come back right after each other, and the
  // party agenda (Party work) rests 2 months instead of none (CARD_REST_MONTHS).
  const PARTY_REST_MONTHS = 4;
  const LINE_REST_MONTHS = 6;
  // Z — 1.69 (decision 2A of 9 XII 2026): the contact with the KPP, when PPS does not take it up, comes back in six months.
  // Z — 1.71 (decision 4A of 10 XII 2026): the card „Współpraca z KPP” comes back every six months while the contact lasts.
  // Z — 1.89 (decision 4A of 13 XII 2026): the two cards of the KPP come back in two years instead of six months.
  // Z — 1.89: the talks with other parties moved to the Parliament deck keep the rest of a party card after a talk (four months).
  const CARD_REST_MONTHS = Object.freeze({polish_party_agenda: 2, polish_party_kpp_contact: 24, polish_party_kpp_cooperation: 24, inter_party_relationships: 4});
  // Z — 0.77 (decision 3A of 8 X 2026): an ordinary card of the Government deck rests 3 months as well. Coalition Affairs keeps
  // its own rhythm (half a year, or at once after an act of the cabinet against PPS); urgent cards never rest.
  const GOVT_REST_MONTHS = 3;
  const REST_DECKS = Object.freeze({'main.party': PARTY_REST_MONTHS, 'main.govt': GOVT_REST_MONTHS});
  const NO_REST_CARDS = Object.freeze(['polish_coalition_affairs']);
  // Z — 0.74 (decisions 1A–3A of 8 X 2026): urgent cards. A module registers a card that must not wait for a lucky draw — the
  // prepared reforms, the answer to the cabinet's budget package, the answer to a partner, the filing of a prepared
  // constitutional motion — with its deck and the condition under which it is urgent. The engine hook puts such a card into
  // the hand of its deck by itself (an extra place marked "urgent", besides the two ordinary ones); it cannot be discarded and
  // leaves the hand when it is played or when its condition ends.
  const urgentCards = {};
  const TXN_SOURCES = ['main', 'advisor', 'event', 'cabinet'];
  const TXN_PHASES = ['preview', 'committed', 'settled'];

  // Event queue (4.5). Only scenes listed here can be queued; each has a category from the table
  // in 4.5. Since stage 5 the one E3 card of 10.2 replaces the three automatic PPS faction crises; it is a
  // party crisis (category 5) with one instance per faction case (Z — 0.38); the review of 1926 has the
  // category of a review date (4).
  // Z — 2.45 (point 9 of the proposal approved on 1 I 2027): the follow-ups of the reforms are event pages, keyed by their matter and after the other
  // events of the month (PolishProjects.followNext).
  const FOLLOW_EVENTS = Object.freeze(Object.fromEntries(['farm_labourers', 'levy', 'cartel', 'inspector', 'lwow_rally', 'factory_disaster', 'second_chance',
    'stewards', 'fund_crisis', 'sickness_funds', 'town_council', 'coop_crisis', 'winter_evictions', 'militia_arms', 'women_hell', 'works_offer', 'match_monopoly']
    .map(kind => ['polish_followup_' + kind, Object.freeze({definition_id: 'followup.' + kind, category: 6, keyed_by: 'politics'})])));
  const EVENT_DEFINITIONS = Object.freeze({
    ...FOLLOW_EVENTS,
    polish_event_faction_split: Object.freeze({definition_id: 'party.faction_split', category: 5, keyed_by: 'faction_case'}),
    // Z — 0.56: the criticism of parliament (Z — 0.39: category 6) is no longer queued; it is a card of the Parliament deck.
    // Z — 1.66 (decision 2 of 5 XII 2026): it is a queued event again (category 6), once for each recorded speech.
    polish_event_pils_criticism: Object.freeze({definition_id: 'politics.pils_parliament_criticism', category: 6, keyed_by: 'politics'}),
    // Stage 7c (Z — 0.39): the cabinet crisis of 1922 is an institutional succession (2); the mobilisation after an
    // assassination a conditional crisis, always after the vacancy (5); the cult of the assassin background (6). The
    // threat to the President (B3) settles without a menu inside the presidential sequence and is not queued.
    polish_event_cabinet_1922: Object.freeze({definition_id: 'opening.cabinet_1922', category: 2, keyed_by: 'politics'}),
    polish_event_assassination_response: Object.freeze({definition_id: 'presidency.assassination_response', category: 5, keyed_by: 'politics'}),
    polish_event_niewiadomski_cult: Object.freeze({definition_id: 'society.niewiadomski_cult', category: 6, keyed_by: 'politics'}),
    // Z — 1.05 (decision 1A of the event audit): Piłsudski leaves in July 1923 — background (category 6), once.
    polish_event_pils_departure: Object.freeze({definition_id: 'politics.pils_departure', category: 6}),
    // Z — 2.27: foreign policy in chapter I (PolishForeign) — background (category 6), each once.
    polish_event_border_1923: Object.freeze({definition_id: 'foreign.border_1923', category: 6}),
    polish_event_stolpce: Object.freeze({definition_id: 'foreign.stolpce', category: 6}),
    polish_event_benes: Object.freeze({definition_id: 'foreign.benes', category: 6}),
    polish_event_locarno: Object.freeze({definition_id: 'foreign.locarno', category: 6}),
    // Z — 2.28: foreign policy in chapter II, April and December 1927 (PolishForeign), each once.
    polish_event_prague_staffs: Object.freeze({definition_id: 'foreign.prague_staffs', category: 6}),
    polish_event_lithuania: Object.freeze({definition_id: 'foreign.lithuania', category: 6}),
    // Z — 2.29: foreign policy in chapter III, 1932–1934 (PolishForeign), each once.
    polish_event_moscow_pact: Object.freeze({definition_id: 'foreign.moscow_pact', category: 6}),
    polish_event_prague_friendship: Object.freeze({definition_id: 'foreign.prague_friendship', category: 6}),
    polish_event_berlin_declaration: Object.freeze({definition_id: 'foreign.berlin_declaration', category: 6}),
    polish_event_minorities_treaty: Object.freeze({definition_id: 'foreign.minorities_treaty', category: 6}),
    polish_event_eastern_pact: Object.freeze({definition_id: 'foreign.eastern_pact', category: 6}),
    // Z — 2.30: four pages of news from the world (February 1933 in chapter III, the others in chapter IV) and foreign policy in chapter IV,
    // 1936–1939 (PolishForeign), each once. Within a month the order of the ids puts the page of news before the card.
    polish_event_hitler_chancellor: Object.freeze({definition_id: 'foreign.hitler_chancellor', category: 6}),
    polish_event_rhineland: Object.freeze({definition_id: 'foreign.rhineland', category: 6}),
    polish_event_french_loan: Object.freeze({definition_id: 'foreign.french_loan', category: 6}),
    polish_event_spain_aid: Object.freeze({definition_id: 'foreign.spain_aid', category: 6}),
    polish_event_spain_arms: Object.freeze({definition_id: 'foreign.spain_arms', category: 6}),
    polish_event_anschluss: Object.freeze({definition_id: 'foreign.anschluss', category: 6}),
    polish_event_kowno: Object.freeze({definition_id: 'foreign.kowno', category: 6}),
    polish_event_sudetes: Object.freeze({definition_id: 'foreign.sudetes', category: 6}),
    polish_event_zaolzie: Object.freeze({definition_id: 'foreign.zaolzie', category: 6}),
    polish_event_hitler_demands: Object.freeze({definition_id: 'foreign.hitler_demands', category: 6}),
    polish_event_hitler_breaks: Object.freeze({definition_id: 'foreign.hitler_breaks', category: 6}),
    polish_event_last_days: Object.freeze({definition_id: 'foreign.last_days', category: 6}),
    // Z — 2.31 (A): the concessions to Hitler — the cabinet gives up Gdańsk (February–March 1939), the demand for Pomerania (June) and the cabinet
    // that gives it up (July–August), each once.
    polish_event_gdansk_ceded: Object.freeze({definition_id: 'foreign.gdansk_ceded', category: 6}),
    polish_event_pomerania_demand: Object.freeze({definition_id: 'foreign.pomerania_demand', category: 6}),
    polish_event_pomerania_ceded: Object.freeze({definition_id: 'foreign.pomerania_ceded', category: 6}),
    // Z — 2.32 (A): the alliance of the authoritarian right with Hitler — the declaration of the opposition (February–March 1939), the general strike
    // (March–April), the officers against the pact (June–July) and their coup (July–August), each once.
    polish_event_pact: Object.freeze({definition_id: 'foreign.pact', category: 6}),
    polish_event_pact_strike: Object.freeze({definition_id: 'foreign.pact_strike', category: 6}),
    polish_event_pact_officers: Object.freeze({definition_id: 'foreign.pact_officers', category: 6}),
    polish_event_pact_coup: Object.freeze({definition_id: 'foreign.pact_coup', category: 6}),
    // Z — 2.33 (A): the alliance with Czechoslovakia — the accord on the Poles beyond the Olza (July 1935 – July 1938), the proposal of Prague
    // (April–May 1938) and its call (September 1938), each once.
    polish_event_olza: Object.freeze({definition_id: 'foreign.olza', category: 6}),
    polish_event_prague_alliance: Object.freeze({definition_id: 'foreign.prague_alliance', category: 6}),
    polish_event_prague_call: Object.freeze({definition_id: 'foreign.prague_call', category: 6}),
    // Z — 2.34: the army in chapter IV — the extra money (November of 1936, 1937 and 1938, so keyed by the year), the command (January 1938), the workers'
    // battalions (June 1938) and the plan of war (March 1939).
    polish_event_army_money: Object.freeze({definition_id: 'foreign.army_money', category: 6, keyed_by: 'chapter_year'}),
    polish_event_army_command: Object.freeze({definition_id: 'foreign.army_command', category: 6}),
    polish_event_army_people: Object.freeze({definition_id: 'foreign.army_people', category: 6}),
    polish_event_army_plan: Object.freeze({definition_id: 'foreign.army_plan', category: 6}),
    // Z — 2.35 (A): the alliance with the Soviet Union — the proposal of the Comintern (November 1938 – January 1939), the air force (February – April),
    // the garrisons (May – July) and the coup (April – August 1939), each once.
    polish_event_comintern: Object.freeze({definition_id: 'foreign.comintern', category: 6}),
    polish_event_soviet_air: Object.freeze({definition_id: 'foreign.soviet_air', category: 6}),
    polish_event_soviet_garrisons: Object.freeze({definition_id: 'foreign.soviet_garrisons', category: 6}),
    polish_event_soviet_coup: Object.freeze({definition_id: 'foreign.soviet_coup', category: 6}),
    // Z — 2.36: the strong West — the talks of the staffs in Paris (May 1939) and the passage of the Red Army (August 1939, before the last days of peace),
    // each once.
    polish_event_paris_talks: Object.freeze({definition_id: 'foreign.paris_talks', category: 6}),
    polish_event_passage: Object.freeze({definition_id: 'foreign.passage', category: 6}),
    // Z — 1.61: the open letter of the KPP in April 1923 and in April 1926 — background (category 6), one instance per letter.
    polish_event_kpp_letter: Object.freeze({definition_id: 'party.kpp_letter', category: 6, keyed_by: 'politics'}),
    // Z — 1.69 (decision 3O of 10 XII 2026): the committees of the unemployed of the KPP, once in chapter I — a conditional crisis (category 5).
    // Z — 2.05 (1A): once more in chapter III, so keyed by the year there.
    polish_event_unemployed_committees: Object.freeze({definition_id: 'party.unemployed_committees', category: 5, keyed_by: 'chapter_year'}),
    // Z — 1.10 (decision 4A of 8 XI 2026): the rise of the army's mood to "seething" and to "ready for a coup", one instance per rise.
    polish_event_army_mood: Object.freeze({definition_id: 'coup.army_mood', category: 6, keyed_by: 'politics'}),
    // Stage 7d: the started confrontation of the coup (category 2), one instance per attempt and phase (card catalogue 9.15).
    polish_event_coup: Object.freeze({definition_id: 'coup.attempt', category: 2, keyed_by: 'coup'}),
    // Stage 4: the economic events of 17.13 (card catalogue 9.11–9.13).
    polish_event_stabilization: Object.freeze({definition_id: 'economy.stabilization', category: 5}),
    polish_event_credit_crisis: Object.freeze({definition_id: 'economy.credit_crisis', category: 5}),
    polish_event_austerity_1926: Object.freeze({definition_id: 'cabinet.austerity_1926', category: 4}),
    // Z — 0.56: the constitutional debate of December 1924 is background (category 6), once; it opens card 7.6.
    polish_event_constitution_debate: Object.freeze({definition_id: 'politics.constitution_debate', category: 6}),
    // Z — 1.44: the amendment of the constitution of June 1926 is background too (category 6), once.
    polish_event_constitution_amendment: Object.freeze({definition_id: 'politics.constitution_amendment', category: 6}),
    // Z — 0.57: the joint list before a Sejm election is a deadline of the lists (category 4), one instance per election
    // and month; it keeps the scene ID of card 7.7, which it replaces.
    polish_list_agreement: Object.freeze({definition_id: 'parliament.list_agreement', category: 4, keyed_by: 'election_month'}),
    // Z — 1.50: the events of the first stage of chapter II on the path of Sanacja; the press decree may come twice.
    polish_event_sanacja_amendment: Object.freeze({definition_id: 'sanacja.amendment', category: 5}),
    polish_event_sanacja_confidence: Object.freeze({definition_id: 'sanacja.reappointment', category: 5}),
    polish_event_press_decree: Object.freeze({definition_id: 'sanacja.press_decree', category: 5, keyed_by: 'politics'}),
    polish_event_sanacja_minister: Object.freeze({definition_id: 'sanacja.minister', category: 5}),
    polish_event_landowners: Object.freeze({definition_id: 'sanacja.landowners', category: 6}),
    polish_event_hromada: Object.freeze({definition_id: 'sanacja.hromada', category: 6}),
    // Z — 1.65 (decision 6A): the founding of BBWR or of the ZNR, once, before the lists of the same month (category 4, as the lists).
    polish_event_bbwr_founded: Object.freeze({definition_id: 'chapter_two.bbwr_founded', category: 4}),
    // Z — 1.51 (decision D7A): the contest of a lost election by the camp, once, before the Marshal.
    polish_event_election_contest: Object.freeze({definition_id: 'sanacja.election_contest', category: 2}),
    // Z — 1.52: the events of the second stage of the path S.
    polish_event_mayday: Object.freeze({definition_id: 'chapter_two.mayday', category: 6, keyed_by: 'chapter_year'}),
    // Z — 1.99: the name day of the Marshal, once in chapter III (PolishSecurity.namedayChoose).
    polish_event_nameday: Object.freeze({definition_id: 'chapter_three.nameday', category: 6}),
    // Z — 2.09: the union of the peasant parties, a decision of PPS only when „Wyzwolenie” may join it (PolishSecurity.peasantsChoose).
    polish_event_peasant_unity: Object.freeze({definition_id: 'chapter_three.peasant_unity', category: 5}),
    // Z — 2.09: the pact with the industrialists (PolishSecurity.pactChoose).
    polish_event_industrial_pact: Object.freeze({definition_id: 'chapter_three.industrial_pact', category: 6}),
    // Z — 2.11: the five common cards of chapter IV, 1935–1936, and the electoral laws (PolishSecurity.front4Choose, law4Choose, rightLawChoose,
    // strikes4Choose, trial4Choose, funeral4Done). The laws come before the other events of their month.
    polish_event_c4_front: Object.freeze({definition_id: 'chapter_four.front', category: 5}),
    polish_event_c4_law: Object.freeze({definition_id: 'chapter_four.law', category: 4, keyed_by: 'election_month'}),
    polish_event_c4_right_law: Object.freeze({definition_id: 'chapter_four.right_law', category: 4, keyed_by: 'election_month'}),
    polish_event_c4_strikes: Object.freeze({definition_id: 'chapter_four.strikes', category: 5}),
    polish_event_c4_trial: Object.freeze({definition_id: 'chapter_four.trial', category: 5}),
    polish_event_c4_funeral: Object.freeze({definition_id: 'chapter_four.funeral', category: 4}),
    // Z — 2.12: seven common cards of chapter IV, 1936–1939 (PL-CARDS-2.12).
    polish_event_c4_pogroms: Object.freeze({definition_id: 'chapter_four.pogroms', category: 5}),
    polish_event_c4_benches: Object.freeze({definition_id: 'chapter_four.benches', category: 5}),
    polish_event_c4_builds: Object.freeze({definition_id: 'chapter_four.builds', category: 5}),
    polish_event_c4_investments: Object.freeze({definition_id: 'chapter_four.investments', category: 5}),
    polish_event_c4_peasants: Object.freeze({definition_id: 'chapter_four.peasants', category: 5}),
    polish_event_c4_kpp: Object.freeze({definition_id: 'chapter_four.kpp', category: 5}),
    polish_event_c4_election38: Object.freeze({definition_id: 'chapter_four.election38', category: 4, keyed_by: 'election_month'}),
    polish_event_c4_rod: Object.freeze({definition_id: 'chapter_four.rod', category: 4}),
    // Z — 2.46: the memorandum of PPS for the President, autumn 1937, and the sanacja without a majority, January – February 1931 (PL-CARDS-2.46).
    polish_event_c4_memorial: Object.freeze({definition_id: 'chapter_four.memorial', category: 4}),
    polish_event_sanacja_coalition: Object.freeze({definition_id: 'chapter_three.sanacja_coalition', category: 4}),
    polish_event_sanacja_yields: Object.freeze({definition_id: 'chapter_three.sanacja_yields', category: 4}),
    polish_event_sejm_closed: Object.freeze({definition_id: 'chapter_three.sejm_closed', category: 4}),
    // Z — 2.13: the common cards of chapter IV under our rule (PL-CARDS-2.13).
    polish_event_c4_pogroms_ours: Object.freeze({definition_id: 'chapter_four.pogroms_ours', category: 5}),
    polish_event_c4_benches_ours: Object.freeze({definition_id: 'chapter_four.benches_ours', category: 5}),
    polish_event_c4_cop: Object.freeze({definition_id: 'chapter_four.cop', category: 5}),
    polish_event_c4_peasants_ours: Object.freeze({definition_id: 'chapter_four.peasants_ours', category: 5}),
    polish_event_c4_rod_ours: Object.freeze({definition_id: 'chapter_four.rod_ours', category: 4}),
    // Z — 2.22: the seven cards of a cabinet of PPS with the communists (PL-CARDS-2.22), at most one a month (PolishSecurity.kppGovNext).
    polish_event_c4_kpp_posts: Object.freeze({definition_id: 'chapter_four.kpp_posts', category: 5}),
    polish_event_c4_kpp_alarm: Object.freeze({definition_id: 'chapter_four.kpp_alarm', category: 5}),
    polish_event_c4_kpp_amnesty: Object.freeze({definition_id: 'chapter_four.kpp_amnesty', category: 5}),
    polish_event_c4_kpp_pact: Object.freeze({definition_id: 'chapter_four.kpp_pact', category: 5}),
    polish_event_c4_kpp_industry: Object.freeze({definition_id: 'chapter_four.kpp_industry', category: 5}),
    polish_event_c4_kpp_spain: Object.freeze({definition_id: 'chapter_four.kpp_spain', category: 5}),
    polish_event_c4_kpp_purge: Object.freeze({definition_id: 'chapter_four.kpp_purge', category: 5}),
    // Z — 2.14: the dispute in the sanacja after Piłsudski, the military coup and the Piłsudczycy (PL-CARDS-2.14).
    polish_event_c4_heirs: Object.freeze({definition_id: 'chapter_four.heirs', category: 5}),
    polish_event_c4_successors: Object.freeze({definition_id: 'chapter_four.successors', category: 6}),
    polish_event_c4_contact: Object.freeze({definition_id: 'chapter_four.contact', category: 5}),
    polish_event_c4_offer: Object.freeze({definition_id: 'chapter_four.offer', category: 5}),
    polish_event_c4_ozn: Object.freeze({definition_id: 'chapter_four.ozn', category: 5}),
    polish_event_c4_army_warning: Object.freeze({definition_id: 'chapter_four.army_warning', category: 5}),
    polish_event_c4_army_coup: Object.freeze({definition_id: 'chapter_four.army_coup', category: 2}),
    // Z — 2.15: the alliances of the opposition (PL-CARDS-2.15).
    polish_event_c4_protest: Object.freeze({definition_id: 'chapter_four.protest', category: 5}),
    polish_event_c4_allies: Object.freeze({definition_id: 'chapter_four.allies', category: 5}),
    polish_event_c4_defence: Object.freeze({definition_id: 'chapter_four.defence', category: 5}),
    // Z — 2.18: the right in chapter IV, the young of the national democrats and the rigged election of the President (PL-CARDS-2.18).
    polish_event_c4_nd: Object.freeze({definition_id: 'chapter_four.nd', category: 5}),
    polish_event_c4_fraud: Object.freeze({definition_id: 'chapter_four.fraud', category: 5}),
    // Z — 2.32: the laws against the Jews of a cabinet led by the national democrats, once in 1938 or 1939.
    polish_event_c4_jewish_laws: Object.freeze({definition_id: 'chapter_four.jewish_laws', category: 5}),
    // Z — 2.20 (stage 10): Soviet Poland. The seven demands of Moscow come again once after we play for time; the purge and the peasants' strike once.
    polish_event_moscow_councils: Object.freeze({definition_id: 'soviet.moscow_councils', category: 5, keyed_by: 'politics'}),
    polish_event_moscow_advisers: Object.freeze({definition_id: 'soviet.moscow_advisers', category: 5, keyed_by: 'politics'}),
    polish_event_moscow_enemies: Object.freeze({definition_id: 'soviet.moscow_enemies', category: 5, keyed_by: 'politics'}),
    polish_event_moscow_one_party: Object.freeze({definition_id: 'soviet.moscow_one_party', category: 5, keyed_by: 'politics'}),
    polish_event_moscow_kolkhozes: Object.freeze({definition_id: 'soviet.moscow_kolkhozes', category: 5, keyed_by: 'politics'}),
    polish_event_moscow_centre: Object.freeze({definition_id: 'soviet.moscow_centre', category: 5, keyed_by: 'politics'}),
    polish_event_moscow_east: Object.freeze({definition_id: 'soviet.moscow_east', category: 5, keyed_by: 'politics'}),
    polish_event_soviet_peasants: Object.freeze({definition_id: 'soviet.peasants', category: 5}),
    polish_event_soviet_purge: Object.freeze({definition_id: 'soviet.purge', category: 5}),
    // Z — 2.09: civil marriage and divorce (PolishSecurity.marriageChoose).
    polish_event_marriage_law: Object.freeze({definition_id: 'chapter_three.marriage_law', category: 6}),
    // Z — 1.99: the repression of the camp in chapter III (PolishSecurity.courtsChoose, owpChoose, beresaChoose).
    polish_event_summary_courts: Object.freeze({definition_id: 'chapter_three.summary_courts', category: 5}),
    polish_event_owp_ban: Object.freeze({definition_id: 'chapter_three.owp_ban', category: 5}),
    polish_event_bereza: Object.freeze({definition_id: 'chapter_three.bereza', category: 5}),
    // Z — 2.02: under our rule the National Radical Camp (VII 1934) and a minister of our cabinet shot (VI 1934).
    polish_event_onr_ban: Object.freeze({definition_id: 'chapter_three.onr_ban', category: 5}),
    polish_event_minister_shot: Object.freeze({definition_id: 'chapter_three.minister_shot', category: 5}),
    // Z — 2.03: the Senate returns a law of our initiative, once in a chapter (PolishProjects.senateChoose).
    polish_event_senate_return: Object.freeze({definition_id: 'chapter_three.senate_return', category: 5, keyed_by: 'chapter_year'}),
    // Z — 2.03: under the rule of the right (PolishSecurity.youngChoose, nationalChoose, rightElectionChoose).
    polish_event_young_nationalists: Object.freeze({definition_id: 'chapter_three.young_nationalists', category: 5}),
    polish_event_national_amendment: Object.freeze({definition_id: 'chapter_three.national_amendment', category: 5}),
    polish_event_right_election: Object.freeze({definition_id: 'chapter_three.right_election', category: 5, keyed_by: 'election_month'}),
    // Z — 2.03 (note 7): the election of the President when the camp does not govern (PolishSecurity.openPresidentChoose).
    polish_event_president_open: Object.freeze({definition_id: 'chapter_three.president_open', category: 5, keyed_by: 'chapter_four'}),
    // Z — 2.03 (6A): each precedent of our rule comes back once under the right, keyed by the precedent (PolishSecurity.precedentChoose).
    polish_event_right_precedent: Object.freeze({definition_id: 'chapter_three.right_precedent', category: 5, keyed_by: 'politics'}),
    // Z — 2.04: the violence of the right, the plot and the nationalist coup (PolishSecurity.violenceChoose, ralliesChoose, plotChoose,
    // natCoupStance). The two cards of the violence and the plot may come again, keyed by their instance; the coup comes once, before the
    // other events of its month (category 2, as the coup of 1926).
    polish_event_right_violence: Object.freeze({definition_id: 'chapter_three.right_violence', category: 5, keyed_by: 'politics'}),
    polish_event_right_rallies: Object.freeze({definition_id: 'chapter_three.right_rallies', category: 5, keyed_by: 'politics'}),
    polish_event_national_plot: Object.freeze({definition_id: 'chapter_three.national_plot', category: 5, keyed_by: 'politics'}),
    polish_event_national_coup: Object.freeze({definition_id: 'chapter_three.national_coup', category: 2}),
    // Z — 2.05: the money from Moscow and the press, keyed by their instance (PolishSecurity.moscowOfferChoose, moscowPressChoose).
    polish_event_moscow_money: Object.freeze({definition_id: 'chapter_three.moscow_money', category: 5, keyed_by: 'politics'}),
    polish_event_moscow_press: Object.freeze({definition_id: 'chapter_three.moscow_press', category: 5, keyed_by: 'politics'}),
    // Z — 2.44: the committee of inquiry into the money of the state in the cash box of PPS (PolishParty.stateAffairChoose).
    polish_event_state_money: Object.freeze({definition_id: 'party.state_money', category: 5, keyed_by: 'politics'}),
    // Z — 2.45 (PL-CARDS-2.45): the strike of capital, when it starts and every year while it lasts (PolishProjects.capitalChoose).
    polish_event_factories_halt: Object.freeze({definition_id: 'economy.factories_halt', category: 5, keyed_by: 'politics'}),
    // Z — 2.06: the revolution with the communists and the civil war (PolishSecurity.revolutionChoose, civilWarChoose, warCardChoose): the offer,
    // the card of each month and the end come before the other events of their month (category 2), the events of the war after them (4).
    polish_event_revolution: Object.freeze({definition_id: 'chapter_three.revolution', category: 2, keyed_by: 'politics'}),
    polish_event_civil_war: Object.freeze({definition_id: 'chapter_three.civil_war', category: 2, keyed_by: 'politics'}),
    polish_event_civil_war_end: Object.freeze({definition_id: 'chapter_three.civil_war_end', category: 2, keyed_by: 'politics'}),
    polish_event_war_vision: Object.freeze({definition_id: 'chapter_three.war_vision', category: 4, keyed_by: 'politics'}),
    polish_event_war_factories: Object.freeze({definition_id: 'chapter_three.war_factories', category: 4, keyed_by: 'politics'}),
    polish_event_war_terror: Object.freeze({definition_id: 'chapter_three.war_terror', category: 4, keyed_by: 'politics'}),
    polish_event_war_moscow: Object.freeze({definition_id: 'chapter_three.war_moscow', category: 4, keyed_by: 'politics'}),
    polish_event_war_amnesty: Object.freeze({definition_id: 'chapter_three.war_amnesty', category: 4, keyed_by: 'politics'}),
    polish_event_war_hunger: Object.freeze({definition_id: 'chapter_three.war_hunger', category: 4, keyed_by: 'politics'}),
    // Z — 2.08: the czyn rewolucyjny without the communists (W2A, W3A), the volunteers from Europe (M5) and the people of the sanacja (P6A).
    polish_event_war_kpp_join: Object.freeze({definition_id: 'chapter_three.war_kpp_join', category: 4, keyed_by: 'politics'}),
    polish_event_war_ask_moscow: Object.freeze({definition_id: 'chapter_three.war_ask_moscow', category: 4, keyed_by: 'politics'}),
    polish_event_war_volunteers: Object.freeze({definition_id: 'chapter_three.war_volunteers', category: 4, keyed_by: 'politics'}),
    polish_event_sanacja_people: Object.freeze({definition_id: 'chapter_three.sanacja_people', category: 2, keyed_by: 'politics'}),
    // Z — 2.25: the constituent assembly of the people's republic (PolishSecurity.constituentChoose).
    polish_event_constituent: Object.freeze({definition_id: 'chapter_three.constituent', category: 5, keyed_by: 'politics'}),
    polish_event_brest_trial: Object.freeze({definition_id: 'chapter_three.brest_trial', category: 5}),
    polish_event_insurance: Object.freeze({definition_id: 'chapter_three.insurance', category: 6}),
    polish_event_president_1933: Object.freeze({definition_id: 'chapter_three.president_1933', category: 5, keyed_by: 'chapter_four'}),
    // The constitution of I 1934 (until 2.41 the same card came again in III 1935, so it is keyed by the year of the chapter).
    polish_event_constitution: Object.freeze({definition_id: 'chapter_three.constitution', category: 5, keyed_by: 'chapter_year'}),
    // Z — 2.42: after a vote that failed the sanacja seeks our votes, XII 1934, and the page of the second vote, III 1935; once each.
    polish_event_constitution_votes: Object.freeze({definition_id: 'chapter_three.constitution_votes', category: 5}),
    polish_event_constitution_second: Object.freeze({definition_id: 'chapter_three.constitution_second', category: 5}),
    // At most twice, at least a year apart, so keyed by the year of the chapter.
    polish_event_finance_crisis: Object.freeze({definition_id: 'chapter_three.finance_crisis', category: 6, keyed_by: 'chapter_year'}),
    // Z — 2.00: the squads at the universities, once in XI 1931 (PolishSecurity.squadsChoose).
    polish_event_university_squads: Object.freeze({definition_id: 'chapter_three.university_squads', category: 5}),
    polish_event_lsi_congress: Object.freeze({definition_id: 'sanacja.lsi_congress', category: 6}),
    // Z — 2.07: the congress of the International in Vienna, VII 1931, once (PolishSecurity.viennaChoose).
    polish_event_lsi_vienna: Object.freeze({definition_id: 'chapter_three.lsi_vienna', category: 6}),
    // Z — 2.07: the debate of the International on the united front with the communists, XI 1934, once (PolishSecurity.frontChoose).
    polish_event_lsi_front: Object.freeze({definition_id: 'chapter_three.lsi_front', category: 6}),
    polish_event_sanacja_abuses: Object.freeze({definition_id: 'sanacja.abuses', category: 5}),
    polish_event_colonels: Object.freeze({definition_id: 'sanacja.colonels', category: 5}),
    // Z — 1.53: the events of the third stage of the path S; the demand of Piłsudski may come three times. The arrests and the congress come
    // before the lists of the same month.
    polish_event_sejm_sabres: Object.freeze({definition_id: 'sanacja.sejm_pressure', category: 5}),
    polish_event_sanacja_demand: Object.freeze({definition_id: 'sanacja.demand', category: 5, keyed_by: 'politics'}),
    polish_event_brest: Object.freeze({definition_id: 'sanacja.arrests', category: 4, keyed_by: 'politics'}),
    // Z — 1.88 (decision 1B of 13 XII 2026): the arrests while PPS sits in the cabinet of the camp or backs it; before the list of the election.
    polish_event_brest_cabinet: Object.freeze({definition_id: 'sanacja.arrests_cabinet', category: 4, keyed_by: 'politics'}),
    polish_event_centrolew_congress: Object.freeze({definition_id: 'chapter_two.centrolew_congress', category: 4}),
    // Z — 1.87 (decision 3B of 13 XII 2026): the agreement in defence of the Republic is an event before the lists of the same month; a declined
    // one may come again (PolishSecurity.centrolewDecline gives it a new key).
    polish_event_centrolew: Object.freeze({definition_id: 'chapter_two.centrolew', category: 4, keyed_by: 'politics'}),
    polish_event_robotnik: Object.freeze({definition_id: 'sanacja.robotnik_confiscations', category: 6}),
    polish_event_pacification: Object.freeze({definition_id: 'chapter_two.pacification', category: 6}),
    // Z — 1.54: the events of the first stage of the path L.
    polish_event_legal_reckoning: Object.freeze({definition_id: 'legal.reckoning', category: 5}),
    polish_event_legal_amendment: Object.freeze({definition_id: 'legal.amendment', category: 5}),
    // Z — 1.60 (decision D3A): the trial of the participants of the coup, about the middle of 1927.
    polish_event_legal_coup_trial: Object.freeze({definition_id: 'legal.coup_trial', category: 5}),
    // Z — 1.55: the events of the second and third stage of the path L. The election of the President is an institutional succession (2);
    // the pacification is background (6).
    polish_event_legal_president: Object.freeze({definition_id: 'legal.president_1929', category: 2}),
    polish_event_legal_amnesty: Object.freeze({definition_id: 'legal.amnesty', category: 5}),
    polish_event_legal_numerus_clausus: Object.freeze({definition_id: 'legal.right_course.numerus_clausus', category: 5}),
    polish_event_legal_kresy_schools: Object.freeze({definition_id: 'legal.right_course.kresy_schools', category: 5}),
    polish_event_legal_settlers: Object.freeze({definition_id: 'legal.right_course.eastern_settlers', category: 5}),
    polish_event_legal_inquiry: Object.freeze({definition_id: 'legal.inquiry', category: 5}),
    polish_event_legal_benefit_cut: Object.freeze({definition_id: 'legal.benefit_cut', category: 5}),
    polish_event_legal_pacification: Object.freeze({definition_id: 'legal.pacification', category: 6}),
    // Z — 2.01 (decision 1A of 14 XII 2026): the arrests of the autumn of 1930 under a cabinet of the right on the path L.
    polish_event_legal_arrests: Object.freeze({definition_id: 'legal.arrests', category: 4, keyed_by: 'politics'}),
    // Z — 1.56 (decision 3A): the ultimatum of Piłsudski on the path C, once for each start of the preparations of a coup.
    polish_event_shadow_ultimatum: Object.freeze({definition_id: 'shadow.ultimatum', category: 2, keyed_by: 'politics'}),
  });

  const isPlainObject = value => value !== null && typeof value === 'object' && !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype;
  const isCount = value => Number.isInteger(value) && value >= 0;
  const isUint32 = value => Number.isInteger(value) && value >= 0 && value <= 0xffffffff;
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const copy = value => JSON.parse(JSON.stringify(value));

  // ---- Seeds and recorded randomness (4.6) ------------------------------------------------------

  function fnv1a(text, hash) {
    let h = hash === undefined ? 0x811c9dc5 : hash;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i) & 0xff;
      h = Math.imul(h, 0x01000193) >>> 0;
      h ^= text.charCodeAt(i) >>> 8;
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  // A new game's seed, derived from the Dendry generator state without drawing a number from it,
  // so the existing random sequence of the game stays unchanged (FNV-1a over the five state words).
  function seedFromRandomState(randomState) {
    if (!Array.isArray(randomState) || randomState.length === 0) {
      throw new Error('seedFromRandomState needs the Dendry random state array');
    }
    let hash = 0x811c9dc5;
    for (const word of randomState) {
      let value = word >>> 0;
      for (let i = 0; i < 4; i++) {
        hash ^= value & 0xff;
        hash = Math.imul(hash, 0x01000193) >>> 0;
        value >>>= 8;
      }
    }
    return hash >>> 0;
  }

  // U[0,1) for one challenge: Mulberry32 (Tommy Ettinger) started from an FNV-1a hash of the game
  // seed and the challenge ID. The same seed and ID always give the same value.
  function uniformFor(seed, challengeId) {
    const a = (fnv1a(challengeId, fnv1a(String(seed))) + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  // roll(challenge_id) draws once, stores the result in S.rng.rolls and later returns the same value.
  function roll(S, challengeId) {
    if (typeof challengeId !== 'string' || !challengeId) throw new Error('roll needs a challenge id');
    if (Object.prototype.hasOwnProperty.call(S.rng.rolls, challengeId)) return S.rng.rolls[challengeId];
    const value = uniformFor(S.meta.seed, challengeId);
    S.rng.rolls[challengeId] = value;
    return value;
  }

  // ---- State foundation (2.4) --------------------------------------------------------------------

  // The institution domains need the opening parliament, so the new game passes them in
  // (PolishInstitutions.createInstitutionState); without it they start empty.
  function emptyInstitutions() {
    return {
      parliament: {chamber_id: null, clubs: [], transfers: [], replacements: [], speaker: null, speaker_elections: [],
        term: {sequence_after_opening: 0, opened_at: null, result_id: null}, previous_term: null, next_election: null, alliances: [],
        laws: []},
      senate: {status: 'not_constituted', total: 0, club_seats: {}, records: [], method: null, result_id: null},
      ballots: [],
    };
  }

  // The government domains need the opening cabinet and relations, so the new game passes them in
  // (PolishGovernment.createGovernmentState); without it they start empty.
  function emptyGovernment() {
    return {
      actors: {profile_id: null, relations: {}, mirror_base: {}, pps: {credibility: 50, applied: []},
        kpp_channel: {contact_open: false, opened_at: null}},
      agreements: {}, cabinet: null, negotiation: null, cabinet_crisis: null,
    };
  }

  // The economy needs the opening profile of economy_simple_v1, so the new game passes it in
  // (PolishEconomy.createEconomyState); without it the domains start with neutral readings.
  function emptyEconomy() {
    return {
      economy: {profile_id: null, currency_regime: 'marka', inflation_m: 0, real_wage: 100, output: 100, credit: 55,
        market_unemployment: 0, unemployment: 0, budget_base: 0, tax_level: 0, tax_incidence: 'broad', policies: [], budget: 0,
        business_pressure: 0, business_state: 'quiet', warning_since: null, calm_months: 0, business_cases: [], shocks: [],
        history: [], last_growth: 0, pending_package: null, packages: [], package_revision: null},
      society: {agrarian_pressure: 45, living_conditions_last: {}, rural_improvements: 0},
    };
  }

  // The party needs the opening values of the Polish fields, so the new game builds it with
  // PolishParty.attachPartyState; without it the domains start empty.
  function emptyParty() {
    return {
      party_orgs: {profile_id: null, cash: 0, dues: 2, apparatus: {level: 1, member_index: 100, worker_support0: null, union_reach0: 20},
        press: {reach: 30, credibility: 60, format: 'party_journal', popular_adopted: false, campaigns: [], restrictions: []},
        tur: {level: 0, active_build: null, active_course: null, completed_courses: []},
        cooperatives: {founded_at: null}, arrears: {apparatus: 0, press: 0, tur: 0, cooperatives: 0}, last_ledger: null, mirror_base: {}},
      militia: {strength: 0, militancy: 0, stage: 1, militarized_once: false, assignments: [], banned: false},
      unions: {},
      faction_cases: {},
    };
  }

  // The reading of the authority of the Sejm at t from the journal (15.2): 55 plus the weighted entries of the last
  // twelve months, bounded 0–100. No card or event writes the authority directly.
  function authorityFromLog(log, t) {
    let value = AUTHORITY_BASE;
    for (const entry of log || []) {
      if (entry.t > t - 12 && entry.t <= t && AUTHORITY_WEIGHTS[entry.kind] !== undefined) value += AUTHORITY_WEIGHTS[entry.kind];
    }
    return Math.max(0, Math.min(100, value));
  }

  // Politics, the forces of the state and the coup start from 2.3–2.4: democracy 60, authority 55, violence 10 and a
  // dormant coup; the coup pressure starts at 0 (stage 8, P: in I 1922 Piłsudski is still the Naczelnik Państwa). The
  // forces of the synthetic profile are attached by PolishSecurity.
  function emptyPolitics() {
    return {
      politics: {profile_id: 'politics_v1', started: false, democracy: 60, parliament_authority: AUTHORITY_BASE, authority_at: 0, violence: 10,
        national_grievance: 0, institutional_log: [], cases: {}, restrictions: {}, speeches: [], episodes: [], democracy_effects: [],
        violence_episodes: [], civil_rewarded: [], cabinets_seen: [], due: {}, settled_t: null, history: []},
      security: {profile_id: null, forces: [], logistics: 0.8, police: {capacity: 50, command: 50, lawful_compliance: 50, public_trust: 50},
        army_control: {projects: []}, threats: [], known: {}, assessments: []},
      coup: {pressure: 0, phase: 'dormant', attempt_id: null, stance: null, commitments: [], round: 0, outcome: null, history: [],
        next_attempt_available_at: 1, f9: null, settlement: null, pps_contribution: null, concessions_to_pps: [], impulses: [],
        effects_complete: false},
    };
  }

  // Strikes and plants start empty in every new game (14.3, 17.12).
  function emptyUnions() {
    return {
      strikes: {seq: 0, records: {}, due: {}, wage_watch: {months_below: 0, last_case_at: null, last_checked: 0, latched: false}, inputs: null, pending_effects: []},
      enterprises: {seq: 0, records: {}},
    };
  }

  function createFoundationState(options) {
    const seed = seedFromRandomState(options && options.randomState);
    const institutions = copy((options && options.institutions) || emptyInstitutions());
    const government = copy((options && options.government) || emptyGovernment());
    const economy = copy((options && options.economy) || emptyEconomy());
    const party = emptyParty();
    const unions = emptyUnions();
    const politics = emptyPolitics();
    return {
      meta: {schema_version: SCHEMA_VERSION, balance_id: BALANCE_ID, scenario_id: SCENARIO_ID, seed: seed},
      turn: {phase: 'main', last_settled_time: 0, action_serial: 0, pending: null, discard_used: false,
        card_view: null, draw_serial: 0},
      advisors: {effects: []},
      cooldowns: {},
      events: {active: null, pending: [], resolved: {}, serial: 0},
      projects: {},
      rng: {rolls: {}},
      history: {months: [], actions: [], reasons: [], negotiations: [], cabinets: []},
      chapter: {status: 'active', reason: null, trigger_id: null, report: null, unemployment_bill: null},
      // Stage 7 (decision 1A): the dated inputs of the Normal scenario; a test of another system may switch one off.
      scenario: {profile_id: SCENARIO_ID, version: 1, npc_reviewed_time: null, inputs: {dispute_1922: true, military_case: true, niewiadomski_cult: true, chjeno_piast_1923: true, piast_split_1923: true,
        grabski_resignation_1925: true}},
      parliament: institutions.parliament,
      senate: institutions.senate,
      ballots: institutions.ballots,
      actors: government.actors,
      agreements: government.agreements,
      cabinet: government.cabinet,
      negotiation: government.negotiation,
      cabinet_crisis: government.cabinet_crisis,
      economy: economy.economy,
      society: economy.society,
      party_orgs: party.party_orgs,
      militia: party.militia,
      unions: party.unions,
      faction_cases: party.faction_cases,
      strikes: unions.strikes,
      enterprises: unions.enterprises,
      politics: politics.politics,
      security: politics.security,
      coup: politics.coup,
    };
  }

  // Plain JSON only: no functions, Date objects, cycles, NaN or Infinity (2.4).
  function jsonProblems(value, where, seen, problems) {
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) problems.push(where + ' is not a finite number');
      return;
    }
    if (value === null || typeof value === 'string' || typeof value === 'boolean') return;
    if (typeof value !== 'object') {
      problems.push(where + ' has unsupported type ' + typeof value);
      return;
    }
    if (seen.has(value)) {
      problems.push(where + ' is a cyclic reference');
      return;
    }
    if (!Array.isArray(value) && !isPlainObject(value)) {
      problems.push(where + ' is not a plain object');
      return;
    }
    seen.add(value);
    for (const key of Object.keys(value)) jsonProblems(value[key], where + '.' + key, seen, problems);
    seen.delete(value);
  }

  function txnProblems(txn, where) {
    const problems = [];
    if (typeof txn.id !== 'string' || typeof txn.action_id !== 'string') problems.push(where + ' has no id or action_id');
    if (TXN_SOURCES.indexOf(txn.source) < 0) problems.push(where + '.source is ' + txn.source);
    if (TXN_PHASES.indexOf(txn.phase) < 0) problems.push(where + '.phase is ' + txn.phase);
    if (!isCount(txn.time)) problems.push(where + '.time is not a month');
    if (typeof txn.consumes_month !== 'boolean') problems.push(where + '.consumes_month is not a boolean');
    return problems;
  }

  // Returns a list of problems; an empty list means the state is valid for this schema version.
  function validateState(S) {
    const problems = [];
    if (!isPlainObject(S)) return ['S is missing or not an object'];
    for (const domain of FOUNDATION_DOMAINS.concat(INSTITUTION_DOMAINS, GOVERNMENT_DOMAINS, ECONOMY_DOMAINS, PARTY_DOMAINS, UNION_DOMAINS, POLITICS_DOMAINS)) {
      if (!isPlainObject(S[domain])) problems.push('S.' + domain + ' is missing');
    }
    if (!Array.isArray(S.ballots)) problems.push('S.ballots is missing');
    for (const domain of NULLABLE_GOVERNMENT_DOMAINS) {
      if (!Object.prototype.hasOwnProperty.call(S, domain)) problems.push('S.' + domain + ' is missing');
      else if (S[domain] !== null && !isPlainObject(S[domain])) problems.push('S.' + domain + ' is not null or an object');
    }
    if (problems.length) return problems;
    const meta = S.meta, turn = S.turn;
    if (meta.schema_version !== SCHEMA_VERSION) problems.push('S.meta.schema_version is ' + meta.schema_version + ', expected ' + SCHEMA_VERSION);
    if (typeof meta.balance_id !== 'string' || !meta.balance_id) problems.push('S.meta.balance_id is missing');
    if (typeof meta.scenario_id !== 'string' || !meta.scenario_id) problems.push('S.meta.scenario_id is missing');
    if (!isUint32(meta.seed)) problems.push('S.meta.seed is not a uint32');
    if (typeof turn.phase !== 'string') problems.push('S.turn.phase is not a string');
    if (!isCount(turn.last_settled_time)) problems.push('S.turn.last_settled_time is not a count');
    if (!isCount(turn.action_serial)) problems.push('S.turn.action_serial is not a count');
    if (!isCount(turn.draw_serial)) problems.push('S.turn.draw_serial is not a count');
    if (typeof turn.discard_used !== 'boolean') problems.push('S.turn.discard_used is not a boolean');
    if (turn.pending !== null) {
      if (!isPlainObject(turn.pending)) problems.push('S.turn.pending is not null or an object');
      else problems.push(...txnProblems(turn.pending, 'S.turn.pending'));
    }
    if (turn.card_view !== null && !isPlainObject(turn.card_view)) problems.push('S.turn.card_view is not null or an object');
    if (!Array.isArray(S.advisors.effects)) problems.push('S.advisors.effects is not a list');
    for (const id of Object.keys(S.cooldowns)) {
      if (!isCount(S.cooldowns[id])) problems.push('S.cooldowns.' + id + ' is not a month number');
    }
    if (S.events.active !== null && !isPlainObject(S.events.active)) problems.push('S.events.active is not null or an object');
    if (!Array.isArray(S.events.pending)) problems.push('S.events.pending is not a list');
    if (!isPlainObject(S.events.resolved)) problems.push('S.events.resolved is not a map');
    if (!isCount(S.events.serial)) problems.push('S.events.serial is not a count');
    if (!isPlainObject(S.rng.rolls)) problems.push('S.rng.rolls is not a map');
    for (const id of Object.keys(S.rng.rolls || {})) {
      const r = S.rng.rolls[id];
      if (typeof r === 'number' && Number.isFinite(r) && (r < 0 || r >= 1)) problems.push('S.rng.rolls.' + id + ' is outside [0, 1)');
    }
    for (const list of ['months', 'actions', 'reasons', 'negotiations', 'cabinets']) {
      if (!Array.isArray(S.history[list])) problems.push('S.history.' + list + ' is not a list');
    }
    if (!isPlainObject(S.actors.relations)) problems.push('S.actors.relations is not a map');
    for (const id of Object.keys(S.actors.relations || {})) {
      const r = S.actors.relations[id];
      if (typeof r !== 'number' || r < 0 || r > 100) problems.push('S.actors.relations.' + id + ' is outside 0–100');
    }
    if (!isPlainObject(S.actors.pps) || typeof S.actors.pps.credibility !== 'number') problems.push('S.actors.pps.credibility is missing');
    if (typeof S.chapter.status !== 'string') problems.push('S.chapter.status is not a string');
    const parliament = S.parliament;
    for (const list of ['clubs', 'transfers', 'replacements', 'speaker_elections', 'alliances', 'laws']) {
      if (!Array.isArray(parliament[list])) problems.push('S.parliament.' + list + ' is not a list');
    }
    if (parliament.speaker !== null && !isPlainObject(parliament.speaker)) problems.push('S.parliament.speaker is not null or an object');
    if (!isPlainObject(parliament.term)) problems.push('S.parliament.term is not an object');
    if (parliament.next_election !== null && !isPlainObject(parliament.next_election)) problems.push('S.parliament.next_election is not null or an object');
    if (typeof S.senate.status !== 'string') problems.push('S.senate.status is not a string');
    if (!isCount(S.senate.total)) problems.push('S.senate.total is not a count');
    if (!isPlainObject(S.senate.club_seats)) problems.push('S.senate.club_seats is not a map');
    if (!Array.isArray(S.senate.records)) problems.push('S.senate.records is not a list');
    const bill = S.chapter.unemployment_bill;
    if (bill !== null && bill !== undefined && !isPlainObject(bill)) problems.push('S.chapter.unemployment_bill is not null or an object');
    const economy = S.economy;
    for (const field of ['inflation_m', 'real_wage', 'output', 'credit', 'market_unemployment', 'unemployment', 'budget_base',
      'tax_level', 'budget', 'business_pressure']) {
      if (typeof economy[field] !== 'number') problems.push('S.economy.' + field + ' is not a number');
    }
    if (economy.tax_level < -3 || economy.tax_level > 3) problems.push('S.economy.tax_level is outside −3..3');
    if (['marka', 'stabilizing', 'zloty'].indexOf(economy.currency_regime) < 0) problems.push('S.economy.currency_regime is ' + economy.currency_regime);
    if (['quiet', 'warning', 'active'].indexOf(economy.business_state) < 0) problems.push('S.economy.business_state is ' + economy.business_state);
    for (const list of ['policies', 'shocks', 'history', 'business_cases', 'packages']) {
      if (!Array.isArray(economy[list])) problems.push('S.economy.' + list + ' is not a list');
    }
    if (typeof S.society.agrarian_pressure !== 'number') problems.push('S.society.agrarian_pressure is not a number');
    if (!isPlainObject(S.society.living_conditions_last)) problems.push('S.society.living_conditions_last is not a map');
    if (S.society.cells !== undefined) {
      if (!Array.isArray(S.society.cells)) problems.push('S.society.cells is not a list');
      else if (S.society.cells.length) {
        const mass = S.society.cells.reduce((n, cell) => n + (Number(cell.mass) || 0), 0);
        if (Math.abs(mass - 1) > 1e-6) problems.push('S.society.cells: the masses sum to ' + mass);
        for (const cell of S.society.cells) {
          if (!isPlainObject(cell.propensity)) { problems.push('S.society.cells: ' + cell.id + ' has no preferences'); continue; }
          const sum = Object.keys(cell.propensity).reduce((n, p) => n + cell.propensity[p], 0);
          if (Math.abs(sum - 100) > 1e-6) problems.push('S.society.cells: the shares of ' + cell.id + ' sum to ' + sum);
          if (['polish', 'jewish', 'other_minorities'].indexOf(cell.identity_id) < 0) problems.push('S.society.cells: ' + cell.id + ' has identity ' + cell.identity_id);
        }
      }
    }
    const orgs = S.party_orgs;
    if (typeof orgs.cash !== 'number' || orgs.cash < 0) problems.push('S.party_orgs.cash is not a non-negative number');
    if (!Number.isInteger(orgs.dues) || orgs.dues < 1 || orgs.dues > 4) problems.push('S.party_orgs.dues is outside 1–4');
    if (!isPlainObject(orgs.apparatus) || !Number.isInteger(orgs.apparatus.level) || orgs.apparatus.level < 1 || orgs.apparatus.level > 4) {
      problems.push('S.party_orgs.apparatus.level is outside 1–4');
    } else if (typeof orgs.apparatus.member_index !== 'number' || orgs.apparatus.member_index < 0 || orgs.apparatus.member_index > 150) {
      problems.push('S.party_orgs.apparatus.member_index is outside 0–150');
    }
    if (!isPlainObject(orgs.press) || !Array.isArray(orgs.press.restrictions)) problems.push('S.party_orgs.press is invalid');
    // Z — 2.44: TUR has five levels; an older save with TUR at 3 (founded) starts from the first one (PolishParty.migrateMoney).
    if (!isPlainObject(orgs.tur) || !Number.isInteger(orgs.tur.level) || orgs.tur.level < 0 || orgs.tur.level > 5) problems.push('S.party_orgs.tur.level is outside 0–5');
    // Z — 0.92: one cooperative (`founded_at`); an older save with its list of cooperatives stays compatible and is converted.
    if (!isPlainObject(orgs.cooperatives)) problems.push('S.party_orgs.cooperatives is invalid');
    const militia = S.militia;
    if (!Number.isInteger(militia.strength) || militia.strength < 0) problems.push('S.militia.strength is not a count');
    if (typeof militia.militancy !== 'number' || militia.militancy < 0 || militia.militancy > 1) problems.push('S.militia.militancy is outside 0–1');
    if (militia.stage !== 1 && militia.stage !== 2) problems.push('S.militia.stage is ' + militia.stage);
    for (const id of Object.keys(S.unions)) {
      const branch = S.unions[id];
      if (!isPlainObject(branch) || typeof branch.reach !== 'number' || branch.reach < 0 || branch.reach > 100) problems.push('S.unions.' + id + '.reach is outside 0–100');
      else if (typeof branch.fund !== 'number' || branch.fund < 0) problems.push('S.unions.' + id + '.fund is negative');
    }
    if (S.actors.pps.factions !== undefined) {
      for (const id of Object.keys(S.actors.pps.factions)) {
        const f = S.actors.pps.factions[id];
        if (typeof f.strength !== 'number' || f.strength < 0) problems.push('S.actors.pps.factions.' + id + '.strength is negative');
        if (typeof f.dissent !== 'number' || f.dissent < 0 || f.dissent > 99) problems.push('S.actors.pps.factions.' + id + '.dissent is outside 0–99');
      }
    }
    if (!isPlainObject(S.strikes.records) || !Array.isArray(S.strikes.pending_effects)) problems.push('S.strikes is invalid');
    for (const id of Object.keys(S.strikes.records || {})) {
      const rec = S.strikes.records[id];
      if (['prepared', 'negotiating', 'active', 'settlement_pending', 'ended'].indexOf(rec.status) < 0) problems.push('S.strikes.records.' + id + '.status is ' + rec.status);
    }
    if (!isPlainObject(S.enterprises.records)) problems.push('S.enterprises is invalid');
    const P = S.politics;
    if (!Array.isArray(P.institutional_log) || !isPlainObject(P.cases) || !isPlainObject(P.restrictions)) problems.push('S.politics is invalid');
    else {
      for (const entry of P.institutional_log) {
        if (AUTHORITY_WEIGHTS[entry.kind] === undefined) problems.push('S.politics.institutional_log: unknown kind ' + entry.kind);
      }
      // 15.2 (Z — 0.22): a direct write of the authority is an error; it is always the reading of the journal.
      if (P.parliament_authority !== authorityFromLog(P.institutional_log, P.authority_at)) {
        problems.push('S.politics.parliament_authority is not the reading of the institutional log');
      }
    }
    for (const field of ['democracy', 'violence']) {
      if (typeof P[field] !== 'number' || P[field] < 0 || P[field] > 100) problems.push('S.politics.' + field + ' is outside 0–100');
    }
    if (typeof S.coup.pressure !== 'number' || S.coup.pressure < 0 || S.coup.pressure > 100) problems.push('S.coup.pressure is outside 0–100');
    if (COUP_PHASES.indexOf(S.coup.phase) < 0) problems.push('S.coup.phase is ' + S.coup.phase);
    if (!Array.isArray(S.security.forces)) problems.push('S.security.forces is invalid');
    if (typeof S.scenario.profile_id !== 'string') problems.push('S.scenario.profile_id is not a string');
    if (!isCount(S.scenario.version)) problems.push('S.scenario.version is not a count');
    jsonProblems(S, 'S', new Set(), problems);
    return problems;
  }

  // A save is compatible only with the same schema version; older saves are not converted (19.3, Z — 0.40).
  function checkSave(Q) {
    if (!Q || typeof Q !== 'object') return {ok: false, problems: ['no game state']};
    if (Q.S === undefined) return {ok: false, problems: ['the save predates the Polish chapter state']};
    const problems = validateState(Q.S);
    return {ok: problems.length === 0, problems: problems};
  }

  function isSaveCompatible(Q) {
    return checkSave(Q).ok;
  }

  // ---- One monthly clock (4.1) ---------------------------------------------------------------------

  const yearOf = time => 1922 + Math.floor((time - 1) / 12);
  const monthOf = time => 1 + ((time - 1) % 12);
  const timeOf = (year, month) => 1 + 12 * (year - 1922) + (month - 1);

  // ---- The opening of a new game (Z — 1.63) ---------------------------------------------------------

  // Z — 1.63 (decisions 1A, 2A, 3B, 4A and 5A of 5 XII 2026): a new game starts in July 1922, after the cabinet crisis of the summer,
  // with the non-party cabinet of Julian Nowak in office and PPS outside it (polish_government.js). The values below are those the game
  // started in January 1922 reached by July 1922 with a passive PPS (the bot N_A of 1.62): the unions of PPS (decision 4A; the party
  // money is Q.resources of the root scene), the economy, the state of the country and society, so that the world goes on from July as
  // before. The relations, the factions and the Sejm stay as in January (decision 5A). P: game values.
  const OPENING_TIME = 7;
  const OPENING_JULY_1922 = Object.freeze({
    unions: Object.freeze({industry: {reach: 26.6, readiness: 55}, rail: {reach: 26.6}, farm_labour: {reach: 16.6}}),
    economy: Object.freeze({inflation_m: 7.53, real_wage: 96.72, output: 99.88, credit: 54.42, market_unemployment: 3.04, unemployment: 3.04,
      last_growth: -0.03}),
    politics: Object.freeze({democracy: 60.48, violence: 0}),
    society: Object.freeze({agrarian_pressure: 44.15, living_conditions_last: {workers: 96.64, old_middle: 99.16, new_middle: 98.32, rural: 99.67}}),
  });
  // Called once by the root scene after every domain is attached; the month before the opening counts as settled.
  function applyOpening(Q) {
    const S = Q.S, o = OPENING_JULY_1922;
    for (const branch of Object.keys(o.unions)) if (S.unions && S.unions[branch]) Object.assign(S.unions[branch], o.unions[branch]);
    Object.assign(S.economy, o.economy);
    if (S.politics) {
      // The authority of the Sejm is always the reading of the institutional journal (15.2): the resolution of the cabinet crisis of
      // the summer by the cabinet of Nowak counts as in the January game (+4 for twelve months).
      Object.assign(S.politics, o.politics);
      if (!S.politics.institutional_log.some(e => e.id === 'resolution:opening-1922')) {
        S.politics.institutional_log.push({id: 'resolution:opening-1922', t: OPENING_TIME - 1, kind: 'resolution', source_id: 'nowak_1922'});
      }
      S.politics.parliament_authority = authorityFromLog(S.politics.institutional_log, OPENING_TIME - 1);
      S.politics.authority_at = OPENING_TIME - 1;
    }
    if (S.society) {
      S.society.agrarian_pressure = o.society.agrarian_pressure;
      if (S.society.living_conditions_last) Object.assign(S.society.living_conditions_last, o.society.living_conditions_last);
    }
    S.turn.last_settled_time = OPENING_TIME - 1;
    if (S.strikes && S.strikes.wage_watch) S.strikes.wage_watch.last_checked = OPENING_TIME - 1;
    return S;
  }

  // ---- Action transactions (4.3, 17.1) -------------------------------------------------------------

  function newTxn(S, time, fields) {
    S.turn.action_serial += 1;
    return Object.assign({
      id: 'txn-' + S.turn.action_serial, action_id: '', instance_id: null, source: 'main', time: time,
      input_revision: S.turn.action_serial - 1, phase: 'committed', resource_cost: {}, transfers: [],
      effects: [], cooldowns: {}, consumes_month: true, selected_options: [],
    }, fields);
  }

  function settleTxn(S, txn) {
    txn.phase = 'settled';
    S.history.actions.push(copy(txn));
    if (S.turn.pending === txn) S.turn.pending = null;
  }

  // Remaining months of a cooldown: max(0, available_at - time) (4.4).
  // Z — 1.50: the number of the chapter being played; chapter I has none recorded.
  function chapterNumber(S) {
    return (S && S.chapter && S.chapter.number) || 1;
  }

  function cooldownRemaining(Q, scope) {
    const at = Q.S.cooldowns[scope];
    return at === undefined ? 0 : Math.max(0, at - Q.time);
  }

  // Fields kept for the inherited scenes and displays; written only here.
  function refreshMirrors(Q) {
    Q.advisor_action_timer = cooldownRemaining(Q, 'advisor');
  }

  // The qualities a card's opening code can change: every Q['name'] or Q.name in the compiled
  // on-arrival code of the card and of a scene it calls, plus the month counter.
  function openingKeys(game, cardId) {
    const scene = game.scenes[cardId] || {};
    const code = [].concat(scene.onArrival || []);
    if (scene.call && game.scenes[scene.call]) code.push(...[].concat(game.scenes[scene.call].onArrival || []));
    const keys = new Set(['month_actions']);
    for (const fn of code) {
      const source = (fn && (fn.source || fn.$code)) || '';
      for (const match of source.matchAll(/Q\[['"]([A-Za-z_$][\w$]*)['"]\]/g)) keys.add(match[1]);
      for (const match of source.matchAll(/Q\.([A-Za-z_$][\w$]*)/g)) keys.add(match[1]);
    }
    keys.delete('S');
    return Array.from(keys).sort();
  }

  // What a card changes when it is opened, so closing it can undo exactly that (4.3: viewing and
  // closing a card are free). Called when a card is played from the hand and when an adviser opens one.
  function beginCardView(Q, state, cardId, options) {
    const keys = (options && options.keys) || ['month_actions', cardId + '_timer'];
    const values = {}, absent = [];
    for (const key of keys) {
      const value = Q[key];
      if (value === undefined) absent.push(key);
      else if (value === null || typeof value === 'string' || typeof value === 'boolean' ||
        (typeof value === 'number' && Number.isFinite(value))) values[key] = value;
    }
    Q.S.turn.card_view = {
      card_id: cardId,
      deck: (options && options.deck) || null,
      t: Q.time,
      from_hand: !!(options && options.from_hand),
      hand_entry: options && options.hand_entry ? copy(options.hand_entry) : null,
      values: values,
      absent: absent,
      visits: state.visits[cardId] === undefined ? null : state.visits[cardId],
    };
  }

  // Z — 0.71: the pages of this card only prepare one decision, so closing it from any of them is still free (closeCard).
  function freeCardPages(Q, cardId) {
    const view = Q.S && Q.S.turn ? Q.S.turn.card_view : null;
    if (view && view.card_id === cardId && view.t === Q.time) view.free_pages = true;
  }

  // "Close card": when the player leaves the card from its first page without acting, restore what
  // the card recorded on opening and return a hand card to the hand. After an option has been
  // chosen, or for a card opened another way, closing is only navigation: nothing is refunded.
  function closeCard(Q, state) {
    const S = Q.S, view = S.turn.card_view;
    if (!view) return false;
    // Z — 0.71: a card whose pages only prepare one decision (the cabinet formation) closes freely from any of its pages.
    const fromPage = view.free_pages && String(state.prevSceneId).indexOf(view.card_id + '.') === 0;
    const cardId = fromPage ? view.card_id : state.prevSceneId;
    if (view.card_id !== cardId || view.t !== Q.time) {
      // Left from a later page of the card, after an option: navigation only. The card was used.
      return false;
    }
    S.turn.card_view = null;
    for (const key of Object.keys(view.values)) Q[key] = view.values[key];
    for (const key of view.absent) delete Q[key];
    if (view.visits === null) delete state.visits[cardId];
    else state.visits[cardId] = view.visits;
    if (view.from_hand && view.hand_entry) {
      const hand = state.currentHands.main || (state.currentHands.main = []);
      const ordinary = hand.filter(card => !card.urgent).length;
      if (!hand.some(card => card.id === cardId) && (view.hand_entry.urgent || ordinary < HAND_SIZE)) hand.push(view.hand_entry);
    }
    S.history.reasons.push({t: Q.time, kind: 'close', card: cardId});
    return true;
  }

  // The adviser transaction whose opened card has not yet used its one step (4.3, 10.4.3).
  function advisorStepPending(Q) {
    const pending = Q.S && Q.S.turn.pending;
    return !!(pending && pending.phase === 'committed' && pending.source === 'advisor' && pending.redirect && !pending.redirect.action_id);
  }

  // A main action can be committed: the month's action is unused, or a card opened by an adviser still
  // has its one free step.
  function mainActionAvailable(Q) {
    return advisorStepPending(Q) || (!(Q.S && Q.S.turn.pending && Q.S.turn.pending.phase === 'committed') && (Q.month_actions || 0) < 1);
  }

  // One main action of a new Polish card, committed when the player confirms it; opening and
  // closing the card cost nothing (4.3). It consumes the month and is settled once in post_event.
  // In a card opened by an adviser the one step belongs to the adviser transaction and costs no month.
  // The rest of a used party card (Z — 0.76) or government card (Z — 0.77): the card open now, when its action is taken.
  function restKey(cardId) {
    return VISION_CARDS.indexOf(cardId) >= 0 ? 'rest:party_line' : 'rest:' + cardId;
  }

  function startCardRest(Q) {
    const view = Q.S.turn.card_view;
    if (!view || !(REST_DECKS[view.deck] || CARD_REST_MONTHS[view.card_id]) || NO_REST_CARDS.indexOf(view.card_id) >= 0 || urgentCards[view.card_id]) return;
    const months = CARD_REST_MONTHS[view.card_id] || (VISION_CARDS.indexOf(view.card_id) >= 0 ? LINE_REST_MONTHS : REST_DECKS[view.deck]);
    const key = restKey(view.card_id);
    Q.S.cooldowns[key] = Math.max(Q.S.cooldowns[key] || 0, Q.time + months);
  }

  // Z — 1.08 (the user's note): "Do nothing" on a card whose every option spends resources — the card is played and rests as after
  // an action, and the month's action stays free.
  // Z — 2.44: a card may come back earlier than the others (`months`; the campaign after two months).
  function skipCard(Q, months) {
    const view = Q.S.turn.card_view;
    if (months && view) Q.S.cooldowns[restKey(view.card_id)] = Math.max(Q.S.cooldowns[restKey(view.card_id)] || 0, Q.time + months);
    else startCardRest(Q);
    return L('Nothing happens now; the card comes back later.', 'Na razie nic się nie dzieje; karta wróci później.');
  }

  // Months until a party or government card can be drawn again (0: it can).
  function cardRest(Q, cardId) {
    return Q.S && Q.S.cooldowns ? cooldownRemaining(Q, restKey(cardId)) : 0;
  }

  function commitMainAction(Q, actionId, fields) {
    const S = Q.S;
    if (advisorStepPending(Q)) {
      const pending = S.turn.pending;
      pending.redirect.action_id = actionId;
      pending.redirect.fields = copy(fields || {});
      startCardRest(Q);
      return pending;
    }
    if (S.turn.pending && S.turn.pending.phase === 'committed') {
      throw new Error('commitMainAction: ' + S.turn.pending.action_id + ' is still pending');
    }
    if ((Q.month_actions || 0) >= 1) throw new Error('commitMainAction: the main action of this month is already used');
    const txn = newTxn(S, Q.time, Object.assign({action_id: actionId, source: 'main', consumes_month: true}, fields || {}));
    S.turn.pending = txn;
    Q.month_actions = (Q.month_actions || 0) + 1;
    startCardRest(Q);
    return txn;
  }

  // ---- Settling a month once (4.2) -----------------------------------------------------------------

  // Called on every visit of post_event. First settles a pending adviser action (0 T): the month
  // charged by a card it opened is waived. Then, if a month-consuming action was taken in month t,
  // moves the clock to t+1 once and returns the settlement; otherwise returns null. Browsing,
  // loading a save or leaving a menu therefore never settles a month twice.
  function beginMonthSettlement(Q, state) {
    const S = Q.S, turn = S.turn, t = Q.time;
    const pending = turn.pending;
    if (pending && pending.phase === 'committed' && !pending.consumes_month) {
      if (pending.redirect) {
        const charge = Math.max(0, (Q.month_actions || 0) - pending.redirect.month_actions_before);
        Q.month_actions = (Q.month_actions || 0) - charge;
        pending.redirect.month_charge_waived = charge;
      }
      settleTxn(S, pending);
    }
    const usedCard = turn.card_view ? turn.card_view.card_id : null;
    turn.card_view = null;
    const main = turn.pending && turn.pending.phase === 'committed' && turn.pending.consumes_month ? turn.pending : null;
    if (!main && (Q.month_actions || 0) < 1) return null;
    if (turn.last_settled_time >= t) {
      S.history.reasons.push({t: t, kind: 'second_settlement_refused'});
      Q.month_actions = 0;
      return null;
    }
    const txn = main || newTxn(S, t, {
      action_id: 'legacy.' + (usedCard || (state && state.prevTopSceneId) || 'unknown'), source: 'main',
    });
    turn.last_settled_time = t;
    Q.time = t + 1;
    Q.month = monthOf(t + 1);
    Q.year = yearOf(t + 1);
    Q.month_actions = 0;
    turn.discard_used = false;
    settleTxn(S, txn);
    return {t: t, txn_id: txn.id, action_id: txn.action_id};
  }

  // One history record of period t after the month's settlement code has run (4.2, step 7).
  function completeMonthSettlement(Q, settlement) {
    if (settlement) Q.S.history.months.push({t: settlement.t, txn_id: settlement.txn_id, action_id: settlement.action_id});
  }

  // ---- Hand (4.4) --------------------------------------------------------------------------------

  const handCards = state => (state.currentHands && state.currentHands.main) || [];

  // Z — 0.79 (decision 1A of 14 X 2026): a card can be discarded at any time, without a monthly limit, so two cards the party
  // cannot pay for never stop the game; a discarded card rests 3 months like a used one (DISCARD_REST_MONTHS), so the
  // deck cannot be fished for one card. `discard_used` still records that a card was discarded this month.
  const DISCARD_REST_MONTHS = 3;
  function discardAvailable(Q) {
    return !!Q.S;
  }

  function canDiscard(Q, state) {
    return discardAvailable(Q) && handCards(state).length > 0;
  }

  // The deck a card is drawn from, by its tag (Z — 0.60).
  function deckOfCard(game, cardId) {
    const scene = game && game.scenes && game.scenes[cardId];
    for (const tag of (scene && scene.tags) || []) if (DECK_TAGS[tag]) return DECK_TAGS[tag];
    return null;
  }

  function handOfDeck(state, game, deckId) {
    return handCards(state).filter(card => (card.deck || deckOfCard(game, card.id)) === deckId);
  }

  // The ordinary places of a deck: an urgent card takes its own extra place (Z — 0.74).
  function ordinaryHandOfDeck(state, game, deckId) {
    return handOfDeck(state, game, deckId).filter(card => !card.urgent);
  }

  // spec: {deck: Q => deck id, active: Q => true while the card is urgent}.
  function registerUrgentCard(cardId, spec) {
    urgentCards[cardId] = spec;
  }

  function urgentCardIds() {
    return Object.keys(urgentCards).sort();
  }

  function urgentCardActive(Q, cardId) {
    const spec = urgentCards[cardId];
    return !!spec && !!Q.S && !!spec.active(Q);
  }

  function urgentCardDeck(Q, cardId) {
    const spec = urgentCards[cardId];
    return spec ? spec.deck(Q) : null;
  }

  // A module registers the last month in which its timed card can be played (Z — 0.60).
  function registerCardDeadline(cardId, fn) {
    cardDeadlines[cardId] = fn;
  }

  function cardDeadline(Q, cardId) {
    const fn = cardDeadlines[cardId];
    const t = fn ? fn(Q) : null;
    return typeof t === 'number' ? t : null;
  }

  // Z — 0.60: a card is discarded on the card itself; once a month, and never a timed card, a card of the party's vision or a
  // card opened by a special event.
  function discardStatus(Q, state, cardId) {
    const no = reason => ({available: false, reason: reason});
    if (!Q.S) return no('');
    if (TIMED_CARDS.indexOf(cardId) >= 0) return no(L('A timed card cannot be discarded; it leaves the hand when its time ends.',
      'Karty czasowej nie można odrzucić; zniknie z ręki po swoim terminie.'));
    if (VISION_CARDS.indexOf(cardId) >= 0) return no(L('A card of the party’s vision cannot be discarded: play it to confirm or change the line.',
      'Karty linii partii nie można odrzucić: zagraj ją, aby potwierdzić albo zmienić linię.'));
    if (EVENT_CARDS.indexOf(cardId) >= 0) return no(L('A card opened by a special event cannot be discarded.',
      'Karty otwartej przez specjalne wydarzenie nie można odrzucić.'));
    if (handCards(state).some(card => card.id === cardId && card.urgent)) return no(L('An urgent card cannot be discarded; it leaves the hand when it is played or its time ends.',
      'Pilnej karty nie można odrzucić; zniknie z ręki po zagraniu albo po swoim terminie.'));
    if (!handCards(state).some(card => card.id === cardId)) return no(L('The card is not in the hand.', 'Tej karty nie ma na ręce.'));
    return {available: true, reason: ''};
  }

  function discardCard(Q, state, cardId) {
    const status = discardStatus(Q, state, cardId);
    if (!status.available) throw new Error('discardCard: ' + status.reason);
    return discardFromHand(Q, state, handCards(state).findIndex(card => card.id === cardId));
  }

  // A voluntary discard: the card leaves the hand without effect; since Z — 0.79 without a monthly limit, and the card rests
  // 3 months (4.4).
  function discardFromHand(Q, state, index) {
    if (!canDiscard(Q, state)) throw new Error('discardFromHand: no card to discard');
    const hand = handCards(state);
    const card = hand[index];
    if (!card) throw new Error('discardFromHand: no card in place ' + (index + 1));
    hand.splice(index, 1);
    Q.S.turn.discard_used = true;
    const key = restKey(card.id);
    Q.S.cooldowns[key] = Math.max(Q.S.cooldowns[key] || 0, Q.time + DISCARD_REST_MONTHS);
    Q.S.history.reasons.push({t: Q.time, kind: 'discard', card: card.id});
    return card.id;
  }

  // A drawn card: uniform among the legal cards sorted by ID, with a recorded roll (4.4, 4.6), so
  // the result does not depend on the order of scenes in the build.
  // Z — 1.90 (decision 3A of 13 XII 2026, the user's note „może się też ona pojawiać odrobinę częściej”): a card may weigh more in a draw. The
  // card „Organizacje PPS”, which since 1.90 also holds the Milicja, weighs 2: it comes as often as the two cards did together. With every
  // weight 1 the draw is the same as before.
  const CARD_DRAW_WEIGHTS = Object.freeze({polish_party_organizations: 2});
  function pickCard(Q, legalCards, deckId) {
    if (!legalCards.length) return null;
    const S = Q.S;
    const sorted = legalCards.slice().sort(byId);
    S.turn.draw_serial += 1;
    const r = roll(S, 'draw:' + deckId + ':t' + Q.time + ':' + S.turn.draw_serial);
    const weights = sorted.map(card => CARD_DRAW_WEIGHTS[card.id] || 1);
    let left = r * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < sorted.length; i++) {
      left -= weights[i];
      if (left < 0) return sorted[i];
    }
    return sorted[sorted.length - 1];
  }

  // Projects stay outside the hand places (4.4); since 0.74 the required answers and the prepared reforms are urgent cards.
  function agendaItems(S) {
    return Object.keys(S.projects).sort()
      .map(id => S.projects[id])
      .filter(project => project && project.status !== 'completed' && project.status !== 'cancelled' && project.status !== 'repealed')
      .map(project => ({id: project.id, kind: 'project', status: project.status}));
  }

  // ---- Event queue (4.5) -------------------------------------------------------------------------

  // Called on every visit of post_event with the Polish event scenes that are due now. An event the
  // router entered on an earlier visit has finished, so it is resolved first; one that was chosen
  // but not entered, because an election or succession sequence came first, is chosen again. Then
  // the next due event is chosen by category and stable ID; every due event is resolved before the
  // next ordinary action.
  // Z — 2.06 (W1): the filters of the events and the blocks of the cards that a module registers (PolishSecurity during the civil war).
  const eventFilters = [];
  const cardBlocks = [];
  const registerEventFilter = fn => { if (typeof fn === 'function') eventFilters.push(fn); };
  const registerCardBlock = fn => { if (typeof fn === 'function') cardBlocks.push(fn); };
  const cardBlocked = (Q, cardId) => cardBlocks.some(fn => fn(Q, cardId));
  // Z — 2.39 (P3 A): in chapter IV a month has at most three event cards when a movable one can wait. A module registers for the scene of its movable event
  // whether the event can still come next month; the other events are never held back. An event that waits leaves no trace in the queue.
  const EVENTS_A_MONTH = 3;
  const eventWaits = Object.create(null);
  // `weight`: how many events the card counts for; 2 for a card whose answer may bring another page in the same month (the garrisons and the coup).
  const registerEventWait = (sceneId, fn, weight) => {
    if (typeof fn === 'function') eventWaits[sceneId] = {waits: fn, weight: typeof weight === 'function' ? weight : () => 1};
  };
  // The sorted candidates without the movable ones, taken from the end, that would make the month longer than three events.
  function holdEventsBack(Q, candidates) {
    if (chapterNumber(Q.S) < 4) return candidates;
    const resolved = Q.S.events.resolved, shown = Object.keys(resolved).filter(key => resolved[key].resolved_at === Q.time).length, kept = candidates.slice();
    const load = () => shown + kept.reduce((n, candidate) => n + (eventWaits[candidate.id] ? eventWaits[candidate.id].weight(Q) : 1), 0);
    for (let i = kept.length - 1; i >= 0 && load() > EVENTS_A_MONTH; i--) {
      const entry = eventWaits[kept[i].id];
      if (entry && entry.waits(Q)) kept.splice(i, 1);
    }
    return kept;
  }
  function nextEvent(Q, dueSceneIds, definitions) {
    const registry = definitions || EVENT_DEFINITIONS; // a test can pass its own definitions
    const events = Q.S.events, t = Q.time;
    if (events.active) {
      if (events.active.phase === 'entered') {
        events.resolved[events.active.instance_key] = {id: events.active.id, definition_id: events.active.definition_id, resolved_at: t};
      }
      events.active = null;
    }
    const due = [];
    for (const sceneId of dueSceneIds) {
      const definition = registry[sceneId];
      if (!definition) throw new Error('nextEvent: ' + sceneId + ' has no queue category (4.5)');
      // Z — 2.06 (W1): a registered filter holds an event back (during the civil war only its own events come).
      if (eventFilters.some(filter => !filter(Q, sceneId))) continue;
      // A definition with instances (E3) is keyed by the case it answers, so a closed case never returns.
      const key = definition.keyed_by === 'faction_case' ? sceneId + ':' + ((Q.S.faction_cases && Q.S.faction_cases.due_case_id) || '') :
        definition.keyed_by === 'politics' ? sceneId + ':' + ((Q.S.politics && Q.S.politics.due && Q.S.politics.due[sceneId]) || '') :
        definition.keyed_by === 'coup' ? sceneId + ':' + ((Q.S.coup && Q.S.coup.attempt_id) || '') + ':' + ((Q.S.coup && Q.S.coup.phase) || '') :
        definition.keyed_by === 'election_month' ? sceneId + ':' + ((Q.S.parliament && Q.S.parliament.next_election && Q.S.parliament.next_election.id) || '') + ':' + t :
        // Z — 1.97: an event that comes once in chapter II and every year from chapter III (May Day).
        definition.keyed_by === 'chapter_year' ? (chapterNumber(Q.S) >= 3 ? sceneId + ':' + Q.year : sceneId) :
        // Z — 2.10: an event of chapter III that may come once more in chapter IV (the election of the President).
        // Z — 2.11 (D1A): after the death of a President the election of chapter IV comes again, keyed by its round.
        definition.keyed_by === 'chapter_four' ? (chapterNumber(Q.S) >= 4 ? sceneId + ':c4' + (Q.S.chapter_four && Q.S.chapter_four.president_round ?
          // Z — 2.25: also in chapter III, when a win of the czyn rewolucyjny leaves the office vacant.
          ':' + Q.S.chapter_four.president_round : '') : sceneId + (Q.S.chapter_three && Q.S.chapter_three.president_round ? ':' + Q.S.chapter_three.president_round : '')) :
        sceneId;
      if (events.resolved[key]) continue;
      due.push({id: sceneId, key: key, definition: definition});
    }
    due.sort((a, b) => a.definition.category - b.definition.category || byId(a, b));
    const candidates = holdEventsBack(Q, due);
    events.pending = candidates.slice(1).map(candidate => candidate.id);
    if (!candidates.length) return null;
    const chosen = candidates[0];
    events.serial += 1;
    events.active = {
      id: 'ev-' + events.serial, definition_id: chosen.definition.definition_id, instance_key: chosen.key,
      due_date: t, priority: chosen.definition.category, phase: 'active', entered_at: t, context_snapshot: {},
      payload: {}, choices: [], roll_ids: [], applied_effect_ids: [], resolution: null,
    };
    return chosen.id;
  }

  // Called by the event router when it enters the chosen event.
  // ---- Z — 1.07 (the user's decisions of 7–8 XI 2026): the characteristics of the party ----------------------------------
  // Eight profiles grew from the decisions that build them (their seeds) and were adopted by a resolution of a congress of PPS
  // (PolishParty). The seeds live here, at the foundation, so that every module can add to them without depending on the party
  // module.
  // Z — 1.57 (the user's idea and decisions 1A–8A of 4 XII 2026): the characteristics stand on five scales with a pole at each end.
  // A decision for one pole moves the marker of its scale towards it, and so away from the other pole: the indicator (the seeds) of a
  // pole is the distance of the marker from the middle on its side, so of the two poles of a scale only one has an indicator above
  // zero. Strike action is part of unionism (1A). The new poles are nationalism, the party of the towns and etatism (2A, 3A; the
  // name of the pole of federalism is „Wielonarodowość”). Each scale works on its own, so up to five poles work at once (4A); the
  // strength of a working pole still grows with the time it works (5A); every marker starts in the middle in 1922 (6A).
  const PROFILE_SCALES = Object.freeze([
    Object.freeze({id: 'method', left: 'radicalism', right: 'reformism'}),
    Object.freeze({id: 'power', left: 'parliamentarism', right: 'militarism'}),
    Object.freeze({id: 'nations', left: 'nationalism', right: 'federalism'}),
    Object.freeze({id: 'base', left: 'urban', right: 'worker_peasant'}),
    Object.freeze({id: 'organisation', left: 'etatism', right: 'unionism'}),
  ]);
  const PROFILE_SCALES_VERSION = 1;
  const PROFILE_IDS = Object.freeze([].concat.apply([], PROFILE_SCALES.map(s => [s.left, s.right])));
  // The names of earlier characteristics that are now part of a pole.
  const PROFILE_ALIAS = Object.freeze({strike_action: 'unionism'});
  const profileId = id => PROFILE_ALIAS[id] || id;
  const PROFILE_OPPOSITE = Object.freeze(PROFILE_SCALES.reduce((out, s) => {
    out[s.left] = s.right;
    out[s.right] = s.left;
    return out;
  }, {}));
  const profileScale = id => PROFILE_SCALES.filter(s => s.left === profileId(id) || s.right === profileId(id))[0] || null;
  // A line of the party that matches a profile feeds it every month (profileSettle; Z — 1.41, decision D3A).
  const PROFILE_LINE = Object.freeze({
    direction: Object.freeze({parliamentary_socialism: ['parliamentarism', 'reformism'], class_independence: ['radicalism', 'unionism'],
      workers_gains: ['unionism'], democratic_movement: ['federalism', 'worker_peasant']}),
    form_of_power: Object.freeze({parliamentarism: ['parliamentarism'], workers_councils: ['radicalism']}),
    // Z — 1.57: a workers' party and a broad democratic party build the party of the towns, polonisation and the end of the
    // cooperation with the Jewish organisations build nationalism.
    electoral_base: Object.freeze({workers: ['urban'], workers_peasants: ['worker_peasant'], broad_democratic: ['urban']}),
    slavic_autonomy: Object.freeze({federation: ['federalism'], regional_autonomy: ['federalism'], polonisation: ['nationalism']}),
    jewish_cooperation: Object.freeze({broad: ['federalism'], none: ['nationalism']}),
    pils_influence: Object.freeze({support: ['militarism']}),
    main_opponent: Object.freeze({capital_land: ['radicalism'], unconstitutional_force: ['militarism']}),
  });
  const round2 = x => Math.round(x * 100) / 100;
  // The two poles of a scale set against each other: the marker stands on the side of the larger indicator, at their difference.
  function balanceScale(seeds, scale) {
    const net = round2((seeds[scale.right] || 0) - (seeds[scale.left] || 0));
    seeds[scale.right] = Math.max(0, net);
    seeds[scale.left] = Math.max(0, round2(-net));
  }
  // A save from before 1.57: strike action joins unionism (the larger indicator and the earlier start), the new poles start at zero,
  // the two poles of each scale are set against each other, and a pole that falls below the lower limit stops working.
  function profileToScales(P) {
    const seeds = P.seeds || (P.seeds = {});
    if (seeds.strike_action !== undefined) {
      seeds.unionism = Math.max(seeds.unionism || 0, seeds.strike_action || 0);
      delete seeds.strike_action;
    }
    for (const id of PROFILE_IDS) if (!Number.isFinite(seeds[id])) seeds[id] = 0;
    for (const scale of PROFILE_SCALES) balanceScale(seeds, scale);
    const adopted = [];
    for (const a of P.adopted || []) {
      const id = profileId(a.id), same = adopted.filter(b => b.id === id)[0];
      if (same) same.t = Math.min(same.t, a.t);
      else adopted.push({id: id, t: a.t});
    }
    P.dropped = P.dropped || [];
    P.adopted = adopted.filter(a => {
      if (seeds[a.id] >= PROFILE_LOSS) return true;
      P.dropped.push({id: a.id, t: a.t, reason: 'scale'});
      return false;
    });
    P.scales = PROFILE_SCALES_VERSION;
  }
  function profileState(S) {
    const pps = S && S.actors && S.actors.pps;
    if (!pps) return null;
    if (!pps.profile) {
      const seeds = {};
      for (const id of PROFILE_IDS) seeds[id] = 0;
      pps.profile = {seeds: seeds, adopted: [], dropped: [], congresses: [], log: [], scales: PROFILE_SCALES_VERSION};
    }
    if (pps.profile.scales !== PROFILE_SCALES_VERSION) profileToScales(pps.profile);
    return pps.profile;
  }
  // The state of the characteristics without creating it (for the checks that read it).
  function profileRead(S) {
    const P = S && S.actors && S.actors.pps && S.actors.pps.profile;
    if (P && P.scales !== PROFILE_SCALES_VERSION) profileToScales(P);
    return P || null;
  }
  function profileLineMatch(S, id) {
    const strategy = S && S.actors && S.actors.pps && S.actors.pps.strategy;
    if (!strategy) return false;
    return Object.keys(PROFILE_LINE).some(field => {
      const list = PROFILE_LINE[field][strategy[field]];
      return !!list && list.indexOf(profileId(id)) >= 0;
    });
  }
  const profileActive = (S, id) => {
    const P = profileRead(S);
    return !!P && P.adopted.some(a => a.id === profileId(id));
  };
  // Z — 1.33 (decisions D1B and D2A of 25 XI 2026): a working profile grows stronger the longer the party holds it — working,
  // strengthened after two years, rooted after four; in the first chapter it stops at strengthened. Its bonus is +40%, +60% and
  // +80%. A profile that stops and works again starts the time afresh.
  const PROFILE_STAGE_MONTHS = 24;
  const PROFILE_STAGE_BONUS = Object.freeze([0, 0.4, 0.6, 0.8]);
  const PROFILE_STAGE_CAP = 2;
  const profileNow = S => (S && S.turn && Number.isFinite(S.turn.last_settled_time) ? S.turn.last_settled_time : 0);
  function profileAdoptedAt(S, id) {
    const P = profileRead(S);
    const entry = P ? P.adopted.filter(a => a.id === profileId(id))[0] : null;
    return entry ? entry.t : null;
  }
  function profileStage(S, id, t) {
    const since = profileAdoptedAt(S, id);
    if (since === null || since === undefined) return 0;
    const now = Number.isFinite(t) ? t : profileNow(S);
    return Math.min(PROFILE_STAGE_CAP, 1 + Math.floor(Math.max(0, now - since) / PROFILE_STAGE_MONTHS));
  }
  const profileBonus = (S, id, t) => PROFILE_STAGE_BONUS[profileStage(S, id, t)];
  const profileFactor = (S, id, t) => 1 + profileBonus(S, id, t);
  // Z — 1.34: a pair of working characteristics opens an option of its own (the user's decisions of 25 XI 2026). Z — 1.57 (7A): the
  // pairs with strike action are pairs with unionism.
  const pairActive = (S, a, b) => profileActive(S, a) && profileActive(S, b);
  // Z — 1.41 (decisions C1A, C2, C3B, C4A of 28 XI 2026 and D1A–D4A of the sketch): the characteristics work by themselves. Above the
  // threshold of 10 a pole works, below 7 it stops. Without matching decisions an indicator loses half in a year and a half; a line of
  // the party that PPS has announced feeds its poles every month (alone it reaches the threshold in about a year and a half). The
  // values are devices of the game. Z — 1.57: no limit of three — each scale works on its own (4A); the exclusion of reformism and
  // radicalism and the weakening of the opposites are the scales themselves.
  const PROFILE_THRESHOLD = 10;
  const PROFILE_LOSS = 7;
  const PROFILE_MAX = PROFILE_SCALES.length;
  const PROFILE_CEILING = 60;
  const PROFILE_DECAY = Math.pow(0.5, 1 / 18);
  const PROFILE_LINE_MONTHLY = 0.75;
  const profileHooks = [];
  function registerProfileHook(fn) { profileHooks.push(fn); }
  // The poles that work now: above the threshold, or still above the lower limit when already working; one at most on each scale.
  // Records the changes and tells the hooks.
  function profileRefresh(Q, cause) {
    const S = Q && Q.S, P = profileState(S);
    if (!P) return {gained: [], lost: []};
    const now = Number.isFinite(Q.time) ? Q.time : profileNow(S);
    for (const scale of PROFILE_SCALES) balanceScale(P.seeds, scale);
    const working = P.adopted.map(a => a.id);
    const keep = PROFILE_IDS.filter(id => P.seeds[id] >= PROFILE_THRESHOLD || (working.indexOf(id) >= 0 && P.seeds[id] >= PROFILE_LOSS));
    const lost = working.filter(id => keep.indexOf(id) < 0), gained = keep.filter(id => working.indexOf(id) < 0);
    if (!lost.length && !gained.length) return {gained: gained, lost: lost};
    P.adopted = P.adopted.filter(a => keep.indexOf(a.id) >= 0).concat(gained.map(id => ({id: id, t: now})));
    P.changes = P.changes || [];
    for (const id of lost) {
      const reason = P.seeds[PROFILE_OPPOSITE[id]] > 0 ? 'reversed' : 'faded';
      P.dropped.push({id: id, t: now, reason: reason});
      P.changes.push({t: now, id: id, on: false, reason: reason, cause: cause || null});
    }
    for (const id of gained) P.changes.push({t: now, id: id, on: true, cause: cause || null});
    if (P.changes.length > 60) P.changes.splice(0, P.changes.length - 60);
    for (const hook of profileHooks) hook(Q, gained, lost);
    return {gained: gained, lost: lost};
  }
  // Moves the marker of the scale of `id` towards it by `points` (up to the ceiling); returns how far it moved.
  function pushPole(seeds, id, points) {
    const opposite = PROFILE_OPPOSITE[id];
    const before = (seeds[id] || 0) - (seeds[opposite] || 0);
    const after = Math.min(PROFILE_CEILING, before + points);
    seeds[id] = round2(Math.max(0, after));
    seeds[opposite] = round2(Math.max(0, -after));
    return round2(Math.max(0, after - before));
  }
  // A decision for a pole (also one that works): the marker moves towards it, first out of the opposite side. Returns the points moved.
  // Z — 2.00: one decision of the party, whatever month it was taken in (a cause without its ':t<month>' ending).
  const choiceKey = cause => String(cause).replace(/:t\d+$/, '');
  function seedProfile(Q, id, points, cause) {
    id = profileId(id);
    if (PROFILE_IDS.indexOf(id) < 0) throw new Error('seedProfile: unknown profile ' + id);
    const S = Q && Q.S, P = profileState(S);
    if (!P || !(points > 0)) return 0;
    const added = pushPole(P.seeds, id, points);
    P.log.push({t: Q.time, id: id, points: added, cause: cause || null});
    if (P.log.length > 200) P.log.splice(0, P.log.length - 200);
    // Z — 2.00: the decisions that built multinationality, each once, kept beyond the limit of the log for the path with the minorities
    // (PolishParty.minorityPath).
    if (id === 'federalism' && cause) {
      const key = choiceKey(cause), causes = P.federal_causes || (P.federal_causes = []);
      if (causes.indexOf(key) < 0) causes.push(key);
      if (causes.length > 60) causes.splice(0, causes.length - 60);
    }
    profileRefresh(Q, cause);
    return added;
  }
  // ---- Z — 2.43 (stage 3 of the plan of repairs, approved on 1 I 2027; PL-CARDS-2.43): the tiredness with sharp means ------------------------
  // 2 points: a political strike, a street fight, an armed resistance; 1 point: a threat to the state, a march, a strike or an action together
  // with the communists, a sharp slogan against the state, the Milicja against the right, the line of the workers' councils. Up to 3 points in
  // twelve months (5 at an unemployment above 20%) nothing happens; each further point puts off voters at the settlement of the month
  // (PolishParty.settleSupport). Strikes against the pogroms, against giving up land and the part in a coup or a rising do not count. Game values (P).
  const SHARP = Object.freeze({months: 12, limit: 3, crisis_limit: 5, crisis: 20});
  const sharpList = S => (S && S.actors && S.actors.pps && S.actors.pps.sharp_acts) || [];
  const sharpLimit = S => ((S.economy && S.economy.unemployment) || 0) > SHARP.crisis ? SHARP.crisis_limit : SHARP.limit;
  const sharpPoints = (S, t) => sharpList(S).reduce((n, a) => n + (a.t > t - SHARP.months && a.t <= t ? a.points : 0), 0);
  // The points of the month above the limit.
  const sharpOver = (S, t) => Math.max(0, Math.min(sharpList(S).reduce((n, a) => n + (a.t === t ? a.points : 0), 0), sharpPoints(S, t) - sharpLimit(S)));
  function sharpAct(Q, points, cause) {
    const S = Q && Q.S;
    if (!S || !S.actors || !S.actors.pps || !(points > 0)) return;
    S.actors.pps.sharp_acts = sharpList(S).filter(a => a.t > Q.time - SHARP.months).concat([{t: Q.time, points: points, cause: cause || ''}]);
    sharpMirrors(Q);
  }
  const sharpWarning = (S, t, points) => (points > 0 && sharpPoints(S, t) + points > sharpLimit(S) ?
    L(' We have already used sharp means in the last year, so we will put off part of the intelligentsia, the peasants and the petty bourgeoisie.',
      ' W ostatnim roku sięgaliśmy już po ostre środki, więc zrazimy część inteligencji, chłopów i drobnomieszczaństwa.') : '');
  // The flags of the options that are sharp acts: pl_sharp_1 and pl_sharp_2 are 1 when the act would go beyond the limit.
  function sharpMirrors(Q) {
    const S = Q && Q.S;
    if (!S || !S.actors || !S.actors.pps) return;
    const now = sharpPoints(S, Q.time), limit = sharpLimit(S);
    for (const points of [1, 2]) Q['pl_sharp_' + points] = now + points > limit ? 1 : 0;
  }
  // The positions of the line that PPS has announced on a card of the line (a change or a confirmation); the opening line of 1922
  // feeds nothing until PPS announces it.
  function profileAnnounce(S, field, value) {
    const P = profileState(S);
    if (!P) return;
    P.announced = P.announced || {};
    P.announced[field] = value;
  }
  // The monthly feed of each pole from the announced line: a position that builds two poles (the card Political direction) gives each
  // half (the user's decision of 28 XI 2026), so that alone it stays just below the threshold; a pole fed by several positions takes
  // the largest share, not their sum.
  function profileLineAmounts(S) {
    const P = profileState(S), strategy = S && S.actors && S.actors.pps && S.actors.pps.strategy;
    const out = {};
    if (!P || !strategy || !P.announced) return out;
    for (const field of Object.keys(PROFILE_LINE)) {
      if (P.announced[field] === undefined || P.announced[field] !== strategy[field]) continue;
      const ids = PROFILE_LINE[field][strategy[field]] || [];
      for (const id of ids) out[id] = Math.max(out[id] || 0, PROFILE_LINE_MONTHLY / ids.length);
    }
    return out;
  }
  const profileLineFeeds = S => PROFILE_IDS.filter(id => profileLineAmounts(S)[id] > 0);
  // The month of the characteristics: the markers drift towards the middle, the announced line moves them, and the working set is
  // updated.
  function profileSettle(Q) {
    const S = Q && Q.S, P = profileState(S);
    if (!P) return;
    for (const id of PROFILE_IDS) P.seeds[id] = round2(P.seeds[id] * PROFILE_DECAY);
    const amounts = profileLineAmounts(S);
    for (const id of PROFILE_IDS) {
      if (amounts[id] > 0) pushPole(P.seeds, id, amounts[id]);
    }
    profileRefresh(Q, 'month');
  }

  function markEventEntered(Q) {
    if (Q.S && Q.S.events.active) Q.S.events.active.phase = 'entered';
  }

  // ---- Language of the player-facing text (Polish version of 4 October 2026, decisions 2A, 3A, 5A and 6A).
  // The page sets it from the player's choice (out/html/game.js); it is a setting of the browser, not part of a save.
  // English is the default, so the rules and the tests behave as before.
  let language = 'en';
  function setLanguage(lang) {
    language = lang === 'pl' ? 'pl' : 'en';
    return language;
  }
  function getLanguage() {
    return language;
  }
  // Runs fn with the texts of one language and restores the current one: a record of S that keeps a displayed text
  // keeps its English form (decision 5A).
  function inLanguage(lang, fn) {
    const previous = language;
    setLanguage(lang);
    try {
      return fn();
    } finally {
      language = previous;
    }
  }
  // Effect numbers in the descriptions of choices (Z — 0.53). A description names an effect in words and gives its
  // size in a parenthesis that opens with a sign or ×, right after the word: "the relation improves (+5)". The page
  // wraps such parentheses so that the Options setting "Numbers in choices" can hide them (hidden by default). Costs
  // (resources, budget, the month's action) and requirements are written outside them and always stay visible.
  // Z — 2.27: also a parenthesis that names the threat of a coup before its number, „(groźba zamachu +3)”.
  const EFFECT_NUMBERS = /\s*\((?:(?:groźba zamachu|the threat of a coup) )?[+\-−±×][^()]*\)/g;
  // Z — 1.08 (decision 3A of the user's notes): the money a choice spends stands in its own line at the start of its description.
  const COST_LINE = /^(\s*)((?:Koszt|Cost): [^.]*\.)\s*/;
  function markEffectNumbers(text) {
    if (typeof text !== 'string') return text;
    return text.replace(EFFECT_NUMBERS, m => '<span class="pl-fx">' + m + '</span>')
      .replace(COST_LINE, (m, space, cost) => space + '<span class="pl-cost">' + cost + '</span>');
  }
  // Z — 1.68 (decision 12B of 5 XII 2026, the user's note „jak już przekształciliśmy Milicję w AS, to karta też powinna zmienić nazwę”):
  // one function names the self-defence of PPS on every page, in the hand and in the results — once it has become Akcja Socjalistyczna
  // (militia stage 2), the Milicja is called so in every case. A piece of text that already names Akcja Socjalistyczna (the reorganisation
  // itself, the Library, the achievement) stays as written.
  const MILITIA_NAME_PL = Object.freeze({'Milicja': 'Akcja Socjalistyczna', 'Milicji': 'Akcji Socjalistycznej', 'Milicję': 'Akcję Socjalistyczną',
    'Milicją': 'Akcją Socjalistyczną'});
  const MILITIA_WORD = /(the |The |our |Our )?(Milicj[aiąę])( PPS)?(?![A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż])/g;
  // Z — 2.06 (the user's note „to już nie powinna być milicja, tylko Gwardia Ludowa, podczas rewolucji”): during the civil war the Milicja and
  // Akcja Socjalistyczna are called Gwardia Ludowa.
  const PEOPLE_ARMY_PL = Object.freeze({'Milicja': 'Gwardia Ludowa', 'Milicji': 'Gwardii Ludowej', 'Milicję': 'Gwardię Ludową', 'Milicją': 'Gwardią Ludową',
    'Akcja Socjalistyczna': 'Gwardia Ludowa', 'Akcji Socjalistycznej': 'Gwardii Ludowej', 'Akcję Socjalistyczną': 'Gwardię Ludową', 'Akcją Socjalistyczną': 'Gwardią Ludową'});
  const PEOPLE_ARMY_WORD = /(the |The |our |Our )?(Milicj[aiąę]|Akcj[aiąę] Socjalistyczn(?:a|ej|ą))( PPS)?(?![A-Za-zĄĆĘŁŃÓŚŹŻąćęłńóśźż])/g;
  function militiaWords(text, S) {
    if (typeof text === 'string' && S && S.militia && S.militia.people_army) {
      return text.replace(PEOPLE_ARMY_WORD, (m, article, word) => (language !== 'pl' ? (article === 'our ' || article === 'Our ' ? article : '') + 'Gwardia Ludowa' :
        (article || '') + (PEOPLE_ARMY_PL[word] || word)));
    }
    if (typeof text !== 'string' || !S || !S.militia || S.militia.stage !== 2 || /Akcj[aiąę] Socjalistyczn/.test(text)) return text;
    return text.replace(MILITIA_WORD, (m, article, word, pps) => {
      if (language !== 'pl') return (article === 'our ' || article === 'Our ' ? article : '') + 'Akcja Socjalistyczna';
      return (article || '') + (MILITIA_NAME_PL[word] || word);
    });
  }
  // Z — 2.40 (W3 A of 31 XII 2026): after the death of Piłsudski the card „Stosunek do rządów Piłsudskiego” is called „Stosunek do rządów
  // sanacji” in the hand too (PolishEngineHooks.deckView).
  const LATE_TITLES = Object.freeze({polish_party_sanacja_stance: Object.freeze(['Towards the Rule of the Sanacja', 'Stosunek do rządów sanacji'])});
  function cardTitle(id, title, S) {
    const late = LATE_TITLES[id];
    return late && S && S.actors && S.actors.pilsudski && S.actors.pilsudski.died_at ? L(late[0], late[1]) : title;
  }
  function withoutEffectNumbers(text) {
    return typeof text === 'string' ? text.replace(EFFECT_NUMBERS, '') : text;
  }
  // The text in the current language: the English text, or the Polish text written next to it (decision 2A).
  function L(en, pl) {
    return language === 'pl' && typeof pl === 'string' ? pl : en;
  }
  // Texts stored in the records of S stay in English (decision 5A). A module registers how to translate the texts it
  // stores; storedText() applies the first translation that matches, in the current language, when a text is shown.
  const storedTranslators = [];
  function registerStoredText(translate) {
    storedTranslators.push(translate);
  }
  function storedText(text) {
    if (language !== 'pl' || typeof text !== 'string' || !text) return text;
    for (const translate of storedTranslators) {
      const out = translate(text);
      if (typeof out === 'string' && out !== text) return out;
    }
    return text;
  }
  // The Polish noun form after a number: 1 miesiąc, 2–4 miesiące (but 12–14 miesięcy), 5 and more miesięcy; a
  // fraction takes the genitive singular (1,5 miesiąca), which is `fraction` or else `few`.
  function plural(n, one, few, many, fraction) {
    const a = Math.abs(n);
    if (!Number.isInteger(a)) return fraction !== undefined ? fraction : few;
    if (a === 1) return one;
    const d = a % 10, h = a % 100;
    return d >= 2 && d <= 4 && !(h >= 12 && h <= 14) ? few : many;
  }
  // Costs in words in the descriptions of choices (Z — 0.53): party resources and budget units without the
  // abbreviations R and B. form: 'nom' (2 jednostki), 'acc' (kosztuje 1 jednostkę) or 'gen' (wymaga 2 jednostek); a
  // fraction takes the genitive singular (0,5 jednostki). English: 1 resource, 2 resources; 1 budget unit.
  function units(n, kind, form) {
    // Z — 0.84/0.85: party money and budget units to 0.1.
    const value = Math.round(Number(n) * 10) / 10;
    const text = num(value);
    if (language !== 'pl') return text + (kind === 'budget' ? ' budget unit' : ' resource') + (value === 1 ? '' : 's');
    let word;
    if (!Number.isInteger(value)) word = 'jednostki';
    else if (form === 'gen') word = Math.abs(value) === 1 ? 'jednostki' : 'jednostek';
    else if (Math.abs(value) === 1) word = form === 'acc' ? 'jednostkę' : 'jednostka';
    else word = plural(value, 'jednostka', 'jednostki', 'jednostek');
    return text + ' ' + word + (kind === 'budget' ? ' budżetu' : ' środków');
  }
  // Z — 2.41 (D3): the price line of an option that uses the decision of the month: „Koszt: decyzja miesiąca. ”, „Koszt: 2 jednostki
  // środków i decyzja miesiąca. ”. An option that leaves the month free keeps „Koszt: 0 …”.
  function monthCost(n, kind) {
    const word = language === 'pl' ? 'decyzja miesiąca' : "the month's decision";
    return (language === 'pl' ? 'Koszt: ' : 'Cost: ') + (n > 0 ? units(n, kind, 'nom') + (language === 'pl' ? ' i ' : ' and ') : '') + word + '. ';
  }
  // A number for display (decision 6A): fixed digits, with a decimal comma in Polish.
  function num(value, digits) {
    const text = typeof digits === 'number' ? Number(value).toFixed(digits) : String(value);
    return language === 'pl' ? text.replace('.', ',') : text;
  }
  const MONTHS_EN = Object.freeze(['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December']);
  const MONTHS_PL = Object.freeze(['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień',
    'październik', 'listopad', 'grudzień']);
  const MONTHS_PL_GENITIVE = Object.freeze(['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia',
    'września', 'października', 'listopada', 'grudnia']);
  const MONTHS_PL_LOCATIVE = Object.freeze(['styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu', 'lipcu', 'sierpniu',
    'wrześniu', 'październiku', 'listopadzie', 'grudniu']);
  // 'March 1926' for a game time; in Polish the case the sentence needs: 'nom' marzec 1926 (the default), 'gen' (od)
  // marca 1926, 'loc' (w) marcu 1926.
  function monthYear(t, form) {
    const m = monthOf(t);
    if (language !== 'pl') return MONTHS_EN[m - 1] + ' ' + yearOf(t);
    const names = form === 'gen' ? MONTHS_PL_GENITIVE : form === 'loc' ? MONTHS_PL_LOCATIVE : MONTHS_PL;
    return names[m - 1] + ' ' + yearOf(t);
  }
  // 'November 1922' or 'listopad 1922' for an ISO month or day (YYYY-MM or YYYY-MM-DD); other text is returned unchanged.
  function monthText(iso) {
    const parts = String(iso || '').split('-').map(Number);
    if (parts.length < 2 || parts.slice(0, 2).some(x => !Number.isFinite(x))) return String(iso || '');
    return (language === 'pl' ? MONTHS_PL : MONTHS_EN)[parts[1] - 1] + ' ' + parts[0];
  }
  // '19 February 1928' or '19 lutego 1928' for an ISO date (YYYY-MM-DD); other text is returned unchanged.
  function dateText(iso) {
    const parts = String(iso || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(x => !Number.isFinite(x))) return String(iso || '');
    return parts[2] + ' ' + (language === 'pl' ? MONTHS_PL_GENITIVE : MONTHS_EN)[parts[1] - 1] + ' ' + parts[0];
  }

  return Object.freeze({
    SCHEMA_VERSION: SCHEMA_VERSION,
    BALANCE_ID: BALANCE_ID,
    SCENARIO_ID: SCENARIO_ID,
    OPENING_TIME: OPENING_TIME,
    OPENING_JULY_1922: OPENING_JULY_1922,
    applyOpening: applyOpening,
    FOUNDATION_DOMAINS: Object.freeze(FOUNDATION_DOMAINS.slice()),
    INSTITUTION_DOMAINS: Object.freeze(INSTITUTION_DOMAINS.concat(['ballots'])),
    GOVERNMENT_DOMAINS: Object.freeze(GOVERNMENT_DOMAINS.concat(NULLABLE_GOVERNMENT_DOMAINS)),
    ECONOMY_DOMAINS: Object.freeze(ECONOMY_DOMAINS.slice()),
    PARTY_DOMAINS: Object.freeze(PARTY_DOMAINS.slice()),
    UNION_DOMAINS: Object.freeze(UNION_DOMAINS.slice()),
    POLITICS_DOMAINS: Object.freeze(POLITICS_DOMAINS.slice()),
    COUP_PHASES: Object.freeze(COUP_PHASES.slice()),
    AUTHORITY_WEIGHTS: AUTHORITY_WEIGHTS,
    authorityFromLog: authorityFromLog,
    HAND_SIZE: HAND_SIZE,
    EVENT_DEFINITIONS: EVENT_DEFINITIONS,
    seedFromRandomState: seedFromRandomState,
    roll: roll,
    chapterNumber: chapterNumber,
    createFoundationState: createFoundationState,
    validateState: validateState,
    checkSave: checkSave,
    isSaveCompatible: isSaveCompatible,
    yearOf: yearOf,
    monthOf: monthOf,
    timeOf: timeOf,
    cooldownRemaining: cooldownRemaining,
    refreshMirrors: refreshMirrors,
    openingKeys: openingKeys,
    beginCardView: beginCardView,
    closeCard: closeCard,
    registerUrgentCard: registerUrgentCard,
    urgentCardIds: urgentCardIds,
    urgentCardActive: urgentCardActive,
    urgentCardDeck: urgentCardDeck,
    ordinaryHandOfDeck: ordinaryHandOfDeck,
    freeCardPages: freeCardPages,
    commitMainAction: commitMainAction,
    advisorStepPending: advisorStepPending,
    mainActionAvailable: mainActionAvailable,
    beginMonthSettlement: beginMonthSettlement,
    completeMonthSettlement: completeMonthSettlement,
    discardAvailable: discardAvailable,
    canDiscard: canDiscard,
    discardFromHand: discardFromHand,
    HAND_PER_DECK: HAND_PER_DECK,
    TIMED_CARDS: TIMED_CARDS,
    VISION_CARDS: VISION_CARDS,
    EVENT_CARDS: EVENT_CARDS,
    deckOfCard: deckOfCard,
    cardRest: cardRest,
    startCardRest: startCardRest,
    PARTY_REST_MONTHS: PARTY_REST_MONTHS,
    CARD_REST_MONTHS: CARD_REST_MONTHS,
    LINE_REST_MONTHS: LINE_REST_MONTHS,
    GOVT_REST_MONTHS: GOVT_REST_MONTHS,
    DISCARD_REST_MONTHS: DISCARD_REST_MONTHS,
    handOfDeck: handOfDeck,
    registerCardDeadline: registerCardDeadline,
    cardDeadline: cardDeadline,
    discardStatus: discardStatus,
    discardCard: discardCard,
    pickCard: pickCard, CARD_DRAW_WEIGHTS: CARD_DRAW_WEIGHTS,
    agendaItems: agendaItems,
    nextEvent: nextEvent,
    registerEventFilter: registerEventFilter, registerEventWait: registerEventWait, EVENTS_A_MONTH: EVENTS_A_MONTH, registerCardBlock: registerCardBlock, cardBlocked: cardBlocked,
    markEventEntered: markEventEntered,
    PROFILE_IDS: PROFILE_IDS,
    skipCard: skipCard,
    PROFILE_LINE: PROFILE_LINE,
    profileState: profileState,
    profileLineMatch: profileLineMatch,
    profileActive: profileActive,
    profileStage: profileStage,
    pairActive: pairActive,
    profileBonus: profileBonus,
    profileFactor: profileFactor,
    profileAdoptedAt: profileAdoptedAt,
    PROFILE_STAGE_MONTHS: PROFILE_STAGE_MONTHS,
    PROFILE_STAGE_CAP: PROFILE_STAGE_CAP,
    seedProfile: seedProfile,
    SHARP: SHARP,
    sharpAct: sharpAct,
    sharpPoints: sharpPoints,
    sharpLimit: sharpLimit,
    sharpOver: sharpOver,
    sharpWarning: sharpWarning,
    sharpMirrors: sharpMirrors,
    choiceKey: choiceKey,
    profileRefresh: profileRefresh,
    profileSettle: profileSettle,
    profileAnnounce: profileAnnounce,
    profileLineFeeds: profileLineFeeds,
    profileLineAmounts: profileLineAmounts,
    registerProfileHook: registerProfileHook,
    PROFILE_THRESHOLD: PROFILE_THRESHOLD,
    PROFILE_LOSS: PROFILE_LOSS,
    PROFILE_MAX: PROFILE_MAX,
    PROFILE_OPPOSITE: PROFILE_OPPOSITE,
    PROFILE_SCALES: PROFILE_SCALES,
    PROFILE_ALIAS: PROFILE_ALIAS,
    profileId: profileId,
    profileScale: profileScale,
    profileRead: profileRead,
    PROFILE_LINE_MONTHLY: PROFILE_LINE_MONTHLY,
    setLanguage: setLanguage,
    inLanguage: inLanguage,
    getLanguage: getLanguage,
    L: L,
    markEffectNumbers: markEffectNumbers,
    militiaWords: militiaWords, cardTitle: cardTitle,
    withoutEffectNumbers: withoutEffectNumbers,
    registerStoredText: registerStoredText,
    storedText: storedText,
    plural: plural,
    num: num,
    units: units,
    monthCost: monthCost,
    monthYear: monthYear,
    dateText: dateText,
    monthText: monthText,
    MONTHS_EN: MONTHS_EN,
    MONTHS_PL: MONTHS_PL,
    MONTHS_PL_GENITIVE: MONTHS_PL_GENITIVE,
    MONTHS_PL_LOCATIVE: MONTHS_PL_LOCATIVE,
  });
}));
