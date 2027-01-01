// The top bar of the page (the user's decisions of 7 XI 2026: variant A with the hemicycle of the Sejm, a short line
// that stays at the top after scrolling). It replaces the side panel. Its Overview shows the cabinet and the position of
// PPS, the Sejm, the party line, three economic figures, the state of the country and the next election; the tabs Party,
// State and Polls open the details under it. overviewView writes the short texts of the Overview into Q.pl_top_*;
// the page (out/html/game.js) draws the columns, the stamp, the hemicycle and the bars from them.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_party.js'));
  } else {
    root.PolishTopbar = factory(root.PolishRules, root.PolishParty);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, party) {
  'use strict';

  if (!rules || !party) {
    throw new Error('PolishTopbar needs polish_rules.js and polish_party.js first');
  }

  const L = rules.L;
  const one = value => rules.num(Math.round(value * 10) / 10, 1);
  const signed = value => (value > 0.05 ? '+' : value < -0.05 ? '−' : '') + one(Math.abs(value));
  const lowerFirst = text => (text ? text.charAt(0).toLowerCase() + text.slice(1) : '');

  // The present line of one card of the party's vision, as the card names it.
  function stance(Q, cardId) {
    party.stanceView(Q, cardId);
    return Q.pl_stance_current;
  }

  // The stamp of the position of PPS and one line under it.
  function ppsPosition(S, Q) {
    const cabinet = S && S.cabinet;
    if (!cabinet) return {stamp: L('outside the cabinet', 'poza rządem'), detail: ''};
    const ministries = Object.keys(cabinet.portfolios || {}).filter(key => cabinet.portfolios[key] === 'pps').length;
    const stamp = cabinet.pps_mode === 'member' ? L('in the cabinet', 'w rządzie') :
      cabinet.pps_mode === 'external_support' ? L('tolerates the cabinet', 'toleruje rząd') : L('in opposition', 'w opozycji');
    let detail = cabinet.pps_mode === 'member' ? L('PPS ministries: ', 'ministerstwa PPS: ') + ministries :
      cabinet.pps_mode === 'external_support' ? L('from outside, without ministries', 'z zewnątrz, bez ministerstw') : '';
    if (cabinet.status && cabinet.status !== 'active') detail = String(Q.pps_government_position || detail);
    return {stamp: stamp, detail: detail};
  }

  // The change of a figure since the month before. The last reading of the monthly history is the present month, so the
  // reading before it is the month before; null while the history is shorter than two months.
  function change(history, key, now) {
    if (!Array.isArray(history) || history.length < 2) return null;
    const before = history[history.length - 2];
    return before && typeof before[key] === 'number' && typeof now === 'number' ? now - before[key] : null;
  }

  // A small arrow with the size of a change ("↑ 0,3"); empty while there is no change or no month to compare with.
  function trend(delta, digits) {
    if (typeof delta !== 'number' || !isFinite(delta)) return '';
    const size = Math.abs(delta);
    if (size < (digits === 0 ? 0.5 : 0.05)) return '';
    return (delta > 0 ? '↑ ' : '↓ ') + (digits === 0 ? String(Math.round(size)) : one(size));
  }

  // The eight positions of the party line for the Party tab. Z — 1.66 (decision 6A): the economic programme left the game.
  const LINE_CARDS = Object.freeze(['direction', 'main_opponent', 'pils_influence', 'form_of_power', 'electoral_base',
    'slavic_autonomy', 'jewish_cooperation', 'ussr_position']);
  function lineView(Q) {
    if (!Q.S || !Q.polish_party_rules) return Q;
    for (const cardId of LINE_CARDS) Q['pl_line_' + cardId] = stance(Q, cardId);
    return Q;
  }

  // Z — 2.24: the short line under the bar shows the surname of the premier. A government without a named premier keeps a name that
  // reads after „Rząd:”: „wojskowy”, „narodowców”, „Tymczasowy Rząd Ludowy”, “the Military Government”.
  const shortPremier = name => {
    const full = String(name || '').replace(/\s*\(.*\)\s*$/, '');
    if (/^Tymczasowy Rząd|Government$/.test(full)) return full;
    return full.split(' ').pop();
  };

  function overviewView(Q) {
    const S = Q.S;
    // The cabinet: "Antoni Ponikowski — gabinet złożony głównie z fachowców" becomes the name and its description.
    const pm = String(Q.prime_minister_display || Q.chancellor || '').split(' — ');
    Q.pl_top_pm = pm[0] || '';
    Q.pl_top_cabinet = pm.slice(1).join(' — ');
    // The head of state: "Józef Piłsudski — Naczelnik Państwa" becomes "Naczelnik Państwa: Józef Piłsudski".
    const head = String(Q.head_of_state_display || '').split(' — ');
    // Z — 2.24: without a President the line keeps its order („Brak prezydenta — władzę sprawuje Tymczasowy Rząd Ludowy”).
    Q.pl_top_head = head.length > 1 && !/^(Brak prezydenta|No President)$/.test(head[0]) ?
      head.slice(1).join(' — ') + ': ' + head[0] : head.join(' — ');
    const position = ppsPosition(S, Q);
    Q.pl_top_pps_stamp = position.stamp;
    Q.pl_top_pps_detail = position.detail;
    // Z — 2.06 (W1): during the civil war the bar shows the Tymczasowy Rząd Ludowy and the state of the front.
    const war = S && globalThis.PolishSecurity && globalThis.PolishSecurity.warDisplay ? globalThis.PolishSecurity.warDisplay(Q) : null;
    if (war) {
      Q.pl_top_pm = war.pm;
      Q.pl_top_cabinet = war.cabinet;
      Q.pl_top_pps_stamp = war.stamp;
      Q.pl_top_pps_detail = war.detail;
    }
    Q.pl_top_pm_short = shortPremier(Q.pl_top_pm);
    // Z — 1.08 (the user's note): the resources of the party, with the change since the settlement that opened the month.
    const orgs = S && S.party_orgs;
    if (orgs) {
      Q.pl_top_cash = one(orgs.cash);
      Q.pl_top_cash_trend = orgs.last_ledger && typeof orgs.last_ledger.cash === 'number' ? trend(orgs.cash - orgs.last_ledger.cash, 1) : '';
    }
    // The Sejm: the hemicycle is drawn by the page from Q.sejm_display_rows.
    const total = Q.sejm_total_seats || 0;
    Q.pl_top_sejm = L('Sejm · ' + total + ' MPs', 'Sejm · ' + total + ' ' + rules.plural(total, 'poseł', 'posłów', 'posłów'));
    Q.pl_top_pps_seats = 'PPS ' + (Q.pps_seats || 0);
    Q.pl_top_majority = L('majority ', 'większość ') + (Q.sejm_majority_required || 0);
    // The party line: the direction and the main opponent. Z — 1.61 (decision 3C of 5 XII 2026): the attitude to Piłsudski left the
    // Overview; the Party tab shows the relation with him among the relations with the parties.
    const lineReady = !!(S && Q.polish_party_rules);
    Q.pl_top_direction = lineReady ? stance(Q, 'direction') : '';
    Q.pl_top_opponent = lineReady ? L('main opponent: ', 'główny przeciwnik: ') + lowerFirst(stance(Q, 'main_opponent')) : '';
    // Three figures of the economy, with their change since the month before.
    const E = S && S.economy;
    if (E) {
      // Z — 1.01: the budget pool, without a plus sign; below zero it is a deficit.
      Q.pl_top_budget = (E.budget < -0.05 ? '−' : '') + rules.num(Math.round(Math.abs(E.budget) * 10) / 10) + L(' B', '');
      Q.pl_top_inflation = one(E.inflation_m) + L('% a month', '% mies.');
      Q.pl_top_unemployment = one(E.unemployment) + '%';
      Q.pl_top_budget_trend = trend(change(E.history, 'budget', E.budget), 1);
      // Z — 1.08 (decision 2B): the state of the economy in one word.
      const econ = typeof PolishEconomy !== 'undefined' ? PolishEconomy : (typeof require === 'function' ? require('./polish_economy.js') : null);
      Q.pl_top_economy = econ && econ.economyWord ? econ.economyWord(E, Q.time) : '';
      Q.pl_top_inflation_trend = trend(change(E.history, 'inflation_m', E.inflation_m), 1);
      Q.pl_top_unemployment_trend = trend(change(E.history, 'unemployment', E.unemployment), 1);
    }
    // The state of the country, on scales of 0 to 100, with the change since the month before.
    const P = S && S.politics;
    if (P) {
      Q.pl_top_democracy = String(Math.round(P.democracy));
      Q.pl_top_grievance = String(Math.round(P.national_grievance));
      Q.pl_top_violence = String(Math.round(P.violence));
      Q.pl_top_democracy_trend = trend(change(P.history, 'democracy', P.democracy), 0);
      Q.pl_top_grievance_trend = trend(change(P.history, 'national_grievance', P.national_grievance), 0);
      Q.pl_top_violence_trend = trend(change(P.history, 'violence', P.violence), 0);
    }
    // Z — 1.10 (decision 4A of 8 XI 2026): the mood of the army in one word, in red from "seething".
    const sec = typeof PolishSecurity !== 'undefined' ? PolishSecurity : (typeof require === 'function' ? require('./polish_security.js') : null);
    if (S && S.coup && sec && sec.armyMoodWord) {
      const word = sec.armyMoodWord(S);
      Q.pl_top_army = sec.armyMoodLevel(S) >= 2 ? '<span class="pl-army-alarm">' + word + '</span>' : word;
    } else {
      Q.pl_top_army = '';
    }
    // Z — 1.13 (decision 1A of 8 XI 2026): the mobilisation of the right in one word, in red on the streets. Z — 1.61 (decision 4A of
    // 5 XII 2026): shown as the threat of a right-wing revolt — low, growing or high.
    const pol = typeof PolishPolitics !== 'undefined' ? PolishPolitics : null;
    if (S && S.politics && pol && pol.rightWord) {
      const word = pol.rightWord(S);
      Q.pl_top_right = pol.rightLevel(S) >= 2 ? '<span class="pl-army-alarm">' + word + '</span>' : word;
    } else {
      Q.pl_top_right = '';
    }
    // The support of PPS in the polls, with its change since the month before (the monthly records of the polls).
    const records = Q.party_support_records || [];
    Q.pl_top_pps_poll_trend = records.length >= 2 ? trend(records[records.length - 1].pps - records[records.length - 2].pps, 1) : '';
    // The next election: its month, how many months remain and whether it is the first one.
    const t = Q.next_election_time;
    if (typeof t === 'number' && t > 0) {
      const months = t - (Q.time || 0);
      Q.pl_top_election = rules.monthYear(t);
      Q.pl_top_election_in = months > 0 ? L('in ' + months + (months === 1 ? ' month' : ' months'),
        'za ' + months + ' ' + rules.plural(months, 'miesiąc', 'miesiące', 'miesięcy')) : L('this month', 'w tym miesiącu');
    } else {
      Q.pl_top_election = String(Q.pl_next_election_display || '');
      Q.pl_top_election_in = '';
    }
    Q.pl_top_election_note = Q.sejm_first_election_completed ? '' : L('the first election to the Sejm', 'pierwsze wybory do Sejmu');
    // The month of the page, for the tab row ("Styczeń 1922").
    const month = typeof Q.time === 'number' && Q.time > 0 ? rules.monthYear(Q.time) : '';
    Q.pl_top_date = month ? month.charAt(0).toUpperCase() + month.slice(1) : '';
    return Q;
  }

  // ---- The goals of the chapter and the record of PPS (Z — 1.31, decisions of 24 XI 2026) --------------------------------
  // Four goals in words — power, reforms, the Republic and the character of the party — and the credibility of PPS; the record
  // lists the reforms PPS has carried into force. Read by the Party tab, the Library and the balance of the chapter.
  const moduleOf = (name, file) => (typeof self !== 'undefined' && self[name]) || (typeof globalThis !== 'undefined' && globalThis[name]) ||
    (typeof require === 'function' ? require(file) : null);
  const REFORM_WORDS = Object.freeze([[0, 'none yet', 'jeszcze żadnych'], [1, 'first steps', 'pierwsze kroki'], [3, 'a clear record', 'wyraźny dorobek'],
    [6, 'a large record', 'duży dorobek'], [10, 'a great record', 'wielki dorobek']]);
  const CREDIBILITY_WORDS = Object.freeze([[0, 'weak', 'słaba'], [30, 'damaged', 'nadszarpnięta'], [45, 'middling', 'przeciętna'],
    [60, 'good', 'dobra'], [75, 'high', 'wysoka']]);
  const band = (value, table) => table.filter(row => value >= row[0]).pop();
  const POWER_NOW = Object.freeze({premier: ['a premier of PPS', 'premier z PPS'], member: ['ministers of PPS in the cabinet', 'ministrowie PPS w rządzie'],
    toleration: ['we support the cabinet from outside', 'tolerujemy rząd'], opposition: ['in opposition', 'w opozycji'], none: ['no cabinet now', 'teraz bez rządu']});
  const REPUBLIC_NOW = Object.freeze([['calm', 'spokojnie'], ['the army is restless', 'wojsko niespokojne'], ['the threat of a coup', 'groźba zamachu'],
    ['a coup is at hand', 'zamach wisi w powietrzu']]);
  const REPUBLIC_END = Object.freeze({pils_victory: ['Piłsudski in power', 'Piłsudski przejął władzę'], legal_victory: ['the government defended', 'rząd się obronił'],
    constitutional_compromise: ['a compromise', 'zamach zakończył się ugodą'], prolonged_conflict: ['a conflict without a winner', 'zamach skończył się bez zwycięzcy']});

  function reformsList(list) {
    return list.map(r => L(r.name[0], r.name[1]) + ' (' + (typeof r.t === 'number' ? rules.yearOf(r.t) : '') +
      (r.limited ? L(', limited', ', okrojona') : '') + ')').join(', ');
  }

  // ---- Z — 1.36 (the user's decisions of 25 XI 2026): the achievements of chapter I ----------------------------------------------
  // Nineteen achievements, each read from the state of the game. They are checked on every month page and at the end of the chapter;
  // the month page names one in the month it is earned, the balance of the chapter lists them, and the browser keeps every one ever
  // earned for the page of the start menu (the German achievements of the original left that page).
  const LEFT_CABINETS = Object.freeze(['pps_majority', 'left_minority', 'left_labour', 'united_left', 'workers_front']);
  const LIVE = Object.freeze(['executing', 'operating', 'completed', 'paused']);
  const reformKeys = (Q, S) => {
    const proj = moduleOf('PolishProjects', './polish_projects.js');
    return proj && proj.ppsReforms ? proj.ppsReforms(S).map(r => r.key) : [];
  };
  const coupOf = S => S.coup || {};
  // Z — 1.40: the chapter ends at the outbreak, before the outcome; a declared coup is no chapter without a coup.
  const coupDeclared = S => { const C = coupOf(S); return C.attempt_id !== null && C.attempt_id !== undefined && C.phase !== 'dormant' && C.phase !== 'political_crisis'; };
  const ppsInCabinet = S => !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.pps_mode === 'member';
  const ppsSeats = S => ((S.parliament && S.parliament.clubs) || []).filter(c => c.id === 'pps').reduce((n, c) => n + c.seats, 0);
  // Z — 2.23 (E6 without „Jedna partia”): the end of the game in September 1939, after the balance of chapter IV.
  // Z — 2.31: not in the epilogue of the concessions to Hitler, in which the cabinet that gave up Pomerania is replaced by one agreed with Berlin
  // and PPS goes underground (PolishSecurity.septemberView).
  const concededAll = S => { const sec = moduleOf('PolishSecurity', './polish_security.js'); return !!sec && !!sec.concessionsEnd && sec.concessionsEnd(S); };
  // Z — 2.32: nor in the epilogue of the alliance with Hitler, in which PPS goes underground too.
  // Z — 2.39 (D6 A): the same when the civil war still goes on and the German ally ends it.
  const alliedToTheEnd = S => { const sec = moduleOf('PolishSecurity', './polish_security.js'); return !!sec && ((!!sec.pactEnd && sec.pactEnd(S)) || (!!sec.pactWarEnd && sec.pactWarEnd(S))); };
  // Z — 2.37 (O1 C): nor in the epilogue „Lato 1941”, in which garrisons of the Red Army stand in Poland; that ending has an achievement of its own.
  const garrisonsStand = S => { const sec = moduleOf('PolishSecurity', './polish_security.js'); return !!sec && !!sec.garrisonsEnd && sec.garrisonsEnd(S) && !(sec.septemberRegime && sec.septemberRegime(S) === 'soviet'); };
  const septemberReached = S => !!S.chapter && S.chapter.status === 'ended' && S.chapter.reason === 'end_of_august_1939' && !concededAll(S) && !alliedToTheEnd(S) && !garrisonsStand(S);
  // Z — 2.35: the KPP may merge with PPS outside Soviet Poland too (S.chapter_four.pzpr).
  const mergedAway = S => { const sec = moduleOf('PolishSecurity', './polish_security.js'), s = sec && sec.sovietRec ? sec.sovietRec(S) : null; return (!!s && !!s.merged) || (!!S.chapter_four && !!S.chapter_four.pzpr); };
  // Z — 2.36: the ending in which the front holds and France fights.
  const westHolds = S => { const sec = moduleOf('PolishSecurity', './polish_security.js'); return !!sec && !!sec.westEnd && sec.westEnd(S); };
  // A cabinet of a Sejm elected under the ordinary law: not imposed by a coup, not Soviet, the last election neither under the law of the
  // sanacja nor under that of the right.
  const electedCabinet = (Q, S) => {
    const c = S.cabinet, results = Q.sejm_results || [], last = results.length ? results[results.length - 1] : null;
    return !!c && c.status === 'active' && !c.imposed && !c.soviet && !!last && ['sanacja', 'right', 'soviet'].indexOf(last.law) < 0;
  };
  const ACHIEVEMENTS = Object.freeze([
    {id: 'cabinet', name: ['In the cabinet', 'W rządzie'], desc: ['Ministers of PPS sit in a cabinet.', 'Ministrowie PPS zasiedli w rządzie.'],
      test: (Q, S) => ppsInCabinet(S)},
    {id: 'premier', name: ['A premier of PPS', 'Premier z PPS'], desc: ['A cabinet with a premier of PPS.', 'Rząd z premierem z PPS.'],
      test: (Q, S) => ppsInCabinet(S) && S.cabinet.party === 'pps'},
    {id: 'left_cabinet', name: ['A cabinet of the left', 'Rząd lewicy'], desc: ['PPS forms a cabinet of the left.', 'PPS współtworzy rząd lewicy.'],
      test: (Q, S) => ppsInCabinet(S) && LEFT_CABINETS.indexOf(S.cabinet.configuration_id) >= 0},
    {id: 'price_of_support', name: ['The price of support', 'Cena poparcia'], desc: ['A cabinet tolerated by PPS carries out a reform of ours.', 'Rząd tolerowany przez PPS przeprowadza naszą reformę.'],
      test: (Q, S) => Object.keys(S.projects || {}).some(id => S.projects[id].pps_demand && S.projects[id].authorized && LIVE.indexOf(S.projects[id].status) >= 0)},
    {id: 'first_reform', name: ['From words to deeds', 'Od słów do czynów'], desc: ['The first reform of PPS comes into force.', 'Pierwsza reforma PPS weszła w życie.'],
      test: (Q, S) => reformKeys(Q, S).length >= 1},
    {id: 'three_reforms', name: ['A programme at work', 'Program w działaniu'], desc: ['Three reforms of PPS are in force.', 'Trzy reformy PPS działają.'],
      test: (Q, S) => reformKeys(Q, S).length >= 3},
    {id: 'six_reforms', name: ['Rebuilding the state', 'Przebudowa państwa'], desc: ['Six reforms of PPS are in force.', 'Sześć reform PPS działa.'],
      test: (Q, S) => reformKeys(Q, S).length >= 6},
    {id: 'eight_hours', name: ['Guarding the eight hours', 'Na straży ośmiu godzin'], desc: ['The labour inspection watches over working time.', 'Działa inspekcja pracy, która pilnuje czasu pracy.'],
      test: (Q, S) => reformKeys(Q, S).some(k => k === 'labor_inspection' || k === 'law:labor_inspection')},
    {id: 'benefits', name: ['A benefit, not poverty', 'Zasiłek zamiast nędzy'], desc: ['Unemployment benefits are paid.', 'Działają zasiłki dla bezrobotnych.'],
      test: (Q, S) => reformKeys(Q, S).some(k => k === 'worker_protection' || k === 'law:unemployment')},
    {id: 'republic_defended', name: ['The Republic defended', 'Republika obroniona'], desc: ['The coup failed.', 'Zamach się nie powiódł.'],
      test: (Q, S) => coupOf(S).outcome === 'legal_victory'},
    {id: 'trains_stopped', name: ['The railwaymen stopped the trains', 'Kolejarze zatrzymali pociągi'], desc: ['The strike of the railway workers counted in the fighting for power.', 'Strajk kolejarzy liczył się w walkach o władzę.'],
      test: (Q, S) => { const r = coupOf(S).attempt && coupOf(S).attempt.resolution; return !!r && r.fighting && r.strike >= 0.10; }},
    {id: 'with_pilsudski', name: ['With Piłsudski', 'Z Piłsudskim'], desc: ['We backed Piłsudski, and he won.', 'Poparliśmy Piłsudskiego, a on wygrał.'],
      test: (Q, S) => coupOf(S).stance === 'support_pils' && coupOf(S).outcome === 'pils_victory'},
    {id: 'no_coup', name: ['No coup', 'Bez zamachu'], desc: ['The chapter ended without a coup.', 'Rozdział skończył się bez zamachu.'], end: true,
      test: (Q, S) => !coupOf(S).outcome && !coupDeclared(S)},
    {id: 'deterred', name: ['Piłsudski did not dare', 'Piłsudski się nie odważył'], desc: ['Democracy and the government’s control of the army held a coup back.', 'Demokracja i kontrola rządu nad wojskiem powstrzymały zamach.'], end: true,
      test: (Q, S) => !coupOf(S).outcome && !coupDeclared(S) && typeof coupOf(S).deterred_at === 'number'},
    {id: 'character', name: ['The character of the party', 'Charakter partii'], desc: ['Two characteristics of the party work at once.', 'Działają naraz dwie charakterystyki partii.'],
      test: (Q, S) => ((S.actors.pps.profile || {}).adopted || []).length >= 2},
    {id: 'credible', name: ['A credible party', 'Wiarygodna partia'], desc: ['We end the chapter with high credibility.', 'Rozdział kończymy z wysoką wiarygodnością.'], end: true,
      test: (Q, S) => (S.actors.pps.credibility || 0) >= 75},
    {id: 'no_split', name: ['No split', 'Bez rozłamu'], desc: ['No faction left the party in the whole chapter.', 'Przez cały rozdział żadna frakcja nie odeszła z partii.'], end: true,
      test: (Q, S) => !((S.history && S.history.reasons) || []).some(r => r.kind === 'faction_departure')},
    {id: 'strike_won', name: ['A strike won', 'Wygrany strajk'], desc: ['A strike won an agreement or a concession of the government.', 'Strajk wywalczył porozumienie albo ustępstwo rządu.'],
      test: (Q, S) => Object.keys((S.strikes && S.strikes.records) || {}).some(id => { const r = S.strikes.records[id]; return r.started_at !== null && r.started_at !== undefined && (r.outcome === 'agreement' || r.outcome === 'government_concession'); })},
    {id: 'socialist_action', name: ['Akcja Socjalistyczna', 'Akcja Socjalistyczna'], desc: ['The Milicja has become Akcja Socjalistyczna.', 'Milicja stała się Akcją Socjalistyczną.'],
      test: (Q, S) => !!S.militia && S.militia.stage === 2},
    {id: 'fifty_mps', name: ['Fifty deputies', 'Pięćdziesięciu posłów'], desc: ['PPS has at least fifty deputies in the Sejm.', 'PPS ma w Sejmie co najmniej pięćdziesięciu posłów.'],
      test: (Q, S) => ppsSeats(S) >= 50},
    {id: 'september', name: ['To September', 'Do września'], desc: ['PPS lasted until September 1939 as a legal party.', 'PPS dotrwała do września 1939 roku jako legalna partia.'], end: true,
      test: (Q, S) => septemberReached(S) && !mergedAway(S)},
    {id: 'elected_government', name: ['A government from the election', 'Rząd z wyborów'], desc: ['In September 1939 a cabinet of a fairly elected Sejm governs.', 'We wrześniu 1939 roku rządzi gabinet z uczciwie wybranego Sejmu.'], end: true,
      test: (Q, S) => septemberReached(S) && electedCabinet(Q, S)},
    {id: 'premier_september', name: ['A premier of PPS in September', 'Premier z PPS we wrześniu'], desc: ['In September 1939 a premier of PPS leads the cabinet.', 'We wrześniu 1939 roku rządem kieruje premier z PPS.'], end: true,
      test: (Q, S) => septemberReached(S) && !!S.cabinet && S.cabinet.status === 'active' && S.cabinet.party === 'pps'},
    // Z — 2.31: our premier refuses Pomerania after Gdańsk was given up, or our general strike in defence of the land holds (PolishForeign);
    // Z — 2.32: or the one against the pact with Hitler.
    {id: 'not_a_step_further', name: ['Not a step further', 'Ani kroku dalej'], desc: ['After Danzig has been given up we stop further concessions to Hitler.', 'Po oddaniu Gdańska zatrzymujemy dalsze ustępstwa wobec Hitlera.'],
      test: (Q, S) => { const d = (S.foreign && S.foreign.done) || {};
        return (!!d.pomerania_demand && d.pomerania_demand.choice === 'refuse') || ['gdansk_ceded', 'pomerania_ceded', 'pact_strike'].some(id => !!d[id] && d[id].choice === 'strike' && !!d[id].won); }},
    // Z — 2.33 (A): the mobilisation of September 1938 in defence of Czechoslovakia, by our premier or with the consent of PPS.
    {id: 'word_kept', name: ['A word kept', 'Dotrzymane słowo'], desc: ['In September 1938 Poland stands by Czechoslovakia, and PPS supports that decision.', 'We wrześniu 1938 roku Polska staje przy Czechosłowacji, a PPS popiera tę decyzję.'],
      test: (Q, S) => !!S.foreign && !!S.foreign.war38 && ['premier', 'member', 'support'].indexOf(S.foreign.war38.role) >= 0},
    // Z — 2.36 (A): the epilogue „Październik 1939” (PolishSecurity.westEnd).
    {id: 'front_vistula', name: ['The front on the Vistula', 'Front na Wiśle'], desc: ['In October 1939 the Polish front holds on the Vistula, and France fights in the west.', 'W październiku 1939 roku polski front trzyma się na Wiśle, a Francja walczy na zachodzie.'], end: true,
      test: (Q, S) => septemberReached(S) && westHolds(S)},
    // Z — 2.37 (O1 C): the game ends at the end of August 1939 with garrisons of the Red Army in the country.
    {id: 'summer_1941', name: ['Summer 1941', 'Lato 1941'],
      desc: ['Garrisons of the Red Army stand in Poland, and the war with Germany comes only in 1941.', 'W Polsce stoją garnizony Armii Czerwonej, a wojna z Niemcami przychodzi dopiero w 1941 roku.'], end: true,
      test: (Q, S) => !!S.chapter && S.chapter.status === 'ended' && S.chapter.reason === 'end_of_august_1939' && garrisonsStand(S)},
  ]);
  const ACHIEVEMENT_BY_ID = Object.freeze(ACHIEVEMENTS.reduce((m, a) => Object.assign(m, {[a.id]: a}), {}));
  const STORE_KEY = 'pps.achievements';
  const achievementName = id => L(ACHIEVEMENT_BY_ID[id].name[0], ACHIEVEMENT_BY_ID[id].name[1]);
  function browserStore() {
    try { return typeof globalThis !== 'undefined' && typeof globalThis.window !== 'undefined' && globalThis.window.localStorage ? globalThis.window.localStorage : null; } catch (e) { return null; }
  }
  function storedAchievements() {
    try { const store = browserStore(); const list = store ? JSON.parse(store.getItem(STORE_KEY) || '[]') : []; return Array.isArray(list) ? list : []; } catch (e) { return []; }
  }
  function storeAchievements(ids) {
    try {
      const store = browserStore();
      const before = storedAchievements(), all = Array.from(new Set(before.concat(ids))).sort();
      if (store && all.length > before.length) store.setItem(STORE_KEY, JSON.stringify(all));
    } catch (e) { /* the browser keeps nothing; the game keeps its own */ }
  }
  function achievementState(S) {
    if (!S.achievements) S.achievements = {earned: {}};
    return S.achievements;
  }
  // Checks the achievements not yet earned in this game; those of the end only once the chapter has ended. Returns the new ones.
  function checkAchievements(Q) {
    const S = Q && Q.S;
    if (!S || !Q.polish_party_rules || !S.actors || !S.actors.pps) return [];
    const state = achievementState(S), ended = !!S.chapter && S.chapter.status === 'ended', fresh = [];
    for (const a of ACHIEVEMENTS) {
      if (state.earned[a.id] !== undefined || (a.end && !ended)) continue;
      let ok = false;
      try { ok = !!a.test(Q, S); } catch (e) { ok = false; }
      if (ok) { state.earned[a.id] = Q.time; fresh.push(a.id); }
    }
    // The browser keeps all of this game, also those of a game loaded from a save made elsewhere or before 1.36.
    if (Object.keys(state.earned).length) storeAchievements(Object.keys(state.earned));
    return fresh;
  }
  const quoted = ids => ids.map(id => L('“' + achievementName(id) + '”', '„' + achievementName(id) + '”')).join(', ');
  // The line of the month page: the achievements earned in this month.
  function achievementsMonth(Q) {
    const S = Q && Q.S;
    if (!S) return '';
    checkAchievements(Q);
    const now = ACHIEVEMENTS.map(a => a.id).filter(id => achievementState(S).earned[id] === Q.time);
    if (!now.length) return '';
    if (now.length > 1) return '<strong>' + L('Achievements:', 'Osiągnięcia:') + '</strong> ' + quoted(now) + '.';
    const a = ACHIEVEMENT_BY_ID[now[0]];
    return '<strong>' + L('Achievement:', 'Osiągnięcie:') + '</strong> ' + quoted(now) + '. ' + L(a.desc[0], a.desc[1]);
  }
  // The balance of the chapter: every achievement of this game, in the order of the list.
  function achievementsReport(Q) {
    const S = Q && Q.S;
    if (!S) return '';
    checkAchievements(Q);
    const earned = ACHIEVEMENTS.map(a => a.id).filter(id => achievementState(S).earned[id] !== undefined);
    return earned.length ? quoted(earned) + '.' : L('None in this chapter.', 'W tym rozdziale żadnego.');
  }
  // The page of the achievements, in the five groups of the list; the earned ones are marked. In the Library (scope 'game') the
  // marks are those of this game; on the start menu they are those of any game in this browser.
  const ACHIEVEMENT_GROUPS = Object.freeze([
    ['Power', 'Władza', ['cabinet', 'premier', 'left_cabinet', 'price_of_support']],
    ['Reforms', 'Reformy', ['first_reform', 'three_reforms', 'six_reforms', 'eight_hours', 'benefits']],
    ['The Republic and the coup', 'Republika i zamach', ['republic_defended', 'trains_stopped', 'with_pilsudski', 'no_coup', 'deterred']],
    ['The party and the labour movement', 'Partia i ruch robotniczy', ['character', 'credible', 'no_split', 'strike_won', 'socialist_action', 'fifty_mps']],
    ['September 1939', 'Wrzesień 1939', ['september', 'elected_government', 'premier_september', 'not_a_step_further', 'word_kept', 'front_vistula', 'summer_1941']]]);
  function achievementsPage(Q, scope) {
    const S = Q && Q.S;
    if (S) checkAchievements(Q);
    const game = new Set(S && S.achievements ? Object.keys(S.achievements.earned) : []);
    const all = new Set(storedAchievements().concat(Array.from(game)));
    const mine = scope === 'game' ? game : all, n = ACHIEVEMENTS.length;
    Q.pl_ach_count = scope === 'game' ? L('In this game: ' + game.size + ' of ' + n + '; in all games: ' + all.size + '.',
      'W tej grze: ' + game.size + ' z ' + n + '; we wszystkich grach: ' + all.size + '.') :
      L('Earned: ' + mine.size + ' of ' + n + '.', 'Zdobyte: ' + mine.size + ' z ' + n + '.');
    const line = id => { const a = ACHIEVEMENT_BY_ID[id];
      return (mine.has(id) ? '■ <strong>' + L(a.name[0], a.name[1]) + '.</strong>' : '□ ' + L(a.name[0], a.name[1]) + '.') + ' ' + L(a.desc[0], a.desc[1]); };
    Q.pl_ach_page = ACHIEVEMENT_GROUPS.map(g => '<em>' + L(g[0], g[1]) + '</em><br>' + g[2].map(line).join('<br>')).join('<br><br>');
    return Q.pl_ach_page;
  }

  function goalsView(Q) {
    const S = Q && Q.S;
    if (!S || !Q.polish_party_rules) return Q;
    const gov = moduleOf('PolishGovernment', './polish_government.js'), proj = moduleOf('PolishProjects', './polish_projects.js');
    const sec = moduleOf('PolishSecurity', './polish_security.js');
    const power = gov && gov.powerRecord ? gov.powerRecord(Q) : null;
    const reforms = proj && proj.ppsReforms ? proj.ppsReforms(S) : [];
    Q.pl_goal_power = power ? L(POWER_NOW[power.now][0], POWER_NOW[power.now][1]) : '';
    const words = band(reforms.length, REFORM_WORDS);
    Q.pl_goal_reforms = L(words[1], words[2]);
    const C = S.coup;
    if (C && C.outcome && REPUBLIC_END[C.outcome]) Q.pl_goal_republic = L(REPUBLIC_END[C.outcome][0], REPUBLIC_END[C.outcome][1]);
    else {
      const level = sec && sec.armyMoodLevel ? sec.armyMoodLevel(S) : 0;
      Q.pl_goal_republic = L(REPUBLIC_NOW[level][0], REPUBLIC_NOW[level][1]);
    }
    const profile = rules.profileState(S);
    const adopted = profile ? profile.adopted.map(a => party.PROFILES[a.id] ? L(party.PROFILES[a.id].name[0], party.PROFILES[a.id].name[1]) : a.id) : [];
    Q.pl_goal_character = adopted.length ? adopted.join(', ') : L('none yet', 'jeszcze żaden');
    const cred = band(S.actors.pps.credibility, CREDIBILITY_WORDS);
    Q.pl_goal_credibility = L(cred[1], cred[2]);
    // The record of PPS: power, the reforms and the party.
    if (power) {
      const months = n => n + ' ' + L(n === 1 ? 'month' : 'months', rules.plural(n, 'miesiąc', 'miesiące', 'miesięcy'));
      const parts = [];
      if (power.member) parts.push(L('in the cabinet: ' + months(power.member), 'w rządzie: ' + months(power.member)) +
        (power.portfolio_names.length ? L(' (portfolios: ', ' (resorty: ') + power.portfolio_names.join(', ') + ')' : ''));
      if (power.support) parts.push(L('we supported the cabinet from outside for ' + months(power.support), 'popieraliśmy rząd z zewnątrz przez ' + months(power.support)));
      // Z — 1.58: in a later chapter the record counts only that chapter (government.powerRecord).
      const later = rules.chapterNumber(S) > 1;
      Q.pl_record_power = (parts.length ? parts.join(L('; ', '; ')) : later ? L('PPS has had no ministers in this chapter', 'w tym rozdziale PPS nie miała ministrów') :
        L('PPS has had no ministers yet', 'PPS nie miała jeszcze ministrów')) +
        (power.premier ? L('; PPS gave the cabinet its premier.', '; PPS dała rządowi premiera.') : L('; no premier of PPS.', '; premiera z PPS nie było.'));
      Q.pl_record_power = Q.pl_record_power.charAt(0).toUpperCase() + Q.pl_record_power.slice(1);
      Q.pl_verdict_power = power.premier ? L('a premier of PPS', 'premier z PPS') : power.member ? L('PPS governed', 'PPS współrządziła') :
        power.support ? L('PPS supported cabinets from outside', 'PPS wspierała rządy z zewnątrz') : L('PPS stayed in opposition', 'PPS pozostała w opozycji');
    }
    // The verdict of the Republic for the balance: the outcome of a coup, or no coup when the election closed the chapter.
    const outbreakReport = !!(S.chapter && S.chapter.report && S.chapter.report.state && S.chapter.report.state.turning_point &&
      S.chapter.report.state.turning_point.type === 'coup' && !S.chapter.report.state.turning_point.outcome);
    if (C && C.outcome && REPUBLIC_END[C.outcome] && !outbreakReport) {
      Q.pl_verdict_republic = L(REPUBLIC_END[C.outcome][0], REPUBLIC_END[C.outcome][1]) + (C.pps_contribution === 'decisive' ?
        L(', and PPS tipped the balance', ', a przesądziły o tym organizacje PPS') : C.pps_contribution === 'adverse' ? L(', and PPS harmed the side it backed', ', a PPS zaszkodziła stronie, którą poparła') : '');
    } else if (coupDeclared(S)) {
      Q.pl_verdict_republic = L('facing a coup', 'w obliczu zamachu');
    } else Q.pl_verdict_republic = S.chapter && S.chapter.status === 'ended' ? (S.chapter.reason === 'next_legal_election' ?
      L('no coup: the election closed the chapter', 'bez zamachu: rozdział zakończyły wybory') :
      L('no coup until the end of 1926', 'bez zamachu do końca 1926 roku')) : Q.pl_goal_republic;
    // Z — 1.35 (decision D6A): the ending of the chapter — the result, our side and what follows.
    const security = globalThis.PolishSecurity;
    // Z — 1.40 (decision Z4A): a balance written at the outbreak of the coup keeps describing the outbreak, also when it is read
    // again after the outcome of chapter II.
    const report = S.chapter && S.chapter.status === 'ended' ? S.chapter.report : null;
    const point = report && report.state ? report.state.turning_point : null;
    const outbreak = !!(point && point.type === 'coup' && !point.outcome);
    Q.pl_report_ending = report && security && security.coupEnding ? security.coupEnding(Q, {outbreak: outbreak}) : '';
    Q.pl_report_achievements = S.chapter && S.chapter.status === 'ended' ? achievementsReport(Q) : '';
    Q.pl_record_reforms = reforms.length ? reformsList(reforms) : '';
    Q.pl_record_count = reforms.length;
    // The verdicts begin the sentences of the balance.
    const cap = text => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '');
    Q.pl_verdict_power = cap(Q.pl_verdict_power || L('PPS stayed in opposition', 'PPS pozostała w opozycji'));
    Q.pl_verdict_reforms = reforms.length || !(S.chapter && S.chapter.status === 'ended') ? cap(Q.pl_goal_reforms) :
      L('No reform of PPS came into force', 'Żadna reforma PPS nie weszła w życie');
    // One line each for the Library and the balance, so that an empty list leaves no stray mark.
    const list = Q.pl_record_reforms ? '. ' + Q.pl_record_reforms : '';
    Q.pl_library_reforms = Q.pl_goal_reforms + list + '.';
    Q.pl_report_reforms = Q.pl_verdict_reforms + list + '.';
    Q.pl_verdict_republic = cap(Q.pl_verdict_republic);
    Q.pl_verdict_credibility = cap(Q.pl_goal_credibility);
    return Q;
  }

  // The factions of PPS in words for the balance of the chapter (Z — 1.31: no numbers of strength and dissent).
  function factionWords(f) {
    const one = (name, x, broke) => name + ': ' + L((x.strength >= 40 ? 'a strong' : x.strength >= 20 ? 'a middling' : 'a weak') + ' faction, ' +
      (x.dissent >= 60 ? 'very discontented' : x.dissent >= 30 ? 'discontented' : 'calm') + (broke ? ', after a split' : ''),
      (x.strength >= 40 ? 'silna' : x.strength >= 20 ? 'średnia' : 'słaba') + ' frakcja, ' +
      (x.dissent >= 60 ? 'bardzo niezadowolona' : x.dissent >= 30 ? 'niezadowolona' : 'spokojna') + (broke ? ', po rozłamie' : ''));
    return [one('Centrum', f.centrum, f.centrum.resigned), one('Lewica', f.lewica, f.lewica.split), one(L('Piłsudczycy', 'Piłsudczycy'), f.pilsudczycy, f.pilsudczycy.split)]
      .concat(f.zwiazkowcy ? [one(L('Trade unionists', 'Związkowcy'), f.zwiazkowcy, f.zwiazkowcy.split)] : []).join('; ');
  }

  return Object.freeze({overviewView: overviewView, shortPremier: shortPremier, lineView: lineView, goalsView: goalsView, factionWords: factionWords,
    ACHIEVEMENTS: ACHIEVEMENTS, checkAchievements: checkAchievements, achievementsMonth: achievementsMonth, achievementsReport: achievementsReport,
    achievementsPage: achievementsPage, storedAchievements: storedAchievements});
}));
