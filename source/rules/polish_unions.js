// Polish chapter unions and strikes: the steps of a union dispute, the potential of an action, the strike
// record and its phases, the government's answer and the union's consent, the settlement and its execution, the
// inputs of strikes and wage agreements to the economy, the wage case of 1923 and Kraków, the communists in a
// strike, the answer of the authorities and of the Sejm, the card E6, and the collective agreements, synthetic
// plant records and derogations that the government cards of 8.1 and 8.6 act on (docs/POLISH_IMPLEMENTATION_PLAN.md,
// stage 6; technical reference 9.6, 14.1–14.5, 16.5, 17.4, 17.5, 17.5.1, 17.12, 17.16.5).
//
// Plain JavaScript without dependencies, like polish_rules.js, whose clock, cooldowns, transactions and recorded
// draws it uses. `npm run build` copies it to out/html/; the page loads it after polish_party.js as
// `window.PolishUnions`, and Node tests load it with require(). Numbers marked P in the reference are taken as
// written; where the reference leaves a gap, the archived M02 profile (analysis/m02-robustness/engine.cjs) is
// followed. They are a working balance, not historical statistics.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_economy.js'), require('./polish_government.js'),
      require('./polish_electorate.js'), require('./polish_party.js'));
  } else {
    root.PolishUnions = factory(root.PolishRules, root.PolishEconomy, root.PolishGovernment, root.PolishElectorate, root.PolishParty);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, economy, government, electorate, party) {
  'use strict';

  if (!rules || !economy || !government || !electorate || !party) {
    throw new Error('PolishUnions needs polish_rules.js, polish_economy.js, polish_government.js, polish_electorate.js and polish_party.js first');
  }

  const copy = value => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const round = (value, digits) => Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  const OK = Object.freeze({available: true, reason: ''});
  const no = reason => ({available: false, reason: reason});
  // Polish version (decision 2A): the texts of this module are written in both languages and L picks the current
  // one; numbers get a decimal comma and dates a Polish month in Polish (decision 6A).
  const L = rules.L;
  const PL = () => rules.getLanguage() === 'pl';
  // Z — 0.84 (the user's note of 24 X 2026): the numbers of the texts are shown to 0.1 at most.
  const fmt = value => {
    const text = Math.abs(value) < 0.05 ? '0' : value.toFixed(1).replace(/\.0$/, '');
    return PL() ? text.replace('.', ',') : text;
  };
  // 'until 3/1925' in English; 'do marca 1925' in Polish (every use of a date here follows 'until' or 'since').
  const dateOf = t => (PL() ? rules.monthYear(t, 'gen') : rules.monthOf(t) + '/' + rules.yearOf(t));

  const BRANCHES = party.BRANCHES;
  const BRANCH_NAMES = Object.freeze({industry: 'Industry', rail: 'Railways', farm_labour: 'Agricultural labour'});
  // Z — 1.07 (the characteristics of the party; P): unionism halves the trust the unions lose after a defeat; strike action makes
  // the workers ready a quarter sooner and the threat of a strike a quarter stronger.
  const trustLoss = (S, n) => (S && rules.profileActive(S, 'unionism') ? n / 2 : n);
  const readinessGain = (S, n) => (S ? n * rules.profileFactor(S, 'strike_action') : n);
  const branchName = id => L(BRANCH_NAMES[id], party.BRANCH_NAMES_PL[id]);
  // A list of branches inside a sentence: 'industry and railways'; in Polish 'przemysł i kolej'.
  const branchList = (ids, joiner) => (PL() ? ids.map(id => party.BRANCH_NAMES_PL[id].toLowerCase()).join(' i ') :
    ids.map(id => BRANCH_NAMES[id].toLowerCase()).join(joiner || ' and '));
  // 14.4 (P): the importance of a sector in the talks.
  const SECTOR_IMPORTANCE = Object.freeze({industry: 60, rail: 90, farm_labour: 40});
  // Z — 0.86 (decision 4 of 24 X 2026, P): the agricultural labourers strike only at the harvest, in July and August, and only from
  // the reach 40 of their union; a harvest strike presses the government as the railways do. Historical background: the strikes on
  // the estates of 1918–1919 and the harvest strike in Wielkopolska of July 1922 (HISTORICAL_SOURCES.md; TBD).
  const HARVEST_MONTHS = Object.freeze([7, 8]);
  const HARVEST_IMPORTANCE = 70;
  const HARVEST_REACH = 40;
  const harvestMonth = t => HARVEST_MONTHS.indexOf(rules.monthOf(t)) >= 0;
  const sectorImportance = (branchId, t) => (branchId === 'farm_labour' && harvestMonth(t) ? HARVEST_IMPORTANCE : SECTOR_IMPORTANCE[branchId]);
  // 17.4: the weights of the branches in the disruption of production.
  const DISRUPTION_WEIGHTS = Object.freeze({industry: 0.5, rail: 0.3, farm_labour: 0.2});
  // P (archived M02 profile): the share of the modelled wage earners covered by a wage agreement of a branch.
  const WAGE_SCOPE = Object.freeze({industry: 0.6, rail: 0.2, farm_labour: 0.2});
  // 14.4 (P): the thresholds of a limited, a broad and a structural demand.
  const THRESHOLDS = Object.freeze({limited: 40, broad: 60, structural: 80});
  // 10.3: the lines of a strike call whose alignment decides compliance; 50 in the test profile.
  const LINES = Object.freeze({strike: 'the strike', agreed_end: 'the agreed end of a strike'});
  const LINES_PL = Object.freeze({strike: 'strajk', agreed_end: 'uzgodnione zakończenie strajku'});
  // 17.5: the clauses a settlement can have, each with its executor; the economic ones are signed by employers.
  const CLAUSES = Object.freeze({
    // Z — 0.87: the wage clause is "wages and working conditions" (the small goal); the big goal adds the works councils.
    // `conditions` stays for the records of older saves.
    wages: {name: 'wages and working conditions', executor: 'employers'},
    councils: {name: 'works councils', executor: 'employers'},
    conditions: {name: 'working conditions', executor: 'employers'},
    rail_militarization: {name: 'the end of the militarisation of the railways', executor: 'cabinet'},
    repression: {name: 'the withdrawal of the named repressive measure', executor: 'interior'},
  });
  const DEMAND_NAMES = Object.freeze({wages: 'wages and working conditions', councils: 'works councils', conditions: 'working conditions', rail_militarization: 'the end of the rail militarisation',
    repression: 'the end of the repression', cabinet_resignation: 'the resignation of the cabinet'});
  const CLAUSE_NAMES_PL = Object.freeze({wages: 'płace i warunki pracy', councils: 'rady zakładowe', conditions: 'warunki pracy', rail_militarization: 'koniec militaryzacji kolei',
    repression: 'wycofanie represji policyjnych'});
  const DEMAND_NAMES_PL = Object.freeze({wages: 'płace i warunki pracy', councils: 'rady zakładowe', conditions: 'warunki pracy', rail_militarization: 'koniec militaryzacji kolei',
    repression: 'koniec represji', cabinet_resignation: 'dymisja gabinetu'});
  const clauseName = kind => L(CLAUSES[kind].name, CLAUSE_NAMES_PL[kind]);
  // Z — 1.73 (the user's note 3 of 10 XII 2026): what the workers win, as words of a sentence — „wyższe płace i lepsze warunki pracy”.
  const CLAUSE_WON = Object.freeze({wages: ['higher wages and better working conditions', 'wyższe płace i lepsze warunki pracy'], councils: ['works councils', 'rady zakładowe'],
    conditions: ['better working conditions', 'lepsze warunki pracy'], rail_militarization: ['an end to the militarisation of the railways', 'koniec militaryzacji kolei'],
    repression: ['the withdrawal of the police measures', 'wycofanie represji policyjnych']});
  const wonWords = clauses => {
    const words = clauses.map(c => L(CLAUSE_WON[c.kind][0], CLAUSE_WON[c.kind][1]));
    return words.length > 1 ? words.slice(0, -1).join(', ') + L(' and ', ' oraz ') + words[words.length - 1] : words.join('');
  };
  const demandName = kind => L(DEMAND_NAMES[kind], DEMAND_NAMES_PL[kind]);
  const PREPARE_COOLDOWN = 2;     // 14.1: agreeing the demands and the end, cd 2 M
  const READINESS_STEP = 15;      // 14.1
  const ALIGN_STEP = 15;          // 10.3, 14.1: an accepted internal agreement
  const MEDIATE_STEP = 8;         // 14.1
  const FATIGUE_STEP = 5;         // 17.4: an active month +5, a calm month −5
  const UNDERFUNDED_DISSENT = 3;  // P, 14.5: continuing without the money raises dissent against the line
  const WAGE_AGREEMENT_PP = 2;    // 17.5: +2 for 2 months for the covered scope
  const WAGE_AGREEMENT_MONTHS = 2;
  const LIVE = Object.freeze(['prepared', 'negotiating', 'active', 'settlement_pending']);
  const LEVEL_ORDER = Object.freeze(['limited', 'broad', 'structural']);
  const STRIKING = Object.freeze(['active', 'settlement_pending']);
  // 17.16.5 (P): three completed months of real wages below 80 open one wage case of the covered wage earners.
  const WAGE_CASE_BRANCHES = Object.freeze(['industry', 'rail']);
  const WAGE_CASE_LIMIT = 80;
  const WAGE_CASE_MONTHS = 3;
  const WAGE_CASE_C3_FROM = rules.timeOf(1934, 1); // Z — 2.06: the yearly wage demands of chapter III
  const CASE_COOLDOWN = 3;          // 17.16.5: a new case at the earliest 3 months after the last one closed
  // 9.6 (P): the communists' own contribution in points of participation, their goal and the share of the workers'
  // vote from which they act in a strike of industry or the railways. Stage 8 (8f, profile kpp_goal_1922_1926): the
  // goal is political (structural); in 1923 the KPRP sought to overthrow the cabinet by a general strike and to form a
  // workers' and peasants' government (HISTORICAL_SOURCES.md). The game keeps the name KPP for the whole chapter.
  const PARTNER_CONTRIBUTION = 10;
  const PARTNER_GOAL = 'structural';
  const PARTNER_PRESENCE = 5;
  const PARTNER_BRANCHES = Object.freeze(['industry', 'rail']);
  const E6_THRESHOLD = 10;          // P: the smallest refusing group that opens the card E6
  const PROTECTION_COST = 0.5;      // 17.5: the Milicja's protection of a strike costs 0.5 R
  const MILITIA_LOSS = 0.02;        // 17.5: 2% of the assigned people in a clash
  const KRAKOW_WINDOW = Object.freeze([rules.timeOf(1923, 10), rules.timeOf(1923, 11)]); // 17.5: the test window X–XI 1923
  // 17.5, 17.16.5 (P, strike_state_profiles_v1): how the authorities answer a strike when no PPS minister holds the
  // competence: Chjeno-Piast uses coercion in an active dispute after a refused settlement, a cabinet with PPS settles,
  // the others protect the gatherings. Not a historical label of every right-wing government.
  const STATE_PROFILE_ID = 'strike_state_profiles_v1';
  // Decision 2A of stage 6 (P, synthetic_plants_v1): a plant enters the record through a problem of an existing system
  // — a credit crisis or an active reaction of business in industry, a strike ended by exhaustion in its branch. It has
  // no name and no historical identity; its numbers are test values.
  const PLANT_PROFILE_ID = 'synthetic_plants_v1';
  const PLANT_LOST_CAPACITY = 20;
  const PLANT_WORKERS_SHARE = 0.10;
  const PLANT_KINDS = Object.freeze({industry: 'industrial plant', rail: 'railway workshop', farm_labour: 'estate'});
  const PLANT_KINDS_PL = Object.freeze({industry: 'zakład przemysłowy', rail: 'warsztat kolejowy', farm_labour: 'majątek ziemski'});
  const PLANT_HINT = 'plants are recorded by a credit crisis, an active reaction of business or a strike ended by exhaustion';
  const PLANT_HINT_PL = 'zakłady trafiają na listę resortu przy kryzysie kredytowym, aktywnej reakcji przedsiębiorców albo po strajku zakończonym wyczerpaniem';
  // Texts this module stores in the records of S stay in English (decision 5A); the Polish display translates them.
  const STORED_PL = Object.freeze({'its private owner': 'prywatny właściciel', 'the workers of the branch': 'robotnicy branży',
    'working time in this plant only': 'czas pracy tylko w tym zakładzie', 'the workers of the plant': 'robotnicy zakładu'});
  rules.registerStoredText(text => STORED_PL[text]);
  // Card 8.1 (Z — 0.37; P terms): a collective agreement is 1 T and 0 B, paid by the employers who sign it; its wage
  // effect passes once through 11.4 as the wage clause of a settlement (+2 × the branch's scope for two months) and
  // it runs for twelve months. A derogation is 1 T and 0 B for one threatened plant, for six months.
  const COLLECTIVE_TERM = 12;
  const DEROGATION_MONTHS = 6;
  const DEROGATION_BUSINESS = -4;
  const DEROGATION_GRIEVANCE = 3;

  function ready(Q) {
    return !!(Q && Q.S && Q.polish_union_rules && !Q.polish_save_incompatible && Q.S.strikes && Q.S.strikes.records && Q.S.unions && Q.S.unions.industry);
  }

  function waitReason(Q, key) {
    const wait = rules.cooldownRemaining(Q, key);
    return wait > 0 ? L('Available again in ' + wait + (wait === 1 ? ' month.' : ' months.'),
      'Znów dostępne za ' + wait + ' ' + rules.plural(wait, 'miesiąc', 'miesiące', 'miesięcy') + '.') : '';
  }

  // The branches keep the two lines of a strike call and the causes of their dissent (a branch created before
  // stage 6 gets them here); the records of strikes start empty (schema 7).
  function attachUnionState(Q) {
    const S = Q.S;
    for (const id of BRANCHES) {
      const branch = S.unions[id];
      for (const line of Object.keys(LINES)) if (branch.alignment[line] === undefined) branch.alignment[line] = 50;
      if (!Array.isArray(branch.dissent_causes)) branch.dissent_causes = [];
    }
    return S.strikes;
  }

  // ---- Records ------------------------------------------------------------------------------------------

  function recordOf(S, id) {
    return (id && S.strikes.records[id]) || null;
  }

  function records(S, statuses) {
    return Object.keys(S.strikes.records).sort().map(id => S.strikes.records[id]).filter(r => !statuses || statuses.indexOf(r.status) >= 0);
  }

  function branchRecord(S, branchId) {
    const rec = recordOf(S, S.unions[branchId].strike);
    return rec && LIVE.indexOf(rec.status) >= 0 ? rec : null;
  }

  function newRecord(Q, fields) {
    const S = Q.S, st = S.strikes;
    st.seq += 1;
    const id = 'strike-' + st.seq + '-t' + Q.time;
    const rec = Object.assign({id: id, kind: 'own', branches: [], demands: [], level: 'limited', threshold: THRESHOLDS.limited,
      created_at: Q.time, started_at: null, status: 'prepared', participants: {}, coverage: {}, uncontrolled_participation: 0,
      cost_paid: 0, disruption: {}, offer: null, termination_terms: {red_lines: ['no_reprisals'], agreed_end: true}, outcome: null,
      last_processed_time: null, communist_cooperation: null, rounds: [], rejected: false, political_refused: false, settlements: [],
      strategy: null, state_response: null, parliament_responses: [], ended_at: null, clashes: [], protection: null, repression: null,
      rail_militarized: null, krakow: false, response_phase: 0, response_answered: 0, awaiting_rejection: null, pps_support: true,
      pps_answered: true, steps: null, agreed_end: false, breached_by_pps: false, history: [{t: Q.time, kind: 'created'}]}, fields);
    st.records[id] = rec;
    for (const b of rec.branches) S.unions[b].strike = id;
    return rec;
  }

  function endRecord(S, rec, outcome, t, Q) {
    rec.status = 'ended';
    rec.outcome = outcome;
    rec.ended_at = t;
    rec.offer = null;
    rec.awaiting_rejection = null;
    for (const b of rec.branches) if (S.unions[b].strike === rec.id) S.unions[b].strike = null;
    rec.history.push({t: t, kind: 'ended', outcome: outcome});
    if (Q) closeJointActions(Q, rec);
  }

  // The end of a strike settles its joint actions once (9.6, 5.5): the trial with the communists succeeds when the
  // partner kept the agreed rules, whatever the employer did (full +5, limited +2 relation; a breach −5); the Bund's
  // joint action in industry gives +5 for an agreed end and −5 when PPS broke the settlement.
  function closeJointActions(Q, rec) {
    const S = Q.S, coop = rec.communist_cooperation;
    if (coop && coop.trial && !coop.resolved) {
      coop.resolved = true;
      party.resolveTrial(Q, rec.id, coop.complied ? 'success' : 'failure');
      if (coop.complied) government.changeRelation(Q, 'kpp', coop.mode === 'full' ? 5 : 2, 'strike_trial:' + rec.id);
    }
    if (rec.bund_joint && !rec.bund_closed) {
      rec.bund_closed = true;
      party.bundJointAction(Q, {id: rec.id, result: rec.breached_by_pps ? 'breach' : rec.outcome === 'agreement' && rec.agreed_end ? 'success' : 'none'});
    }
  }

  function demandsFor(level) {
    return level === 'broad' ? [{kind: 'wages'}, {kind: 'conditions'}] : [{kind: 'wages'}];
  }

  const economicDemands = rec => rec.demands.filter(d => CLAUSES[d.kind]).map(d => d.kind);

  // A single demand is limited (40), a package broad (60), a political demand structural (80) until it is refused.
  // Z — 1.33 (strike action; the user's decisions of 25 XI 2026): a solidarity strike — the strongest union branch outside the dispute
  // stands with the strikers. Every round the pressure on the government is 8 higher (8 points more chance of an offer), the party pays
  // the strike pay of one branch more each month, and the employers press harder (+3) once.
  const SOLIDARITY = Object.freeze({pressure: 8, business: 3});
  const SOLIDARITY_WORDS = Object.freeze({industry: ['the industrial workers', 'robotnicy przemysłu'], rail: ['the railwaymen', 'kolejarze'],
    farm_labour: ['the agricultural labourers', 'robotnicy rolni']});
  function solidarityBranch(S, rec) {
    if (!rec || !rules.profileActive(S, 'strike_action')) return null;
    return BRANCHES.filter(b => rec.branches.indexOf(b) < 0 && S.unions[b] && S.unions[b].reach > 0)
      .sort((a, b) => S.unions[b].reach - S.unions[a].reach || BRANCHES.indexOf(a) - BRANCHES.indexOf(b))[0] || null;
  }
  const capitalFirst = text => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '');
  const solidarityPressure = rec => (rec && rec.general ? GENERAL.pressure : rec && rec.solidarity ? SOLIDARITY.pressure : 0);
  // The branches that strike with a dispute: one in solidarity, or every other branch in a general strike (Z — 1.34).
  const extraBranches = rec => (rec.general ? BRANCHES.filter(b => rec.branches.indexOf(b) < 0).length : rec.solidarity ? 1 : 0);

  // Z — 1.34 (the pairs of the characteristics; the user's decisions of 25 XI 2026).
  // Unionism and strike action — a general strike: once a chapter all three branches strike together; the pressure on the government
  // is 25 higher (the government almost surely gives way), the party pays the strike pay of every branch, the employers press harder
  // (+8) and the right is stirred (+10). Z — 1.57 (decision 7A of 4 XII 2026): strike action is part of unionism, so the general strike
  // opens when unionism has strengthened (after two years of work).
  // Z — 1.86 (decision 1A of 13 XII 2026): the strike page no longer offers the general strike; a general strike of an old save keeps its
  // pressure (GENERAL.pressure) and the strike pay of its branches until it ends.
  const GENERAL = Object.freeze({pressure: 25, business: 8, right: 10});
  // Unionism and militarism — the union guard: the Milicja protects a strike at no cost and loses no people in a clash.
  const unionGuard = S => rules.pairActive(S, 'unionism', 'militarism');
  const protectionCost = S => (unionGuard(S) ? 0 : PROTECTION_COST);
  // Unionism and reformism — the state arbitrator: while PPS tolerates the cabinet (a PPS in it has the arbitration of the strike card),
  // a dispute goes to an arbitrator: half the rise of a won strike, without a strike, its costs or its risk; the unions trust PPS a
  // little more and the employers press a little harder.
  function arbitrationStatus(Q) {
    const S = Q.S, rec = disputeRecord(S);
    if (!rules.pairActive(S, 'unionism', 'reformism')) return no(L('Only with the characteristics Unionism and Reformism.', 'Tylko przy charakterystykach „Uzwiązkowienie” i „Reformizm”.'));
    if (!rec) return no(L('No dispute waits.', 'Żaden spór nie czeka.'));
    if (government.ppsStance(S) !== 'supporter') return no(L('Only while PPS tolerates the cabinet from outside.', 'Tylko wtedy, gdy PPS toleruje rząd z zewnątrz.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function arbitrate(Q) {
    const status = arbitrationStatus(Q);
    if (!status.available) throw new Error('arbitrate: ' + status.reason);
    const S = Q.S, t = Q.time, rec = disputeRecord(S), id = 'arbitration:' + rec.id + ':t' + t;
    rules.commitMainAction(Q, 'union.arbitration', {strike_id: rec.id, resource_cost: {R: 0}});
    rec.pps_answered = true;
    const offer = offerOf(rec, ['wages'], t);
    offer.status = 'accepted';
    const settlement = signSettlement(Q, rec, offer, true);
    settlement.wage_factor = 0.5;
    for (const b of rec.branches) S.unions[b].trust = clip(S.unions[b].trust + GOV_STRIKE.trust_arbitration, 0, 100);
    economy.changeBusinessPressure(S, GOV_STRIKE.business_arbitration, id, t, 'state_arbitration');
    rec.agreed_end = true;
    endRecord(S, rec, 'arbitration', t, Q);
    S.history.reasons.push({t: t, kind: 'state_arbitration', strike_id: rec.id});
    party.writeMirrors(Q);
    return result(Q, L('A state arbitrator settles the dispute: for two months wages rise by half of what a won strike would bring, without a strike. ' +
      'The unions trust PPS a little more, and the industrialists are a little more displeased.',
      'Rozjemca państwowy rozstrzyga spór: przez dwa miesiące płace rosną o połowę tego, co dałby wygrany strajk, i to bez strajku. ' +
      'Związki trochę bardziej ufają PPS, a niezadowolenie przemysłowców trochę wzrasta.'));
  }

  // Z — 1.87 (decision 1A of 13 XII 2026): with the worker-peasant alliance a harvest dispute can be settled with the help of PSL Wyzwolenie:
  // half the rise of a won strike for two months, without a strike; the union trusts PPS a little more (+2), and the relations with PSL
  // Wyzwolenie improve (+3). The game has no measure of the landowners (P).
  const PEASANT_SETTLE = Object.freeze({wage_factor: 0.5, trust: 2, relation: 3});
  function peasantSettleStatus(Q) {
    const S = Q.S, rec = disputeRecord(S);
    if (!rec || rec.kind !== 'harvest') return no(L('Only in a dispute of the agricultural labourers.', 'Tylko w sporze robotników rolnych.'));
    if (!rules.profileActive(S, 'worker_peasant')) return no(L('Only with the worker-peasant alliance.', 'Tylko przy sojuszu robotniczo-włościańskim.'));
    if (typeof S.actors.relations.psl_wyzwolenie !== 'number') return no('');
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function peasantSettle(Q) {
    const status = peasantSettleStatus(Q);
    if (!status.available) throw new Error('peasantSettle: ' + status.reason);
    const S = Q.S, t = Q.time, rec = disputeRecord(S), id = 'peasant_settlement:' + rec.id + ':t' + t;
    rules.commitMainAction(Q, 'union.peasant_settlement', {strike_id: rec.id, resource_cost: {R: 0}});
    rec.pps_answered = true;
    const offer = offerOf(rec, ['wages'], t);
    offer.status = 'accepted';
    const settlement = signSettlement(Q, rec, offer, true);
    settlement.wage_factor = PEASANT_SETTLE.wage_factor;
    for (const b of rec.branches) S.unions[b].trust = clip(S.unions[b].trust + PEASANT_SETTLE.trust, 0, 100);
    government.changeRelation(Q, 'psl_wyzwolenie', PEASANT_SETTLE.relation, id);
    rec.agreed_end = true;
    endRecord(S, rec, 'peasant_settlement', t, Q);
    S.history.reasons.push({t: t, kind: 'peasant_settlement', strike_id: rec.id});
    party.writeMirrors(Q);
    return result(Q, L('PSL Wyzwolenie helps us to come to terms with the estates: for two months the wages of the agricultural labourers rise by half of what a won strike would bring, without a strike. ' +
      'The union trusts PPS a little more, and our relations with PSL Wyzwolenie improve (+' + PEASANT_SETTLE.relation + ').',
      'PSL „Wyzwolenie” pomaga nam dogadać się z majątkami: przez dwa miesiące płace robotników rolnych rosną o połowę tego, co dałby wygrany strajk, i to bez strajku. ' +
      'Związek trochę bardziej ufa PPS, a nasze stosunki z PSL „Wyzwolenie” się poprawiają (+' + PEASANT_SETTLE.relation + ').'));
  }

  function updateThreshold(rec) {
    const political = rec.demands.some(d => d.kind === 'cabinet_resignation') && !rec.political_refused;
    rec.level = political ? 'structural' : economicDemands(rec).length >= 2 ? 'broad' : 'limited';
    rec.threshold = THRESHOLDS[rec.level];
  }

  function addDemand(rec, kind, t) {
    if (rec.demands.some(d => d.kind === kind)) return false;
    rec.demands.push({kind: kind, added_at: t});
    updateThreshold(rec);
    return true;
  }

  // ---- The potential of an action (14.2, 17.4) ------------------------------------------------------------

  const lineAlignment = (branch, line) => (branch.alignment[line] === undefined ? 50 : branch.alignment[line]);

  function effectiveReadiness(branch) {
    return branch.readiness * (1 - branch.fatigue / 100);
  }

  function callCompliance(S, branch, line) {
    return party.compliance(lineAlignment(branch, line), party.cohesion(S), branch.dissent);
  }

  function participation(S, branchId) {
    const branch = S.unions[branchId];
    // Z — 1.79 (decision B of 12 XII 2026; P): from a relation with the Church of 60 the Christian unions join our strikes (+10%).
    const church = government.churchFriendly && government.churchFriendly(S) ? CHURCH_STRIKE : 1;
    return Math.min(100, branch.reach * (effectiveReadiness(branch) / 100) * callCompliance(S, branch, 'strike') * church);
  }
  const CHURCH_STRIKE = 1.1;

  // Z — 0.86 (decisions 7 and 8 of 24 X 2026): the unions have no funds of their own. Every active month of a strike costs the party
  // half a unit of its money for each striking branch; a month the party cannot pay is a month without strike pay — half of the
  // strikers stay away and the branch's dissent rises. Before a strike its credible pressure is its participation alone.
  const STRIKE_COST = 0.5;
  const UNPAID_SHARE = 0.5;
  // Z — 0.92 (the user's decision of 24 X 2026): the workers' consumer cooperative pays half, so the party pays 0.25 (P).
  const strikeCost = S => STRIKE_COST * party.strikePayShare(S);
  const strikePayable = S => S.party_orgs.cash + 1e-9 >= strikeCost(S);
  // Z — 1.33: the share of the party in words (the nominative and the accusative) and who pays the rest — the cooperative and,
  // with unionism adopted, the unions.
  function strikePayWords(S) {
    const c = strikeCost(S);
    if (c <= STRIKE_COST / 4 + 1e-9) return {en: 'an eighth of a resource', nom: 'jedna ósma jednostki środków', acc: 'jedną ósmą jednostki środków'};
    if (c <= STRIKE_COST / 2 + 1e-9) return {en: 'a quarter of a resource', nom: 'ćwierć jednostki środków', acc: 'ćwierć jednostki środków'};
    return {en: 'half a resource', nom: 'pół jednostki środków', acc: 'pół jednostki środków'};
  }
  function strikePayRest(S) {
    const coop = party.cooperativeWorks(S), unions = rules.profileActive(S, 'unionism');
    if (coop && unions) return L('the cooperative and the unions pay the rest', 'resztę płacą spółdzielnia i związki');
    if (coop) return L('the cooperative pays the other quarter', 'drugą ćwierć płaci spółdzielnia');
    if (unions) return L('the unions pay the other quarter', 'drugą ćwierć płacą związki');
    return '';
  }

  function potential(S, branchId) {
    const value = participation(S, branchId);
    return {participation: value, cost: strikeCost(S), credible: value};
  }

  // During a strike the credible pressure is the active participation of the month (14.2), plus the agreed and
  // kept contribution of a partner (9.6), at most 100.
  function branchCredible(S, rec, branchId) {
    if (STRIKING.indexOf(rec.status) < 0) return potential(S, branchId).credible * (rec.threat ? THREAT_SHARE : 1);
    const partner = rec.communist_cooperation && rec.communist_cooperation.pressure ? rec.communist_cooperation.pressure[branchId] || 0 : 0;
    return Math.min(100, (rec.participants[branchId] || 0) + partner);
  }

  // ---- The government's answer (14.4) ------------------------------------------------------------------

  function negotiatingPressure(credible, importance, fragility) {
    return 0.50 * credible + 0.30 * importance + 0.20 * fragility;
  }

  // Z — 1.98 (outline §3.5): the trade unionists of chapter III make a strike surer while they are calm (+5 of pressure) and weaker while they
  // are discontented (−5 at 45 or more); without the faction nothing changes (P).
  function unionistsPressure(S) {
    const f = S && S.actors && S.actors.pps && S.actors.pps.factions && S.actors.pps.factions.zwiazkowcy;
    if (!f || f.spent) return 0;
    return f.dissent >= 45 ? -5 : f.dissent < 30 ? 5 : 0;
  }

  function successChance(pressure, threshold) {
    return clip(0.50 + (pressure - threshold) / 100, 0.05, 0.95);
  }

  // Every branch of the action must accept the same offer: the chance of a round is the smallest of theirs (P, M02).
  function roundChance(S, rec, threshold, t) {
    const fragility = government.governmentFragility(S);
    const when = t === undefined ? S.turn.last_settled_time + 1 : t;
    const rows = rec.branches.map(b => {
      const credible = branchCredible(S, rec, b);
      const pressure = negotiatingPressure(credible, sectorImportance(b, when), fragility) + solidarityPressure(rec) + unionistsPressure(S);
      return {branch: b, credible: credible, pressure: pressure, chance: successChance(pressure, threshold)};
    });
    return {fragility: fragility, threshold: threshold, rows: rows, chance: rows.length ? Math.min(...rows.map(r => r.chance)) : 0};
  }

  const clauseKey = kinds => kinds.slice().sort().join(',');
  function sameClauses(declined, offer) {
    return Array.isArray(declined) && clauseKey(declined) === clauseKey(offer.clauses.map(c => c.kind));
  }

  function offerOf(rec, kinds, t) {
    return {id: rec.id + ':offer-' + (rec.rounds.length + 1), t: t, clauses: kinds.map(kind => ({kind: kind, executor: CLAUSES[kind].executor})),
      fulfilment: kinds.length / Math.max(1, rec.demands.length), red_line: false, status: 'open', consent: null};
  }

  // 17.4 (Z — 0.24, M12): the union accepts when 0.5·fulfilment + 0.3·trust + 0.2·continuationCost ≥ 50, where the
  // cost of going on is the larger of the missing money and the fatigue. A full offer is always accepted; an offer
  // across a red line never.
  function unionConsent(input) {
    const fulfilment = clip(input.fulfilment, 0, 1);
    const continuation = Math.max(100 * (1 - clip(input.coverage, 0, 1)), input.fatigue || 0);
    const score = 0.5 * 100 * fulfilment + 0.3 * input.trust + 0.2 * continuation;
    if (input.red_line) return {score: score, continuation: continuation, accept: false, reason: 'red_line'};
    if (fulfilment >= 1) return {score: score, continuation: continuation, accept: true, reason: 'full'};
    return {score: score, continuation: continuation, accept: score >= 50 - 1e-9, reason: score >= 50 - 1e-9 ? 'score' : 'refused'};
  }

  function consentFor(S, rec, offer) {
    const rows = rec.branches.map(b => {
      const branch = S.unions[b];
      // Z — 0.86: the strike pay of the next month comes from the party's money.
      const coverage = strikePayable(S) ? 1 : 0;
      return Object.assign({branch: b}, unionConsent({fulfilment: offer.fulfilment, trust: branch.trust, coverage: coverage,
        fatigue: branch.fatigue, red_line: offer.red_line}));
    });
    return {accept: rows.every(r => r.accept), rows: rows};
  }

  // One round of a dispute (14.3–14.4): one recorded draw decides which offer the government accepts in this round;
  // a smaller offer reads the same draw. A political demand has no executor among employers, so it is refused
  // without a draw and the next round returns to the limited wage offer (14.4; archived M02 profile).
  function negotiationRound(Q, rec, t) {
    const S = Q.S, n = rec.rounds.length + 1;
    if (rec.demands.some(d => d.kind === 'cabinet_resignation') && !rec.political_refused) {
      rec.political_refused = true;
      rec.threshold = THRESHOLDS.limited;
      rec.rejected = true;
      rec.rounds.push({n: n, t: t, u: null, threshold: THRESHOLDS.structural, chance: 0, offer: null, reason: 'no_executor'});
      rec.history.push({t: t, kind: 'political_demand_refused'});
      return null;
    }
    const u = rules.roll(S, 'strike:' + rec.id + ':round:' + n);
    const full = roundChance(S, rec, rec.threshold, t);
    const economic = economicDemands(rec);
    let offer = null, reduced = null;
    if (economic.length && u < full.chance) offer = offerOf(rec, economic, t);
    else if (rec.threshold > THRESHOLDS.limited && economic.indexOf('wages') >= 0) {
      reduced = roundChance(S, rec, THRESHOLDS.limited, t);
      if (u < reduced.chance) offer = offerOf(rec, ['wages'], t);
    }
    // Z — 0.57 (item 13 of the play notes of 5 X 2026): an offer with the clauses PPS has just declined is no new offer.
    // The government holds its position, the strike goes on, and the Sejm returns to the dispute only with another offer.
    const held = !!offer && sameClauses(rec.declined_clauses, offer);
    if (held) offer = null;
    rec.rounds.push({n: n, t: t, u: u, threshold: rec.threshold, chance: full.chance, reduced_chance: reduced ? reduced.chance : null,
      fragility: full.fragility, rows: full.rows, offer_id: offer ? offer.id : null, held: held});
    if (held) {
      rec.history.push({t: t, kind: 'offer_held', round: n});
    } else if (offer) {
      offer.consent = consentFor(S, rec, offer);
      rec.offer = offer;
      rec.status = 'settlement_pending';
      rec.response_phase += 1;
      rec.history.push({t: t, kind: 'offer', offer_id: offer.id, fulfilment: offer.fulfilment});
    } else {
      rec.rejected = true;
      rec.history.push({t: t, kind: 'refused', round: n});
      if (rec.status === 'active') authoritiesAfterRefusal(Q, rec, t, n);
    }
    return offer;
  }

  // ---- The authorities (17.5, 17.16.5; decision 3A of stage 6) -----------------------------------------------

  function cabinetProfile(S) {
    const cabinet = S.cabinet;
    if (!cabinet || cabinet.status === 'ended') return 'protect';
    if (cabinet.configuration_id === 'chjeno_piast') return 'repress';
    if ((cabinet.partner_ids || []).indexOf('pps') >= 0) return 'settle';
    // Z — 2.14 (W2A): while PPS backs the President from outside, his police leave our strikes alone (PolishSecurity.presidentShield).
    if (globalThis.PolishSecurity && globalThis.PolishSecurity.presidentShield && globalThis.PolishSecurity.presidentShield(S)) return 'protect';
    // Z — 2.06 (decision 1A of 20 XII 2026): in chapter III the police of a cabinet of the camp or of the right break up our strikes, as the
    // police of Chjeno-Piast did in chapter I (a gameplay simplification, PL-CARDS-2.06).
    // Z — 2.10 (decision 2A): also in chapter IV.
    if (rules.chapterNumber(S) >= 3 && (cabinet.sanacja || cabinet.party === 'zln' || (cabinet.partner_ids || []).indexOf('zln') >= 0)) return 'repress';
    return 'protect';
  }

  // One answer of the state in the phase of the protest (B8+B10): a PPS minister replaces the cabinet only within its
  // competence — Labour mediates, the Interior disposes of the police, the Military Affairs decide the railways;
  // Labour gives no order to the police.
  function stateResponse(S) {
    const cabinet = S.cabinet, portfolios = cabinet && cabinet.portfolios ? cabinet.portfolios : {};
    const profile = cabinetProfile(S);
    return {profile_id: STATE_PROFILE_ID, profile: profile,
      labour: portfolios.labor === 'pps' ? 'pps_mediation' : 'cabinet',
      police: portfolios.interior === 'pps' ? 'pps_protection' : profile,
      railways: portfolios.reichswehr === 'pps' ? 'pps' : profile === 'repress' ? 'militarize' : 'none'};
  }

  function averageCompliance(S, rec, line) {
    return rec.branches.reduce((n, b) => n + callCompliance(S, S.unions[b], line), 0) / Math.max(1, rec.branches.length);
  }

  // After a refused round of an active strike a repressive police answers with the named measure, and on the railways
  // the cabinet militarises them (once each); a clash is drawn once for this phase of the meeting (17.5). Grievance,
  // violence and exposure are recorded for stage 7 (decision 1A); the Milicja loses 2% of the people it assigned.
  function authoritiesAfterRefusal(Q, rec, t, round) {
    const S = Q.S, response = rec.state_response || stateResponse(S);
    rec.state_response = response;
    // Z — 0.99: the order of the card „Policja” keeps the police from repressing a lawful strike for half a year.
    if (response.police !== 'repress' || (S.security && S.security.protect_until !== undefined && S.security.protect_until !== null && S.security.protect_until > t)) return null;
    let changed = false;
    if (!rec.repression) {
      rec.repression = {since: t, decided: false};
      addDemand(rec, 'repression', t);
      changed = true;
    }
    if (rec.branches.indexOf('rail') >= 0 && response.railways === 'militarize' && !rec.rail_militarized) {
      rec.rail_militarized = {since: t};
      addDemand(rec, 'rail_militarization', t);
      recordPendingEffect(S, {id: rec.id + ':rail_militarization', system: 'grievance', stage: 7, value: 10, cause: 'rail_militarization', branches: ['rail']});
      changed = true;
    }
    if (rec.kind === 'wage_case' && t >= KRAKOW_WINDOW[0] && t <= KRAKOW_WINDOW[1]) rec.krakow = true;
    if (changed) rec.response_phase += 1;
    const risk = clip(0.10 + 0.004 * (rec.uncontrolled_participation || 0) + 0.25 + 0.20 * 0 - 0.20 * averageCompliance(S, rec, 'strike'), 0, 0.90);
    const u = rules.roll(S, 'strike:' + rec.id + ':clash:' + round);
    const clash = {t: t, round: round, risk: risk, u: u, clash: u < risk, militia_lost: 0};
    if (clash.clash) {
      recordPendingEffect(S, {id: rec.id + ':violence:' + round, system: 'violence', stage: 7, value: 10, cause: 'strike_clash'});
      recordPendingEffect(S, {id: rec.id + ':repression_exposure:' + round, system: 'repression_exposure', stage: 7, value: 1,
        branches: rec.branches.slice(), exposure_cut: rec.protection ? rec.protection.exposure_cut : 0});
      if (rec.protection && !rec.protection.guard) {
        const lost = Math.round(MILITIA_LOSS * rec.protection.people);
        S.militia.strength = Math.max(0, S.militia.strength - lost);
        rec.protection.lost += lost;
        clash.militia_lost = lost;
      }
    }
    rec.clashes.push(clash);
    return clash;
  }

  // ---- The settlement and its execution (14.5, 17.5) --------------------------------------------------

  function signSettlement(Q, rec, offer, agreedEnd) {
    const t = Q.time, id = 'set-' + rec.id + '-' + (rec.settlements.length + 1);
    const settlement = {id: id, kind: 'strike_settlement', strike_id: rec.id, branches: rec.branches.slice(), signed_at: t, status: 'active',
      clauses: offer.clauses.map(c => ({id: id + ':' + c.kind, kind: c.kind, executor: c.executor, due_at: t + 1, weight: 1, status: 'pending',
        executed_at: null})),
      fulfilment: offer.fulfilment, agreed_end: agreedEnd, relief_recorded: false, reaction: null, history: [{t: t, kind: 'signed'}]};
    rec.settlements.push(settlement);
    return settlement;
  }

  // P: employers pay the wages and the conditions they signed at the due date; other executors come with 6b.
  function executorActs(S, clause) {
    return clause.executor === 'employers';
  }

  // 4.2 step 4: the due clauses of signed settlements are executed before the economy of the period, so an agreed
  // rise counts from the month after the signature (17.5; archived M02 profile). The first full execution records
  // the relief of 14.5 once per settlement; grievance comes with stage 7 (decision 1A of stage 6).
  function executeSettlements(Q, t) {
    const S = Q.S;
    for (const rec of records(S)) {
      for (const settlement of rec.settlements) {
        if (settlement.status !== 'active') continue;
        for (const clause of settlement.clauses) {
          if (clause.status !== 'pending' || t < clause.due_at || !executorActs(S, clause)) continue;
          clause.status = 'executed';
          clause.executed_at = t;
          settlement.history.push({t: t, kind: 'executed', clause_id: clause.id});
        }
        if (settlement.clauses.every(c => c.status === 'executed')) {
          settlement.status = 'executed';
          settlement.executed_at = t;
          if (!settlement.relief_recorded) {
            settlement.relief_recorded = true;
            // Z — 0.87: works councils relieve the grievance twice as much.
            const councils = settlement.clauses.some(c => c.kind === 'councils');
            recordPendingEffect(S, {id: settlement.id + ':relief', system: 'grievance', stage: 7, value: councils ? COUNCILS_RELIEF : -4, cause: 'settlement_executed',
              branches: settlement.branches.slice()});
          }
        }
      }
    }
  }

  // Effects on grievance and radicalisation wait for stage 7 (decision 1A of stage 6): each is recorded once by ID.
  function recordPendingEffect(S, effect) {
    const list = S.strikes.pending_effects;
    if (list.some(e => e.id === effect.id)) return false;
    list.push(Object.assign({t: S.turn.last_settled_time}, effect));
    return true;
  }

  function wageAgreementInput(S, t) {
    let pp = 0;
    // Collective agreements of the branches (8.1, 17.12): signed by the employers, +2 for two months of their scope.
    for (const id of BRANCHES) {
      for (const agreement of S.unions[id].agreements || []) {
        if (agreement.kind === 'collective' && t >= agreement.starts_at && t < agreement.expires_at) pp += agreement.wage_pp * agreement.covered_share;
      }
    }
    for (const rec of records(S)) {
      for (const settlement of rec.settlements) {
        const wages = settlement.clauses.filter(c => c.kind === 'wages' && c.status === 'executed')[0];
        if (!wages || t < wages.executed_at || t >= wages.executed_at + WAGE_AGREEMENT_MONTHS) continue;
        pp += WAGE_AGREEMENT_PP * (settlement.wage_factor || 1) * settlement.branches.reduce((n, b) => n + WAGE_SCOPE[b], 0);
      }
    }
    return pp;
  }

  // ---- One month (4.2 steps 4 and 6) ----------------------------------------------------------------------

  // Z — 1.68 (decision 6A of 5 XII 2026): a cause records its month (`at`), so the card can name it and an unanswered dispute ends by
  // itself after a year (GRUDGE_EXPIRY_MONTHS); an older cause without `at` reads the month from its id when it has one.
  const GRUDGE_EXPIRY_MONTHS = 12;
  function addCause(branch, id, amount, t) {
    if (branch.dissent_causes.some(c => c.id === id)) return;
    const cause = {id: id, amount: amount, status: 'open'};
    if (typeof t === 'number') cause.at = t;
    branch.dissent_causes.push(cause);
  }
  function causeTime(cause) {
    if (typeof cause.at === 'number') return cause.at;
    const m = /:t(\d+)$/.exec(String(cause.id));
    return m ? Number(m[1]) : null;
  }
  // The dissent and the trust of the branch stay as they are; only the dispute with the leadership ends.
  function expireCauses(S, t) {
    for (const id of BRANCHES) {
      const branch = S.unions[id];
      for (const cause of (branch && branch.dissent_causes) || []) {
        const at = causeTime(cause);
        if (cause.status === 'open' && at !== null && t - at >= GRUDGE_EXPIRY_MONTHS) { cause.status = 'expired'; cause.expired_at = t; }
      }
    }
  }

  // The end imposed without the agreed conditions: dissent +10 and trust −8 (14.5).
  function imposeEnd(branch, rec, t, S) {
    branch.dissent = clip(branch.dissent + 10, 0, 100);
    branch.trust = clip(branch.trust - trustLoss(S, 8), 0, 100);
    addCause(branch, 'imposed_end:' + rec.id + ':t' + t, 10, t);
  }

  function processStrike(Q, rec, t, striking) {
    const S = Q.S;
    for (const b of rec.branches) {
      const branch = S.unions[b];
      // After PPS withdrew its support (17.5.1 „order”) those who follow the call to end leave the action.
      const followers = rec.pps_support ? 1 : 1 - callCompliance(S, branch, 'agreed_end');
      const value = participation(S, b) * followers;
      // Z — 0.86: the party pays the strike pay of the branch for the month, or the strikers go without it.
      const coverage = strikePayable(S) ? 1 : 0;
      if (coverage) {
        S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - strikeCost(S), 6));
        rec.cost_paid = round(rec.cost_paid + strikeCost(S), 6);
      }
      rec.participants[b] = value * (coverage ? 1 : UNPAID_SHARE);
      rec.coverage[b] = coverage;
      if (coverage < 1) {
        branch.dissent = clip(branch.dissent + UNDERFUNDED_DISSENT, 0, 100);
        addCause(branch, 'underfunded:' + rec.id + ':t' + t, UNDERFUNDED_DISSENT, t);
      }
      rec.disruption[b] = Math.min(100, rec.participants[b] + (rec.uncontrolled_participation || 0)) * sectorImportance(b, t) / 100;
      striking[b] = true;
    }
    // Z — 1.33: the strike pay of the branch that strikes in solidarity (Z — 1.34: of every other branch in a general strike).
    for (let i = 0; i < extraBranches(rec) && strikePayable(S); i++) {
      S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - strikeCost(S), 6));
      rec.cost_paid = round(rec.cost_paid + strikeCost(S), 6);
    }
    rec.last_processed_time = t;
    rec.history.push({t: t, kind: 'month', participants: copy(rec.participants), coverage: copy(rec.coverage)});
  }

  // 4.2 step 4, before the economy of period t: due settlement clauses (14.5), the strike pay of each active strike from the
  // party's money (14.2–14.3; Z — 0.86), fatigue (17.4), and the inputs of strikes and wage agreements to the economy (17.4, 11.4).
  function beginMonth(Q, settlement) {
    if (!ready(Q) || !settlement) return null;
    const S = Q.S, t = settlement.t;
    // Once per period: a second visit of the same settlement changes nothing (4.2).
    if (S.strikes.begun_t === t) return S.strikes.inputs;
    S.strikes.begun_t = t;
    const clock = {time: Q.time, year: Q.year, month: Q.month};
    Q.time = t; Q.year = rules.yearOf(t); Q.month = rules.monthOf(t);
    try {
      executeSettlements(Q, t);
      expireCauses(S, t);
      const striking = {};
      for (const rec of records(S, STRIKING)) if (rec.last_processed_time !== t) processStrike(Q, rec, t, striking);
      for (const id of BRANCHES) {
        const branch = S.unions[id];
        branch.fatigue = clip(branch.fatigue + (striking[id] ? FATIGUE_STEP : -FATIGUE_STEP), 0, 100);
      }
      const byBranch = {};
      for (const id of BRANCHES) byBranch[id] = 0;
      for (const rec of records(S, STRIKING)) for (const b of rec.branches) byBranch[b] = Math.max(byBranch[b], rec.disruption[b] || 0);
      const disruption = Math.min(100, BRANCHES.reduce((n, id) => n + DISRUPTION_WEIGHTS[id] * byBranch[id], 0));
      S.strikes.inputs = {t: t, strike_disruption: disruption, by_branch: byBranch, wage_agreement_pp: wageAgreementInput(S, t)};
      return S.strikes.inputs;
    } finally {
      Q.time = clock.time; Q.year = clock.year; Q.month = clock.month;
    }
  }

  // 4.2 step 6, after the party's ledger: one round of talks for each active strike without an open offer, and the
  // end of a strike that has no active participants left (exhausted).
  function endMonth(Q, settlement) {
    if (!ready(Q) || !settlement) return null;
    const S = Q.S, t = settlement.t;
    if (S.strikes.ended_t === t) return S.strikes;
    S.strikes.ended_t = t;
    const clock = {time: Q.time, year: Q.year, month: Q.month};
    Q.time = t; Q.year = rules.yearOf(t); Q.month = rules.monthOf(t);
    try {
      for (const rec of records(S, ['active'])) {
        if (rec.awaiting_rejection) continue;
        if (!rec.pps_support && rec.last_processed_time === t) {
          endRecord(S, rec, 'withdrawn', t, Q);
          continue;
        }
        const active = rec.branches.reduce((n, b) => n + (rec.participants[b] || 0), 0);
        if (rec.last_processed_time === t && active < 0.5) {
          endRecord(S, rec, 'exhausted', t, Q);
          continue;
        }
        if (!rec.rounds.some(r => r.t === t)) negotiationRound(Q, rec, t);
      }
      // 17.16.5: a wage demand without an accepted settlement by the next settlement: +8 grievance once (stage 7).
      for (const rec of records(S).filter(r => r.kind === 'wage_case' && r.case_opened_at !== null && r.case_opened_at < t)) {
        if (!rec.settlements.some(x => x.status !== 'breached')) {
          recordPendingEffect(S, {id: rec.id + ':rejected_wage_demand', system: 'grievance', stage: 7, value: 8, cause: 'rejected_wage_demand',
            branches: rec.branches.slice()});
        }
      }
      govStrikeMonth(Q, t);
      settleUnionMood(Q, t);
      watchWages(Q, t);
      watchHarvest(Q, t);
      recordPlants(Q, t);
      expireRecords(S, t);
      return S.strikes;
    } finally {
      Q.time = clock.time; Q.year = clock.year; Q.month = clock.month;
    }
  }

  // ---- Plants (decision 2A of stage 6; 17.12) ---------------------------------------------------------------

  function newPlant(Q, branch, cause, t) {
    const E = Q.S.enterprises;
    E.seq += 1;
    const id = 'plant-' + E.seq + '-' + branch + '-t' + t;
    E.records[id] = {id: id, seq: E.seq, profile_id: PLANT_PROFILE_ID, branch: branch, owner: 'private', cause: cause, created_at: t,
      status: 'threatened', capacity: 100 - PLANT_LOST_CAPACITY, lost_capacity: PLANT_LOST_CAPACITY, workers_share: PLANT_WORKERS_SHARE,
      exemption: null, rescue_project_id: null, public_act_id: null, management: 'its private owner', representation: null,
      codecision_project_id: null, employment_commitment: null, pending_effects: [], history: [{t: t, kind: 'recorded', cause: cause}]};
    Q.S.history.reasons.push({t: t, kind: 'plant_recorded', plant_id: id, cause: cause});
    return E.records[id];
  }

  // Once per episode: a plant is recorded when a crisis or a reaction begins, and for each branch of an exhausted strike.
  function recordPlants(Q, t) {
    const S = Q.S, E = S.enterprises, watch = E.watch || (E.watch = {business_reaction: false, credit_crisis: false});
    const business = S.economy.business_state === 'active', credit = economy.creditCrisis(S.economy, t);
    if (business && !watch.business_reaction) newPlant(Q, 'industry', 'business_reaction', t);
    if (credit && !watch.credit_crisis) newPlant(Q, 'industry', 'credit_crisis', t);
    watch.business_reaction = business;
    watch.credit_crisis = credit;
    for (const rec of records(S).filter(r => r.outcome === 'exhausted' && r.ended_at === t && !r.plants_recorded)) {
      rec.plants_recorded = true;
      for (const b of rec.branches) newPlant(Q, b, 'exhausted_strike:' + rec.id, t);
    }
  }

  function plants(S, filter) {
    return Object.keys(S.enterprises.records).sort().map(id => S.enterprises.records[id]).filter(filter || (() => true));
  }

  // The name of a plant on the screen; stored = true gives the English name that the records of S keep (decision 5A).
  function plantName(plant, stored) {
    const en = PLANT_KINDS[plant.branch] + ' no. ' + plant.seq;
    return stored ? en : L(en, PLANT_KINDS_PL[plant.branch] + ' nr ' + plant.seq);
  }
  rules.registerStoredText(text => {
    const m = /^(industrial plant|railway workshop|estate) no\. (\d+)$/.exec(text);
    const branch = m ? Object.keys(PLANT_KINDS).filter(b => PLANT_KINDS[b] === m[1])[0] : null;
    return branch ? PLANT_KINDS_PL[branch] + ' nr ' + m[2] : undefined;
  });

  const PLANT_STATUS = Object.freeze({threatened: 'in difficulty', rescued: 'rescued'});
  const PLANT_STATUS_PL = Object.freeze({threatened: 'w trudnościach', rescued: 'uratowany'});

  function describePlant(plant) {
    if (PL()) {
      const bits = [PLANT_STATUS_PL[plant.status] || plant.status, plant.owner === 'public' ? 'właściciel publiczny' : 'właściciel prywatny'];
      if (plant.lost_capacity > 0) bits.push('zdolność produkcyjna ' + plant.capacity + '%');
      if (plant.exemption && plant.exemption.status === 'active') bits.push('odstępstwo do ' + dateOf(plant.exemption.expires_at - 1));
      if (plant.public_act_id && plant.owner !== 'public') bits.push('akt kontroli publicznej przed izbami');
      if (plant.representation) bits.push(plant.representation.variant === 'decision_rights' ? 'współdecydowanie robotników' : 'konsultacja z robotnikami');
      const name = plantName(plant);
      return name.charAt(0).toUpperCase() + name.slice(1) + ' (' + party.BRANCH_NAMES_PL[plant.branch].toLowerCase() + '): ' + bits.join(', ') + '.';
    }
    const bits = [PLANT_STATUS[plant.status] || plant.status, (plant.owner === 'public' ? 'public' : 'private') + ' owner'];
    if (plant.lost_capacity > 0) bits.push('capacity ' + plant.capacity + '%');
    if (plant.exemption && plant.exemption.status === 'active') bits.push('derogation until ' + dateOf(plant.exemption.expires_at - 1));
    if (plant.public_act_id && plant.owner !== 'public') bits.push('act of public control before the chambers');
    if (plant.representation) bits.push(plant.representation.variant === 'decision_rights' ? 'workers’ co-decision' : 'workers’ consultation');
    return 'The ' + plantName(plant) + ' (' + BRANCH_NAMES[plant.branch].toLowerCase() + '): ' + bits.join(', ') + '.';
  }

  function plantsLine(S) {
    const list = S.enterprises ? plants(S) : [];
    return list.length ? L('Recorded plants: ', 'Zakłady na liście resortu: ') + list.map(describePlant).join(' ') :
      L('No plant is recorded: a credit crisis, an active reaction of business or a strike ended by exhaustion records one.',
        'Na liście resortu nie ma żadnego zakładu; ' + PLANT_HINT_PL + '.');
  }

  // ---- Collective agreements and derogations (card 8.1; 17.12) ---------------------------------------------

  function collectiveStatus(Q, branch) {
    const S = Q.S, t = Q.time, union = S.unions && S.unions[branch];
    if (!union) return no(L('Unknown branch.', 'Nieznana branża.'));
    if (records(S).some(r => LIVE.indexOf(r.status) >= 0 && r.branches.indexOf(branch) >= 0)) {
      return no(L('A dispute of this branch is open: its settlement decides the wages.', 'Spór w tej branży jest otwarty: o płacach zdecyduje jego ugoda.'));
    }
    const running = (union.agreements || []).filter(a => a.kind === 'collective' && t < a.term_until)[0];
    if (running) return no(L('The collective agreement of this branch runs until ' + dateOf(running.term_until - 1) + '.',
      'Układ zbiorowy tej branży obowiązuje do ' + dateOf(running.term_until - 1) + '.'));
    // P: employers ready to sign — none while the reaction of business is active (11.7).
    if (S.economy.business_state === 'active') return no(L('The employers refuse new agreements while the industrialists hold back investment.', 'Pracodawcy odmawiają nowych układów, dopóki przemysłowcy wstrzymują inwestycje.'));
    return OK;
  }

  // Z — 0.94 (the decisions of 24 X 2026): the Labour card signs in the branch where our union is strongest (the largest reach) among
  // those that can sign now; ties by the order of the branches.
  function collectiveTarget(Q) {
    const S = Q.S;
    return BRANCHES.filter(b => collectiveStatus(Q, b).available).sort((a, b) => S.unions[b].reach - S.unions[a].reach)[0] || null;
  }

  function signCollective(Q, branch) {
    const status = collectiveStatus(Q, branch);
    if (!status.available) throw new Error('signCollective: ' + branch + ': ' + status.reason);
    const S = Q.S, t = Q.time;
    const agreement = {id: 'coll-' + branch + '-t' + t, kind: 'collective', employer: 'employers:' + branch, union: branch,
      covered: 'the workers of the branch', covered_share: 1, conditions: ['wages'], wage_pp: WAGE_AGREEMENT_PP * WAGE_SCOPE[branch],
      signed_at: t, starts_at: t, expires_at: t + WAGE_AGREEMENT_MONTHS, term_until: t + COLLECTIVE_TERM, status: 'active', signed_by: 'pps_labour'};
    S.unions[branch].agreements.push(agreement);
    S.history.reasons.push({t: t, kind: 'collective_agreement', branch: branch, agreement_id: agreement.id});
    return agreement;
  }

  // Z — 1.78 (the bill cards of 12 XII 2026; P): the government gives way to the pressure of our unions (a memorandum or a general strike
  // against high prices): wages in the branch rise as under a collective agreement, for its two months.
  function pressureAgreement(Q, branch, signedBy) {
    const S = Q.S, t = Q.time, union = S.unions && S.unions[branch];
    if (!union) return null;
    const agreement = {id: 'coll-' + branch + '-t' + t + '-' + signedBy, kind: 'collective', employer: 'employers:' + branch, union: branch,
      covered: 'the workers of the branch', covered_share: 1, conditions: ['wages'], wage_pp: WAGE_AGREEMENT_PP * WAGE_SCOPE[branch],
      signed_at: t, starts_at: t, expires_at: t + WAGE_AGREEMENT_MONTHS, term_until: t + WAGE_AGREEMENT_MONTHS, status: 'active', signed_by: signedBy};
    union.agreements.push(agreement);
    S.history.reasons.push({t: t, kind: 'collective_agreement', branch: branch, agreement_id: agreement.id, by: signedBy});
    return agreement;
  }

  // The legal basis of a derogation is the law on working time in force: the inspection of card 8.1 (P).
  function workingTimeLaw(S) {
    return Object.keys(S.projects).sort().map(id => S.projects[id])
      .filter(p => p && p.type === 'labor_inspection' && p.authorized && p.status !== 'repealed')[0] || null;
  }

  function derogationTarget(S) {
    return plants(S, p => p.status === 'threatened' && !(p.exemption && p.exemption.status === 'active'))[0] || null;
  }

  // Z — 0.94 (the decisions of 24 X 2026): a derogation rests on the act on working time of 1919 itself (P), so it no longer needs the
  // inspection of the Labour card; the inspection is still named as its basis when it is in force.
  // Z — 1.21 (decision 2B of 22 XI 2026): the derogation is always open — for a recorded plant in difficulty as before, otherwise for
  // the plants in difficulty in general (a device of the game: no list of plants), one at a time for half a year.
  const DEROGATION_GENERAL_GRIEVANCE = 1;
  const generalDerogationActive = (S, t) => !!(S.economy.general_derogation && t < S.economy.general_derogation.expires_at);
  function derogationStatus(Q) {
    const S = Q.S;
    if (!derogationTarget(S) && generalDerogationActive(S, Q.time)) {
      return no(L('Derogations are in force until ' + dateOf(S.economy.general_derogation.expires_at - 1) + '.',
        'Odstępstwa obowiązują do ' + dateOf(S.economy.general_derogation.expires_at - 1) + '.'));
    }
    return OK;
  }

  function grantDerogation(Q) {
    const status = derogationStatus(Q);
    if (!status.available) throw new Error('grantDerogation: ' + status.reason);
    const S = Q.S, t = Q.time, plant = derogationTarget(S), law = workingTimeLaw(S);
    if (!plant) {
      const id = 'derogation-general-t' + t;
      S.economy.general_derogation = {id: id, starts_at: t, expires_at: t + DEROGATION_MONTHS};
      economy.changeBusinessPressure(S, DEROGATION_BUSINESS, id, t, 'derogation');
      electorate.changeCells(S, cell => cell.class_id === 'workers' && cell.employment === 'employed', {grievance: DEROGATION_GENERAL_GRIEVANCE});
      S.history.reasons.push({t: t, kind: 'derogation_general', expires_at: t + DEROGATION_MONTHS});
      return null;
    }
    const id = 'derogation-' + plant.id + '-t' + t;
    plant.exemption = {restriction_id: id, basis: law ? law.law_id || law.id : 'the act of 18 XII 1919 on working time', scope: 'working time in this plant only', starts_at: t,
      expires_at: t + DEROGATION_MONTHS, status: 'active'};
    economy.changeBusinessPressure(S, DEROGATION_BUSINESS, id, t, 'derogation');
    plant.pending_effects.push({id: id + ':grievance', system: 'grievance', stage: 7, value: DEROGATION_GRIEVANCE,
      recipients: 'the workers of the plant', share: plant.workers_share, branch: plant.branch});
    plant.history.push({t: t, kind: 'derogation', restriction_id: id, expires_at: plant.exemption.expires_at});
    return plant;
  }

  // Collective agreements and derogations end at their dates, without undoing what they did once.
  function expireRecords(S, t) {
    for (const b of BRANCHES) {
      for (const a of S.unions[b].agreements || []) {
        if (a.kind === 'collective' && a.status === 'active' && t >= a.term_until - 1) a.status = 'expired';
      }
    }
    for (const plant of plants(S, p => p.exemption && p.exemption.status === 'active' && t >= p.exemption.expires_at - 1)) {
      plant.exemption.status = 'expired';
      plant.history.push({t: t, kind: 'derogation_expired', restriction_id: plant.exemption.restriction_id});
    }
  }

  // ---- The wage case of 1923 (17.16.5, 17.5; card catalogue 9.8) ---------------------------------------------

  // Read after the economy of period t: three completed months below 80 open one case of the covered wage earners, at
  // the earliest three months after the last case closed; branches already in a dispute keep it.
  // 17.5 (stage 7): the grievance of the employed workers' cells opens the case at 60, as three months of low wages do.
  const WAGE_CASE_GRIEVANCE = 60;

  function workersGrievance(S) {
    const cells = S.society && Array.isArray(S.society.cells) ? S.society.cells.filter(c => c.class_id === 'workers' && c.employment === 'employed') : [];
    const mass = cells.reduce((n, c) => n + c.mass, 0);
    return mass > 0 ? cells.reduce((n, c) => n + c.mass * (c.grievance || 0), 0) / mass : 0;
  }

  function watchWages(Q, t) {
    const S = Q.S, watch = S.strikes.wage_watch;
    if (watch.last_checked === t) return null;
    watch.last_checked = t;
    watch.months_below = S.economy.real_wage < WAGE_CASE_LIMIT ? watch.months_below + 1 : 0;
    const aggrieved = !!S.politics && workersGrievance(S) >= WAGE_CASE_GRIEVANCE;
    // Z — 0.57 (item 13 of the play notes of 5 X 2026): one wage case per cause (17.16.5 P: a new case needs a new demand or
    // cause; an accepted settlement closes the escalation of its dispute). After a case opens, the next one needs wages back
    // at the limit and the grievance below its threshold first, then a new fall. A save without the mark latches when it
    // already has a wage case.
    if (watch.latched === undefined) watch.latched = records(S).some(r => r.kind === 'wage_case');
    if (watch.latched && S.economy.real_wage >= WAGE_CASE_LIMIT && !aggrieved) watch.latched = false;
    // Z — 2.06 (the outline of chapter III: „Zapalnikiem jest strajk, najwcześniej w 1934 roku”): in chapter III, from January 1934, the
    // workers present new wage demands once a year while wages are low or their grievance is high, so that a strike can be called again.
    if (watch.latched && rules.chapterNumber(S) >= 3 && t + 1 >= WAGE_CASE_C3_FROM &&
      (!Number.isFinite(watch.last_case_at) || rules.yearOf(watch.last_case_at + 1) < rules.yearOf(t + 1))) watch.latched = false;
    if (watch.latched) return null;
    if (watch.months_below < WAGE_CASE_MONTHS && !aggrieved) return null;
    if (records(S, LIVE).some(r => r.kind === 'wage_case')) return null;
    const last = records(S).filter(r => r.kind === 'wage_case').map(r => r.ended_at || r.case_opened_at).sort((a, b) => b - a)[0];
    if (last !== undefined && last !== null && t - last < CASE_COOLDOWN) return null;
    const branches = WAGE_CASE_BRANCHES.filter(b => !branchRecord(S, b));
    if (!branches.length) return null;
    const rec = newRecord(Q, {kind: 'wage_case', branches: branches, demands: [{kind: 'wages'}], level: 'limited', threshold: THRESHOLDS.limited,
      status: 'negotiating', rejected: true, pps_answered: false, case_opened_at: t});
    watch.last_case_at = t;
    watch.latched = true;
    rec.history.push({t: t, kind: 'wage_demand_presented', months_below: watch.months_below, grievance: round(workersGrievance(S), 2)});
    S.history.reasons.push({t: t, kind: 'wage_case', strike_id: rec.id});
    return rec;
  }

  function caseRecord(S) {
    return records(S, ['negotiating']).filter(r => r.kind === 'wage_case' && !r.pps_answered)[0] || null;
  }

  function caseDue(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const rec = caseRecord(Q.S);
    if (rec) Q.S.strikes.due.polish_event_strike_1923 = rec.id + ':opened';
    else delete Q.S.strikes.due.polish_event_strike_1923;
    return !!rec;
  }

  // 17.5: the limited action and the political demand are open in a dispute with an unresolved or rejected demand (the
  // grievance of 15.1 comes with stage 7); talks are always possible.
  function caseStatus(Q, strategy) {
    const S = Q.S, rec = caseRecord(S);
    if (!rec) return no('');
    if (strategy === 'negotiate') return OK;
    if (strategy === 'economic_strike' || strategy === 'cabinet_resignation') {
      return rec.rejected ? OK : no(L('Needs an unresolved or rejected demand in this dispute.', 'Wymaga nierozstrzygniętego albo odrzuconego postulatu w tym sporze.'));
    }
    return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
  }

  // B8+B10 (17.5): one answer of PPS, 0 T, and the state's answer in the same phase. Talks bring the government's answer
  // at once; a strike goes on to the partner and protection steps.
  function caseChoose(Q, strategy) {
    party.syncMirrors(Q);
    const status = caseStatus(Q, strategy);
    if (!status.available) throw new Error('caseChoose: ' + status.reason);
    const S = Q.S, t = Q.time, rec = caseRecord(S);
    rec.pps_answered = true;
    rec.strategy = strategy;
    rec.state_response = stateResponse(S);
    S.history.actions.push({t: t, action_id: 'society.strike_1923.' + strategy, strike_id: rec.id, cost_t: 0});
    rec.history.push({t: t, kind: 'strategy', strategy: strategy});
    if (strategy === 'negotiate') {
      const offer = negotiationRound(Q, rec, t);
      if (offer) {
        offer.status = 'accepted';
        const settlement = signSettlement(Q, rec, offer, true);
        rec.agreed_end = true;
        endRecord(S, rec, 'agreement', t, Q);
        return result(Q, L('The talks succeed before any strike: ' + offer.clauses.map(c => CLAUSES[c.kind].name).join(', ') + ' (settlement ' +
          settlement.id + ', due next month). No strike pay is needed.',
          'Rozmowy kończą się sukcesem jeszcze przed strajkiem: ' + offer.clauses.map(c => clauseName(c.kind)).join(', ') + ' (ugoda wejdzie w życie w przyszłym miesiącu). Zasiłek strajkowy nie jest potrzebny.'));
      }
      return result(Q, L('The government refuses the limited wage demand. The dispute stays open; a strike can still be started from the unions’ ' +
        'agenda (1 T). The refusal is not a concession.', 'Rząd odrzuca ograniczony postulat płacowy. Spór trwa; strajk można nadal ogłosić na karcie związków.'));
    }
    if (strategy === 'cabinet_resignation') {
      addDemand(rec, 'cabinet_resignation', t);
      // 17.5: the Left −3 dissent under the matching line; the Centre +8 without the agreed line.
      if (S.actors.pps.strategy.direction === 'class_independence') {
        government.factionReaction(Q, 'lewica', {dissent: -3}, {id: 'strike.political:' + rec.id + ':lewica', kind: 'strike_goal', reverse: null});
      } else {
        government.factionReaction(Q, 'centrum', {dissent: 8}, {id: 'strike.political:' + rec.id + ':centrum', kind: 'strike_goal', reverse: null});
      }
    }
    rec.status = 'active';
    rec.started_at = t;
    openSteps(S, rec);
    party.writeMirrors(Q);
    return result(Q, L((strategy === 'cabinet_resignation' ? 'A strike with the demand that the cabinet resign (threshold 80): ' : 'A limited strike for wages and ' +
      'working conditions: ') + rec.branches.map(b => BRANCH_NAMES[b]).join(' and ') + '. The costs come from the union funds every active month.',
      (strategy === 'cabinet_resignation' ? 'Strajk z żądaniem dymisji rządu: ' : 'Ograniczony strajk o płace i warunki pracy: ') +
      branchList(rec.branches) + '. Za każdy miesiąc strajku partia płaci zasiłek strajkowy.'));
  }

  // ---- The partner and the protection of a strike (9.6, 17.5; card catalogue 9.7) ----------------------------

  function communistsActive(S, rec) {
    if (!rec.branches.some(b => PARTNER_BRANCHES.indexOf(b) >= 0)) return false;
    return electorate.aggregate(S, cell => cell.class_id === 'workers', 'kpp') >= PARTNER_PRESENCE;
  }

  function openSteps(S, rec) {
    rec.steps = {cooperation: communistsActive(S, rec) ? 'pending' : 'none', protection: 'pending'};
    if (rec.branches.some(b => PARTNER_BRANCHES.indexOf(b) < 0) && !communistsActive(S, rec)) rec.steps.cooperation = 'none';
    // The Bund: a strike of industry is a joint labour action while PPS keeps a line of cooperation (5.5, 10.8).
    rec.bund_joint = rec.branches.indexOf('industry') >= 0 && S.actors.pps.strategy.jewish_cooperation !== 'none';
  }

  function stepsRecord(S) {
    return records(S, STRIKING).filter(r => r.steps && (r.steps.cooperation === 'pending' || r.steps.protection === 'pending'))[0] || null;
  }

  function stepsStage(S) {
    const rec = stepsRecord(S);
    if (!rec) return 'done';
    return rec.steps.cooperation === 'pending' ? 'cooperation' : 'protection';
  }

  function demandLevel(rec) {
    return rec.level === 'structural' ? 'structural' : rec.level === 'broad' ? 'broad' : 'limited';
  }

  // Z — 1.86 (the user's decision of 13 XII 2026): the communists coordinate a strike with us once our relations are at least „chłodne”
  // (15 on the scale of the relations: wrogie, lodowate, chłodne…), not only from 20.
  const KPP_COORDINATION = 15;
  const kppTooCold = relation => L('Needs relations with the KPP that are at least cold; today they are ' + (relation < 5 ? 'hostile' : 'frigid') + '.',
    'Wymaga co najmniej chłodnych stosunków z KPP; dziś są ' + (relation < 5 ? 'wrogie' : 'lodowate') + '.');
  function cooperationStatus(Q, mode) {
    const S = Q.S, rec = stepsRecord(S);
    if (!rec || rec.steps.cooperation !== 'pending') return no('');
    const relation = S.actors.relations.kpp;
    if (mode === 'none') return OK;
    if (mode === 'full') {
      if (!(S.actors.kpp_channel && S.actors.kpp_channel.contact_open)) return no(L('Needs an open contact with the KPP.', 'Wymaga otwartego kontaktu z KPP.'));
      if (relation < 30) return no(L('Needs a relation of 30 with the KPP; it is ' + fmt(relation) + '.',
        'Wymaga relacji z KPP co najmniej 30; obecnie ' + fmt(relation) + '.'));
      if (party.goalFit(demandLevel(rec), PARTNER_GOAL) < 50) return no(L('The KPP does not accept these joint demands and rules of the end.', 'KPP nie przyjmuje tych wspólnych postulatów ani zasad zakończenia.'));
      return OK;
    }
    if (mode === 'limited') return relation >= KPP_COORDINATION ? OK : no(kppTooCold(relation));
    return no(L('Unknown mode.', 'Nieznany tryb.'));
  }

  // 9.6: full cooperation binds the partner's whole contribution, limited coordination half; its discipline is one
  // recorded draw against clip((relation + goal fit)/200, 0.10, 0.90). The Centre objects (+5 / +2) while the
  // acceptance inside PPS is below 60. No cooperation is no failed trial.
  function chooseCooperation(Q, mode) {
    party.syncMirrors(Q);
    const status = cooperationStatus(Q, mode);
    if (!status.available) throw new Error('chooseCooperation: ' + status.reason);
    return applyCooperation(Q, stepsRecord(Q.S), mode);
  }

  // The full or limited mode the communists accept for these demands now, or none (Z — 0.87: the strike page asks only yes or no).
  function cooperationMode(S, rec) {
    const relation = S.actors.relations.kpp;
    if (S.actors.kpp_channel && S.actors.kpp_channel.contact_open && relation >= 30 && party.goalFit(demandLevel(rec), PARTNER_GOAL) >= 50) return 'full';
    return relation >= KPP_COORDINATION ? 'limited' : null;
  }

  function applyCooperation(Q, rec, mode) {
    const S = Q.S, t = Q.time;
    const relation = S.actors.relations.kpp, fit = party.goalFit(demandLevel(rec), PARTNER_GOAL);
    const compliance = party.partnerCompliance(relation, fit);
    const bound = mode === 'full' ? PARTNER_CONTRIBUTION : mode === 'limited' ? PARTNER_CONTRIBUTION / 2 : 0;
    const coop = {mode: mode, contribution: PARTNER_CONTRIBUTION, bound: bound, unbound: PARTNER_CONTRIBUTION - bound, partner_goal: PARTNER_GOAL,
      fit: fit, compliance: compliance, complied: null, trial: false, resolved: false, pressure: {}};
    if (mode !== 'none') {
      const u = rules.roll(S, 'kpp_discipline:' + rec.id);
      coop.complied = u < compliance;
      coop.trial = party.recordTrial(S, {action_id: rec.id, kind: 'strike', strike_id: rec.id, mode: mode, terms: {level: demandLevel(rec)},
        partner_response: 'accepted', result: 'pending'});
      const objection = party.centrumObjection(S, mode);
      if (objection) government.factionReaction(Q, 'centrum', {dissent: objection}, {id: 'strike.kpp:' + rec.id, kind: 'strike_cooperation', reverse: null});
    }
    // The partner's part that keeps the agreement adds to the pressure on the agreed demand; a broken one goes to the
    // uncontrolled protest. The unbound part presses only for a demand the partner holds itself.
    const holds = LEVEL_ORDER.indexOf(PARTNER_GOAL) >= LEVEL_ORDER.indexOf(demandLevel(rec));
    const pressure = (coop.complied ? bound : 0) + (holds ? coop.unbound : 0);
    for (const b of rec.branches) coop.pressure[b] = pressure / rec.branches.length;
    if (mode !== 'none' && !coop.complied) rec.uncontrolled_participation = (rec.uncontrolled_participation || 0) + bound;
    rec.communist_cooperation = coop;
    rec.steps.cooperation = 'done';
    S.history.actions.push({t: t, action_id: 'society.strike_communist_cooperation.' + mode, strike_id: rec.id, cost_t: 0});
    party.writeMirrors(Q);
    // Z — 1.16 (the user's request of 8 XI 2026): the result without the chance in per cent.
    if (PL()) {
      return result(Q, mode === 'none' ? 'PPS zachowuje własne postulaty i sama prowadzi protest; komuniści działają na własną rękę.' :
        (mode === 'full' ? 'Wspólny komitet z komunistami na całą akcję' : 'Ograniczona koordynacja z komunistami') +
        ': KPP ' + (coop.complied ? 'przestrzega uzgodnionych zasad.' : 'łamie uzgodnione zasady.'));
    }
    return result(Q, mode === 'none' ? 'PPS keeps its own demands and leads the protest alone; the communists act on their own.' :
      (mode === 'full' ? 'A joint committee with the communists for the whole action' : 'Limited coordination with the communists') +
      ': the KPP ' + (coop.complied ? 'keeps' : 'breaks') + ' the agreed rules.');
  }

  function protectionStatus(Q, choice) {
    const S = Q.S, rec = stepsRecord(S);
    if (!rec || rec.steps.cooperation === 'pending' || rec.steps.protection !== 'pending') return no('');
    if (choice === 'none') return OK;
    if (S.militia.banned) return no(L('Milicja PPS is banned.', 'Milicja PPS jest objęta zakazem działalności.'));
    if (!(S.militia.strength > 0)) return no(L('Milicja PPS has no members.', 'Milicja PPS nie ma członków.'));
    return S.party_orgs.cash + 1e-9 >= PROTECTION_COST ? OK : no(L('Needs 0.5 resources.', 'Wymaga pół jednostki środków.'));
  }

  // 17.5, 16.5: the Milicja protects the strikers with the people it assigns and 0.5 R; the protection cuts the
  // exposure of the covered people by min(0.40, 0.10 × force) (recorded for stage 7), it does not stop a clash.
  function chooseProtection(Q, choice) {
    party.syncMirrors(Q);
    const status = protectionStatus(Q, choice);
    if (!status.available) throw new Error('chooseProtection: ' + status.reason);
    return applyProtection(Q, stepsRecord(Q.S), choice);
  }

  // Whether the Milicja can protect a strike now (Z — 0.87: asked on the strike page).
  function protectionPossible(S) {
    if (S.militia.banned) return no(L('Milicja PPS is banned.', 'Milicja PPS jest objęta zakazem działalności.'));
    if (!(S.militia.strength > 0)) return no(L('Milicja PPS has no members.', 'Milicja PPS nie ma członków.'));
    return S.party_orgs.cash + 1e-9 >= protectionCost(S) ? OK : no(L('Needs 0.5 resources.', 'Wymaga pół jednostki środków.'));
  }

  function applyProtection(Q, rec, choice) {
    const S = Q.S, t = Q.time;
    rec.steps.protection = 'done';
    S.history.actions.push({t: t, action_id: 'strike.protection.' + choice, strike_id: rec.id, cost_t: 0});
    if (choice === 'none') return result(Q, L('The strike goes on without the Milicja.', 'Strajk trwa bez Milicji.'));
    S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - protectionCost(S), 6));
    const force = party.militiaForce(S).force;
    rec.protection = {people: S.militia.strength, force: force, exposure_cut: Math.min(0.40, 0.10 * force), lost: 0, since: t, guard: unionGuard(S)};
    party.writeMirrors(Q);
    // Z — 1.33: the result in plain words (it showed the force and the cost in units).
    return result(Q, L('Milicja PPS protects the strikers (' + S.militia.strength + ' people).', 'Milicja PPS chroni strajkujących (' + S.militia.strength + ' ' +
      rules.plural(S.militia.strength, 'osoba', 'osoby', 'osób') + ').') + (rec.protection.guard ? ' ' + L('As a union guard it costs nothing and loses no people.',
      'Jako straż związkowa nic nie kosztuje i nie traci ludzi.') : ''));
  }

  // ---- The answer of the Sejm: B11+B12 (17.5.1; card catalogue 7.10) -------------------------------------------

  function responseRecord(S) {
    return records(S, STRIKING).filter(r => !r.awaiting_rejection && r.response_phase > r.response_answered &&
      ((r.offer && r.offer.status === 'open') || r.repression) && !(r.steps && (r.steps.cooperation === 'pending' || r.steps.protection === 'pending')))[0] || null;
  }

  function responseDue(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const rec = responseRecord(Q.S);
    if (rec) Q.S.strikes.due.polish_event_strike_response = rec.id + ':' + rec.response_phase;
    else delete Q.S.strikes.due.polish_event_strike_response;
    return !!rec;
  }

  // Three answers, 0 T: demand the missing concession (the offer lapses, or the demands are put at once), seek a
  // settlement (accept the offer, or put one limited package), or back the restoration of order (PPS withdraws its
  // support without new concessions: unmet promises cost the union +10 dissent and −8 trust once; the call does not
  // end the protest and is no order to the police).
  // Z — 0.57 (item 13 of the play notes): when the offer meets every demand there is nothing more to demand; PPS accepts it
  // or backs the restoration of order.
  function responseStatus(Q, choice) {
    const rec = responseRecord(Q.S);
    if (!rec) return no(L('Nothing to answer.', 'Nie ma na co odpowiadać.'));
    if (choice === 'demands' && rec.offer && rec.offer.fulfilment >= 1) {
      return no(L('The offer already meets all the demands: there is nothing more to demand. Accept it, or back the restoration of order.',
        'Oferta spełnia już wszystkie postulaty: nie ma czego więcej żądać. Przyjmij ją albo poprzyj przywrócenie porządku.'));
    }
    return OK;
  }

  function responseChoose(Q, choice) {
    party.syncMirrors(Q);
    const S = Q.S, t = Q.time, rec = responseRecord(S);
    if (!rec) throw new Error('responseChoose: nothing to answer');
    const status = responseStatus(Q, choice);
    if (!status.available) throw new Error('responseChoose: ' + status.reason);
    rec.response_answered = rec.response_phase;
    rec.parliament_responses.push({t: t, phase: rec.response_phase, choice: choice, offer_id: rec.offer ? rec.offer.id : null});
    S.history.actions.push({t: t, action_id: 'parliament.strike_response.' + choice, strike_id: rec.id, cost_t: 0});
    if (choice === 'demands') {
      if (rec.offer) return answerOffer(Q, rec.id, 'continue');
      const offer = negotiationRound(Q, rec, t);
      return result(Q, offer ? L('The demands are put to the government, which makes an offer.', 'Postulaty trafiają do rządu, który składa ofertę.') :
        L('The demands are put to the government, which refuses them.', 'Postulaty trafiają do rządu, który je odrzuca.'));
    }
    if (choice === 'settlement') {
      if (rec.offer) return answerOffer(Q, rec.id, 'accept');
      rec.demands = [{kind: 'wages', added_at: t}];
      rec.declined_clauses = null; // PPS lowers its demands: an earlier declined offer is no longer a measure (Z — 0.57)
      updateThreshold(rec);
      const offer = negotiationRound(Q, rec, t);
      // Z — 0.57: the phase this round opens is answered by this decision, so the Sejm is not asked again this month.
      rec.response_answered = rec.response_phase;
      if (offer) return answerOffer(Q, rec.id, 'accept');
      return result(Q, L('The limited package is refused; the dispute goes on.', 'Ograniczony pakiet zostaje odrzucony; spór trwa.'));
    }
    if (choice !== 'order') throw new Error('responseChoose: unknown choice ' + choice);
    if (rec.offer) { rec.offer.status = 'declined'; rec.offer = null; rec.status = 'active'; }
    rec.pps_support = false;
    if (!rec.order_penalty) {
      rec.order_penalty = true;
      for (const b of rec.branches) {
        const branch = S.unions[b];
        branch.dissent = clip(branch.dissent + 10, 0, 100);
        branch.trust = clip(branch.trust - trustLoss(S, 8), 0, 100);
        addCause(branch, 'order:' + rec.id, 10, t);
      }
    }
    return result(Q, L('PPS backs the restoration of order and calls for the end of the strike, without new concessions. The union is let down ' +
      '(dissent +10, trust −8). The call does not end the protest by itself and is no order to the police.',
      'PPS popiera przywrócenie porządku i wzywa do zakończenia strajku, bez nowych ustępstw. Związek czuje się zawiedziony: ' +
      'jego niezadowolenie wzrasta (+10), a zaufanie spada (−8). Samo wezwanie nie kończy protestu i nie jest poleceniem dla policji.'));
  }

  // ---- The steps of a union dispute (14.1; card catalogue 5.10) ------------------------------------------

  function agendaAvailable(Q) {
    return ready(Q) && Q.S.chapter.status !== 'ended';
  }

  // Z — 0.57 (item 11 of the play notes of 5 X 2026, "ordinary cards"): the card of the unions is in the Party deck while
  // a union dispute is open or has a cause: a live record of a dispute, an open dispute of a branch with its leadership,
  // or a cause of wage demands (real wages below the limit of a wage case, or the grievance of the employed workers at
  // its threshold).
  function disputeOpen(S) {
    if (records(S, LIVE).length) return true;
    if (BRANCHES.some(id => S.unions[id] && openCause(S.unions[id]))) return true;
    return S.economy.real_wage < WAGE_CASE_LIMIT || (!!S.politics && workersGrievance(S) >= WAGE_CASE_GRIEVANCE);
  }

  function agendaCardAvailable(Q) {
    return agendaAvailable(Q) && disputeOpen(Q.S);
  }

  function baseStatus(Q, branchId) {
    if (!agendaAvailable(Q)) return no('');
    if (!Q.S.unions[branchId]) return no(L('Unknown branch.', 'Nieznana branża.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }

  function prepareStatus(Q, branchId) {
    const base = baseStatus(Q, branchId);
    if (!base.available) return base;
    const rec = branchRecord(Q.S, branchId);
    if (rec && rec.status !== 'prepared') return no(L('A dispute of this branch is already under way.', 'Spór w tej branży już trwa.'));
    const wait = waitReason(Q, 'union.prepare.' + branchId);
    return wait ? no(wait) : OK;
  }

  // Agree the demands and the end of an action: readiness +15 and a record of the goal, its end and its red line.
  function prepare(Q, branchId, level) {
    party.syncMirrors(Q);
    const status = prepareStatus(Q, branchId);
    if (!status.available) throw new Error('prepare: ' + status.reason);
    if (level !== 'limited' && level !== 'broad') throw new Error('prepare: unknown level ' + level);
    const S = Q.S, t = Q.time, branch = S.unions[branchId];
    rules.commitMainAction(Q, 'union.prepare', {branch: branchId, level: level});
    branch.readiness = clip(branch.readiness + readinessGain(S, READINESS_STEP), 0, 100);
    S.cooldowns['union.prepare.' + branchId] = t + PREPARE_COOLDOWN;
    let rec = branchRecord(S, branchId);
    if (rec) {
      rec.demands = demandsFor(level);
      rec.level = level;
      rec.declined_clauses = null;
      rec.threshold = THRESHOLDS[level];
      rec.history.push({t: t, kind: 'demands_agreed', level: level});
    } else {
      rec = newRecord(Q, {branches: [branchId], demands: demandsFor(level), level: level, threshold: THRESHOLDS[level]});
    }
    return result(Q, L(BRANCH_NAMES[branchId] + ': the demands (' + rec.demands.map(d => DEMAND_NAMES[d.kind]).join(' and ') + ', threshold ' +
      rec.threshold + ') and the end of the action are agreed. Readiness ' + fmt(branch.readiness) + '.',
      branchName(branchId) + ': postulaty (' + rec.demands.map(d => demandName(d.kind)).join(' i ') + ') i zakończenie akcji są uzgodnione.'));
  }

  function alignStatus(Q, branchId, line) {
    const base = baseStatus(Q, branchId);
    if (!base.available) return base;
    if (!LINES[line]) return no(L('Unknown line.', 'Nieznana linia.'));
    if (!branchRecord(Q.S, branchId)) return no(L('Needs agreed demands: the meeting confirms an accepted agreement.', 'Wymaga uzgodnionych postulatów: zebranie potwierdza przyjęte porozumienie.'));
    return lineAlignment(Q.S.unions[branchId], line) >= 100 ? no(L('The branch already stands fully behind this line.', 'Branża w pełni popiera już tę linię.')) : OK;
  }

  function align(Q, branchId, line) {
    party.syncMirrors(Q);
    const status = alignStatus(Q, branchId, line);
    if (!status.available) throw new Error('align: ' + status.reason);
    const branch = Q.S.unions[branchId];
    rules.commitMainAction(Q, 'union.align', {branch: branchId, line: line});
    branch.alignment[line] = clip(lineAlignment(branch, line) + ALIGN_STEP, 0, 100);
    return result(Q, L(BRANCH_NAMES[branchId] + ': a joint meeting on ' + LINES[line] + ' (alignment ' + fmt(branch.alignment[line]) + ').',
      branchName(branchId) + ': wspólne zebranie w sprawie linii „' + LINES_PL[line] + '”.'));
  }

  function openCause(branch) {
    return branch.dissent_causes.filter(c => c.status === 'open')[0] || null;
  }

  function mediateStatus(Q, branchId) {
    const base = baseStatus(Q, branchId);
    if (!base.available) return base;
    const branch = Q.S.unions[branchId];
    if (!(branch.dissent > 0) || !openCause(branch)) return no(L('Needs a dispute with the leadership over a concrete change.', 'Wymaga sporu z kierownictwem o konkretną zmianę.'));
    return OK;
  }

  function mediate(Q, branchId) {
    party.syncMirrors(Q);
    const status = mediateStatus(Q, branchId);
    if (!status.available) throw new Error('mediate: ' + status.reason);
    const branch = Q.S.unions[branchId];
    rules.commitMainAction(Q, 'union.mediate', {branch: branchId});
    branch.dissent = clip(branch.dissent - MEDIATE_STEP, 0, 100);
    // Z — 1.65 (decision 2B of 5 XII 2026): the card names one dispute, so the meeting answers every open cause of the branch (the months
    // of a strike without strike pay used to leave one cause each, and each needed its own mediation).
    for (const cause of branch.dissent_causes) if (cause.status === 'open') cause.status = 'answered';
    return result(Q, L(BRANCH_NAMES[branchId] + ': the leadership meets the union’s activists and explains its decision; the union calms down (dissent ' + fmt(branch.dissent) + ').',
      'Kierownictwo PPS spotyka się z działaczami związku i tłumaczy swoją decyzję. Związek się uspokaja i chętniej idzie za wezwaniami partii.'));
  }

  // Z — 1.65 (decision 2B of 5 XII 2026): „Nie ustępuj” — the leadership stands by its decision. The dispute ends and the card leaves the
  // hand, but the union trusts PPS less (−3, as when PPS does not take up a fight) and its dissent stays, so it heeds the calls of the
  // party less. It costs nothing and is not the decision of the month, like not taking up a fight.
  function standFirmStatus(Q, branchId) {
    const base = baseStatus(Q, branchId);
    if (!base.available) return base;
    if (!openCause(Q.S.unions[branchId])) return no(L('Needs a dispute with the leadership.', 'Wymaga sporu z kierownictwem partii.'));
    return OK;
  }
  function standFirm(Q, branchId) {
    party.syncMirrors(Q);
    const status = standFirmStatus(Q, branchId);
    if (!status.available) throw new Error('standFirm: ' + status.reason);
    const S = Q.S, branch = S.unions[branchId];
    S.history.actions.push({t: Q.time, action_id: 'union.stand_firm', branch: branchId, cost_t: 0});
    branch.trust = clip(branch.trust - trustLoss(S, DROP_TRUST), 0, 100);
    for (const cause of branch.dissent_causes) if (cause.status === 'open') cause.status = 'refused';
    party.writeMirrors(Q);
    return result(Q, L(BRANCH_NAMES[branchId] + ': the leadership stands by its decision; the dispute ends, but the union trusts PPS less (trust −' + DROP_TRUST + ').',
      'Kierownictwo PPS nie zmienia zdania i spór się kończy, ale związek mniej nam ufa i nadal niechętnie idzie za wezwaniami partii.'));
  }

  function strikeStatus(Q, branchId) {
    const base = baseStatus(Q, branchId);
    if (!base.available) return base;
    const rec = branchRecord(Q.S, branchId);
    if (!rec || !rec.demands.length || !(rec.status === 'prepared' || (rec.status === 'negotiating' && rec.rejected && rec.pps_answered))) {
      return no(L('Needs an agreed goal, demands and a plan to end the action.', 'Wymaga uzgodnionego celu, postulatów i planu zakończenia akcji.'));
    }
    return branchId === 'farm_labour' ? harvestStatus(Q) : OK;
  }

  // Z — 0.86: the harvest strike of the agricultural labourers, in July and August from the reach 40 of their union.
  function harvestStatus(Q) {
    const reach = Q.S.unions.farm_labour.reach;
    if (reach + 1e-9 < HARVEST_REACH) return no(L('The agricultural labourers can strike only at the harvest, once their union reaches 40 (now ' + fmt(reach) + ').',
      'Robotnicy rolni mogą strajkować tylko w żniwa i tylko wtedy, gdy ich związek będzie silniejszy.'));
    if (!harvestMonth(Q.time)) return no(L('The agricultural labourers strike only at the harvest, in July and August.',
      'Robotnicy rolni strajkują tylko w żniwa, w lipcu i sierpniu.'));
    return OK;
  }

  // Start the protest (1 T): the record becomes an active strike; since Z — 0.86 the party pays half a unit for each striking
  // branch in every active month (14.2–14.3).
  function startStrike(Q, branchId) {
    party.syncMirrors(Q);
    const status = strikeStatus(Q, branchId);
    if (!status.available) throw new Error('startStrike: ' + status.reason);
    const S = Q.S, t = Q.time, rec = branchRecord(S, branchId);
    rules.commitMainAction(Q, 'union.strike', {branch: branchId, strike_id: rec.id});
    rec.status = 'active';
    rec.started_at = t;
    rec.strategy = rec.strategy || 'own';
    rec.state_response = stateResponse(S);
    rec.history.push({t: t, kind: 'started'});
    openSteps(S, rec);
    const p = potential(S, branchId);
    return result(Q, L(BRANCH_NAMES[branchId] + ': the strike begins. Expected participation ' + fmt(p.participation) + '. Every month of the strike the party pays ' +
      rules.units(strikeCost(S)) + ' of strike pay (PPS has ' + fmt(S.party_orgs.cash) + ' R); without the money half of the strikers stay away.',
      branchName(branchId) + ': strajk się zaczyna. Oczekiwany udział ' + fmt(p.participation) + '. W każdym miesiącu strajku partia płaci ' +
      rules.units(strikeCost(S), 'resources', 'acc') + ' zasiłku strajkowego (PPS ma ' + rules.units(S.party_orgs.cash, 'resources', 'acc') + '); bez pieniędzy połowa strajkujących odejdzie.'));
  }

  // Answering an offer costs no month (14.3). Accepting signs the settlement: branches that agree end on the agreed
  // terms (trust +5); the refusal of a branch is recorded for the card E6 (stage 6b).
  function offerStatus(Q, strikeId) {
    const rec = ready(Q) ? recordOf(Q.S, strikeId) : null;
    if (!rec || rec.status !== 'settlement_pending' || !rec.offer) return no(L('There is no offer to answer.', 'Nie ma oferty, na którą trzeba odpowiedzieć.'));
    return OK;
  }

  function answerOffer(Q, strikeId, choice) {
    party.syncMirrors(Q);
    const status = offerStatus(Q, strikeId);
    if (!status.available) throw new Error('answerOffer: ' + status.reason);
    const S = Q.S, t = Q.time, rec = recordOf(S, strikeId), offer = rec.offer;
    S.history.actions.push({t: t, action_id: 'union.offer.' + choice, strike_id: rec.id, offer_id: offer.id, cost_t: 0});
    if (choice === 'continue') {
      offer.status = 'declined';
      rec.offer = null;
      rec.status = 'active';
      rec.declined_clauses = offer.clauses.map(c => c.kind);
      rec.history.push({t: t, kind: 'offer_declined', offer_id: offer.id});
      return result(Q, L('PPS keeps the strike going; the offer lapses. The next settlement brings another round of talks; the Sejm returns ' +
        'to the dispute only when the government makes a different offer.',
        'PPS kontynuuje strajk; oferta wygasa. W przyszłym miesiącu rozmowy z rządem ruszą od nowa; Sejm wróci do sporu tylko wtedy, ' +
        'gdy rząd złoży inną ofertę.'));
    }
    if (choice !== 'accept') throw new Error('answerOffer: unknown choice ' + choice);
    const won = settleAccepted(Q, rec, offer);
    // Z — 1.73: the same plain sentence when PPS accepts the offer of the government during a strike.
    return result(Q, L('PPS accepts the offer of the government: ' + won.won + '. The strike ends on the agreed terms, and the agreement comes into force next month. ',
      'PPS przyjmuje ofertę rządu: ' + won.won + '. Strajk kończy się na uzgodnionych warunkach, a porozumienie wejdzie w życie w przyszłym miesiącu. ') + won.text);
  }

  // Z — 0.87 (decisions 6B and 7A of 24 X 2026): an accepted settlement always ends the strike — a branch that would refuse it
  // has the end imposed (dissent +10, trust −8), there is no card E6 any more; the branches that agree trust PPS more (+5, with
  // works councils +10), the employers press harder after works councils (+3) and PPS gains among the workers the strike covered.
  const COUNCILS_RELIEF = -8, COUNCILS_TRUST = 10, COUNCILS_BUSINESS = 3, WON_SUPPORT = 1;
  function settleAccepted(Q, rec, offer) {
    const S = Q.S, t = Q.time;
    offer.status = 'accepted';
    const consent = consentFor(S, rec, offer);
    offer.consent = consent;
    const settlement = signSettlement(Q, rec, offer, consent.accept);
    const councils = offer.clauses.some(c => c.kind === 'councils');
    const refusing = [];
    for (const row of consent.rows) {
      const branch = S.unions[row.branch];
      if (row.accept) branch.trust = clip(branch.trust + (councils ? COUNCILS_TRUST : 5), 0, 100);
      else refusing.push(row.branch);
      // Z — 1.87 (decision 1A): the crews of a branch that won the works councils keep them; a later strike does not ask for them again.
      if (row.accept && councils && !branch.councils_won) branch.councils_won = {t: t, strike_id: rec.id};
    }
    settlement.refusing = refusing.reduce((m, b) => Object.assign(m, {[b]: rec.participants[b] || 0}), {});
    settlement.partner_refusing = 0;
    rec.agreed_end = !refusing.length;
    for (const b of refusing) imposeEnd(S.unions[b], rec, t, S);
    if (councils) economy.changeBusinessPressure(S, COUNCILS_BUSINESS, settlement.id + ':councils', t, 'works_councils');
    const gained = wonSupport(Q, rec.branches.filter(b => refusing.indexOf(b) < 0));
    // Z — 1.07: a won strike builds strike action and unionism; works councils build radicalism.
    if (rec.started_at !== null && rec.started_at !== undefined) {
      rules.seedProfile(Q, 'strike_action', 3, 'won_strike:' + rec.id);
      rules.seedProfile(Q, 'unionism', 1, 'won_strike:' + rec.id);
    }
    if (councils) rules.seedProfile(Q, 'radicalism', 2, 'councils:' + rec.id);
    endRecord(S, rec, 'agreement', t, Q);
    const names = offer.clauses.map(c => clauseName(c.kind)).join(', ');
    const won = wonWords(offer.clauses);
    const text = (refusing.length ? L(refusing.map(b => BRANCH_NAMES[b]).join(' and ') + ' did not agree, and the end is imposed on ' + (refusing.length > 1 ? 'them' : 'it') + ' (dissent +10, trust −8). ',
      'Bez zgody: ' + branchList(refusing) + '; zakończenie zostaje narzucone: niezadowolenie wzrasta (+10), a zaufanie spada (−8). ') : '') +
      (gained ? L('The workers the strike covered trust PPS more (support +' + WON_SUPPORT + ').', 'Robotnicy objęci strajkiem bardziej ufają PPS (poparcie +' + WON_SUPPORT + ').') : '') +
      (councils ? ' ' + L('The crews elect works councils; the employers press harder (+' + COUNCILS_BUSINESS + ').',
        'Załogi wybierają rady zakładowe; niezadowolenie przemysłowców wzrasta (+' + COUNCILS_BUSINESS + ').') : '');
    return {names: names, won: won, refusing: refusing, councils: councils, settlement: settlement, text: text.trim()};
  }

  // The support of PPS grows among the workers a won strike covered: the employed workers of the towns for industry and the
  // railways, the countryside for the agricultural labourers (7A, P). Only the branches that agree to the settlement count: an
  // end imposed on a branch is no win for its workers.
  function wonSupport(Q, branches) {
    const S = Q.S;
    if (!branches.length || !electorate.hasCells(S)) return false;
    const towns = branches.some(b => b !== 'farm_labour'), country = branches.indexOf('farm_labour') >= 0;
    let moved = 0;
    for (const cell of S.society.cells) {
      if ((towns && cell.class_id === 'workers') || (country && cell.class_id === 'rural')) moved += electorate.gainForPps(cell, WON_SUPPORT, S.society.parties);
    }
    electorate.writeClassMirrors(Q);
    return moved > 0;
  }

  // ---- E6: the participants refuse the settlement (14.5; card catalogue 9.9) ---------------------------------

  function rejectionRecord(S) {
    return records(S, STRIKING).filter(r => r.awaiting_rejection)[0] || null;
  }

  function rejectionDue(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const rec = rejectionRecord(Q.S);
    if (rec) Q.S.strikes.due.polish_event_strike_rejection = rec.id + ':' + rec.awaiting_rejection;
    else delete Q.S.strikes.due.polish_event_strike_rejection;
    return !!rec;
  }

  function settlementOf(rec, id) {
    return rec.settlements.filter(x => x.id === id)[0] || null;
  }

  // Uphold the settlement and call for the end: the obligation stands, the branches that refused have the end imposed
  // and part of them strike on without PPS. Support the strike: the mobilisation and its costs go on and PPS breaks the
  // settlement it signed (credibility −5 once); no better offer is forced. The answer does not settle the signature again.
  function rejectionChoose(Q, choice) {
    party.syncMirrors(Q);
    const S = Q.S, t = Q.time, rec = rejectionRecord(S);
    if (!rec) throw new Error('rejectionChoose: nothing to answer');
    const settlement = settlementOf(rec, rec.awaiting_rejection);
    S.history.actions.push({t: t, action_id: 'society.strike_settlement_rejection.' + choice, strike_id: rec.id, settlement_id: settlement.id, cost_t: 0});
    settlement.reaction = choice;
    if (choice === 'uphold') {
      let continuing = 0;
      for (const b of Object.keys(settlement.refusing)) {
        continuing += settlement.refusing[b] * (1 - callCompliance(S, S.unions[b], 'agreed_end'));
        imposeEnd(S.unions[b], rec, t, S);
      }
      continuing += settlement.partner_refusing || 0;
      settlement.continuing = continuing;
      endRecord(S, rec, 'agreement', t, Q);
      return result(Q, L('PPS upholds the settlement and calls for the end of the strike. About ' + fmt(continuing) +
        ' points of participation strike on without the support of PPS; the settlement stands.',
        'PPS podtrzymuje ugodę i wzywa do zakończenia strajku. Część robotników strajkuje dalej bez naszego poparcia; ugoda obowiązuje.'));
    }
    if (choice !== 'support') throw new Error('rejectionChoose: unknown choice ' + choice);
    settlement.status = 'breached';
    settlement.history.push({t: t, kind: 'breached_by_pps'});
    rec.breached_by_pps = true;
    rec.awaiting_rejection = null;
    rec.offer = null;
    rec.status = 'active';
    government.changeCredibility(Q, 'breach:' + settlement.id, -5, 'settlement_breach');
    return result(Q, L('PPS supports the further strike: the mobilisation and its costs go on, and the settlement PPS accepted is broken ' +
      '(credibility −5). No better offer follows from it.', 'PPS popiera dalszy strajk: mobilizacja i jej koszty trwają, a ugoda przyjęta ' +
      'przez PPS zostaje zerwana (wiarygodność −5). Nie wynika z tego lepsza oferta.'));
  }

  // ---- The dispute card, the strike page and the offer card (Z — 0.87) --------------------------------------------
  //
  // Z — 0.87 (the user's decisions of 24 X 2026: the card describes the situation; 1A–5A, 6B, 7A; the goals "wages and working
  // conditions", "wages, working conditions and works councils" and the resignation of the cabinet; the communists yes or no): a
  // dispute is a case of the covered branches that waits for the answer of PPS — the wage case of the towns (three months of
  // real wages below 80, or the grievance of the employed workers at 60; watchWages) or the harvest case of the agricultural
  // labourers (July and August, their union at reach 40; watchHarvest). The card of the unions describes it and offers: start a
  // strike (a page with its goal, the communists and the Milicja, then 1 T), threaten a strike (1 T: readiness +15 and one round
  // of talks at half the pressure of a strike), or not take up the fight (0 T: trust −3; a wage case can come back three months
  // later). The card is urgent while a dispute waits. An offer or the repression of a strike comes as the urgent card "The
  // Government's Offer": accept, strike on, or end the strike without a settlement. The card of the 1923 wage case, the steps
  // after the start of a strike, the answer in the Sejm and the card E6 left the game (their scenes stay with view-if false).
  const THREAT_SHARE = 0.5;
  const THREAT_READINESS = 15;
  const DROP_TRUST = 3;
  const GOALS = Object.freeze({small: ['wages'], big: ['wages', 'councils'], political: ['wages', 'cabinet_resignation']});
  const DISPUTE_KINDS = Object.freeze(['wage_case', 'harvest']);

  // The dispute that waits for PPS: a case not yet on strike (before an answer, or after a refused threat).
  function disputeRecord(S) {
    return records(S, ['negotiating', 'prepared']).filter(r => DISPUTE_KINDS.indexOf(r.kind) >= 0)[0] || null;
  }
  function leadershipBranch(S) {
    return BRANCHES.filter(id => S.unions[id] && openCause(S.unions[id]))[0] || null;
  }
  // Z — 1.12 (decision 7A of 8 XI 2026): while PPS sits in the cabinet, a dispute over wages is answered by the government on the card
  // polish_gov_strike; the card of the dispute keeps only the dispute of a branch with the leadership of PPS.
  const ppsGoverns = S => government.ppsStance(S) === 'member';
  function disputeCardAvailable(Q) {
    return agendaAvailable(Q) && ((!!disputeRecord(Q.S) && !ppsGoverns(Q.S)) || !!leadershipBranch(Q.S));
  }
  const disputeUrgent = Q => agendaAvailable(Q) && !!disputeRecord(Q.S) && !ppsGoverns(Q.S) && !government.formationPending(Q);

  // ---- Z — 1.12 (decision 7A of 8 XI 2026): a strike while PPS governs ------------------------------------------------------
  // The unions strike on their own, and the government of PPS answers on an urgent card of the Government deck, for no month:
  // meet the demands (1 B; the wage rise signed at once, the unions' trust +5, the workers' support +1, business +4), arbitration
  // (half the rise for no money; trust +2, business +2), an order to end the strike (an imposed end: trust −8 and dissent +10 in each
  // branch; the Left of PPS +6) or nothing (the strike goes on: output falls for the month; after three months it collapses, and the
  // unions' trust falls −5). P: the numbers are game values.
  const GOV_STRIKE = Object.freeze({price: 1, floor: -3, trust_meet: 5, business_meet: 4, trust_arbitration: 2, business_arbitration: 2,
    lewica: 6, output: -0.3, months: 3, collapse_trust: 5});
  const GOV_STRIKE_OPTIONS = Object.freeze(['meet', 'arbitration', 'order', 'nothing']);
  function govStrikeRecord(S) {
    return ppsGoverns(S) ? disputeRecord(S) : null;
  }
  // ---- Z — 1.94 (decision 9 of 13 XII 2026, the user's own design; P): the discontent of the unions while PPS governs -------------
  // A hidden measure of 0–100, without deadlines. While PPS sits in the cabinet it grows by 1 a month, by 2 more when real wages fall
  // and by 2 more when unemployment rises; a cut of the benefit (+10), indirect taxes (+8) and a strike ended by order (+10) raise it.
  // Reforms for the workers (−10), a strike met (−10) or arbitrated (−5) and rising real wages (−1 a month) lower it. Outside the cabinet
  // it falls by 5 a month. From 50 the card „Związki są niezadowolone”: talks with the leaders of the unions (1 resource, −20), rises in
  // the state enterprises (1 budget unit, −35, the industrialists more displeased), or no reaction (trust −5 and the communists gain in
  // the unions, the Left of PPS +5; the second time part of the workers turn away from PPS). After an answer the card rests 3 months.
  const UNION_MOOD = Object.freeze({threshold: 50, monthly: 1, wage_fall: 2, unemployment_rise: 2, outside: -5, benefit_cut: 10, indirect: 8,
    ordered_end: 10, workers_reform: -10, strike_met: -10, arbitration: -5, wage_rise: -1, talks: -20, talks_cost: 1, rises: -35, rises_budget: 1,
    rises_business: 5, ignore_trust: -5, ignore_dissent: 5, ignore_lewica: 5, ignore_workers: -0.5, rest: 3});
  const UNION_MOOD_OPTIONS = Object.freeze(['talks', 'rises', 'ignore']);
  function moodState(S) {
    if (!S.union_mood) S.union_mood = {discontent: 0, ignored: 0, answered_at: null, rest_until: null, history: []};
    return S.union_mood;
  }
  function unionDiscontent(Q, delta, cause) {
    const S = Q.S;
    if (!S || !delta) return 0;
    if (delta > 0 && government.ppsStance(S) !== 'member') return 0;
    const M = moodState(S), before = M.discontent;
    M.discontent = clip(M.discontent + delta, 0, 100);
    M.history.push({t: Q.time, delta: round(M.discontent - before, 2), cause: cause || ''});
    if (M.history.length > 40) M.history.splice(0, M.history.length - 40);
    return M.discontent - before;
  }
  function settleUnionMood(Q, t) {
    const S = Q.S, M = moodState(S), E = S.economy;
    if (government.ppsStance(S) !== 'member') {
      if (M.discontent > 0) unionDiscontent(Q, UNION_MOOD.outside, 'outside_cabinet');
      return;
    }
    const readings = E && Array.isArray(E.history) ? E.history.filter(r => r && r.t <= t).slice(-2) : [];
    let delta = UNION_MOOD.monthly;
    if (readings.length === 2) {
      const [a, b] = readings;
      if (b.real_wage < a.real_wage - 0.05) delta += UNION_MOOD.wage_fall;
      else if (b.real_wage > a.real_wage + 0.05) delta += UNION_MOOD.wage_rise;
      if (b.unemployment > a.unemployment + 0.05) delta += UNION_MOOD.unemployment_rise;
    }
    unionDiscontent(Q, delta, 'month');
  }
  function unionMoodCardAvailable(Q) {
    if (!agendaAvailable(Q) || government.formationPending(Q)) return false;
    const S = Q.S, M = moodState(S);
    return government.ppsStance(S) === 'member' && M.discontent >= UNION_MOOD.threshold && M.answered_at !== Q.time &&
      (M.rest_until === null || Q.time >= M.rest_until);
  }
  function unionMoodStatus(Q, option) {
    const S = Q.S;
    if (UNION_MOOD_OPTIONS.indexOf(option) < 0) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (!unionMoodCardAvailable(Q)) return no(L('The unions are not discontented now.', 'Związki nie są teraz niezadowolone.'));
    if (option === 'talks' && !(S.party_orgs.cash >= UNION_MOOD.talks_cost - 1e-9)) {
      return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    }
    if (option === 'rises' && S.economy.budget - UNION_MOOD.rises_budget < GOV_STRIKE.floor - 1e-9) {
      return no(L('The budget cannot go below −3.', 'Budżet nie może spaść poniżej −3.'));
    }
    return OK;
  }
  function unionMoodView(Q) {
    const S = Q.S, M = moodState(S);
    const causes = M.history.filter(h => h.delta > 0 && h.t > Q.time - 12).map(h => h.cause);
    const named = [];
    if (causes.indexOf('benefit_cut') >= 0) named.push(L('the cut of the benefit for the unemployed', 'cięcie zasiłku dla bezrobotnych'));
    if (causes.indexOf('indirect') >= 0) named.push(L('the higher indirect taxes', 'wyższe podatki pośrednie'));
    if (causes.indexOf('ordered_end') >= 0) named.push(L('the strike ended by order', 'strajk zakończony nakazem'));
    const reason = named.length ? L(' They hold against us ' + named.join(', ') + '.', ' Wypominają nam ' + named.join(', ') + '.') : '';
    Q.pl_union_mood_text = L('The class unions are discontented with the government in which PPS sits: wages and work do not improve as they expected.' + reason,
      'Związki klasowe są niezadowolone z rządu, w którym zasiada PPS: płace i praca nie poprawiają się tak, jak oczekiwały.' + reason) + ' ' +
      L('Their leaders ask what the party will do for the workers.', 'Ich przywódcy pytają, co partia zrobi dla robotników.');
    Q.pl_union_mood_talks_why = unionMoodStatus(Q, 'talks').reason;
    Q.pl_union_mood_rises_why = unionMoodStatus(Q, 'rises').reason;
    Q.pl_union_mood_ignore_line = M.ignored > 0 ?
      L('Cost: 0 resources. The unions trust PPS less and the communists gain in them; the dissent of the Left of PPS grows. We have already ignored them once, so part of the workers turn away from PPS.',
        'Koszt: 0 jednostek środków. Związki mniej ufają PPS, a komuniści zyskują w nich wpływy; niezadowolenie Lewicy PPS wzrasta. Raz już je zlekceważyliśmy, więc część robotników odwraca się od PPS.') :
      L('Cost: 0 resources. The unions trust PPS less and the communists gain in them; the dissent of the Left of PPS grows. If we ignore them again, part of the workers will turn away from PPS.',
        'Koszt: 0 jednostek środków. Związki mniej ufają PPS, a komuniści zyskują w nich wpływy; niezadowolenie Lewicy PPS wzrasta. Jeśli zlekceważymy je drugi raz, część robotników odwróci się od PPS.');
  }
  function unionMoodChoose(Q, option) {
    const S = Q.S, t = Q.time, M = moodState(S), status = unionMoodStatus(Q, option);
    if (!status.available) throw new Error('unionMoodChoose: ' + option + ': ' + status.reason);
    const id = 'union_mood:' + option + ':t' + t;
    S.history.actions.push({t: t, action_id: 'government.union_mood.' + option, cost_t: 0});
    M.answered_at = t;
    M.rest_until = t + UNION_MOOD.rest;
    if (option === 'talks') {
      S.party_orgs.cash = round(S.party_orgs.cash - UNION_MOOD.talks_cost, 6);
      unionDiscontent(Q, UNION_MOOD.talks, 'talks');
      return L('Our ministers and the leaders of the party meet the leaders of the unions and explain what the government is doing for the workers. The discontent of the unions falls.',
        'Nasi ministrowie i przywódcy partii spotykają się z kierownictwem związków i tłumaczą, co rząd robi dla robotników. Niezadowolenie związków spada.');
    }
    if (option === 'rises') {
      economy.changePool(S, -UNION_MOOD.rises_budget, t, id, 'Wage rises in the state enterprises', 'Podwyżki w przedsiębiorstwach państwowych');
      unionDiscontent(Q, UNION_MOOD.rises, 'rises');
      economy.changeBusinessPressure(S, UNION_MOOD.rises_business, id, t, 'state_wage_rises');
      return L('The railways, the post and the state monopolies raise wages; it costs the budget 1 unit. The discontent of the unions falls clearly, but the displeasure of the industrialists grows (+' +
        UNION_MOOD.rises_business + '), because their workers will demand the same.',
        'Koleje, poczta i monopole państwowe podnoszą płace; kosztuje to budżet 1 jednostkę. Niezadowolenie związków wyraźnie spada, ale niezadowolenie przemysłowców wzrasta (+' +
        UNION_MOOD.rises_business + '), bo ich robotnicy zażądają tego samego.');
    }
    const second = M.ignored > 0;
    M.ignored += 1;
    for (const b of Object.keys(S.unions)) {
      const u = S.unions[b];
      if (!u || typeof u.trust !== 'number') continue;
      u.trust = clip(u.trust + UNION_MOOD.ignore_trust, 0, 100);
      u.dissent = clip((u.dissent || 0) + UNION_MOOD.ignore_dissent, 0, 100);
    }
    government.factionReaction(Q, 'lewica', {dissent: UNION_MOOD.ignore_lewica}, {id: id, kind: 'union_mood', reverse: null});
    let lost = 0;
    if (second && electorate.hasCells(S)) {
      lost = electorate.shiftPps(S, c => c.class_id === 'workers', UNION_MOOD.ignore_workers, 2);
      electorate.writeClassMirrors(Q);
    }
    return L('The government does not react. The unions trust PPS less (' + UNION_MOOD.ignore_trust + '), the communists gain in them, and the dissent of the Left of PPS grows (+' +
      UNION_MOOD.ignore_lewica + ')' + (lost < 0 ? '; part of the workers turn away from PPS' : '') + '.',
      'Rząd nie reaguje. Związki mniej ufają PPS (−' + Math.abs(UNION_MOOD.ignore_trust) + '), komuniści zyskują w nich wpływy, a niezadowolenie Lewicy PPS wzrasta (+' +
      UNION_MOOD.ignore_lewica + ')' + (lost < 0 ? '; część robotników odwraca się od PPS' : '') + '.');
  }

  function govStrikeAvailable(Q) {
    if (!agendaAvailable(Q) || government.formationPending(Q)) return false;
    const rec = govStrikeRecord(Q.S);
    return !!rec && rec.gov_waited_at !== Q.time;
  }
  function govStrikeStatus(Q, option) {
    const S = Q.S;
    if (!govStrikeAvailable(Q)) return no(L('No strike waits for the government.', 'Żaden strajk nie czeka na odpowiedź rządu.'));
    if (GOV_STRIKE_OPTIONS.indexOf(option) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (option === 'meet' && S.economy.budget - GOV_STRIKE.price < GOV_STRIKE.floor - 1e-9) {
      return no(L('The budget cannot go below −3 B.', 'Na to nie ma już pieniędzy: budżet spadłby za głęboko pod kreskę.'));
    }
    return OK;
  }
  function govStrikeView(Q) {
    const S = Q.S, rec = govStrikeRecord(S);
    if (!rec) return;
    const months = Math.max(0, Q.time - (rec.case_opened_at === null || rec.case_opened_at === undefined ? Q.time : rec.case_opened_at + 1));
    const who = rec.kind === 'harvest' ? L('The agricultural labourers strike during the harvest: they demand higher pay from the estates.',
      'Robotnicy rolni strajkują w czasie żniw: żądają od majątków wyższej płacy.') :
      L('The workers of ' + rec.branches.map(b => BRANCH_NAMES[b].toLowerCase()).join(' and ') + ' strike: real wages have fallen, and the unions demand a rise.',
        'Robotnicy (' + branchList(rec.branches) + ') strajkują: płace realne spadły, a związki żądają podwyżek.');
    Q.pl_gstr_title = rec.kind === 'harvest' ? L('A strike of the agricultural labourers', 'Strajk robotników rolnych') :
      L('A strike in ' + rec.branches.map(b => BRANCH_NAMES[b].toLowerCase()).join(' and '), 'Strajk: ' + branchList(rec.branches));
    Q.pl_gstr_text = who + ' ' + L('PPS sits in the government, so it is our cabinet that has to answer.', 'PPS jest w rządzie, więc odpowiedzieć musi nasz gabinet.') +
      (months > 0 ? ' ' + L('The strike has gone on for ' + (months === 1 ? 'a month' : months + ' months') + '.', months === 1 ? ' Strajk trwa już miesiąc.'.trim() :
        'Strajk trwa już ' + months + ' ' + rules.plural(months, 'miesiąc', 'miesiące', 'miesięcy') + '.') : '');
    for (const option of GOV_STRIKE_OPTIONS) Q['pl_gstr_' + option + '_why'] = govStrikeStatus(Q, option).reason || '';
  }
  function govStrikeChoose(Q, option) {
    const S = Q.S, t = Q.time, rec = govStrikeRecord(S), status = govStrikeStatus(Q, option);
    if (!status.available) throw new Error('govStrikeChoose: ' + option + ': ' + status.reason);
    const id = 'gov_strike:' + rec.id + ':' + option + ':t' + t;
    S.history.actions.push({t: t, action_id: 'government.strike.' + option, strike_id: rec.id, cost_t: 0});
    rec.history.push({t: t, kind: 'government_answer', answer: option});
    if (option === 'meet' || option === 'arbitration') {
      const offer = offerOf(rec, ['wages'], t);
      offer.status = 'accepted';
      const settlement = signSettlement(Q, rec, offer, true);
      if (option === 'arbitration') settlement.wage_factor = 0.5;
      const trust = option === 'meet' ? GOV_STRIKE.trust_meet : GOV_STRIKE.trust_arbitration;
      for (const b of rec.branches) S.unions[b].trust = clip(S.unions[b].trust + trust, 0, 100);
      economy.changeBusinessPressure(S, option === 'meet' ? GOV_STRIKE.business_meet : GOV_STRIKE.business_arbitration, id, t, 'government_strike');
      rec.agreed_end = true;
      endRecord(S, rec, option === 'meet' ? 'government_concession' : 'arbitration', t, Q);
      unionDiscontent(Q, option === 'meet' ? UNION_MOOD.strike_met : UNION_MOOD.arbitration, 'strike_' + option);
      if (option === 'meet') {
        economy.changePool(S, -GOV_STRIKE.price, t, id, 'Wage rise after a strike', 'Podwyżka po strajku');
        const gained = wonSupport(Q, rec.branches);
        return L('The government meets the demands: wages rise for two months; it costs the budget 1 unit. The unions trust PPS more (+' + trust + ')' +
          (gained ? ', and the workers support it more' : '') + '; the industrialists are more displeased (+' + GOV_STRIKE.business_meet + ').',
          'Rząd spełnia żądania: płace rosną na dwa miesiące; kosztuje to budżet 1 jednostkę. Związki bardziej ufają PPS (+' + trust + ')' +
          (gained ? ', a robotnicy chętniej ją popierają' : '') + '; niezadowolenie przemysłowców wzrasta (+' + GOV_STRIKE.business_meet + ').');
      }
      return L('An arbitration ends the strike: for two months wages rise by half of what the unions demanded, at no cost to the budget. The unions trust PPS a little more (+' + trust +
        '), and the industrialists are a little more displeased (+' + GOV_STRIKE.business_arbitration + ').',
        'Arbitraż kończy strajk: przez dwa miesiące płace rosną o połowę mniej, niż żądały związki, bez kosztu dla budżetu. Związki trochę bardziej ufają PPS (+' + trust +
        '), a niezadowolenie przemysłowców trochę wzrasta (+' + GOV_STRIKE.business_arbitration + ').');
    }
    if (option === 'order') {
      for (const b of rec.branches) imposeEnd(S.unions[b], rec, t, S);
      government.factionReaction(Q, 'lewica', {dissent: GOV_STRIKE.lewica}, {id: id, kind: 'cabinet_policy', reverse: null});
      endRecord(S, rec, 'ordered_end', t, Q);
      unionDiscontent(Q, UNION_MOOD.ordered_end, 'ordered_end');
      return L('The government orders the end of the strike without concessions. The unions feel betrayed (dissent +10, trust −8), and the Left of PPS protests (+' +
        GOV_STRIKE.lewica + ').', 'Rząd nakazuje zakończenie strajku bez ustępstw. Związki czują się zdradzone: ich niezadowolenie wzrasta (+10), a zaufanie spada (−8). Niezadowolenie Lewicy PPS wzrasta (+' +
        GOV_STRIKE.lewica + ').');
    }
    rec.gov_waited_at = t;
    economy.addShock(S.economy, {id: id + ':output', channel: 'output', value: GOV_STRIKE.output, starts_at: t, ends_at: t + 1});
    return L('The government does nothing; the strike goes on, and output falls this month. The card comes back next month.',
      'Rząd nic nie robi; strajk trwa, a produkcja w tym miesiącu spada. Karta wróci w przyszłym miesiącu.');
  }
  // A strike left without an answer of the government collapses after three months: the unions' trust falls.
  function govStrikeMonth(Q, t) {
    const S = Q.S, rec = govStrikeRecord(S);
    if (!rec || rec.case_opened_at === null || rec.case_opened_at === undefined || t - rec.case_opened_at < GOV_STRIKE.months) return;
    for (const b of rec.branches) S.unions[b].trust = clip(S.unions[b].trust - trustLoss(S, GOV_STRIKE.collapse_trust), 0, 100);
    rec.history.push({t: t, kind: 'collapsed_without_answer'});
    endRecord(S, rec, 'collapsed', t, Q);
  }

  // The harvest case: from the settlement of June or July, while the agricultural union reaches 40, once a year; a case left
  // without an answer lapses after August.
  // Z — 1.87 (the user's note and decision 1A of 13 XII 2026): once a chapter, at the first harvest at which the union reaches 40, not every
  // year. A record of an older save without its chapter counts by the month it opened (chapter II from May 1926).
  const CHAPTER_TWO_FROM = rules.timeOf(1926, 5);
  const harvestChapter = r => r.chapter || (r.case_opened_at >= CHAPTER_TWO_FROM ? 2 : 1);
  function watchHarvest(Q, t) {
    const S = Q.S, next = t + 1;
    for (const rec of records(S, ['negotiating', 'prepared']).filter(r => r.kind === 'harvest')) {
      if (!harvestMonth(next)) endRecord(S, rec, 'lapsed', t, Q);
    }
    if (!harvestMonth(next) || S.unions.farm_labour.reach + 1e-9 < HARVEST_REACH || branchRecord(S, 'farm_labour')) return null;
    const year = rules.yearOf(next), chapter = rules.chapterNumber(S);
    if (records(S).some(r => r.kind === 'harvest' && (r.case_year === year || harvestChapter(r) === chapter))) return null;
    const rec = newRecord(Q, {kind: 'harvest', branches: ['farm_labour'], demands: [{kind: 'wages'}], level: 'limited', threshold: THRESHOLDS.limited,
      status: 'negotiating', rejected: true, pps_answered: false, case_opened_at: t, case_year: year, chapter: chapter});
    rec.history.push({t: t, kind: 'harvest_demand_presented'});
    S.history.reasons.push({t: t, kind: 'harvest_case', strike_id: rec.id});
    return rec;
  }

  const branchNames = ids => (PL() ? ids.map(id => party.BRANCH_NAMES_PL[id]).join(' i ') : ids.map(id => BRANCH_NAMES[id]).join(' and '));
  // Z — 1.71 (decision 10B of 10 XII 2026): „Spór o płace w przemyśle i na kolei” — the branches in the locative.
  const BRANCH_IN = Object.freeze({industry: ['in industry', 'w przemyśle'], rail: ['on the railways', 'na kolei'],
    farm_labour: ['among the agricultural labourers', 'wśród robotników rolnych']});
  const branchesIn = ids => (PL() ? ids.map(id => BRANCH_IN[id][1]).join(' i ') : ids.map(id => BRANCH_IN[id][0]).join(' and '));
  function disputeTitle(rec) {
    if (rec.kind === 'harvest') return L('A dispute of the agricultural labourers', 'Spór robotników rolnych');
    return L('A wage dispute ', 'Spór o płace ') + branchesIn(rec.branches);
  }
  function disputeCause(S, rec) {
    // Z — 1.71 (the user's note 8 of 10 XII 2026): the demand alone, without saying that the workers look to the party.
    if (rec.kind === 'harvest') return L('The harvest is under way. The agricultural labourers demand higher pay and better conditions from the estates.',
      'Trwają żniwa. Robotnicy rolni żądają od majątków wyższej płacy i lepszych warunków.');
    const low = S.economy.real_wage < WAGE_CASE_LIMIT;
    // Z — 1.73 (decision 1A of 10 XII 2026, with the user's „ponieważ”): what real wages are and why they fall.
    // Z — 1.89 (the user's note of 13 XII 2026 „Poprawmy ten opis”): one plain sentence, without the index of real wages.
    return low ? L('Prices rise faster than earnings, so the workers ' + branchesIn(rec.branches) + ' demand a rise.',
      'Ceny rosną szybciej niż zarobki, więc robotnicy ' + branchesIn(rec.branches) + ' żądają podwyżek.') :
      L('The employed workers ' + branchesIn(rec.branches) + ' are embittered and demand a rise.',
        'Zatrudnieni robotnicy ' + branchesIn(rec.branches) + ' są rozgoryczeni i żądają podwyżek.');
  }
  // Z — 1.10 (the user's note of 8 XI 2026): the state of a branch on the dispute card in words, without numbers.
  const fifth = (v, words) => words[v < 20 ? 0 : v < 40 ? 1 : v < 60 ? 2 : v < 80 ? 3 : 4];
  // Z — 1.14: participation, the influence of the communists and the relations in words.
  // The participation of a branch is mostly 4–50 (reach × readiness × the call's compliance), so its words have their own steps.
  const participationWord = v => (v < 5 ? L('very small', 'bardzo mały') : v < 12 ? L('small', 'mały') : v < 25 ? L('medium', 'średni') :
    v < 40 ? L('large', 'duży') : L('very large', 'bardzo duży'));
  const influenceWord = share => (share < 5 ? L('weak', 'słabe') : share < 15 ? L('noticeable', 'zauważalne') : L('strong', 'silne'));
  const relationWord = v => fifth(v, [L('hostile', 'wrogie'), L('cool', 'chłodne'), L('neutral', 'neutralne'), L('good', 'dobre'), L('close', 'bliskie')]);
  // Z — 1.71 (decision 9A of 10 XII 2026): one line for each branch, the strength in the words of the union cards (1.69).
  // Z — 1.89 (the user's note of 13 XII 2026): a plain sentence, „Przemysł: organizacja słaba, gotowość do walki duża, zaufanie do PPS średnie.”
  const unionNumbers = (S, id) => {
    const u = S.unions[id], strength = party.strengthWords(u.reach);
    return branchName(id) + ': ' + L('organisation ' + strength[0] + ', readiness to fight ' +
      fifth(u.readiness, ['very low', 'low', 'medium', 'high', 'very high']) + ', trust in PPS ' + fifth(u.trust, ['very low', 'low', 'medium', 'high', 'very high']) + '.',
      'organizacja ' + strength[1] + ', gotowość do walki ' + fifth(u.readiness, ['bardzo mała', 'mała', 'średnia', 'duża', 'bardzo duża']) +
      ', zaufanie do PPS ' + fifth(u.trust, ['bardzo małe', 'małe', 'średnie', 'duże', 'bardzo duże']) + '.');
  };
  const chanceWord = chance => (chance >= 0.6 ? L('high', 'wysoka') : chance >= 0.35 ? L('medium', 'średnia') : chance >= 0.15 ? L('low', 'niska') : L('very low', 'bardzo niska'));

  // Z — 1.65 (decision 2B of 5 XII 2026): the grudge of a branch in two plain sentences — the union, the cause of its oldest open dispute
  // (an order to end a strike, an end imposed without the agreed conditions, a month of a strike without strike pay) and its effect.
  const GRUDGE_SUBJECT = Object.freeze({
    industry: ['The union men of industry hold a grudge against the leadership of PPS', 'Związkowcy z przemysłu mają żal do kierownictwa PPS'],
    rail: ['The railwaymen’s union holds a grudge against the leadership of PPS', 'Związek kolejarzy ma żal do kierownictwa PPS'],
    farm_labour: ['The union of the agricultural labourers holds a grudge against the leadership of PPS', 'Związek robotników rolnych ma żal do kierownictwa PPS']});
  // Z — 1.68 (decision 6A of 5 XII 2026, the user's question why the card came in chapter II): the cause names its month (w = the month in
  // the locative, or '' for an old cause without one).
  const GRUDGE_CAUSE = Object.freeze({
    order: w => [w ? 'for calling off a strike in ' + w + ' without the conditions it fought for' : 'for calling off a strike without the conditions it fought for',
      w ? 'o to, że w ' + w + ' wezwało do zakończenia strajku bez wywalczonych warunków' : 'o to, że wezwało do zakończenia strajku bez wywalczonych warunków'],
    imposed_end: w => [w ? 'for accepting in ' + w + ' a settlement the union did not agree to' : 'for accepting a settlement the union did not agree to',
      w ? 'o to, że w ' + w + ' przyjęło ugodę, na którą związek się nie zgadzał' : 'o to, że przyjęło ugodę, na którą związek się nie zgadzał'],
    underfunded: w => [w ? 'for leaving the strikers without strike pay in ' + w : 'for leaving the strikers without strike pay',
      w ? 'o to, że w ' + w + ' zostawiło strajkujących bez zasiłków' : 'o to, że zostawiło strajkujących bez zasiłków'],
    other: w => [w ? 'for a decision taken in ' + w + ' over the heads of the union men' : 'for a decision taken over the heads of the union men',
      w ? 'o decyzję podjętą w ' + w + ' ponad głowami związkowców' : 'o decyzję podjętą ponad głowami związkowców']});
  function grudgeText(S, id) {
    const cause = openCause(S.unions[id]), kind = cause ? String(cause.id).split(':')[0] : 'other';
    const at = cause ? causeTime(cause) : null, when = at !== null ? rules.monthYear(at, 'loc') : '';
    const words = (GRUDGE_CAUSE[kind] || GRUDGE_CAUSE.other)(when), subject = GRUDGE_SUBJECT[id] || GRUDGE_SUBJECT.industry;
    // Z — 1.67 (decision 11A of 5 XII 2026): a plainer sentence on the effect of the dispute; Z — 1.68 (6A): it lasts a year at most.
    return L(subject[0] + ' ' + words[0] + '. As long as the dispute lasts, a year at most, the workers of the branch are reluctant to follow the calls of the party, both to strike and to end a strike.',
      subject[1] + ' ' + words[1] + '. Dopóki spór trwa, najdłużej rok, robotnicy tej branży niechętnie idą za wezwaniami partii — zarówno do strajku, jak i do jego zakończenia.');
  }

  function disputeView(Q) {
    if (!ready(Q)) return;
    const S = Q.S, rec = disputeRecord(S), lead = leadershipBranch(S);
    Q.pl_dsp_has_dispute = rec ? 1 : 0;
    Q.pl_dsp_has_leadership = lead ? 1 : 0;
    // Z — 1.92 (the user's note 10, decision 10A of 13 XII 2026): the threat once refused is gone from the card (11A), and in the month of
    // the refusal the card asks at once whether to start the strike.
    Q.pl_dsp_threat_shown = rec && !rec.pps_answered ? 1 : 0;
    Q.pl_dsp_refused = threatRefusedNow(Q) ? 1 : 0;
    // Z — 1.65: with a wage dispute on the card as well, the grudge of a union has its own paragraph.
    Q.pl_dsp_grudge = rec && lead ? grudgeText(S, lead) : '';
    if (rec) {
      Q.pl_dsp_title = disputeTitle(rec);
      // Z — 1.73 (decision 1A of 10 XII 2026): the card says what the situation is and what caused it, who leads the unions and so decides,
      // how the workers, the communists and the government stand, and what we can do.
      // Z — 1.89 (the user's note of 13 XII 2026): the cause and who decides in one paragraph of two sentences.
      Q.pl_dsp_text = disputeCause(S, rec) + ' ' + (rec.kind === 'harvest' ?
        L('The activists of PPS lead the union of the agricultural labourers, so it is for us to decide whether to take up the fight.',
          'W związku robotników rolnych przewodzą działacze PPS, więc to my decydujemy, czy podjąć walkę.') :
        L('The activists of PPS lead their unions, so it is for us to decide whether to take up the fight.',
          'W ich związkach przewodzą działacze PPS, więc to my decydujemy, czy podjąć walkę.'));
      Q.pl_dsp_numbers = rec.branches.map(b => unionNumbers(S, b)).join('<br>');
      Q.pl_dsp_sides = disputeSides(Q, rec);
      // Z — 1.89 (the user's note of 13 XII 2026): what a strike gives is said by its option, so the card has no closing paragraph.
    } else {
      // Z — 1.65 (decision 2B of 5 XII 2026): the card says which union holds a grudge, why, and what the grudge does.
      Q.pl_dsp_title = L('A trade union holds a grudge against PPS', 'Związek zawodowy ma żal do PPS');
      Q.pl_dsp_text = lead ? grudgeText(S, lead) : '';
    }
    Q.pl_dsp_start_why = startStatus(Q).reason;
    Q.pl_dsp_threat_why = threatStatus(Q).reason;
    // Z — 1.17 (the user's note of 22 XI 2026): every decision names its cost, also a cost of nothing; a strike its monthly cost.
    // Z — 1.85 (the user's note of 13 XII 2026): a shorter cost line; „in each branch” only when the dispute has more than one.
    const several = !!rec && rec.branches.length > 1;
    const rest = strikePayRest(S);
    Q.pl_dsp_strike_cost = L(strikePayWords(S).en + ' a month of the strike' + (several ? ' in each branch' : ''),
      strikePayWords(S).nom + ' na miesiąc strajku' + (several ? ' w każdej branży' : '')) + (rest ? '; ' + rest : '');
    Q.pl_dsp_threat_line = rec ? L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. ') + L('The workers get ready to fight (readiness +' + THREAT_READINESS + '), and the government may give way at once (chance: ' +
      chanceWord(threatChance(S, rec)) + '). If it refuses, we decide at once whether to start a strike.',
      'Robotnicy szykują się do walki (gotowość +' + THREAT_READINESS + '), a rząd może ustąpić od razu (szansa: ' + chanceWord(threatChance(S, rec)) +
      '). Jeśli odmówi, od razu zdecydujemy, czy zaczynamy strajk.') : '';
    Q.pl_dsp_drop_line = rec ? L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. ') + dropGainsText(dropGains(S, rec)) + (rec.kind === 'wage_case' ? L('The unions’ trust falls (−' + DROP_TRUST + '); the dispute can come back in three months if it lasts.',
      'Zaufanie związków spada (−' + DROP_TRUST + '); spór może wrócić za trzy miesiące, jeśli będzie trwał.') :
      L('The union’s trust falls (−' + DROP_TRUST + ').', 'Zaufanie związku spada (−' + DROP_TRUST + ').')) : '';
    Q.pl_dsp_mediate_why = lead ? mediateStatus(Q, lead).reason : '';
    Q.pl_dsp_firm_why = lead ? standFirmStatus(Q, lead).reason : '';
  }

  // Z — 1.73 (decision 1A): the communists (their influence among the workers; not for the harvest) and the government (how readily it
  // gives way to a threat, or that it has already rejected one), in words.
  function disputeSides(Q, rec) {
    const S = Q.S, cab = S.cabinet, parts = [];
    const gen = cab && government.NAME_GEN_PL && government.NAME_GEN_PL[cab.pm] ? 'Rząd ' + government.NAME_GEN_PL[cab.pm] : 'Rząd';
    const en = cab && cab.pm_name ? 'The cabinet of ' + cab.pm_name : 'The cabinet';
    if (rec.pps_answered) {
      parts.push(L(en + ' has already rejected our threat of a strike.', gen + ' odrzucił już naszą groźbę strajku.'));
    } else {
      const chance = threatChance(S, rec);
      parts.push(chance >= 0.6 ? L(en + ' will readily give way to a threat of a strike.', gen + ' łatwo ustąpi przed groźbą strajku.') :
        chance >= 0.35 ? L(en + ' may give way to a threat of a strike.', gen + ' może ustąpić przed groźbą strajku.') :
        chance >= 0.15 ? L(en + ' will hardly give way without a strike.', gen + ' raczej nie ustąpi bez strajku.') :
        L(en + ' will not give way without a strike.', gen + ' nie ustąpi bez strajku.'));
    }
    // Z — 1.89 (the user's note of 13 XII 2026): the government first, then the communists, in one sentence.
    if (rec.kind !== 'harvest') {
      const word = influenceWord(electorate.aggregate(S, c => c.class_id === 'workers', 'kpp'));
      parts[0] = parts[0].replace(/\.$/, '') + L(', and the communists have ' + word + ' influence among the workers.', ', a komuniści mają wśród robotników ' + word + ' wpływy.');
    }
    return parts.join(' ');
  }

  // The chance that the government gives way to a threat now (half the pressure of a strike, the small goal).
  function threatChance(S, rec) {
    const fragility = government.governmentFragility(S);
    const chance = Math.min(...rec.branches.map(b => successChance(negotiatingPressure(potential(S, b).credible * THREAT_SHARE, sectorImportance(b, S.turn.last_settled_time + 1), fragility) +
      unionistsPressure(S), THRESHOLDS.limited)));
    return Math.min(1, chance * rules.profileFactor(S, 'strike_action'));
  }

  function startStatus(Q) {
    const S = Q.S, rec = ready(Q) ? disputeRecord(S) : null;
    if (!rec) return no('');
    if (rec.kind === 'harvest') {
      const harvest = harvestStatus(Q);
      if (!harvest.available) return harvest;
    }
    // Z — 1.92 (decision 10A): right after the government refused our threat the strike starts in the same decision of the month.
    if (rec.threat_refused_at === Q.time) return OK;
    return rules.mainActionAvailable(Q) ? OK : no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
  }
  // Z — 1.92 (decision 10A of 13 XII 2026): the government has refused our threat in this month, so the card asks at once: a strike or not.
  function threatRefusedNow(Q) {
    const S = Q.S, rec = ready(Q) ? disputeRecord(S) : null;
    return !!rec && rec.threat_refused_at === Q.time;
  }

  function threatStatus(Q) {
    const S = Q.S, rec = ready(Q) ? disputeRecord(S) : null;
    if (!rec) return no('');
    if (rec.pps_answered) return no(L('The government has already rejected a threat in this dispute.', 'Rząd już odrzucił groźbę w tym sporze.'));
    return rules.mainActionAvailable(Q) ? OK : no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
  }

  function threaten(Q) {
    party.syncMirrors(Q);
    const status = threatStatus(Q);
    if (!status.available) throw new Error('threaten: ' + status.reason);
    const S = Q.S, t = Q.time, rec = disputeRecord(S);
    rules.commitMainAction(Q, 'union.threaten', {strike_id: rec.id});
    rec.pps_answered = true;
    rec.strategy = 'threat';
    rec.state_response = stateResponse(S);
    for (const b of rec.branches) S.unions[b].readiness = clip(S.unions[b].readiness + readinessGain(S, THREAT_READINESS), 0, 100);
    rules.seedProfile(Q, 'strike_action', 1, 'threat:' + rec.id);
    rec.history.push({t: t, kind: 'threat'});
    rec.threat = true;
    const offer = negotiationRound(Q, rec, t);
    rec.threat = false;
    party.writeMirrors(Q);
    if (offer) {
      const won = settleAccepted(Q, rec, offer);
      // Z — 1.73 (the user's note 3 of 10 XII 2026): a whole sentence on what the government accepts.
      return result(Q, L('The government gives way to the threat of a strike and accepts our demands: ' + won.won + '. No strike is needed, and the agreement comes into force next month. ',
        'Rząd ustępuje przed groźbą strajku i przyjmuje nasze żądania: ' + won.won + '. Strajk nie będzie potrzebny, a porozumienie wejdzie w życie w przyszłym miesiącu. ') + won.text);
    }
    rec.status = 'negotiating';
    rec.offer = null;
    // Z — 1.92 (the user's note 10, decision 10A of 13 XII 2026): the card says only that the government rejects our demands and asks at once
    // whether to start the strike; the strike starts in this month, within the decision of the threat.
    rec.threat_refused_at = t;
    return result(Q, L('The government rejects our demands.', 'Rząd odrzuca nasze warunki.'));
  }

  // Z — 1.85 (decision 8A of 13 XII 2026): not taking up a dispute has its gains, as not taking up a matter on a bill card: the relations with
  // the government improve (the party of the premier, or the camp of Piłsudski), and in industry and on the railways the industrialists are
  // satisfied; a dispute of the agricultural labourers brings the relations alone, as the game has no measure of the landowners (P).
  const DROP_GOVERNMENT = 3;
  const DROP_BUSINESS = -3;
  function dropGains(S, rec) {
    const proj = globalThis.PolishProjects;
    return {actor: proj && proj.governmentActor ? proj.governmentActor(S) : null,
      business: rec.branches.some(b => b !== 'farm_labour') ? DROP_BUSINESS : 0};
  }
  function dropGainsText(gains) {
    const parts = [];
    if (gains.actor) parts.push(L('the relations with the government improve (+' + DROP_GOVERNMENT + ')', 'stosunki z rządem się poprawiają (+' + DROP_GOVERNMENT + ')'));
    const business = String(gains.business).replace('-', '−');
    if (gains.business) parts.push(L('the industrialists are satisfied (' + business + ')', 'przemysłowcy są zadowoleni (' + business + ')'));
    if (!parts.length) return '';
    const text = parts.join(L(', and ', ', a '));
    return text.charAt(0).toUpperCase() + text.slice(1) + '. ';
  }

  function dropDispute(Q) {
    party.syncMirrors(Q);
    const S = Q.S, t = Q.time, rec = disputeRecord(S);
    if (!rec) throw new Error('dropDispute: no dispute waits');
    S.history.actions.push({t: t, action_id: 'union.drop', strike_id: rec.id, cost_t: 0});
    for (const b of rec.branches) S.unions[b].trust = clip(S.unions[b].trust - trustLoss(S, DROP_TRUST), 0, 100);
    const gains = dropGains(S, rec);
    if (gains.actor) government.changeRelation(Q, gains.actor, DROP_GOVERNMENT, 'union.drop:' + rec.id);
    if (gains.business) economy.changeBusinessPressure(S, gains.business, 'union.drop:' + rec.id, t, 'union_drop');
    endRecord(S, rec, 'dropped', t, Q);
    // A wage case can come back three months later if the cause lasts (CASE_COOLDOWN of watchWages).
    if (rec.kind === 'wage_case') S.strikes.wage_watch.latched = false;
    party.writeMirrors(Q);
    return result(Q, L('PPS does not take up the fight. The unions are disappointed (trust −' + DROP_TRUST + '). ',
      'PPS nie podejmuje walki. Związki są rozczarowane (zaufanie −' + DROP_TRUST + '). ') + dropGainsText(gains).trim());
  }

  // ---- The strike page: the goal, the communists and the Milicja (Z — 0.87) ----

  function setupState(S) {
    const rec = disputeRecord(S);
    if (!rec) return null;
    const st = S.strikes.setup;
    if (!st || st.record_id !== rec.id) S.strikes.setup = {record_id: rec.id, goal: 'small', communists: false, protection: false, solidarity: false};
    return S.strikes.setup;
  }
  const communistsShown = S => { const rec = disputeRecord(S); return !!rec && communistsActive(S, rec); };

  // Z — 1.87 (decision 1A of 13 XII 2026): the works councils once won stay; a dispute whose every branch has them offers no goal with them.
  function goalStatus(Q, goal) {
    const S = Q.S, rec = disputeRecord(S);
    if (!rec || !GOALS[goal]) return no('');
    if (goal === 'big' && rec.branches.every(b => S.unions[b] && S.unions[b].councils_won)) {
      return no(L('The crews already elected works councils after an earlier strike.', 'Załogi już wybrały rady zakładowe po jednym z wcześniejszych strajków.'));
    }
    return OK;
  }

  function setupChoose(Q, group, value) {
    const st = setupState(Q.S);
    if (!st) throw new Error('setupChoose: no dispute waits');
    if (group === 'goal' && GOALS[value] && !goalStatus(Q, value).available) throw new Error('setupChoose: goal ' + value + ': ' + goalStatus(Q, value).reason);
    if (group === 'goal' && GOALS[value]) st.goal = value;
    else if (group === 'communists') st.communists = !!value;
    else if (group === 'protection') st.protection = !!value;
    else if (group === 'solidarity') st.solidarity = !!value;
    else throw new Error('setupChoose: ' + group + ' ' + value);
    setupView(Q);
  }
  // Z — 1.86 (decision 1A of 13 XII 2026): the communists, the Milicja and the solidarity strike are one option each, ticked and unticked.
  const TOGGLES = Object.freeze(['communists', 'protection', 'solidarity']);
  function setupToggle(Q, group) {
    const st = setupState(Q.S);
    if (!st) throw new Error('setupToggle: no dispute waits');
    if (TOGGLES.indexOf(group) < 0) throw new Error('setupToggle: ' + group);
    const status = setupToggleStatus(Q, group);
    if (!status.available) throw new Error('setupToggle: ' + status.reason);
    setupChoose(Q, group, !st[group]);
  }
  // A ticked option can always be unticked; an unticked one opens when it is possible.
  function setupToggleStatus(Q, group) {
    const st = setupState(Q.S);
    if (!st) return no('');
    return st[group] ? OK : setupWhy(Q, group, true);
  }

  function setupWhy(Q, group, value) {
    const S = Q.S, rec = disputeRecord(S);
    if (!rec) return no('');
    if (group === 'communists' && value) {
      const probe = Object.assign({}, rec, {level: setupState(S).goal === 'big' ? 'broad' : setupState(S).goal === 'political' ? 'structural' : 'limited'});
      return cooperationMode(S, probe) ? OK : no(kppTooCold(S.actors.relations.kpp));
    }
    if (group === 'protection' && value) return protectionPossible(S);
    if (group === 'solidarity' && value) return solidarityBranch(S, rec) ? OK : no(L('No other union branch can join.', 'Żadna inna gałąź związków nie może dołączyć.'));
    return OK;
  }

  function launchStatus(Q) {
    const start = startStatus(Q);
    if (!start.available) return start;
    const st = setupState(Q.S);
    if (st.communists && communistsShown(Q.S)) { const c = setupWhy(Q, 'communists', true); if (!c.available) return c; }
    if (st.protection) { const p = setupWhy(Q, 'protection', true); if (!p.available) return p; }
    if (st.solidarity) { const s = setupWhy(Q, 'solidarity', true); if (!s.available) return s; }
    return OK;
  }

  function setupView(Q) {
    if (!ready(Q)) return;
    const S = Q.S, rec = disputeRecord(S), st = setupState(S);
    if (!rec || !st) return;
    const mark = on => (on ? '■' : '□');
    for (const goal of Object.keys(GOALS)) Q['pl_su_g_' + goal + '_mark'] = mark(st.goal === goal);
    Q.pl_su_c_yes_mark = mark(st.communists);
    Q.pl_su_p_yes_mark = mark(st.protection);
    Q.pl_su_s_yes_mark = mark(st.solidarity);
    Q.pl_su_p_yes_line = unionGuard(S) ? L('Cost: 0 resources. As a union guard the Milicja protects the strikers for nothing and loses no people. Available thanks to unionism and militarism.',
      'Koszt: 0 jednostek środków. Jako straż związkowa Milicja chroni strajkujących za darmo i nie traci ludzi. Opcja dostępna dzięki uzwiązkowieniu i militaryzmowi.') :
      L('Cost: half a resource. Fewer injured and arrested strikers in a clash with the police.', 'Koszt: pół jednostki środków. Mniej rannych i aresztowanych strajkujących w starciu z policją.');
    const helper = solidarityBranch(S, rec);
    Q.pl_su_solidarity = rules.profileActive(S, 'strike_action') ? 1 : 0;
    Q.pl_su_s_yes_line = helper ? L('Cost: the strike pay of one branch more each month. ' + capitalFirst(SOLIDARITY_WORDS[helper][0]) +
      ' strike with them: the government gives way more easily, but the employers press harder. Available thanks to unionism.',
      'Koszt: zasiłek strajkowy dla jednej gałęzi więcej co miesiąc. ' + capitalFirst(SOLIDARITY_WORDS[helper][1]) +
      ' strajkują razem z nimi: rząd łatwiej ustępuje, ale przemysłowcy naciskają mocniej. Opcja dostępna dzięki uzwiązkowieniu.') : '';
    Q.pl_su_s_yes_why = setupToggleStatus(Q, 'solidarity').reason;
    Q.pl_su_communists = communistsShown(S) ? 1 : 0;
    const probe = Object.assign({}, rec, {level: st.goal === 'big' ? 'broad' : st.goal === 'political' ? 'structural' : 'limited'});
    const mode = cooperationMode(S, probe);
    Q.pl_su_c_yes_line = L('Cost: 0 resources. ', 'Koszt: 0 jednostek środków. ') + (mode === 'full' ? L('A joint strike committee: more pressure on the government. If the communists keep the agreement, relations with them improve (+5); while the acceptance of such cooperation in PPS is low, the Centre protests (+5).',
      'Wspólny komitet strajkowy: większy nacisk na rząd. Jeśli komuniści dotrzymają ustaleń, stosunki z nimi się poprawiają (+5); dopóki akceptacja takiej współpracy w PPS jest niska, protestuje Centrum (+5).') :
      L('Coordination with the communists: some more pressure. If they keep the agreement, relations with them improve (+2); while the acceptance in PPS is low, the Centre protests a little (+2).',
        'Koordynacja z komunistami: nieco większy nacisk. Jeśli dotrzymają ustaleń, stosunki z nimi się poprawiają (+2); dopóki akceptacja w PPS jest niska, Centrum trochę protestuje (+2).'));
    Q.pl_su_c_yes_why = setupToggleStatus(Q, 'communists').reason;
    Q.pl_su_g_big_why = goalStatus(Q, 'big').reason;
    Q.pl_su_p_yes_why = setupToggleStatus(Q, 'protection').reason;
    Q.pl_su_title = L('A strike: ', 'Strajk: ') + (rec.kind === 'harvest' ? L('the agricultural labourers', 'robotnicy rolni') : branchList(rec.branches));
    // Z — 1.14 (the user's request of 8 XI 2026): the expected participation in words.
    const rows = rec.branches.map(b => branchName(b) + ' — ' + participationWord(participation(S, b)));
    const chance = roundChance(S, Object.assign({}, rec, {status: 'active', participants: rec.branches.reduce((m, b) => Object.assign(m, {[b]: participation(S, b)}), {}),
      communist_cooperation: null, solidarity: st.solidarity ? helper : null}), st.goal === 'big' ? THRESHOLDS.broad : THRESHOLDS.limited, S.turn.last_settled_time + 1).chance;
    Q.pl_su_launch_line = L('Cost: ' + strikePayWords(S).en + ' for each branch every month of the strike. ',
      'Koszt: ' + strikePayWords(S).nom + ' za każdą branżę co miesiąc strajku. ') +
      L('Expected participation: ', 'Oczekiwany udział: ') + rows.join(', ') +
      L('; the chance of a government offer in a month: ', '; szansa na ofertę rządu w miesiącu: ') + chanceWord(chance) + '.' +
      (st.goal === 'political' ? ' ' + L('The cabinet will refuse to resign; the talks then turn to wages and working conditions.', 'Rząd odmówi dymisji; potem rokowania wrócą do płac i warunków pracy.') : '');
    Q.pl_su_launch_why = launchStatus(Q).reason;
  }

  // Z — 1.87 (the user's note of 13 XII 2026): a strike for the resignation of the cabinet angers the government: the relations with the party
  // of the premier fall by 5, and when the camp of Piłsudski governs through BBWR, with Piłsudski too.
  const POLITICAL_ANGER = 5;
  function politicalAnger(Q, rec) {
    const S = Q.S, proj = globalThis.PolishProjects, actor = proj && proj.governmentActor ? proj.governmentActor(S) : null;
    if (!actor) return [];
    const actors = [actor].concat(actor === 'bbwr' && typeof S.actors.relations.pilsudski === 'number' ? ['pilsudski'] : []);
    for (const a of actors) government.changeRelation(Q, a, -POLITICAL_ANGER, 'strike.political:' + rec.id);
    return actors;
  }

  function launchStrike(Q) {
    party.syncMirrors(Q);
    const status = launchStatus(Q);
    if (!status.available) throw new Error('launchStrike: ' + status.reason);
    const S = Q.S, t = Q.time, rec = disputeRecord(S), st = setupState(S);
    // Read before the record leaves the waiting disputes (communistsShown looks only at those).
    const withCommunists = st.communists && communistsShown(S);
    // Z — 1.92 (decision 10A): a strike that follows the refused threat belongs to the decision of the threat.
    if (rec.threat_refused_at === t) S.history.actions.push({t: t, action_id: 'union.strike', strike_id: rec.id, goal: st.goal, cost_t: 0, after_threat: true});
    else rules.commitMainAction(Q, 'union.strike', {strike_id: rec.id, goal: st.goal});
    rec.pps_answered = true;
    rec.strategy = st.goal;
    rec.state_response = stateResponse(S);
    rec.demands = GOALS[st.goal].map(kind => ({kind: kind, added_at: t}));
    rec.political_refused = false;
    rec.declined_clauses = null;
    rec.solidarity = st.solidarity ? solidarityBranch(S, rec) : null;
    if (rec.solidarity) economy.changeBusinessPressure(S, SOLIDARITY.business, rec.id + ':solidarity', t, 'solidarity_strike');
    rec.general = false;
    updateThreshold(rec);
    let angered = [];
    if (st.goal === 'political') {
      // 17.5: the Left −3 dissent under the class line; the Centre +8 without it.
      if (S.actors.pps.strategy.direction === 'class_independence') {
        government.factionReaction(Q, 'lewica', {dissent: -3}, {id: 'strike.political:' + rec.id + ':lewica', kind: 'strike_goal', reverse: null});
      } else {
        government.factionReaction(Q, 'centrum', {dissent: 8}, {id: 'strike.political:' + rec.id + ':centrum', kind: 'strike_goal', reverse: null});
      }
      angered = politicalAnger(Q, rec);
    }
    rec.status = 'active';
    rec.started_at = t;
    rec.history.push({t: t, kind: 'started', goal: st.goal});
    // Z — 1.07: a strike builds strike action; a strike for the cabinet's resignation or with the communists builds radicalism.
    rules.seedProfile(Q, 'strike_action', 3, 'strike:' + rec.id);
    if (st.goal === 'political') rules.seedProfile(Q, 'radicalism', 3, 'political_strike:' + rec.id);
    if (withCommunists) rules.seedProfile(Q, 'radicalism', 2, 'strike_with_kpp:' + rec.id);
    openSteps(S, rec);
    const parts = [];
    parts.push(applyCooperation(Q, rec, withCommunists ? cooperationMode(S, rec) || 'none' : 'none'));
    if (st.protection) parts.push(applyProtection(Q, rec, 'protect'));
    else rec.steps.protection = 'done';
    rec.steps.cooperation = 'done';
    S.strikes.setup = null;
    party.writeMirrors(Q);
    const goalText = {small: L('wages and working conditions', 'płace i warunki pracy'), big: L('wages, working conditions and works councils', 'płace, warunki pracy i rady zakładowe'),
      political: L('the resignation of the cabinet', 'dymisję rządu')}[st.goal];
    const pay = L('Every month of the strike the party pays ' + strikePayWords(S).en + ' of strike pay for each branch',
      'W każdym miesiącu strajku partia płaci ' + strikePayWords(S).acc + ' zasiłku strajkowego za każdą branżę') +
      (strikePayRest(S) ? L(', and ', ', a ') + strikePayRest(S) : '') + '. ';
    return result(Q, L('The strike begins (' + rec.branches.map(b => BRANCH_NAMES[b].toLowerCase()).join(' and ') + ') for ' + goalText + '. ',
      'Strajk się zaczyna (' + branchList(rec.branches) + '): o ' + goalText + '. ') +
      (angered.length ? L('The government is furious, and our relations with it worsen (−' + POLITICAL_ANGER + '). ',
        'Rząd jest wściekły, a nasze stosunki z nim się pogarszają (−' + POLITICAL_ANGER + '). ') : '') + pay +
      (withCommunists ? parts[0] + ' ' : '') + (st.protection ? parts[parts.length - 1] : '') +
      (rec.solidarity ? ' ' + L(capitalFirst(SOLIDARITY_WORDS[rec.solidarity][0]) + ' strike in solidarity with them.',
        capitalFirst(SOLIDARITY_WORDS[rec.solidarity][1]) + ' strajkują solidarnie razem z nimi.') : ''));
  }

  // ---- Z — 2.11 (S1A): the strikes of the spring of 1936 (PolishSecurity.strikes4Choose, chapterFourMonth) ----------------------------------
  // The workers present their demands in industry, or in industry and on the railways; a wage dispute that waits already takes the new
  // branches. The card leads to the page of the strike with its goal chosen (works councils for the wide strike, while some branch has none);
  // while PPS governs, the dispute waits for the answer of the government on its card.
  const SPRING_BRANCHES = Object.freeze({wide: Object.freeze(['industry', 'rail']), small: Object.freeze(['industry']), government: Object.freeze(['industry', 'rail'])});
  function springFree(S, scope) {
    const rec = disputeRecord(S);
    if (rec && rec.kind !== 'wage_case') return [];
    return SPRING_BRANCHES[scope].filter(b => S.unions[b] && (!branchRecord(S, b) || (!!rec && rec.branches.indexOf(b) >= 0)));
  }
  function springStatus(Q, scope) {
    const S = Q.S;
    if (!ready(Q) || !SPRING_BRANCHES[scope]) return no('');
    const rec = disputeRecord(S);
    if (rec && rec.kind !== 'wage_case') return no(L('Another dispute waits for our answer.', 'Na naszą odpowiedź czeka już inny spór.'));
    if (!springFree(S, scope).length) return no(L('These unions are already on strike.', 'Te związki już strajkują.'));
    return rules.mainActionAvailable(Q) ? OK : no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
  }
  function springLine(Q, scope) {
    const pay = strikePayWords(Q.S);
    if (scope === 'wide') {
      return L('Cost: ' + pay.en + ' for each branch every month of the strike. Industry and the railways strike for wages, working conditions and works councils; on the next page we choose whether the communists, the Milicja and other branches go with us.',
        'Koszt: ' + pay.nom + ' za każdą branżę co miesiąc strajku. Strajkują przemysł i kolej, o płace, warunki pracy i rady zakładowe; na następnej stronie wybierzemy, czy idą z nami komuniści, Milicja i inne branże.');
    }
    return L('Cost: ' + pay.en + ' every month of the strike. Industry strikes for wages and working conditions only; on the next page we choose whether the communists and the Milicja go with us.',
      'Koszt: ' + pay.nom + ' co miesiąc strajku. Strajkuje przemysł, tylko o płace i warunki pracy; na następnej stronie wybierzemy, czy idą z nami komuniści i Milicja.');
  }
  function springCase(Q, scope) {
    const S = Q.S, t = Q.time, free = SPRING_BRANCHES[scope] ? springFree(S, scope) : [];
    if (!free.length) return null;
    let rec = disputeRecord(S);
    if (rec) {
      for (const b of free) {
        if (rec.branches.indexOf(b) >= 0) continue;
        rec.branches.push(b);
        S.unions[b].strike = rec.id;
      }
      rec.history.push({t: t, kind: 'spring_1936', branches: free.slice()});
    } else {
      rec = newRecord(Q, {kind: 'wage_case', branches: free, demands: [{kind: 'wages'}], level: 'limited', threshold: THRESHOLDS.limited,
        status: 'negotiating', rejected: true, pps_answered: false, case_opened_at: t});
      S.strikes.wage_watch.last_case_at = t;
      S.strikes.wage_watch.latched = true;
      rec.history.push({t: t, kind: 'spring_1936'});
    }
    rec.spring_1936 = scope;
    if (scope !== 'government') {
      const goal = scope === 'wide' && goalStatus(Q, 'big').available ? 'big' : 'small';
      S.strikes.setup = {record_id: rec.id, goal: goal, communists: false, protection: false, solidarity: false};
    }
    S.history.reasons.push({t: t, kind: 'spring_1936', strike_id: rec.id, scope: scope});
    return rec;
  }

  // ---- The urgent card "The Government's Offer" (Z — 0.87, decision 5A) ----

  const offerCardActive = Q => ready(Q) && Q.S.chapter.status !== 'ended' && !!responseRecord(Q.S) && !government.formationPending(Q);

  function offerCardView(Q) {
    if (!ready(Q)) return;
    const S = Q.S, rec = responseRecord(S);
    if (!rec) return;
    const active = rec.branches.reduce((n, b) => n + (rec.participants[b] || 0), 0);
    let text = L('The strike (' + rec.branches.map(b => BRANCH_NAMES[b].toLowerCase()).join(' and ') + ') has lasted since ' + rules.monthOf(rec.started_at) + '/' + rules.yearOf(rec.started_at) +
      '; participation is ' + participationWord(active / Math.max(1, rec.branches.length)) + '. ', 'Strajk (' + branchList(rec.branches) + ') trwa od ' +
      rules.monthYear(rec.started_at, 'gen') + '; udział jest ' + participationWord(active / Math.max(1, rec.branches.length)) + '. ');
    if (rec.offer) {
      const offer = rec.offer, consent = consentFor(S, rec, offer);
      const share = offer.fulfilment >= 1 ? L('all the demands', 'wszystkie postulaty') : L('part of the demands', 'część postulatów');
      text += L('The government offers ' + offer.clauses.map(c => CLAUSES[c.kind].name).join(' and ') + ' (' + share + ').',
        'Rząd proponuje: ' + offer.clauses.map(c => clauseName(c.kind)).join(' i ') + ' (' + share + ').');
      const refusing = consent.rows.filter(r => !r.accept).map(r => r.branch);
      const many = refusing.length > 1;
      if (refusing.length) text += ' ' + L(refusing.map(b => BRANCH_NAMES[b]).join(' and ') + (many ? ' do not want to end on these terms; if you accept, the end is imposed on them' :
        ' does not want to end on these terms; if you accept, the end is imposed on it') + ' (dissent +10, trust −8).',
        (many ? 'Związki (' + branchList(refusing) + ') nie chcą kończyć strajku na tych warunkach; jeśli przyjmiesz, zakończenie zostanie im narzucone' :
          'Związek (' + branchList(refusing) + ') nie chce kończyć strajku na tych warunkach; jeśli przyjmiesz, zakończenie zostanie mu narzucone') + ': niezadowolenie wzrośnie (+10), a zaufanie spadnie (−8).');
    } else {
      text += L('The government makes no offer, and the police act against the strikers. ', 'Rząd nie składa oferty, a policja działa przeciw strajkującym. ') + responseText(S, rec);
    }
    Q.pl_off_text = text;
    Q.pl_off_has_offer = rec.offer ? 1 : 0;
    Q.pl_off_continue_line = L('The strike goes on; next month costs ' + strikePayWords(S).en + ' of strike pay for each branch',
      'Strajk trwa; kolejny miesiąc kosztuje ' + strikePayWords(S).acc + ' za każdą branżę') + (strikePayRest(S) ? ' (' + strikePayRest(S) + ')' : '') + '.' +
      (rec.offer ? ' ' + L('The offer lapses.', 'Oferta przepada.') : '') +
      (policeDefiance(Q, rec) ? ' ' + globalThis.PolishSecurity.policeSentence(POLICE_DEFIANCE) : '');
  }
  // Z — 2.04 (13A): a strike that goes on against the police, from chapter III.
  const POLICE_DEFIANCE = -3;
  const policeDefiance = (Q, rec) => !rec.offer && !!rec.repression && !!globalThis.PolishSecurity && !!globalThis.PolishSecurity.policeTrustCounts &&
    globalThis.PolishSecurity.policeTrustCounts(Q.S);

  function offerCardChoose(Q, choice) {
    party.syncMirrors(Q);
    const S = Q.S, t = Q.time, rec = responseRecord(S);
    if (!rec) throw new Error('offerCardChoose: nothing to answer');
    rec.response_answered = rec.response_phase;
    rec.parliament_responses.push({t: t, phase: rec.response_phase, choice: choice, offer_id: rec.offer ? rec.offer.id : null});
    S.history.actions.push({t: t, action_id: 'union.offer_card.' + choice, strike_id: rec.id, cost_t: 0});
    if (choice === 'accept') {
      if (!rec.offer) throw new Error('offerCardChoose: no offer to accept');
      return answerOffer(Q, rec.id, 'accept');
    }
    if (choice === 'continue') {
      if (rec.offer) return answerOffer(Q, rec.id, 'continue');
      // Z — 2.04 (decision 13A of 20 XII 2026): striking on against the police costs their trust from chapter III.
      const trust = policeDefiance(Q, rec) ? globalThis.PolishSecurity.changePoliceTrust(Q, POLICE_DEFIANCE, 'strike_defiance:' + rec.id + ':t' + t) : 0;
      return result(Q, L('The strike goes on.', 'Strajk trwa dalej.') + (trust ? ' ' + globalThis.PolishSecurity.policeSentence(POLICE_DEFIANCE) : ''));
    }
    if (choice !== 'end') throw new Error('offerCardChoose: unknown choice ' + choice);
    if (rec.offer) { rec.offer.status = 'declined'; rec.offer = null; }
    rec.pps_support = false;
    for (const b of rec.branches) {
      const branch = S.unions[b];
      branch.dissent = clip(branch.dissent + 10, 0, 100);
      branch.trust = clip(branch.trust - trustLoss(S, 8), 0, 100);
      addCause(branch, 'order:' + rec.id, 10, t);
    }
    endRecord(S, rec, 'withdrawn', t, Q);
    party.writeMirrors(Q);
    return result(Q, L('PPS ends the strike without a settlement. The unions feel let down (dissent +10, trust −8).',
      'PPS kończy strajk bez ugody. Związki czują się zawiedzione: ich niezadowolenie wzrasta (+10), a zaufanie spada (−8).'));
  }

  // ---- The railways in a coup (16.5; test „Kolej”) --------------------------------------------------------

  // The railways delay a named route by one phase at active participation ≥40 and coordination ≥50, by two at ≥65
  // and ≥70. Coordination is the readiness of the railway branch (17.4); stage 7 reads it in the coup.
  function railDelayPhases(activeParticipation, coordination) {
    if (activeParticipation >= 65 && coordination >= 70) return 2;
    if (activeParticipation >= 40 && coordination >= 50) return 1;
    return 0;
  }

  // ---- Displays ---------------------------------------------------------------------------------------------

  function result(Q, text) {
    Q.pl_union_result = text;
    return text;
  }

  function statusText(S, rec) {
    if (!rec) return L('no dispute', 'brak sporu');
    const demands = rec.demands.map(d => demandName(d.kind)).join(', ');
    if (rec.status === 'prepared') return L('demands agreed (' + demands + ', threshold ' + rec.threshold + '), no action yet',
      'postulaty uzgodnione (' + demands + ', próg ' + rec.threshold + '), jeszcze bez akcji');
    if (rec.status === 'negotiating') return L('demands presented (' + demands + '), in talks', 'postulaty przedstawione (' + demands + '), trwają rozmowy');
    const active = rec.branches.reduce((n, b) => n + (rec.participants[b] || 0), 0);
    if (rec.status === 'settlement_pending') return L('on strike, an offer to answer', 'strajk; oferta czeka na odpowiedź');
    return L('on strike for ' + demands + ' since ' + rules.monthOf(rec.started_at) + '/' + rules.yearOf(rec.started_at) +
      (rec.last_processed_time !== null ? ', participation ' + participationWord(active / Math.max(1, rec.branches.length)) : ''),
      'strajk od ' + rules.monthYear(rec.started_at, 'gen') + ' (postulaty: ' + demands + ')' +
      (rec.last_processed_time !== null ? ', udział ' + participationWord(active / Math.max(1, rec.branches.length)) : ''));
  }

  // Z — 0.59 (the user's note of 6 X 2026, "explain the card"): the numbers of a branch in one short line, named as in the legend
  // of the card, and the state of its dispute with the next step in words.
  function branchLine(S, id) {
    const branch = S.unions[id];
    return L('reach ' + fmt(branch.reach) + ' · readiness ' + fmt(branch.readiness) + ' · fatigue ' + fmt(branch.fatigue) + ' · trust ' +
      fmt(branch.trust) + ' · dissent ' + fmt(branch.dissent) + '. ',
      'zasięg ' + fifth(branch.reach, ['bardzo słaby', 'słaby', 'średni', 'mocny', 'bardzo mocny']) + ', robotnicy ' +
      fifth(branch.readiness, ['nie chcą walczyć', 'są mało gotowi do walki', 'są gotowi do walki', 'są bardzo gotowi do walki', 'rwą się do walki']) + ' i ' +
      fifth(branch.trust, ['nie ufają nam', 'mało nam ufają', 'ufają nam średnio', 'ufają nam', 'bardzo nam ufają']) +
      (branch.fatigue >= 40 ? ', ale są zmęczeni' : '') + (branch.dissent >= 30 ? '; związek spiera się z kierownictwem PPS' : '') + '. ') + nextStepText(S, branchRecord(S, id));
  }

  function nextStepText(S, rec) {
    if (!rec) return L('No dispute: start by agreeing the demands.', 'Brak sporu: zacznij od uzgodnienia postulatów.');
    const state = statusText(S, rec);
    const cap = state.charAt(0).toUpperCase() + state.slice(1);
    if (rec.status === 'prepared') return cap + L(': you can start the protest, or first hold a meeting on the strike.',
      ': możesz rozpocząć protest albo najpierw zwołać zebranie w sprawie strajku.');
    if (rec.status === 'settlement_pending') return cap + L('; PPS answers the offer in the Sejm.', '; PPS odpowiada na nią w Sejmie.');
    return cap + '.';
  }

  // Why the card is in the deck now (14.1, disputeOpen), in words.
  function disputeCauseText(S) {
    const live = records(S, LIVE);
    if (live.length) {
      const names = [];
      for (const rec of live) for (const b of rec.branches) if (names.indexOf(b) < 0) names.push(b);
      return L('a dispute is under way (' + names.map(b => BRANCH_NAMES[b].toLowerCase()).join(', ') + ')', 'trwa spór (' + branchList(names) + ')');
    }
    const caused = BRANCHES.filter(id => S.unions[id] && openCause(S.unions[id]));
    if (caused.length) {
      return L('a branch is in dispute with the PPS leadership (' + caused.map(b => BRANCH_NAMES[b].toLowerCase()).join(', ') + ')',
        'branża jest w sporze z kierownictwem PPS (' + branchList(caused) + ')');
    }
    if (S.economy.real_wage < WAGE_CASE_LIMIT) {
      return L('real wages have fallen below ' + WAGE_CASE_LIMIT + ' (now ' + fmt(S.economy.real_wage) + ')',
        'płace realne spadły poniżej ' + WAGE_CASE_LIMIT + ' (obecnie ' + fmt(S.economy.real_wage) + ')');
    }
    return L('the grievance of the employed workers is high (' + fmt(workersGrievance(S)) + ')',
      'rozgoryczenie zatrudnionych robotników jest wysokie (' + fmt(workersGrievance(S)) + ')');
  }

  function offerText(S, rec) {
    const offer = rec && rec.offer;
    if (!offer) return '';
    const consent = consentFor(S, rec, offer);
    return L('The government offers ' + offer.clauses.map(c => CLAUSES[c.kind].name).join(' and ') + ' (' + fmt(100 * offer.fulfilment) +
      '% of the demands). ' + consent.rows.map(r => BRANCH_NAMES[r.branch] + ' would ' + (r.accept ? 'agree' : 'refuse') + ' (' + fmt(r.score) + ')').join('; ') + '.',
      'Rząd oferuje: ' + offer.clauses.map(c => clauseName(c.kind)).join(' i ') + ' (' + (offer.fulfilment >= 0.75 ? 'większość postulatów' : offer.fulfilment >= 0.5 ? 'około połowy postulatów' : 'mniejszą część postulatów') + '). ' +
      consent.rows.map(r => branchName(r.branch) + ': ' + (r.accept ? 'prawdopodobna zgoda' : 'prawdopodobna odmowa')).join('; ') + '.');
  }

  function agendaView(Q) {
    if (!ready(Q)) return;
    const S = Q.S;
    for (const id of BRANCHES) Q['pl_un_' + id + '_line'] = branchLine(S, id);
    // Z — 0.59: what the card is, why it is in the deck now and where a dispute starts.
    Q.pl_un_intro = L('This card is the work of PPS in three union branches. ',
      'Nasi ludzie działają w związkach przemysłu, kolei i robotników rolnych. ') +
      (disputeOpen(S) ? L('It is in the deck now because ' + disputeCauseText(S) + '. ', 'Sprawa jest pilna, bo ' + disputeCauseText(S) + '. ') : '') +
      L('A dispute usually starts with agreeing the demands; a strike comes only after that.',
        'Zwykle zaczyna się od uzgodnienia postulatów, a dopiero potem przychodzi strajk.');
    const strikes = records(S, STRIKING);
    Q.pl_un_summary = strikes.length ? L(strikes.length + (strikes.length === 1 ? ' strike' : ' strikes') + ' under way.',
      'Trwające strajki: ' + strikes.length + '.') : L('No strike is under way.', 'Nie trwa żaden strajk.');
  }

  function branchView(Q, branchId) {
    if (!ready(Q)) return;
    const S = Q.S, rec = branchRecord(S, branchId);
    Q.pl_union_branch = branchId;
    Q.pl_un_branch_name = branchName(branchId);
    // Z — 0.59: the lines and the autonomy in words.
    const branch = S.unions[branchId], line = branchLine(S, branchId);
    Q.pl_un_branch_text = line.charAt(0).toUpperCase() + line.slice(1) + L(' Support of the branch for a strike call of PPS: ', ' Na wezwanie PPS do strajku branża odpowie ') +
      L(fmt(lineAlignment(branch, 'strike')), fifth(lineAlignment(branch, 'strike'), ['niechętnie', 'z oporami', 'umiarkowanie', 'chętnie', 'bardzo chętnie'])) +
      L(' of 100; for a call to end on agreed terms: ', '; na wezwanie do zakończenia strajku na uzgodnionych warunkach — ') +
      L(fmt(lineAlignment(branch, 'agreed_end')), fifth(lineAlignment(branch, 'agreed_end'), ['niechętnie', 'z oporami', 'umiarkowanie', 'chętnie', 'bardzo chętnie'])) +
      L(' of 100. Autonomy of the union from PPS: ' + fmt(branch.autonomy), '. Związek jest ' + fifth(branch.autonomy, ['mocno związany z PPS', 'związany z PPS', 'dość samodzielny', 'samodzielny', 'całkiem niezależny od PPS'])) + '.';
    Q.pl_un_offer = offerText(S, rec);
    Q.pl_un_strike_id = rec ? rec.id : '';
    Q.pl_un_prepare_why = prepareStatus(Q, branchId).reason;
    Q.pl_un_align_strike_why = alignStatus(Q, branchId, 'strike').reason;
    Q.pl_un_align_end_why = alignStatus(Q, branchId, 'agreed_end').reason;
    Q.pl_un_mediate_why = mediateStatus(Q, branchId).reason;
    Q.pl_un_strike_why = strikeStatus(Q, branchId).reason;
    Q.pl_un_offer_why = rec ? offerStatus(Q, rec.id).reason : L('There is no offer to answer.', 'Nie ma oferty, na którą trzeba odpowiedzieć.');
  }

  function responseText(S, rec) {
    const r = rec.state_response || stateResponse(S);
    if (PL()) {
      const police = r.police === 'pps_protection' ? 'minister spraw wewnętrznych z PPS chroni pokojowe zgromadzenia i działa tylko przeciw konkretnej przemocy' :
        r.police === 'repress' ? 'policja może użyć przymusu, jeśli ugoda zostanie odrzucona' : r.police === 'settle' ? 'gabinet dąży do ugody' :
          'policja chroni zgromadzenia';
      const labour = r.labour === 'pps_mediation' ? '; minister pracy z PPS prowadzi mediację (i nie wydaje poleceń policji)' : '';
      return 'Władze: ' + police + labour + '.';
    }
    const police = r.police === 'pps_protection' ? 'the PPS Minister of the Interior protects peaceful gatherings and acts only against concrete violence' :
      r.police === 'repress' ? 'the police may use coercion if a settlement is refused' : r.police === 'settle' ? 'the cabinet seeks a settlement' :
        'the police protect the gatherings';
    const labour = r.labour === 'pps_mediation' ? '; the PPS Minister of Labour mediates (and gives no order to the police)' : '';
    return 'The authorities: ' + police + labour + '.';
  }

  function caseView(Q) {
    if (!ready(Q)) return;
    const S = Q.S, rec = caseRecord(S);
    if (!rec) return;
    const pressure = rec.branches.map(b => branchName(b) + ' ' + fmt(potential(S, b).credible)).join(', ');
    // Z — 0.57: the text names the cause that opened the case and the end of the previous case, instead of "no settlement".
    const opened = rec.history.filter(h => h.kind === 'wage_demand_presented')[0] || {};
    const lowWages = (opened.months_below || 0) >= WAGE_CASE_MONTHS;
    const branchesEn = rec.branches.map(b => BRANCH_NAMES[b].toLowerCase()).join(' and ');
    const cause = lowWages ? L('Three months of real wages below 80 (now ' + fmt(S.economy.real_wage) + ') bring a demand for a wage rise in ' + branchesEn + '.',
      'Trzy miesiące płac realnych poniżej 80 (obecnie ' + fmt(S.economy.real_wage) + ') przynoszą postulat podwyżki płac (' + branchList(rec.branches) + ').') :
      L('The grievance of the employed workers (' + fmt(opened.grievance || workersGrievance(S)) + ') brings a demand for a wage rise in ' + branchesEn + '.',
        'Rozgoryczenie zatrudnionych robotników (' + fmt(opened.grievance || workersGrievance(S)) + ') przynosi postulat podwyżki płac (' + branchList(rec.branches) + ').');
    const previous = records(S).filter(r => r.kind === 'wage_case' && r.id !== rec.id && r.status === 'ended').sort((a, b) => b.ended_at - a.ended_at)[0];
    const before = !previous ? '' : previous.outcome === 'agreement' ?
      L(' The previous wage case ended with an accepted settlement in ' + rules.monthYear(previous.ended_at) + '; this is a new cause.',
        ' Poprzednia sprawa płacowa zakończyła się przyjętą ugodą (' + rules.monthYear(previous.ended_at) + '); to nowa przyczyna.') :
      L(' The previous wage case ended without a settlement in ' + rules.monthYear(previous.ended_at) + '.',
        ' Poprzednia sprawa płacowa zakończyła się bez ugody (' + rules.monthYear(previous.ended_at) + ').');
    Q.pl_case_text = cause + before + L(' Credible pressure of the unions without a strike: ' + pressure + '. ',
      ' Wiarygodny nacisk związków bez strajku: ' + pressure + '. ') + responseText(S, {state_response: stateResponse(S)});
    for (const strategy of ['negotiate', 'economic_strike', 'cabinet_resignation']) Q['pl_case_' + strategy + '_why'] = caseStatus(Q, strategy).reason;
  }

  function stepsView(Q) {
    // Z — 1.34: the protection of a strike in words — free as a union guard (the pair of unionism and militarism).
    Q.pl_st_protect_line = unionGuard(Q.S) ? L('Cost: 0 resources. As a union guard the Milicja protects the strikers for nothing and loses no people. Available thanks to unionism and militarism.',
      'Koszt: 0 jednostek środków. Jako straż związkowa Milicja chroni strajkujących za darmo i nie traci ludzi. Opcja dostępna dzięki uzwiązkowieniu i militaryzmowi.') :
      L('Cost: half a resource. It needs the people of the Milicja; it lowers the exposure of the covered people, not the risk of a clash, and it can lose people.',
        'Koszt: pół jednostki środków. Wymaga ludzi Milicji; ochrona zmniejsza narażenie osłanianych osób, ale nie ryzyko starcia, a Milicja może stracić ludzi.');
    if (!ready(Q)) return;
    const S = Q.S, rec = stepsRecord(S);
    Q.pl_st_stage = stepsStage(S);
    if (!rec) { Q.pl_st_title = L('The strike', 'Strajk'); Q.pl_st_text = L('The strike goes on.', 'Strajk trwa.'); return; }
    Q.pl_st_title = L('The strike of ' + rec.branches.map(b => BRANCH_NAMES[b].toLowerCase()).join(' and '), 'Strajk: ' + branchList(rec.branches));
    Q.pl_st_text = Q.pl_st_stage === 'cooperation' ?
      L('The communists act in this strike; their influence among the workers is ' + influenceWord(electorate.aggregate(S, c => c.class_id === 'workers', 'kpp')) +
        '. Their people make the strike stronger, but their goal is political: to bring down the cabinet by a general strike. Our relations with the KPP are ' +
        relationWord(S.actors.relations.kpp) + '.',
        'Komuniści działają w tym strajku; ich wpływy wśród robotników są ' + influenceWord(electorate.aggregate(S, c => c.class_id === 'workers', 'kpp')) +
        '. Ich ludzie wzmacniają strajk, ale ich cel jest polityczny: obalić gabinet strajkiem generalnym. Nasze stosunki z KPP są ' +
        relationWord(S.actors.relations.kpp) + '.') :
      L('Milicja PPS can protect the strikers with its ' + S.militia.strength + ' people; it costs half a unit of resources. Protection lowers the exposure of the people it covers; it ' +
        'does not stop a clash.', 'Milicja PPS może chronić strajkujących swoimi ' + S.militia.strength + ' ' +
        rules.plural(S.militia.strength, 'członkiem', 'członkami', 'członkami') + '; kosztuje to pół jednostki środków. Ochrona zmniejsza narażenie osób, które obejmuje; nie zapobiega starciu.');
    for (const mode of ['full', 'limited', 'none']) Q['pl_st_' + mode + '_why'] = cooperationStatus(Q, mode).reason;
    Q.pl_st_protect_why = protectionStatus(Q, 'protect').reason;
  }

  function responseView(Q) {
    if (!ready(Q)) return;
    const S = Q.S, rec = responseRecord(S);
    if (!rec) return;
    const parts = [];
    if (rec.krakow) parts.push(L('Kraków, autumn 1923: the dispute has reached the city, and the authorities have used coercion.',
      'Kraków, jesień 1923: spór dotarł do miasta, a władze użyły przymusu.'));
    parts.push(L('The strike of ' + rec.branches.map(b => BRANCH_NAMES[b].toLowerCase()).join(' and ') + ' for ' +
      rec.demands.map(d => DEMAND_NAMES[d.kind]).join(', ') + '.',
      'Strajk (' + branchList(rec.branches) + '), postulaty: ' + rec.demands.map(d => demandName(d.kind)).join(', ') + '.'));
    if (rec.repression) parts.push(L('The police have used a named repressive measure' + (rec.rail_militarized ? ' and the railways are militarised' : '') + '.',
      'Policja rozpędza strajkujących' + (rec.rail_militarized ? ', a kolej jest zmilitaryzowana' : '') + '.'));
    if (rec.clashes.some(c => c.clash)) parts.push(L('There has been a clash.', 'Doszło do starcia.'));
    if (rec.offer) parts.push(offerText(S, rec));
    parts.push(responseText(S, rec));
    Q.pl_resp_text = parts.join(' ');
    Q.pl_resp_offer = rec.offer ? 1 : 0;
    Q.pl_resp_demands_why = responseStatus(Q, 'demands').reason;
  }

  function rejectionView(Q) {
    if (!ready(Q)) return;
    const S = Q.S, rec = rejectionRecord(S);
    if (!rec) return;
    const settlement = settlementOf(rec, rec.awaiting_rejection);
    const groups = Object.keys(settlement.refusing).map(b => branchName(b) + ' (' + fmt(settlement.refusing[b]) + ')');
    if (settlement.partner_refusing) groups.push(L('the communists who broke the agreed rules (', 'komuniści, którzy złamali uzgodnione zasady (') +
      fmt(settlement.partner_refusing) + ')');
    Q.pl_rej_text = L('PPS accepted the settlement (' + settlement.clauses.map(c => CLAUSES[c.kind].name).join(', ') + '), but ' + groups.join(' and ') +
      ' want to go on striking.', 'PPS przyjęła ugodę (' + settlement.clauses.map(c => clauseName(c.kind)).join(', ') + '), ale strajk chcą ' +
      'kontynuować: ' + groups.join(' i ') + '.');
  }

  function statusDisplay(Q) {
    if (!ready(Q)) return;
    const S = Q.S, strikes = records(S, STRIKING);
    Q.pl_un_strikes = strikes.map(rec => rec.branches.map(branchName).join(L(' and ', ' i ')) + ' (' + statusText(S, rec) + ')').join('; ');
  }

  // Z — 0.87: the card of a dispute is urgent in the Party deck while a dispute waits for PPS; the offer of the government or the
  // repression of a strike is the urgent card "The Government's Offer" of the same deck.
  rules.registerUrgentCard('polish_union_agenda', {deck: () => 'main.party', active: disputeUrgent});
  // Z — 1.12 (decision 7A): the strike while PPS governs, an urgent card of the Government deck.
  rules.registerUrgentCard('polish_gov_strike', {deck: () => 'main.govt', active: govStrikeAvailable});
  rules.registerUrgentCard('polish_gov_union_mood', {deck: () => 'main.govt', active: unionMoodCardAvailable});
  rules.registerUrgentCard('polish_strike_offer', {deck: () => 'main.party', active: offerCardActive});

  return Object.freeze({
    GOALS: GOALS,
    THREAT_SHARE: THREAT_SHARE,
    THREAT_READINESS: THREAT_READINESS,
    DROP_TRUST: DROP_TRUST,
    disputeRecord: disputeRecord,
    disputeCardAvailable: disputeCardAvailable,
    govStrikeAvailable: govStrikeAvailable,
    govStrikeStatus: govStrikeStatus,
    govStrikeView: govStrikeView,
    govStrikeChoose: govStrikeChoose,
    unionDiscontent: unionDiscontent, unionMoodCardAvailable: unionMoodCardAvailable, unionMoodStatus: unionMoodStatus, unionMoodView: unionMoodView,
    unionMoodChoose: unionMoodChoose, UNION_MOOD: UNION_MOOD, settleUnionMood: settleUnionMood,
    GOV_STRIKE: GOV_STRIKE,
    disputeUrgent: disputeUrgent,
    disputeView: disputeView,
    disputeLeadershipBranch: Q => leadershipBranch(Q.S),
    startStatus: startStatus,
    threatStatus: threatStatus,
    threatChance: threatChance,
    threaten: threaten,
    threatRefusedNow: threatRefusedNow,
    dropDispute: dropDispute,
    setupState: setupState,
    setupChoose: setupChoose,
    arbitrationStatus: arbitrationStatus,
    arbitrate: arbitrate,
    peasantSettleStatus: peasantSettleStatus,
    peasantSettle: peasantSettle,
    goalStatus: goalStatus,
    politicalAnger: politicalAnger,
    protectionCost: protectionCost,
    setupWhy: setupWhy,
    setupToggle: setupToggle,
    setupToggleStatus: setupToggleStatus,
    setupView: setupView,
    communistsShown: communistsShown,
    cooperationMode: cooperationMode,
    launchStatus: launchStatus,
    launchStrike: launchStrike,
    offerCardActive: offerCardActive,
    offerCardView: offerCardView,
    offerCardChoose: offerCardChoose,
    watchHarvest: watchHarvest,
    settleAccepted: settleAccepted,
    BRANCHES: BRANCHES,
    BRANCH_NAMES: BRANCH_NAMES,
    branchName: branchName,
    SECTOR_IMPORTANCE: SECTOR_IMPORTANCE,
    DISRUPTION_WEIGHTS: DISRUPTION_WEIGHTS,
    WAGE_SCOPE: WAGE_SCOPE,
    THRESHOLDS: THRESHOLDS,
    LINES: LINES,
    CLAUSES: CLAUSES,
    STATE_PROFILE_ID: STATE_PROFILE_ID,
    PARTNER_CONTRIBUTION: PARTNER_CONTRIBUTION,
    ready: ready,
    springStatus: springStatus, springLine: springLine, springCase: springCase,
    attachUnionState: attachUnionState,
    recordOf: recordOf,
    records: records,
    endRecord: endRecord,
    branchRecord: branchRecord,
    effectiveReadiness: effectiveReadiness,
    callCompliance: callCompliance,
    participation: participation,
    STRIKE_COST: STRIKE_COST,
    UNPAID_SHARE: UNPAID_SHARE,
    HARVEST_MONTHS: HARVEST_MONTHS,
    HARVEST_IMPORTANCE: HARVEST_IMPORTANCE,
    HARVEST_REACH: HARVEST_REACH,
    sectorImportance: sectorImportance,
    harvestStatus: harvestStatus,
    potential: potential,
    negotiatingPressure: negotiatingPressure,
    successChance: successChance,
    roundChance: roundChance,
    unionConsent: unionConsent,
    consentFor: consentFor,
    negotiationRound: negotiationRound,
    executeSettlements: executeSettlements,
    wageAgreementInput: wageAgreementInput,
    beginMonth: beginMonth,
    endMonth: endMonth,
    agendaAvailable: agendaAvailable,
    agendaCardAvailable: agendaCardAvailable,
    responseStatus: responseStatus,
    disputeOpen: disputeOpen,
    prepareStatus: prepareStatus,
    prepare: prepare,
    alignStatus: alignStatus,
    align: align,
    mediateStatus: mediateStatus,
    mediate: mediate,
    standFirmStatus: standFirmStatus,
    standFirm: standFirm,
    strikeStatus: strikeStatus,
    startStrike: startStrike,
    offerStatus: offerStatus,
    answerOffer: answerOffer,
    railDelayPhases: railDelayPhases,
    workersGrievance: workersGrievance,
    PLANT_PROFILE_ID: PLANT_PROFILE_ID,
    PLANT_KINDS: PLANT_KINDS,
    COLLECTIVE_TERM: COLLECTIVE_TERM,
    DEROGATION_MONTHS: DEROGATION_MONTHS,
    newPlant: newPlant,
    recordPlants: recordPlants,
    plants: plants,
    plantName: plantName,
    describePlant: describePlant,
    plantsLine: plantsLine,
    collectiveStatus: collectiveStatus,
    signCollective: signCollective,
    pressureAgreement: pressureAgreement,
    collectiveTarget: collectiveTarget,
    derogationStatus: derogationStatus,
    grantDerogation: grantDerogation,
    expireRecords: expireRecords,
    cabinetProfile: cabinetProfile,
    stateResponse: stateResponse,
    authoritiesAfterRefusal: authoritiesAfterRefusal,
    watchWages: watchWages,
    caseDue: caseDue,
    caseStatus: caseStatus,
    caseChoose: caseChoose,
    communistsActive: communistsActive,
    stepsStage: stepsStage,
    cooperationStatus: cooperationStatus,
    chooseCooperation: chooseCooperation,
    protectionStatus: protectionStatus,
    chooseProtection: chooseProtection,
    responseDue: responseDue,
    responseChoose: responseChoose,
    rejectionDue: rejectionDue,
    rejectionChoose: rejectionChoose,
    agendaView: agendaView,
    branchView: branchView,
    statusDisplay: statusDisplay,
    caseView: caseView,
    stepsView: stepsView,
    responseView: responseView,
    rejectionView: rejectionView,
  });
}));
