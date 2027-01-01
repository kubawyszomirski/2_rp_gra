'use strict';
// Z — 2.40 (the user's decisions J1 A, J2 A, J3 A of 30 XII 2026): one player for the whole game. A game is played in one run of the engine
// from July 1922 to the epilogue, through all four chapters, by one profile. A profile is three things:
//   - `base`: the strategy of chapter I (tests/helpers/strategies.js), played unchanged, so the chapter I of a whole game is the scripted
//     campaign of that strategy;
//   - `line`: the home line of PPS in chapters II–IV (LINES): its answers to the cards, the cabinets it looks for, its cards of the month;
//   - `foreign`: the foreign line (FOREIGN): the answers to the cards of foreign policy in every chapter and the yearly card of our premier.
// The two lines are separate, as home policy and foreign policy are in the game: any home line can be played with any foreign line.
// The player reads no hidden state to decide: it answers a card with the first open option of its list, as a human with a plan would.
//
// Z — 2.41 (B1–B5): the player plays the month from its hand. It answers every urgent card in the month it appears, then draws from the three
// decks, plays the card that fits the plan of its line best (tests/helpers/player-cards.js) and discards the ones that do not fit. Two lines
// more: `random` takes a random open option of every decision, and `good` looks ahead before each one (tests/helpers/player-ahead.js).
// How much of this a profile uses depends on its name:
//   - „N_C/parliamentary+none” (a strategy of chapter I named first): chapter I is exactly the scripted campaign of that strategy, as in
//     2.40 — the reference, from which the start of chapter II in the menu is built;
//   - „N_C” (the thirteen named profiles): the same chapter I, but the urgent cards are answered too (B1);
//   - „parliamentary+none”: the plan of the line in every chapter.
// The passive line keeps the first open option of every card and the organisational work of every month.
const dendry = require('./dendry.js');
const H = require('./strategies.js');
const cards = require('./player-cards.js');
const { P } = H;

const R = () => globalThis.PolishRules;
const chapterOf = S => R().chapterNumber(S);
const ym = H.ym;

// ---- The answers of the later chapters shared by every active line (PPS as it was: for the Republic, against the dictatorship and the right).
const LATER = {
  polish_chapter_two_government: ['opposition'],
  polish_chapter_two_president: ['own', 'first_last_blank', 'second_own', 'final_blank'],
  polish_chapter_two_legal: ['continue', 'crisis_call', 'crisis_support', 'crisis_opposition'],
  polish_speaker_election: ['daszynski', 'daszynski_c2', 'daszynski_l', 'daszynski_c3', 'own_c4', 'own_l4'],
  polish_list_agreement: ['centrolew_list', 'centrolew_left', 'dem_left', 'left_peasant', 'alone'],
  polish_event_mayday: ['own'],
  polish_event_pils_criticism: ['defend', 'camp_defend', 'reform'],
  polish_event_press_decree: ['counter'],
  polish_event_robotnik: ['blank'],
  polish_event_hromada: ['legality', 'l_legality', 'm_courts'],
  polish_event_landowners: ['condemn'],
  // Z — 2.41: a faction that wants the party on the side of the sanacja (or off the course of the line) is let go, as in 1928; with its
  // demand accepted in 1926–1935 a line of the opposition ended behind the cabinets of the sanacja.
  polish_event_faction_split: ['refuse'],
  polish_event_colonels: ['condemn'],
  polish_event_sanacja_amendment: ['reject'],
  polish_event_sanacja_confidence: ['condemn'],
  polish_event_sanacja_abuses: ['tribunal', 'committee'],
  polish_event_sanacja_demand: ['leave'],
  polish_event_sejm_sabres: ['defend', 'leave'],
  polish_event_shadow_ultimatum: ['reject'],
  polish_event_centrolew_congress: ['democracy'],
  polish_event_brest: ['protest'],
  polish_event_brest_trial: ['prison'],
  polish_event_lsi_congress: ['dictatorship'],
  polish_event_pacification: ['condemn'],
  polish_event_election_contest: ['defend'],
  polish_event_legal_amendment: ['against'],
  polish_event_legal_amnesty: ['no', 'no_prisoners'],
  polish_event_legal_arrests: ['protest'],
  polish_event_legal_benefit_cut: ['sejm'],
  polish_event_legal_coup_trial: ['open'],
  polish_event_legal_inquiry: ['committee'],
  polish_event_legal_kresy_schools: ['block', 'sejm'],
  polish_event_legal_numerus_clausus: ['block', 'sejm'],
  polish_event_legal_settlers: ['block', 'sejm'],
  polish_event_legal_pacification: ['m_stop', 'condemn'],
  polish_event_legal_president: ['nominate'],
  polish_event_legal_reckoning: ['defend'],
  polish_event_bereza: ['read', 'all', 'leave'],
  polish_event_constitution: ['walkout', 'against_leave', 'against'],
  polish_event_constitution_votes: ['refuse'],
  polish_event_constitution_second: ['accept'],
  polish_event_finance_crisis: ['people', 'rescue', 'back_no_cuts', 'protest', 'vote_against'],
  polish_event_industrial_pact: ['refuse'],
  polish_event_insurance: ['too_little'],
  polish_event_lsi_front: ['against'],
  polish_event_lsi_vienna: ['dictatorship'],
  polish_event_marriage_law: ['full'],
  polish_event_nameday: ['no_delegation'],
  polish_event_national_amendment: ['against'],
  polish_event_national_coup: ['defend', 'commit_both', 'commit_rail', 'commit_militia', 'commit_none'],
  polish_event_national_plot: ['arrest'],
  polish_event_minister_shot: ['court'],
  polish_event_owp_ban: ['equal', 'law'],
  polish_event_onr_ban: ['law'],
  polish_event_president_1933: ['absent'],
  polish_event_president_open: ['nominate'],
  polish_event_right_precedent: ['protest'],
  polish_event_right_rallies: ['militia', 'police'],
  polish_event_right_violence: ['condemn'],
  polish_event_right_election: ['observers'],
  polish_event_summary_courts: ['condemn', 'ordinary', 'leave', 'all'],
  polish_event_unemployed_committees: ['relief', 'nothing'],
  polish_event_university_squads: ['rally'],
  polish_event_young_nationalists: ['protest'],
  polish_event_peasant_unity: ['sl'],
  polish_event_revolution: ['stay'],
  polish_event_senate_return: ['override', 'accept'],
  polish_event_constituent: ['march'],
  polish_event_sanacja_minister: ['suspend'],
  polish_event_sanacja_people: ['trial'],
  polish_event_c4_law: ['boycott'],
  polish_event_c4_election38: ['boycott_again', 'run_again'],
  polish_event_c4_front: ['pact'],
  polish_event_c4_kpp: ['close'],
  polish_event_c4_strikes: ['small'],
  polish_event_c4_peasants: ['strike'],
  polish_event_c4_pogroms: ['strike'],
  polish_event_c4_benches: ['tur'],
  polish_event_c4_trial: ['condemn'],
  polish_event_c4_builds: ['support'],
  polish_event_c4_investments: ['support'],
  polish_event_c4_cop: ['public'],
  polish_event_c4_allies: ['peasants'],
  polish_event_c4_defence: ['peasants'],
  polish_event_c4_rod: ['appeal', 'pf_economic'],
  // Z — 2.46: the sanacja without a majority in the winter of 1931 and the memorandum for the President in the autumn of 1937.
  polish_event_sanacja_coalition: ['convince', 'aside'],
  polish_event_sanacja_yields: ['form'],
  polish_event_sejm_closed: ['assembly', 'quiet'],
  polish_event_c4_memorial: ['transition'],
  polish_event_c4_rod_ours: ['democrats', 'stay'],
  polish_event_c4_offer: ['stay'],
  polish_event_c4_protest: ['stay'],
  polish_event_c4_heirs: ['leave', 'part'],
  polish_event_c4_contact: ['aside'],
  polish_event_c4_fraud: ['protest'],
  polish_event_c4_jewish_laws: ['refuse'],
  polish_event_c4_kpp_pact: ['keep'],
  polish_event_moscow_money: ['refuse'],
  polish_event_spain_aid: ['collect'],
  // Z — 2.41: the events that had no answer and were answered with their first option.
  polish_event_c4_benches_ours: ['ban'],
  polish_event_c4_pogroms_ours: ['send'],
  polish_event_c4_peasants_ours: ['relief', 'wait'],
  polish_event_c4_right_law: ['strike', 'boycott'],
  polish_event_c4_army_coup: ['auto', 'stance', 'defend', 'commit_both', 'commit_rail', 'commit_militia', 'commit_none', 'close'],
  polish_event_civil_war: ['fight'],
  polish_event_soviet_peasants: ['land', 'wait'],
  polish_event_soviet_purge: ['defend'],
  polish_event_moscow_press: ['deny'],
  polish_event_state_money: ['admit', 'blame', 'deny'],
  // Z — 2.45: the strike of capital; a line of the workers sets the factories running or holds on (below).
  polish_event_factories_halt: ['settle', 'state', 'hold'],
  polish_event_moscow_councils: ['refuse'],
  polish_event_moscow_advisers: ['refuse'],
  polish_event_moscow_enemies: ['refuse'],
  polish_event_moscow_kolkhozes: ['refuse'],
  polish_event_moscow_east: ['refuse'],
  polish_event_moscow_centre: ['refuse'],
  polish_event_moscow_one_party: ['refuse'],
  polish_c3_partner_veto: ['gift', 'threat', 'give_up'],
};

// ---- The home lines of PPS in chapters II–IV.
// `cabinets`: the cabinets the line looks for, in order (the variants of the card of the formation); none of them possible — opposition.
// The answers to the urgent cards, the plan of the month and the ministries of each line are in tests/helpers/player-cards.js (2.41).
const LEFT_CABINETS = ['pps_majority', 'left_labour', 'sl_left', 'centre_left', 'left_minority'];
// Z — 2.46: also the broad cabinet where it needs no crisis: after Piłsudski gave way (1931) and after the free election of 1937.
const leftCabinets = ctx => (ctx && ctx.S.politics.broad_open ? ['pps_majority', 'broad_centre'].concat(LEFT_CABINETS.slice(1)) : LEFT_CABINETS);
const LINES = {
  // PPS as it went in history: against the sanacja from the autumn of 1926, Centrolew, Brześć, the boycott of 1935 and 1938.
  historical: {
    label: 'the historical line: opposition to the sanacja',
    events: {},
    cabinets: leftCabinets,
  },
  // The player who decides nothing: the first open option of every card, organisational work every month.
  passive: {
    label: 'the passive line: the first option of every card',
    passive: true,
    events: {},
    cabinets: () => [],
  },
  // Reforms in the Sejm and in coalition cabinets: PPS enters every cabinet it can, files its bills, defends the Republic by lawful means.
  parliamentary: {
    label: 'the parliamentary line: coalition cabinets and reforms',
    events: {
      polish_list_agreement: ['centrolew_list', 'dem_left', 'centrolew_early', 'left_peasant', 'centrolew_left', 'alone'],
      polish_event_finance_crisis: ['rescue', 'back_no_cuts', 'people', 'vote_against'],
      polish_event_industrial_pact: ['sign'],
      polish_event_insurance: ['good'],
      polish_event_constitution: ['against', 'against_leave'],
      polish_event_president_1933: ['rataj', 'ours'],
      polish_event_bereza: ['read', 'law', 'leave'],
      polish_event_summary_courts: ['ordinary', 'talks', 'leave', 'law'],
      polish_event_right_rallies: ['police', 'militia'],
      polish_event_right_violence: ['police', 'condemn'],
      polish_event_c4_law: ['run'],
      polish_event_c4_election38: ['run_now', 'run_again'],
      polish_event_c4_front: ['refuse'],
      polish_event_c4_allies: ['bloc', 'peasants'],
      polish_event_c4_defence: ['bloc', 'peasants'],
      polish_event_c4_rod_ours: ['all', 'democrats', 'stay'],
      polish_event_c4_offer: ['outside', 'stay'],
      polish_event_c4_protest: ['join', 'stay'],
      polish_event_c4_rod: ['premier', 'appeal', 'pf_economic'],
    },
    cabinets: () => ['pps_majority', 'left_labour', 'sl_left', 'centre_left', 'left_minority', 'broad_centre', 'skrzynski_broad', 'national_unity', 'centre'],
  },
  // The settlement with Piłsudski and his camp: PPS backs the Marshal, sits in the cabinets of the sanacja and takes what it is given.
  settlement: {
    label: 'the line of the settlement with the sanacja',
    events: {
      polish_chapter_two_government: ['enter', 'support'],
      polish_chapter_two_president: ['pilsudski', 'first_last_pilsudski', 'sanacja', 'final_sanacja'],
      polish_chapter_two_portfolios: ['labor', 'education', 'economic', 'justice', 'agriculture', 'finance'],
      polish_speaker_election: ['bartel_c2', 'switalski_c3', 'camp_c4', 'daszynski', 'daszynski_l', 'own_l4'],
      polish_list_agreement: ['camp_joint', 'bbwr_list', 'alone'],
      polish_event_pils_criticism: ['support', 'camp_support', 'reform'],
      polish_event_press_decree: ['abstain'],
      polish_event_robotnik: ['tone'],
      polish_event_hromada: ['silent', 'l_silent', 'm_courts'],
      polish_event_landowners: ['silent'],
      polish_event_faction_split: ['accept'],
      polish_event_colonels: ['enter', 'accept'],
      polish_event_sanacja_amendment: ['whole'],
      polish_event_sanacja_confidence: ['legal', 'tolerate'],
      polish_event_sanacja_abuses: ['silent'],
      polish_event_sanacja_demand: ['yield'],
      polish_event_sejm_sabres: ['with_pils', 'soften', 'compromise'],
      polish_event_shadow_ultimatum: ['yield', 'mediate'],
      polish_event_centrolew: ['without_agreement'],
      polish_event_brest_cabinet: ['silent'],
      polish_event_lsi_congress: ['defend'],
      polish_event_pacification: ['silent'],
      polish_event_bereza: ['read', 'agree', 'quiet'],
      polish_event_constitution: ['for', 'against'],
      polish_event_constitution_votes: ['accept'],
      polish_event_finance_crisis: ['back_rescue', 'rescue', 'nothing'],
      polish_event_industrial_pact: ['sign'],
      polish_event_insurance: ['good'],
      polish_event_lsi_vienna: ['silent'],
      polish_event_nameday: ['delegation', 'bouquet'],
      polish_event_owp_ban: ['support', 'law'],
      polish_event_president_1933: ['camp'],
      polish_event_summary_courts: ['agree', 'silent', 'introduce', 'quiet'],
      polish_event_sanacja_minister: ['agree'],
      polish_event_sanacja_people: ['amnesty'],
      polish_event_c4_law: ['run'],
      polish_event_c4_election38: ['run_now', 'run_again'],
      polish_event_c4_front: ['refuse'],
      polish_event_c4_strikes: ['restrain'],
      polish_event_c4_peasants: ['aside'],
      polish_event_c4_allies: ['alone'],
      polish_event_c4_defence: ['alone'],
      polish_event_c4_offer: ['join', 'pf_economic', 'outside'],
      polish_event_c4_heirs: ['accept', 'keep'],
      polish_event_c4_contact: ['talks'],
      polish_event_c4_trial: ['aside'],
      polish_event_sanacja_coalition: ['offer', 'pf_economic', 'aside'],
      polish_event_sejm_closed: ['quiet'],
    },
    hesitation: ['premier', 'hold'],
    cabinets: () => H_ALL_CABINETS,
  },
  // Mass organisations and the strike: the unions, the Milicja, strikes for political aims, and in the crisis the czyn rewolucyjny of PPS alone.
  strike: {
    label: 'the line of the mass organisations and the strike',
    events: {
      polish_event_mayday: ['guarded', 'own'],
      polish_event_sanacja_demand: ['resist', 'leave'],
      polish_event_factories_halt: ['hold', 'state', 'settle'],
      polish_event_sejm_sabres: ['street', 'defend'],
      polish_event_brest: ['strike', 'protest'],
      polish_event_legal_arrests: ['strike', 'protest'],
      polish_event_legal_benefit_cut: ['unions', 'sejm'],
      polish_event_legal_kresy_schools: ['street', 'sejm'],
      polish_event_legal_numerus_clausus: ['street', 'sejm'],
      polish_event_legal_settlers: ['street', 'sejm'],
      polish_event_legal_reckoning: ['protest', 'defend'],
      polish_event_finance_crisis: ['takeover', 'protest', 'people'],
      polish_event_national_amendment: ['protest', 'against'],
      polish_event_right_precedent: ['strike', 'protest'],
      polish_event_right_violence: ['militia', 'condemn'],
      polish_event_university_squads: ['defence', 'rally'],
      polish_event_young_nationalists: ['defend', 'protest'],
      polish_event_unemployed_committees: ['relief', 'join'],
      polish_event_revolution: ['alone', 'stay'],
      polish_event_war_vision: ['people', 'democracy'],
      polish_event_war_volunteers: ['accept'],
      polish_event_war_ask_moscow: ['alone'],
      polish_event_war_kpp_join: ['refuse'],
      polish_event_war_factories: ['control'],
      polish_event_war_hunger: ['rations'],
      polish_event_war_terror: ['ban', 'prison'],
      polish_event_war_amnesty: ['counter'],
      polish_event_war_moscow: ['refuse'],
      polish_event_c4_strikes: ['wide', 'small'],
      polish_event_c4_fraud: ['strike', 'protest'],
      polish_event_army_people: ['arm', 'battalions', 'train', 'propose'],
      polish_c3_partner_veto: ['threat', 'gift', 'leave'],
      polish_event_sejm_closed: ['strike', 'assembly', 'quiet'],
      polish_event_c4_memorial: ['election'],
    },
    hesitation: ['hold'],
    cabinets: leftCabinets,
  },
  // The front with the communists: joint marches and lists, the Milicja, and in the crisis the czyn rewolucyjny together with the KPP.
  front: {
    label: 'the line of the front with the communists',
    events: {
      polish_event_kpp_letter: ['joint', 'own_terms'],
      polish_event_mayday: ['joint', 'own'],
      polish_event_factories_halt: ['state', 'hold', 'settle'],
      polish_list_agreement: ['popular_front', 'centrolew_left', 'left_peasant', 'alone'],
      polish_event_hromada: ['hromada', 'l_hromada', 'm_release'],
      polish_event_brest: ['strike', 'protest'],
      polish_event_legal_arrests: ['strike', 'protest'],
      polish_event_legal_amnesty: ['no', 'yes_prisoners'],
      polish_event_centrolew: ['left', 'withdraw_left', 'without_agreement'],
      polish_event_centrolew_congress: ['dictatorship', 'social'],
      polish_event_lsi_congress: ['fascism'],
      polish_event_lsi_vienna: ['fascism'],
      polish_event_lsi_front: ['for'],
      polish_event_bereza: ['read', 'all', 'leave'],
      polish_event_summary_courts: ['all', 'condemn', 'ordinary'],
      polish_event_finance_crisis: ['takeover', 'protest', 'people'],
      polish_event_unemployed_committees: ['join', 'relief'],
      polish_event_university_squads: ['defence', 'rally'],
      polish_event_young_nationalists: ['defend', 'protest'],
      polish_event_right_violence: ['militia', 'condemn'],
      polish_event_revolution: ['kpp', 'alone', 'stay'],
      polish_event_war_vision: ['councils', 'people'],
      polish_event_war_volunteers: ['accept'],
      polish_event_war_ask_moscow: ['ask'],
      polish_event_war_kpp_join: ['accept'],
      polish_event_war_factories: ['takeover'],
      polish_event_war_hunger: ['rations'],
      polish_event_war_terror: ['prison', 'ban'],
      polish_event_war_amnesty: ['counter'],
      polish_event_war_moscow: ['accept'],
      polish_event_c4_front: ['front', 'pact'],
      polish_event_c4_kpp: ['accept'],
      polish_event_c4_strikes: ['wide', 'small'],
      polish_event_c4_fraud: ['strike', 'protest'],
      polish_event_c4_kpp_amnesty: ['full', 'partial'],
      polish_event_c4_kpp_industry: ['councils', 'state'],
      polish_event_c4_kpp_posts: ['labor', 'economic'],
      polish_event_c4_kpp_spain: ['open', 'blind'],
      polish_event_c4_kpp_purge: ['keep'],
      polish_event_c4_kpp_alarm: ['answer'],
      polish_event_army_people: ['arm', 'battalions', 'train', 'propose'],
      polish_c3_partner_veto: ['threat', 'gift', 'leave'],
      polish_event_civil_war: ['fight'],
      polish_event_sejm_closed: ['strike', 'assembly', 'quiet'],
      polish_event_c4_memorial: ['resign'],
    },
    hesitation: ['hold'],
    cabinets: () => ['workers_front', 'united_left', 'pps_majority', 'left_labour', 'sl_left', 'left_minority', 'centre_left'],
  },
  // The alliance with the peasants: joint lists and campaigns for the land, Centrolew, the peasant strike of 1937, cabinets with the ludowcy.
  peasant: {
    label: 'the line of the alliance with the peasants',
    events: {
      polish_list_agreement: ['sl_left', 'centrolew_list', 'centrolew_early', 'left_peasant', 'dem_left', 'alone'],
      polish_speaker_election: ['rataj', 'rataj_c2', 'rataj_l', 'rataj_l4', 'daszynski_c3', 'own_c4'],
      polish_event_centrolew: ['broad', 'withdraw_broad', 'left', 'withdraw_left', 'without_agreement'],
      polish_event_centrolew_congress: ['social', 'democracy'],
      polish_event_president_1933: ['rataj', 'ours'],
      polish_event_peasant_unity: ['sl'],
      polish_event_finance_crisis: ['people', 'back_no_cuts', 'protest'],
      polish_event_c4_law: ['boycott'],
      polish_event_c4_peasants: ['strike'],
      polish_event_c4_allies: ['peasants', 'bloc'],
      polish_event_c4_defence: ['peasants', 'bloc'],
      polish_event_c4_election38: ['run_now', 'boycott_again'],
      polish_event_c4_rod: ['premier', 'appeal', 'pf_economic'],
    },
    hesitation: ['premier', 'ministries', 'hold'],
    cabinets: () => ['sl_left', 'centre_left', 'left_labour', 'pps_majority', 'left_minority', 'broad_centre'],
  },
  // Z — 2.41 (B4): the player without a plan: a random open option of every decision, a random card of the hand every month, a random cabinet.
  random: {
    label: 'the random player',
    random: true,
    events: {},
    cabinets: () => H_ALL_CABINETS,
  },
  // Z — 2.41 (B5): the good player: before each decision it plays every option on for some months in a copy of the game and takes the best.
  good: {
    label: 'the good player: a look ahead before every decision',
    good: true,
    events: {},
    cabinets: () => H_ALL_CABINETS,
  },
};
const H_ALL_CABINETS = ['pps_majority', 'left_labour', 'sl_left', 'centre_left', 'left_minority', 'broad_centre', 'skrzynski_broad', 'national_unity', 'centre', 'expert'];

// ---- The foreign lines. The answers hold in every chapter; each list names the option of our premier, of a partner in a cabinet and of the
// opposition, and the first open one is taken. `card`: the options of the yearly card of our premier, in order.
const FOREIGN = {
  // The course of history: the answers of the scripted strategies (PASSIVE_EVENTS), no card of our premier.
  none: { label: 'no foreign line: the historical course', events: {}, card: [] },
  // The West: the alliance with France kept alive, arms, a firm answer to Hitler.
  france: {
    label: 'the alliance with France and a firm answer to Hitler',
    events: {
      polish_event_locarno: ['reject', 'refuse'],
      polish_event_berlin_declaration: ['refuse', 'persuade', 'criticise', 'seen'],
      polish_event_eastern_pact: ['join', 'persuade', 'leave'],
      polish_event_minorities_treaty: ['keep', 'persuade', 'leave'],
      polish_event_french_loan: ['arms'],
      polish_event_kowno: ['talks', 'persuade', 'leave'],
      polish_event_zaolzie: ['talks', 'persuade', 'condemn', 'leave'],
      polish_event_hitler_demands: ['tell', 'persuade', 'reveal', 'demand'],
      polish_event_pomerania_demand: ['refuse', 'demand', 'leave'],
      polish_event_gdansk_ceded: ['strike', 'protest'],
      polish_event_pomerania_ceded: ['strike', 'protest'],
      polish_event_pact_strike: ['strike'],
      polish_event_pact_officers: ['promise'],
      polish_event_army_money: ['air', 'tanks'],
      polish_event_army_command: ['fronts', 'persuade', 'leave'],
      polish_event_army_people: ['battalions', 'propose', 'aside'],
      polish_event_army_plan: ['line', 'persuade', 'leave'],
      polish_event_paris_talks: ['condition', 'accept'],
      polish_event_passage: ['refuse', 'leave'],
      polish_event_last_days: ['mobilise', 'wait', 'seen'],
    },
    card: ['france', 'trade'],
  },
  // Prague: the alliance with Czechoslovakia, prepared from 1925.
  prague: {
    label: 'the alliance with Czechoslovakia',
    events: {
      polish_event_benes: ['alliance', 'persuade', 'sign', 'leave'],
      polish_event_prague_staffs: ['plan', 'persuade', 'intelligence', 'leave'],
      polish_event_prague_friendship: ['sign', 'persuade', 'leave'],
      polish_event_berlin_declaration: ['refuse', 'persuade', 'criticise', 'seen'],
      polish_event_olza: ['sign'],
      polish_event_prague_alliance: ['accept', 'persuade', 'leave'],
      polish_event_prague_call: ['mobilise', 'persuade', 'support', 'leave'],
      polish_event_kowno: ['talks', 'persuade', 'leave'],
      polish_event_zaolzie: ['talks', 'persuade', 'condemn', 'leave'],
      polish_event_hitler_demands: ['tell', 'persuade', 'reveal', 'demand'],
      polish_event_pomerania_demand: ['refuse', 'demand', 'leave'],
      polish_event_gdansk_ceded: ['strike', 'protest'],
      polish_event_pomerania_ceded: ['strike', 'protest'],
      polish_event_french_loan: ['arms'],
      polish_event_army_money: ['tanks', 'air'],
      polish_event_army_command: ['staffs', 'persuade', 'leave'],
      polish_event_army_people: ['battalions', 'propose', 'aside'],
      polish_event_army_plan: ['line', 'persuade', 'leave'],
      polish_event_last_days: ['mobilise', 'wait', 'seen'],
    },
    card: ['prague', 'france', 'trade'],
  },
  // Moscow: the pacts with the Soviet Union, up to the alliance and what it brings.
  moscow: {
    label: 'the alliance with the Soviet Union',
    events: {
      polish_event_moscow_pact: ['sign', 'seen'],
      polish_event_eastern_pact: ['join', 'persuade', 'leave'],
      polish_event_berlin_declaration: ['refuse', 'persuade', 'criticise', 'seen'],
      polish_event_spain_arms: ['open', 'quiet'],
      polish_event_c4_kpp_pact: ['sign', 'keep'],
      polish_event_comintern: ['join', 'refuse'],
      polish_event_soviet_air: ['accept', 'planes'],
      polish_event_soviet_garrisons: ['accept', 'refuse'],
      polish_event_soviet_coup: ['defend'],
      polish_event_moscow_money: ['accept'],
      polish_event_moscow_councils: ['yield'],
      polish_event_moscow_advisers: ['yield'],
      polish_event_moscow_kolkhozes: ['refuse'],
      polish_event_moscow_east: ['yield'],
      polish_event_passage: ['agree', 'persuade', 'leave'],
      polish_event_hitler_demands: ['tell', 'persuade', 'reveal', 'demand'],
      polish_event_pomerania_demand: ['refuse', 'demand', 'leave'],
      polish_event_kowno: ['talks', 'persuade', 'leave'],
      polish_event_zaolzie: ['talks', 'persuade', 'condemn', 'leave'],
      polish_event_army_people: ['arm', 'battalions', 'train', 'propose'],
      polish_event_last_days: ['mobilise', 'wait', 'seen'],
    },
    card: ['mutual', 'moscow', 'trade'],
  },
  // Peace at any price: the declaration with Berlin, the demands of Hitler accepted, no money for the army.
  peace: {
    label: 'peace at any price',
    events: {
      polish_event_berlin_declaration: ['sign', 'leave', 'silent', 'seen'],
      polish_event_eastern_pact: ['refuse', 'leave'],
      polish_event_zaolzie: ['talks', 'leave', 'condemn'],
      polish_event_kowno: ['talks', 'leave'],
      polish_event_hitler_demands: ['accept', 'keep', 'stay'],
      polish_event_gdansk_ceded: ['accept'],
      polish_event_pomerania_demand: ['cede', 'stay'],
      polish_event_pomerania_ceded: ['accept'],
      polish_event_pact: ['club'],
      polish_event_pact_strike: ['refuse'],
      polish_event_pact_officers: ['refuse'],
      polish_event_french_loan: ['factories'],
      polish_event_army_money: ['none'],
      polish_event_army_command: ['leave'],
      polish_event_army_people: ['none', 'aside'],
      polish_event_army_plan: ['border', 'leave'],
      polish_event_prague_alliance: ['refuse', 'leave'],
      polish_event_prague_call: ['refuse', 'leave', 'wait'],
      polish_event_last_days: ['wait', 'seen'],
    },
    card: ['trade'],
  },
};

// ---- The profiles: a strategy of chapter I, a home line and a foreign line. The first thirteen keep the names of the strategies of chapter I
// (their chapter I is the scripted campaign of that strategy); the others are the same lines with a foreign line of their own.
const PROFILES = {
  N_A: { base: 'N_A', line: 'passive', foreign: 'none' },
  N_B: { base: 'N_B', line: 'historical', foreign: 'none' },
  N_C: { base: 'N_C', line: 'parliamentary', foreign: 'none' },
  N_H: { base: 'N_H', line: 'historical', foreign: 'none' },
  passive_opening: { base: 'passive_opening', line: 'passive', foreign: 'none' },
  election_campaign: { base: 'election_campaign', line: 'peasant', foreign: 'none' },
  permanent_opposition: { base: 'permanent_opposition', line: 'strike', foreign: 'none' },
  formal_coalition: { base: 'formal_coalition', line: 'parliamentary', foreign: 'none' },
  stabilization_protections: { base: 'stabilization_protections', line: 'settlement', foreign: 'none' },
  active_employment: { base: 'active_employment', line: 'parliamentary', foreign: 'none' },
  mass_organizations: { base: 'mass_organizations', line: 'front', foreign: 'none' },
  prepared_mediation: { base: 'prepared_mediation', line: 'settlement', foreign: 'none' },
  constitutional_defense: { base: 'constitutional_defense', line: 'parliamentary', foreign: 'none' },
};
const BASE_OF_LINE = { random: 'N_H', good: 'N_H', historical: 'N_H', passive: 'N_A', parliamentary: 'N_C', settlement: 'N_H', strike: 'mass_organizations', front: 'mass_organizations',
  peasant: 'election_campaign' };
// Any pair of a home line and a foreign line: „parliamentary+prague”; a strategy of chapter I may be named first: „N_C/parliamentary+prague”.
function profileOf(id) {
  if (PROFILES[id]) return Object.assign({ id }, PROFILES[id]);
  const m = /^(?:([A-Za-z_]+)\/)?([a-z]+)\+([a-z]+)$/.exec(id);
  if (!m || !LINES[m[2]] || !FOREIGN[m[3]] || (m[1] && !H.STRATEGIES[m[1]])) throw new Error('unknown profile ' + id);
  return { id, base: m[1] || BASE_OF_LINE[m[2]], line: m[2], foreign: m[3] };
}

// Z — 2.41 (B6): the seeds of a profile that no other profile uses: a range of a thousand for each, the same in every release as long as new lines
// and new foreign lines are added at the end of their tables.
function ownSeeds(id, n) {
  if (!(n >= 1 && n <= 1000)) throw new Error('a profile has at most a thousand seeds of its own');
  const p = profileOf(id), named = Object.keys(PROFILES).indexOf(id);
  const pair = 20 + 20 * Object.keys(LINES).indexOf(p.line) + Object.keys(FOREIGN).indexOf(p.foreign);
  const place = named >= 0 ? named : pair + (id.includes('/') ? 500 * (1 + Object.keys(H.STRATEGIES).indexOf(p.base)) : 0);
  return Array.from({ length: n }, (_, i) => 10001 + 1000 * place + i);
}

// How a profile plays chapter I (see the head of this file): 'script' — the scripted campaign alone; 'named' — the same with the urgent cards;
// 'plan' — the plan of its line.
const modeOf = profile => (String(profile.id).includes('/') ? 'script' : PROFILES[profile.id] ? 'named' : 'plan');

// The strategy of one game: the strategy of chapter I in chapter I, the home line after it, the foreign line throughout.
function strategyOf(profile, engine) {
  const base = H.STRATEGIES[profile.base], line = LINES[profile.line], foreign = FOREIGN[profile.foreign], mode = modeOf(profile);
  const S = engine.state.qualities.S;
  // Z — 2.41 (B1): the answers to the urgent cards of the line; in the chapter I of a named profile only where its strategy has none.
  const urgent = line.passive ? {} : cards.urgentOf(profile.line);
  const one = line.passive || mode === 'script' ? Object.assign({}, base.events, foreign.events) :
    mode === 'named' ? Object.assign({}, urgent, base.events, foreign.events) :
      Object.assign({}, base.events, urgent, line.events, foreign.events);
  const rest = line.passive ? Object.assign({}, base.events, foreign.events) : Object.assign({}, base.events, LATER, urgent, line.events, foreign.events);
  // The yearly card of our premier, when it is on the page (the plan of the active lines has it among its cards).
  const card = () => foreign.card.map(o => ['polish_gov_foreign', 'polish_gov_foreign.' + o]);
  const strat = {
    id: profile.id, label: base.label + '; ' + line.label + '; ' + foreign.label, mode, line: profile.line,
    formation(ctx) {
      if (chapterOf(S) === 1 && mode !== 'plan') return base.formation(ctx);
      const offer = laterOffer(engine, strat);
      // Without a cabinet of its line PPS does in chapter I what its strategy does (the toleration of a cabinet of experts).
      return offer.mode === 'opposition' && chapterOf(S) === 1 ? base.formation(ctx) : offer;
    },
    free: ctx => (chapterOf(S) === 1 ? base.free(ctx) : []),
    month: ctx => card().concat(chapterOf(S) === 1 ? base.month(ctx) : H.plan.base(ctx)),
    // PPS entered the cabinet of Skrzyński in November 1925, and so does the historical line.
    cabinets: ctx => line.cabinets(ctx).concat(profile.line === 'historical' && chapterOf(S) === 1 ? ['skrzynski_broad'] : []),
    // The plan of the month from the hand (2.41, B2), with the yearly card of the foreign line of our premier.
    plan: line.passive ? null : Object.assign({}, cards.planOf(profile.line), foreign.card.length ? { polish_gov_foreign: { w: 9, options: foreign.card.slice() } } : {}),
    ministries: cards.ministriesOf(profile.line),
    // Z — 2.46: the answer to a partner that fears our prime minister; the random player answers in turn (laterOffer).
    hesitation: line.hesitation, random: !!line.random,
  };
  Object.defineProperty(strat, 'events', { enumerable: true, get: () => (chapterOf(S) === 1 ? one : rest) });
  return strat;
}

// Z — 2.41 (B3): the ministries of the line in the cabinet being formed: two or three of them, as many as PPS has the influence for and the
// partners accept; without a choice of ministries, or when no other set is accepted, the default of the card (null).
function claimOf(Q, ministries, most = 3) {
  const G = globalThis.PolishGovernment, draft = Q.S.negotiation.draft;
  if (draft.pps_mode !== 'member' || !G.formationSteps(Q).portfolios) return null;
  const before = (draft.portfolio_claim || []).slice();
  const accepted = () => { const r = G.assessDraft(Q).pps_offer; return !!r && r.accepted; };
  let claim = [];
  for (const key of ministries) {
    if (claim.length >= most) break;
    G.setDraft(Q, 'portfolio_claim', claim.slice());
    const status = G.portfolioStatus(Q, key);
    if (!status || !status.available || status.held) continue;
    G.setDraft(Q, 'portfolio_claim', claim.concat([key]));
    if (accepted()) claim = claim.concat([key]);
  }
  G.setDraft(Q, 'portfolio_claim', claim.length ? claim.slice() : before);
  return claim.length ? claim : null;
}

// The formation of a cabinet by a line: the first cabinet of the line that is possible and that its partners accept, with its ministries;
// otherwise opposition.
function laterOffer(engine, strat) {
  const Q = engine.state.qualities, G = globalThis.PolishGovernment, neg = Q.S.negotiation;
  if (!neg || neg.phase !== 'draft') return { mode: 'opposition' };
  for (const id of strat.cabinets(H.context(engine))) {
    if (!G.variantStatus(Q, id).available) continue;
    G.chooseVariant(Q, id);
    let record = G.assessDraft(Q).pps_offer;
    // Z — 2.46: an offer that fails asks the minorities for their support, as a player would (the draft keeps the switch).
    if (record && !record.accepted && G.CONFIGURATIONS[id].minority_support) {
      G.setDraft(Q, 'seek_minority_support', true);
      record = G.assessDraft(Q).pps_offer;
      if (!record || !record.accepted) G.setDraft(Q, 'seek_minority_support', false);
    }
    if (!record || !record.accepted) continue;
    const claim = claimOf(Q, strat.ministries);
    // Z — 2.46: what the line answers a partner that fears our prime minister; the random player takes one of the answers in turn.
    const all = ['ministries', 'premier', 'hold'], n = Q.time % 3;
    const hesitation = strat.random ? all.slice(n).concat(all.slice(0, n)) : strat.hesitation || all;
    return Object.assign({ configuration: id, mode: 'member', hesitation }, claim ? { claim } : {});
  }
  G.chooseVariant(Q, 'opposition');
  return { mode: 'opposition' };
}
function formLater(engine, strat) {
  if (engine.state.sceneId === 'sejm_election.government' && !H.pick(engine, 'polish_cabinet_formation')) return false;
  if (engine.state.sceneId !== 'polish_cabinet_formation') return false;
  return H.form(engine, strat.formation(H.context(engine)) || { mode: 'opposition' }) || H.form(engine, { mode: 'opposition' });
}

// ---- What a game leaves behind.
const flat = x => (Array.isArray(x) ? x.map(flat).join(' ') : x && typeof x === 'object' ? flat(x.content || x.text || '') : String(x === undefined || x === null ? '' : x))
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
function snapshot(Q) {
  const S = Q.S, c = S.cabinet, F = S.foreign || {}, prof = R().profileState ? R().profileState(S) : null;
  const seats = Object.fromEntries((S.parliament.clubs || []).map(x => [x.id, x.seats]));
  const round = (x, n = 1) => (typeof x === 'number' ? Math.round(x * n) / n : x === undefined ? null : x);
  return {
    date: ym(Q.time), chapter: chapterOf(S), reason: S.chapter.reason || null,
    cabinet: c ? { pm: c.pm_name, party: c.party, config: c.configuration_id, pps_mode: c.pps_mode, status: c.status, sanacja: !!c.sanacja, imposed: c.imposed || null } : null,
    seats, pps_seats: seats.pps || 0, poll: round(100 * (Q.pps_normalized || 0), 10),
    democracy: round(S.politics.democracy), violence: round(S.politics.violence), authority: round(S.politics.parliament_authority),
    cash: round(S.party_orgs.cash, 10), militia: { stage: S.militia.stage, strength: S.militia.strength, banned: !!S.militia.banned },
    unions: Object.fromEntries(Object.keys(S.unions || {}).map(u => [u, round(S.unions[u].reach)])),
    characteristics: prof ? (prof.adopted || []).map(a => a.id) : [],
    relations: Object.fromEntries(Object.keys(S.actors.relations || {}).map(k => [k, round(S.actors.relations[k])])),
    laws: Object.values(S.projects || {}).filter(p => ['operating', 'completed', 'enacted'].includes(p.status)).map(p => p.type).sort(),
    foreign: { west: F.west, army: F.army, prague: F.prague, moscow: F.moscow, berlin: F.berlin, prague_offer: !!F.prague_offer, prague_plan: !!F.prague_plan,
      prague_friendship: !!F.prague_friendship },
    // The fields the comparison of the scripted campaigns of chapter I kept (the cabinets, the outcome of the coup, democracy, the polls of PPS).
    cabinets: S.history.cabinets.concat(c ? [c] : []).map(x => x.pm_name + ':' + (x.formed_at ? ym(x.formed_at) : null) + ':' + (x.end_reason || x.fall_reason || null)).join(' | '),
    outcome: S.coup ? S.coup.outcome : null, democracy_exact: round(S.politics.democracy, 100), pps_votes: Q.pps_votes,
  };
}
// What the passage to the next chapter changes in the state: the paths whose values differ before and after it.
const SKIP = /^(rng|history|turn|events|chapter|meta|cooldowns)$/;
function changes(a, b, path, out) {
  if (out.length >= 300 || a === b) return out;
  const ta = a === null ? 'null' : Array.isArray(a) ? 'array' : typeof a, tb = b === null ? 'null' : Array.isArray(b) ? 'array' : typeof b;
  if (ta === 'object' && tb === 'object') {
    for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) if (path || !SKIP.test(k)) changes(a[k], b[k], path ? path + '.' + k : k, out);
    return out;
  }
  const show = x => { const s = JSON.stringify(x === undefined ? null : x); return s.length > 60 ? s.slice(0, 57) + '…' : s; };
  if (ta === 'array' && tb === 'array') {
    // A list of records with names (the clubs of the Sejm) is compared record by record.
    const named = list => list.length > 0 && list.every(x => x && typeof x === 'object' && typeof x.id === 'string');
    if (named(a) && named(b)) return changes(Object.fromEntries(a.map(x => [x.id, x])), Object.fromEntries(b.map(x => [x.id, x])), path, out);
    if (JSON.stringify(a) !== JSON.stringify(b)) out.push({ path, from: '[' + a.length + ']', to: '[' + b.length + ']' });
    return out;
  }
  if (ta === 'number' && tb === 'number' && Math.abs(a - b) < 1e-9) return out;
  out.push({ path, from: show(a), to: show(b) });
  return out;
}

// What a displayed text must not hold: an unfilled place of a sentence in any language, and in the Polish game words of English.
// Z — 2.41: an insertion of an empty text is displayed as a lone „0” after a sentence.
const FLAGS = [['unfilled', /undefined|\bNaN\b|\[\+|\+\]|\[\?|\?\]|\bnull\b|\bpl_[a-z0-9_]+|\{\{|\}\}|\[object/],
  ['zero', /[.!?”)]\s+0(?=\s*(?:$|<|\p{Lu}))/u]];
const FLAGS_PL = FLAGS.concat([['english', /(?<!\p{L})(the|and|of|with|for|is|are|were|has|have|will|not|from|this|that|which|their|cabinet|government)(?!\p{L})/iu]]);
// The pages that are no card: the month page, the reports and openings of the chapters, the formation, the elections.
const NAV = /^(main|root|post_event|polish_event_router|polish_opening_state|polish_cabinet_formation|polish_chapter_report|polish_chapter_two|polish_chapter_two_start|polish_chapter_two_opening|polish_chapter_two_bilans|polish_chapter_three|polish_chapter_four|polish_party_agenda|sejm_election|polish_speaker_election|polish_presidential_sequence)$/;
// The cards that come to the player by themselves (the events of a month), counted for the months with more than three of them.
const CARD = /^(polish_event_|polish_followup_|polish_list_agreement$|polish_chapter_two_(government|president|legal)$)/;
const PAGES = /^(polish_chapter_report|polish_chapter_two|polish_chapter_two_start|polish_chapter_two_opening|polish_chapter_two_bilans|polish_chapter_three|polish_chapter_four)/;

// ---- The moves of one player (2.41): the urgent cards, the month from the hand, the answers to the pages. The same player plays the real game
// and, for the good player, the copies of its look ahead.
// An option that decides nothing: it closes the card or goes back to the page before.
const CLOSER = /(^|\.)(easy_discard|cancel_advisor_action|cancel|back|later)$/;
const DECKS = ['main.party', 'main.govt', 'main.parliament'];
// The urgent cards the scripted months of chapter I (playMonth) open by themselves.
const SCRIPTED_URGENT = new Set(['polish_initiative_vote', 'polish_constitution_vote', 'polish_strike_offer', 'polish_gov_strike', 'polish_gov_right_protests',
  'polish_gov_budget_cuts', 'polish_union_agenda']);
const HAND = { perDeck: 2, rounds: 3, free: 8, organize: 1 / 3 };
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };
// What a player remembers of its game: how often and when it played each card of the decks, the urgent cards it answered, the option that used
// each month, the organisational months, the months in which nothing of the plan was open.
const newLog = () => ({ deck: {}, last: {}, urgent: {}, options: {}, months: [], organize: 0, fallback: 0, formed: -99, option: null });
// The generator of the random player: its own numbers, never those of the game.
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createPlayer(engine, profile, { log = newLog(), random = null, look = null } = {}) {
  const Q = engine.state.qualities, S = Q.S, strat = strategyOf(profile, engine), line = LINES[profile.line];
  const used = new Set(), scripted = () => !strat.plan || (chapterOf(S) === 1 && strat.mode !== 'plan');
  let M = null;
  const month = () => {
    if (!M || M.t !== Q.time) {
      if (M && !M.scripted) {
        log.months.push(M.taken || null);
        if (M.taken && cards.ORGANIZE.test(M.taken)) log.organize++;
      }
      M = { t: Q.time, tried: new Set(), blocked: new Set(), urgent: new Set(), rounds: 0, free: 0, taken: null, scripted: scripted(), visits: {}, seen: {} };
    }
    return M;
  };
  const hand = () => engine.state.currentHands.main || [];
  const open = () => H.options(engine).filter(o => o.ok && o.id);
  const decisions = () => open().filter(o => !CLOSER.test(o.id));
  // Closes the open card without a decision; a card that cannot be closed gets its first option.
  function close() {
    if (engine.state.sceneId === 'main') return;
    if (!H.pick(engine, 'easy_discard') && !H.pick(engine, 'cancel_advisor_action')) {
      const first = open()[0];
      if (first && first.id !== 'root') engine.choose(first.i); else engine.goToScene('main');
    }
  }

  // B1: the next urgent card of the hand not answered this month.
  function nextUrgent(skip) {
    const card = hand().find(c => c.urgent && !month().urgent.has(c.id) && engine.game.scenes[c.id] && !(skip && skip.has(c.id)));
    if (!card) return false;
    month().urgent.add(card.id);
    bump(log.urgent, card.id);
    engine.playCard(card.id);
    return true;
  }

  // The cards of the hand that can be played now: not urgent, not tried this month, still open.
  const inHand = () => hand().filter(c => !c.urgent && !month().tried.has(c.id) && engine.game.scenes[c.id] &&
    (!engine.game.scenes[c.id].viewIf || engine._runPredicate(engine.game.scenes[c.id].viewIf, true)));
  function drawHand() {
    for (const deck of DECKS) for (let n = 0; n < HAND.perDeck; n++) { const card = engine.drawCard(deck); if (!card || !card.id) break; }
  }
  const discard = ids => {
    let n = 0;
    for (const id of ids) if (R().discardStatus(Q, engine.state, id).available) { R().discardCard(Q, engine.state, id); n++; }
    return n;
  };
  // Takes one option of the open card: „a>b” — a tick of the card first; a name without a dot belongs to the card.
  const full = (card, o) => (o.includes('.') ? o : card + '.' + o);
  const optionOpen = (card, o) => { const first = o.split('>'); return open().some(x => x.id === full(card, first[0])) || (first.length > 1 && open().some(x => x.id === full(card, first[first.length - 1]))); };
  function takeOption(card, o) {
    const steps = o.split('>'), last = steps.pop();
    for (const step of steps) H.pick(engine, full(card, step));
    if (!H.pick(engine, full(card, last))) {
      // Z — 2.45: back from the inner page of the card (the taxes), so the next option of the list can be tried.
      if (steps.length) H.pick(engine, full(card, 'taxes_back'));
      return false;
    }
    played(card, full(card, last));
    return true;
  }
  function played(card, option) {
    bump(log.deck, card);
    bump(log.options, option);
    log.last[card] = month().t;
    month().taken = option;
    log.option = option;
    month().free++;
  }
  // B2: the same action never three months in a row, and the organisational work in at most a third of the months.
  function blocked(card, o) {
    const id = full(card, o.split('>').pop()), n = log.months.length;
    if (n >= 2 && log.months[n - 1] === id && log.months[n - 2] === id) return true;
    return cards.ORGANIZE.test(id) && log.organize + 1 > HAND.organize * (n + 1);
  }
  // The options of a card in the order of this turn: the crisis step first, then — in turns — the next one of the list.
  function ordered(card) {
    const entry = strat.plan[card], list = entry.options, lead = entry.lead ? entry.lead(Q) : [];
    if (!entry.turn) return lead.concat(list);
    const rest = list.filter(o => o !== 'crisis_step'), k = (log.deck[card] || 0) % rest.length;
    return lead.concat(list.filter(o => o === 'crisis_step'), rest.slice(k), rest.slice(0, k));
  }
  const fits = card => !!strat.plan[card] && !(strat.plan[card].waits && strat.plan[card].waits(Q));
  function weight(card) {
    const n = log.deck[card] || 0, gap = n ? Q.time - log.last[card] : 99;
    // A stance the party already holds is worth little: the card only confirms it.
    const entry = strat.plan[card];
    if (entry.settled && entry.settled(S)) return 1;
    if (entry.lead && entry.lead(Q).length) return 10;
    return entry.w + (n ? -0.4 * Math.min(n, 5) - (gap < 12 ? 2 * (1 - gap / 12) : 0) : 1.5);
  }
  // Opens a card of the formation only when the line has a cabinet to propose, at most twice a year.
  function tryFormation(card) {
    if (Q.time - log.formed < 6) return false;
    log.formed = Q.time;
    engine.playCard(card);
    if (engine.state.sceneId !== 'polish_cabinet_formation') { close(); return false; }
    const offer = strat.formation(H.context(engine));
    if (!offer || offer.mode === 'opposition') { close(); if (engine.state.sceneId !== 'main') engine.goToScene('main'); return false; }
    bump(log.deck, card);
    log.last[card] = Q.time;
    month().taken = card;
    log.option = card;
    month().free++;
    if (!H.form(engine, offer)) H.form(engine, { mode: 'opposition' });
    return true;
  }
  function tryCard(card, relaxed) {
    const entry = strat.plan[card];
    if (entry.formation) return tryFormation(card);
    engine.playCard(card);
    if (engine.state.sceneId !== card) return true;
    const wanted = ordered(card).filter(o => optionOpen(card, o));
    const free = relaxed ? wanted : wanted.filter(o => !blocked(card, o));
    for (const o of free) if (takeOption(card, o)) return true;
    if (wanted.length && !free.length) month().blocked.add(card);
    close();
    // A card that cannot be closed took its first option.
    return engine.state.sceneId !== 'main' || Q.time !== month().t;
  }
  // B2: one card of the month from the hand. Returns the card played, or null.
  function planCard() {
    const m = month();
    if (m.free < HAND.free) {
      for (; ;) {
        drawHand();
        // The cards that do not fit the line leave the hand, and others are drawn in their place.
        const misfits = inHand().filter(c => !fits(c.id)).map(c => c.id);
        if (misfits.length && m.rounds < HAND.rounds && discard(misfits)) { m.rounds++; continue; }
        const list = inHand().filter(c => fits(c.id)).map(c => ({ id: c.id, w: weight(c.id) })).sort((a, b) => b.w - a.w || (a.id < b.id ? -1 : 1));
        for (const c of list) { m.tried.add(c.id); if (tryCard(c.id, false)) return c.id; }
        // Nothing of the hand was open: the cards that gave nothing go, a new round of draws.
        const spent = hand().filter(c => !c.urgent && m.tried.has(c.id) && !m.blocked.has(c.id)).map(c => c.id);
        if (m.rounds >= HAND.rounds || !discard(spent)) break;
        m.rounds++;
      }
      // Only the actions held back by the two rules are left.
      for (const id of [...m.blocked]) { m.blocked.delete(id); if (hand().some(c => c.id === id) && tryCard(id, true)) return id; }
    }
    // Not one card of the plan: the organisational work, as in the scripted months.
    log.fallback++;
    if (H.runPath(engine, P.organize('industry'))) { m.taken = 'polish_party_agenda.organize_unions'; bump(log.options, 'fallback.organize'); return 'fallback.organize'; }
    return null;
  }
  // B4: a random open card of the hand and a random option of it.
  function randomCard() {
    const m = month();
    if (m.free < HAND.free) {
      for (; ;) {
        drawHand();
        const list = inHand();
        if (!list.length) {
          if (m.rounds >= HAND.rounds || !discard(hand().filter(c => !c.urgent).map(c => c.id))) break;
          m.rounds++;
          continue;
        }
        const card = list[Math.floor(random() * list.length)].id;
        m.tried.add(card);
        engine.playCard(card);
        if (engine.state.sceneId !== card) return card;
        const options = decisions();
        if (!options.length) { close(); if (engine.state.sceneId !== 'main') return card; continue; }
        const o = options[Math.floor(random() * options.length)];
        engine.choose(o.i);
        played(card, o.id);
        return card;
      }
    }
    log.fallback++;
    if (H.runPath(engine, P.organize('industry'))) { m.taken = 'polish_party_agenda.organize_unions'; bump(log.options, 'fallback.organize'); return 'fallback.organize'; }
    return null;
  }
  // A random answer. A page whose options lead back to it (the ticks of a card, the steps of the formation) could keep a random player for
  // ever: after some visits it takes the options it has not taken there this month, and at last the answers of its base.
  function randomPage() {
    const sid = engine.state.sceneId, m = month(), n = m.visits[sid] = (m.visits[sid] || 0) + 1, seen = m.seen[sid] = m.seen[sid] || new Set();
    let options = decisions();
    if (!options.length || n > 24) return false;
    if (n > 6) { const fresh = options.filter(o => !seen.has(o.id)); if (fresh.length) options = fresh; }
    const o = options[Math.floor(random() * options.length)];
    seen.add(o.id);
    engine.choose(o.i);
    return true;
  }
  // The answer of the line to a page: a list for this very page first, then the list of its card (H.answer).
  function answer() {
    const sid = engine.state.sceneId, exact = strat.events[sid], right = strat.plan && cards.underRight(S) && cards.URGENT_UNDER_RIGHT[sid];
    if (right) for (const id of right) if (H.pick(engine, sid + '.' + id)) return true;
    if (exact && sid.includes('.')) for (const id of exact) if (H.pick(engine, id)) return true;
    return H.answer(engine, strat);
  }

  // One move at the page of the month: {done} names what was played, or null when nothing is open.
  function mainMove() {
    const m = month();
    const script = scripted(), one = chapterOf(S) === 1;
    if (!(script && one && strat.mode === 'script') && nextUrgent(script ? SCRIPTED_URGENT : null)) return { urgent: true };
    if (script) {
      const done = H.playMonth(engine, strat, used);
      return { done, script: true };
    }
    if (line.random) return { done: randomCard() };
    if (look && Q.time === m.t) { const card = look.month(api); if (card) return { done: card }; }
    return { done: planCard() };
  }
  // One move on any other page.
  function pageMove() {
    const sid = engine.state.sceneId;
    month();
    const formation = sid === 'polish_cabinet_formation' || sid === 'sejm_election.government';
    if (line.random) {
      if (randomPage()) return true;
      if (sid.startsWith('polish_cabinet_formation')) { engine.goToScene('polish_cabinet_formation'); return H.form(engine, { mode: 'opposition' }); }
      return H.answer(engine, strat);
    }
    if (formation && !(chapterOf(S) === 1 && strat.mode !== 'plan')) {
      if (look && look.formation(api)) return true;
      if (formLater(engine, strat)) return 'formation';
    }
    if (look && look.page(api)) return true;
    return answer();
  }
  const api = { engine, Q, S, profile, strat, line, log, month, hand, open, decisions, close, inHand, drawHand, discard, takeOption, optionOpen, ordered, weight, blocked, tryCard, planCard,
    answer, mainMove, pageMove, played };
  return api;
}

// ---- One whole game. Options: lang ('pl' plays the Polish version), setup(engine) changes the new game before the first month, stopWhen(Q)
// ends the run early, onMonth(engine) is called at the first page of each month, until: 1–4 stops at the balance of that chapter, pages: true
// keeps the texts of the reports, the openings and the epilogue.
function runGame(profileId, seed, { lang = 'en', maxSteps = 200000, monthSteps = 700, setup = null, stopWhen = null, onMonth = null, until = 4, pages = false, trace = false, text = 0, scan = null, ahead = {} } = {}) {
  const profile = typeof profileId === 'string' ? profileOf(profileId) : profileId;
  const engine = dendry.startGame(seed, lang, { event: 'keep' });
  if (setup) setup(engine);
  const Q = engine.state.qualities, S = Q.S;
  // Z — 2.41: the page of the month checks the whole state each time it opens, which took two thirds of the time of a game; the player opens it
  // several times a month, so the check runs once a month and the rest of the visits trust it.
  const rules = R();
  let checked = -1;
  globalThis.PolishRules = Object.create(rules, { isSaveCompatible: { value: q => { if (q.time === checked) return true; checked = q.time; return rules.isSaveCompatible(q); } } });
  const line = LINES[profile.line], log = newLog();
  const look = line.good ? require('./player-ahead.js').createLook({ lang, seed, createPlayer, newLog, options: ahead }) : null;
  const player = createPlayer(engine, profile, { log, random: line.random ? mulberry(Math.imul(seed >>> 0, 0x9E3779B1) ^ 0x52414E44) : null, look });
  const strat = player.strat;
  const rec = { profile: profile.id, base: profile.base, line: profile.line, foreign: profile.foreign, seed, stuck: null, error: null, steps: 0,
    chapters: {}, junctions: {}, cabinets: [], months: {}, cards: {}, actions: {}, decisions: {}, pages: [], trace: [], flags: [], ended: false, kind: null, regime: null, epilogue: null,
    // Z — 2.41, for tools/play/summary.cjs: the poll of July 1922, each January (cash, poll), the months with a premier of PPS, the cards.
    start_poll: null, januaries: {}, pps_premier: [], deck_cards: {}, urgent_cards: {}, played: { months: 0, organize: 0 } };
  // Every text the game shows is read as it is displayed, also on the pages the cards of the month pass through: words left in the wrong
  // language and unfilled places of a sentence are noted with the month and the page.
  if (scan) {
    const show = engine.ui.displayContent, seen = new Set();
    const note = text => {
      for (const [kind, re] of scan === 'pl' ? FLAGS_PL : FLAGS) {
        const hit = re.exec(text);
        if (!hit) continue;
        const snippet = text.slice(Math.max(0, hit.index - 70), hit.index + 90);
        if (seen.has(kind + snippet) || rec.flags.length >= 400) continue;
        seen.add(kind + snippet);
        rec.flags.push({ date: ym(Q.time), scene: engine.state.sceneId, kind, snippet });
      }
    };
    engine.ui.displayContent = content => { show(content); note(flat(content)); };
    // The options too, also those of the cards from the hand.
    const offer = engine.ui.displayChoices;
    engine.ui.displayChoices = function (choices) {
      offer.apply(this, arguments);
      for (const choice of choices || []) note(flat([choice.title, choice.subtitle, choice.unavailableSubtitle]));
    };
    rec.note = note;
  }
  // The cards of the decks and the urgent cards this game played, whoever opened them: a card counts when one of its options is taken.
  const go = engine.goToScene;
  let opened = null, lastOption = null;
  engine.goToScene = function (id) {
    const scene = engine.game.scenes[id], own = String(id).includes('.');
    if (own && opened) {
      const urgent = (R().urgentCardIds() || []).indexOf(opened) >= 0;
      bump(urgent ? rec.urgent_cards : rec.deck_cards, opened);
      if (!urgent) lastOption = id;
      opened = null;
    } else if (!own) opened = scene && (scene.isCard || (R().urgentCardIds() || []).indexOf(id) >= 0) ? id : null;
    return go.call(this, id);
  };
  let lastT = -1, stepsThisMonth = 0, cab = null, before = null, beforeChapter = 0;
  const count = bump;
  const page = () => { if (pages && PAGES.test(engine.state.sceneId)) rec.pages.push({ date: ym(Q.time), scene: engine.state.sceneId, text: flat(engine.ui.paragraphs) }); };
  const finalChapter = () => S.chapter.status === 'ended' && (chapterOf(S) === 4 || chapterOf(S) >= until || ['purge', 'revolution'].indexOf(S.chapter.reason) >= 0);
  const poll = () => Math.round(1000 * (Q.pps_normalized || 0)) / 10;
  try {
    while (rec.steps < maxSteps && !engine.state.gameOver) {
      if (stopWhen && stopWhen(Q)) break;
      rec.steps++;
      const sid = engine.state.sceneId, k = sid.split('.')[0], ch = chapterOf(S), m = ym(Q.time);
      if (Q.time !== lastT) {
        lastT = Q.time;
        stepsThisMonth = 0;
        if (rec.start_poll === null) rec.start_poll = poll();
        // The month before: the option of its last card of the decks is the one that used it.
        if (rec.steps > 1) { rec.played.months++; if (lastOption && cards.ORGANIZE.test(lastOption)) rec.played.organize++; }
        lastOption = null;
        if (m.endsWith('-01')) rec.januaries[m.slice(0, 4)] = { cash: Math.round(10 * S.party_orgs.cash) / 10, poll: poll() };
        if (S.cabinet && S.cabinet.status === 'active' && S.cabinet.party === 'pps') rec.pps_premier.push(m);
        if (onMonth) onMonth(engine);
      }
      if (++stepsThisMonth > monthSteps) { rec.stuck = { date: m, scene: sid, choices: H.options(engine).map(o => o.id).join(' ').slice(0, 300) }; break; }
      const c = S.cabinet, key = c ? [c.pm_name, c.party || '-', c.configuration_id, c.pps_mode, c.status].join(' | ') : 'none';
      if (key !== cab) { cab = key; rec.cabinets.push(m + ' | ' + key); }
      // The balance of a chapter, and what entering the next one changes.
      if (S.chapter.status === 'ended' && !rec.chapters[ch]) { rec.chapters[ch] = snapshot(Q); before = dendry.clone(S); beforeChapter = ch; }
      if (before && S.chapter.status !== 'ended') { rec.junctions[beforeChapter] = changes(before, S, '', []); before = null; }
      page();
      if (S.chapter.status === 'ended' && sid === 'polish_chapter_report') {
        if (finalChapter()) {
          // The last balance: the epilogue, or the page of the end after the purge.
          const last = H.options(engine).find(o => o.ok && /\.(epilog|purge_end)$/.test(o.id));
          // Z — 2.46: the purge may end the game in chapter III too.
          if (last && (chapterOf(S) === 4 || S.chapter.reason === 'purge')) {
            engine.choose(last.i);
            page();
            const sec = globalThis.PolishSecurity;
            rec.kind = S.chapter.reason === 'purge' ? 'purge' : sec.septemberView(Q);
            rec.regime = sec.septemberRegime(S);
            rec.epilogue = [Q.pl_epi_date, Q.pl_epi_1, Q.pl_epi_2, Q.pl_epi_3, Q.pl_epi_allies, Q.pl_epi_4, Q.pl_epi_5].filter(Boolean);
          }
          rec.ended = true;
          break;
        }
      } else if (S.chapter.status === 'ended' && ch === 1) {
        // The chapter ends on the last page of its sequence; the report follows (as in runCampaign).
        if (H.pick(engine, 'polish_chapter_report') || H.pick(engine, 'sejm_election.chapter_end')) continue;
      }
      if (sid === 'main') {
        const move = player.mainMove();
        if (move.urgent) {
          const now = engine.state.sceneId;
          if (trace) rec.trace.push(m + ' main: the urgent card ' + now);
          continue;
        }
        const done = move.done;
        if (!move.script) {
          if (done) count(rec.actions, 'ch' + ch + ' ' + (done === 'fallback.organize' ? done : log.option || done).replace(/^polish_/, ''));
          if (trace) rec.trace.push(m + ' main: ' + (done === 'fallback.organize' ? done : done ? done + ' > ' + log.option : 'nothing'));
          if (!done) { rec.stuck = { date: m, scene: 'main', choices: 'no action available' }; break; }
          continue;
        }
        if (done && done !== 'moved') count(rec.actions, 'ch' + ch + ' ' + done[done.length - 1].replace(/^polish_/, ''));
        if (trace) rec.trace.push(m + ' main: ' + (done === 'moved' ? 'a free card moved the month' : done ? done.join(' > ') : 'nothing'));
        if (!done && engine.state.sceneId === 'main' && Q.time === lastT && S.chapter.status !== 'ended') {
          if (H.runPath(engine, P.organize('industry'))) count(rec.actions, 'ch' + ch + ' fallback.organize');
          else { rec.stuck = { date: m, scene: 'main', choices: 'no action available' }; break; }
        }
        continue;
      }
      if (CARD.test(k)) {
        const list = rec.months[m] = rec.months[m] || [];
        if (list.indexOf(k) < 0) { list.push(k); count(rec.cards, ch); }
      }
      const open = player.open(), last = id => String(id).split('.').pop();
      if (rec.note) for (const choice of engine.getCurrentChoices() || []) rec.note(flat([choice.title, choice.subtitle, choice.unavailableSubtitle]));
      const D = rec.decisions[sid] = rec.decisions[sid] || { chapters: {}, options: {}, taken: {} };
      D.chapters[ch] = 1;
      for (const o of open) D.options[last(o.id)] = 1;
      const move = player.pageMove();
      if (move === 'formation') { count(D.taken, 'formation'); continue; }
      if (!move) { rec.stuck = { date: m, scene: sid, choices: 'no option' }; break; }
      const now = engine.state.sceneId;
      count(D.taken, now.split('.')[0] === k ? now.split('.').slice(1).join('.') || '(card)' : '→' + now.split('.')[0]);
      if (trace) rec.trace.push(m + ' ' + sid + ' → ' + now + (text ? ' | ' + flat(engine.ui.paragraphs).slice(0, text) : ''));
    }
  } catch (e) {
    rec.error = String(e && e.stack || e).split('\n').slice(0, 4).join(' | ');
  } finally {
    globalThis.PolishRules = rules;
    delete engine.goToScene;
  }
  delete rec.note;
  rec.end = { date: ym(Q.time), chapter: chapterOf(S), status: S.chapter.status, reason: S.chapter.reason || null, scene: engine.state.sceneId };
  rec.final = snapshot(Q);
  const F = S.foreign || {};
  rec.foreign_done = Object.fromEntries(Object.keys(F.done || {}).map(id => [id, ym(F.done[id].t) + ' ' + F.done[id].choice + (F.done[id].won === undefined ? '' : ':' + F.done[id].won)]));
  rec.achievements = Object.keys((S.achievements || { earned: {} }).earned || {}).sort();
  rec.over3 = Object.keys(rec.months).filter(x => rec.months[x].length > 3).map(x => x + ': ' + rec.months[x].map(s => s.replace('polish_event_', '')).join(' '));
  // What the player played from its hand (the scripted months are only in `actions`), and the months whose action it repeated a third time.
  const months = log.months;
  rec.plan = { months: months.length, organize: log.organize, fallback: log.fallback, thrice: months.filter((x, i) => x && i > 1 && months[i - 1] === x && months[i - 2] === x).length,
    options: log.options };
  if (look) rec.look = look.report();
  return { engine, record: rec, strategy: strat, player };
}

module.exports = { LINES, FOREIGN, PROFILES, LATER, profileOf, ownSeeds, strategyOf, runGame, snapshot, changes, createPlayer, newLog, modeOf, claimOf, laterOffer, mulberry, CLOSER };
