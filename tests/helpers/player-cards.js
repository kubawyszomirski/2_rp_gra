'use strict';
// Z — 2.41 (B1, B2, B3): what the lines of the player of the whole game (tests/helpers/player.js) do with the cards of the three decks and
// with the urgent cards. Only tables: the player reads them, and nothing here knows the engine.
//   - URGENT, URGENT_OF_LINE: the answers to the urgent cards and to the follow-ups, by option, the first open one is taken;
//   - PLAN: for each active line the cards of the decks it plays, each with a weight and its options; a card that is not in the table does not
//     fit the line and is discarded;
//   - MINISTRIES: the ministries a line asks for when it forms a cabinet, in order.
// An answer or a card whose scene has left the game is skipped by the player, so the tables may name one.

// ---- The urgent cards (B1). The common answers of the active lines; a line changes only what belongs to its character.
const URGENT = {
  polish_budget_package: ['refuse', 'threat_resist', 'threat_leave', 'abstain'],
  polish_coalition_crisis: ['persuade', 'stop', 'let_go', 'break'],
  polish_concordat_government: ['reject', 'accept_land'],
  polish_concordat_parliament: ['against', 'abstain'],
  polish_gov_budget_cuts: ['fight', 'stay'],
  polish_gov_customs_war: ['new_markets', 'retaliation'],
  polish_gov_minority_warning: ['talks', 'refuse'],
  polish_gov_no_confidence: ['court', 'vote'],
  polish_gov_right_protests: ['force', 'wait', 'concede'],
  polish_gov_strike: ['meet', 'arbitration', 'nothing'],
  polish_gov_union_mood: ['rises', 'talks', 'ignore'],
  polish_government_response: ['bargain', 'motion_support', 'convince', 'extension', 'maintain'],
  polish_initiative_vote: ['vote', 'c0', 'plain', 'o0', 'nothing', 'finish'],
  polish_pastoral_letter: ['answer', 'silent'],
  polish_strike_offer: ['accept', 'continue', 'end'],
  polish_union_agenda: ['threaten', 'start', 'small', 'arbitrate', 'peasant_settle', 'mediate', 'drop'],
  // The follow-ups: a decision of an earlier card comes back.
  polish_followup_farm_labourers: ['a', 'b'],
  polish_followup_levy: ['a', 'c'],
  polish_followup_cartel: ['b', 'a'],
  polish_followup_inspector: ['c', 'a'],
  polish_followup_lwow_rally: ['a', 'b'],
  polish_followup_factory_disaster: ['b', 'a'],
  polish_followup_second_chance: ['a', 'b'],
  polish_followup_stewards: ['b', 'a'],
  polish_followup_fund_crisis: ['a', 'c'],
  polish_followup_sickness_funds: ['a', 'b'],
  polish_followup_town_council: ['a', 'b'],
  polish_followup_coop_crisis: ['a', 'b'],
  polish_followup_winter_evictions: ['b', 'a'],
  polish_followup_militia_arms: ['b', 'a'],
  polish_followup_women_hell: ['a', 'b'],
  polish_followup_works_offer: ['b', 'a'],
  polish_followup_match_monopoly: ['a', 'b'],
};
const URGENT_OF_LINE = {
  historical: {},
  parliamentary: {
    polish_budget_package: ['support', 'threat_yield', 'abstain'],
    polish_concordat_government: ['accept_land', 'accept'],
    polish_concordat_parliament: ['support_land', 'abstain'],
    polish_gov_right_protests: ['wait', 'concede'],
    polish_gov_strike: ['arbitration', 'meet', 'nothing'],
    polish_gov_union_mood: ['talks', 'rises', 'ignore'],
    polish_government_response: ['extension', 'bargain', 'convince', 'maintain', 'motion_refuse'],
    polish_initiative_vote: ['vote', 'c0', 'c1', 'plain', 'nothing', 'finish'],
    polish_pastoral_letter: ['assure', 'silent'],
    polish_union_agenda: ['arbitrate', 'peasant_settle', 'threaten', 'mediate', 'drop'],
    polish_followup_farm_labourers: ['c', 'a'],
    polish_followup_stewards: ['a', 'b'],
    polish_followup_sickness_funds: ['b', 'a'],
    polish_followup_second_chance: ['b', 'a'],
    polish_followup_militia_arms: ['a', 'b'],
    polish_followup_winter_evictions: ['a', 'b'],
    polish_followup_works_offer: ['a', 'b'],
  },
  settlement: {
    polish_budget_package: ['support', 'threat_yield', 'abstain'],
    polish_concordat_government: ['accept', 'accept_land'],
    polish_concordat_parliament: ['abstain', 'support_land'],
    polish_gov_budget_cuts: ['stay', 'fight'],
    polish_gov_customs_war: ['retaliation', 'new_markets'],
    polish_gov_right_protests: ['concede', 'wait'],
    polish_gov_strike: ['arbitration', 'order', 'nothing'],
    polish_gov_union_mood: ['talks', 'ignore'],
    polish_government_response: ['maintain', 'extension', 'motion_refuse'],
    polish_initiative_vote: ['vote', 'c1', 'c0', 'plain', 'nothing', 'finish'],
    polish_pastoral_letter: ['assure', 'silent'],
    polish_union_agenda: ['arbitrate', 'mediate', 'drop'],
    polish_followup_farm_labourers: ['c', 'a'],
    polish_followup_levy: ['c', 'a'],
    polish_followup_cartel: ['a', 'b'],
    polish_followup_inspector: ['a', 'c'],
    polish_followup_lwow_rally: ['c', 'b'],
    polish_followup_factory_disaster: ['a', 'b'],
    polish_followup_second_chance: ['b', 'a'],
    polish_followup_stewards: ['a', 'b'],
    polish_followup_fund_crisis: ['b', 'a'],
    polish_followup_sickness_funds: ['b', 'a'],
    polish_followup_town_council: ['b', 'a'],
    polish_followup_militia_arms: ['a', 'b'],
    polish_followup_women_hell: ['b', 'a'],
    polish_followup_works_offer: ['a', 'b'],
  },
  strike: {
    polish_gov_budget_cuts: ['fight', 'leave'],
    polish_gov_no_confidence: ['vote', 'court'],
    polish_government_response: ['bargain', 'motion_support', 'withdraw'],
    'polish_government_support.threat': ['polish_government_support.carry_out'],
    polish_initiative_vote: ['vote', 'plain', 'o1', 'o0', 'nothing', 'finish'],
    polish_strike_offer: ['continue', 'accept', 'end'],
    polish_union_agenda: ['start', 'political', 'threaten', 'drop'],
    polish_followup_farm_labourers: ['b', 'a'],
  },
  front: {
    polish_gov_budget_cuts: ['fight', 'leave'],
    polish_gov_no_confidence: ['vote', 'court'],
    polish_government_response: ['bargain', 'motion_support', 'withdraw'],
    'polish_government_support.threat': ['polish_government_support.carry_out'],
    polish_initiative_vote: ['vote', 'plain', 'o1', 'o0', 'nothing', 'finish'],
    polish_strike_offer: ['continue', 'accept', 'end'],
    polish_union_agenda: ['start', 'big', 'threaten', 'drop'],
    polish_followup_farm_labourers: ['b', 'a'],
  },
  peasant: {
    polish_budget_package: ['abstain', 'support', 'threat_yield'],
    polish_concordat_government: ['accept_land', 'reject'],
    polish_concordat_parliament: ['support_land', 'against'],
    polish_gov_right_protests: ['wait', 'force'],
    polish_government_response: ['extension', 'bargain', 'convince', 'motion_support', 'maintain'],
    polish_pastoral_letter: ['assure', 'silent'],
    polish_union_agenda: ['peasant_settle', 'threaten', 'start', 'small', 'mediate', 'drop'],
    polish_followup_farm_labourers: ['c', 'a'],
    polish_followup_works_offer: ['a', 'b'],
  },
};
// The answers to the urgent cards of a line; the lines without a table of their own (good) take the historical one.
const urgentOf = line => Object.assign({}, URGENT, URGENT_OF_LINE[line] || {});

// The two follow-ups that offer PPS the ministry of Labour come also under a cabinet of the right; there an active line does not enter.
const URGENT_UNDER_RIGHT = { polish_followup_factory_disaster: ['a'], polish_followup_works_offer: ['b'] };
const underRight = S => { const c = S.cabinet; return !!c && (c.party === 'zln' || c.configuration_id === 'chjeno_piast' || (c.partner_ids || []).indexOf('zln') >= 0); };

// ---- The plan of the month (B2): card → {w, options, turn}. `w`: the weight (10 first); the options in order, or — `turn` — each time the card
// is played the next one of the list first; `lead(Q)`: the options that go before the others now, with which the card weighs 10; `waits(Q)`: the card does not fit now; `settled(S)`: the party already stands where the card would put it. An option „a>b” is a tick of the card and the option after it; one with a dot is a full id.
const fix = (w, ...options) => ({ w, options });
const turn = (w, ...options) => ({ w, options, turn: true });
const modeOf = S => (S.cabinet ? S.cabinet.pps_mode : null);
const stance = (mode, ...options) => ({ w: 9, options, settled: S => modeOf(S) === mode });
// The broad cabinet of Skrzyński (autumn 1925) needs the consent of the Christian and the National Democrats: a line that wants to enter it talks to
// the right from the autumn of 1923, twice if the cards come, as the strategies of chapter I with a coalition do (`prepare` in tests/helpers/strategies.js), until both would agree.
const beforeSkrzynski = entry => Object.assign(entry, { lead: Q => {
  const r = Q.S.actors.relations;
  return Q.year * 12 + Q.month >= 1923 * 12 + 9 && Q.year * 12 + Q.month <= 1925 * 12 + 11 && ((r.zln || 0) < 30 || (r.pschd || 0) < 45) ? ['right'] : [];
} });
// The bills that cost the relation with the right wait in 1925 until that cabinet is formed (or the time for it has passed).
const COSTLY_WITH_THE_RIGHT = ['autonomy', 'land_reform', 'secular_school', 'abortion'];
const waitFor1926 = (w, ...options) => Object.fromEntries(COSTLY_WITH_THE_RIGHT.map(id => ['polish_bill_' + id, Object.assign(fix(w, ...options), { waits: Q => Q.year === 1925 && Q.month <= 11 })]));
const FACTIONS = ['lewica', 'centrum', 'pilsudczycy', 'zwiazkowcy', 'chlopi'];
const calm = (...first) => {
  const order = first.concat(FACTIONS.filter(f => first.indexOf(f) < 0));
  return order.map(f => 'concession_' + f).concat(order.map(f => 'persuade_' + f), ['silent']);
};
const MILITIA = ['polish_party_militia.expand', 'polish_party_militia.form_as', 'polish_party_militia.districts', 'polish_party_militia.veterans'];
const BILLS = ['unemployment', 'labor_inspection', 'public_works', 'workers_housing', 'old_age', 'tenants', 'progressive_tax', 'land_reform', 'army_oversight',
  'secular_school', 'autonomy', 'abortion'];
const bills = (w, ...options) => Object.fromEntries(BILLS.map(id => ['polish_bill_' + id, fix(w, ...options)]));

const COMMON = Object.assign({
  // The Parliament deck.
  inter_party_relationships: turn(5, 'left', 'psl_piast', 'minorities'),
  polish_parl_sanacja_no_confidence: fix(8, 'motion'),
  polish_sejm_inquiry: fix(8, 'appoint'),
  polish_our_amendment: fix(9, 'sejm_power', 'labour_chamber'),
  polish_parl_support_terms: fix(8, 'amnesty', 'works'),
  polish_government_support: fix(7, 'outsider_support', 'condition_reform', 'condition', 'condition_military'),
  polish_cabinet_formation: { w: 9, formation: true },
  // The deck of the party: its line, its organisations, its campaigns.
  polish_party_direction: fix(5, 'parliamentary_socialism'),
  polish_party_main_opponent: fix(5, 'nationalist_right'),
  polish_party_electoral_base: fix(5, 'workers_peasants'),
  polish_party_form_of_power: fix(5, 'parliamentarism'),
  polish_party_pils_influence: fix(5, 'conditional'),
  polish_party_slavic_autonomy: fix(5, 'regional_autonomy'),
  polish_party_jewish_cooperation: fix(5, 'bund', 'labour_only'),
  polish_party_ussr_position: fix(5, 'critical'),
  polish_party_church_line: fix(5, 'truce'),
  polish_party_sanacja_stance: stance('opposition', 'opposition'),
  polish_party_sanacja_orgs: fix(6, 'refuse'),
  polish_party_sulejowek: fix(6, 'silence'),
  polish_party_crisis_plan: fix(9, 'work'),
  polish_party_crisis_unions: fix(7, 'sharing', 'nothing'),
  polish_party_crisis_members: fix(7, 'harder', 'nothing'),
  polish_party_international: turn(5, 'dues', 'c1'),
  // Z — 2.44: the collective agreement of the year, the levels of TUR between its courses, and the money of the state, which most lines leave alone.
  polish_party_union_agreement: fix(8, 'industry', 'rail', 'farm_labour'),
  polish_gov_state_money: fix(3, 'nothing'),
  polish_party_reunion: fix(9, 'unite'),
  polish_party_kpp_contact: fix(6, 'decline'),
  polish_party_kpp_cooperation: fix(6, 'break'),
  polish_party_militia_training: fix(6, 'stay'),
  polish_party_police_union: fix(6, 'help', 'allow'),
  polish_party_unity: fix(7, ...calm()),
  polish_party_agenda: turn(3, 'organize_unions', 'organize_rural', 'organize_minorities', 'organize_councils'),
  polish_party_campaign: turn(6, 'work_wages', 'republic', 'unemployed'),
  polish_party_media: turn(4, 'press_campaign', 'debate'),
  polish_party_tur: turn(4, 'next_level', 'civil_rights', 'next_level', 'union_cadres', 'next_level', 'national_education', 'white_collar'),
  polish_party_organizations: fix(5, 'tur', 'cooperative_workers', ...MILITIA),
  polish_party_union_investments: turn(4, 'union_organize_industry', 'sick_funds', 'union_organize_rail', 'union_organize_farm_labour', 'union_organize_farm_joint'),
  // The Government deck: the crisis step of the plan first, then the work of the ministries.
  polish_coalition_affairs: fix(7, 'talks', 'concession', 'polish_government_support.persuade_military'),
  polish_pils_premier_government: fix(2, 'nothing'),
  polish_gov_public_works: turn(7, 'crisis_step', 'employment', 'housing', 'infrastructure', 'gdynia'),
  polish_gov_social_welfare: turn(7, 'crisis_step', 'expand', 'insurance', 'state_insurance'),
  polish_gov_labor_rights: turn(7, 'collective', 'inspection'),
  polish_gov_land: turn(6, 'crisis_step', 'accelerated', 'bank_credit', 'german_estates', 'compensated'),
  polish_gov_education: turn(6, 'rural_access', 'urban_worker_adult_access', 'school_reform', 'secular'),
  // Z — 2.45: the taxes stand on a page of their own („Kto zapłaci?”).
  polish_gov_finance: turn(6, 'crisis_step', 'raise_taxes>progressive', 'raise_taxes>broad', 'loan', 'admin_cuts'),
  polish_gov_justice: turn(6, 'legal_aid', 'jury', 'amnesty'),
  polish_gov_interior: turn(6, 'protect', 'training', 'prosecute'),
  polish_gov_investment: turn(6, 'crisis_step', 'public', 'cooperative', 'banks'),
  polish_gov_industry: turn(6, 'crisis_step', 'orders', 'public_control', 'rescue'),
  polish_gov_agriculture: turn(6, 'crisis_step', 'advisory', 'cooperative_processing_sales', 'consolidation'),
  polish_gov_economic_democracy: turn(6, 'crisis_step', 'works_councils', 'cooperative_credit', 'socialise_mining'),
  polish_gov_liberties: turn(6, 'press_freedom', 'assembly', 'squads'),
  polish_gov_kresy: turn(6, 'self_government', 'official_languages', 'border'),
  polish_gov_minority_schools: turn(6, 'agreed_bilingual', 'own_language'),
  polish_gov_family: turn(6, 'women_rights', 'civil_marriage'),
  polish_gov_heritage: turn(6, 'science', 'radio', 'heritage'),
  polish_gov_military: turn(6, 'promote_officers', 'arms_factories', 'cut_spending'),
  polish_gov_pils_agreement: fix(7, 'subordinate', 'military_function'),
  polish_gov_currency: fix(8, 'protected', 'gradual'),
}, bills(6, 'file', 'c0', 'c1', 'o0', 'o1', 'o2'));

const PLAN_OF_LINE = {
  // Against the sanacja in the Sejm and at rallies; the unions, TUR and the press behind it.
  historical: Object.assign({
    polish_party_campaign: turn(7, 'republic', 'work_wages', 'unemployed', 'equal_rights'),
    polish_party_electoral_base: fix(5, 'workers'),
    inter_party_relationships: beforeSkrzynski(turn(5, 'left', 'psl_piast', 'minorities')),
  }, waitFor1926(6, 'file', 'c0', 'c1', 'o0', 'o1', 'o2')),
  // The Sejm and the cabinets: bills with compromises, talks with the clubs, the ministries.
  parliamentary: Object.assign({
    inter_party_relationships: beforeSkrzynski(turn(8, 'left', 'psl_piast', 'minorities', 'right')),
    polish_party_early_election: fix(6, 'push'),
    polish_government_support: fix(7, 'outsider_refuse', 'condition_reform', 'condition', 'reassure'),
    polish_party_electoral_base: fix(5, 'broad_democratic'),
    polish_party_jewish_cooperation: fix(5, 'broad'),
    polish_party_direction: fix(5, 'parliamentary_socialism', 'workers_gains'),
    polish_party_campaign: turn(5, 'republic', 'equal_rights', 'work_wages'),
    polish_party_media: turn(5, 'debate', 'press_campaign', 'format'),
    polish_party_tur: turn(5, 'next_level', 'white_collar', 'next_level', 'civil_rights', 'national_education', 'union_cadres'),
    polish_party_organizations: fix(4, 'tur', 'cooperative_workers', 'polish_party_militia.expand'),
    polish_party_sanacja_orgs: fix(6, 'labour'),
  }, bills(8, 'file', 'c0', 'c1', 'o0', 'o1', 'o2'), waitFor1926(8, 'file', 'c0', 'c1', 'o0', 'o1', 'o2')),
  // Beside the Marshal: talks with the camp, its organisations, the ministries it gives.
  settlement: Object.assign({
    inter_party_relationships: turn(8, 'camp', 'left', 'minorities'),
    polish_party_sanacja_stance: stance('member', 'enter', 'support'),
    polish_party_sanacja_orgs: fix(8, 'cooperate', 'labour'),
    polish_party_pils_influence: fix(7, 'support'),
    polish_party_form_of_power: fix(6, 'strong_presidency', 'parliamentarism'),
    polish_party_direction: fix(5, 'workers_gains'),
    polish_party_electoral_base: fix(5, 'broad_democratic'),
    polish_party_sulejowek: fix(8, 'amnesty'),
    polish_party_crisis_plan: fix(9, 'savings'),
    polish_parl_support_terms: fix(8, 'works', 'amnesty'),
    polish_parl_sanacja_no_confidence: null,
    polish_sejm_inquiry: null,
    polish_our_amendment: null,
    polish_pils_premier_government: fix(9, 'propose'),
    polish_gov_pils_agreement: fix(8, 'military_function', 'inspectorate'),
    polish_government_support: fix(7, 'outsider_refuse', 'reassure', 'condition_military', 'condition_reform'),
    polish_party_unity: fix(7, ...calm('pilsudczycy', 'centrum')),
    polish_party_campaign: turn(5, 'work_wages', 'equal_rights', 'unemployed', 'republic'),
    polish_party_organizations: fix(5, 'tur', 'polish_party_militia.strzelec', 'cooperative_workers', 'polish_party_militia.expand'),
    polish_gov_military: turn(6, 'raise_spending', 'arms_factories'),
    polish_gov_state_money: fix(5, 'posts', 'nothing'),
    polish_party_union_agreement: fix(6, 'rail', 'none'),
  }, bills(6, 'file', 'c1', 'c0', 'o2', 'o1')),
  // The unions, the Milicja and the street; the bills are fought for outside the Sejm.
  strike: Object.assign({
    polish_party_direction: fix(6, 'class_independence'),
    polish_party_main_opponent: fix(6, 'capital_land'),
    polish_party_electoral_base: fix(5, 'workers'),
    polish_party_form_of_power: fix(6, 'workers_councils'),
    polish_party_pils_influence: fix(5, 'oppose_military_interference'),
    polish_party_crisis_plan: fix(9, 'planned'),
    polish_party_kpp_cooperation: fix(6, 'strikes_only'),
    polish_party_church_line: fix(5, 'secular'),
    polish_our_amendment: fix(9, 'labour_chamber', 'sejm_power'),
    polish_party_unity: fix(7, ...calm('lewica', 'zwiazkowcy')),
    polish_party_campaign: turn(7, 'work_wages', 'unemployed', 'republic'),
    polish_party_organizations: fix(8, 'tur', ...MILITIA, 'cooperative_workers'),
    polish_party_union_investments: turn(6, 'union_organize_industry', 'union_organize_rail', 'sick_funds', 'union_organize_farm_labour'),
    polish_party_tur: turn(5, 'next_level', 'union_cadres', 'next_level', 'civil_rights', 'national_education'),
    polish_gov_state_money: fix(5, 'notices', 'nothing'),
    polish_party_agenda: turn(4, 'organize_councils', 'organize_unions', 'organize_rural'),
    inter_party_relationships: turn(3, 'left', 'minorities'),
  }, bills(6, 'o1', 'o0', 'o2', 'file')),
  // With the communists: the contact, the joint meetings and campaigns, the Milicja.
  front: Object.assign({
    polish_party_kpp_contact: fix(9, 'open'),
    polish_party_kpp_cooperation: fix(9, 'joint', 'strikes_only'),
    polish_party_ussr_position: fix(8, 'sympathetic'),
    polish_party_direction: fix(6, 'class_independence'),
    polish_party_main_opponent: fix(6, 'capital_land'),
    polish_party_electoral_base: fix(5, 'workers'),
    polish_party_form_of_power: fix(6, 'workers_councils'),
    polish_party_pils_influence: fix(5, 'oppose_military_interference'),
    polish_party_slavic_autonomy: fix(5, 'federation'),
    polish_party_crisis_plan: fix(9, 'planned'),
    polish_party_militia_training: fix(8, 'send'),
    polish_gov_state_money: fix(5, 'fund', 'nothing'),
    polish_party_church_line: fix(5, 'secular'),
    polish_our_amendment: fix(9, 'labour_chamber', 'sejm_power'),
    polish_party_unity: fix(7, ...calm('lewica', 'zwiazkowcy')),
    inter_party_relationships: turn(8, 'kpp_work', 'left', 'kpp_work', 'minorities'),
    polish_party_campaign: turn(7, 'kpp>work_wages', 'unemployed', 'kpp>work_wages', 'republic'),
    polish_party_organizations: fix(7, 'tur', 'polish_party_militia.communists', ...MILITIA, 'cooperative_workers'),
    polish_party_union_investments: turn(5, 'union_organize_industry', 'union_organize_rail', 'sick_funds', 'union_organize_farm_labour'),
    polish_party_agenda: turn(4, 'organize_councils', 'organize_unions', 'organize_minorities'),
  }, bills(5, 'o0', 'o1', 'o2', 'file')),
  // With the peasant parties: the land, the countryside, the joint campaigns.
  peasant: Object.assign({
    polish_party_electoral_base: fix(7, 'workers_peasants'),
    polish_party_direction: fix(5, 'democratic_movement'),
    polish_party_main_opponent: fix(5, 'capital_land'),
    polish_party_crisis_plan: fix(9, 'alliance'),
    polish_party_slavic_autonomy: fix(5, 'federation'),
    inter_party_relationships: turn(8, 'psl_piast', 'left', 'psl_piast', 'minorities'),
    polish_party_campaign: turn(8, 'land', 'peasants>land', 'republic', 'peasants>republic'),
    polish_party_unity: fix(7, ...calm('chlopi', 'lewica')),
    polish_party_agenda: turn(4, 'organize_rural', 'organize_unions', 'organize_minorities'),
    polish_party_union_investments: turn(5, 'union_organize_farm_labour', 'union_organize_farm_joint', 'sick_funds', 'union_organize_industry'),
    polish_party_union_agreement: fix(8, 'farm_labour', 'industry', 'rail'),
    polish_gov_land: turn(9, 'crisis_step', 'accelerated', 'german_estates', 'bank_credit', 'compensated'),
    polish_gov_agriculture: turn(8, 'crisis_step', 'cooperative_processing_sales', 'advisory', 'consolidation'),
    polish_gov_education: turn(7, 'rural_access', 'school_reform', 'urban_worker_adult_access'),
  }, bills(6, 'file', 'c0', 'o0', 'o1', 'o2'), { polish_bill_land_reform: fix(10, 'file', 'german_estates', 'c0', 'o0', 'o1') }),
};
const planOf = line => Object.assign({}, COMMON, PLAN_OF_LINE[line] || {});

// The organisational work of the party and of the unions: at most a third of the months of an active line.
const ORGANIZE = /(^|\.)(organize_|union_organize_)/;

// ---- The ministries a line asks for in a cabinet, in order; it takes two or three of them, as many as the partners accept (B3).
// Z — 2.45 (point 7 of the proposal approved on 1 I 2027): every line asks for Labour and the Interior, which the card marks under a premier of ours.
const MINISTRIES = {
  historical: ['labor', 'interior', 'education', 'justice', 'economic'],
  parliamentary: ['labor', 'interior', 'education', 'justice', 'economic', 'finance', 'agriculture'],
  settlement: ['labor', 'interior', 'education', 'economic', 'justice', 'agriculture'],
  strike: ['labor', 'interior', 'economic', 'justice'],
  front: ['labor', 'interior', 'economic', 'justice'],
  peasant: ['labor', 'interior', 'agriculture', 'education', 'justice', 'economic'],
};
const ministriesOf = line => MINISTRIES[line] || MINISTRIES.historical;

module.exports = { URGENT, URGENT_OF_LINE, URGENT_UNDER_RIGHT, underRight, urgentOf, COMMON, PLAN_OF_LINE, planOf, ORGANIZE, MINISTRIES, ministriesOf };
