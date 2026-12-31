'use strict';
// Z — 2.40 (the user's decisions J1 A, J2 A, J3 A of 30 XII 2026): one player for the whole game. A game is played in one run of the engine
// from July 1922 to the epilogue, through all four chapters, by one profile. A profile is three things:
//   - `base`: the strategy of chapter I (tests/helpers/strategies.js), played unchanged, so the chapter I of a whole game is the scripted
//     campaign of that strategy;
//   - `line`: the home line of PPS in chapters II–IV (LINES): its answers to the cards, the cabinets it looks for, its cards of the month;
//   - `foreign`: the foreign line (FOREIGN): the answers to the cards of foreign policy in every chapter and the yearly card of our premier.
// The two lines are separate, as home policy and foreign policy are in the game: any home line can be played with any foreign line.
// The player reads no hidden state to decide: it answers a card with the first open option of its list, as a human with a plan would.
const dendry = require('./dendry.js');
const H = require('./strategies.js');
const { P } = H;

const R = () => globalThis.PolishRules;
const chapterOf = S => R().chapterNumber(S);
const ym = H.ym;

// ---- The cards of the month of the later chapters.
const BILLS = ['unemployment', 'labor_inspection', 'public_works', 'workers_housing', 'old_age', 'tenants', 'progressive_tax', 'land_reform',
  'army_oversight', 'secular_school', 'autonomy', 'abortion'];
// One card of a ministry a month, in turn; a card PPS does not hold is not on the page and is skipped.
const MINISTRY = [['polish_gov_public_works', 'employment'], ['polish_gov_social_welfare', 'expand'], ['polish_gov_labor_rights', 'collective'],
  ['polish_gov_land', 'accelerated'], ['polish_gov_education', 'rural_access'], ['polish_gov_finance', 'progressive'], ['polish_gov_justice', 'legal_aid'],
  ['polish_gov_interior', 'protect'], ['polish_gov_investment', 'public'], ['polish_gov_industry', 'orders'], ['polish_gov_agriculture', 'advisory'],
  ['polish_gov_economic_democracy', 'works_councils'], ['polish_gov_liberties', 'press_freedom'], ['polish_gov_kresy', 'self_government'],
  ['polish_gov_minority_schools', 'agreed_bilingual'], ['polish_gov_family', 'women_rights'], ['polish_gov_heritage', 'science'],
  ['polish_gov_labor_rights', 'inspection'], ['polish_gov_social_welfare', 'insurance'], ['polish_gov_public_works', 'housing'],
  ['polish_gov_military', 'arms_factories'], ['polish_gov_education', 'school_reform']];
const turn = (list, t, n = 1) => Array.from({ length: Math.min(n, list.length) }, (_, i) => list[(t + i) % list.length]);
const later = {
  // The work of a party in a cabinet: the crisis step of a ministry when it is on the card, then the ministries in turn.
  ministries: ctx => ctx.stance === 'member' ? turn(MINISTRY, ctx.t, 6).map(c => P.gov(c[0], c[1])) : [],
  bills: ctx => turn(BILLS, Math.floor(ctx.t / 3), 3).map(id => P.initiative(id)),
  party: ctx => H.plan.organised(ctx, []),
  militia: ctx => (ctx.militiaStage < 2 ? [P.militia('form_as'), P.militia('expand')] : ctx.S.militia.strength < 900 ? [P.militia('expand')] : []),
  talks: (ctx, clubs, every = 4) => (ctx.t % every === 0 ? [P.talk(clubs[Math.floor(ctx.t / every) % clubs.length])] : []),
  campaign: (ctx, issues, every = 6) => (ctx.t % every === 2 ? [P.campaign(issues[Math.floor(ctx.t / every) % issues.length])] : []),
  // A strike of our unions: twice a year, when the page of the unions offers one.
  strike: (ctx, goal, every = 6) => (ctx.t % every === 4 ? [P.strike(goal)] : []),
};
// The cards of the party's line: played when they are on the page, each with the option of the line; a card already set is greyed and skipped.
const stance = pairs => () => pairs.map(c => [c[0], c[0] + '.' + c[1]]);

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
  // A cabinet of PPS answers the right on the streets with the police; the unions are met.
  polish_gov_right_protests: ['force', 'wait', 'concede'],
  polish_gov_strike: ['meet', 'arbitration', 'nothing'],
};

// ---- The home lines of PPS in chapters II–IV.
// `cabinets`: the cabinets the line looks for, in order (the variants of the card of the formation); none of them possible — opposition.
const LEFT_CABINETS = ['pps_majority', 'left_labour', 'sl_left', 'centre_left', 'left_minority'];
const LINES = {
  // PPS as it went in history: against the sanacja from the autumn of 1926, Centrolew, Brześć, the boycott of 1935 and 1938.
  historical: {
    label: 'the historical line: opposition to the sanacja',
    events: {},
    cabinets: () => LEFT_CABINETS,
    free: stance([['polish_party_sanacja_stance', 'opposition'], ['polish_parl_sanacja_no_confidence', 'motion'], ['polish_sejm_inquiry', 'appoint'],
      ['polish_party_crisis_plan', 'work'], ['polish_party_international', 'dues'], ['polish_party_reunion', 'unite'], ['polish_party_kpp_contact', 'decline']]),
    month: ctx => [...later.ministries(ctx), ...later.campaign(ctx, ['republic', 'work_wages', 'unemployed']), ...later.bills(ctx), ...later.party(ctx)],
  },
  // The player who decides nothing: the first open option of every card, organisational work every month.
  passive: {
    label: 'the passive line: the first option of every card',
    passive: true,
    events: {},
    cabinets: () => [],
    free: () => [],
    month: ctx => H.plan.base(ctx),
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
    },
    cabinets: () => ['pps_majority', 'left_labour', 'sl_left', 'centre_left', 'left_minority', 'broad_centre', 'skrzynski_broad', 'national_unity', 'centre'],
    free: stance([['polish_party_sanacja_stance', 'opposition'], ['polish_parl_sanacja_no_confidence', 'motion'], ['polish_sejm_inquiry', 'appoint'],
      ['polish_party_early_election', 'push'], ['polish_our_amendment', 'sejm_power'], ['polish_party_crisis_plan', 'work'], ['polish_party_international', 'dues'],
      ['polish_party_reunion', 'unite'], ['polish_party_kpp_contact', 'decline'], ['polish_gov_minority_warning', 'talks'], ['polish_gov_union_mood', 'talks']]),
    month: ctx => [...later.ministries(ctx), ...later.talks(ctx, ['left', 'psl_piast', 'minorities']), ...later.bills(ctx), ...later.campaign(ctx, ['republic', 'equal_rights']),
      ...later.party(ctx)],
  },
  // The settlement with Piłsudski and his camp: PPS backs the Marshal, sits in the cabinets of the sanacja and takes what it is given.
  settlement: {
    label: 'the line of the settlement with the sanacja',
    events: {
      polish_chapter_two_government: ['enter', 'support'],
      polish_chapter_two_president: ['pilsudski', 'first_last_pilsudski', 'sanacja', 'final_sanacja'],
      polish_chapter_two_portfolios: ['pf_economic', 'pf_education', 'pf_justice', 'pf_finance', 'pf_agriculture'],
      polish_speaker_election: ['bartel_c2', 'switalski_c3', 'camp_c4', 'daszynski', 'daszynski_l', 'own_l4'],
      polish_list_agreement: ['camp_joint', 'bbwr_list', 'alone'],
      polish_event_pils_criticism: ['support', 'camp_support', 'reform'],
      polish_event_press_decree: ['abstain'],
      polish_event_robotnik: ['tone'],
      polish_event_hromada: ['silent', 'l_silent', 'm_courts'],
      polish_event_landowners: ['silent'],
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
    },
    cabinets: () => H_ALL_CABINETS,
    free: stance([['polish_party_sanacja_stance', 'enter'], ['polish_party_sanacja_stance', 'support'], ['polish_party_sanacja_orgs', 'cooperate'],
      ['polish_party_pils_influence', 'support'], ['polish_parl_support_terms', 'works'], ['polish_pils_premier_government', 'propose'],
      ['polish_party_sulejowek', 'amnesty'], ['polish_party_crisis_plan', 'savings'], ['polish_party_reunion', 'unite'], ['polish_party_kpp_contact', 'decline']]),
    month: ctx => [...later.ministries(ctx), ...later.talks(ctx, ['camp']), ...later.bills(ctx), ...later.party(ctx)],
  },
  // Mass organisations and the strike: the unions, the Milicja, strikes for political aims, and in the crisis the czyn rewolucyjny of PPS alone.
  strike: {
    label: 'the line of the mass organisations and the strike',
    events: {
      polish_union_agenda: ['political', 'big', 'small', 'threaten'],
      polish_strike_offer: ['continue', 'accept', 'end'],
      polish_event_mayday: ['guarded', 'own'],
      polish_event_sanacja_demand: ['resist', 'leave'],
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
    },
    cabinets: () => LEFT_CABINETS,
    free: stance([['polish_party_sanacja_stance', 'opposition'], ['polish_party_form_of_power', 'workers_councils'], ['polish_party_direction', 'class_independence'],
      ['polish_party_main_opponent', 'capital_land'], ['polish_party_crisis_plan', 'planned'], ['polish_party_crisis_unions', 'sharing'], ['polish_party_police_union', 'help'],
      ['polish_our_amendment', 'labour_chamber'], ['polish_party_kpp_cooperation', 'strikes_only'], ['polish_party_reunion', 'unite'], ['polish_party_kpp_contact', 'decline']]),
    month: ctx => [...later.strike(ctx, 'political'), ...later.militia(ctx), ...later.ministries(ctx), P.orgs('union_organize_industry'), P.orgs('union_organize_rail'),
      ...later.campaign(ctx, ['work_wages', 'unemployed']), ...later.party(ctx)],
  },
  // The front with the communists: joint marches and lists, the Milicja, and in the crisis the czyn rewolucyjny together with the KPP.
  front: {
    label: 'the line of the front with the communists',
    events: {
      polish_union_agenda: ['political', 'big', 'small', 'threaten'],
      polish_strike_offer: ['continue', 'accept', 'end'],
      polish_event_kpp_letter: ['joint', 'own_terms'],
      polish_event_mayday: ['joint', 'own'],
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
    },
    cabinets: () => ['workers_front', 'united_left', 'pps_majority', 'left_labour', 'sl_left', 'left_minority', 'centre_left'],
    free: stance([['polish_party_kpp_contact', 'open'], ['polish_party_kpp_cooperation', 'joint'], ['polish_party_ussr_position', 'sympathetic'],
      ['polish_party_sanacja_stance', 'opposition'], ['polish_party_form_of_power', 'workers_councils'], ['polish_party_direction', 'class_independence'],
      ['polish_party_electoral_base', 'workers'], ['polish_party_crisis_plan', 'planned'], ['polish_party_militia_training', 'send'],
      ['polish_our_amendment', 'labour_chamber'], ['polish_party_reunion', 'unite']]),
    month: ctx => [...later.strike(ctx, 'political'), ...later.militia(ctx), ...later.talks(ctx, ['kpp_work'], 3), ...later.ministries(ctx),
      ...later.campaign(ctx, ['kpp', 'work_wages', 'unemployed']), P.orgs('union_organize_industry'), ...later.party(ctx)],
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
    },
    cabinets: () => ['sl_left', 'centre_left', 'left_labour', 'pps_majority', 'left_minority', 'broad_centre'],
    free: stance([['polish_party_sanacja_stance', 'opposition'], ['polish_party_electoral_base', 'workers_peasants'], ['polish_party_direction', 'democratic_movement'],
      ['polish_party_crisis_plan', 'alliance'], ['polish_parl_sanacja_no_confidence', 'motion'], ['polish_party_international', 'dues'],
      ['polish_party_reunion', 'unite'], ['polish_party_kpp_contact', 'decline']]),
    month: ctx => [...later.talks(ctx, ['left', 'psl_piast'], 3), ...later.campaign(ctx, ['land', 'peasants', 'republic'], 4), ...later.ministries(ctx),
      P.orgs('union_organize_farm_labour'), P.initiative('land_reform'), ...later.bills(ctx), ...later.party(ctx)],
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
const BASE_OF_LINE = { historical: 'N_H', passive: 'N_A', parliamentary: 'formal_coalition', settlement: 'N_H', strike: 'mass_organizations', front: 'mass_organizations',
  peasant: 'election_campaign' };
// Any pair of a home line and a foreign line: „parliamentary+prague”; a strategy of chapter I may be named first: „N_C/parliamentary+prague”.
function profileOf(id) {
  if (PROFILES[id]) return Object.assign({ id }, PROFILES[id]);
  const m = /^(?:([A-Za-z_]+)\/)?([a-z]+)\+([a-z]+)$/.exec(id);
  if (!m || !LINES[m[2]] || !FOREIGN[m[3]] || (m[1] && !H.STRATEGIES[m[1]])) throw new Error('unknown profile ' + id);
  return { id, base: m[1] || BASE_OF_LINE[m[2]], line: m[2], foreign: m[3] };
}

// The strategy of one game: the strategy of chapter I in chapter I, the home line after it, the foreign line throughout.
function strategyOf(profile, engine) {
  const base = H.STRATEGIES[profile.base], line = LINES[profile.line], foreign = FOREIGN[profile.foreign];
  const S = engine.state.qualities.S;
  const one = Object.assign({}, base.events, foreign.events);
  const rest = line.passive ? Object.assign({}, base.events, foreign.events) : Object.assign({}, base.events, LATER, line.events, foreign.events);
  // The yearly card of our premier, when it is on the page.
  const card = () => foreign.card.map(o => ['polish_gov_foreign', 'polish_gov_foreign.' + o]);
  const strat = {
    id: profile.id, label: base.label + '; ' + line.label + '; ' + foreign.label, defence: base.defence,
    formation: ctx => (chapterOf(S) === 1 ? base.formation(ctx) : laterOffer(engine, strat)),
    free: ctx => (chapterOf(S) === 1 ? base.free(ctx) : line.free(ctx)),
    month: ctx => card().concat(chapterOf(S) === 1 ? base.month(ctx) : line.month(ctx)),
    cabinets: ctx => line.cabinets(ctx),
  };
  Object.defineProperty(strat, 'events', { enumerable: true, get: () => (chapterOf(S) === 1 ? one : rest) });
  return strat;
}

// The formation of a cabinet after chapter I: the first cabinet of the line that is possible and that its partners accept; otherwise opposition.
function laterOffer(engine, strat) {
  const Q = engine.state.qualities, G = globalThis.PolishGovernment, neg = Q.S.negotiation;
  if (!neg || neg.phase !== 'draft') return { mode: 'opposition' };
  for (const id of strat.cabinets(H.context(engine))) {
    if (!G.variantStatus(Q, id).available) continue;
    G.chooseVariant(Q, id);
    const record = G.assessDraft(Q).pps_offer;
    if (record && record.accepted) return { configuration: id, mode: 'member' };
  }
  G.chooseVariant(Q, 'opposition');
  return { mode: 'opposition' };
}
function formLater(engine, strat) {
  if (engine.state.sceneId === 'sejm_election.government' && !H.pick(engine, 'polish_cabinet_formation')) return false;
  if (engine.state.sceneId !== 'polish_cabinet_formation') return false;
  return H.form(engine, laterOffer(engine, strat)) || H.form(engine, { mode: 'opposition' });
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
const FLAGS = [['unfilled', /undefined|\bNaN\b|\[\+|\+\]|\[\?|\?\]|\bnull\b|\bpl_[a-z0-9_]+|\{\{|\}\}|\[object/]];
const FLAGS_PL = FLAGS.concat([['english', /(?<!\p{L})(the|and|of|with|for|is|are|were|has|have|will|not|from|this|that|which|their|cabinet|government)(?!\p{L})/iu]]);
// The pages that are no card: the month page, the reports and openings of the chapters, the formation, the elections.
const NAV = /^(main|root|post_event|polish_event_router|polish_opening_state|polish_cabinet_formation|polish_chapter_report|polish_chapter_two|polish_chapter_two_start|polish_chapter_two_opening|polish_chapter_two_bilans|polish_chapter_three|polish_chapter_four|polish_party_agenda|sejm_election|polish_speaker_election|polish_presidential_sequence)$/;
// The cards that come to the player by themselves (the events of a month), counted for the months with more than three of them.
const CARD = /^(polish_event_|polish_followup_|polish_list_agreement$|polish_chapter_two_(government|president|legal)$)/;
const PAGES = /^(polish_chapter_report|polish_chapter_two|polish_chapter_two_start|polish_chapter_two_opening|polish_chapter_two_bilans|polish_chapter_three|polish_chapter_four)/;

// ---- One whole game. Options: lang ('pl' plays the Polish version), setup(engine) changes the new game before the first month, stopWhen(Q)
// ends the run early, onMonth(engine) is called at the first page of each month, until: 1–4 stops at the balance of that chapter, pages: true
// keeps the texts of the reports, the openings and the epilogue.
function runGame(profileId, seed, { lang = 'en', maxSteps = 200000, monthSteps = 700, setup = null, stopWhen = null, onMonth = null, until = 4, pages = false, trace = false, text = 0, scan = null } = {}) {
  const profile = typeof profileId === 'string' ? profileOf(profileId) : profileId;
  const engine = dendry.startGame(seed, lang, { event: 'keep' });
  if (setup) setup(engine);
  const Q = engine.state.qualities, S = Q.S;
  const strat = strategyOf(profile, engine);
  const rec = { profile: profile.id, base: profile.base, line: profile.line, foreign: profile.foreign, seed, stuck: null, error: null, steps: 0,
    chapters: {}, junctions: {}, cabinets: [], months: {}, cards: {}, actions: {}, decisions: {}, pages: [], trace: [], flags: [], ended: false, kind: null, regime: null, epilogue: null };
  const used = new Set();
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
    rec.note = note;
  }
  let lastT = -1, stepsThisMonth = 0, cab = null, before = null, beforeChapter = 0;
  const count = (o, k) => { o[k] = (o[k] || 0) + 1; };
  const page = () => { if (pages && PAGES.test(engine.state.sceneId)) rec.pages.push({ date: ym(Q.time), scene: engine.state.sceneId, text: flat(engine.ui.paragraphs) }); };
  const finalChapter = () => S.chapter.status === 'ended' && (chapterOf(S) === 4 || chapterOf(S) >= until || ['purge', 'revolution'].indexOf(S.chapter.reason) >= 0);
  try {
    while (rec.steps < maxSteps && !engine.state.gameOver) {
      if (stopWhen && stopWhen(Q)) break;
      rec.steps++;
      const sid = engine.state.sceneId, k = sid.split('.')[0], ch = chapterOf(S), m = ym(Q.time);
      if (Q.time !== lastT) { lastT = Q.time; stepsThisMonth = 0; if (onMonth) onMonth(engine); }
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
          if (last && chapterOf(S) === 4) {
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
        const done = H.playMonth(engine, strat, used);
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
      const open = H.options(engine).filter(o => o.ok && o.id), last = id => String(id).split('.').pop();
      if (rec.note) for (const choice of engine.getCurrentChoices() || []) rec.note(flat([choice.title, choice.subtitle, choice.unavailableSubtitle]));
      const D = rec.decisions[sid] = rec.decisions[sid] || { chapters: {}, options: {}, taken: {} };
      D.chapters[ch] = 1;
      for (const o of open) D.options[last(o.id)] = 1;
      if (ch > 1 && (sid === 'polish_cabinet_formation' || sid === 'sejm_election.government') && formLater(engine, strat)) { count(D.taken, 'formation'); continue; }
      if (!H.answer(engine, strat)) { rec.stuck = { date: m, scene: sid, choices: 'no option' }; break; }
      const now = engine.state.sceneId;
      count(D.taken, now.split('.')[0] === k ? now.split('.').slice(1).join('.') || '(card)' : '→' + now.split('.')[0]);
      if (trace) rec.trace.push(m + ' ' + sid + ' → ' + now + (text ? ' | ' + flat(engine.ui.paragraphs).slice(0, text) : ''));
    }
  } catch (e) {
    rec.error = String(e && e.stack || e).split('\n').slice(0, 4).join(' | ');
  }
  delete rec.note;
  rec.end = { date: ym(Q.time), chapter: chapterOf(S), status: S.chapter.status, reason: S.chapter.reason || null, scene: engine.state.sceneId };
  rec.final = snapshot(Q);
  const F = S.foreign || {};
  rec.foreign_done = Object.fromEntries(Object.keys(F.done || {}).map(id => [id, ym(F.done[id].t) + ' ' + F.done[id].choice + (F.done[id].won === undefined ? '' : ':' + F.done[id].won)]));
  rec.achievements = Object.keys((S.achievements || { earned: {} }).earned || {}).sort();
  rec.over3 = Object.keys(rec.months).filter(x => rec.months[x].length > 3).map(x => x + ': ' + rec.months[x].map(s => s.replace('polish_event_', '')).join(' '));
  return { engine, record: rec, strategy: strat };
}

module.exports = { LINES, FOREIGN, PROFILES, LATER, profileOf, strategyOf, runGame, snapshot, changes };
