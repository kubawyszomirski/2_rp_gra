// Polish chapter economy: one budget in points B, prices and wages, credit, output and employment,
// the countryside, the one business reaction, financing instruments, dated scenario pressures and the
// monthly flow of support from living conditions (docs/POLISH_IMPLEMENTATION_PLAN.md, stage 4;
// technical reference 5.6, 11.0–11.9, 17.4, 17.16.2).
//
// Plain JavaScript without dependencies, like polish_rules.js, whose clock it uses. `npm run build`
// copies it to out/html/; the page loads it after polish_electorate.js as `window.PolishEconomy`,
// and Node tests load it with require(). Since stage 5 the flows of 5.6 and 17.4 act on the cells of
// polish_electorate.js; a state without cells (a test fixture) keeps the class rows of stage 4. Numbers marked P in the reference (`economy_simple_v1`) are
// taken as written; they are a working balance of the approved structure, not historical statistics.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_electorate.js'));
  } else {
    root.PolishEconomy = factory(root.PolishRules, root.PolishElectorate);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, electorate) {
  'use strict';

  if (!rules || !electorate) throw new Error('PolishEconomy needs polish_rules.js and polish_electorate.js first');

  const copy = value => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const T = rules.timeOf;
  // Polish version (decision 2A): the texts of this module are written in both languages and L picks the current one.
  const L = rules.L;

  const ECONOMY_PROFILE_ID = 'economy_simple_v1';
  // The electoral weight of the "unemployed" row stays at its opening value until the cells of stage 5
  // (decision 2 of stage 4): unemployment then works only through the living-conditions index (5.6),
  // not a second time by moving votes to that row.
  const UNEMPLOYED_GROUP_WEIGHT = 3;
  const MINORITY_SEGMENTS = Object.freeze(['jewish_rep', 'other_minorities_rep']);

  // ---- Dated pressures of the Normal scenario (17.16.2) --------------------------------------------

  // One entry per channel and period, `starts_at <= t < ends_at` (null: open). `marka` entries apply
  // only under the marka or during the stabilisation; the złoty ends them. A positive credit value
  // lowers the credit target; a positive output value raises growth.
  const SCENARIO_SHOCKS = Object.freeze([
    {id: 'marka_1922_h1', channel: 'monetary', value: 8, starts_at: T(1922, 1), ends_at: T(1922, 7), condition: 'marka'},
    {id: 'marka_1922_h2', channel: 'monetary', value: 15, starts_at: T(1922, 7), ends_at: T(1923, 1), condition: 'marka'},
    {id: 'marka_1923_h1', channel: 'monetary', value: 30, starts_at: T(1923, 1), ends_at: T(1923, 7), condition: 'marka'},
    {id: 'marka_1923_q3', channel: 'monetary', value: 60, starts_at: T(1923, 7), ends_at: T(1923, 10), condition: 'marka'},
    {id: 'marka_crisis', channel: 'monetary', value: 120, starts_at: T(1923, 10), ends_at: null, condition: 'marka'},
    {id: 'rural_1924', channel: 'agrarian', value: 1, starts_at: T(1924, 9), ends_at: T(1925, 3), condition: null},
    {id: 'credit_1925', channel: 'credit', value: 12, starts_at: T(1925, 6), ends_at: T(1926, 1), condition: null},
    {id: 'credit_1925:output', channel: 'output', value: -0.4, starts_at: T(1925, 6), ends_at: T(1926, 1), condition: null},
    {id: 'credit_1926_tail', channel: 'credit', value: 6, starts_at: T(1926, 1), ends_at: T(1926, 7), condition: null},
    {id: 'credit_1926_tail:output', channel: 'output', value: -0.2, starts_at: T(1926, 1), ends_at: T(1926, 7), condition: null},
    {id: 'recovery_1926_27', channel: 'output', value: 0.3, starts_at: T(1926, 7), ends_at: T(1927, 7), condition: null},
  ].map(entry => Object.freeze(Object.assign({source_status: 'P'}, entry))));

  // ---- The budget pool (Z — 1.01) ------------------------------------------------------------------

  // P (decision 1A): the pool in I 1922, as in the German original (budget 4).
  const POOL_START = 4;
  // P (decision 4A): what moves the pool besides the decisions — dated events of the Normal scenario and thresholds of
  // output, each once. `marka` events apply only while the marka is still the currency. Simplifications of the game.
  const POOL_EVENTS = Object.freeze([
    {id: 'inflation_1923_summer', at: T(1923, 7), value: -1, condition: 'marka',
      en: 'Inflation eats the revenue of the state', pl: 'Inflacja zjada dochody państwa'},
    {id: 'inflation_1923_crisis', at: T(1923, 10), value: -2, condition: 'marka',
      en: 'Hyperinflation: the taxes lose their value before they are paid', pl: 'Hiperinflacja: podatki tracą wartość, zanim wpłyną'},
    {id: 'credit_1925', at: T(1925, 6), value: -1, condition: null,
      en: 'The credit crisis and the customs war cut the revenue of the state', pl: 'Kryzys kredytowy i wojna celna obniżają wpływy państwa'},
    {id: 'recovery_1926', at: T(1926, 7), value: 1, condition: null,
      en: 'The recovery of the economy raises the revenue', pl: 'Ożywienie gospodarki podnosi wpływy'},
    // Z — 1.60 (decision D4A of 5 XII 2026): the good years of 1926–1929 and their growing revenue (PL-AUDIT-CHAPTER2-1.60): in chapter II
    // the pool gains 1 every half year until the end of 1929; a date that passes in chapter I is dropped.
  ].concat([[1927, 1], [1927, 7], [1928, 1], [1928, 7], [1929, 1], [1929, 7]].map(([y, m]) => ({id: 'good_years_' + y + '_' + m, at: T(y, m),
    value: 1, condition: 'chapter2', en: 'The good years raise the revenue of the state', pl: 'Dobre lata gospodarki podnoszą dochody państwa'})))
    .map(entry => Object.freeze(Object.assign({source_status: 'P'}, entry))));
  const POOL_THRESHOLDS = Object.freeze([
    {id: 'boom_105', above: 105, value: 1, en: 'Good business: output above 105 brings more taxes', pl: 'Dobra koniunktura przynosi więcej podatków'},
    {id: 'boom_110', above: 110, value: 1, en: 'Good business: output above 110 brings more taxes', pl: 'Bardzo dobra koniunktura przynosi jeszcze więcej podatków'},
    {id: 'slump_95', below: 95, value: -1, en: 'A slump: output below 95 brings less taxes', pl: 'Zastój przynosi mniej podatków'},
    {id: 'slump_90', below: 90, value: -1, en: 'A slump: output below 90 brings less taxes', pl: 'Głęboki zastój przynosi jeszcze mniej podatków'},
  ]);
  // The złoty restores the revenue once (P).
  const ZLOTY_POOL = Object.freeze({id: 'zloty', value: 2, en: 'The złoty restores the revenue of the state', pl: 'Złoty przywraca dochody państwa'});
  // P: a pool below zero is covered by printing money, at most 3 points of emission a month.
  const DEFICIT_PRINTING_MAX = 3;
  const POOL_LOG_SIZE = 24;

  // One change of the pool, with its reason in both languages for the reports.
  function changePool(S, delta, t, id, en, pl) {
    const E = S.economy;
    if (!delta) return 0;
    E.budget = Math.round((E.budget + delta) * 100) / 100;
    if (!Array.isArray(E.pool_log)) E.pool_log = [];
    E.pool_log.push({t: t, delta: delta, id: id || '', en: en || '', pl: pl || en || '', pool: E.budget});
    if (E.pool_log.length > POOL_LOG_SIZE) E.pool_log.splice(0, E.pool_log.length - POOL_LOG_SIZE);
    S.history.reasons.push({t: t, kind: 'budget_change', id: id || '', delta: delta, pool: E.budget});
    return delta;
  }

  // A one-off change later (the repayment of a loan): applied by the settlement of its month.
  function schedulePool(S, entry) {
    const E = S.economy;
    if (!Array.isArray(E.pool_schedule)) E.pool_schedule = [];
    if (E.pool_schedule.some(e => e.id === entry.id)) return false;
    E.pool_schedule.push(Object.assign({done: false}, entry));
    return true;
  }

  // The events of the pool in the settlement of month t, after the output of the month (4A); returns the applied entries.
  function settlePool(S, t) {
    const E = S.economy, applied = [];
    if (!Array.isArray(E.pool_events_done)) E.pool_events_done = [];
    const done = id => E.pool_events_done.indexOf(id) >= 0;
    const apply = (id, value, en, pl) => {
      E.pool_events_done.push(id);
      changePool(S, value, t, id, en, pl);
      applied.push({id: id, value: value, en: en, pl: pl});
    };
    // Z — 2.45: from the złoty the taxes come once a year instead of the one-off gains and losses.
    settleYearTaxes(S, t);
    for (const event of yearTaxes(E) ? [] : POOL_EVENTS) {
      if (done(event.id) || t < event.at) continue;
      // a date of the good years more than a month past (a save from before 1.60) is dropped rather than paid at once
      const holds = event.condition === 'chapter2' ? rules.chapterNumber(S) === 2 && t - event.at <= 1 :
        event.condition !== 'marka' || E.currency_regime === 'marka' || E.currency_regime === 'stabilizing';
      if (!holds) { E.pool_events_done.push(event.id); continue; }
      apply(event.id, event.value, event.en, event.pl);
    }
    for (const step of yearTaxes(E) ? [] : POOL_THRESHOLDS) {
      if (done(step.id)) continue;
      if ((step.above !== undefined && E.output >= step.above) || (step.below !== undefined && E.output <= step.below)) apply(step.id, step.value, step.en, step.pl);
    }
    for (const entry of E.pool_schedule || []) {
      if (entry.done || t < entry.at) continue;
      entry.done = true;
      changePool(S, entry.value, t, entry.id, entry.en, entry.pl);
      applied.push({id: entry.id, value: entry.value, en: entry.en, pl: entry.pl});
    }
    return applied;
  }

  function zlotyRevenue(S, t) {
    const E = S.economy;
    if (!Array.isArray(E.pool_events_done)) E.pool_events_done = [];
    if (E.pool_events_done.indexOf(ZLOTY_POOL.id) >= 0) return 0;
    E.pool_events_done.push(ZLOTY_POOL.id);
    return changePool(S, ZLOTY_POOL.value, t, ZLOTY_POOL.id, ZLOTY_POOL.en, ZLOTY_POOL.pl);
  }

  // ---- The taxes of the year (Z — 2.45, approved on 1 I 2027; PL-CARDS-2.45) ---------------------------------------------------------
  // From the złoty the taxes come once a year, at the settlement of December: the level of the taxes (1–3) and the output (0 below 75, 1 from
  // 75, 2 from 100), so 1–5 units. Then a level above the average falls by one; only a tax on the rich keeps it higher for good. A cabinet
  // without PPS leaves at most 3 units in the treasury. The one-off gains of the good years, the recovery and the thresholds of output belong
  // to the marka only. Under the marka inflation eats the taxes, so they bring nothing of their own. Game values (P).
  const YEAR_TAXES = Object.freeze({month: 12, average: 1, output: Object.freeze([75, 100]), keep: 3});
  const LASTING_TAXES = Object.freeze({progressive: 1, progressive_top: 0.5, progressive_raise: 0.5}); // a tax only on the highest incomes brings nothing each year
  const yearTaxes = E => E.currency_regime === 'zloty';
  function lastingTax(E) {
    return Math.min(1, (E.policies || []).filter(p => LASTING_TAXES[p.kind] && p.status !== 'cancelled').reduce((n, p) => n + LASTING_TAXES[p.kind], 0));
  }
  const taxFloor = E => YEAR_TAXES.average + lastingTax(E);
  // Z — 2.45: and one unit from the state monopoly of matches, when PPS forced it (S.economy.state_matches).
  const yearRevenue = E => (E.state_matches ? 1 : 0) + YEAR_TAXES.output.filter(x => E.output >= x).length + Math.max(1, Math.min(3, Math.floor(Math.max(E.tax_level, taxFloor(E)) + 1e-9)));
  const cabinetOurs = S => !!S.cabinet && S.cabinet.pps_mode === 'member' && !S.cabinet.sanacja;
  const cabinetWithUs = S => !!S.cabinet && (S.cabinet.status === 'active' || S.cabinet.status === 'caretaker') &&
    (S.cabinet.pps_mode === 'member' || S.cabinet.pps_mode === 'external_support');
  function note(E, t, entry) {
    if (E.notes_t !== t) { E.notes_t = t; E.notes = []; }
    E.notes.push(entry);
  }
  function settleYearTaxes(S, t) {
    const E = S.economy;
    if (!yearTaxes(E)) return 0;
    if (E.tax_level < taxFloor(E)) E.tax_level = taxFloor(E);
    if (rules.monthOf(t) !== YEAR_TAXES.month) return 0;
    const value = yearRevenue(E), year = rules.yearOf(t);
    changePool(S, value, t, 'taxes_' + year, 'The taxes for ' + year, 'Podatki za ' + year + ' rok');
    note(E, t, {kind: 'taxes', year: year, value: value});
    if (S.cabinet && !cabinetOurs(S) && E.budget > YEAR_TAXES.keep) {
      changePool(S, YEAR_TAXES.keep - E.budget, t, 'cabinet_spends_' + year, 'The cabinet spends the surplus on the army and the offices', 'Rząd wydaje nadwyżkę na wojsko i urzędy');
      note(E, t, {kind: 'spends', left: YEAR_TAXES.keep});
    }
    if (E.tax_level > taxFloor(E)) E.tax_level = Math.max(taxFloor(E), E.tax_level - 1);
    return value;
  }
  const unitWords = n => L(rules.num(n) + (n === 1 ? ' unit' : ' units'), rules.num(n) + ' ' + rules.plural(n, 'jednostkę', 'jednostki', 'jednostek'));
  // The sentences of the month page about the state and the economy (read by PolishParty.supportNotices).
  function economyNotices(S, t) {
    const E = S && S.economy;
    if (!E || E.notes_t !== t) return [];
    return (E.notes || []).map(n => {
      if (n.kind === 'taxes') return L('The taxes for ' + n.year + ' brought the state ' + unitWords(n.value) + '.', 'Podatki za ' + n.year + ' rok dały państwu ' + unitWords(n.value) + '.');
      if (n.kind === 'spends') return L('The cabinet spent the surplus on the army and the offices, and ' + unitWords(n.left) + ' are left in the budget.',
        'Rząd wydał nadwyżkę na wojsko i urzędy, a w budżecie zostały ' + unitWords(n.left) + '.');
      if (n.kind === 'investment_back') return L('The industrialists have resumed investment, because for a year PPS has neither governed nor supported the cabinet.',
        'Przemysłowcy wznowili inwestycje, bo od roku PPS ani nie rządzi, ani nie popiera rządu.');
      if (n.kind === 'deal_broken') return L('We have broken our settlement with the industrialists, so the factories halt again.',
        'Złamaliśmy ugodę z przemysłowcami, więc fabryki znów stają.');
      return '';
    }).filter(Boolean);
  }

  // The pool's changes of the last settlement and decisions, newest first, for the reports and the sidebar.
  function poolChanges(E, fromT) {
    return (E.pool_log || []).filter(entry => entry.t >= fromT).slice().reverse();
  }

  // ---- The new game (11.1, 2.4) --------------------------------------------------------------------

  const MAIN_CLASSES = Object.freeze(['workers', 'old_middle', 'new_middle', 'rural', 'bourgeois_landowners']);
  const LIVING_CLASSES = Object.freeze(MAIN_CLASSES.concat(['unemployed', 'national_minorities']));

  function createEconomyState() {
    const last = {};
    for (const id of LIVING_CLASSES) last[id] = 100;
    return {
      economy: {
        profile_id: ECONOMY_PROFILE_ID, currency_regime: 'marka', inflation_m: 4, real_wage: 100, output: 100, credit: 55,
        market_unemployment: 3, unemployment: 3, budget_base: 0, tax_level: 0, tax_incidence: 'broad', policies: [],
        // Z — 1.01 (decisions 1A–5A of 7 XI 2026, as in the German original): the budget is one pool of units, not a monthly
        // balance. Decisions pay from it once and at once; taxes, cuts, loans, packages and events fill or drain it.
        budget: POOL_START, budget_model: 'pool', pool_log: [], pool_schedule: [], pool_events_done: [], business_pressure: 10, business_state: 'quiet', warning_since: null, calm_months: 0, business_cases: [],
        shocks: SCENARIO_SHOCKS.map(copy), history: [], last_growth: 0,
        // A fiscal package waiting for its vote (decision 5 of stage 4), the ones already voted, and one
        // due revision of a refused necessary package (17.16.4).
        pending_package: null, packages: [], package_revision: null,
      },
      // S.society of 2.4: agrarian pressure (11.6), the last living-conditions reading of 5.6 (100 at the
      // opening in the synthetic profile) and the one-off rural improvements of executed tranches.
      society: {agrarian_pressure: 45, living_conditions_last: last, rural_improvements: 0},
    };
  }

  // ---- Shocks, policies and the budget (11.2, 11.9) ------------------------------------------------

  function shockApplies(E, entry, t) {
    if (t < entry.starts_at || (entry.ends_at !== null && entry.ends_at !== undefined && t >= entry.ends_at)) return false;
    if (entry.condition === 'marka') return E.currency_regime === 'marka' || E.currency_regime === 'stabilizing';
    return true;
  }

  // The sum of the active entries of one channel; no entries give 0.
  function shockAt(E, channel, t) {
    return E.shocks.filter(entry => entry.channel === channel && shockApplies(E, entry, t)).reduce((n, entry) => n + entry.value, 0);
  }

  function addShock(E, entry) {
    if (E.shocks.some(existing => existing.id === entry.id)) return false;
    E.shocks.push(Object.assign({condition: null, source_status: 'P'}, entry));
    return true;
  }

  const inWindow = (window, t) => t >= window.from && (window.to === null || window.to === undefined || t < window.to);

  // A policy is active while one of its budget windows, or its authorisation window, covers t.
  function policyActive(policy, t) {
    if (policy.status === 'cancelled') return false;
    if (policy.budget_schedule && policy.budget_schedule.length) return policy.budget_schedule.some(window => inWindow(window, t));
    return inWindow({from: policy.starts_at, to: policy.ends_at}, t);
  }

  function activePolicies(E, kind, t) {
    return E.policies.filter(policy => policy.kind === kind && policyActive(policy, t));
  }

  function policyBudgetAt(E, t) {
    let sum = 0;
    for (const policy of E.policies) {
      if (policy.status === 'cancelled') continue;
      for (const window of policy.budget_schedule || []) if (inWindow(window, t)) sum += window.value;
    }
    return sum;
  }

  // Authorised emission points (11.9): the printing limit before the złoty, the transitional coinage after.
  function emissionAuthorizedAt(E, t) {
    const kind = E.currency_regime === 'zloty' ? 'coinage' : 'emission';
    return activePolicies(E, kind, t).reduce((n, policy) => n + (policy.emission_points || 0), 0);
  }

  // Z — 1.01: under the pool a project pays its price once, when it is authorised (PolishProjects); no monthly charge
  // of building or upkeep remains. Kept for the readers of the old interface.
  function projectCharge() {
    return 0;
  }

  // budgetAt(t, S) of 11.2. Z — 1.01: the pool itself; `extra` adds the one-off price (`charge`) or revenue (`policy`) of an
  // offer for a forecast. The emission of the month is the authorised emission plus the printing that covers a pool below
  // zero (P, at most 3 points); it raises inflation and does not fill the pool.
  function budgetAt(S, t, extra) {
    const E = S.economy, x = extra || {};
    const pool = E.budget + (x.policy || 0) - (x.charge || 0);
    const printing = Math.min(DEFICIT_PRINTING_MAX, Math.max(0, -pool));
    const emissionUsed = emissionAuthorizedAt(E, t) + (x.emission || 0) + printing;
    return {t: t, budget: pool, structural_room: pool, emission_used: emissionUsed, printing: printing, cycle: 0,
      inflation_burden: 0, policy_budget: 0, project_charges: 0, tax_level: clip(E.tax_level + (x.tax || 0), -3, 3), base: E.budget};
  }

  // One shared degree of fiscal execution (11.3): full at −2 B or more, limited to −5 B, stopped below.
  function fiscalDelivery(budget) {
    return budget >= -2 ? 1 : budget >= -5 ? 0.5 : 0;
  }

  // ---- The one business reaction (11.7) -----------------------------------------------------------

  // One-off changes, once per case; opening the menu again or confirming an existing policy adds nothing.
  function changeBusinessPressure(S, delta, caseId, t, reason) {
    const E = S.economy;
    if (caseId && E.business_cases.indexOf(caseId) >= 0) return false;
    if (caseId) E.business_cases.push(caseId);
    E.business_pressure = clip(E.business_pressure + delta, 0, 100);
    if (delta > 0) E.business_rise_at = t;
    S.history.reasons.push({t: t, kind: 'business_pressure', delta: delta, case_id: caseId || null, reason: reason || '',
      pressure: E.business_pressure});
    return true;
  }

  // At ≥40 a warning with its date; at ≥60 after at least one full month of warning, active. Active
  // lasts until the pressure is below 40 in two consecutive settlements; a warning below 40 closes at once.
  // Z — 2.45: `start` false keeps a warning from becoming a strike of capital (settleCapital).
  function updateBusinessState(E, t, start) {
    const p = E.business_pressure;
    if (E.business_state === 'quiet') {
      if (p >= 40) { E.business_state = 'warning'; E.warning_since = t; }
    } else if (E.business_state === 'warning') {
      if (p < 40) { E.business_state = 'quiet'; E.warning_since = null; }
      else if (start !== false && p >= 60 && t - E.warning_since >= 1) { E.business_state = 'active'; E.calm_months = 0; }
    } else if (E.business_state === 'active') {
      if (p < 40) {
        E.calm_months += 1;
        if (E.calm_months >= 2) { E.business_state = 'quiet'; E.warning_since = null; E.calm_months = 0; }
      } else {
        E.calm_months = 0;
      }
    }
    return E.business_state;
  }

  // ---- The strike of capital (Z — 2.45, approved on 1 I 2027; PL-CARDS-2.45) ------------------------------------------------------------
  // The industrialists hold back investment only while PPS governs or supports the cabinet, and not in the year after our settlement with them.
  // It ends with a settlement (PolishProjects.capitalChoose), when their displeasure falls, or a year after PPS left power. Game values (P).
  const CAPITAL = Object.freeze({away: 12, deal: 12, rest: 12, after: 30, back: 60, works: 2, works_months: 12});
  const sovietCabinet = S => !!S.cabinet && !!(S.cabinet.soviet || S.cabinet.trl);
  const dealRuns = (E, t) => !!E.capital_deal && !E.capital_deal.broken_at && t < E.capital_deal.until;
  function investmentReturns(E) {
    Object.assign(E, {business_state: 'quiet', warning_since: null, calm_months: 0, capital: null, business_pressure: Math.min(E.business_pressure, CAPITAL.after)});
  }
  function settleCapital(S, t) {
    const E = S.economy, before = E.business_state, withUs = cabinetWithUs(S) && !sovietCabinet(S);
    E.away_months = withUs ? 0 : (E.away_months || 0) + 1;
    updateBusinessState(E, t, withUs && !dealRuns(E, t));
    if (E.business_state !== 'active') { E.capital = null; return; }
    if (before !== 'active' || !E.capital) E.capital = {since: t, asked_at: null};
    if (sovietCabinet(S)) investmentReturns(E);
    else if (E.away_months >= CAPITAL.away) {
      investmentReturns(E);
      note(E, t, {kind: 'investment_back'});
    }
    capitalAsks(S, t + 1);
  }
  // The event „Fabryki stają” comes when the strike starts and every year while it lasts (its answers: PolishProjects.capitalChoose).
  const CAPITAL_SCENE = 'polish_event_factories_halt';
  const capitalDueAt = (S, t) => !!S.economy.capital && S.economy.business_state === 'active' && cabinetWithUs(S) && !sovietCabinet(S) &&
    (S.economy.capital.asked_at === null || t - S.economy.capital.asked_at >= CAPITAL.rest);
  function capitalAsks(S, t) {
    if (!capitalDueAt(S, t) || !S.politics) return;
    S.politics.due = S.politics.due || {};
    S.politics.due[CAPITAL_SCENE] = 'capital-t' + S.economy.capital.since + ':' + (S.economy.capital.asked_at === null ? 'start' : S.economy.capital.asked_at);
  }
  // A settlement broken by PPS: the strike comes back at once while PPS governs or supports the cabinet.
  function breakDeal(S, t) {
    const E = S.economy;
    E.capital_deal.broken_at = t;
    if (!cabinetWithUs(S) || sovietCabinet(S)) return;
    Object.assign(E, {business_state: 'active', warning_since: t, calm_months: 0, business_pressure: Math.max(E.business_pressure, CAPITAL.back), capital: {since: t, asked_at: null}});
    note(E, t, {kind: 'deal_broken'});
    capitalAsks(S, t + 1);
  }
  const plantUnits = (E, t) => (E.state_plants_until > t ? CAPITAL.works : 0);

  // ---- The countryside (Z — 2.45) ----------------------------------------------------------------------------------------------------------
  // After half a year of growth with an unemployment of at most 20% the tension falls by 1 a month, down to 30. Game values (P).
  const GOOD_COUNTRY = Object.freeze({months: 6, unemployment: 20, floor: 30, ease: 1});
  function countryEase(S) {
    const E = S.economy;
    E.good_months = (E.last_growth || 0) > 0 && (E.unemployment || 0) <= GOOD_COUNTRY.unemployment ? (E.good_months || 0) + 1 : 0;
    return E.good_months >= GOOD_COUNTRY.months && S.society.agrarian_pressure > GOOD_COUNTRY.floor ? GOOD_COUNTRY.ease : 0;
  }
  // Z — 2.45 (3A of 1 I 2027): above 105 (1922 = 100) the output grows four times slower; the jobs follow the growth itself.
  const HIGH_OUTPUT = Object.freeze({from: 105, factor: 0.25});

  // ---- One month of the economy (11.4–11.6), from the snapshot at the start of the period ----------

  // `inputs` are the effects of projects and policies of this month, each already scaled once by its
  // execution: works units and their output, credit support, the orders contribution, newly executed land
  // units, other one-off agrarian changes, a price shock and negotiated wage agreements (none before
  // stage 6). `budget` is the executed reading of 11.2 for month t.
  // Z — 0.94 (the user's decision c of 24 X 2026; P): the pressure of business eases by 1 in a settlement in which nothing raised it,
  // down to its opening value of 10; a raise in the same month stops the easing.
  const BUSINESS_BASELINE = 10, BUSINESS_EASING = 1;
  function easeBusinessPressure(E, t) {
    if (E.business_rise_at === t || E.business_pressure <= BUSINESS_BASELINE) return;
    E.business_pressure = Math.max(BUSINESS_BASELINE, E.business_pressure - BUSINESS_EASING);
  }

  // The wages recover from a credit of 40 (Z — 2.45; 45 until 2.44, so a strike of capital kept them down for years).
  const WAGE_CREDIT = 40;
  function settleEconomy(S, t, budget, inputs) {
    const E = S.economy, society = S.society, x = inputs || {};
    easeBusinessPressure(E, t);
    settleCapital(S, t);
    const capital = E.business_state === 'active' ? 1 : 0;
    const i0 = E.inflation_m, wage0 = E.real_wage, credit0 = E.credit, output0 = E.output;
    const monetary = shockAt(E, 'monetary', t);
    const priceShock = shockAt(E, 'price', t) + (x.price_shock || 0);
    const emission = budget.emission_used;
    const targetInflation = monetary + 3 * emission + priceShock;
    const inflation = clip(0.70 * i0 + 0.30 * targetInflation, -10, 1000);
    const indexedWage = wage0 * (1 + clip(i0, -10, 1000) / 100) / (1 + inflation / 100);
    const baseWage = Math.min(wage0, indexedWage);
    const recovery = inflation <= 5 && inflation <= i0 && credit0 >= WAGE_CREDIT ? Math.min(3, Math.max(0, 100 - baseWage)) : 0;
    const agreementPP = clip(i0 + (x.wage_agreement_pp || 0), -10, 1000) - clip(i0, -10, 1000);
    const wage = baseWage + recovery + wage0 * agreementPP / (100 + inflation);
    const creditSupport = Math.min(20, x.credit_support || 0);
    const creditShock = shockAt(E, 'credit', t);
    const creditTarget = clip(55 - 0.10 * Math.max(0, i0) - 10 * capital + creditSupport - creditShock, 0, 100);
    const credit = 0.70 * credit0 + 0.30 * creditTarget;
    const outputShock = shockAt(E, 'output', t) + (x.orders_output_pp || 0);
    const privateGrowth = clip(0.015 * (credit0 - 55) + 0.008 * clip(wage0 - 100, -50, 50) - 0.50 * capital -
      0.03 * (x.strike_disruption || 0) + outputShock, -8, 6);
    const growth = privateGrowth + (x.works_output_pp || 0), works = (x.works_units || 0) + plantUnits(E, t);
    const output = Math.max(1, output0 * (1 + growth * (growth > 0 && output0 > HIGH_OUTPUT.from ? HIGH_OUTPUT.factor : 1) / 100));
    const market = clip(E.market_unemployment - 0.35 * privateGrowth, 0, 100);
    const unemployment = clip(market - 0.25 * works, 0, 100);
    const agrarian = clip(society.agrarian_pressure + 0.03 * (50 - credit0) + shockAt(E, 'agrarian', t) -
      3 * (x.land_units || 0) + (x.agrarian_delta || 0) - countryEase(S), 0, 100);
    if (inflation === 1000 || inflation === -10) {
      S.history.reasons.push({t: t, kind: 'calibration_warning', field: 'inflation_m', value: inflation});
    }
    Object.assign(E, {inflation_m: inflation, real_wage: wage, credit: credit, output: output, market_unemployment: market,
      unemployment: unemployment, last_growth: growth, output_change: 100 * (output / output0 - 1)});
    society.agrarian_pressure = agrarian;
    // Z — 1.01 (decision 4A): the dated events and the output thresholds move the pool once each, after the output of the month.
    const poolEvents = settlePool(S, t);
    const reading = {t: t, currency_regime: E.currency_regime, inflation_m: inflation, real_wage: wage, output: output,
      growth: E.last_growth, private_growth: privateGrowth, credit: credit, credit_target: creditTarget,
      market_unemployment: market, unemployment: unemployment, agrarian_pressure: agrarian,
      budget: E.budget, structural_room: E.budget, emission_used: budget.emission_used, printing: budget.printing || 0, cycle: 0,
      inflation_burden: 0, policy_budget: 0, project_charges: 0, pool_events: poolEvents,
      tax_level: E.tax_level, delivery: fiscalDelivery(budget.budget), business_pressure: E.business_pressure,
      business_state: E.business_state, credit_support: creditSupport, works_units: works,
      works_output_pp: x.works_output_pp || 0, orders_output_pp: x.orders_output_pp || 0, land_units: x.land_units || 0,
      strike_disruption: x.strike_disruption || 0, wage_agreement_pp: x.wage_agreement_pp || 0,
      shocks: {monetary: monetary, price: priceShock, credit: creditShock, output: outputShock - (x.orders_output_pp || 0),
        agrarian: shockAt(E, 'agrarian', t)}};
    E.history.push(reading);
    return reading;
  }

  // ---- Crises read from the settled history (11.9, 8.6, 17.13) ------------------------------------

  const lastReadings = (E, n) => E.history.slice(-n);

  // The currency component of majorCrisis: inflation of at least 20% a month in the last two settlements.
  // Z — 1.08 (decision 2B of the user's notes): the state of the economy in one word for the Overview — a crisis while the
  // currency, the budget or credit is in crisis or output falls by a percent a month or more; otherwise by the monthly change of
  // output (P: ±0.2% stagnation, 1% fast growth).
  function economyWord(E, t) {
    const g = E.last_growth || 0;
    if (currencyCrisis(E) || fiscalCrisis(E) || creditCrisis(E, t) || g <= -1) return L('crisis', 'kryzys');
    if (g < -0.2) return L('decline', 'spadek');
    if (g <= 0.2) return L('stagnation', 'zastój');
    if (g < 1) return L('growth', 'wzrost');
    return L('fast growth', 'szybki wzrost');
  }

  // Z — 1.32: bad times for a government — a currency or credit crisis or a decline of output. A budget crisis is left out: it comes
  // mostly from the government's own spending, which already pays for it with inflation and halted programmes.
  const badEconomy = (E, t) => currencyCrisis(E) || creditCrisis(E, t) || (E.last_growth || 0) < -0.2;

  // Z — 1.43 (decisions G1A, G2A of 28 XI 2026, the rate of 4% approved the same day): the times weigh on the government. In a month
  // of crisis (the word of the Overview: the currency, the budget or credit in crisis, or output falling by a percent or more) each
  // party responsible for the cabinet loses a twelfth of 4% of its voters (supporters from outside half of that); in a decline half of
  // that, in full at an unemployment of 8% or more; in growth it gains half of the rate (2% a year); stagnation changes nothing. With
  // the flow of the living conditions (5.6), a year of hyperinflation costs the parties of the cabinet together about 2–3 points.
  const GOVERNMENT_CLIMATE = Object.freeze({rate: 0.04, decline: 0.5, decline_unemployment: 8, growth: -0.5});
  function governmentClimate(E, t) {
    const g = E.last_growth || 0;
    if (currencyCrisis(E) || fiscalCrisis(E) || creditCrisis(E, t) || g <= -1) return {kind: 'crisis', factor: 1};
    if (g < -0.2) return {kind: 'decline', factor: (E.unemployment || 0) >= GOVERNMENT_CLIMATE.decline_unemployment ? 1 : GOVERNMENT_CLIMATE.decline};
    if (g > 0.2) return {kind: 'growth', factor: GOVERNMENT_CLIMATE.growth};
    return {kind: 'stagnation', factor: 0};
  }

  function currencyCrisis(E) {
    const r = lastReadings(E, 2);
    return r.length === 2 && r.every(x => x.inflation_m >= 20);
  }

  // Z — 1.01: two settlements with the pool below zero.
  function fiscalCrisis(E) {
    const r = lastReadings(E, 2);
    return r.length === 2 && r.every(x => x.budget < 0);
  }

  // The scenario credit crisis: credit below 35 in two settlements, or the dated impulse of 1925.
  function creditCrisis(E, t) {
    const r = lastReadings(E, 2);
    const low = r.length === 2 && r.every(x => x.credit < 35);
    const dated = E.shocks.some(entry => entry.id === 'credit_1925' && shockApplies(E, entry, t));
    return low || dated;
  }

  // ---- Living conditions and responsibility for the government (5.6, M09) --------------------------

  const GENERAL_SHARE = Object.freeze({workers: 1, new_middle: 0.5, old_middle: 0.25, rural: 0.2, bourgeois_landowners: 0});

  // One index per class row, from the snapshot after the economy of period t. The "unemployed" row reads
  // the workers' index and the "national minorities" row the average of the five class indices weighted
  // by the class weights (P, decision 2 of stage 4, until the cells of stage 5).
  function classConditions(Q) {
    const S = Q.S, E = S.economy, society = S.society;
    const general = (E.real_wage - 100) - 2 * (E.unemployment - 3);
    const ruralIndex = clip(100 + (45 - society.agrarian_pressure) * 0.4 + (society.rural_improvements || 0), 40, 140);
    const conditions = {
      workers: 100 + GENERAL_SHARE.workers * general,
      new_middle: 100 + GENERAL_SHARE.new_middle * general,
      old_middle: 100 + GENERAL_SHARE.old_middle * general,
      rural: ruralIndex + GENERAL_SHARE.rural * general,
      bourgeois_landowners: 100,
    };
    conditions.unemployed = conditions.workers;
    let weights = 0, sum = 0;
    for (const id of MAIN_CLASSES) {
      const weight = Math.max(0, Number(Q[id]) || 0);
      weights += weight;
      sum += weight * conditions[id];
    }
    conditions.national_minorities = weights > 0 ? sum / weights : 100;
    return conditions;
  }

  const electoralParty = id => (MINORITY_SEGMENTS.indexOf(id) >= 0 ? 'minorities_bloc' : id);

  // Responsibility from the cabinet record of the same snapshot, also for a caretaker cabinet: the
  // premier's party and member parties 1; parties with signed support or an explicit toleration 0.5
  // (PPS as external supporter, guarantors of an expert cabinet, the minority representations);
  // the opposition 0. A non-party premier and experts have no voters.
  function responsibilityWeights(S, parties) {
    const weights = {};
    for (const party of parties) weights[party] = 0;
    const cabinet = S.cabinet;
    if (!cabinet || (cabinet.status !== 'active' && cabinet.status !== 'caretaker')) return weights;
    const set = (id, value) => {
      const party = electoralParty(id);
      if (Object.prototype.hasOwnProperty.call(weights, party)) weights[party] = Math.max(weights[party], value);
    };
    if (cabinet.party) set(cabinet.party, 1);
    for (const id of cabinet.partner_ids || []) set(id, 1);
    for (const id of cabinet.supporter_ids || []) set(id, 0.5);
    return weights;
  }

  // One monthly flow in one class row of shares (sum 100); returns the applied flow in pp (negative:
  // the responsible parties lose). The loss is bounded by the responsibility-weighted pool.
  function applyFlow(shares, parties, change, weights) {
    const flow = change < 0 ? -Math.min(0.50, 0.10 * -change) : change > 0 ? Math.min(0.25, 0.05 * change) : 0;
    const responsible = parties.map((p, i) => i).filter(i => weights[parties[i]] > 0);
    const free = parties.map((p, i) => i).filter(i => !(weights[parties[i]] > 0));
    const weighted = responsible.reduce((n, i) => n + weights[parties[i]] * shares[i], 0);
    const freeTotal = free.reduce((n, i) => n + shares[i], 0);
    if (flow === 0 || !responsible.length || !free.length || weighted <= 0 || freeTotal <= 0) return 0;
    const amount = Math.min(Math.abs(flow), flow < 0 ? weighted : freeTotal);
    const sign = flow < 0 ? -1 : 1;
    const before = shares.slice();
    for (const i of responsible) shares[i] = before[i] + sign * amount * weights[parties[i]] * before[i] / weighted;
    for (const i of free) shares[i] = before[i] - sign * amount * before[i] / freeTotal;
    for (let i = 0; i < shares.length; i++) if (Math.abs(shares[i]) < 1e-12) shares[i] = 0;
    return sign * amount;
  }

  function classShares(Q, classId) {
    const raw = Q.parties.map(party => Math.max(0, Number(Q[classId + '_' + party]) || 0));
    const total = raw.reduce((n, v) => n + v, 0);
    return total > 0 ? raw.map(v => 100 * v / total) : null;
  }

  function writeClassShares(Q, classId, shares) {
    Q.parties.forEach((party, index) => { Q[classId + '_' + party] = shares[index]; });
  }

  // Inherited cards write German party rows; post_event transfers their deltas once. After a Polish
  // change the German aliases and their bases take the new values, so no false delta appears.
  function syncLegacyRows(Q) {
    for (const legacy of Object.keys(Q.legacy_party_map || {})) {
      const party = Q.legacy_party_map[legacy];
      for (const classId of Q.classes) {
        Q[classId + '_' + legacy] = Q[classId + '_' + party];
        Q[classId + '_' + legacy + '_compat_base'] = Q[classId + '_' + party];
      }
    }
    if (Q.national_minorities_pps !== undefined) {
      Q.catholics_spd = Q.national_minorities_pps;
      Q.catholics_spd_compat_base = Q.catholics_spd;
    }
  }

  // 4.2 step 6, first part: the flow of 5.6, once per settled month: in every cell of a class (stage 5),
  // or in every class row of a state without cells.
  function settleLivingConditions(Q, t) {
    const S = Q.S, society = S.society;
    const conditions = classConditions(Q);
    const weights = responsibilityWeights(S, Q.parties);
    if (electorate.hasCells(S)) {
      const out = electorate.settleLivingConditions(S, t, conditions, weights, applyFlow);
      electorate.writeClassMirrors(Q);
      const reading = S.economy.history.filter(r => r.t === t).slice(-1)[0];
      if (reading) reading.living = {conditions: copy(conditions), flows: copy(out.flows), moved: copy(out.moved), weights: copy(weights)};
      return {conditions: conditions, flows: out.flows, weights: weights};
    }
    const flows = {};
    for (const classId of Q.classes) {
      if (!Object.prototype.hasOwnProperty.call(conditions, classId)) continue;
      const last = society.living_conditions_last[classId];
      const change = conditions[classId] - (last === undefined ? conditions[classId] : last);
      const shares = classShares(Q, classId);
      let applied = 0;
      if (shares) {
        applied = applyFlow(shares, Q.parties, change, weights);
        if (applied !== 0) writeClassShares(Q, classId, shares);
      }
      society.living_conditions_last[classId] = conditions[classId];
      flows[classId] = applied;
    }
    syncLegacyRows(Q);
    const reading = S.economy.history.filter(r => r.t === t).slice(-1)[0];
    if (reading) reading.living = {conditions: copy(conditions), flows: copy(flows), weights: copy(weights)};
    return {conditions: conditions, flows: flows, weights: weights};
  }

  // Z — 1.43: once per settled month, after the flow of 5.6. The record says which parties the times weighed on and whether that began
  // this month (a new direction or a new cabinet), for the line of the month page.
  function settleGovernmentClimate(Q, t) {
    const S = Q.S, E = S.economy, prev = E.climate || null;
    const climate = governmentClimate(E, t), weights = responsibilityWeights(S, Q.parties);
    const fraction = GOVERNMENT_CLIMATE.rate / 12 * climate.factor;
    const moved = electorate.hasCells(S) && fraction ? electorate.shiftResponsible(S, weights, fraction) : {};
    if (Object.keys(moved).length) electorate.writeClassMirrors(Q);
    const responsible = {};
    for (const p of Object.keys(weights).sort()) if (weights[p] > 0) responsible[p] = weights[p];
    const sign = Object.keys(moved).length ? (climate.factor > 0 ? -1 : 1) : 0;
    const key = Object.keys(responsible).map(p => p + ':' + responsible[p]).join(',') + '|' + (S.cabinet ? S.cabinet.id : '');
    const began = sign !== 0 && (!prev || prev.sign !== sign || prev.key !== key);
    E.climate = {t: t, kind: climate.kind, factor: climate.factor, sign: sign, key: key, began: began, weights: responsible, moved: moved};
    const reading = E.history.filter(r => r.t === t).slice(-1)[0];
    if (reading) reading.climate = copy(E.climate);
    return E.climate;
  }

  // 4.2 step 6, second part (17.4): the ongoing outflow of disappointed voters from PPS for its own
  // overdue obligations, min(PPS share, 0.5 × responsibility × min(1, weight/2)) pp a month, after 5.6.
  // Until the cell profiles of stage 5 every other party with a share in the row counts as an
  // accepted competitor (P); without one there is no transfer.
  function settleDisappointment(Q, t, overdueWeight, responsibility) {
    const S = Q.S;
    const perClass = 0.5 * (responsibility || 0) * Math.min(1, (overdueWeight || 0) / 2);
    if (electorate.hasCells(S)) {
      const out = electorate.settleDisappointment(S, t, perClass);
      electorate.writeClassMirrors(Q);
      const reading = S.economy.history.filter(r => r.t === t).slice(-1)[0];
      if (reading && perClass > 0) reading.disappointment = {weight: overdueWeight, responsibility: responsibility, outflows: copy(out)};
      return out;
    }
    const outflows = {};
    if (perClass <= 0) return outflows;
    const pps = Q.parties.indexOf('pps');
    for (const classId of Q.classes) {
      const shares = classShares(Q, classId);
      if (!shares) continue;
      const others = Q.parties.map((p, i) => i).filter(i => i !== pps && shares[i] > 0);
      const otherTotal = others.reduce((n, i) => n + shares[i], 0);
      const amount = Math.min(shares[pps], perClass);
      if (amount <= 0 || otherTotal <= 0) { outflows[classId] = 0; continue; }
      const before = shares.slice();
      shares[pps] = before[pps] - amount;
      for (const i of others) shares[i] = before[i] + amount * before[i] / otherTotal;
      writeClassShares(Q, classId, shares);
      outflows[classId] = amount;
    }
    syncLegacyRows(Q);
    const reading = S.economy.history.filter(r => r.t === t).slice(-1)[0];
    if (reading) reading.disappointment = {weight: overdueWeight, responsibility: responsibility, outflows: copy(outflows)};
    return outflows;
  }

  // ---- Mirrors and displays ---------------------------------------------------------------------------

  const round = (value, digits) => Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  const signed = (value, digits) => {
    const text = Math.abs(value).toFixed(digits);
    return (value > 0 && +text !== 0 ? '+' : value < 0 && +text !== 0 ? '−' : '') + rules.num(+text, digits);
  };

  // Fields that inherited scenes and displays read, written only from S.economy (leak 1 of 20.2):
  // `budget` is the reading of 11.2, `inflation` the monthly inflation, `economic_growth` the last change
  // of output; the weight of the unemployed row is fixed (decision 2 of stage 4).
  function writeEconomyMirrors(Q) {
    const S = Q.S;
    if (!S || !S.economy) return;
    const E = S.economy;
    Q.budget = round(E.budget, 2);
    Q.inflation = round(E.inflation_m, 2);
    Q.economic_growth = round(E.last_growth, 2);
    Q.unemployed = UNEMPLOYED_GROUP_WEIGHT;
    Q.pl_unemployment = round(E.unemployment, 2);
  }

  const REGIME_NAMES = Object.freeze({marka: 'Polish mark', stabilizing: 'Polish mark, currency reform in progress', zloty: 'złoty'});
  const REGIME_NAMES_PL = Object.freeze({marka: 'marka polska', stabilizing: 'marka polska, trwa reforma walutowa', zloty: 'złoty'});
  // Z — 1.21 (decision 1A of 22 XI 2026): the big industrialists in words — calm, displeased, holding back investment (the active resistance
  // that harms credit and output).
  const BUSINESS_NAMES = Object.freeze({quiet: 'calm', warning: 'displeased', active: 'holding back investment'});
  const BUSINESS_NAMES_PL = Object.freeze({quiet: 'spokojni', warning: 'niezadowoleni', active: 'wstrzymują inwestycje'});

  // Z — 1.01: the pool in words — its units, and below zero the printing and the programmes it limits.
  function poolText(pool) {
    const value = (pool < -0.05 ? '−' : '') + rules.num(round(Math.abs(pool), 1)) + L(' B', '');
    if (pool >= 0) return value;
    const delivery = fiscalDelivery(pool);
    return value + L(': a deficit, the state prints money', ': deficyt, państwo dodrukowuje pieniądze') +
      (delivery === 1 ? '' : delivery === 0.5 ? L(' and programmes run at half strength', ' i programy działają w połowie') :
        L(' and programmes are stopped', ' i programy są wstrzymane'));
  }

  function economyDisplay(Q) {
    const S = Q.S, E = S.economy;
    const forecast = budgetAt(S, Q.time);
    // The last changes of the pool, newest first (Z — 1.01).
    const parts = poolChanges(E, Q.time - 3).slice(0, 4).map(entry => L(entry.en, entry.pl) + ' ' + signed(entry.delta, 0));
    return {
      budget: poolText(E.budget),
      budget_parts: parts.length ? parts.join('; ') : L('no change in the last months', 'bez zmian w ostatnich miesiącach'),
      inflation: rules.num(round(E.inflation_m, 1), 1) + L('% a month', '% miesięcznie'),
      real_wage: rules.num(round(E.real_wage, 1), 1),
      output: rules.num(round(E.output, 1), 1) + L(' (last month ', ' (w poprzednim miesiącu ') + signed(round(E.output_change === undefined ? E.last_growth : E.output_change, 2), 2) + '%)',
      credit: rules.num(round(E.credit, 1), 1),
      unemployment: rules.num(round(E.unemployment, 2), 2) + '%' + (E.market_unemployment - E.unemployment > 1e-9 ?
        ' (' + rules.num(round(E.market_unemployment, 2), 2) + L('% without public works)', '% bez robót publicznych)') : ''),
      agrarian: rules.num(round(S.society.agrarian_pressure, 1), 1),
      business: L(BUSINESS_NAMES[E.business_state], BUSINESS_NAMES_PL[E.business_state]),
      currency: L(REGIME_NAMES[E.currency_regime], REGIME_NAMES_PL[E.currency_regime]) || E.currency_regime,
      forecast: forecast,
    };
  }

  return Object.freeze({
    ECONOMY_PROFILE_ID: ECONOMY_PROFILE_ID,
    UNEMPLOYED_GROUP_WEIGHT: UNEMPLOYED_GROUP_WEIGHT,
    SCENARIO_SHOCKS: SCENARIO_SHOCKS,
    MAIN_CLASSES: MAIN_CLASSES,
    LIVING_CLASSES: LIVING_CLASSES,
    POOL_START: POOL_START,
    POOL_EVENTS: POOL_EVENTS,
    POOL_THRESHOLDS: POOL_THRESHOLDS,
    changePool: changePool,
    schedulePool: schedulePool,
    settlePool: settlePool,
    zlotyRevenue: zlotyRevenue,
    poolChanges: poolChanges,
    poolText: poolText,
    createEconomyState: createEconomyState,
    shockAt: shockAt,
    addShock: addShock,
    policyActive: policyActive,
    activePolicies: activePolicies,
    policyBudgetAt: policyBudgetAt,
    emissionAuthorizedAt: emissionAuthorizedAt,
    projectCharge: projectCharge,
    budgetAt: budgetAt,
    fiscalDelivery: fiscalDelivery,
    changeBusinessPressure: changeBusinessPressure,
    updateBusinessState: updateBusinessState,
    YEAR_TAXES: YEAR_TAXES, yearTaxes: yearTaxes, yearRevenue: yearRevenue, taxFloor: taxFloor, economyNotices: economyNotices, note: note,
    CAPITAL: CAPITAL, cabinetWithUs: cabinetWithUs, sovietCabinet: sovietCabinet, dealRuns: dealRuns, investmentReturns: investmentReturns, capitalDueAt: capitalDueAt, breakDeal: breakDeal, CAPITAL_SCENE: CAPITAL_SCENE,
    GOOD_COUNTRY: GOOD_COUNTRY, HIGH_OUTPUT: HIGH_OUTPUT,
    settleEconomy: settleEconomy,
    currencyCrisis: currencyCrisis,
    economyWord: economyWord,
    badEconomy: badEconomy,
    GOVERNMENT_CLIMATE: GOVERNMENT_CLIMATE,
    governmentClimate: governmentClimate,
    settleGovernmentClimate: settleGovernmentClimate,
    fiscalCrisis: fiscalCrisis,
    creditCrisis: creditCrisis,
    classConditions: classConditions,
    responsibilityWeights: responsibilityWeights,
    applyFlow: applyFlow,
    classShares: classShares,
    syncLegacyRows: syncLegacyRows,
    settleLivingConditions: settleLivingConditions,
    settleDisappointment: settleDisappointment,
    writeEconomyMirrors: writeEconomyMirrors,
    economyDisplay: economyDisplay,
  });
}));
